/* ==========================================================================
   校园生活模拟 · 第五个筒   engine.js
   单文件视觉小说引擎：文字 / 立绘 / 选项 / 好感 / 线索 / 存档 / 结局
   ========================================================================== */
(function () {
  'use strict';

  var STORY = window.STORY || {};
  var CHARS = window.CHARS || {};
  var ROAM  = window.ROAM  || {};

  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };

  /* ------------------------------------------------------------------ 设置 */
  var DEF_SET = {
    textSpeed: 'normal', autoDelay: 1700, skipUnread: false,
    sakura: 'mid', shake: true, fontSize: 'normal',
    voice: true, voiceVol: 0.9
  };
  var SET = loadJSON('gal_mm_settings', DEF_SET);
  for (var k in DEF_SET) if (!(k in SET)) SET[k] = DEF_SET[k];

  var META = loadJSON('gal_meta', { cg: [], endings: [], seen: {} });

  function loadJSON(key, dflt) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : JSON.parse(JSON.stringify(dflt)); }
    catch (e) { return JSON.parse(JSON.stringify(dflt)); }
  }
  function saveJSON(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) {} }

  /* ------------------------------------------------------------------ 状态 */
  var S = null;
  function freshState(gender) {
    return {
      gender: gender, name: gender === 'f' ? '悠' : '悠',
      aff: { chinatsu: 0, mio: 0, yui: 0, chikage: 0 },
      clues: [], flags: {}, route: null, cgCount: 0,
      day: 0, slot: '', node: null, idx: 0,
      visits: {}, log: []
    };
  }

  /* ------------------------------------------------------------------ 舞台 */
  var elStage = $('#stage'), elBgA = $('#bgA'), elBgB = $('#bgB');
  var elBgWrap = $('#bgWrap'), elFx = $('#fxLayer'), elSpotGlow = $('#spotGlow');
  var elBarTop = $('#barTop'), elBarBot = $('#barBottom');
  var elSprites = $('#sprites'), elName = $('#nameplate'), elText = $('#dtext');
  var elNext = $('#nextmark'), elChoices = $('#choices'), elDlg = $('#dialogue');
  var elHudDay = $('#hudDay'), elHudSlot = $('#hudSlot');
  var elAff = $('#affpop'), elTimecard = $('#timecard'), elOverlay = $('#overlay');
  var elToast = $('#toast'), elPanel = $('#panel'), elPanelBody = $('#panelBody');

  var bgFlip = false, activeBg = null;
  var typing = null, typeFull = '', typeDone = false, waitingClick = false;
  var busy = false, autoMode = false, skipMode = false;

  /* ------------------------------------------------------------------ 背景 */
  /* 屏幕方向：竖屏用 -p.jpg（9:16 专用构图），横屏用原图 */
  function isPortraitView() {
    try {
      if (window.matchMedia) return window.matchMedia('(orientation: portrait)').matches;
    } catch (e) {}
    return window.innerHeight >= window.innerWidth;
  }
  function bgUrl(name) {
    return 'assets/bg/' + name + (isPortraitView() ? '-p' : '') + '.jpg';
  }


  function setBg(name, instant) {
    if (!name || name === activeBg) return;
    activeBg = name;
    var url = bgUrl(name);
    var incoming = bgFlip ? elBgA : elBgB;
    var outgoing = bgFlip ? elBgB : elBgA;
    incoming.style.backgroundImage = 'url("' + url + '")';
    elBgA.dataset.scene = name; elBgB.dataset.scene = name;
    if (instant) {
      incoming.style.transition = 'none';
      incoming.classList.add('on');
      outgoing.classList.remove('on');
      void incoming.offsetWidth;
      incoming.style.transition = '';
    } else {
      incoming.classList.add('on');
      outgoing.classList.remove('on');
    }
    bgFlip = !bgFlip;
  }

  /* ------------------------------------------------------------------ 立绘 */
  var spriteEls = {};
  function spriteFor(who) {
    if (spriteEls[who]) return spriteEls[who];
    var d = document.createElement('div');
    d.className = 'sprite';
    d.setAttribute('data-pos', 'center');
    var img = document.createElement('img');
    img.src = 'assets/char/' + who + '.png';
    img.alt = '';
    img.onerror = function () { d.style.display = 'none'; };
    d.appendChild(img);
    elSprites.appendChild(d);
    spriteEls[who] = d;
    return d;
  }
  function castClear() {
    var t = Date.now();
    for (var k in spriteEls) { spriteEls[k].classList.remove('on'); spriteEls[k]._offAt = t; }
  }
  /* 站位表：按在场人数分配，保证没有两个人落在同一个位置 */
  var POS_TABLE = {
    1: ['center'],
    2: ['left', 'right'],
    3: ['left', 'center', 'right'],
    4: ['left', 'c1', 'c2', 'right']
  };

  /* ---------------- 单人舞台 ----------------
     铁律：画面上任何时候只有一个人。
     有人要进来 → 旧的先淡出，新的再淡入，绝不叠在一起。
     （以前按人数排 left/center/right，窄屏会挤成一坨，已废弃。） */
  var curSprite = null;
  /* 淡出时长必须 ≥ CSS 里 .sprite 的 opacity 过渡（main.css: .55s）。
     以前写 280ms：旧立绘还半透明时新立绘就亮了，视觉上就是两个人叠在一起。
     另外玩家推得比这还快（SKIP / 连点）时不能再等 —— 旧的立刻消失，新的立刻亮，
     否则整段快进会一路空窗，一个立绘都看不见。 */
  var FADE_MS = 560;
  var lastSwapAt = 0;

  function stageSolo(who, ex) {
    /* cast / focus 路径也要能把元素建出来：以前只有 enter 分支调 spriteFor()，
       结果节点里写 cast:[...] 的角色永远没有 DOM，整场戏一个立绘都不亮。 */
    if (who && !spriteEls[who]) spriteFor(who);
    if (who && !spriteEls[who]) return;
    var prevId = curSprite;

    /* 同一个人继续说：只换表情，不动位置，避免每句都闪一下 */
    if (who && who === prevId && spriteEls[who].classList.contains('on')) {
      if (ex) {
        var elS = spriteEls[who];
        elS.className = 'sprite on ex-' + ex;
        elS.setAttribute('data-pos', 'center');
        if (SET.shake && ex === 'surprise') {
          elS.classList.add('shake');
          setTimeout(function () { elS.classList.remove('shake'); }, 520);
        }
      }
      return;
    }

    var prev = prevId ? spriteEls[prevId] : null;
    var next = who ? spriteEls[who] : null;
    curSprite = who || null;

    var now = Date.now();
    var hadPrev = !!(prev && prev !== next);
    /* 玩家推得比淡出还快（SKIP / 连点）→ 不能再等 560ms，否则整段快进一个立绘都不亮。
       SKIP 模式下干脆零延迟：立绘瞬间换，人不闪、也没有空窗。 */
    var fastSwap = hadPrev && ((now - lastSwapAt) < FADE_MS || skipMode);
    var riseNow = !hadPrev || fastSwap;

    if (hadPrev) {
      prev.classList.remove('on', 'dim', 'lit');
      prev._offAt = now;
      lastSwapAt = now;
    }
    if (!next) return;

    next.style.display = '';
    next.className = 'sprite' + (ex ? ' ex-' + ex : '');
    next.setAttribute('data-pos', 'center');
    elSprites.setAttribute('data-count', '1');

    var rise = function () {
      if (curSprite !== who) return;
      next.style.transition = '';
      next.classList.add('on');
      if (SET.shake && ex === 'surprise') {
        next.classList.add('shake');
        setTimeout(function () { next.classList.remove('shake'); }, 520);
      }
    };

    if (riseNow) {
      /* 新的要立刻亮：先把所有还在淡出里的残留瞬间归零，否则画面上会剩 2~3 个半透明人影 */
      for (var kk in spriteEls) {
        var eK = spriteEls[kk];
        if (eK === next) continue;
        var fading = eK._offAt && (now - eK._offAt) < FADE_MS + 120;
        if (eK.classList.contains('on') || fading) killSprite(eK);
      }
      rise();
    } else {
      /* 有人在台上 → 等旧的完全淡出，再让新的起来（fade out → fade in） */
      setTimeout(rise, FADE_MS);
    }
  }

  /* 立刻把一张立绘清空（跳过 550ms 过渡），用于快进/连续换人。
     千万不要在这里 `void offsetWidth` 强制同步布局 —— 软件渲染下每次重排要几百毫秒，
     连换几个人就把主线程压死，CSS 过渡会被冻结在半透明状态（实测 opacity 卡在 0.52）。
     改成一帧之后再恢复 transition，天然避开同帧合算。 */
  function killSprite(e) {
    if (!e) return;
    e.style.transition = 'none';
    e.classList.remove('on', 'dim', 'lit');
    e._offAt = 0;
    setTimeout(function () {
      if (!e.classList.contains('on')) e.style.transition = '';
    }, 40);
  }

  function castSet(list) {
    elSprites.setAttribute('data-count', (list && list.length) ? '1' : '0');
    stageSolo((list && list.length) ? list[0] : null);
  }

  function focusChar(who, ex) {
    stageSolo(who, ex);
  }

  /* 兼容旧调用点：现在恒为单人，这里只负责兜底清掉多余的那一个 */
  function ensureSoloSprite() {
    var n = 0, extra = null;
    for (var k in spriteEls) {
      if (spriteEls[k].classList.contains('on')) {
        n++;
        if (k !== curSprite) extra = spriteEls[k];
      }
    }
    if (n > 1 && extra) extra.classList.remove('on', 'dim');
  }

  function hideAll() {
    curSprite = null;
    var t = Date.now();
    for (var k in spriteEls) {
      spriteEls[k].classList.remove('on', 'dim', 'lit');
      spriteEls[k]._offAt = t;
    }
  }

  /* ------------------------------------------------------------------ 打字机 */
  var SPEED = { slow: 46, normal: 26, fast: 13, instant: 0 };
  var typeGen = 0, typeTimer = null;

  function speedNow() {
    var sp = SPEED[SET.textSpeed]; if (sp === undefined) sp = 26;
    if (skipMode) sp = 0;
    return sp;
  }

  function stopTyping() {
    typeGen++;
    if (typing) { clearInterval(typing); typing = null; }
    if (typeTimer) { clearTimeout(typeTimer); typeTimer = null; }
  }

  /* ------------------------------------------------------ 台词文本标记
     *强调*   → 暖色加粗
     ~颤抖~  → 轻微抖动
     剧本正文里没有裸的 * 或 ~（已核对 story.js），所以这两个符号可安全当标记。 */
  function parseMarkup(str) {
    var chars = [], cls = '', plain = '';
    for (var i = 0; i < str.length; i++) {
      var ch = str.charAt(i);
      if (ch === '*' && cls !== 'tremble') {
        if (cls === 'em') { cls = ''; continue; }
        if (cls === '') { cls = 'em'; continue; }
      }
      if (ch === '~' && cls !== 'em') {
        if (cls === 'tremble') { cls = ''; continue; }
        if (cls === '') { cls = 'tremble'; continue; }
      }
      chars.push({ ch: ch, c: cls });
      /* plain 永远不含 * 和 ~：语音文件名按纯文本哈希，标记不能漏进去 */
      if (ch !== '*' && ch !== '~') plain += ch;
    }
    return { chars: chars, plain: plain };
  }

  var typeChars = [];
  function appendChar(ch, c) {
    if (ch == null || ch === '') return;
    var s = document.createElement('span');
    if (c) s.className = 'tx-' + c;
    s.textContent = ch;
    elText.appendChild(s);
  }
  function renderAllChars() {
    elText.textContent = '';
    for (var k = 0; k < typeChars.length; k++) appendChar(typeChars[k].ch, typeChars[k].c);
  }

  function typeText(str, cls) {
    stopTyping();
    var gen = typeGen;
    elText.className = 'dtext' + (cls ? ' ' + cls : '');
    elText.textContent = '';
    elNext.classList.remove('on');
    var mk = parseMarkup(String(str == null ? '' : str));
    typeChars = mk.chars;
    typeFull = mk.plain; typeDone = false;
    var sp = speedNow();
    if (sp === 0) { renderAllChars(); typeDone = true; onTypeDone(); return; }
    runTyping(0, sp, gen);
  }

  function runTyping(from, sp, gen) {
    var i = from;
    typing = setInterval(function () {
      if (gen !== typeGen) { clearInterval(typing); typing = null; return; }
      if (i >= typeChars.length) { clearInterval(typing); typing = null; typeDone = true; onTypeDone(); return; }
      var tk = typeChars[i];
      appendChar(tk.ch, tk.c);
      i++;
      var ch = tk.ch;
      var extra = 0;
      if (ch === '，' || ch === '、' || ch === ',') extra = 52;
      else if (ch === '。' || ch === '！' || ch === '？' || ch === '…' || ch === '!' || ch === '?') extra = 125;
      if (extra) {
        clearInterval(typing); typing = null;
        var at = i;
        typeTimer = setTimeout(function () {
          typeTimer = null;
          if (gen !== typeGen) return;
          runTyping(at, sp, gen);
        }, extra);
      }
    }, sp);
  }

  function onTypeDone() {
    elNext.classList.add('on');
    waitingClick = true;
    if (autoMode) {
      clearTimeout(onTypeDone._t);
      onTypeDone._t = setTimeout(function () { if (autoMode && waitingClick) advance(); }, SET.autoDelay + typeFull.length * 24);
    }
  }

  function finishTyping() {
    if (!typeDone) {
      stopTyping();
      renderAllChars(); typeDone = true; onTypeDone();
      return true;
    }
    return false;
  }

  /* ------------------------------------------------------------------ 说话 */
  function say(who, ex, text) {
    var ch = CHARS[who];
    if (!ch) { narrate(text); return; }
    elName.textContent = ch.name;
    elName.style.setProperty('--nc', ch.color);
    elName.classList.add('on');
    focusChar(who, ex);
    logPush(ch.name, parseMarkup(String(text || '')).plain, who);
    speakLine(who, parseMarkup(String(text || '')).plain);
    typeText(text, '');
    waitingClick = false;
  }
  function narrate(text) {
    elName.classList.remove('on');
    ensureSoloSprite(null);
    logPush('', parseMarkup(String(text || '')).plain, 'narr');
    speakNarr(parseMarkup(String(text || '')).plain);
    typeText(text, 'narr');
    waitingClick = false;
  }
  function inner(text) {
    elName.classList.remove('on');
    ensureSoloSprite(null);
    logPush('', parseMarkup(String(text || '')).plain, 'me');
    speakNarr(parseMarkup(String(text || '')).plain);
    typeText(text, 'inner');
    waitingClick = false;
  }
  function logPush(name, text, who) {
    if (!S) return;
    S.log.push({ n: name, t: text, w: who });
    if (S.log.length > 260) S.log.shift();
  }

  /* ------------------------------------------------------------------ 配音 */
  /* 台词音频是提前用 edge-tts 生成好的，文件名 = FNV-1a(who|text)。
     Python 与 JS 两侧用同一套哈希，缺文件就静默跳过，不影响文字。 */
  function fnv1a(str) {
    var h = 0x811c9dc5;
    var bytes;
    try { bytes = new TextEncoder().encode(str); }
    catch (err) {
      bytes = [];
      for (var i = 0; i < str.length; i++) bytes.push(str.charCodeAt(i) & 0xff);
    }
    for (var j = 0; j < bytes.length; j++) {
      h ^= bytes[j];
      h = Math.imul(h, 0x01000193) >>> 0;
    }
    var hex = h.toString(16);
    while (hex.length < 8) hex = '0' + hex;
    return hex;
  }

  var curAudio = null;
  function voiceUrl(who, text) {
    return 'assets/voice/' + who + '/' + fnv1a(who + '|' + text) + '.mp3';
  }
  function stopVoice() {
    if (curAudio) { try { curAudio.pause(); } catch (e2) {} curAudio = null; }
  }
  function speakLine(who, text) {
    if (!SET.voice || skipMode) return;
    try {
      stopVoice();
      var a = new Audio(voiceUrl(who, text));
      a.volume = Math.max(0, Math.min(1, Number(SET.voiceVol)));
      var pr = a.play();
      if (pr && pr.catch) pr.catch(function () {});
      curAudio = a;
    } catch (e3) {}
  }

  /* 旁白 / 内心独白：跟着主角性别走
     男主 → assets/voice/narr/<fnv1a('narr|text')>.mp3    （男声）
     女主 → assets/voice/narr_f/<fnv1a('narr_f|text')>.mp3（女声） */
  function speakNarr(text) {
    if (!SET.voice || skipMode) return;
    var key = (S && S.gender === 'f') ? 'narr_f' : 'narr';
    try {
      stopVoice();
      var a = new Audio('assets/voice/' + key + '/' + fnv1a(key + '|' + text) + '.mp3');
      a.volume = Math.max(0, Math.min(1, Number(SET.voiceVol) * 0.85));
      var pr = a.play();
      if (pr && pr.catch) pr.catch(function () {});
      curAudio = a;
    } catch (e4) {}
  }

  /* 手机音频解锁：必须在用户手势里先播一次静音，否则后续自动播放会被浏览器拦 */
  var audioUnlocked = false;
  var SILENT_WAV = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
  function unlockAudio() {
    if (audioUnlocked) return;
    audioUnlocked = true;
    try {
      var a = new Audio(SILENT_WAV);
      a.volume = 0;
      var pr = a.play();
      if (pr && pr.catch) pr.catch(function () {});
    } catch (e5) {}
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) { var ctx = new AC(); if (ctx.resume) ctx.resume(); }
    } catch (e6) {}
  }

  /* ------------------------------------------------------------------ 好感 */
  function affAdd(who, d) {
    if (!S || !S.aff.hasOwnProperty(who)) return;
    S.aff[who] = Math.max(-20, Math.min(100, S.aff[who] + d));
    var ch = CHARS[who]; if (!ch) return;
    var el = document.createElement('div');
    el.className = 'affitem';
    el.style.color = ch.color;
    el.textContent = ch.name.replace(' ', '') + '　' + (d > 0 ? '♥ +' + d : '♡ ' + d);
    elAff.appendChild(el);
    setTimeout(function () { el.remove(); }, 2600);
  }

  /* ------------------------------------------------------------------ 流程 */
  function runNode(id) {
    var node = STORY[id];
    if (!node) { console.warn('[story] missing node:', id); toast('剧情节点缺失：' + id); return; }
    S.node = id; S.idx = 0;
    if (node.bg) setBg(node.bg);
    if (node.cast !== undefined) castSet(node.cast);
    if (node.day !== undefined) { S.day = node.day; updateHud(); }
    if (node.slot !== undefined) { S.slot = node.slot; updateHud(); }
    if (node.onEnter) node.onEnter(S);
    /* 方案：节点可以声明 route(S) 直接返回下一个节点 id —— 用来做「按 flag 分派」，
       不用再摆一排「……」假选项给玩家点。 */
    if (typeof node.route === 'function') {
      var tgt = null;
      try { tgt = node.route(S); } catch (eR) { console.warn('[story] route error', eR); }
      if (tgt) { runNode(tgt); return; }
    }
    step();
  }

  function step() {
    var node = STORY[S.node];
    if (!node) return;
    var steps = node.steps || [];
    while (S.idx < steps.length) {
      var st = steps[S.idx++];
      var r = exec(st);
      if (r === 'stop') return;
    }
    if (node.next) { runNode(node.next); return; }
    if (node.end) { showEnding(node.end); return; }
    console.warn('[story] node ran out:', S.node);
  }

  function exec(st) {
    if (!st) return;
    switch (st.t) {
      case 'bg': setBg(st.bg); return;
      case 'cast': castSet(st.list); return;
      case 'enter': {
        spriteFor(st.who).style.display = '';
        stageSolo(st.who, st.ex);
        return;
      }
      case 'exit': if (curSprite === st.who) stageSolo(null); return;
      case 'hide': hideAll(); return;
      case 'line': {
        var text = pickGender(st);
        if (st.who) say(st.who, st.ex, text); else narrate(text);
        return 'stop';
      }
      case 'inner': inner(pickGender(st)); return 'stop';
      case 'choice': openChoices(st); return 'stop';
      case 'go': runNode(st.node); return 'stop';
      case 'aff': affAdd(st.who, st.d); return;
      case 'clue':
        if (S.clues.indexOf(st.id) < 0) {
          S.clues.push(st.id);
          toast('获得线索　' + (st.name || st.id));
        }
        return;
      case 'flag': S.flags[st.k] = st.v === undefined ? true : st.v; return;
      case 'cg':
        if (META.cg.indexOf(st.id) < 0) { META.cg.push(st.id); saveJSON('gal_meta', META); }
        S.cgCount = (S.cgCount || 0) + 1;
        return;
      case 'time': timeCard(st.day, st.slot, function () { S.day = st.day; S.slot = st.slot; updateHud(); step(); }); return 'stop';
      case 'wait': busy = true; setTimeout(function () { busy = false; step(); }, st.ms || 600); return 'stop';
      case 'shake':
        if (SET.shake && elStage) { elStage.classList.add('shk'); setTimeout(function () { elStage.classList.remove('shk'); }, 500); }
        return;
      case 'end': showEnding(st.id); return 'stop';
      case 'achievement': toast(st.text || '达成'); return;
      /* ---------------- 镜头演出层 ---------------- */
      case 'zoom': fxZoom(st); return;
      case 'cam': fxCam(st); return;
      case 'scene': return fxScene(st);
      case 'flash': fxFlash(st); return;
      case 'spot': fxSpot(st); return;
      case 'cine': fxCine(st); return;
      case 'tint': fxTint(st.v || st.tint); return;
      case 'beat': fxBeat(st.who); return;
      default: return;
    }
  }

  /* ================================================================== 演出
     镜头语言：推镜、黑场过场、闪白、聚光、电影黑边、调色、心跳脉冲。
     全部是纯 CSS transform/opacity，不动画布，手机上也不掉帧。 */
  var camZ = 1, camX = 50, camY = 50;
  function applyCam(ms) {
    if (!elBgWrap) return;
    elBgWrap.style.transitionDuration = (ms || 900) + 'ms';
    elBgWrap.style.transformOrigin = camX + '% ' + camY + '%';
    elBgWrap.style.transform = 'scale(' + camZ + ')';
  }
  function fxZoom(st) {
    camZ = (st.z == null) ? 1 : st.z;
    if (st.ox != null) camX = st.ox;
    if (st.oy != null) camY = st.oy;
    applyCam(st.ms || 900);
  }
  function fxCam(st) {
    if (st.z != null) camZ = st.z;
    if (st.ox != null) camX = st.ox;
    if (st.oy != null) camY = st.oy;
    applyCam(st.ms || 1200);
    if (st.spot !== undefined) fxSpot({ who: st.spot });
    if (st.cine !== undefined) fxCine({ on: st.cine });
    if (st.tint) fxTint(st.tint);
  }
  function setBgInstant(name) { setBg(name, true); }

  function fxScene(st) {
    var ms = st.ms || 800;
    if (!elFx) { if (st.bg) setBg(st.bg); return; }
    busy = true;
    elFx.style.background = st.color || '#000';
    elFx.style.transitionDuration = (ms / 2) + 'ms';
    elFx.style.opacity = '1';
    setTimeout(function () {
      if (st.bg) setBgInstant(st.bg);
      if (st.tint) fxTint(st.tint);
      if (st.cine !== undefined) fxCine({ on: st.cine });
      setTimeout(function () {
        elFx.style.opacity = '0';
        setTimeout(function () { busy = false; step(); }, ms / 2);
      }, 50);
    }, ms / 2);
    return 'stop';
  }

  function fxFlash(st) {
    if (!elFx) return;
    elFx.style.background = st.color || '#fff';
    elFx.style.transition = 'none';
    elFx.style.opacity = String(st.a == null ? 0.82 : st.a);
    void elFx.offsetWidth;
    elFx.style.transitionDuration = (st.ms || 380) + 'ms';
    elFx.style.opacity = '0';
  }

  function fxSpot(st) {
    if (!elStage) return;
    for (var k in spriteEls) { spriteEls[k].classList.remove('lit'); }
    if (!st.who) {
      elStage.classList.remove('spotlight');
      if (elSpotGlow) elSpotGlow.style.opacity = '0';
      return;
    }
    var posMap = { left: 20, center: 50, right: 80, c1: 34, c2: 66 };
    var pos = 'center', e = spriteEls[st.who];
    if (e) { pos = e.getAttribute('data-pos') || 'center'; e.classList.add('lit'); }
    var x = posMap[pos] == null ? 50 : posMap[pos];
    elStage.style.setProperty('--spotx', x + '%');
    elStage.classList.add('spotlight');
    if (elSpotGlow) elSpotGlow.style.opacity = '1';
  }

  function fxCine(st) {
    if (!elStage) return;
    var on = st.on !== false;
    elStage.classList.toggle('cine', on);
    if (elBarTop) elBarTop.classList.toggle('on', on);
    if (elBarBot) elBarBot.classList.toggle('on', on);
  }

  function fxTint(v) {
    if (!elStage) return;
    elStage.setAttribute('data-tint', v || 'none');
  }

  function fxBeat(who) {
    var e = who ? spriteEls[who] : null;
    if (!e) return;
    e.classList.remove('beat');
    void e.offsetWidth;
    e.classList.add('beat');
    setTimeout(function () { e.classList.remove('beat'); }, 700);
  }

  function pickGender(st) {
    if (st.M !== undefined || st.F !== undefined) {
      return (S && S.gender === 'f') ? (st.F !== undefined ? st.F : st.M) : (st.M !== undefined ? st.M : st.F);
    }
    return st.text || '';
  }

  /* ------------------------------------------------------------------ 选项 */
  function openChoices(st) {
    waitingClick = false;
    elNext.classList.remove('on');
    elChoices.innerHTML = '';
    var opts = (st.opts || []).filter(function (o) {
      if (!o.cond) return true;
      try { return o.cond(S); } catch (e) { return false; }
    });
    opts.forEach(function (o, i) {
      var b = document.createElement('button');
      b.className = 'choice' + (o.secret ? ' secret' : '');
      b.innerHTML = '<span class="cl">' + '①②③④⑤'.charAt(i) + '</span>' + o.l;
      b.addEventListener('click', function (ev) {
        ev.stopPropagation();
        elChoices.classList.remove('on');
        elChoices.innerHTML = '';
        applyEffect(o.eff);
        logPush('▸ 选择', o.l, 'me');
        if (o.go) runNode(o.go); else step();
      });
      elChoices.appendChild(b);
    });
    elChoices.classList.add('on');
  }

  function applyEffect(eff) {
    if (!eff) return;
    if (eff.aff) for (var k in eff.aff) affAdd(k, eff.aff[k]);
    if (eff.clue) { if (S.clues.indexOf(eff.clue) < 0) { S.clues.push(eff.clue); toast('获得线索　' + (eff.clueName || eff.clue)); } }
    if (eff.flag) for (var f in eff.flag) S.flags[f] = eff.flag[f];
  }

  /* ------------------------------------------------------------------ 推进 */
  function advance() {
    if (busy) return;
    if (elChoices.classList.contains('on')) return;
    if ($('#panel').classList.contains('on')) return;
    if (finishTyping()) return;
    if (!waitingClick && !typeDone) return;
    waitingClick = false;
    elNext.classList.remove('on');
    step();
  }

  /* 手机兼容：click 在部分浏览器/触摸场景会丢，改成 pointerdown + touchend + click 三重触发，
     用时间戳去重，并排除所有交互控件（按钮/面板/选项），避免误推进。 */
  var lastTapAt = 0;
  function stageTap(e) {
    var t = e.target, guard = 0;
    while (t && t !== document.body && guard++ < 10) {
      if (t.matches && t.matches('button,.btn,.icon-btn,.gcard,.mini-btn,.choice,.choice .cl,#panel,.panel,.slots,.slot,.toast')) return;
      t = t.parentElement;
    }
    if (!$('#stage').classList.contains('show')) return;
    var now = Date.now();
    if (now - lastTapAt < 160) return;
    lastTapAt = now;
    advance();
  }
  ['pointerdown', 'touchend', 'click'].forEach(function (t) {
    document.addEventListener(t, stageTap, { passive: true });
  });
  document.addEventListener('keydown', function (ev) {
    if (ev.key === ' ' || ev.key === 'Enter') {
      if (!$('#stage').classList.contains('show')) return;
      ev.preventDefault(); advance();
    }
    if (ev.key === 'Escape') closePanel();
  });

  /* ------------------------------------------------------------------ HUD */
  function updateHud() {
    var d = S.day;
    elHudDay.textContent = d <= 0 ? '序　章' : '第 ' + d + ' 天';
    elHudSlot.textContent = (S.gender === 'f' ? '♀ ' : '♂ ') + (S.slot || '');
  }

  /* ------------------------------------------------------------------ 时间转场 */
  function timeCard(day, slot, cb) {
    $('#tcDay').textContent = day === 0 ? '序章' : '第 ' + day + ' 天';
    $('#tcSlot').textContent = slot || '';
    elTimecard.classList.remove('out');
    elTimecard.classList.add('on');
    setTimeout(function () {
      elTimecard.classList.add('out');
      setTimeout(function () {
        elTimecard.classList.remove('on', 'out');
        if (cb) cb();
      }, 620);
    }, 1500);
  }

  /* ------------------------------------------------------------------ 结局 */
  function showEnding(id) {
    if (id === '@good') {
      var r = (S && S.flags && S.flags.route) || 'normal';
      var key = ((S && S.gender === 'f') ? 'f_' : 'm_') + r;
      id = (window.ENDINGS && window.ENDINGS[key]) ? key : 'normal';
    }
    var e = (window.ENDINGS && window.ENDINGS[id]) || { title: id, line: '' };
    if (META.endings.indexOf(id) < 0) { META.endings.push(id); saveJSON('gal_meta', META); }
    var d = document.createElement('div');
    d.className = 'endcard on';
    d.innerHTML =
      '<div class="end-kicker">ENDING</div>' +
      '<div class="end-title">' + e.title + '</div>' +
      '<div class="end-line">' + (e.line || '') + '</div>' +
      '<div class="end-btns">' +
      '<button class="mini-btn" data-x="title">回到标题</button>' +
      '<button class="mini-btn" data-x="again">从头再来</button>' +
      '</div>';
    elStage.appendChild(d);
    d.addEventListener('click', function (ev) {
      var b = ev.target.closest('[data-x]'); if (!b) return;
      d.remove();
      if (b.getAttribute('data-x') === 'title') backToTitle();
      else { showScreen('gender'); }
    });
  }

  /* ------------------------------------------------------------------ 屏幕 */
  function showScreen(id) {
    $$('.screen').forEach(function (s) { s.classList.remove('show'); });
    var t = document.getElementById(id);
    if (t) t.classList.add('show');
    if (id === 'stage') { elDlg.classList.remove('hide'); }
  }

  function backToTitle() {
    stopVoice();
    clearInterval(typing); typing = null;
    hideAll(); setBg(null); activeBg = null;
    elChoices.classList.remove('on'); elChoices.innerHTML = '';
    showScreen('title');
  }

  /* ------------------------------------------------------------------ 起始 */
  function resetFx() {
    camZ = 1; camX = 50; camY = 50;
    if (elBgWrap) { applyCam(0); }
    hideAll();
    if (elStage) {
      elStage.classList.remove('cine');
      elStage.classList.remove('spotlight');
      elStage.setAttribute('data-tint', 'none');
      elStage.style.removeProperty('--spotx');
    }
    if (elBarTop) elBarTop.classList.remove('on');
    if (elBarBot) elBarBot.classList.remove('on');
    if (elSpotGlow) elSpotGlow.style.opacity = '0';
    for (var k in spriteEls) { spriteEls[k].classList.remove('lit'); }
    if (elFx) { elFx.style.transition = 'none'; elFx.style.opacity = '0'; }
  }

  function beginGame(gender) {
    unlockAudio();
    S = freshState(gender);
    resetFx();
    showScreen('stage');
    elOverlay.classList.add('on');
    setTimeout(function () {
      elOverlay.classList.remove('on');
      runNode('prologue');
    }, 700);
  }

  /* ------------------------------------------------------------------ 存档 */
  var SLOT_N = 6;
  function slotKey(i) { return 'gal_save_' + i; }
  function snapshot() {
    return {
      v: 1, at: Date.now(), S: S, node: S.node, idx: S.idx,
      bg: activeBg,
      day: S.day, slot: S.slot,
      last: (S.log.length ? S.log[S.log.length - 1] : { n: '', t: '—' })
    };
  }
  function doSave(i) {
    if (!S) { toast('还没有开始游戏'); return; }
    saveJSON(slotKey(i), snapshot());
    toast('已存档　槽位 ' + (i + 1));
    renderSlots(panelMode);
  }
  function doLoad(i) {
    var d = loadJSON(slotKey(i), null);
    if (!d) { toast('这个槽位是空的'); return; }
    S = d.S;
    showScreen('stage');
    elOverlay.classList.add('on');
    setTimeout(function () {
      elOverlay.classList.remove('on');
      activeBg = d.bg; setBg(d.bg, true);
      runNodeFrom(d.node, d.idx);
    }, 500);
    closePanel();
    toast('读取存档　槽位 ' + (i + 1));
  }
  function runNodeFrom(id, idx) {
    var node = STORY[id];
    if (!node) return;
    S.node = id; S.idx = idx || 0;
    if (node.bg) setBg(node.bg);
    if (node.cast !== undefined) castSet(node.cast);
    updateHud();
    step();
  }

  /* ------------------------------------------------------------------ 面板 */
  var panelMode = null;
  function openPanel(title, html, mode) {
    $('#panelTitle').textContent = title;
    elPanelBody.innerHTML = html;
    elPanel.classList.add('on');
    panelMode = mode || null;
  }
  function closePanel() { elPanel.classList.remove('on'); panelMode = null; }

  /* ---------------- 历史回廊 ---------------- */
  function openLog() {
    var arr = (S && S.log) ? S.log : [];
    var h = '<div class="log-list">';
    for (var i = Math.max(0, arr.length - 120); i < arr.length; i++) {
      var e = arr[i];
      var nm = e.n ? '<b>' + e.n + '</b>' : '';
      h += '<div class="log-item' + (e.w === 'narr' ? ' narr' : (e.w === 'me' ? ' me' : '')) + '">' + nm + '<span>' + e.t + '</span></div>';
    }
    if (!arr.length) h += '<div class="log-item narr"><span>还没有记录。</span></div>';
    h += '</div>';
    openPanel('历史记录　·　' + arr.length + ' 条', h, 'log');
    setTimeout(function () {
      var lb = elPanelBody.querySelector('.log-list');
      if (lb) lb.scrollTop = lb.scrollHeight;
    }, 60);
  }

  /* ---------------- SKIP：瞬间显示 + 自动推进 ---------------- */
  var skipTimer = null;
  function setSkip(on) {
    skipMode = !!on;
    if (skipTimer) { clearTimeout(skipTimer); skipTimer = null; }
    if (skipMode) {
      (function loop() {
        if (!skipMode) return;
        if (elChoices.classList.contains('on')) { setSkip(false); syncTools(); return; }
        if (waitingClick) advance();
        skipTimer = setTimeout(loop, 110);
      })();
    }
    syncTools();
  }

  /* ---------------- AUTO 开关 ---------------- */
  function setAuto(on) {
    autoMode = !!on;
    if (autoMode && waitingClick) {
      clearTimeout(onTypeDone._t);
      onTypeDone._t = setTimeout(function () { if (autoMode && waitingClick) advance(); }, SET.autoDelay + 200);
    }
    syncTools();
  }

  function syncTools() {
    var t = document.getElementById('dlgTools');
    if (!t) return;
    var a = t.querySelector('[data-tool="auto"]');
    var s = t.querySelector('[data-tool="skip"]');
    if (a) a.classList.toggle('on', autoMode);
    if (s) s.classList.toggle('on', skipMode);
  }

  function bindTools() {
    var t = document.getElementById('dlgTools');
    if (!t) return;
    t.addEventListener('click', function (ev) {
      var b = ev.target.closest ? ev.target.closest('[data-tool]') : null;
      if (!b) return;
      ev.stopPropagation();
      var k = b.getAttribute('data-tool');
      if (k === 'auto') setAuto(!autoMode);
      else if (k === 'skip') setSkip(!skipMode);
      else if (k === 'log') openLog();
      else if (k === 'save') { stopVoice(); (typeof openSavePanel === 'function') ? openSavePanel() : openPanel('存档', '<div class="log-item narr"><span>读档界面开发中</span></div>', 'save'); }
      else if (k === 'menu') { stopVoice(); openGameMenu(); }
    }, true);
  }

  function renderSlots(mode) {
    var h = '<div class="slots">';
    for (var i = 0; i < SLOT_N; i++) {
      var d = loadJSON(slotKey(i), null);
      if (d) {
        var bgimg = d.bg ? 'assets/bg/' + d.bg + '.jpg' : '';
        var last = (d.last && d.last.t) ? d.last.t.slice(0, 30) : '—';
        var dt = new Date(d.at);
        h += '<div class="slot" data-slot="' + i + '">' +
          '<div class="slot-thumb" style="background-image:url(\'' + bgimg + '\')">' +
          '<div class="slot-tag">第 ' + d.day + ' 天　' + (d.slot || '') + '</div></div>' +
          '<div class="slot-meta"><div class="slot-line1">' + esc(last) + '</div>' +
          '<div class="slot-line2">' + dt.toLocaleString('zh-CN') + '　·　' + (d.S.gender === 'f' ? '女生' : '男生') + '</div></div></div>';
      } else {
        h += '<div class="slot empty" data-slot="' + i + '">' +
          '<div class="slot-thumb">空　槽位 ' + (i + 1) + '</div>' +
          '<div class="slot-meta"><div class="slot-line2">未使用</div></div></div>';
      }
    }
    h += '</div>';
    openPanel(mode === 'save' ? '存档' : '读档', h, mode);
    $$('.slot').forEach(function (el) {
      el.addEventListener('click', function () {
        var i = parseInt(el.getAttribute('data-slot'), 10);
        if (mode === 'save') doSave(i);
        else doLoad(i);
      });
    });
  }

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]; }); }

  /* 游戏内菜单 */
  function openGameMenu() {
    var h = '<div style="display:flex;flex-direction:column;gap:10px">';
    [['log', '回　想'], ['settings', '设　置'], ['title', '回到标题']].forEach(function (x) {
      h += '<button class="choice" style="width:100%;opacity:1;transform:none;animation:none;text-align:center" data-m="' + x[0] + '">' + x[1] + '</button>';
    });
    h += '</div>';
    openPanel('菜单', h, 'menu');
    $$('[data-m]').forEach(function (b) {
      b.addEventListener('click', function () {
        var m = b.getAttribute('data-m');
        if (m === 'save') renderSlots('save');
        if (m === 'load') renderSlots('load');
        if (m === 'log') renderLog();
        if (m === 'settings') renderSettings();
        if (m === 'title') { closePanel(); backToTitle(); }
      });
    });
  }

  function renderLog() {
    var h = '';
    (S ? S.log : []).slice(-120).forEach(function (l) {
      var cls = l.w === 'narr' ? 'logline narr' : (l.w === 'me' ? 'logline me' : 'logline');
      h += '<div class="' + cls + '">' + (l.n ? '<b>' + esc(l.n) + '</b>' : '') + esc(l.t) + '</div>';
    });
    openPanel('回想', h || '<div style="color:#9a92b4">还没有记录</div>', 'log');
  }

  function renderSettings() {
    var h = '';
    function seg(key, label, sub, opts) {
      var s = '<div class="setrow"><div class="setlabel">' + label + (sub ? '<small>' + sub + '</small>' : '') + '</div><div class="seg">';
      opts.forEach(function (o) {
        s += '<button data-k="' + key + '" data-v="' + o[0] + '" class="' + (SET[key] === o[0] ? 'on' : '') + '">' + o[1] + '</button>';
      });
      return s + '</div></div>';
    }
    h += seg('textSpeed', '文字速度', '', [['slow', '慢'], ['normal', '普通'], ['fast', '快'], ['instant', '瞬间']]);
    h += seg('autoDelay', '自动播放间隔', '', [[1100, '短'], [1700, '普通'], [2600, '长']]);
    h += seg('voice', '角色配音', '提前用 AI 生成，第一次会有短暂加载', [[true, '开'], [false, '关']]);
    h += seg('voiceVol', '配音音量', '', [[0.4, '小'], [0.9, '中'], [1, '大']]);
    h += seg('sakura', '樱花粒子', '', [['off', '关'], ['low', '低'], ['mid', '中'], ['high', '高']]);
    h += seg('shake', '画面震动', '', [[true, '开'], [false, '关']]);
    h += '<div class="setrow"><div class="setlabel">清除全部存档<small>不可恢复</small></div>' +
      '<div class="seg"><button class="danger" data-clear="1">清除</button></div></div>';
    openPanel('设置', h, 'settings');
    $$('[data-k]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-k'), v = b.getAttribute('data-v');
        if (v === 'true') v = true; else if (v === 'false') v = false;
        else if (!isNaN(Number(v))) v = Number(v);
        SET[k] = v; saveJSON('gal_mm_settings', SET);
        if (k === 'sakura') initSakura();
        renderSettings();
      });
    });
    var c = elPanelBody.querySelector('[data-clear]');
    if (c) c.addEventListener('click', function () {
      if (!confirm('确定清除全部 6 个存档？此操作不可恢复。')) return;
      for (var i = 0; i < SLOT_N; i++) localStorage.removeItem(slotKey(i));
      toast('存档已清除');
    });
  }

  var CG_LIST = [
    ['cg_meeting', '五个人的走廊', '第 2 天　海报投票'],
    ['cg_night', '凌晨的委员会室', '第 3 天　通宵改方案'],
    ['cg_rooftop', '天台', '第 4 天　一起看天空'],
    ['cg_hero', '樱丘祭　最后一天', '开屏主视觉'],
    ['cg_end', '五个筒', '真结局']
  ];
  var CHAR_ORDER = ['chinatsu', 'mio', 'yui', 'chikage'];
  function renderGallery() {
    var h = '<div class="char-grid">';
    CHAR_ORDER.forEach(function (k) {
      var c = CHARS[k]; if (!c) return;
      h += '<div class="char-card">' +
        '<div class="char-pic"><img src="assets/char/' + k + '.png" alt="' + c.name + '"></div>' +
        '<div class="char-info">' +
          '<div class="char-name" style="color:' + (c.color || '#fff') + '">' + c.name + '</div>' +
          '<div class="char-kana">' + (c.kana || '') + '</div>' +
          '<div class="char-role">' + (c.role || '') + '</div>' +
          '<p class="char-line">' + (c.line || '') + '</p>' +
          '<p class="char-desc">' + (c.desc || '') + '</p>' +
          '<div class="char-secret"><b>秘密</b>' + (c.secret || '') + '</div>' +
        '</div>' +
      '</div>';
    });
    h += '</div>';

    h += '<div class="gal-block"><div class="gal-h">CG 鉴赏　' + META.cg.length + ' / ' + CG_LIST.length + '</div><div class="gal-grid">';
    CG_LIST.forEach(function (c) {
      var got = META.cg.indexOf(c[0]) >= 0;
      h += '<div class="gal-item"><div class="gal-img ' + (got ? '' : 'locked') + '" style="' +
        (got ? "background-image:url('assets/menu-bg.jpg')" : '') + '">' + (got ? '' : '？') +
        '</div><div class="gal-name">' + (got ? c[1] : '？？？') + '<small>' + c[2] + '</small></div></div>';
    });
    h += '</div></div>';

    var ek = Object.keys(window.ENDINGS || {});
    h += '<div class="gal-block"><div class="gal-h">结局收集　' + META.endings.length + ' / ' + ek.length + '</div>';
    h += '<div class="seg" style="justify-content:flex-start">';
    ek.forEach(function (k) {
      var got = META.endings.indexOf(k) >= 0;
      h += '<span class="mini-btn" style="' + (got ? 'color:#ffd9a8;border-color:rgba(255,214,140,.5)' : 'opacity:.42') + '">' +
        (got ? window.ENDINGS[k].title : '？？？') + '</span>';
    });
    h += '</div></div>';

    openPanel('人物　·　鉴赏', h, 'gallery');
  }

  /* ------------------------------------------------------------------ 樱花 */
  var cv = document.getElementById('sakura'), cx = cv.getContext('2d');
  var petals = [], raf = null, W = 0, H = 0, dpr = Math.min(devicePixelRatio || 1, 2);
  var DEN = { off: 0, low: 18, mid: 40, high: 78 };
  function initSakura() {
    var n = DEN[SET.sakura] === undefined ? 40 : DEN[SET.sakura];
    petals = [];
    for (var i = 0; i < n; i++) petals.push(newPetal(true));
    if (raf) { cancelAnimationFrame(raf); raf = null; }
    if (n > 0) loop();
  }
  function newPetal(init) {
    return {
      x: Math.random() * W,
      y: init ? Math.random() * H : -20,
      r: 3.2 + Math.random() * 5.4,
      vy: 18 + Math.random() * 34,
      vx: -14 + Math.random() * 28,
      a: Math.random() * Math.PI * 2,
      va: (-0.5 + Math.random()) * 0.02,
      sw: Math.random() * Math.PI * 2,
      o: 0.30 + Math.random() * 0.45
    };
  }
  function resizeSakura() {
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  function loop() {
    raf = requestAnimationFrame(loop);
    if (!petals.length) return;
    cx.clearRect(0, 0, W, H);
    for (var i = 0; i < petals.length; i++) {
      var p = petals[i];
      p.sw += 0.012;
      p.x += p.vx * 0.016 + Math.sin(p.sw) * 0.5;
      p.y += p.vy * 0.016;
      p.a += p.va;
      if (p.y > H + 24) { petals[i] = newPetal(false); continue; }
      if (p.x < -30) p.x = W + 20;
      if (p.x > W + 30) p.x = -20;
      drawPetal(p);
    }
  }
  function drawPetal(p) {
    cx.save();
    cx.translate(p.x, p.y);
    cx.rotate(p.a);
    cx.globalAlpha = p.o;
    cx.beginPath();
    var r = p.r;
    cx.moveTo(0, -r);
    cx.bezierCurveTo(r * 0.95, -r * 0.55, r * 0.7, r * 0.65, 0, r);
    cx.bezierCurveTo(-r * 0.7, r * 0.65, -r * 0.95, -r * 0.55, 0, -r);
    var g = cx.createLinearGradient(0, -r, 0, r);
    g.addColorStop(0, '#ffe1ef');
    g.addColorStop(1, '#f7a8c8');
    cx.fillStyle = g;
    cx.fill();
    cx.restore();
  }

  /* ------------------------------------------------------------------ Toast */
  var toastT = null;
  function toast(msg) {
    elToast.textContent = msg;
    elToast.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { elToast.classList.remove('on'); }, 1900);
  }

  /* ------------------------------------------------------------------ 标题按钮 */
  $$('#title [data-act]').forEach(function (b) {
    b.addEventListener('click', function () {
      var a = b.getAttribute('data-act');
      if (a === 'start') {
        var any = false;
        for (var i = 0; i < SLOT_N; i++) if (localStorage.getItem(slotKey(i))) { any = true; break; }
        if (any) {
          showConfirm('已经有存档了。要开始新游戏吗？', '开始新的', '读取存档', function () { showScreen('gender'); }, function () { renderSlots('load'); });
        } else showScreen('gender');
      }
      if (a === 'load') { toast('存档功能还没开放 —— 刷新页面就是新的一局'); return; }
      if (a === 'settings') renderSettings();
      if (a === 'gallery') renderGallery();
      if (a === 'exit') doExit();
    });
  });

  function showConfirm(msg, a1, a2, f1, f2) {
    var h = '<div style="padding:6px 2px 2px"><div style="font-size:14px;line-height:1.8;color:#e9e1fa">' + esc(msg) + '</div>' +
      '<div class="seg" style="justify-content:flex-end;margin-top:18px">' +
      '<button data-z="1" style="padding:9px 22px">' + a1 + '</button>' +
      '<button data-z="2" style="padding:9px 22px">' + a2 + '</button></div></div>';
    openPanel('确认', h, 'confirm');
    elPanelBody.querySelector('[data-z="1"]').addEventListener('click', function () { closePanel(); f1 && f1(); });
    elPanelBody.querySelector('[data-z="2"]').addEventListener('click', function () { closePanel(); f2 && f2(); });
  }

  $$('#gender .gcard').forEach(function (b) {
    b.addEventListener('click', function () { beginGame(b.getAttribute('data-g')); });
  });
  $$('#gender [data-act="back-title"]').forEach(function (b) {
    b.addEventListener('click', function () { showScreen('title'); });
  });

  $('#btnMenu').addEventListener('click', function (ev) { ev.stopPropagation(); openGameMenu(); });
  $('#panelClose').addEventListener('click', closePanel);
  elPanel.addEventListener('click', function (ev) { if (ev.target === elPanel) closePanel(); });

  function doExit() {
    showConfirm('要离开樱丘吗？', '再见', '再玩一会', function () {
      elOverlay.classList.add('on');
      setTimeout(function () {
        try { window.close(); } catch (e) {}
        document.body.innerHTML =
          '<div style="position:fixed;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;' +
          'gap:26px;background:#05040a;font-family:inherit;color:#cfc4e6">' +
          '<div style="font-size:13px;letter-spacing:.5em;color:rgba(200,186,230,.5)">明天见。</div>' +
          '<button onclick="location.reload()" style="padding:11px 34px;border-radius:999px;border:1px solid rgba(196,140,250,.5);' +
          'background:rgba(140,70,210,.24);color:#f0e8ff;font-size:13px;letter-spacing:.2em;cursor:pointer">重新进入</button></div>';
      }, 900);
    }, function () {});
  }

  /* ------------------------------------------------------------------ 启动 */

  /* 转屏后按新方向重新加载背景图 */
  function reapplyBg() {
    var keep = activeBg;
    if (!keep) return;
    activeBg = null;
    setBg(keep, true);
  }

  window.addEventListener('resize', function () { resizeSakura(); reapplyBg(); });
  window.addEventListener('orientationchange', function () { setTimeout(reapplyBg, 260); });
  resizeSakura(); initSakura();
  /* 截图用：?still=1 关掉所有过渡，避免无头浏览器抓到中间帧 */
  if (/[?&]still=1/.test(location.search)) document.documentElement.classList.add('still');

  /* 调试：URL 带 #gallery 直接打开鉴赏面板（截图/验收用） */
  if (location.hash === '#gallery') setTimeout(renderGallery, 200);

  /* 调试直达：URL 带 #n=<节点id> 直接从该节点开始（仅用于截图/排查，不碰存档） */
  (function debugJump() {
    var m = /[#&]n=([a-z0-9_]+)/i.exec(location.hash || '');
    if (!m) return;
    setTimeout(function () {
      S = freshState('m');
      showScreen('stage');
      var ov = document.getElementById('overlay');
      if (ov) ov.classList.remove('on');
      setTimeout(function () { runNode(m[1]); }, 120);
    }, 320);
  })();
  bindTools();
  syncTools();
  /* 调试/自检接口：只在控制台或自动化脚本里用，不影响正常游玩 */
  window.__galDebug = {
    advance: function () { advance(); },
    finishType: function () { finishTyping(); advance(); },
    state: function () { return S; },
    fx: function () {
      return {
        node: S ? S.node : null,
        cine: elStage ? elStage.classList.contains('cine') : false,
        tint: elStage ? elStage.getAttribute('data-tint') : null,
        spotlight: elStage ? elStage.classList.contains('spotlight') : false,
        cam: elBgWrap ? (elBgWrap.style.transform || 'none') : null,
        barOn: elBarTop ? elBarTop.classList.contains('on') : false,
        txEm: document.querySelectorAll('#dtext .tx-em').length,
        txTremble: document.querySelectorAll('#dtext .tx-tremble').length,
        sprites: document.querySelectorAll('.sprite.on').length,
        lit: document.querySelectorAll('.sprite.lit').length
      };
    }
  };
  console.log('%c 第五个筒 · engine ready ',  'background:#7c2fc9;color:#fff;padding:2px 6px');
})();
