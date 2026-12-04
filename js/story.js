/* ==========================================================================
   校园生活模拟 · 第五个筒   story.js
   全部剧本内容。引擎只负责演，这里负责说什么。
   ========================================================================== */

window.CHARS = {
  chinatsu: {
    name: '日向 千夏', color: '#ffbd6b',
    kana: 'ひなた ちなみ',
    role: '宣传组　·　元气担当',
    line: '把「我来吧」当口头禅的人。',
    desc: '樱丘祭执行委员会的发起人。嗓门比谁都大，决定比谁都快。转学第一天就把新来的你拖进了器材室，理由只有一句「人不够」。',
    secret: '家里已经替她交了退社申请，生效时间是樱丘祭结束之后。她还没告诉任何人。',
    voice: 'zh-CN-XiaoyiNeural', pitch: 1.14, rate: 1.06
  },
  mio: {
    name: '白鸟 澪', color: '#8fb8ff',
    kana: 'しらとり みお',
    role: '委员长　·　冷静担当',
    line: '把每件事做到不出错，代价是不让任何人靠近。',
    desc: '二年三班，成绩年级前三。说话精确到标点，从不迟到四分钟以上。委员会真正在做决定的人，也是唯一会记得检查门有没有锁的人。',
    secret: '她抽屉里有五张空白的退任书。其中最上面那一张，已经填好了自己的名字。',
    voice: 'zh-CN-XiaoxiaoNeural', pitch: 1.0, rate: 0.96
  },
  yui: {
    name: '小野寺 结衣', color: '#c9a6ff',
    kana: 'おのでら ゆい',
    role: '总务　·　老好人',
    line: '永远笑着说「没事」，永远最后一个走。',
    desc: '委员会里唯一记得每个人忌口的人。搬桌子、跑腿、算账、劝架，全是她。没有人问过她累不累，因为看起来她永远不会累。',
    secret: '三个月前的处方签还压在保健室的桌上。她把它翻过去的速度，比谁都快。',
    voice: 'zh-CN-XiaoyiNeural', pitch: 1.04, rate: 0.98
  },
  chikage: {
    name: '柊 千景', color: '#8fe3b4',
    kana: 'ひいらぎ ちかげ',
    role: '设计　·　毒舌担当',
    line: '嘴上最不客气，眼睛最会看人。',
    desc: '负责海报与配色。会在天台上一个人画到天黑，也会在会议上一句话把气氛冻住——因为她说的通常是对的。',
    secret: '九月之前，她就要离开这座城市。录取通知已经到手了，她还没决定要不要去。',
    voice: 'zh-CN-XiaoxiaoNeural', pitch: 0.9, rate: 1.0
  }
};

window.ENDINGS = {
  normal:  { title: '七日之后', line: '学园祭结束了。日子照旧。' },
  true_e:  { title: '第五个筒', line: '你把七年前的缺口，补上了。' },
  hidden:  { title: '五个筒', line: '它们靠在一起，像一直就该在那里。' },
  m_chinatsu: { title: '还要一起跑', line: '她跑在前面，回头喊你的名字。' },
  m_mio:   { title: '她第一次笑', line: '那本书的借书卡上，多了你的名字。' },
  m_yui:   { title: '不用勉强自己', line: '她终于在人前哭了一次。' },
  m_chikage: { title: '机场的那句话', line: '她说，等我回来。' },
  f_chinatsu: { title: '妹妹一样的她', line: '她说，姐姐，明年还一起。' },
  f_mio:   { title: '她只对你说的话', line: '只有你听过她那样说话。' },
  f_yui:   { title: '一起哭的那个晚上', line: '两个人的眼睛都肿了。' },
  f_chikage: { title: '她走之前的那封信', line: '信里只写了一个字：等我。' }
};

/* --------------------------------------------------------------- 小工具 */
function L(who, ex, text) { return { t: 'line', who: who, ex: ex, text: text }; }
function N(text) { return { t: 'line', text: text }; }
function I(text) { return { t: 'inner', text: text }; }
function G(who, ex, mm, ff) { return { t: 'line', who: who, ex: ex, M: mm, F: ff }; }
function B(bg) { return { t: 'bg', bg: bg }; }
function C() { return { t: 'cast', list: Array.prototype.slice.call(arguments) }; }
function A(who, d) { return { t: 'aff', who: who, d: d }; }
function CL(id, name) { return { t: 'clue', id: id, name: name }; }
function T(day, slot) { return { t: 'time', day: day, slot: slot }; }
function GO(n) { return { t: 'go', node: n }; }
function CG(id) { return { t: 'cg', id: id }; }

/* --- 镜头演出 helper（20261204h） --- */
function ZOOM(z, ms, ox, oy) { return { t: 'zoom', z: z, ms: ms || 900, ox: ox, oy: oy }; }
function CAM(o) { var c = { t: 'cam' }; for (var k in o) c[k] = o[k]; return c; }
function SCENE(bg, ms) { return { t: 'scene', bg: bg, ms: ms || 900 }; }
function FLASH(a, ms) { return { t: 'flash', a: a, ms: ms || 380 }; }
function SPOT(who) { return { t: 'spot', who: who }; }
function CINE(on) { return { t: 'cine', on: on !== false }; }
function TINT(v) { return { t: 'tint', v: v }; }
function BEAT(who) { return { t: 'beat', who: who }; }

/* =============================================================== 序章 */
var STORY = {};

STORY.prologue = {
  bg: 'gate', cast: [], day: 0, slot: '四月　转学第一天',
  next: 'p_class',
  steps: [
    CINE(true),
    ZOOM(1.055, 3400, 50, 46),
    N('四月的风把樱花吹得像在下雪。'),
    N('私立樱丘学园的正门比照片里高，也比照片里旧。'),
    N('今天是转学第一天。'),
    I('（……名字报过了。班级知道了。接下来该干什么？）'),
    N('没人告诉我。'),
    N('于是我把书包带子往上拽了一下，走进了校门。'),
    B('hallway'),
    N('走廊里全是脚步声。有人在跑，有人在喊，有人在笑。'),
    N('樱花从窗外飘进来，落在鞋柜上，没人去扫。'),
    I('（这所学校，好像不太管这些事。）'),
    CINE(false)
  ]
};

STORY.p_class = {
  bg: 'classroom', cast: ['chinatsu'], day: 0, slot: '教室',
  next: 'p_chinatsu',
  steps: [
    N('二年三班。门牌是新的，木纹还亮着。'),
    N('班主任把我推到讲台前，说了句「大家照顾一下」，就走了。'),
    N('三十几双眼睛看我。我报了名字。'),
    I('（……然后呢。然后该说什么。）'),
    N('沉默持续了大概三秒。'),
    N('第四秒，教室最后排有人举手——不对，是直接把整条手臂甩了起来。'),
    FLASH(0.30, 460),
    SPOT('chinatsu'),
    L('chinatsu', 'happy', '「你！新来的！坐我前面吧，那儿空着！」'),
    BEAT('chinatsu'),
    N('她站起来，椅子在地上拖出一声长响。'),
    L('chinatsu', 'smile', '「我叫日向千夏。日向的日向，千夏的千夏。」'),
    I('（……这解释等于没解释。）'),
    L('chinatsu', 'happy', '「反正——你叫什么来着？再说一遍，刚才没听清。」'),
    N('全班笑了。'),
    I('（奇怪。我好像没有那么紧张了。）')
  ]
};

STORY.p_chinatsu = {
  bg: 'classroom', cast: ['chinatsu'], day: 0, slot: '教室',
  steps: [
    N('上午的课在一种奇怪的节奏里过去了。'),
    N('放学铃响的瞬间，日向千夏已经站在我桌边了。'),
    L('chinatsu', 'serious', '「你，跟我来。」'),
    G('chinatsu', 'surprise',
      '「学生会那边说，樱丘祭执行委员会今年人数不够，要解散。」',
      '「学生会那边说，樱丘祭执行委员会今年人数不够，要解散。」'),
    L('chinatsu', 'sad', '「现在只有*四个人*。四个！你知道四个人办一场全校的祭典是什么概念吗。」'),
    I('（我不知道。我连樱丘祭是什么都不知道。）'),
    { t: 'choice', opts: [
      { l: '「好。」什么也没问就跟着走。',
        go: 'p_chinatsu_yes',
        eff: { aff: { chinatsu: 5 } } },
      { l: '「等一下，我还没——」「不等。」',
        go: 'p_chinatsu_no',
        eff: { aff: { chinatsu: 3 } } },
      { l: '「我想先去学生会问清楚，再决定。」',
        go: 'p_chinatsu_ask',
        eff: { aff: { chinatsu: 1, mio: 2 } } }
    ] }
  ]
};

STORY.p_chinatsu_yes = {
  bg: 'hallway', cast: ['chinatsu'], day: 0, slot: '走廊',
  next: 'p_club',
  steps: [
    N('我什么也没问，站了起来。'),
    L('chinatsu', 'surprise', '「……诶。你不问为什么？」'),
    N('我想了想。'),
    I('（因为我今天，谁都不认识。）'),
    N('我说：「反正也没别的事。」'),
    N('她愣了两秒，然后笑得眼睛都没了。'),
    L('chinatsu', 'happy', '「你人不错嘛！」'),
    L('chinatsu', 'happy', '「决定了，从今天起你是委员会的第五个人。不许多嘴。」'),
    I('（……第五个。）')
  ]
};

STORY.p_chinatsu_no = {
  bg: 'hallway', cast: ['chinatsu'], day: 0, slot: '走廊',
  next: 'p_club',
  steps: [
    N('要说的话还没出口，手腕已经被抓住了。'),
    L('chinatsu', 'happy', '「不等。」'),
    N('她拉着我穿过整条走廊，跑得比我还快。'),
    L('chinatsu', 'smile', '「反正你也没地方去，对吧。」'),
    I('（被看穿了。）'),
    N('等我反应过来，已经站在一间挂着手写木牌的教室门前了。'),
    N('屋里传来一个很轻的声音：'),
    L('mio', 'serious', '「日向，你又迟到了四分钟。」')
  ]
};

STORY.p_chinatsu_ask = {
  bg: 'hallway', cast: ['chinatsu'], day: 0, slot: '走廊',
  next: 'p_club',
  steps: [
    N('「我想先去学生会问清楚，再决定。」'),
    N('她愣住了。'),
    L('chinatsu', 'sad', '「……哦。也行。」'),
    N('她跟着我一起去了。学生会办公室里坐着一个留着黑长直发的女生，正在整理文件。'),
    L('mio', 'serious', '「日向。你带了个不认识的人来。」'),
    L('chinatsu', 'sad', '「他是新来的。可能愿不愿意帮忙……」'),
    L('mio', 'serious', '「不是愿不愿意的问题。是程序的问题。他今天才转来，名单上还没有他。」'),
    N('她抬头看我，说话很轻，但一个字都没多。'),
    L('mio', 'serious', '「不过，谢谢你愿意先来问。」'),
    N('那是今天第一次，有人先问我意见，再让我走。'),
    I('（……这个人会记事情。）')
  ]
};

STORY.p_club = {
  bg: 'clubroom', cast: ['mio', 'yui', 'chikage', 'chinatsu'], day: 0, slot: '委员会室',
  next: 'p_club_m',
  steps: [
    N('樱丘祭执行委员会的本部，是一间废弃的器材室。'),
    N('木牌是用马克笔写的，边上贴了胶带，字有点歪。'),
    N('屋里堆着前几届留下的纸箱、海报卷、坏掉的折叠桌，还有四个人。'),
    B('clubroom'), C('mio', 'yui', 'chikage', 'chinatsu'),
    L('yui', 'smile', '「啊，来了来了！你就是那个转学生吧？我是小野寺结衣，总务。」'),
    L('yui', 'happy', '「诶嘿，其实就是打杂的意思。」'),
    N('角落里有人坐在倒扣的椅子上，托着下巴看我，一句话没说。'),
    L('chikage', 'smile', '「——长得挺有意思的。」'),
    L('chikage', 'smile', '「柊千景。设计。别指望我客气。」'),
    L('mio', 'serious', '「白鸟澪，委员长。」'),
    L('mio', 'serious', '「先说清楚：今年的樱丘祭只有七天准备时间。做不完，学校会把它改成一场普通的半天活动。」'),
    L('mio', 'serious', '「那时候这个委员会，就散。」'),
    N('屋里安静了一下。'),
    L('chinatsu', 'happy', '「所以要加油啊！」'),
    L('chikage', 'smile', '「说得好像你有加过油一样。」'),
    L('chinatsu', 'sad', '「我有！」'),
    N('结衣笑出了声。澪叹了口气。')
  ]
};

STORY.p_club_m = {
  bg: 'clubroom', cast: ['mio', 'yui', 'chikage', 'chinatsu'], day: 0, slot: '委员会室',
  steps: [
    N('澪把一张分工表推到桌上。'),
    L('mio', 'serious', '「五个人，四份活。宣传、总务、设计、还有对外联络。」'),
    L('mio', 'serious', '「我一个人带两份，剩下三个人各一份。」'),
    N('她说完，抬起头，忽然看向我。'),
    L('mio', 'surprise', '「……多了一个人。」'),
    N('屋里四个人，五双眼睛，只剩下我还没被安排。'),
    L('chikage', 'smile', '「哎哟。那这份怎么算。」'),
    { t: 'choice', opts: [
      { l: '什么也不说，过去把角落那堆折叠桌搬出来摆好。',
        go: 'p_labor', eff: { aff: { chinatsu: 2, mio: 2, yui: 2, chikage: 2 } } },
      { l: '站在原地，等她们决定。',
        go: 'p_wait', eff: { aff: { chikage: -2 } } },
      { l: '「我负责什么？直接告诉我。」',
        go: 'p_ask', eff: { aff: { mio: 4 } } }
    ] }
  ]
};

STORY.p_labor = {
  bg: 'clubroom', cast: ['chinatsu', 'chikage'], day: 0, slot: '委员会室',
  next: 'p_archive',
  steps: [
    N('我什么也没说，走到角落，把折叠桌一张一张搬出来，支在地上。'),
    N('灰很大。桌子腿有一条是歪的。'),
    N('屋里安静了几秒。'),
    L('chinatsu', 'surprise', '「哇。」'),
    L('chikage', 'smile', '「……行动派啊。」'),
    L('yui', 'happy', '「谢谢谢谢！那个桌角我来垫一下。」'),
    N('澪没说话。她从抽屉里拿出一块抹布，递了过来。'),
    L('mio', 'smile', '「桌子擦一下。灰太多了。」'),
    N('那是她第一次对我笑。虽然幅度小得像没笑。')
  ]
};

STORY.p_wait = {
  bg: 'clubroom', cast: ['chikage', 'chinatsu'], day: 0, slot: '委员会室',
  next: 'p_archive',
  steps: [
    N('我站在原地，等她们决定。'),
    N('没有人说话。'),
    L('chikage', 'serious', '「哦，男生就是这样。」'),
    N('她说得很轻，像随口一句。'),
    L('chinatsu', 'sad', '「千景……」'),
    L('chikage', 'smile', '「我又没说错。」'),
    N('最后是结衣把一张椅子推给我，笑着说「先坐一下吧」。'),
    I('（……刚才那一下，我应该动起来的。）')
  ]
};

STORY.p_ask = {
  bg: 'clubroom', cast: ['mio'], day: 0, slot: '委员会室',
  next: 'p_archive',
  steps: [
    N('「我负责什么？直接告诉我。」'),
    N('澪抬起头。'),
    N('她张了张嘴，没说出话。'),
    L('mio', 'surprise', '「……你不问为什么是你？」'),
    N('「因为你说了五个人、四份活。」我说。「多出来的那个，总得有人接。」'),
    N('她看着我，很认真地看了几秒。'),
    L('mio', 'smile', '「对外联络。学校、商店街、还有家长会。」'),
    L('mio', 'smile', '「最难的一份。给你了。」'),
    L('chikage', 'surprise', '「哇哦。委员长笑了。」'),
    L('mio', 'serious', '「没有。」'),
    L('chikage', 'smile', '「笑了。」'),
    N('澪低下头去，耳朵有点红。')
  ]
};

STORY.p_archive = {
  bg: 'archive', cast: [], day: 0, slot: '旧档案室',
  next: 'p_archive2',
  steps: [
    N('分工定下来之后，澪说：「海报的底稿要参考以前的样式。旧档案室在楼下。」'),
    N('「谁去？」'),
    N('没有人动。'),
    I('（……刚说我是对外联络。）'),
    N('于是我去了。'),
    B('archive'),
    N('旧档案室比想象中大。纸箱堆到天花板，空气里有一股纸发霉的味道。'),
    N('只有一扇小窗，光从上面斜下来，照出满屋的灰。'),
    N('靠墙的架子上，立着五六个旧海报筒。'),
    N('其中一卷，没有人认领。封口的胶带裂开了。'),
    { t: 'choice', opts: [
      { l: '直接打开看。',
        go: 'p_open', eff: { clue: 'poster', clueName: '七年前的海报原稿' } },
      { l: '先拿上去问她们认不认得。',
        go: 'p_askfirst', eff: { aff: { mio: 3 } } },
      { l: '原样放回去。不属于我的东西。',
        go: 'p_leave' }
    ] }
  ]
};

STORY.p_open = {
  bg: 'archive', cast: [], day: 0, slot: '旧档案室',
  next: 'p_archive2',
  steps: [
    N('我把筒倒过来，抽出一卷纸。'),
    N('很旧。边缘发黄，纸角脆得掉渣。'),
    N('摊开。'),
    N('是一张海报原稿。'),
    N('画的是一座学校的天台，最后一天的黄昏。栏杆、水塔、被夕阳染红的地面。'),
    N('还有五个人的背影。'),
    N('五个人并排站着，看着落日。'),
    N('右下角有签名。五个名字，挤在一起，用的是同一支笔。'),
    I('（五个人的背影。五个签名。）'),
    N('我数了一遍画面上的人。'),
    N('一、二、三、四。'),
    N('——只有四个。'),
    N('第五个身影的位置，被一层白色的颜料，很用力地涂掉了。'),
    { t: 'shake' },
    I('（……为什么。）'),
    CL('poster', '七年前的海报原稿'),
    CG('cg_meeting')
  ]
};

STORY.p_askfirst = {
  bg: 'archive', cast: [], day: 0, slot: '旧档案室',
  next: 'p_archive2',
  steps: [
    N('我抱着那卷筒回到委员会室。'),
    N('「这个没人认领，我打开看看可以吗。」'),
    L('mio', 'serious', '「……给我。」'),
    N('澪接过去，刚要抽，结衣从旁边跑过来，手一碰——'),
    N('「嘶啦。」'),
    N('海报的右下角被撕掉了一块。'),
    L('yui', 'sad', '「啊——对不起对不起对不起！」'),
    L('mio', 'serious', '「……没关系。不是我撕的。」'),
    N('她说这话的时候，眼睛一直没离开那张纸。'),
    N('摊开来，是一座天台，黄昏，五个人的背影。'),
    N('但画面上只有四个人。第五个，被白颜料涂掉了。'),
    N('而右下角被撕掉的那一块，正好是签名的地方。'),
    CL('poster', '七年前的海报原稿（残缺）'),
    { t: 'flag', k: 'torn_poster', v: true }
  ]
};

STORY.p_leave = {
  bg: 'archive', cast: [], day: 0, slot: '旧档案室',
  next: 'p_archive2',
  steps: [
    N('我把筒放回原处，拍了拍手上的灰。'),
    N('不属于我的东西。'),
    N('可走出去两步，我还是回头看了一眼。'),
    N('那卷筒在架子上，和别的筒并排站着。'),
    N('像少了一个人的队伍。'),
    I('（……算了。今天已经够多了。）'),
    { t: 'flag', k: 'skip_poster', v: true }
  ]
};

STORY.p_archive2 = {
  bg: 'archive', cast: [], day: 0, slot: '旧档案室',
  next: 'd1_start',
  steps: [
    N('回到委员会室的时候，天已经开始暗了。'),
    B('clubroom'), C('mio', 'yui', 'chikage', 'chinatsu'),
    L('chikage', 'smile', '「找到什么好东西了？」'),
    N('澪看了一眼我手里的东西，什么也没说，只是把桌上的卷宗往旁边推了推，腾出一块地方。'),
    L('mio', 'serious', '「明天开始。午休和放学后，各一次集中。」'),
    L('mio', 'serious', '「七天后是樱丘祭。做不完，就没有第八天。」'),
    L('chinatsu', 'happy', '「那——先拍张照吧！」'),
    L('yui', 'surprise', '「诶？现在？」'),
    L('chinatsu', 'happy', '「现在！人要齐的时候不拍，什么时候拍。」'),
    N('她把手机架在纸箱上，倒计时十秒。'),
    N('五个人挤在那块手写木牌下面。'),
    N('我站在最边上，肩膀被人推了一下，往前挪了半步。'),
    N('快门响的时候，有人在笑，有人在躲镜头。'),
    I('（……五个人。）'),
    N('这是我转学第一天，唯一留下来的一张照片。')
  ]
};

/* =============================================================== DAY 1 */
STORY.d1_start = {
  bg: 'classroom', cast: [], day: 1, slot: '午休',
  next: 'd1_noon',
  steps: [
    T(1, '午休'),
    N('第二天。'),
    N('午休铃响的时候，我发现自己在往那间器材室走。'),
    I('（……明明没人叫我。）')
  ]
};

STORY.d1_noon = {
  bg: 'clubroom', cast: ['mio', 'chinatsu', 'yui', 'chikage'], day: 1, slot: '委员会室',
  next: 'd1_roam',
  steps: [
    CINE(true),
    ZOOM(1.06, 2800, 50, 44),
    N('委员会室里，五张椅子围着一张拼起来的桌子。'),
    N('桌上摊着五个海报筒。四个是她们的，一个是昨天我从档案室拿上来的。'),
    L('yui', 'smile', '「来来来，都打开看看！我还没见过大家画的东西呢。」'),
    N('筒盖一个个被拔开。'),
    N('千夏的筒里，是贴满贴纸的草稿，边角还画着小花。'),
    N('结衣的筒里，是整整齐齐的手写字，一行一行，像账本。'),
    N('千景的筒里，只有一张，但配色凶得吓人。'),
    SPOT('mio'),
    N('澪的筒里，*什么都没有*。'),
    L('mio', 'serious', '「我还没开始。」'),
    L('chikage', 'smile', '「委员长也会拖稿啊。」'),
    L('mio', 'serious', '「……我在想一件事。」'),
    N('她把那卷旧筒往桌子中间推了推。'),
    L('mio', 'serious', '「七年前的那届，也是五个人。」'),
    SPOT(null),
    FLASH(0.22, 520),
    N('屋里安静下来。'),
    L('chinatsu', 'surprise', '「诶？真的假的？」'),
    L('mio', 'serious', '「海报上的签名是五个。」'),
    L('yui', 'sad', '「可是画上……只有四个人啊。」'),
    L('chikage', 'serious', '「第五个被涂了。」'),
    ZOOM(1.0, 1700),
    N('没有人说话。风把窗户吹得响了一下。'),
    CINE(false)
  ]
};

/* ----- 自由行动：Day1 放学后 ----- */
function roamNode(day, slot, backNode, title) {
  var list = [
    { who: 'chinatsu', where: '教室',   label: '去教室　（日向千夏）' },
    { who: 'mio',      where: '图书馆', label: '去图书馆（白鸟澪）' },
    { who: 'yui',      where: '操场',   label: '去操场　（小野寺结衣）' },
    { who: 'chikage',  where: '天台',   label: '去天台　（柊千景）' },
    { who: 'none',     where: 'archive',label: '去旧档案室（一个人）' }
  ];
  var opts = list.map(function (x) {
    return {
      l: x.label,
      go: 'sc_d' + day + '_' + x.who,
      eff: null
    };
  });
  return {
    bg: 'hallway', cast: [], day: day, slot: slot,
    steps: [
      T(day, slot),
      N('放学后。委员长说今天先散，明天再正式开工。'),
      N('书包已经在肩上了。还剩一点时间。'),
      I('（去哪儿看看？）'),
      { t: 'choice', opts: opts }
    ]
  };
}

function sceneNode(day, who, bg, backNode, steps) {
  var cast = who === 'none' ? [] : [who];
  return { bg: bg, cast: cast, day: day, slot: '放学后', next: backNode, steps: steps };
}

STORY.d1_roam = roamNode(1, '放学后', 'd1_end');
STORY.d2_roam = roamNode(2, '放学后', 'd2_end');
STORY.d3_roam = roamNode(3, '放学后', 'd3_end');

/* Day 1 场景（初识，各 8–10 行） */
STORY.sc_d1_chinatsu = sceneNode(1, 'chinatsu', 'classroom', 'd1_end', [
  N('教室里还有几个人没走。'),
  L('chinatsu', 'happy', '「哎！你也来啦！」'),
  N('日向千夏正在把椅子一张张翻到桌上，动作很快，哼着歌。'),
  L('chinatsu', 'smile', '「值日。本来轮到别人，我换了。」'),
  I('（为什么换。）'),
  L('chinatsu', 'happy', '「因为今天想早点弄完，明天就有空做海报了呀。」'),
  N('她把最后一张椅子翻上去，拍了拍手。'),
  L('chinatsu', 'serious', '「喂，你觉得樱丘祭，会成功吗。」'),
  N('她问得很突然，也没在笑。'),
  I('（……她其实一直在担心。）'),
  N('我说：会。'),
  L('chinatsu', 'surprise', '「……你答得好快。」'),
  L('chinatsu', 'happy', '「不过我喜欢。就这样说定了。」'),
  A('chinatsu', 6)
]);

STORY.sc_d1_mio = sceneNode(1, 'mio', 'library', 'd1_end', [
  N('图书馆靠窗的位置，坐着一个人。'),
  N('白鸟澪面前摊着一本很厚的卷宗，右手拿着笔，在写什么。'),
  N('笔尖压得很重，写出来的字细而硬。'),
  L('mio', 'serious', '「……你走路很轻。」'),
  L('mio', 'serious', '「坐吧。别说话。」'),
  N('我坐下了。她继续写。'),
  N('窗外的光慢慢斜过来，落在她的纸上，字迹被照亮了一瞬。'),
  I('（这个字……）'),
  N('有什么东西在我脑子里闪了一下，但没抓住。'),
  N('过了很久，她合上卷宗。'),
  L('mio', 'smile', '「谢谢。」'),
  L('mio', 'smile', '「一个人写字的时候，会开始怀疑自己在写什么。旁边有人坐着，就好一点。」'),
  A('mio', 6),
  CL('handwriting', '澪的字迹')
]);

STORY.sc_d1_yui = sceneNode(1, 'yui', 'field', 'd1_end', [
  N('操场边上，小野寺结衣一个人在收球。'),
  L('yui', 'happy', '「诶？你怎么来了——啊不用帮忙不用帮忙，我马上就完了！」'),
  N('她已经满头汗了。球网还没拆。'),
  N('我还是过去把球网收了起来。'),
  L('yui', 'surprise', '「啊、谢谢……诶嘿。」'),
  N('两个人蹲在球场边，把球一个个装进筐里。'),
  L('yui', 'smile', '「其实这些活本来不是我做的。」'),
  L('yui', 'smile', '「不过每次我说『我来吧』，大家就真的都给我了。」'),
  L('yui', 'happy', '「诶嘿。也没什么不好啦。」'),
  I('（她说这话的时候，笑得很标准。）'),
  A('yui', 6)
]);

STORY.sc_d1_chikage = sceneNode(1, 'chikage', 'rooftop', 'd1_end', [
  N('天台的门没锁。'),
  N('推开门，风一下子把人往后推。'),
  N('柊千景坐在栏杆边上，脚悬在外面，手里拿着一卷纸。'),
  L('chikage', 'smile', '「哟。你也会上天台啊。」'),
  L('chikage', 'smile', '「小心点，这里没人管。掉下去也没人知道。」'),
  I('（这话听着不太像玩笑。）'),
  N('她把那卷纸摊开给我看。是一张海报的配色稿。'),
  N('紫、黑、一点橙。凶得不像学园祭。'),
  L('chikage', 'serious', '「澪肯定要说太暗了。」'),
  L('chikage', 'smile', '「不过你不觉得吗，樱花那种粉，看多了会腻。」'),
  N('她把纸卷起来，塞进筒里。'),
  L('chikage', 'smile', '「反正最后也轮不到我说了算。」'),
  A('chikage', 6)
]);

STORY.sc_d1_none = sceneNode(1, 'none', 'archive', 'd1_end', [
  N('旧档案室。这次我一个人来。'),
  N('把门关上，纸的味道一下子涌上来。'),
  N('我从架子上抽出那卷旧筒，摊在窗下的空地上。'),
  N('黄昏的光正好照在那五个签名上。'),
  N('五个名字，写得都很用力。像毕业那天签的。'),
  N('我用手机把它们拍下来，一个一个念。'),
  N('念到第四个的时候，我停住了。'),
  N('有一行字被划掉了。划得很重，墨都透到背面。'),
  I('（……被划掉的那个人。）'),
  CL('names', '五个签名，其中一个被划掉')
]);

STORY.d1_end = {
  bg: 'street', cast: [], day: 1, slot: '放学后',
  next: 'd2_start',
  steps: [
    N('回家的路上，天已经全暗了。'),
    N('路边的樱花开得太满，风一吹就往下掉。'),
    I('（还剩六天。）'),
    I('（……六天之后，会变成什么样呢。）')
  ]
};

/* =============================================================== DAY 2 */
STORY.d2_start = {
  bg: 'clubroom', cast: ['mio', 'chikage', 'chinatsu', 'yui'], day: 2, slot: '午休',
  next: 'd2_conflict',
  steps: [
    T(2, '午休'),
    N('第二天中午，委员会室的门还没推开，就听见里面在吵。'),
    L('chikage', 'serious', '「我说了，这个配色是对的。」'),
    L('mio', 'serious', '「这是樱丘祭，不是葬仪。」'),
    L('chikage', 'serious', '「所以你就要用那种粉？跟七年前一模一样？」'),
    N('屋里安静了一秒。'),
    L('mio', 'surprise', '「……你说什么。」'),
    L('chikage', 'sad', '「没什么。」')
  ]
};

STORY.d2_conflict = {
  bg: 'clubroom', cast: ['mio', 'chikage', 'chinatsu', 'yui'], day: 2, slot: '委员会室',
  steps: [
    N('桌上摊着两张稿子。'),
    N('左边是千景的：深紫、黑、一点橙。锐利、冷、很漂亮，也很凶。'),
    N('右边是澪的：白底、粉樱、干净的线条。正统、稳妥，也很像每一个学园祭。'),
    L('yui', 'sad', '「那个……要不我们……」'),
    L('chikage', 'serious', '「结衣，你别和稀泥。」'),
    L('chinatsu', 'serious', '「我觉得两个都好看啊！」'),
    L('chikage', 'serious', '「你这话等于没说。」'),
    N('两个人同时看向我。'),
    { t: 'choice', opts: [
      { l: '「千景的。」——那个配色让人记住。',
        go: 'd2_pick_chikage', eff: { aff: { chikage: 5, mio: -2 } } },
      { l: '「澪的。」——学园祭要的是大家都能接受。',
        go: 'd2_pick_mio', eff: { aff: { mio: 5, chikage: -1 } } },
      { l: '「两张都贴出去，让全校投票。」',
        go: 'd2_both', eff: { aff: { mio: 3, chikage: 3, chinatsu: 3, yui: 3 } } }
    ] }
  ]
};

STORY.d2_pick_chikage = {
  bg: 'clubroom', cast: ['chikage', 'mio'], day: 2, slot: '委员会室',
  next: 'd2_roam',
  steps: [
    N('「千景的。」'),
    L('chikage', 'surprise', '「……哦。」'),
    N('她没笑。反而把稿子推远了一点。'),
    L('mio', 'serious', '「理由。」'),
    N('我说：「因为那个配色让人记住。学园祭一年一次，被忘掉就没了。」'),
    N('澪沉默了很久。'),
    L('mio', 'serious', '「……好。用千景的。」'),
    N('她把自己那张稿子卷起来，放回筒里，动作很轻。'),
    N('放学后，我路过委员会室，看见她一个人坐在里面，重新在画。'),
    I('（她不服气，但她没闹。）')
  ]
};

STORY.d2_pick_mio = {
  bg: 'clubroom', cast: ['mio', 'chikage'], day: 2, slot: '委员会室',
  next: 'd2_roam',
  steps: [
    N('「澪的。」'),
    N('千景笑了一下。那种笑不太好看。'),
    L('chikage', 'smile', '「行啊。委员长说了算嘛。」'),
    N('她把稿子拿起来，撕了。'),
    N('从中间，很干脆地，一声响。'),
    L('yui', 'surprise', '「千景——！」'),
    L('chikage', 'smile', '「撕了就不用选了。」'),
    N('她走了。门没关。'),
    L('mio', 'sad', '「……」'),
    N('第二天早上，我在垃圾桶里找到了那半张稿子。'),
    I('（还能拼回来。）'),
    { t: 'flag', k: 'torn_draft', v: true }
  ]
};

STORY.d2_both = {
  bg: 'clubroom', cast: ['mio', 'chikage', 'chinatsu', 'yui'], day: 2, slot: '委员会室',
  next: 'd2_roam',
  steps: [
    N('「两张都贴出去，让全校投票。」'),
    N('四个人同时看我。'),
    L('chinatsu', 'surprise', '「诶——！」'),
    L('yui', 'happy', '「这个好！这个好！我也能投票吗？」'),
    L('chikage', 'serious', '「……投票。亏你想得出来。」'),
    L('mio', 'serious', '「理论上可以。经费够印两张。」'),
    N('她拿起笔，在纸上写了一行字，然后抬头。'),
    L('mio', 'smile', '「那就投。」'),
    N('那天下午，走廊的公告栏上并排贴着两张海报。'),
    N('一张深紫，一张粉樱。'),
    N('下课的时候围了一圈人，在两张之间来回看。'),
    N('千景站在人群外面，抱着手臂，嘴角没压住。'),
    CG('cg_meeting'),
    A('chikage', 3)
  ]
};

/* Day 2 场景 */
STORY.sc_d2_chinatsu = sceneNode(2, 'chinatsu', 'classroom', 'd2_end', [
  N('教室里，千夏趴在桌上，脸埋在手臂里。'),
  L('chinatsu', 'sad', '「……我今天是不是很没用。」'),
  N('她说这话的时候没抬头。'),
  L('chinatsu', 'sad', '「她们吵起来的时候，我只会说『两个都好看』。」'),
  L('chinatsu', 'sad', '「因为我是真的觉得两个都好看啊。」'),
  N('我坐在她前面那把椅子上。'),
  N('「那不叫没用。」我说。「那叫没人站在中间。」'),
  L('chinatsu', 'surprise', '「诶？」'),
  N('她抬起头，眼睛有点红。'),
  L('chinatsu', 'smile', '「……你说话怎么这样啊。」'),
  A('chinatsu', 6)
]);

STORY.sc_d2_mio = sceneNode(2, 'mio', 'library', 'd2_end', [
  N('图书馆。澪在写东西，但写得比昨天慢。'),
  L('mio', 'serious', '「你觉得我做错了吗。」'),
  N('她没抬头。'),
  L('mio', 'serious', '「我是委员长。委员长要做的是让所有人都不反对。」'),
  L('mio', 'sad', '「可是让所有人都不反对，最后就是谁都没被说服。」'),
  N('我看着她握笔的手。指节有一点白。'),
  L('mio', 'sad', '「……我从来不知道该怎么办。」'),
  L('mio', 'surprise', '「——啊。抱歉。说了奇怪的话。」'),
  N('她把卷宗合上，站起来，走得太快，撞到桌角。'),
  L('mio', 'sad', '「……没事。」'),
  A('mio', 7),
  CL('mio_burden', '澪在硬撑')
]);

STORY.sc_d2_yui = sceneNode(2, 'yui', 'field', 'd2_end', [
  N('操场上，结衣在跑步。一个人。'),
  N('跑完第十圈，她扶着膝盖喘气，抬头看见我，笑了一下。'),
  L('yui', 'happy', '「诶嘿。被你看到了。」'),
  N('她卷起袖子擦汗。'),
  N('手腕上有一道很旧的疤，白色的，横着。'),
  I('（……）'),
  L('yui', 'smile', '「啊，这个。小时候摔的。」'),
  N('她把袖子放下来，动作很快。'),
  L('yui', 'happy', '「好啦，继续跑！」'),
  N('她跑远了。'),
  A('yui', 6),
  CL('yui_wrist', '结衣手腕上的旧疤')
]);

STORY.sc_d2_chikage = sceneNode(2, 'chikage', 'rooftop', 'd2_end', [
  N('天台上，千景还是坐在栏杆边。'),
  L('chikage', 'smile', '「你每天都来啊。」'),
  L('chikage', 'smile', '「是不是觉得我很奇怪。」'),
  N('我没回答。'),
  L('chikage', 'serious', '「我今天说漏嘴了。」'),
  L('chikage', 'serious', '「『跟七年前一模一样』。那句话。」'),
  L('chikage', 'serious', '「我不该知道的。我是从旧报纸上看到的。」'),
  N('她从口袋里掏出手机，翻出一张照片。'),
  N('七年前的地方报纸。一角上有一条很小的新闻：'),
  N('「樱丘祭执行委员会　五名委员　一人退任」。'),
  L('chikage', 'serious', '「退任。就两个字。后面什么都没有。」'),
  CL('news', '七年前的旧报纸'),
  A('chikage', 7)
]);

STORY.sc_d2_none = sceneNode(2, 'none', 'archive', 'd2_end', [
  N('旧档案室。这次我带了一支笔和一本小册子。'),
  N('把五年的旧海报全抽出来，按年份排在地上。'),
  N('第七年、第六年、第五年、第四年、第三年。'),
  N('从第三年起，海报的风格忽然变了。'),
  N('变亮了。也变平了。'),
  N('像是有人把「敢画」这件事，从这间屋子里拿走了。'),
  I('（七年前那一次之后，就没有人再那样画过。）'),
  CL('style_break', '七年前之后，海报风格突变')
]);

STORY.d2_end = {
  bg: 'street', cast: [], day: 2, slot: '放学后',
  next: 'd3_start',
  steps: [
    N('回家的路上，手机响了一下。'),
    N('是委员会群里的消息。'),
    N('「明天，学生会要把预算砍一半。」——发信人：白鸟澪。'),
    N('「睡吧。明天再说。」——柊千景。'),
    N('「诶诶诶诶诶——」——日向千夏。'),
    N('「大家晚安～」——小野寺结衣。'),
    I('（……五个人。）')
  ]
};

/* =============================================================== DAY 3 */
STORY.d3_start = {
  bg: 'clubroom', cast: ['mio', 'yui', 'chikage', 'chinatsu'], day: 3, slot: '午休',
  next: 'd3_budget',
  steps: [
    T(3, '午休'),
    N('预算表贴在墙上。'),
    N('上面多了一行红字：「削减 50%」。'),
    L('yui', 'sad', '「一半……一半的话，海报只能印一张。」'),
    L('chinatsu', 'serious', '「那舞台呢？舞台怎么办？」'),
    L('mio', 'serious', '「舞台没了。」'),
    N('她说得很平静。太平静了。'),
    L('chikage', 'serious', '「学生会那边谁签的。」'),
    L('mio', 'serious', '「会长。他说这是全校统一削减。」'),
    L('chikage', 'serious', '「全校统一削减？去年他们把预算全花在体育馆的空调上了吧。」')
  ]
};

STORY.d3_budget = {
  bg: 'clubroom', cast: ['mio', 'yui', 'chikage', 'chinatsu'], day: 3, slot: '委员会室',
  steps: [
    N('屋里没有人说话。'),
    N('窗外的操场上有人在跑，哨子声一下一下传进来。'),
    L('chinatsu', 'sad', '「那……樱丘祭还是要办的吗。」'),
    L('mio', 'serious', '「办。」'),
    L('mio', 'serious', '「钱少有钱少的办法。」'),
    N('她说完，眼睛却看着地面。'),
    { t: 'choice', opts: [
      { l: '「我去学生会，跟他们谈。」',
        go: 'd3_fight', eff: { aff: { mio: 4 } } },
      { l: '「差多少？我先垫上。」',
        go: 'd3_money', eff: { aff: { yui: 4, chinatsu: 2 } } },
      { l: '「那就不做舞台。把全部钱压在一天上。」',
        go: 'd3_plan', eff: { aff: { chikage: 5 } } }
    ] }
  ]
};

STORY.d3_fight = {
  bg: 'hallway', cast: ['mio'], day: 3, slot: '委员会室',
  next: 'd3_roam',
  steps: [
    N('「我去学生会，跟他们谈。」'),
    L('mio', 'surprise', '「……你？」'),
    L('mio', 'serious', '「我跟你一起去。」'),
    N('学生会办公室在三楼。会长是个说话很慢的人。'),
    N('我们说了二十分钟。他一句都没有松口。'),
    N('出来的时候，澪走在前面，肩膀绷得很紧。'),
    N('走到楼梯口，她停下来。'),
    L('mio', 'sad', '「……对不起。我什么也没说上。」'),
    N('「你说上了。」我说。「你说了三次『这不合理』。」'),
    L('mio', 'surprise', '「……有吗。」'),
    L('mio', 'smile', '「谢谢。」'),
    N('这是我认识她以来，她说得最轻的一句话。'),
    A('mio', 4)
  ]
};

STORY.d3_money = {
  bg: 'clubroom', cast: ['yui', 'chinatsu'], day: 3, slot: '委员会室',
  next: 'd3_roam',
  steps: [
    N('「差多少？我先垫上。」'),
    N('屋里安静了两秒。'),
    L('yui', 'surprise', '「诶？不、不行的吧，那是你的钱……」'),
    N('我说：「反正是我一个人的。」'),
    N('结衣看着我，忽然不笑了。'),
    L('yui', 'sad', '「……你家里，是不是也不太宽裕。」'),
    N('她怎么会知道。'),
    L('yui', 'sad', '「你的制服是二手的。袖口改过。」'),
    L('yui', 'sad', '「对不起。我不是故意看的。」'),
    N('她低下头，声音很小。'),
    L('yui', 'sad', '「因为我的也是。」'),
    A('yui', 5)
  ]
};

STORY.d3_plan = {
  bg: 'clubroom', cast: ['chikage'], day: 3, slot: '委员会室',
  next: 'd3_roam',
  steps: [
    N('「那就不做舞台。把全部钱压在一天上。」'),
    N('千景抬起头。'),
    L('chikage', 'serious', '「说下去。」'),
    N('「舞台要搭三天，钱花在结构上，看得见的东西只有一晚。」'),
    N('「把钱全砸在最后一天的走廊和校庭。灯光、纸、花。一整天都在。」'),
    N('千景看了我很久。然后笑了。'),
    L('chikage', 'smile', '「你这个人，挺狠的。」'),
    L('chikage', 'smile', '「我喜欢。」'),
    N('那天晚上，委员会室的灯亮到很晚。'),
    N('只有两个人。'),
    CG('cg_night'),
    A('chikage', 6)
  ]
};

/* Day 3 场景 */
STORY.sc_d3_chinatsu = sceneNode(3, 'chinatsu', 'field', 'd3_end', [
  N('操场上，千夏在练接力。'),
  N('一个人跑，一个人接，把棒子往自己手里塞。'),
  L('chinatsu', 'happy', '「看！我这个交接，帅不帅！」'),
  N('她跑得满头是汗，跑过来把棒子递给我。'),
  L('chinatsu', 'serious', '「你跑。我看看。」'),
  N('我跑了。跑得很难看。'),
  L('chinatsu', 'happy', '「噗——哈哈哈！什么啊那个姿势！」'),
  N('她笑得蹲在地上。'),
  N('笑着笑着，忽然不笑了。'),
  L('chinatsu', 'sad', '「……我妈说，高三要专心念书。」'),
  L('chinatsu', 'sad', '「她说委员会这种事，到今年就该收了。」'),
  N('风把操场上的沙子吹起来。'),
  L('chinatsu', 'smile', '「没事啦。还有四天嘛。」'),
  CL('chinatsu_family', '千夏家里要她退社'),
  A('chinatsu', 7)
]);

STORY.sc_d3_mio = sceneNode(3, 'mio', 'library', 'd3_end', [
  N('图书馆。澪今天没有在写字。'),
  N('她在看一叠表格。'),
  L('mio', 'serious', '「退任书。」'),
  N('她把最上面那张翻过来给我看。'),
  N('纸是空白的。只有标题。'),
  L('mio', 'serious', '「我复印了五张。不知道会用到几张。」'),
  L('mio', 'sad', '「如果樱丘祭办不成，委员会解散，这五张就要交上去。」'),
  N('「那你呢。」我问。「你交吗。」'),
  L('mio', 'serious', '「我第一个交。」'),
  N('她说得毫不犹豫。'),
  L('mio', 'serious', '「因为我是委员长。」'),
  A('mio', 7),
  CL('mio_resign', '澪准备了五张退任书')
]);

STORY.sc_d3_yui = sceneNode(3, 'yui', 'field', 'd3_end', [
  N('保健室的门半开着。'),
  N('结衣坐在床边，校医不在。'),
  L('yui', 'smile', '「啊，被发现了。诶嘿。」'),
  L('yui', 'happy', '「没事没事，就是有点头晕。跑太多了。」'),
  N('桌上放着一盒药。处方签上的日期是三个月前。'),
  L('yui', 'surprise', '「——别看那个。」'),
  N('她伸手把处方签翻了过去。'),
  N('动作太快了。'),
  L('yui', 'sad', '「……真的没事。」'),
  L('yui', 'sad', '「只是有时候会突然很累。」'),
  L('yui', 'smile', '「休息一下就好了。一直都是这样。」'),
  A('yui', 7),
  CL('yui_health', '结衣的药和处方签')
]);

STORY.sc_d3_chikage = sceneNode(3, 'chikage', 'rooftop', 'd3_end', [
  N('天台上，千景在画东西。'),
  N('不是海报。是一张速写。'),
  N('画的是一个人站在栏杆边。背影。'),
  L('chikage', 'smile', '「别过来。还没画完。」'),
  N('她用手挡住。'),
  L('chikage', 'serious', '「……喂。」'),
  L('chikage', 'serious', '「你觉得，一个人如果九月就不在了，还该不该接这种活。」'),
  N('「九月？」'),
  L('chikage', 'sad', '「随口说的。」'),
  N('她把速写本合上，站起来。'),
  L('chikage', 'smile', '「走啦。风太大了。」'),
  A('chikage', 7),
  CL('chikage_leave', '千景提到「九月」')
]);

STORY.sc_d3_none = sceneNode(3, 'none', 'archive', 'd3_end', [
  N('旧档案室。我带了手电筒。'),
  N('在最里面的架子上，找到一个没有标签的纸箱。'),
  N('箱子里是七年前那一届的东西。'),
  N('会议记录、场地申请、还有一本花名册。'),
  N('花名册上有五个名字。第五个后面写着一个字：「退」。'),
  N('但名字本身，被人用笔涂掉了。'),
  N('涂得很用力。纸都破了。'),
  I('（不是笔误。是有人不想让这个名字留下来。）'),
  CL('fifth_name', '七年前第五个人的名字被涂掉')
]);

STORY.d3_end = {
  bg: 'street', cast: [], day: 3, slot: '放学后',
  next: 'd4_start',
  steps: [
    N('回家的路上，我一直在想那张被涂掉的名字。'),
    N('樱花已经开始谢了。地上都是。'),
    N('踩上去的时候没有声音。'),
    I('（还剩四天。）')
  ]
};

/* =============================================================== DAY 4 */
STORY.d4_start = {
  bg: 'clubroom', cast: ['mio', 'yui', 'chikage', 'chinatsu'], day: 4, slot: '午休',
  next: 'd4_roam',
  steps: [
    T(4, '午休'),
    N('第四天。'),
    N('委员会室已经不像一开始那样干净了。'),
    N('地上是裁剩的纸边，桌上是干掉的胶水，墙角堆着折了一半的纸花。'),
    L('yui', 'happy', '「进度大概……四成！」'),
    L('mio', 'serious', '「五成。剩下三天做不完了。」'),
    L('chikage', 'smile', '「那就通宵。」'),
    L('chinatsu', 'happy', '「通宵！通宵！」'),
    L('mio', 'serious', '「你们两个明天还要上课。」'),
    N('吵吵闹闹的。'),
    I('（……但没有人说不做了。）')
  ]
};

STORY.d4_roam = roamNode(4, '放学后', 'd4_night', 'afternoon');

/* Day 4 场景 —— 心事 */
STORY.sc_d4_chinatsu = sceneNode(4, 'chinatsu', 'classroom', 'd4_night', [
  N('教室里，千夏把书包抱在怀里，坐在窗台上。'),
  L('chinatsu', 'sad', '「我跟我妈说了。」'),
  L('chinatsu', 'sad', '「她说，等樱丘祭结束，就退。」'),
  N('她低头看着自己的手。'),
  L('chinatsu', 'sad', '「我说好。」'),
  L('chinatsu', 'sad', '「因为我吵不过她。我从来吵不过她。」'),
  N('风把窗帘吹起来，盖住了她半边脸。'),
  L('chinatsu', 'smile', '「所以这四天，我要玩到最尽兴。」'),
  L('chinatsu', 'smile', '「然后就可以开开心心地走了，对吧？」'),
  N('她笑着问我。眼睛却在等一个不一样的答案。'),
  A('chinatsu', 8)
]);

STORY.sc_d4_mio = sceneNode(4, 'mio', 'library', 'd4_night', [
  N('图书馆。澪坐在同一个位置。'),
  N('桌上摊着那五张退任书。'),
  N('已经有一张填好了。'),
  L('mio', 'serious', '「我自己的。」'),
  N('签名很端正。日期写着樱丘祭的最后一天。'),
  L('mio', 'serious', '「我父亲说，高三要准备考试。委员会的事，今年是最后一年。」'),
  L('mio', 'sad', '「我答应了。」'),
  N('「那你想吗。」'),
  L('mio', 'surprise', '「——想不想，跟该不该，是两件事。」'),
  N('她的声音第一次有点抖。'),
  L('mio', 'sad', '「我从小到大，做的每一件事都是『该做』的。」'),
  L('mio', 'sad', '「我甚至不知道自己喜欢什么。」'),
  A('mio', 8)
]);

STORY.sc_d4_yui = sceneNode(4, 'yui', 'field', 'd4_night', [
  N('操场上没有人。'),
  N('结衣坐在看台上，抱着膝盖。'),
  L('yui', 'smile', '「诶嘿。又被你找到了。」'),
  N('她的声音比平时轻。'),
  L('yui', 'sad', '「医生说，要休息半年。」'),
  L('yui', 'sad', '「不能跑，不能熬夜，不能累。」'),
  L('yui', 'sad', '「我一直在想，如果我不说，是不是就可以当作没有这回事。」'),
  N('她把脸埋进膝盖。'),
  L('yui', 'sad', '「因为如果我说了，大家就会开始担心我。」'),
  L('yui', 'sad', '「然后我就变成一个需要被照顾的人。」'),
  L('yui', 'sad', '「我不想那样。」'),
  N('天色暗下来。她一直没有抬头。'),
  A('yui', 9)
]);

STORY.sc_d4_chikage = sceneNode(4, 'chikage', 'rooftop', 'd4_night', [
  N('天台上，千景没有坐在栏杆边。'),
  N('她站在中间，手里拿着一个信封。'),
  L('chikage', 'serious', '「录取通知。」'),
  L('chikage', 'serious', '「九月，国外。美术。」'),
  N('她把信封递给我。是真的。'),
  L('chikage', 'smile', '「我爸妈高兴坏了。他们等这一天等很久了。」'),
  L('chikage', 'smile', '「我从小学画画，就是为了这个。」'),
  N('「那你自己呢。」'),
  N('她愣住了。'),
  L('chikage', 'surprise', '「……你啊。」'),
  L('chikage', 'sad', '「问这种问题，很过分。」'),
  N('风很大。她把信封收回去，塞进口袋，塞得很深。'),
  L('chikage', 'smile', '「反正九月还早。先把樱丘祭办完。」'),
  A('chikage', 9)
]);

STORY.sc_d4_none = sceneNode(4, 'none', 'archive', 'd4_night', [
  N('旧档案室。'),
  N('我把这几天拍的东西全摊在地上：海报、花名册、旧报纸、被划掉的名字。'),
  N('拼在一起。'),
  N('七年前，五个人。樱丘祭前一天，一个人退任。'),
  N('剩下四个人办完了祭典，画了那张海报。'),
  N('然后在签名之后，把第五个人的身影涂掉。'),
  I('（为什么。是恨他吗。）'),
  I('（还是……不想看见。）'),
  CL('truth_part', '七年前的轮廓')
]);

/* ----- 天台事件 ----- */
STORY.d4_night = {
  bg: 'clubroom', cast: [], day: 4, slot: '夜晚',
  next: 'd4_roof',
  steps: [
    T(4, '夜　十一点'),
    N('十一点。委员会室的灯还亮着。'),
    N('大部分活干完了。剩下收尾。'),
    B('clubroom'),
    N('澪说明天还要上课，把人都赶回去了。'),
    N('我是最后一个走的。'),
    N('关灯的时候，我发现天台的门还开着。')
  ]
};

STORY.d4_roof = {
  bg: 'rooftop', cast: [], day: 4, slot: '天台',
  next: 'd4_roof2',
  steps: [
    B('rooftop'),
    N('夜里的天台，风比白天更硬。'),
    N('城市的灯在很远的地方，一片一片地亮着。'),
    N('栏杆上刻着什么东西。'),
    N('我蹲下来，用手机的光照。'),
    N('四个字母。刻得很深。'),
    N('H　·　A'),
    N('后面好像还有，但被人磨掉了。'),
    { t: 'choice', opts: [
      { l: '拍照记下来。',
        go: 'd4_roof_photo', eff: { clue: 'HA', clueName: '栏杆上的 H.A' } },
      { l: '伸手摸那个刻痕。',
        go: 'd4_roof_touch', eff: { clue: 'HA', clueName: '栏杆上的 H.A' } },
      { l: '不碰。站起来走人。',
        go: 'd4_roof_leave' }
    ] }
  ]
};

STORY.d4_roof_photo = {
  bg: 'rooftop', cast: [], day: 4, slot: '天台', next: 'd4_roof2',
  steps: [
    N('我对准，按下快门。'),
    N('闪光灯亮的一瞬间，刻痕的影子拉得很长。'),
    N('拍到了。'),
    N('H.A. —— 后面还有两个字的痕迹，被磨得只剩凹槽。'),
    I('（有人不想让人看到这两个字之后的东西。）')
  ]
};

STORY.d4_roof_touch = {
  bg: 'rooftop', cast: [], day: 4, slot: '天台', next: 'd4_roof2',
  steps: [
    ZOOM(1.12, 2200, 50, 58),
    N('我把手指按进刻痕里。'),
    N('金属很凉。凹槽的边缘被磨得很圆——刻了很久了。'),
    N('——忽然，脑子里闪了一下。'),
    { t: 'shake' },
    FLASH(0.72, 240),
    TINT('memory'),
    N('不是我的记忆。'),
    N('是一个声音，很模糊，像隔着一层水：'),
    N('「……就算只有四天，~也算过~。」'),
    N('然后什么都没有了。'),
    FLASH(0.42, 460),
    TINT('none'),
    ZOOM(1.0, 1400),
    I('（谁的声音。）'),
    { t: 'flag', k: 'flashback', v: true }
  ]
};

STORY.d4_roof_leave = {
  bg: 'rooftop', cast: [], day: 4, slot: '天台', next: 'd4_roof2',
  steps: [
    N('我站起来，走人。'),
    N('有些东西，不知道也许更好。'),
    { t: 'flag', k: 'ignored_HA', v: true }
  ]
};

STORY.d4_roof2 = {
  bg: 'rooftop', cast: ['mio'], day: 4, slot: '天台',
  steps: [
    N('身后有脚步声。'),
    C('mio'),
    L('mio', 'serious', '「……你也还没走。」'),
    N('白鸟澪站在门口，手里还抱着卷宗。'),
    L('mio', 'serious', '「我来关窗。看见天台有光。」'),
    N('她走过来，站到我旁边。'),
    N('两个人都没有说话。'),
    N('城市在下面亮着。风把她的头发吹到脸上，她伸手拨了一下。'),
    { t: 'choice', opts: [
      { l: '等她先开口。',
        go: 'd4_r_wait', eff: { aff: { mio: 6 } } },
      { l: '「那个海报，是你画的吗。」',
        go: 'd4_r_ask', eff: { aff: { mio: 3 } } },
      { l: '什么也不说，就这样站着。',
        go: 'd4_r_silent', eff: { aff: { mio: 8 } } }
    ] }
  ]
};

STORY.d4_r_wait = {
  bg: 'rooftop', cast: ['mio'], day: 4, slot: '天台', next: 'd4_end',
  steps: [
    N('我等她开口。'),
    N('等了很久。久到风都换了方向。'),
    L('mio', 'sad', '「……我小时候，很想当画家。」'),
    L('mio', 'sad', '「后来我发现，我画得不好。」'),
    L('mio', 'sad', '「再后来我发现，我连『想』这件事都不敢说了。」'),
    N('她转过头看我。'),
    L('mio', 'serious', '「七年前那张海报，是我姐姐画的。」'),
    L('mio', 'serious', '「她也是委员长。」'),
    { t: 'shake' },
    CL('sister', '七年前的委员长是澪的姐姐'),
    A('mio', 5)
  ]
};

STORY.d4_r_ask = {
  bg: 'rooftop', cast: ['mio'], day: 4, slot: '天台', next: 'd4_end',
  steps: [
    N('「那个海报，是你画的吗。」'),
    N('她转过头。'),
    L('mio', 'surprise', '「为什么这么问。」'),
    N('「因为签名是五个。而画上只有四个。」'),
    N('「涂掉第五个的人，一定很在乎他。」'),
    N('澪的脸色变了。'),
    L('mio', 'sad', '「……不要再说下去了。」'),
    N('她转身要走，走了两步，停住。'),
    L('mio', 'sad', '「那张海报，是我姐姐画的。」'),
    L('mio', 'sad', '「她也是委员长。七年前的。」'),
    CL('sister', '七年前的委员长是澪的姐姐'),
    A('mio', 4)
  ]
};

STORY.d4_r_silent = {
  bg: 'rooftop', cast: ['mio'], day: 4, slot: '天台', next: 'd4_end',
  steps: [
    N('我什么也没说。'),
    N('就这样站着。'),
    N('风把两个人的影子拖得很长，在栏杆上交叠在一起。'),
    N('过了很久，她轻声开口。'),
    L('mio', 'smile', '「……谢谢你。」'),
    L('mio', 'smile', '「不说话的时候，最轻松。」'),
    N('我看着远处的灯。'),
    N('忽然觉得，这样也很好。'),
    CG('cg_rooftop'),
    A('mio', 4)
  ]
};

STORY.d4_end = {
  bg: 'street', cast: [], day: 4, slot: '天台',
  next: 'd5_branch',
  steps: [
    N('回家的路上，收到了千景的消息。'),
    N('「海报印好了。今晚送来。」'),
    N('「明天，五个人一起贴。」'),
    N('我回了一个「好」。'),
    I('（还剩三天。）')
  ]
};

/* =============================================================== DAY 5 */
STORY.d5_branch = {
  bg: 'clubroom', cast: [], day: 5, slot: '午休',
  next: 'd5_choice',
  steps: [
    T(5, '午　休'),
    N('第五天。'),
    N('早上到学校，委员会室是空的。'),
    N('桌上摆着五张贴好的海报，一叠还没裁完的纸花，和一张便条。'),
    N('「各自处理手上的事。中午不用集合。」——白鸟澪'),
    I('（不用集合？）'),
    N('连澪都这么说，那一定是有事。'),
    N('午休铃响的时候，手机同时震了四次。'),
    N('四条消息。四个地方。'),
    N('「操场。现在。」——日向千夏'),
    N('「图书馆。有些话要跟你说。」——白鸟澪'),
    N('「保健室……可以来一下吗。」——小野寺结衣'),
    N('「天台。别让别人知道。」——柊千景'),
    I('（……只能去一个。）')
  ]
};

STORY.d5_choice = {
  bg: 'hallway', cast: [], day: 5, slot: '午休',
  steps: [
    N('走廊里人来人往。'),
    N('四个方向。'),
    N('我站在中间。'),
    { t: 'choice', opts: [
      { l: '① 去操场　—— 日向千夏',
        go: 'br_chinatsu', eff: { flag: { route: 'chinatsu' } } },
      { l: '② 去图书馆 —— 白鸟澪',
        go: 'br_mio', eff: { flag: { route: 'mio' } } },
      { l: '③ 去保健室 —— 小野寺结衣',
        go: 'br_yui', eff: { flag: { route: 'yui' } } },
      { l: '④ 去天台　—— 柊千景',
        go: 'br_chikage', eff: { flag: { route: 'chikage' } } },
      { l: '⑤ 谁的都不去，回旧档案室',
        secret: true,
        cond: function (S) { return S.clues.length >= 3; },
        go: 'br_truth', eff: { flag: { route: 'truth' } } }
    ] }
  ]
};

/* --- 四条角色线入口 --- */
STORY.br_chinatsu = {
  bg: 'field', cast: ['chinatsu'], day: 5, slot: '操场', next: 'r_chinatsu_1',
  steps: [
    N('操场。'),
    N('千夏坐在跑道中央，抱着膝盖。看到我，抬了一下手。'),
    L('chinatsu', 'sad', '「你来了。」'),
    L('chinatsu', 'sad', '「我以为你不会来。」'),
    L('chinatsu', 'sad', '「我发那条消息的时候，手在抖。」')
  ]
};
STORY.br_mio = {
  bg: 'library', cast: ['mio'], day: 5, slot: '图书馆', next: 'r_mio_1',
  steps: [
    N('图书馆。'),
    N('澪坐在窗边。桌上摊着五张退任书。'),
    N('五张。全都填好了。'),
    L('mio', 'serious', '「你来了。」'),
    L('mio', 'serious', '「坐。我有些话，只打算说一次。」')
  ]
};
STORY.br_yui = {
  bg: 'field', cast: ['yui'], day: 5, slot: '保健室', next: 'r_yui_1',
  steps: [
    N('保健室。'),
    N('结衣躺在床上，被子盖到下巴。'),
    L('yui', 'smile', '「诶嘿。真的来了。」'),
    L('yui', 'sad', '「对不起。用那种口气叫你。」'),
    L('yui', 'sad', '「我打了好几次，才把那条消息发出去。」')
  ]
};
STORY.br_chikage = {
  bg: 'rooftop', cast: ['chikage'], day: 5, slot: '天台', next: 'r_chikage_1',
  steps: [
    N('天台。'),
    N('千景背对着门，站在栏杆前。'),
    N('听到脚步声，她没有回头。'),
    L('chikage', 'serious', '「你来了。」'),
    L('chikage', 'serious', '「我赌你会来。赌输了我就一个人走。」')
  ]
};
STORY.br_truth = {
  bg: 'archive', cast: [], day: 5, slot: '旧档案室', next: 'r_truth_1',
  steps: [
    N('我没有去任何一个地方。'),
    N('转身，下楼，走进旧档案室。'),
    N('门关上的一瞬间，外面所有的声音都断了。'),
    N('光从小窗斜下来。五年的海报摊在地上。'),
    I('（七年前，第五个人是谁。）'),
    I('（为什么被涂掉。为什么没有人提。）'),
    N('这一次，我不是来猜的。')
  ]
};

/* --- 真相线 Day5：只有线索够多（3 条以上）才会走到这里 --- */
STORY.r_truth_1 = {
  bg: 'archive', cast: [], day: 5, slot: '旧档案室', next: 'r_truth_2',
  steps: [
    ZOOM(1.10, 2600, 46, 40),
    TINT('cool'),
    N('档案室的灯管坏了一根，一直在闪。'),
    N('我把六个纸箱拖到地上，一个一个拆。'),
    N('第一个：往届的收支表。'),
    N('第二个：道具清单，纸已经脆了。'),
    N('第三个：花名册。'),
    N('我翻到七年前那一页。'),
    N('五个名字。最后一个被涂掉了。'),
    N('涂得很用力，笔尖把纸划破了。'),
    FLASH(0.40, 520),
    I('（不是随手涂的。）'),
    I('（是有人反复涂了三遍以上。）'),
    N('我把纸举起来，对着灯。'),
    N('光透过去，底下还有一层压痕。'),
    N('我拿铅笔在上面轻轻扫了一层。'),
    ZOOM(1.16, 1900, 50, 44),
    FLASH(0.28, 420),
    N('两个字浮出来。'),
    N('「雨　宫」。'),
    { t: 'shake' },
    I('（……雨宫。）'),
    { t: 'flag', k: 'found_name', v: true },
    CL('fifth_name', '被涂掉的姓氏')
  ]
};

STORY.r_truth_2 = {
  bg: 'archive', cast: [], day: 5, slot: '旧档案室', next: 'd5_end',
  steps: [
    N('我坐在地上，把六张海报按年份摊开。'),
    N('第七年那张，第五个位置是空的。'),
    N('不是没画——是被刮掉了。'),
    N('刮痕的方向，从上往下。'),
    SPOT(null),
    N('和花名册上那道涂痕，一模一样。'),
    FLASH(0.34, 560),
    I('（是同一个人做的。）'),
    I('（而且这个人，现在还在学校里。）'),
    N('我把海报卷回去，一张一张塞回筒里。'),
    N('灯关了。'),
    TINT('none'),
    ZOOM(1.0, 1500),
    N('明天再来看一次。'),
    CL('same_hand', '同一个人的手')
  ]
};

/* --- 角色线 Day5 后半：统一的"退任书"钩子 --- */
STORY.r_chinatsu_1 = {
  bg: 'field', cast: ['chinatsu'], day: 5, slot: '操场', next: 'r_chinatsu_2',
  steps: [
    L('chinatsu', 'sad', '「我妈今天早上把退社申请交上去了。」'),
    L('chinatsu', 'sad', '「她没跟我说。是老师告诉我的。」'),
    N('她笑了一下。很难看。'),
    L('chinatsu', 'sad', '「所以从明天起，我就不用来了。」'),
    L('chinatsu', 'smile', '「樱丘祭那天我会来玩的。真的。」')
  ]
};
STORY.r_chinatsu_2 = {
  bg: 'field', cast: ['chinatsu'], day: 5, slot: '操场',
  steps: [
    SPOT('chinatsu'),
    ZOOM(1.09, 2400, 50, 40),
    N('她站起来，拍了拍裙子上的土。'),
    L('chinatsu', 'smile', '「好啦，别这个表情。」'),
    L('chinatsu', 'smile', '「你说点什么吧。说什么都行。」'),
    { t: 'choice', opts: [
      { l: '「那就别退。我陪你一起去说。」',
        go: 'r_chinatsu_3a', eff: { aff: { chinatsu: 8 } } },
      { l: '「……那剩下的三天，我们做到最好。」',
        go: 'r_chinatsu_3b', eff: { aff: { chinatsu: 5 } } },
      { l: '「你妈是对的。」',
        go: 'r_chinatsu_3c', eff: { aff: { chinatsu: -4 } } }
    ] }
  ]
};
STORY.r_chinatsu_3a = { bg: 'field', cast: ['chinatsu'], day: 5, slot: '操场', next: 'd5_end', steps: [
  L('chinatsu', 'surprise', '「诶——」'),
  N('她整个人僵住。'),
  L('chinatsu', 'surprise', '「你、你知道你在说什么吗。」'),
  N('「知道。」'),
  N('她低下头。很久很久。'),
  L('chinatsu', 'sad', '「……我从来没跟人一起反抗过。」'),
  L('chinatsu', 'smile', '「那，说好了。」'),
  L('chinatsu', 'happy', '「明天早上七点，校门口。别迟到。」')
]};
STORY.r_chinatsu_3b = { bg: 'field', cast: ['chinatsu'], day: 5, slot: '操场', next: 'd5_end', steps: [
  L('chinatsu', 'smile', '「……嗯。」'),
  L('chinatsu', 'smile', '「三天。我玩到最尽兴。」'),
  N('她伸出手。'),
  N('「拉钩。」'),
  N('我伸出手。她的手很凉。')
]};
STORY.r_chinatsu_3c = { bg: 'field', cast: ['chinatsu'], day: 5, slot: '操场', next: 'd5_end', steps: [
  L('chinatsu', 'surprise', '「……」'),
  N('她看着我，眼睛里有什么东西灭掉了。'),
  L('chinatsu', 'smile', '「对，我妈是对的。」'),
  L('chinatsu', 'smile', '「谢谢你说实话。」'),
  N('她转身走了。'),
  N('走得很直，一次都没有回头。')
]};

STORY.r_mio_1 = {
  bg: 'library', cast: ['mio'], day: 5, slot: '图书馆', next: 'r_mio_2',
  steps: [
    L('mio', 'serious', '「五张退任书。我全都填好了。」'),
    L('mio', 'serious', '「包括你的。」'),
    N('我看着她。'),
    L('mio', 'serious', '「樱丘祭办不成，委员会解散。这是规矩。」'),
    L('mio', 'serious', '「而我已经决定，明天向学生会提出解散。」'),
    { t: 'shake' },
    L('mio', 'sad', '「因为就算办成了，也是一样的。」')
  ]
};
STORY.r_mio_2 = {
  bg: 'library', cast: ['mio'], day: 5, slot: '图书馆',
  steps: [
    SPOT('mio'),
    ZOOM(1.08, 2600, 50, 42),
    TINT('cool'),
    L('mio', 'sad', '「七年前，我姐姐也站在这里，把五张退任书收起来。」'),
    L('mio', 'sad', '「她办成了樱丘祭。办得很漂亮。」'),
    L('mio', 'sad', '「然后第五个人走了，剩下四个人，再也没有一起出现过。」'),
    N('她抬起头。'),
    L('mio', 'sad', '「我不想变成那样。」'),
    { t: 'choice', opts: [
      { l: '「那就不解散。」',
        go: 'r_mio_3a', eff: { aff: { mio: 8 } } },
      { l: '「你姐姐……后来怎么了。」',
        go: 'r_mio_3b', eff: { aff: { mio: 4 }, clue: 'sister_end', clueName: '姐姐后来怎么了' } },
      { l: '「那就交吧。我陪你。」',
        go: 'r_mio_3c', eff: { aff: { mio: -2 } } }
    ] }
  ]
};
STORY.r_mio_3a = { bg: 'library', cast: ['mio'], day: 5, slot: '图书馆', next: 'd5_end', steps: [
  L('mio', 'surprise', '「……凭什么。」'),
  N('「就凭我们不是他们。」'),
  N('澪看着我。眼眶慢慢红了。'),
  L('mio', 'sad', '「……你这个人，真的很不讲道理。」'),
  L('mio', 'smile', '「好。那就再撑三天。」'),
  N('她把其中一张退任书抽出来，撕成两半。'),
  N('是我的那张。')
]};
STORY.r_mio_3b = { bg: 'library', cast: ['mio'], day: 5, slot: '图书馆', next: 'd5_end', steps: [
  N('「你姐姐……后来怎么了。」'),
  N('澪沉默了很久。'),
  L('mio', 'sad', '「她出国了。学美术。」'),
  L('mio', 'sad', '「七年，一次都没回来过。」'),
  L('mio', 'sad', '「每年寄一张明信片。上面都是同一个地方：一座天台。」'),
  N('她把手机里的照片翻给我看。'),
  N('明信片上的天台，照片边角已经磨白了。'),
  CL('sister_postcard', '姐姐的明信片：同一座天台')
]};
STORY.r_mio_3c = { bg: 'library', cast: ['mio'], day: 5, slot: '图书馆', next: 'd5_end', steps: [
  L('mio', 'surprise', '「……你连问都不问。」'),
  L('mio', 'sad', '「算了。」'),
  N('她把五张退任书收进文件夹，动作很慢。'),
  L('mio', 'serious', '「谢谢你陪我。真的。」'),
  N('那是她说过的最客气的一句话。')
]};

STORY.r_yui_1 = {
  bg: 'field', cast: ['yui'], day: 5, slot: '保健室', next: 'r_yui_2',
  steps: [
    N('保健室的窗帘拉了一半。'),
    L('yui', 'sad', '「医生说要住院观察。」'),
    L('yui', 'sad', '「明天。」'),
    N('她的声音很平。'),
    L('yui', 'sad', '「所以我今天，本来是想跟你们说再见的。」'),
    L('yui', 'smile', '「但是走到一半，又觉得不甘心。」'),
    L('yui', 'sad', '「我活到现在，最会用的一件事就是笑。可是这次笑不出来。」')
  ]
};
STORY.r_yui_2 = {
  bg: 'field', cast: ['yui'], day: 5, slot: '保健室',
  steps: [
    SPOT('yui'),
    ZOOM(1.10, 2600, 50, 40),
    N('窗外传来操场的声音。哨子、笑声、球撞地的闷响。'),
    L('yui', 'sad', '「樱丘祭那天，我大概在病床上。」'),
    L('yui', 'sad', '「你们会把走廊弄得很好看吧。」'),
    L('yui', 'smile', '「拍照片给我看啊。」'),
    FLASH(0.30, 620),
    N('她说这句话的时候，*终于哭了*。'),
    { t: 'choice', opts: [
      { l: '「那你更要来看。我们把走廊搬到你窗前。」',
        go: 'r_yui_3a', eff: { aff: { yui: 9 } } },
      { l: '「明天我陪你一起去医院。」',
        go: 'r_yui_3b', eff: { aff: { yui: 6 } } },
      { l: '什么也不说，坐下来陪她。',
        go: 'r_yui_3c', eff: { aff: { yui: 7 } } }
    ] }
  ]
};
STORY.r_yui_3a = { bg: 'field', cast: ['yui'], day: 5, slot: '保健室', next: 'd5_end', steps: [
  L('yui', 'surprise', '「诶……？」'),
  N('「樱丘祭那天，我们把纸花带到医院去。贴满你病房的窗。」'),
  L('yui', 'surprise', '「护士会骂人的吧。」'),
  N('「那就让她一起贴。」'),
  N('结衣笑出了声。'),
  N('然后哭得更大声了。'),
  L('yui', 'sad', '「……不行。你这样，我怎么走啊。」')
]};
STORY.r_yui_3b = { bg: 'field', cast: ['yui'], day: 5, slot: '保健室', next: 'd5_end', steps: [
  L('yui', 'surprise', '「不用的。真的。」'),
  N('「我说了。」'),
  L('yui', 'sad', '「……你怎么这样。」'),
  L('yui', 'smile', '「就很奇怪啊。明明才认识五天。」'),
  N('她擦了一下眼睛。'),
  L('yui', 'smile', '「嗯。那明天，医院门口见。」')
]};
STORY.r_yui_3c = { bg: 'field', cast: ['yui'], day: 5, slot: '保健室', next: 'd5_end', steps: [
  N('我什么也没说，坐下来。'),
  N('结衣哭了一会儿，然后安静下来。'),
  N('窗外的操场还在响。'),
  N('过了很久，她说：'),
  L('yui', 'smile', '「谢谢。」'),
  L('yui', 'smile', '「你是第一个，不叫我别哭的人。」')
]};

STORY.r_chikage_1 = {
  bg: 'rooftop', cast: ['chikage'], day: 5, slot: '天台', next: 'r_chikage_2',
  steps: [
    N('千景站在栏杆前，很久没有说话。'),
    L('chikage', 'serious', '「我下个月就走了。」'),
    L('chikage', 'serious', '「不是九月。下个月。」'),
    L('chikage', 'serious', '「学校那边说，樱丘祭之后就办手续。」'),
    N('她转过身。'),
    L('chikage', 'sad', '「也就是说，今天是第五天。还剩两天。」'),
    L('chikage', 'sad', '「最后一天我可能都到不了场。」')
  ]
};
STORY.r_chikage_2 = {
  bg: 'rooftop', cast: ['chikage'], day: 5, slot: '天台',
  steps: [
    SPOT('chikage'),
    ZOOM(1.07, 2600, 50, 38),
    N('风把她的头发全吹乱了。'),
    N('她没有去整理。'),
    L('chikage', 'sad', '「我一直在想一件事。」'),
    L('chikage', 'sad', '「七年前，第五个人为什么走。」'),
    L('chikage', 'sad', '「我以前觉得很蠢。都到最后一天了，还走什么。」'),
    L('chikage', 'smile', '「现在有点懂了。」'),
    { t: 'choice', opts: [
      { l: '「那就别走。」',
        go: 'r_chikage_3a', eff: { aff: { chikage: 7 } } },
      { l: '「你走，我帮你把第七天留住。」',
        go: 'r_chikage_3b', eff: { aff: { chikage: 9 } } },
      { l: '「七年前那个人，是不是也不想走。」',
        go: 'r_chikage_3c', eff: { aff: { chikage: 6 }, clue: 'why_left', clueName: '第五个人为什么走' } }
    ] }
  ]
};
STORY.r_chikage_3a = { bg: 'rooftop', cast: ['chikage'], day: 5, slot: '天台', next: 'd5_end', steps: [
  L('chikage', 'surprise', '「你说得倒轻巧。」'),
  L('chikage', 'sad', '「飞机票都买好了。」'),
  N('「那就退了。」'),
  L('chikage', 'smile', '「……你啊。」'),
  N('她笑了一下，然后伸手，很轻地推了我一把。'),
  L('chikage', 'smile', '「别说这种话。我会当真的。」')
]};
STORY.r_chikage_3b = { bg: 'rooftop', cast: ['chikage'], day: 5, slot: '天台', next: 'd5_end', steps: [
  N('「你走，我帮你把第七天留住。」'),
  N('她愣了。'),
  L('chikage', 'surprise', '「……留住。」'),
  N('「海报、走廊、最后一天的天台。」'),
  N('「我拍下来。全部拍下来。」'),
  N('千景低下头，很久。'),
  L('chikage', 'sad', '「……那我岂不是非走不可了。」'),
  L('chikage', 'smile', '「行。成交。」')
]};
STORY.r_chikage_3c = { bg: 'rooftop', cast: ['chikage'], day: 5, slot: '天台', next: 'd5_end', steps: [
  N('「七年前那个人，是不是也不想走。」'),
  N('千景猛地抬头。'),
  L('chikage', 'surprise', '「……你怎么会想到这个。」'),
  N('「因为如果是自己想去，不用涂掉名字。」'),
  N('她安静了很久。'),
  L('chikage', 'serious', '「……对。涂掉名字的人，是恨他走。」'),
  L('chikage', 'serious', '「但也许，走的那个人，比留下的人更难受。」'),
  CL('why_left', '涂名字的人，恨他走')
]};

STORY.d5_end = {
  bg: 'street', cast: [], day: 5, slot: '放学后',
  next: 'd6_start',
  steps: [
    N('回家的路上，天已经暗透。'),
    N('手机里，委员会的群没有人说话。'),
    N('五个人。四条消息。一个选择。'),
    I('（还剩两天。）')
  ]
};

/* =============================================================== DAY 6 */
STORY.d6_start = {
  bg: 'clubroom', cast: [], day: 6, slot: '朝',
  next: 'd6_gate',
  steps: [
    T(6, '第六天'),
    N('第六天早上。'),
    N('我比平时早到了一个小时。'),
    I('（昨天晚上，我一直在想一件事。）'),
    I('（还剩两天。这两天，够做什么。）')
  ]
};

STORY.d6_gate = {
  bg: 'gate', cast: [], day: 6, slot: '校门',
  onEnter: null,
  steps: [
    B('gate'),
    N('校门口的樱树，花已经掉光了。'),
    N('枝条光秃秃地伸向天空。'),
    N('我站在树下，忽然觉得这一周过得像假的。'),
    { t: 'go', node: 'd6_route_dispatch' }
  ]
};

/* 按路线分流 */
STORY.d6_route_dispatch = {
  bg: 'gate', cast: [], day: 6, slot: '校门',
  steps: [
    { t: 'go', node: 'rt_router' }
  ]
};

STORY.rt_router = {
  bg: 'gate', cast: [], day: 6, slot: '校门',
  steps: [
    { t: 'choice', opts: [
      { l: '——', cond: function () { return false; }, go: 'x' }
    ] }
  ]
};

/* 用条件跳转表代替：引擎无 when 步，改成每个路线起点单独判定 */
(function buildRouter() {
  // 覆盖 rt_router：用四个一次性选择不可行，改为在 d6_route_dispatch 里做 JS 判断
  delete STORY.rt_router;
  STORY.d6_route_dispatch = {
    bg: 'gate', cast: [], day: 6, slot: '校门',
    steps: [
      { t: 'go', node: 'd6_chinatsu' }   // 占位，实际由 onEnter 改写
    ]
  };
})();

/* --- 千夏线 --- */
STORY.d6_chinatsu = {
  bg: 'gate', cast: ['chinatsu'], day: 6, slot: '校门', next: 'd6_c2',
  steps: [
    C('chinatsu'),
    N('七点整。日向千夏从马路对面跑过来。'),
    N('校服穿得很整齐。头发也梳过了。'),
    L('chinatsu', 'serious', '「早。」'),
    N('她很少这么正经地打招呼。'),
    L('chinatsu', 'serious', '「我昨晚想了一整夜。」'),
    L('chinatsu', 'serious', '「我不想退。」'),
    L('chinatsu', 'sad', '「但是我妈说，如果我硬要留，她就不管我了。」'),
    L('chinatsu', 'sad', '「她说这话的时候在洗碗。背对着我。」')
  ]
};
STORY.d6_c2 = {
  bg: 'gate', cast: ['chinatsu'], day: 6, slot: '校门',
  steps: [
    N('她看着我。'),
    L('chinatsu', 'sad', '「所以我想问你一件事。」'),
    L('chinatsu', 'sad', '「如果我说我不退了，你会不会觉得我在任性。」'),
    { t: 'choice', opts: [
      { l: '「会。但任性一次也没什么。」',
        go: 'd6_c3a', eff: { aff: { chinatsu: 8 } } },
      { l: '「不会。这是你的事，你说了算。」',
        go: 'd6_c3b', eff: { aff: { chinatsu: 6 } } },
      { l: '「你还是听你妈的吧。」',
        go: 'd6_c3c', eff: { aff: { chinatsu: -5 } } }
    ] }
  ]
};
STORY.d6_c3a = { bg: 'gate', cast: ['chinatsu'], day: 6, slot: '校门', next: 'd6_end', steps: [
  N('她愣住了。'),
  N('然后笑得很大声，把门口的保安都吓到了。'),
  L('chinatsu', 'happy', '「什么叫『会』啊！」'),
  L('chinatsu', 'happy', '「不过——谢谢。」'),
  N('她伸出手。'),
  L('chinatsu', 'smile', '「最后两天。做到最尽兴。」')
]};
STORY.d6_c3b = { bg: 'gate', cast: ['chinatsu'], day: 6, slot: '校门', next: 'd6_end', steps: [
  L('chinatsu', 'surprise', '「……你这样说，我更不知道怎么办了。」'),
  L('chinatsu', 'sad', '「不过，好像轻松了一点。」'),
  L('chinatsu', 'smile', '「那我不退了。反正樱丘祭只有两天。」')
]};
STORY.d6_c3c = { bg: 'gate', cast: ['chinatsu'], day: 6, slot: '校门', next: 'd6_end', steps: [
  N('她点了点头。'),
  L('chinatsu', 'smile', '「嗯。我知道。」'),
  L('chinatsu', 'smile', '「那就这样吧。」'),
  N('那天她没有再提这件事。'),
  N('也没有再来委员会室。')
]};

/* --- 澪线 --- */
STORY.d6_mio = {
  bg: 'clubroom', cast: ['mio'], day: 6, slot: '委员会室', next: 'd6_m2',
  steps: [
    C('mio'),
    N('委员会室里，澪在收拾东西。'),
    N('桌上已经没有海报了。只剩那五张退任书。'),
    L('mio', 'serious', '「你来晚了。我把活都分完了。」'),
    L('mio', 'serious', '「你今天的任务是：什么都不用做。」'),
    N('「为什么。」'),
    L('mio', 'sad', '「因为明天，我要向学生会提出解散。」')
  ]
};
STORY.d6_m2 = {
  bg: 'clubroom', cast: ['mio'], day: 6, slot: '委员会室',
  steps: [
    N('她把那五张纸排在桌上。'),
    N('整整齐齐。'),
    L('mio', 'sad', '「樱丘祭还是会办。改成半天的普通活动。」'),
    L('mio', 'sad', '「委员会解散。这样至少不用交五张脸。」'),
    N('「那我呢。」'),
    L('mio', 'surprise', '「……你什么？」'),
    N('「我这张退任书。你也替我决定了？」'),
    N('她张了张嘴。'),
    { t: 'choice', opts: [
      { l: '「别退。我陪你撑到最后一天。」',
        go: 'd6_m3a', eff: { aff: { mio: 9 } } },
      { l: '「你姐姐当年也这样想吗。」',
        go: 'd6_m3b', eff: { aff: { mio: 7 }, clue: 'sister_choice', clueName: '姐姐当年的选择' } },
      { l: '「那我也交。反正我是新来的，无所谓。」',
        go: 'd6_m3c', eff: { aff: { mio: -3 } } }
    ] }
  ]
};
STORY.d6_m3a = { bg: 'clubroom', cast: ['mio'], day: 6, slot: '委员会室', next: 'd6_end', steps: [
  N('澪的手停在半空。'),
  L('mio', 'sad', '「……为什么。」'),
  N('「因为你不想。」'),
  N('屋里很静。'),
  L('mio', 'sad', '「……你不要说得那么肯定。」'),
  N('她哭了。'),
  N('很安静地哭，一点声音都没有。'),
  N('这是我第一次看见她哭。'),
  L('mio', 'smile', '「……丢脸。」'),
  L('mio', 'smile', '「最后两天。我撑。」')
]};
STORY.d6_m3b = { bg: 'clubroom', cast: ['mio'], day: 6, slot: '委员会室', next: 'd6_end', steps: [
  N('「你姐姐当年也这样想吗。」'),
  N('澪僵住了。'),
  L('mio', 'sad', '「……她没交。」'),
  L('mio', 'sad', '「她撑到了最后一天。把樱丘祭办完了。」'),
  L('mio', 'sad', '「然后第五个人走了。」'),
  L('mio', 'sad', '「她一个人在天台上，站了一整夜。」'),
  L('mio', 'sad', '「第二天就出国了。」'),
  N('她把那张退任书推到我面前。'),
  L('mio', 'serious', '「所以我们两个的选择，其实是同一个。」'),
  L('mio', 'serious', '「都是逃。」'),
  CL('sister_choice', '姐姐当年撑到了最后一天，然后走了')
]};
STORY.d6_m3c = { bg: 'clubroom', cast: ['mio'], day: 6, slot: '委员会室', next: 'd6_end', steps: [
  L('mio', 'surprise', '「……无所谓？」'),
  N('「反正我认识你们才六天。」'),
  N('她看着我，眼神一点点冷下去。'),
  L('mio', 'serious', '「对。六天。」'),
  L('mio', 'serious', '「是我搞错了。」'),
  N('她把五张纸收起来，装进文件夹。'),
  L('mio', 'serious', '「麻烦你明天不用来了。」')
]};

/* --- 结衣线 --- */
STORY.d6_yui = {
  bg: 'field', cast: ['yui'], day: 6, slot: '医院', next: 'd6_y2',
  steps: [
    B('street'),
    N('医院在离学校两站路的地方。'),
    N('白色的楼，很新。'),
    N('结衣住三楼，靠窗的床位。'),
    C('yui'),
    L('yui', 'surprise', '「你真的来了……」'),
    L('yui', 'smile', '「诶嘿。我还以为你昨天是随口说说。」')
  ]
};
STORY.d6_y2 = {
  bg: 'field', cast: ['yui'], day: 6, slot: '医院',
  steps: [
    N('她的床头放着一叠纸。'),
    N('是委员会的账本。'),
    L('yui', 'sad', '「我让他们带来的。反正躺着也没事。」'),
    L('yui', 'sad', '「你看，这里算错了三处。这里少记了一笔。」'),
    L('yui', 'smile', '「我一直在想，我不在的话，这些谁来做。」'),
    N('她的声音越来越轻。'),
    L('yui', 'sad', '「我是不是很啰嗦。」'),
    { t: 'choice', opts: [
      { l: '「你把这些留给自己。明天我们要你来看成果。」',
        go: 'd6_y3a', eff: { aff: { yui: 9 } } },
      { l: '「账本我拿走。你睡觉。」',
        go: 'd6_y3b', eff: { aff: { yui: 6 } } },
      { l: '「你不在，我们也能做完。」',
        go: 'd6_y3c', eff: { aff: { yui: -4 } } }
    ] }
  ]
};
STORY.d6_y3a = { bg: 'field', cast: ['yui'], day: 6, slot: '医院', next: 'd6_end', steps: [
  L('yui', 'surprise', '「看成果……我怎么看啊。」'),
  N('「视频。我们把最后一天全程拍下来。」'),
  N('「一个镜头都不剪。」'),
  N('结衣安静了很久。'),
  L('yui', 'sad', '「……那我要化个妆。」'),
  L('yui', 'smile', '「不能让你们拍到病号的样子。」'),
  N('她笑了。这次是真的笑。')
]};
STORY.d6_y3b = { bg: 'field', cast: ['yui'], day: 6, slot: '医院', next: 'd6_end', steps: [
  N('我把账本收进包里。'),
  L('yui', 'surprise', '「诶——」'),
  N('「睡觉。这是委员长的命令。」'),
  L('yui', 'smile', '「委员长才没说过。」'),
  L('yui', 'smile', '「不过，听你的。」')
]};
STORY.d6_y3c = { bg: 'field', cast: ['yui'], day: 6, slot: '医院', next: 'd6_end', steps: [
  N('「你不在，我们也能做完。」'),
  N('说完我就知道说错了。'),
  L('yui', 'smile', '「嗯。我知道。」'),
  L('yui', 'smile', '「那就好。」'),
  N('她把账本收起来，放到一边。'),
  N('之后再没有提过委员会的事。')
]};

/* --- 千景线 --- */
STORY.d6_chikage = {
  bg: 'rooftop', cast: ['chikage'], day: 6, slot: '天台', next: 'd6_k2',
  steps: [
    C('chikage'),
    N('天台。'),
    N('千景把五个海报筒一字排开，靠在栏杆上。'),
    L('chikage', 'serious', '「我明天不来了。」'),
    L('chikage', 'serious', '「手续是明天下午。上午要去做体检。」'),
    L('chikage', 'smile', '「所以今天，就是我的最后一天。」')
  ]
};
STORY.d6_k2 = {
  bg: 'rooftop', cast: ['chikage'], day: 6, slot: '天台',
  steps: [
    N('风很大。五个筒在地上滚了一下。'),
    L('chikage', 'serious', '「我想把这些留给她们。」'),
    L('chikage', 'serious', '「但她们大概不会要。」'),
    N('「为什么。」'),
    L('chikage', 'sad', '「因为我一走，这些东西就变成『回忆』了。」'),
    L('chikage', 'sad', '「没有人喜欢被提醒。」'),
    { t: 'choice', opts: [
      { l: '「那就交给我。我替你保管。」',
        go: 'd6_k3a', eff: { aff: { chikage: 9 } } },
      { l: '「留着。她们会要的。」',
        go: 'd6_k3b', eff: { aff: { chikage: 6 } } },
      { l: '「那你干脆别走了。」',
        go: 'd6_k3c', eff: { aff: { chikage: 3 } } }
    ] }
  ]
};
STORY.d6_k3a = { bg: 'rooftop', cast: ['chikage'], day: 6, slot: '天台', next: 'd6_end', steps: [
  N('千景转过头。'),
  L('chikage', 'surprise', '「……你。」'),
  L('chikage', 'sad', '「你知道保管是什么意思吗。保管就是要一直记得。」'),
  N('「知道。」'),
  N('她低下头，肩膀抖了一下。'),
  L('chikage', 'sad', '「……你这人真是。」'),
  N('她把五个筒全部推到我面前。'),
  L('chikage', 'smile', '「行。全都给你。」')
]};
STORY.d6_k3b = { bg: 'rooftop', cast: ['chikage'], day: 6, slot: '天台', next: 'd6_end', steps: [
  L('chikage', 'smile', '「你不懂。」'),
  L('chikage', 'smile', '「算了。反正也不重要了。」'),
  N('她把筒一个一个收起来。')
]};
STORY.d6_k3c = { bg: 'rooftop', cast: ['chikage'], day: 6, slot: '天台', next: 'd6_end', steps: [
  L('chikage', 'smile', '「别闹。」'),
  L('chikage', 'smile', '「我有我自己要走的路。」'),
  N('她笑得很自然。'),
  N('自然得像是练过。')
]};

STORY.d6_end = {
  bg: 'street', cast: [], day: 6, slot: '夜',
  next: 'd7',
  steps: [
    T(6, '夜'),
    N('那天晚上，我没有回家。'),
    N('一个人回到学校，翻墙进了校门。'),
    N('那条路我很熟了。'),
    N('旧档案室的窗户没有锁。'),
    N('我爬进去，坐在地上。'),
    N('五年，四年，三年，两年，一年。五张海报。'),
    N('加上七年前那一张。'),
    N('六张。'),
    I('（明天就是最后一天了。）'),
    I('（我要在上面写什么。）')
  ]
};

/* =============================================================== DAY 7 */
STORY.d7 = {
  bg: 'gate', cast: [], day: 7, slot: '樱丘祭　当日',
  next: 'd7_morning',
  steps: [
    T(7, '樱　丘　祭'),
    N('最后一天。'),
    N('天还没完全亮的时候，校门就开了。'),
    N('走廊里挂满了纸花。'),
    N('风吹过来的时候，一整条走廊都在响。'),
    I('（像下雨。）')
  ]
};

STORY.d7_morning = {
  bg: 'hallway', cast: [], day: 7, slot: '朝',
  next: 'd7_noon',
  steps: [
    B('hallway'),
    N('八点。人开始来了。'),
    N('九点。走廊挤得走不动。'),
    N('十点。有人在我们的海报前面排队拍照。'),
    N('那张海报，是五天前两个人吵到差点翻脸的那一张。'),
    N('现在挂在正中央。'),
    I('（千景说得对。这个配色，会让人记住。）')
  ]
};

STORY.d7_noon = {
  bg: 'field', cast: [], day: 7, slot: '午',
  next: 'd7_after',
  steps: [
    B('field'),
    N('中午。操场上在放音乐。'),
    N('有人在跳舞，有人在卖东西，有人在长椅上睡觉。'),
    N('我站在人群外面，忽然觉得累。'),
    N('这七天，好像比一年还长。')
  ]
};

STORY.d7_after = {
  bg: 'school_evening', cast: [], day: 7, slot: '放学后',
  next: 'd7_roof',
  steps: [
    B('school_evening'),
    N('下午四点。'),
    N('太阳开始偏了。'),
    N('走廊上的纸花被风吹掉了一半，没有人去捡。'),
    N('有人在广播里说：樱丘祭，结束。'),
    N('然后是一片很长的掌声。'),
    I('（结束了。）')
  ]
};

STORY.d7_roof = {
  bg: 'rooftop', cast: [], day: 7, slot: '天台',
  next: 'd7_final',
  steps: [
    B('rooftop'),
    N('我上了天台。'),
    N('七年前那五个人站的地方。'),
    N('夕阳把整个天台染成一种很浓的橘色。'),
    N('栏杆上的刻痕还在。'),
    N('H　·　A'),
    N('我把六个筒靠在栏杆上。一排。'),
    N('五个人，加上七年前那卷。'),
    I('（六个。）'),
    I('（不对。应该是五个。）'),
    N('我把七年前那卷单独拿出来，抱在手上。')
  ]
};

STORY.d7_final = {
  bg: 'rooftop', cast: [], day: 7, slot: '天台',
  steps: [
    CINE(true),
    ZOOM(1.08, 4200, 50, 38),
    TINT('warm'),
    N('风从背后吹过来。'),
    N('远处有人在收拾摊位。'),
    { t: 'choice', opts: [
      { l: '① 写下「明年还一起」，然后合上笔记本。',
        go: 'end_good' },
      { l: '② 什么都不写。就这样看完这场夕阳。',
        go: 'end_normal' },
      { l: '③ 把七年前那卷筒打开，摊在她们面前。',
        cond: function (S) { return S.clues.length >= 3; },
        go: 'end_true' },
      { l: '④ 把自己的筒也放进去。五个，靠在一起。',
        cond: function (S) { return S.clues.length >= 4 && (S.cgCount || 0) >= 3; },
        secret: true,
        go: 'end_hidden' }
    ] }
  ]
};

/* --- 结局 --- */
STORY.end_normal = { bg: 'rooftop', cast: [], day: 7, slot: '天台', end: 'normal', steps: [
  TINT('cool'),
  ZOOM(0.96, 5200, 50, 50),
  N('我把笔记本合上，放回包里。'),
  N('什么都不写。'),
  N('这一周就这样过去了。'),
  N('樱开过，也谢了。'),
  N('明天开始，是普通的日子。'),
  N('我从天台下来的时候，回头看了一眼。'),
  N('栏杆边，什么都没有。')
]};

STORY.end_good = { bg: 'rooftop', cast: [], day: 7, slot: '天台', end: '@good', steps: [
  TINT('warm'),
  ZOOM(1.10, 5200, 50, 42),
  N('我在笔记本的最后一页，写下一行字：'),
  N('「明年还一起。」'),
  N('然后把本子合上。'),
  N('风把它吹得一页一页翻过去。'),
  N('身后传来脚步声。'),
  N('我回头。门口站着人。'),
  N('看不清是谁，因为夕阳太亮了。'),
  N('但我知道，她们都来了。')
]};

STORY.end_true = { bg: 'rooftop', cast: [], day: 7, slot: '天台', end: 'true_e', steps: [
  TINT('memory'),
  ZOOM(1.06, 4600, 50, 46),
  N('我把七年前那卷筒打开。'),
  N('把那张发黄的海报，摊在天台的地上。'),
  N('黄昏的风把它压住。'),
  N('四个人站在画里，看着落日。'),
  N('第五个位置，一片白。'),
  N('门开了。四个人一起上来。'),
  FLASH(0.55, 700),
  C('mio', 'yui', 'chikage', 'chinatsu'),
  L('chinatsu', 'surprise', '「这、这是什么……」'),
  L('yui', 'sad', '「七年前的……」'),
  L('chikage', 'serious', '「五个签名。四个人。」'),
  N('澪走过来，蹲下。'),
  N('她伸手，很轻地碰了一下那片白色。'),
  L('mio', 'sad', '「……我知道是谁涂的。」'),
  L('mio', 'sad', '「是我姐姐。」'),
  L('mio', 'sad', '「第五个人是她的朋友。祭典前一天，那个人家里出了事，必须走。」'),
  L('mio', 'sad', '「她留不住。所以她恨。」'),
  L('mio', 'sad', '「她把那个人的名字涂掉，把那个人的影子也涂掉。」'),
  L('mio', 'sad', '「然后自己也走了。七年没回来。」'),
  N('天台上没有人说话。'),
  N('风把海报的边角吹起来，又落回去。'),
  CG('cg_end'),
  N('我把七年前那卷筒，和她们的四个筒放在一起。'),
  N('五个。'),
  N('还差一个。'),
  N('我把自己的笔记本，也放了上去。'),
  N('六个。'),
  N('——不是。'),
  N('我把笔记本拿下来，抽出里面那张纸。'),
  N('七年前那张海报的复印件。'),
  N('我把它折好，塞进那个空筒里。'),
  N('然后，五个筒，并排靠在栏杆上。'),
  L('chikage', 'smile', '「……你在干什么。」'),
  N('「补一个。」'),
  N('「七年前少了的那一个。」'),
  N('夕阳沉下去了。'),
  N('五个筒的影子被拉得很长，在天台上排成一条线。'),
  N('像五个人，并排站着。')
]};

STORY.end_hidden = { bg: 'rooftop', cast: [], day: 7, slot: '天台', end: 'hidden', steps: [
  TINT('warm'),
  ZOOM(1.12, 5600, 50, 40),
  N('我把自己那个空筒拿起来。'),
  N('里面什么都没有。'),
  N('从一开始就是空的。'),
  N('我把它放进去。'),
  N('五个筒，靠在栏杆上。'),
  N('风一吹，它们同时响了一下。'),
  N('像是有人在很远的地方，应了一声。'),
  CG('cg_end'),
  N('后来我把这张照片洗了出来。'),
  N('放在旧档案室，那个没有标签的纸箱里。'),
  N('八年后，会有人打开它。'),
  N('那时候他/她会数：一、二、三、四、五。'),
  N('然后想：这五个人，后来怎么样了。'),
  N('——他们后来，都很好。')
]};

/* =============================================================== 导出 */
window.STORY = STORY;

/* 路线分流：在引擎里通过 onEnter 改写不现实，这里直接用条件选择节点替换 */
STORY.d6_route_dispatch = {
  bg: 'gate', cast: [], day: 6, slot: '校门',
  /* 按第 5 天选过的路线直接分派，玩家不需要再点一次「……」。 */
  route: function (S) {
    var r = (S.flags && S.flags.route) || '';
    if (r === 'chinatsu') return 'd6_chinatsu';
    if (r === 'mio') return 'd6_mio';
    if (r === 'yui') return 'd6_yui';
    if (r === 'chikage') return 'd6_chikage';
    if (r === 'truth') return 'd6_truth';
    return 'd6_truth';
  },
  /* 静态声明可达目标（引擎不用，给离线自检脚本用） */
  routes: ['d6_chinatsu', 'd6_mio', 'd6_yui', 'd6_chikage', 'd6_truth'],
  steps: []
};

STORY.d6_truth = {
  bg: 'archive', cast: [], day: 6, slot: '旧档案室', next: 'd6_end',
  steps: [
    N('第六天。我一个人去了旧档案室。'),
    N('把所有的东西重新摊了一遍。'),
    N('然后我发现了。'),
    N('那张被撕掉一角的旧海报，和花名册上被涂掉的名字。'),
    N('是同一支笔。'),
    N('同一支笔，做了两件事：涂掉名字，撕掉签名。'),
    I('（都是同一个人做的。）'),
    I('（而这个人，不想让任何人知道第五个人是谁。）'),
    N('我把六张海报按年份排好。'),
    N('第七年那张，颜色最亮。'),
    N('之后每一年，都暗一点。'),
    N('到今年，几乎全是灰色。'),
    I('（这个委员会，在一年一年地变小。）'),
    CL('truth_full', '七年前的完整轮廓')
  ]
};
