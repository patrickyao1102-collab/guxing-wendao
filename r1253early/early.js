// ================= R1253 · 前期剧情改利索（试玩版，作者 12-23 上午说「前期剧情繁琐，夯不啷当跑这里、跑那里」）=================
// 只做三处，台词全部从原来的句子里留 / 删，一句没新写；没删的句子一字不改，配音照旧对得上（配音按「说话人 + 原句」找）：
//   ① 居室修剑典：15 句 → 7 句。
//   ② 测灵碑：开打前 18 句 → 9 句；广场上多了几位弟子，路过随口招呼一声（头顶小泡 + 声音，不弹框、不拦人）；
//      做满两个支线后进广场不再当场弹框，自己走到碑前才问「三日已到」。
//   ③ 打赢赵师弟以后原来一口气约 49 句 → 拆成三小段，中间自己走：
//      碑前两句 → 自己走下石阶（两旁弟子议论）→ 云霆追上来邀约 → 自己回小院进居室 → 当夜父亲窗前 → 最后一夜听见敲门，自己去开门 → 父亲夜访送东西。
// 开关：window.EARLY1253.on = false，或网址带 ?r1253off → 三处全部照原样走（包装一律直接交还原函数）。
// 存档：走路那两小段会记 S.flags.e1253（1 = 等云霆，2 = 回居室，3 = 居室那一夜），读档接着走；开关关掉时遇到这种存档，从原来那一段的开头接着演。
(() => {
  'use strict';
  if (window.EARLY1253 || typeof part5 !== 'function' || typeof part6 !== 'function' || typeof ch2Start !== 'function' || typeof RES_CH2_HOME !== 'function') return;
  const E = window.EARLY1253 = { on: !new URLSearchParams(location.search).has('r1253off'), log: [] };
  const F = () => (S.flags = S.flags || {});
  const stage = () => +F().e1253 || 0;
  const DIR = 'r1253early/vo/';
  const Q1 = '离开演武广场，回青竹小院（下石阶往西）', Q2 = '回青竹小院的居室歇息（广场西口 · 竹林归径）', Q2B = '回青竹小院的居室歇息（顺着石路往前就到）', Q3 = '去开门（居室门口）';
  let running = false;      // 居室那一夜正在演
  let shortFade = false;    // 打完之后那次切黑收短

  // ---------- 一、删哪些句子（只在那一场里删；键 = 原文，或「说话人|原文」）----------
  const inRoom = () => world.mapName === 'tj_room' && !!F().res_ch1 && !F().res_fixed;
  const inDuel = () => world.mapName === 'tj_front' && !!F().ch1_after && !stage() && !battle;
  const inNight = () => running;
  const CUT = [
    [inRoom, [
      '青竹小院在天剑峰山腰，极为清静。叶孤星推开居室的门，月光从窗棂斜斜地洒进来。',
      '清静。没人来笑话我。',
      '叶孤星拿出怀中那本九曜剑典残卷，轻轻放在桌案上。',
      '你真的能修复这本剑典？',
      '喂，小爷我可是连你们藏经阁的禁制都帮你破了，你居然还怀疑我？把玉佩放在残本上！',
      '玉佩中涌出一阵温和的黑色灵光，缓缓覆盖到残卷之上。破损的书页，一页一页愈合如初。',
      '难怪……这么多年，我连一点寸进都没有。',
      '你的命格和九曜剑典完美契合，修炼速度当然远超常人。九曜剑典第一重——凝练贪狼、破军两大剑意。先练稳的：破军剑意！',
    ]],
    [inDuel, [
      '天剑宗有规矩：弟子年满十八，必须下山历练，磨砺心性。下山之前，宗门要在测灵碑前检测每个人的修为，以定历练的去处。',
      '清晨的演武广场格外热闹。西侧碑台上竖着一块三丈高的测灵碑，碑身刻满灵纹。',
      '这次下山，宗门就数云师兄和林师姐最受期待了。云师兄才十七岁半，已经练气九重；林师姐更厉害，上个月就踏入凝丹境了。',
      '嘿，叶孤星今年也满十八了，也得来检测。堂堂宗主之子，天赋却……真是让人唏嘘。',
      '诸位师兄弟大清早的就这么关心我，我还真是受宠若惊啊。',
      '（周围的弟子哄笑起来。）',
      '（场中瞬间安静下来，所有目光都落在叶孤星身上，带着浓浓的戏谑。高台之上，叶擎苍的手悄悄握紧了扶手。）',
      '（全场哗然。高台上，宗主叶擎苍霍然起身，死死盯着自己的儿子。）',
      '什么？！三天前他还是练气六重！',
      '赵师弟|……',
      '（赵师弟脸色惨白，半天说不出一句话。叶孤星没再理他，目光穿过人群，望向高台。）',
    ]],
    [inNight, [
      '练气九重……三天。',
      '此后三日，叶孤星闭门休整，把一身星力慢慢稳住。',
      '还有那套剑招和那柄剑，爹从未见过，莫不是得了什么机缘？',
      '叶擎苍嘴角抽搐了两下。原本以为是何等德高望重的前辈……',
      '嗯，不错不错，你比你这儿子懂事多了。',
      '叶擎苍从袖中取出几个精致的木盒，轻轻放在桌上。',
      '九曜……锁灵阵？',
      '还有这袋灵石，下山前去集市添些丹药，别亏着自己。',
      '（九曜锁灵阵？你爹……果然什么都知道。）',
      '你能不能不要摆出一副神棍的模样？你知道丢人二字怎么写吗？',
      '你懂什么，这叫高手风范！',
    ]],
  ].map(([w, L]) => [w, new Set(L)]);
  E.CUT = CUT;
  const BUZZ = '这次下山，宗门就数云师兄和林师姐最受期待了。云师兄才十七岁半，已经练气九重；林师姐更厉害，上个月就踏入凝丹境了。', BUZZ1 = '这次下山，宗门就数云师兄和林师姐最受期待了。';
  const REACT = '什么？！三天前他还是练气六重！', NOD = '（高台之上，叶擎苍看着这个让他担忧了十八年的儿子，严肃的脸上浮现出一丝笑容，轻轻点了点头。）';
  const LASTNIGHT = '下山前的最后一夜，他刚准备歇下，门外便传来了轻轻的敲门声。', ITSME = '孤星，是我。';
  say = (o => async function (who, text) {
    if (!E.on) return o.apply(this, arguments);
    let cut = false; const b = String(who || '').split('·')[0];
    try { for (const [w, set] of CUT) if ((set.has(text) || set.has(b + '|' + text)) && w()) { cut = true; break; } } catch (e) {}
    if (cut) {
      E.log.push(text);
      if (text === BUZZ) { const w = auT - performance.now(); if (w > 0 && w < 6000) await sleep(w); return; }   // 开场字条那会儿人群已经在说了（见下面 caption），等它说完
      if (text === REACT) { const a = someone(world.actors.filter(a => a.label === '弟子'), STAND.react); if (a) { talk(a, text, 'r780/vo/C042/C042_001.mp3', 2600); await sleep(1500); } return; }   // 这一句没删，改成人群里头顶冒一句，不用点
      await sleep(/^玉佩中涌出|^叶孤星拿出怀中/.test(text) ? 420 : 60); return;
    }
    if (running && text === LASTNIGHT) await bigTitle('第二章', '下山历练', 2600);   // 章名原来压在云霆邀约前面，挪到新一章真正开始的这一夜
    if (inDuel() && text === NOD) shortFade = true;
    const r = await o.apply(this, arguments);
    if (running && text === ITSME) await openDoor();
    return r;
  })(say);

  caption = (o => async function (text) { if (E.on && text === '三日后 · 天剑宗演武广场' && inDuel()) setTimeout(() => { try { const a = someone(world.actors.filter(a => a.label === '弟子'), STAND.buzz); if (a && !dialog) talk(a, BUZZ1, 'chat_xiashan', 4300); } catch (e) {} }, 700); return o.apply(this, arguments); })(caption);

  // ---------- 二、头顶小泡 + 一句声音（路过随口一句，不弹框、不拦人、点屏幕也不会把它点没）----------
  const L = []; let au = null, auT = 0;
  const mute = () => { try { return document.hidden || typeof AUD === 'undefined' || AUD.muted || !AUD.mode || localStorage.getItem('r227_vo_off') === '1'; } catch (e) { return true; } };
  function hush() { if (au) { const a = au; au = null; try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {} } }
  function talk(a, text, vo, ms) {
    ms = ms || Math.max(1500, 700 + text.length * 150);
    for (const b of L) if (b.a === a && !b.out) b.out = performance.now();
    L.push({ a, text, t0: performance.now(), ms, map: world.mapName }); auT = performance.now() + ms; E.log.push('泡：' + text);
    if (vo && !mute()) try { hush(); const s = au = new Audio(/\//.test(vo) ? vo : DIR + vo + '.mp3'); s.volume = .85; s.onended = () => { if (au === s) au = null; }; s.play().catch(() => { if (au === s) au = null; }); } catch (e) {}
  }
  const wrapT = (g, s, w) => { const out = []; let l = ''; for (const c of s) { if (g.measureText(l + c).width > w && l && !/[，。！？、；：…—」]/.test(c)) { out.push(l); l = c; } else l += c; } if (l) out.push(l); return out; };
  function drawB() {
    if (!L.length) return; const now = performance.now(), cam = world.cam || { x: 0, y: 0 };
    ctx.save(); const z = typeof VZ === 'function' ? VZ() : 1; if (z !== 1) ctx.scale(z, z); ctx.translate(-Math.round(cam.x), -Math.round(cam.y));
    for (const b of L) { if (b.map !== world.mapName || b.a.hidden) continue;
      const k = Math.min(1, (now - b.t0) / 180) * (b.out ? Math.max(0, 1 - (now - b.out) / 220) : 1); if (k <= 0) continue;
      ctx.font = `600 22px ${FONT}`; const ls = wrapT(ctx, b.text, 250), lw = Math.max(...ls.map(s => ctx.measureText(s).width)), pw = Math.max(64, lw + 30), ph = ls.length * 28 + 18;
      const x = b.a.x, y = b.a.y - 124 - (1 - k) * 8, bx = Math.round(x - pw / 2), by = Math.round(y - ph);
      ctx.globalAlpha = k; ctx.fillStyle = 'rgba(40,24,8,.28)'; ctx.beginPath(); ctx.roundRect(bx + 2, by + 3, pw, ph, 12); ctx.fill();
      ctx.fillStyle = '#fbf3df'; ctx.strokeStyle = '#8a6a3c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.roundRect(bx, by, pw, ph, 12); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(x - 8, by + ph - 1); ctx.lineTo(x, by + ph + 10); ctx.lineTo(x + 8, by + ph - 1); ctx.closePath(); ctx.fill(); ctx.beginPath(); ctx.moveTo(x - 8, by + ph); ctx.lineTo(x, by + ph + 10); ctx.lineTo(x + 8, by + ph); ctx.stroke();
      ctx.fillStyle = '#3b2812'; ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ls.forEach((s, i) => ctx.fillText(s, Math.round(x - ctx.measureText(s).width / 2), by + 10 + i * 28)); }
    ctx.restore();
    for (let i = L.length - 1; i >= 0; i--) { const b = L[i]; if (!b.out && now - b.t0 > b.ms) b.out = now; if (b.map !== world.mapName || (b.out && now - b.out > 240)) L.splice(i, 1); }
  }
  tileDraw = (o => function () { const r = o.apply(this, arguments); try { drawB(); } catch (e) {} return r; })(tileDraw);
  const someone = (list, [x, y]) => list.map(a => [Math.hypot(a.x - x, a.y - y), a]).sort((p, q) => p[0] - q[0]).map(p => p[1])[0];

  // ---------- 三、站位（演武广场世界坐标）----------
  const STAND = {
    react: [700, 1390], buzz: [1160, 1290],
    // 三日自由期：路上打招呼的师弟师妹（人用演武广场那批已审站姿；声音剪自已有录音的头一声）
    free: [
      { k: 'c_d6', at: [690, 1748], t: '叶师兄！', v: 'hi_limu' },
      { k: 'c_a6', at: [985, 1752], t: '师兄好！', v: 'hi_qf' },
      { k: 'c_d4', at: [1066, 1808], t: '见过叶师兄。', v: 'hi_wen' },
      { k: 'c_d1', at: [1990, 1822], t: '叶师兄！', v: 'hi_xu' },
      { k: 'c_d3', at: [2640, 1806], t: '见过叶师兄。', v: 'hi_ji' },
    ],
    // 打赢之后：碑台上照旧站着人，石阶下两边让出路来
    after: [['c_a1', 620, 1360, 1], ['c_a2', 700, 1392, 1], ['c_d1', 1190, 1450, -1], ['c_a4', 1220, 1350, -1], ['c_b6', 580, 1290, 1], ['c_a3', 1160, 1290, -1], ['c_b5', 1130, 1790, -1],
      ['c_d6', 676, 1750, 1], ['c_a6', 640, 1716, 1], ['c_d4', 985, 1748, -1], ['c_d3', 1046, 1744, -1]],
  };
  const AWE = [['c_d4', '少宗主刚才那一下……好帅。', 'r780/vo/C011/C011_001.mp3', 3300], ['c_d3', '嘘——他看过来了！', 'r780/vo/C011/C011_002.mp3', 1700]];
  const SORRY = ['c_d6', '以前我也跟着笑过你……现在想想，脸疼。', 'chat_lianteng', 3900];
  // 外门弟子院路上本来就站着的人，也随口招呼一声
  const ROAD = { tj_life_court: { '赶路的外门师姐': ['见过叶师兄。', 'hi_ji'], '抱书的外门弟子': ['叶师兄！', 'hi_limu'], '等人的外门师弟': ['叶师兄！', 'hi_xu'], '捧碗的师妹': ['见过叶师兄。', 'hi_wen'] } };
  const okAt = (x, y) => { const T = world.map.T; for (let d = 0; d < 160; d += 12) for (let i = 0; i < 12; i++) { const a = i / 12 * 6.283, X = x + Math.cos(a) * d, Y = y + Math.sin(a) * d; if (canStand(T, X, Y)) return [X, Y]; } return [x, y]; };
  function put(k, x, y, dir) { const [X, Y] = okAt(x, y), a = addActor(k, X, Y, '弟子', '#8a9aaa'); a.h = 112; a.dir = dir || 1; a.e1253 = 1; return a; }
  const freeDays = () => !!(F().ch1_free && !F().ch1_after && !F().ch2_roam);
  const NAV = () => window.QUEST_NAV || {};
  const halt = () => { const p = world.player; world.path = null; world.walkTarget = null; world.pending = null; if (p) p.moving = false; try { NAV().on = false; NAV().arrive = null; } catch (e) {} };

  // ---------- 四、测灵碑：走到碑前才问（只管「两个支线做满以后」）----------
  const TOP = [865, 1490];   // 碑前石阶口
  let quiet = false, armed = true;
  if (typeof window.ZX2_ON === 'function') window.ZX2_ON = (o => () => quiet || o())(window.ZX2_ON);   // early_pace.js 进图那一刻要弹的「三日已到」先按住
  tileSetMap = (o => function (name) {
    quiet = E.on && name === 'tj_front' && freeDays() && !!F().zx2_done; let r; try { r = o.apply(this, arguments); } finally { quiet = false; }
    try { if (E.on && name === 'tj_front' && freeDays()) { armed = true;
      for (const p of STAND.free) { const a = put(p.k, ...p.at, 1); a.hi = p; } } } catch (e) { console.warn('R1253', e); }
    return r; })(tileSetMap);
  const toStele = () => E.on && freeDays() && F().zx2_done && world.mapName === 'tj_front';
  { const R = window.QUEST_ROUTE; if (R && Array.isArray(R.RULES)) {
    R.RULES.unshift([/前往演武广场测灵碑/, () => (E.on ? { map: 'tj_front', pt: TOP, destLabel: '演武广场' } : { map: 'tj_front', destLabel: '演武广场' })]);
    R.RULES.unshift([/^离开演武广场/, () => ({ map: 'tj_front', pt: [700, 1790], destLabel: '演武广场西口' })]);
    R.RULES.unshift([/^回青竹小院的居室/, () => ({ map: 'tj_room', destLabel: '居室' })]);
    R.RULES.unshift([/^去开门/, () => ({ map: 'tj_room', pt: [560, 700] })]); }
    // 人已经在广场上点任务栏：带着走到碑前，不当场弹框
    const N = window.QUEST_NAV; if (N && N.start) N.start = (o => function () {
      if (toStele() && free() && Math.hypot(world.player.x - TOP[0], world.player.y - TOP[1]) > 155) { const f = F(), z = f.zx2_done; armed = true; f.zx2_done = 0; try { return o.apply(this, arguments); } finally { f.zx2_done = z; } }   // 只在这一下让 zx2.js 的「在广场上就当场弹」让开，照平常自动带路走
      return o.apply(this, arguments); })(N.start); }

  // ---------- 五、打完赵师弟：三小段 ----------
  fadeOut = (o => async function (ms) { if (shortFade) { shortFade = false; if (E.on && ms === 900 && world.mapName === 'tj_front') return o(260); } return o.apply(this, arguments); })(fadeOut);
  const p60 = part6, c20 = ch2Start, home0 = window.RES_CH2_HOME;
  part6 = async function () { if (!E.on) return p60.apply(this, arguments); if (world.mapName === 'r634_study' || stage() >= 3) return home(); return leaveStele(); };
  ch2Start = async function () { if (!E.on) return c20.apply(this, arguments); if (running) return; return leaveStele(); };
  window.RES_CH2_HOME = async function () { if (!E.on || running) return home0.apply(this, arguments); return home(true); };

  let trail = [], from = null, yt = null, awe = false, heroRef = null;
  // 第一小段收尾：人站在碑前石阶口，放开自己走
  async function leaveStele() {
    const h = S.hero, f = F();
    if (h.lv < 9) { h.realm = '练气九重'; h.maxhp = Math.max(h.maxhp, 310); h.maxmp = Math.max(h.maxmp, 105); h.atk = Math.max(h.atk, 35); h.hp = h.maxhp; h.mp = h.maxmp; }
    for (const k of ['pojun', 'tanlang']) if (!h.skills.includes(k)) h.skills.push(k); h.sword = true; f.ch2_roam = 0;
    S.fade = 1; S.hud = false; world.locked = true; world.hold = false; world.camFocus = null;
    if (world.mapName !== 'tj_front') tileSetMap('tj_front', TOP[0] / 64 - .5, TOP[1] / 64 - .8, 'down');
    S.scene = drawMap; setStage1(true);
    S.hud = true; S.quest = Q1; await fadeIn(420); world.locked = false;
  }
  function setStage1(move) {
    F().e1253 = 1; const p = world.player;
    world.actors = world.actors.filter(a => a.npc || a === p || a.follower || !['弟子', '赵师弟', '云霆', '林雪'].includes(a.label));
    if (move) { const [x, y] = okAt(...TOP); p.x = x; p.y = y; p.face = 'down'; p.moving = false; world.cam = null; }
    for (const [k, x, y, d] of STAND.after) put(k, x, y, d);
    const z = addActor('w_zhao', ...okAt(1010, 1440), '赵师弟', '#c0392b'); z.dir = -1;
    yt = addActor('w_yunting', ...okAt(770, 1440), '云霆', '#b8c4ff'); yt.face = 'right'; const lx = addActor('w_linxue', ...okAt(930, 1410), '林雪', '#bff0ff'); lx.face = 'left';
    trail = [[yt.x, yt.y], [p.x, p.y]]; from = [p.x, p.y]; awe = false;
  }
  const by = k => world.actors.find(a => a.e1253 && a.key === k);
  // 第二小段：云霆追上来，拦在面前
  async function invite() {
    const p = world.player; world.locked = true; halt(); S.quest = ''; S.hud = false;
    if (!yt || !world.actors.includes(yt)) { yt = addActor('w_yunting', ...okAt(p.x + 150, p.y), '云霆', '#b8c4ff'); yt.alpha = 0; trail = [[yt.x, yt.y]]; await tween(250, t => yt.alpha = t); }
    const T = world.map.T, side = [[-108, 4], [108, 4], [-92, 34], [92, 34], [0, 70]].find(([x, y]) => canStand(T, p.x + x, p.y + y)) || [-108, 4];
    for (const [x, y] of trail.slice(1).filter(([x, y]) => Math.hypot(x - p.x, y - p.y) > 70)) await moveActor(yt, x, y, 260);   // 顺着叶孤星走过的路快步追上
    await moveActor(yt, p.x + side[0], p.y + side[1], 240);
    yt.face = side[0] < 0 ? 'right' : side[0] > 0 ? 'left' : 'up'; yt.dir = side[0] < 0 ? 1 : -1; p.face = side[0] < 0 ? 'left' : side[0] > 0 ? 'right' : 'down'; p.dir = side[0] < 0 ? -1 : 1;
    { const t0 = performance.now(); await sleep(160); while (awe === true && performance.now() - t0 < 2600) await sleep(50); }   // 两旁弟子那两句还没说完就等一等，别把声音掐断
    await say('云霆·思', '叶孤星，你以前是在隐藏实力吗？');
    await say('叶孤星·大笑', '你也太高看我了，我哪有隐藏实力啊，明明是实力它以前自己不愿意出来啊。');
    await say('云霆', '三天后下山历练，跟我一组。');
    await say('叶孤星·苦笑', '不怕我这个天煞孤星把霉运传给你？');
    await say('云霆·笑', '我命硬。');
    await say('叶孤星·笑', '……行。那以后你就是我的护身符了，冰块脸。');
    await say('云霆·苦笑', '……别乱起外号。');
    const a = yt; yt = null; (async () => { moveActor(a, p.x + 300, a.y + (a.x > p.x ? 0 : 26), 210); await sleep(700); await tween(600, t => a.alpha = 1 - t); a.hidden = true; world.actors = world.actors.filter(q => q !== a); })();
    await sleep(500);
    await say('星旋', '啧啧啧，没想到你小子魅力还挺大啊。依我看，人家八成是看中你这个天煞孤星，能替他挡灾。');
    await say('叶孤星·大笑', '你少胡说八道，人家看中的分明是我的实力！');
    F().e1253 = 2; S.quest = Q2; S.hud = true; world.locked = false;
    const c = by(SORRY[0]); if (c) { talk(c, SORRY[1], SORRY[2], SORRY[3]); if (au) au.keep = 1; }   // 这一句让它说完，切到小院也不掐断
  }
  // 广场西口 → 小院门口，省掉中间空走的竹林路
  async function toCourt() {
    const B = TMAPS.qingzhu_bamboo, at = ((B.exits || []).concat(B.doors || []).find(e => e.to === 'qingzhu_court') || {}).at || TMAPS.qingzhu_court.start;
    const nav = !!NAV().on; world.locked = true; halt(); await fadeOut(300);
    tileSetMap('qingzhu_court', at[0], at[1], 'up'); S.scene = drawMap;
    try {   // 院门到居室全程要走九秒多，直接从还剩四五秒的地方接着走
      const p = world.player, T = world.map.T, q = findPath(T, ...cellOf(p.x, p.y), ...cellOf(1088, 588)), pts = q && [[p.x, p.y], ...smoothPath(T, p.x, p.y, q)]; let left = 900;
      for (let i = pts ? pts.length - 1 : 0; i > 0; i--) { const [ax, ay] = pts[i], [bx, by] = pts[i - 1], d = Math.hypot(ax - bx, ay - by); if (d < left) { left -= d; continue; } const [x, y] = okAt(ax + (bx - ax) * left / d, ay + (by - ay) * left / d); p.x = x; p.y = y; world.cam = null; break; }
    } catch (e) {}
    S.quest = Q2B; await fadeIn(300); world.locked = false;
    if (nav) try { NAV().start(); } catch (e) {}
  }
  // 第三小段：当夜父亲窗前 → 最后一夜敲门 → 自己去开门 → 夜访
  async function home(noStudy) {
    if (running) return; running = true;
    try {
      hush(); world.locked = true; halt(); F().e1253 = 3; S.quest = ''; S.hud = false;
      if (!noStudy) { await fadeOut(500); await p60.call(window); }   // 原来的「当夜，宗主居所」整场；它末尾会叫 ch2Start，上面已经让开
      await home0.call(window);                                       // 原来的居室夜访整场（接着自己就进「今夜：去后山取仙衣」）
      delete F().e1253;
    } finally { running = false; }
  }
  async function openDoor() {
    const p = world.player, D = [560, 700]; S.quest = Q3; S.hud = true; world.hold = false; world.locked = false;
    const t0 = performance.now(); await sleep(60);
    while (Math.hypot(p.x - D[0], (p.y - D[1]) * 1.2) > 96 && p.y < 742) { if (world.player !== p) return; if (performance.now() - t0 > 60000 && !world.path && !p.moving) break; await sleep(50); }
    world.locked = true; halt(); S.quest = ''; S.hud = false; try { playSnd('ui_open', .5); } catch (e) {}
    await moveActor(p, ...okAt(672, 640), 170); p.face = 'down';   // 开了门，往里让两步
  }

  // ---------- 六、每 0.12 秒看一眼：该不该招呼、该不该接下一小段 ----------
  const free = () => !battle && world.map && world.map.tile && world.player && S.scene === drawMap && !world.locked && !world.hold && !dialog && !choice && !sysPanel && !S.menu && !(S.fade > .1) && !(window.MAP_LOADING && MAP_LOADING());
  let acc = 0, busy = false; const said = new Map();
  const near = (a, r) => Math.hypot(a.x - world.player.x, (a.y - world.player.y) * 1.25) < r;
  const go = f => { busy = true; (async () => { try { await f(); } catch (e) { console.error('R1253', e); (window.__gameErrs = window.__gameErrs || []).push('R1253：' + (e && e.message || e)); S.fade = 0; world.locked = false; S.hud = true; } finally { busy = false; } })(); };
  function hello(a, t, v) { const k = world.mapName + '/' + (a.npc ? a.npc.name : a.key), now = performance.now(); if (now - (said.get(k) ?? -1e9) < 90000 || now < auT) return; said.set(k, now); if (a.key[0] === 'c') a.dir = world.player.x > a.x ? 1 : -1; talk(a, t, v, 1700); }
  function look() {
    if (S.hero !== heroRef) { heroRef = S.hero; yt = null; trail = []; said.clear(); armed = true; }   // 读档 / 换档：上一份进度里的临时人物不带过来
    if (au && (dialog || (S.fade > .6 && !au.keep) || mute())) hush();
    if (busy || running || !free()) return;
    const f = F(), p = world.player, m = world.mapName, s = stage();
    if (s) {
      if (!E.on) { delete f.e1253; S.quest = ''; world.locked = true; return go(() => s === 1 ? c20.call(window) : home0.call(window)); }   // 关掉开关时遇到走到一半的存档：接原来那一段
      if (s === 1) {
        if (m === 'tj_front') {
          if (!yt) setStage1(false);
          const q = trail[trail.length - 1]; if (Math.hypot(q[0] - p.x, q[1] - p.y) > 34) trail.push([p.x, p.y]);
          if (!awe) { awe = true; aweRun(); }
          if (Math.hypot(p.x - from[0], p.y - from[1]) < 240) return;
        }
        return go(invite);
      }
      if (s === 2) {
        if (m === 'tj_front' && ((p.x < 662 && p.y > 1690 && !(NAV().on && performance.now() < auT)) || Math.hypot(p.x - 368, p.y - 1824) < 130)) return go(toCourt);
        if (m === 'tj_room' || (m === 'qingzhu_court' && Math.hypot(p.x - 1088, p.y - 575) < 74)) return go(() => home());
        return;
      }
      return go(() => home(true));   // 3：读档回到那一夜
    }
    if (!E.on || !freeDays()) return;
    if (m === 'tj_front') {
      for (const a of world.actors) if (a.hi && near(a, 235)) hello(a, a.hi.t, a.hi.v);
      if (f.zx2_done && window.ZX2_STELE) { const d = Math.hypot(p.x - TOP[0], p.y - TOP[1]); if (d > 380) armed = true; if (armed && d < 155) { armed = false; halt(); p.face = 'up'; ZX2_STELE(); } }
    } else if (ROAD[m]) for (const a of world.actors) { const g = a.npc && !a.hidden && ROAD[m][a.npc.name]; if (g && near(a, 230)) hello(a, g[0], g[1]); }
  }
  async function aweRun() { try { for (const [k, t, v, ms] of AWE) { const a = by(k); if (!a || stage() !== 1 || dialog) return; talk(a, t, v, ms); await sleep(ms); } } finally { awe = 2; } }
  updateMap = (o => function (dt) { const r = o.apply(this, arguments); acc += dt || 0; if (acc >= .12) { acc = 0; try { look(); } catch (e) { console.warn('R1253', e); } } return r; })(updateMap);
  Object.assign(E, { leaveStele, home, look, talk });
})();
