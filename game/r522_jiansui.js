// ================= R522 · 万妖塔一层支线「同心剑穗」+ 一层剧情演出关键帧（只进测试版）=================
// 作者 11-30：一层的建筑、剧情点要和支线有关系、讲故事不猜谜；剧情演出用关键帧（不用多，但要自然），可以立绘对话、也可以头顶冒气泡。
//   剧情：Claude 写大纲和初稿，Gemini 润色（定稿：孤星问道/交接/笔记/一层支线_同心剑穗_台词定稿.md）。替换掉原来内苑宋知远那条（r496 里删了）。
//   图：Codex R516（裴昭 / 沈知微 / 梦中师尊 / 断剑 / 梦中仙府 / 头顶气泡 / 温行舟关键姿势），tools/r522_build.py → r522/ + r522_meta.js。
//   ① 外苑断剑旁：散修裴昭靠着断剑坐着 → 接下支线（自动接，叶孤星答应「好」）
//   ② 内苑梦中仙府：沈知微睡在花丛里，头顶浮着她的梦——小仙府里师尊陪她练剑。走近自动演一段
//   ③ 打赢绛蘅：剑穗从她腕上落下（itemGet）→ 回仙府前和裴昭说话：仙府散雾、系回剑穗、沈知微醒来、断剑飞回、两人行礼并肩离开
//   温行舟（中苑，r427 那条）照旧，只是换成 R516 的关键姿势：缠丝盘坐 → 入梦时整屏换成两张梦境图 → 梦丝崩断、醒来、立剑、行礼、走远。
// 位置：外苑断剑小广场、内苑仙府空地等 Codex R521 的新地图到了再挪（POS 一处改）。
(function () {
  const MT = window.R522_META; if (!MT || typeof TMAPS === 'undefined' || typeof tileSetMap !== 'function' || !window.SQ_DEFS) return;
  const F = () => (S.flags = S.flags || {});
  const R = () => (F().r522 = F().r522 || {});
  const zoneOf = m => { const mm = /^wyt_f1([abc])$/.exec(m || ''); return mm ? mm[1] : null; };
  const curZ = () => zoneOf(typeof world !== 'undefined' && world && world.mapName);
  const MAPN = z => 'wyt_f1' + z;
  const P = (x, y) => [x / 64 - .5, y / 64 - .8];
  const cleared = () => !!(F().tw_clear_1 || (window.TOWER_STORY && TOWER_STORY.cleared && TOWER_STORY.cleared(1)));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const JS = 'k_r522_jiansui', QID = 'r522_jiansui';
  // ---------- 位置（世界像素，脚底）——R521 新地图到了改这里 ----------
  const POS = {
    sword: [2520, 1884], guA: [2612, 1890],                       // 外苑：断剑、裴昭（靠着断剑坐）
    abode: [2284, 2469], shen: [2565, 2650], guC: [1998, 2592],   // 内苑（R521 定稿，12-02 接入）：仙府（底边中点，画在 1690,1776 起 1188×693）、沈知微（睡在院前东南的残花边）、裴昭（院前西侧守着）
    court: [2290, 2528],   // 院前石坪中心：梦里师尊陪她练剑的那一对站在这儿（和叶孤星一般高）
  };
  const SC = .6;   // 人物在地图上的缩放（R516 显示尺寸 164×240 的 0.66 ≈ 和叶孤星一般高）

  // =====================================================================================
  // 图
  // =====================================================================================
  const IM = {}; function pic(rel) { let o = IM[rel]; if (!o) { o = IM[rel] = new Image(); o.src = 'r522/' + rel + '.webp?v=' + (rel.startsWith('wen/') ? 3 : 1);   /* 1223：温行舟换成和立绘一样的年轻人（v3 = Codex R1041 手绘全套） */ try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(o); } catch (e) {} } return o.complete && o.naturalWidth ? o : null; }
  // 某角色某姿势这一刻的那一张：单张（a）或动画（n）
  function frame(who, pose, t) { const M = MT[who]; if (!M) return null;
    if (M.n[pose]) { const A = M.n[pose], i = A.loop ? Math.floor(t * A.fps) % A.n : Math.min(A.n - 1, Math.floor(t * A.fps)); return { im: pic(who + '/' + pose + '/' + String(i + 1).padStart(2, '0')), w: A.sz[0], h: A.sz[1], done: !A.loop && t * A.fps >= A.n }; }
    if (M.a[pose]) { const s = M.a[pose]; return { im: pic(who + '/' + pose), w: s[0], h: s[1], done: true }; }
    return null; }
  function preload(who) { const M = MT[who]; for (const k in M.a) pic(who + '/' + k); for (const k in M.n) for (let i = 1; i <= M.n[k].n; i++) pic(who + '/' + k + '/' + String(i).padStart(2, '0')); }
  // 立绘
  for (const [who, key, color] of [['裴昭', 'gu', '#bfd8e6'], ['沈知微', 'shen', '#eadfcf']]) { const k = 'r522_p_' + key;
    try { let v = null; Object.defineProperty(IMG, k, { configurable: true, enumerable: true, set(x) { v = x; }, get() { return v || pic(key + '/portrait') || undefined; } }); } catch (e) {}
    try { SPEAKERS[who] = Object.assign({}, SPEAKERS[who] || {}, { p: k, color }); } catch (e) {} }
  try { SPEAKERS['师尊'] = SPEAKERS['师尊'] || { p: '', color: '#e6d6ee' }; } catch (e) {}

  // =====================================================================================
  // 演员：每个人当前的姿势（动作播完自动接下一个），画在地图里
  // =====================================================================================
  // pose：当前姿势；q：排队的下一步（过渡动画播完就换）；flip：朝左；a：透明度；dx/dy：偏移（走远）
  const ACT = {};
  function actor(id, who, pose, o) { return ACT[id] = Object.assign({ id, who, pose, t0: performance.now(), q: [], flip: false, a: 1, dx: 0, dy: 0, sc: SC, hide: false }, o || {}); }
  // 换姿势：可以先播一段过渡（如 'guard_to_stand_alert'），播完停在 to
  function pose(id, p, ...then) { const A = ACT[id]; if (!A) return; A.pose = p; A.t0 = performance.now(); A.q = then; }
  function tickActor(A, now) { const t = (now - A.t0) / 1000, f = frame(A.who, A.pose, t);
    if (f && f.done && A.q.length) { const nx = A.q.shift(); if (typeof nx === 'function') { try { nx(); } catch (e) {} return tickActor(A, now); } A.pose = nx; A.t0 = now; return frame(A.who, A.pose, 0); }
    return f; }
  // 1223：裴昭、沈知微、温行舟站直都是 224 像素（图高 240）→ 站着和叶孤星一样高
  const manSc = () => (window.HGT && HGT.sc && HGT.sc(224)) || .65;
  function drawActor(A, x, y, now) { if (A && A.id !== 'wen') A.sc = manSc(); if (!A || A.hide || A.a <= 0.01) return; const f = tickActor(A, now); if (!f || !f.im) return;
    const w = f.w * A.sc, h = f.h * A.sc; ctx.save(); ctx.globalAlpha *= A.a;
    ctx.fillStyle = 'rgba(0,0,0,.26)'; ctx.beginPath(); ctx.ellipse(x + A.dx, y + A.dy - 3, w * .26, 7, 0, 0, 7); ctx.fill();
    ctx.translate(x + A.dx, y + A.dy); if (A.flip) ctx.scale(-1, 1); ctx.drawImage(f.im, -w / 2, -h, w, h); ctx.restore(); }
  const wait = id => new Promise(res => { const A = ACT[id], t0 = Date.now(); const iv = setInterval(() => { const f = A && frame(A.who, A.pose, (performance.now() - A.t0) / 1000); if (!A || ((!f || f.done) && !A.q.length) || Date.now() - t0 > 4000) { clearInterval(iv); res(); } }, 50); });

  // ---------- 头顶气泡（R516 的九宫格；梦里说的话用梦境那一款）----------
  const BUB = [];   // { x, y, text, t0, dur, dream }
  function bubble(x, y, text, dur = 3200, dream = false) { for (let i = BUB.length - 1; i >= 0; i--) if (Math.abs(BUB[i].x - x) < 40 && Math.abs(BUB[i].y - y) < 40) BUB.splice(i, 1); BUB.push({ x, y, text, t0: performance.now(), dur, dream }); }
  function draw9(im, x, y, w, h, ins) { const [L, T, Rr, B] = [ins.left / 2, ins.top / 2, ins.right / 2, ins.bottom / 2], iw = im.naturalWidth, ih = im.naturalHeight, sL = ins.left, sT = ins.top, sR = ins.right, sB = ins.bottom;
    const cols = [[0, sL, x, L], [sL, iw - sL - sR, x + L, w - L - Rr], [iw - sR, sR, x + w - Rr, Rr]], rows = [[0, sT, y, T], [sT, ih - sT - sB, y + T, h - T - B], [ih - sB, sB, y + h - B, B]];
    for (const [sy, sh, dy, dh] of rows) for (const [sx, sw, dx, dw] of cols) if (sw > 0 && sh > 0 && dw > 0 && dh > 0) ctx.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh); }
  function drawBubbles(now) { const BA = MT.bubble.assets;
    for (let i = BUB.length - 1; i >= 0; i--) { const b = BUB[i], k = (now - b.t0) / b.dur; if (k >= 1) { BUB.splice(i, 1); continue; }
      const a = Math.min(1, (now - b.t0) / 180, (1 - k) * b.dur / 300), nm = b.dream ? 'dream_bubble' : 'bubble', im = pic('bubble/' + nm + '_9slice'), tl = pic('bubble/' + nm + '_tail'); if (!im) continue;
      ctx.save(); ctx.globalAlpha *= a; ctx.font = `500 19px ${typeof FONT !== 'undefined' ? FONT : 'serif'}`; const tw = ctx.measureText(b.text).width, w = Math.max(120, Math.min(360, tw + 44)), h = 46, x = b.x - w / 2, y = b.y - h - 14 - (1 - Math.min(1, (now - b.t0) / 220)) * 8;
      draw9(im, x, y, w, h, BA[nm + '_9slice'].insetsPx); if (tl) ctx.drawImage(tl, b.x - 12.5, y + h - 5, 25, 14);
      ctx.fillStyle = b.dream ? '#f4e8ff' : '#3a2a22'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(b.text, b.x, y + h / 2 + 1); ctx.restore(); } }

  // =====================================================================================
  // 台词钩子：某句话一出来就换姿势（剧情里的关键帧和台词对齐；r427 温行舟那条的台词不用动）
  // =====================================================================================
  const CUES = [];   // [片段, 动作]
  say = (orig => function (who, text) { try { const s = String(text || ''); for (const [k, fn] of CUES) if (s.indexOf(k) >= 0) { try { fn(who, s); } catch (e) { console.warn('R522 cue', e); } } } catch (e) {} return orig.apply(this, arguments); })(say);
  const L = async arr => { for (const it of arr) { const [w, t, fn] = it; if (fn) { try { await fn(); } catch (e) { console.warn('R522', e); } } await say(w, t); } };

  // =====================================================================================
  // 剧本（定稿，一字不改；第三列是这一句出来前要做的动作）
  // =====================================================================================
  const TX = {
    s1: [
      ['', '（路边斜插着一柄断成两截的飞剑，剑身缠满赤红梦丝。一名青衫剑修背靠断剑坐着，手里攥着半截剑柄，眼里全是血丝。）'],
      ['裴昭', '留步。你们是进塔的修士，还是这花海幻化出来的东西？', () => pose('guA', 'guard_to_stand_alert', 'stand_alert')],
      ['叶孤星', '天剑宗叶孤星，入塔除妖。阁下怎么称呼？'],
      ['裴昭', '……是天剑宗的人。（松了口气）在下散修裴昭。'],
      ['星旋', '小子，他这本命剑是被梦丝硬生生绞断的。本命剑折损，神识受创还能硬撑着不入梦，倒是个心志坚韧的剑修。'],
      ['叶孤星', '裴道友为何伤成这样？'],
      ['裴昭', '我道侣沈知微三日前闭关，入定时神魂被一缕红丝勾进了万妖塔。我循着她的气息追进来，本命剑一路被梦丝缠蚀，到这儿就彻底断了。'],
      ['裴昭', '她就在花海深处沉睡，我怎么唤都唤不醒，自己也不敢合眼——这花海邪门，一闭眼就再也醒不过来了。'],
      ['裴昭', '叶道友，我远远见过那花妖，她腕上系着一枚青色剑穗，是知微的贴身之物。我们结为道侣那日互换了剑穗，见剑穗如见人。', () => pose('guA', 'stand_alert_to_plead', 'plead')],
      ['裴昭', '你们若去会那花妖，可否替我把剑穗取回来？'],
      ['叶孤星', '好。你守住灵台，千万别睡。'],
      ['裴昭', '我先回内苑守着知微。剑穗的事，托付你们了。'],   // r599（12-04 主会话定）：补一句交代他去了内苑，说完淡出
      ['云霆', '……走。', () => pose('guA', 'stand_alert')]],
    // 打赢绛蘅以后才第一次见到裴昭：剑穗已经在身上
    s1had: [['叶孤星', '那花妖已经被我斩了，这枚剑穗是从她腕上落下的。']],
    s1again: [['裴昭', '知微就在内苑深处。叶道友，拜托了。']],
    s2: [
      ['', '（花海深处凭空浮着一座云雾缭绕的小仙府。府前竹影摇动，一名素衣女修正一招一式地练剑，身边一位白发女冠含笑看着，不时伸手替她扶正剑锋。）'],
      ['裴昭', '知微……', () => { pose('guC', 'stand_alert'); }],
      ['星旋', '小子，拦住他！梦里硬闯，梦境反噬，两个都得陷进去。'],   // r599（12-04 主会话定）：裴昭听不见星旋——星旋只提醒叶孤星，由叶孤星出声拦
      ['叶孤星', '裴兄，别过去！硬闯进去，梦境会反噬——你和她都出不来。'],
      ['裴昭', '那位白发女冠……是她的师尊。三年前护她渡劫，力竭兵解了。知微常说，此生最大的遗憾，就是没能再陪师尊好好练一次剑。'],
      ['师尊', '剑意稳了。微儿，往后师尊不在，你的剑也要这般稳。', () => { DREAM.lesson = 'focus'; }],
      ['沈知微', '（笑着落泪）师尊，您看，弟子练成了。弟子哪儿也不去了，就留在这儿陪您。'],
      ['星旋', '那位师尊，是花妖绛蘅用梦丝幻化出来的。她给人编织最放不下的美梦，再取走对方最珍视的东西作引子——那枚剑穗，就是这么被拿走的。', () => { DREAM.lesson = 'on'; }],
      ['星旋', '花妖不除，这场梦就破不了。'],
      ['叶孤星', '裴道友，你在此处守着她，莫要妄动。我去斩了那花妖。']],
    s2solo: [['', '（花海深处凭空浮着一座云雾缭绕的小仙府。府前竹影摇动，一名素衣女修正一招一式地练剑，身边一位白发女冠含笑看着，不时伸手替她扶正剑锋。）'],
      ['星旋', '别过去！这方寸仙府是她的梦境，你强行闯进去，梦境反噬，伤的是她的神魂。']],
    s2again: [['裴昭', '我就守在这儿。叶道友，那花妖就在内苑尽头。']],
    s3: [
      ['', '（花海退去，仙府如雾气般散开。沈知微伏在花丛里，眉头轻轻蹙着，像是还没挣脱梦境。）', async () => { DREAM.dissolve = performance.now(); }],
      ['叶孤星', '（将青色剑穗递给裴昭）你的剑穗。'],
      ['裴昭', '（双手接过，半跪在沈知微身侧，将剑穗重新系回她佩剑的剑柄上）知微，醒醒。师尊都看见了，你的剑，练成了。', async () => { await walkTo('guC', POS.shen[0] + 58, 360); ACT.shen.hide = true; ACT.guC.hide = true; actor('pair', 'gu', 'kneel_tie_pair'); }],
      ['', '（剑穗轻轻一晃，微光流转，沈知微的睫毛颤了颤，缓缓睁开眼。）', () => { GLINT.t = performance.now(); }],
      ['沈知微', '……阿昭？'],
      ['沈知微', '我知道师尊已经兵解了。我只是……不甘心，想再练最后一次给她看。'],
      ['沈知微', '你一直在外头唤我，我都听见了。'],
      ['裴昭', '（扶她起身，揽入怀中）听见了就好。往后的剑，我陪你一起练。', async () => { pose('pair', 'kneel_tie_pair_to_embrace_pair', 'embrace_pair'); await wait('pair'); }],
      ['', '（外苑那柄断剑忽然发出一声清越剑鸣，两截剑身受主人心意牵引，凌空合拢，化作一道青光飞回裴昭手中。）', () => { R().swordBack = 1; STREAK.t = performance.now(); try { playSnd('sfx_star', .6); } catch (e) {} }],
      ['裴昭', '叶道友，救命之恩，裴某铭记于心。他日但凡用得着在下的地方，只管传讯，裴某的剑随时听候差遣。', () => { ACT.pair.hide = true; Object.assign(ACT.guC, { hide: false, dx: 0 }); ACT.guC.x0 = POS.shen[0] + 70; pose('guC', 'embrace_to_bow', 'bow'); ACT.guC.flip = true; Object.assign(ACT.shen, { hide: false, x0: POS.shen[0] - 20 }); pose('shen', 'wake_to_bow', 'bow'); }],
      ['沈知微', '（郑重行了一礼）多谢几位道友相助。'],
      ['', '（两人相互搀扶着，并肩走出了花海。）', () => { LEAVE.t = performance.now(); }]],
    after: '（花丛里还留着两个人坐过的压痕。）' };
  // 裴昭 / 沈知微的谢礼：《疾风》（云霆的身法，原来宋知远那条给的）+ 灵石 300 + 修为 500
  const REWARD = { items: [['juan4', 1]], gold: 300, exp: 500 };   // 12-23：《疾风》到等级自己会，书没用 → 换卷四

  ITEM_DB[JS] = { name: '青色剑穗', price: 0, sell: 0, desc: '一枚青色剑穗，穗头结着同心结，丝线被梦丝浸得微微发红。是沈知微和裴昭结为道侣那日互换的贴身之物。' };
  if (typeof itemIcon === 'function') itemIcon = (orig => function (id, x, y, r) { if (id !== JS) return orig.apply(this, arguments); const im = pic('shen/item_jiansui');
    ctx.save(); const g = ctx.createRadialGradient(x - r * .3, y - r * .3, 1, x, y, r); g.addColorStop(0, '#3a4c4a'); g.addColorStop(1, '#121b1c'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = '#b8955a'; ctx.stroke();
    if (im) { ctx.beginPath(); ctx.arc(x, y, r - 1, 0, 7); ctx.clip(); ctx.drawImage(im, x - r * .95, y - r * .95, r * 1.9, r * 1.9); } ctx.restore(); })(itemIcon);

  // =====================================================================================
  // 任务记录（支线表：行囊 · 任务页 / 右上任务栏）
  // =====================================================================================
  const st = () => ((F().sq = F().sq || {})[QID] = F().sq[QID] || { s: 0, n: 0 });
  const Q = { id: QID, name: '【万妖塔】同心剑穗', giver: [MAPN('a'), '裴昭'], where: '万妖塔一层 · 彼岸花海外苑 · 断剑旁 · 裴昭', type: 'item', item: JS, n: 1, r522: 1, reward: REWARD,
    desc: '散修裴昭追着道侣沈知微的神魂闯进万妖塔，本命剑在外苑折断。沈知微沉睡在内苑深处，她的青色剑穗系在花妖绛蘅的腕上。' };
  Object.defineProperty(Q, 'goal', { enumerable: true, get() { return itemCount(JS) >= 1 ? '把剑穗带回内苑的梦中仙府，交给裴昭' : R().s2 ? '打赢花树下的绛蘅，取回她腕上的剑穗' : '去内苑深处找沈知微'; } });
  { const G0 = Q.giver, W0 = Q.where, inC = () => { const s = st().s; return s === 1 || s === 2; };   // 12-25：接了以后裴昭在内苑的梦中仙府前（外苑的点已经撤了）
    Object.defineProperty(Q, 'giver', { configurable: true, enumerable: true, get: () => inC() ? [MAPN('c'), '裴昭'] : G0 });
    Object.defineProperty(Q, 'where', { configurable: true, enumerable: true, get: () => inC() ? '万妖塔一层 · 彼岸花海内苑 · 梦中仙府前 · 裴昭' : W0 }); }
  SQ_DEFS.push(Q);
  async function gain(title, items, gold, exp) { const h = S.hero, lv0 = h.lv, show = [];
    for (const [id, n] of items) { if (!ITEM_DB[id]) continue; addItem(id, n); const it = ITEM_DB[id]; show.push({ icon: 'item:' + id, id, name: it.name, count: '×' + n, desc: it.desc || '' }); }
    if (gold) { h.gold = (h.gold || 0) + gold; show.push({ icon: 'gold', name: '灵石', count: '×' + gold }); }
    if (show.length && window.itemGet) await itemGet(show, title);
    if (exp) { const ups = typeof gainExp === 'function' ? gainExp(exp) : 0; toast('修为 +' + exp, 1800); if (ups && typeof levelUpShow === 'function') await levelUpShow(lv0); } }
  async function giveJS(title) { const r = R(); if (r.jsGot) return; r.jsGot = 1; await gain(title, [[JS, 1]], 0, 0); toast('支线 · 同心剑穗：回内苑的梦中仙府找裴昭', 2600); }

  // =====================================================================================
  // 梦中仙府：师尊陪沈知微练剑（R516 的 lessonComposition：空仙府 + 两人练剑 + 脚下云气）
  // =====================================================================================
  const DREAM = { lesson: 'on', dissolve: 0 };
  const GLINT = { t: 0 }, STREAK = { t: 0 }, LEAVE = { t: 0 };
  // R546（12-02）：仙府换 R521 定稿——按人的尺度放大（门洞约 175 像素），云台压低和地面接上，四周的地面已经在内苑底图里一层层过渡成青石白玉；
  //   院前石坪上两人练剑（和叶孤星一般高）；雾单独一层压在人前面。梦散：仙府和雾 1.6 秒淡去，旧的散雾帧放大叠在上面。
  const AB = { x: 1690, y: 1776, w: 1188, h: 693 }, AM = { x: 1344, y: 2339, w: 1995, h: 637 };
  const dreamA = now => { if (!DREAM.dissolve) return 1; return Math.max(0, 1 - (now - DREAM.dissolve) / 1600); };
  // 1223（作者：仙府门口的人和叶孤星、云霆大小不匹配）：练剑这一组图里，人站直只占 172 像素（别的图是 224），原来按 .6 画出来只有叶孤星七成高 → 按 172 算，和叶孤星一样高
  const pairSc = () => (window.HGT && HGT.sc && HGT.sc(172)) || .85;
  function drawAbode(now) { const r = R(); if (r.s3 && !DREAM.dissolve) return; const t = now / 1000, a = dreamA(now);
    const im = pic('abode/r521_abode');
    if (a > 0) { ctx.save(); ctx.globalAlpha *= a * (.94 + .06 * Math.sin(t * 1.3)); if (im) ctx.drawImage(im, AB.x, AB.y, AB.w, AB.h);
      const [fx, fy] = POS.court, fr = frame('shizun', DREAM.lesson === 'focus' ? 'practice_1_to_practice_3' : 'sword_lesson', DREAM.lesson === 'focus' ? Math.min(.4, t % 3) : t);
      if (fr && fr.im) { const SC = pairSc(), w = fr.w * SC, h = fr.h * SC; ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(fx, fy - 3, w * .3, 8, 0, 0, 7); ctx.fill(); ctx.drawImage(fr.im, fx - w / 2, fy - h, w, h);
        const cl = frame('shizun', 'cloud_idle', t); if (cl && cl.im) ctx.drawImage(cl.im, fx - w / 2, fy - h, w, h); }
      ctx.restore(); }
    if (DREAM.dissolve) { const f = frame('abode', 'mist_dissolve', (now - DREAM.dissolve) / 1000); if (f && f.im && !f.done) ctx.drawImage(f.im, AB.x - 60, AB.y - 40, AB.w + 120, AB.h + 80); return; }
    // 一缕淡红的梦丝从仙府垂到沈知微身上
    const [sx, sy] = POS.shen, bx = POS.abode[0], by = POS.abode[1]; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = `rgba(255,120,140,${.22 + .12 * Math.sin(t * 2)})`; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(bx + 160, by - 60); ctx.bezierCurveTo(bx + 260, by + 10, sx - 40, sy - 70, sx - 6, sy - 26); ctx.stroke(); ctx.restore(); }
  function drawAbodeMist(now) { const r = R(); if (r.s3 && !DREAM.dissolve) return; const a = dreamA(now); if (a <= 0) return; const im = pic('abode/r521_mist'); if (!im) return; const t = now / 1000;
    ctx.save(); ctx.globalAlpha *= a * (.85 + .15 * Math.sin(t * .7)); ctx.drawImage(im, AM.x + Math.sin(t * .25) * 10, AM.y, AM.w, AM.h); ctx.restore(); }
  // 剑穗微光 / 断剑化作的青光
  function drawGlow(now) { if (GLINT.t) { const k = (now - GLINT.t) / 1600; if (k < 1) { const [x, y] = [POS.shen[0] + 10, POS.shen[1] - 30], rr = 30 + 50 * k; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y, 1, x, y, rr); g.addColorStop(0, `rgba(170,255,220,${.6 * (1 - k)})`); g.addColorStop(1, 'rgba(120,220,200,0)'); ctx.fillStyle = g; ctx.fillRect(x - rr, y - rr, rr * 2, rr * 2); ctx.restore(); } }
    if (STREAK.t) { const k = (now - STREAK.t) / 1400; if (k < 1.3) { const tx = POS.shen[0] + 40, ty = POS.shen[1] - 110, sx = tx + 900, sy = ty - 700, e = Math.min(1, k), x = sx + (tx - sx) * e, y = sy + (ty - sy) * e;
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const a = k < 1 ? 1 : 1 - (k - 1) / .3; ctx.strokeStyle = `rgba(150,240,230,${.7 * a})`; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x + (sx - tx) * .18, y + (sy - ty) * .18); ctx.lineTo(x, y); ctx.stroke();
        const g = ctx.createRadialGradient(x, y, 1, x, y, 46); g.addColorStop(0, `rgba(220,255,250,${.9 * a})`); g.addColorStop(1, 'rgba(120,220,210,0)'); ctx.fillStyle = g; ctx.fillRect(x - 46, y - 46, 92, 92); ctx.restore(); } } }

  // =====================================================================================
  // 走两步（裴昭过去半跪）
  // =====================================================================================
  function walkTo(id, x, speed) { const A = ACT[id]; if (!A) return Promise.resolve(); const x0 = (A.x0 != null ? A.x0 : 0) + A.dx; return new Promise(res => { const t0 = performance.now(), d = x - (A.x0 || 0) - A.dx, T = Math.abs(d) / speed * 1000, dx0 = A.dx;
      A.flip = d < 0; const iv = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / Math.max(1, T)); A.dx = dx0 + d * k; if (k >= 1) { clearInterval(iv); res(); } }, 16); }); }

  // =====================================================================================
  // 摆进地图
  // =====================================================================================
  // 外苑：断剑 + 裴昭；内苑：仙府 + 沈知微 + 裴昭
  function state() { const s = st().s, r = R(); return { s, r, met: s >= 1, done: s === 3 }; }
  function setupActors(z) { const { s, r } = state();
    if (z === 'a') { preload('gu'); preload('sword'); if (!ACT.guA) actor('guA', 'gu', s >= 1 ? 'stand_alert' : 'idle', { x0: POS.guA[0] }); ACT.guA.flip = true; }
    if (z === 'c') { preload('gu'); preload('shen'); preload('shizun'); preload('abode'); pic('abode/r521_abode'); pic('abode/r521_mist');
      if (!ACT.shen || r.s3) actor('shen', 'shen', 'idle', { x0: POS.shen[0] });
      if (!ACT.guC || r.s3) actor('guC', 'gu', 'stand_alert', { x0: POS.guC[0], flip: true }); } }
  async function talkA() { const { s, r } = state();
    if (s >= 1) { await L(TX.s1again); return true; }
    world.locked = true; try { await L(TX.s1); await new Promise(res => { const A = ACT.guA, t0 = performance.now(); if (!A) return res(); const iv = setInterval(() => { const k = Math.min(1, (performance.now() - t0) / 900); A.a = 1 - k; if (k >= 1) { clearInterval(iv); res(); } }, 16); });   /* r599：说完「我先回内苑」淡出 */ st().s = 1; try { world.actors = world.actors.filter(a => !(a.npc && a.npc.r522 === 'a' && a.npc.name === '裴昭')); } catch (e) {}   /* r599：当场撤掉外苑点击点 */ toast('接取支线：同心剑穗 —— ' + Q.goal, 2600);
      if (cleared() && !r.jsGot && itemCount(JS) < 1) { await L(TX.s1had); await giveJS('花妖腕上'); } } finally { world.locked = false; } return true; }
  async function scene2() { const r = R(); if (r.s2) return; r.s2 = 1; world.locked = true;
    try { ACT.guC && pose('guC', 'stand_alert'); await L(TX.s2); } finally { world.locked = false; } }
  async function talkC() { const { s, r } = state();
    if (s === 3) return true;
    if (s === 0) { await L(TX.s2solo); return true; }
    if (itemCount(JS) < 1) { if (!r.s2 && !cleared()) { await scene2(); return true; } await L(TX.s2again); return true; }
    world.locked = true; try { await L(TX.s3); await sleep(1600);
      st().s = 3; st().n = 1; const h = S.hero; h.bag[JS] = (h.bag[JS] || 0) - 1; if (h.bag[JS] <= 0) delete h.bag[JS]; r.s3 = 1;
      await gain('裴昭与沈知微的谢礼', REWARD.items, REWARD.gold, REWARD.exp); } finally { world.locked = false; } return true; }
  function build(m) { const z = zoneOf(m), def = TMAPS[m]; if (!z || !def || !def.baked) return; def.npcs = (def.npcs || []).filter(n => !n.r522); const objs = def.baked.objs = (def.baked.objs || []).filter(o => o.id !== 'r522_obj');
    const spot = (name, x, y, talk, cond, h = 120) => { const [c, r] = P(x, y); def.npcs.push({ key: 'none', c, r, name, hidden: true, h, wander: false, r522: z, cond, talk: async () => { try { await talk(); } catch (e) { console.warn('R522', e); world.locked = false; } return true; } }); };
    const ob = (k, x, y, w, h, sy) => objs.push({ id: 'r522_obj', uid: 'r522_' + z + '_' + k, img: def.baked.ground, r522: { z, k }, x: x - w / 2, y: y - h, w, h, sy: sy == null ? y : sy, flat: false, flip: false, noBlock: true, noPre: true });
    if (z === 'a') { ob('sword', POS.sword[0], POS.sword[1], 180, 185, POS.sword[1] - 4); ob('guA', POS.guA[0], POS.guA[1], 200, 240);
      spot('裴昭', POS.guA[0], POS.guA[1], talkA, () => st().s < 1 && !R().gone); }   // r599（12-04 通跑）：接下以后外苑不画他了，点击点也撤掉（原来 s<3，点空地还能听见他说话）
    if (z === 'c') { ob('abode', POS.abode[0], POS.abode[1], AB.w, AB.h, 2376); ob('amist', AM.x + AM.w / 2, AM.y + AM.h, AM.w, AM.h, 3290); ob('shen', POS.shen[0], POS.shen[1], 300, 240); ob('guC', POS.guC[0], POS.guC[1], 300, 240);
      spot('沈知微', POS.shen[0], POS.shen[1], talkC, () => st().s < 3, 100); spot('裴昭', POS.guC[0], POS.guC[1], talkC, () => st().s >= 1 && st().s < 3); }
    ob('bub', def.baked.w / 2, def.baked.h, def.baked.w, def.baked.h, 1e7); }   // 气泡、光：最后画，压在所有东西上面
  tileSetMap = (orig => function (m) { const z = zoneOf(m); if (z) { try { build(m); setupActors(z); if (z === 'b') preload('wen'); } catch (e) { console.warn('R522 build', e); } } return orig.apply(this, arguments); })(tileSetMap);

  drawBaked = (orig => function (o, now) { if (!o || o.id !== 'r522_obj') return orig.apply(this, arguments);
    try { const { z, k } = o.r522, ms = performance.now(), { s, r } = state();
      if (k === 'bub') { drawGlow(ms); drawBubbles(ms); return; }
      if (k === 'sword') { if (r.swordBack) return; const f = frame('sword', 'broken_sword'); if (f && f.im) ctx.drawImage(f.im, POS.sword[0] - 90, POS.sword[1] - 185, 180, 185); return; }
      if (k === 'guA') { if (s >= 1) return; drawActor(ACT.guA, POS.guA[0], POS.guA[1], ms); return; }
      if (k === 'abode') { drawAbode(ms); return; }
      if (k === 'amist') { drawAbodeMist(ms); return; }
      if (r.s3 && !LEAVE.t) return;   // 走了以后
      const lv = LEAVE.t ? Math.min(1, (ms - LEAVE.t) / 2600) : 0; if (lv >= 1) return;
      if (k === 'shen') { const A = ACT.shen; if (!A) return; A.a = 1 - lv; drawActor(A, A.x0, POS.shen[1], ms); }
      if (k === 'guC') { if (s < 1 && !LEAVE.t) return; const A = ACT.guC; if (A) { A.a = 1 - lv; drawActor(A, A.x0, POS.guC[1], ms); } const Pp = ACT.pair; if (Pp && !Pp.hide) drawActor(Pp, POS.shen[0] + 40, POS.shen[1] + 2, ms); }
    } catch (e) {} })(drawBaked);

  // ---------- 走近：气泡、自动演出 ----------
  let lastBub = 0, busy = false;
  updateMap = (orig => function (dt) { const res = orig.apply(this, arguments);
    try { const z = curZ(), p = world.player; if (!z || !p || busy) return res; const now = performance.now(), free = !world.locked && !dialog && !choice && !battle;
      const near = (x, y, d) => Math.hypot(p.x - x, p.y - y) < d;
      if (z === 'a' && st().s === 0 && near(POS.guA[0], POS.guA[1], 520) && now - lastBub > 6000) { lastBub = now; bubble(POS.guA[0], POS.guA[1] - 150, '……知微。', 2600); }
      if (z === 'b' && free && WPOS.x && window.R427 && !R427.T7().wen && near(WPOS.x, WPOS.y, 560) && now - lastBub > 7000) { lastBub = now; bubble(WPOS.x, WPOS.y - 112, '……师兄。', 2600, true); }   // 1223：他是坐着的，按真人大小容易走过头——走近了头顶冒梦话
      if (z === 'c' && free && st().s === 1 && !R().s2 && !cleared() && near(POS.shen[0], POS.shen[1], 360)) { busy = true; scene2().finally(() => { busy = false; }); }
      if (z === 'c' && st().s === 0 && !cleared() && near(POS.shen[0], POS.shen[1], 520) && now - lastBub > 7000) { lastBub = now; bubble(POS.abode[0] + 20, POS.abode[1] - 300, '弟子练成了……', 2600, true); }
    } catch (e) {} return res; })(updateMap);

  // 打赢绛蘅：等战后剧情、菜单都收完，再给剑穗（接了支线的才给）
  const calm = () => S.hero && world.map && !battle && !dialog && !choice && !world.locked && !S.menu && S.hud !== false && (typeof sysPanel === 'undefined' || !sysPanel) && S.fade === 0 && (!window.LOADING_SHOWN || LOADING_SHOWN() === 0);
  let giving = false;
  setInterval(async () => { if (giving) return; try { if (st().s !== 1 || !cleared() || R().jsGot || !calm()) return; giving = true; await giveJS('绛蘅腕上'); } catch (e) { console.warn('R522 js', e); } giving = false; }, 900);

  // ---------- 右上任务栏 ----------
  function goal() { const s = st(); if (s.s !== 1) return undefined; const z = curZ(); if (!z) return undefined;
    if (itemCount(JS) >= 1) return z === 'c' ? { side: true, map: world.mapName, msg: '回仙府前，把剑穗交给裴昭' } : { side: true, map: world.mapName, msg: '剑穗带回内苑的梦中仙府' };
    if (!R().s2) return { side: true, map: world.mapName, msg: z === 'c' ? '沈知微睡在内苑的仙府前' : '去内苑深处找沈知微' };
    return { side: true, map: world.mapName, msg: '绛蘅在内苑尽头的花树下，剑穗系在她腕上' }; }
  (function install() { const Q2 = window.R140Q; if (!Q2 || !Q2.GO) return setTimeout(install, 500); if (!Object.getOwnPropertyDescriptor(Q2.GO, QID)) Object.defineProperty(Q2.GO, QID, { configurable: true, enumerable: true, get() { try { return goal(); } catch (e) { return undefined; } } }); })();

  // =====================================================================================
  // 温行舟（中苑，r427）：换成 R516 的关键姿势
  // =====================================================================================
  const WEN = { silk: 0 }, WPOS = { x: 0, y: 0 }; actor('wen', 'wen', 'idle', { sc: SC });
  let WALK = 0;
  CUES.push(['（花林深处豁然开出一片空地', () => { preload('wen'); if (WPOS.x) bubble(WPOS.x, WPOS.y - 112, '……师兄。', 2400, true); }]);
  // 入梦：整屏换成 R516 的两张梦境图（雪中山门 · 少年跪碑 / 心魔提剑走来）
  const DR = { on: 0, im: 'dream_1', t: 0 };
  const DO = { draw() { if (!DR.on || (typeof battle !== 'undefined' && battle)) return; const im = pic('wen/' + DR.im); if (!im) return; const k = Math.min(1, (performance.now() - DR.t) / 500); ctx.save(); ctx.globalAlpha = k; ctx.drawImage(im, 0, 0, W, H); ctx.restore(); } };
  const dreamOn = n => { DR.on = 1; if (DR.im !== n) DR.t = performance.now(); DR.im = n; if (S.overlay.indexOf(DO) < 0) S.overlay.push(DO); };
  const dreamOff = () => { DR.on = 0; const i = S.overlay.indexOf(DO); if (i >= 0) S.overlay.splice(i, 1); };
  // 1223（递剑、作揖都要冲着叶孤星）：图里醒来 → 递剑 → 空手站是朝右画的，转侧身 → 抱拳 → 深揖 → 直起身是朝左画的。叶孤星在哪边就朝哪边：朝向在入梦黑屏那一下定好，中途不变；
  //   FT = 每一帧脚底中心离画布中线几个像素（图高 240 时），翻不翻都把脚底对在同一个点上，不漂
  const FT = {"stand_sword": [-8.2], "stand_free": [2.5], "stand_sword_to_bow": [-1.8, -1.8, -2.0, -4.8, -3.5], "bow": [1.0], "bow_to_walk_away": [-2.5, -6.2, -3.5, 0.2, -1.5], "wake_to_stand_sword": [0, 0, 0, -4.2, -4.2]};
  const LEFTY = (p, i) => p === 'stand_sword_to_bow' || p === 'bow' || (p === 'bow_to_walk_away' && i < 3);
  const faceIt = () => { const p = world.player; WEN.L = !!p && !!WPOS.x && p.x < WPOS.x - 12; };   // L：叶孤星在他左边
  function aim(A, ms) { const M = MT.wen.n[A.pose], i = M ? Math.min(M.n - 1, Math.floor((ms - A.t0) / 1000 * M.fps)) : 0, leave = A.pose === 'walk' || A.pose === 'walk_away' || (A.pose === 'bow_to_walk_away' && i >= 3);
    A.flip = leave ? false : LEFTY(A.pose, i) ? !WEN.L : !!WEN.L; const f = FT[A.pose]; A.dx -= ((f && f[Math.min(i, f.length - 1)]) || 0) * A.sc * (A.flip ? -1 : 1); }
  CUES.push(['（眼前骤然一暗', () => { faceIt(); DR.t = performance.now(); dreamOn('dream_1'); }]);
  CUES.push(['（风雪里缓步走来', () => dreamOn('dream_2')]);
  CUES.push(['（梦境如琉璃般碎裂', () => { dreamOff(); WEN.silk = performance.now(); setTimeout(() => { if (ACT.wen.pose === 'idle') pose('wen', 'bound_to_wake', 'wake'); }, 700); }]);   // 先断丝（0.75 秒），丝弹开了人再醒
  CUES.push(['醒醒，小子！心魔借了他的执念', dreamOff]);
  CUES.push(['这柄「照雪」', () => pose('wen', 'wake_to_stand_sword', 'stand_sword')]);
  CUES.push(['这花海的主人是株彼岸花精', () => pose('wen', 'stand_free')]);   // 1223：剑已经送出去了，后面都不带剑
  CUES.push(['（他朝众人深深一揖', () => pose('wen', 'stand_sword_to_bow', 'bow')]);
  setInterval(() => { try { if (DR.on && !dialog && !choice) { /* 对话间隙（切进战斗前）保持；战斗里不画 */ } if (DR.on && window.R427 && R427.T7().wen >= 1) dreamOff(); } catch (e) {} }, 500);
  drawBaked = (orig => function (o, now) { if (!o || o.id !== 'r427_obj' || !o.r427 || o.r427.name !== 'wen' || !window.R427) return orig.apply(this, arguments);
    try { const T = R427.T7(), x = o.x + 80, y = o.y + 240 - 8, ms = performance.now(), A = ACT.wen;
      if (T.wen === 2) { const k = T.wenFade ? (ms - T.wenFade) / 1000 : 99; if (k > 5) return;
        if (WALK !== T.wenFade) { WALK = T.wenFade; pose('wen', 'bow_to_walk_away', 'walk_away', () => { A.pose = 'walk'; A.t0 = performance.now() - 130; }); }   /* 走路从第 2 帧接第一步 */
        const wk = Math.max(0, k - .45); A.dx = wk * 140; A.dy = -wk * 34; A.a = Math.max(0, 1 - Math.max(0, k - 2.2) / 1);   /* 1223：行完礼朝右转身走远；略往上走，从叶孤星他们身后过；步子和脚下的路对得上 */ A.sc = manSc(); }
      else { A.dx = 0; A.dy = 0; A.a = 1; A.sc = manSc();   /* 1223：年轻版坐着站着是同一个比例画的，一把尺，和叶孤星一样大，起身时不再忽大忽小 */ if (!T.wen && A.pose !== 'idle') pose('wen', 'idle'); }
      { const f0 = frame(A.who, A.pose, (ms - A.t0) / 1000); if (f0 && f0.done && A.q.length) tickActor(A, ms); aim(A, ms); }   // 先换好这一刻的姿势再定朝向，不会闪一帧反的
      drawActor(A, x, y, ms);
      // 梦丝：缠着（轻轻飘）/ 醒来那一下崩断
      if (!T.wen) { const f = frame('wen', 'dream_silk_idle', ms / 1000); if (f && f.im) { const w = f.w * A.sc, h = f.h * A.sc; ctx.drawImage(f.im, x - w / 2, y - h, w, h); } }
      else if (WEN.silk && ms - WEN.silk < 1200) { const f = frame('wen', 'silk_break', (ms - WEN.silk) / 1000); if (f && f.im && !f.done) { const w = f.w * A.sc, h = f.h * A.sc; ctx.drawImage(f.im, x - w / 2, y - h, w, h); } }
      WPOS.x = x; WPOS.y = y;
    } catch (e) { return orig.apply(this, arguments); } })(drawBaked);

  // ---------- 测试面板 ----------
  const TPP = { a: [POS.guA[0] - 160, POS.guA[1] + 10], c: [POS.guC[0] + 150, POS.guC[1]] };
  function tp(z) { try { dialog = null; choice = null; } catch (e) {} S.started = true; S.fade = 0; world.locked = false; if (world.map) S.scene = drawMap;
    const [x, y] = TPP[z]; if (typeof goMap === 'function') goMap(MAPN(z), ...P(x, y), 'right'); else tileSetMap(MAPN(z), ...P(x, y), 'right'); }
  function reset() { const f = F(); if (f.sq) delete f.sq[QID]; f.r522 = {}; try { delete S.hero.bag[JS]; } catch (e) {} for (const k in ACT) if (k !== 'wen') delete ACT[k]; DREAM.dissolve = 0; DREAM.lesson = 'on'; LEAVE.t = 0; STREAK.t = 0; GLINT.t = 0;
    if (curZ() && world.player) { const p = world.player; tileSetMap(world.mapName, ...P(p.x, p.y), 'down'); } toast('同心剑穗已重置', 1800); }
  try { const add = () => { const pan = document.getElementById('dbgPanel'); if (!pan || pan.querySelector('[data-r522]')) return;
      const h = document.createElement('h4'); h.textContent = '11-30 新加 · 万妖塔一层「同心剑穗」'; h.setAttribute('data-r522', '1');
      const row = document.createElement('div'); row.className = 'row';
      const mk = (t, fn) => { const b = document.createElement('button'); b.textContent = t; b.onclick = () => { pan.hidden = true; try { fn(); } catch (e) { console.warn('R522 test', e); } }; row.appendChild(b); };
      mk('剑穗：传到外苑（裴昭）', () => tp('a')); mk('剑穗：传到内苑（仙府）', () => tp('c'));
      mk('剑穗：直接算打赢绛蘅', () => { F().tw_clear_1 = 1; toast('已算作打赢绛蘅', 1500); }); mk('剑穗：重置', reset);
      pan.appendChild(h); pan.appendChild(row); };
    const watch = p => { add(); new MutationObserver(() => { if (!p.querySelector('[data-r522]')) add(); }).observe(p, { childList: true }); };
    if (document.getElementById('dbgPanel')) watch(document.getElementById('dbgPanel')); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}

  window.R522 = { POS, ACT, TX, Q, st, R, tp, reset, talkA, talkC, scene2, pose, bubble, frame, DREAM, CUES };
})();
