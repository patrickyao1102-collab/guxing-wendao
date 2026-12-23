// R852 · 玄天城悬赏榜（据点任务告示板加一栏）、万宝楼「万宝转轮」。
// 界面沿用行囊 / 商店那套「玄青星图」件（R386_KIT），不另画图；榜单底图、转轮图等新美术到了再换（清单见交付说明）。
// 悬赏：每天（现实日）三条 + 每章一条章悬赏。每章悬赏灵石有上限（凝丹 1500、引魂 2000），成品每章最多 3 件（含章悬赏）。
// 转轮：凝丹段一抽 200、引魂段一抽 500，十连收九抽；每个剧情段最多 20 抽；10 抽内必出成品，累计 40 抽必出紫坯。成语装备、套装不出。
(() => {
'use strict';
const K = window.R386_KIT, RG = window.R852Gear;
if (!K || !RG || typeof cv === 'undefined') return;
const {D, T, C, BR, KAI, NUM, kitLoad, kitReady, inR} = K;
const F = () => (S.flags = S.flags || {}), H = () => S.hero;
const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)];
const chapter = () => { try { return R854.chapter(); } catch (e) { return 3; } };
const tierNow = () => Math.max(2, RG.heroTier());
const nm = id => ITEM_DB[id]?.name || id;
const snd = (n, v) => { try { playSnd(n, v || .6); } catch (e) {} };
// 新台词只留位置：由 Gemini 写好后填进来；空着就不播。
const LINES = window.R852_LINES = window.R852_LINES || {};
async function lines(key) { for (const [who, s] of LINES[key] || []) if (s) await say(who, s); }

// ================= 一、悬赏数据 =================
const POOL = {
  2: ['m_yy_tiger','m_yy_verge','m_xx_b1','hf_valley','xt_road','lin_forest','tj_xiashan'],
  3: ['wyt_f1a','wyt_f1b','wyt_f1c','wyt_f2a','wyt_f2b','wyt_f2c','wyt_f3a','wyt_f3b','wyt_f3c','wyt_f4a','wyt_f4b','wyt_f4c','wyt_f5a','wyt_f5b','wyt_f5c','wyt_f6a','wyt_f6b','wyt_f6c']
};
const LIMIT = {gold:{2:1500, 3:2000}, gear:3};
const KIND = {
  taofa:   {cn:'讨伐', gold:{2:250, 3:400}, xs:10},
  jingying:{cn:'精英', gold:{2:400, 3:700}, xs:15},
  xunwu:   {cn:'寻物', gold:{2:200, 3:300}, xs:10},
  husong:  {cn:'护送', gold:{2:200, 3:300}, xs:10},
  chap:    {cn:'章悬赏', gold:{2:600, 3:1000}, xs:20}
};
const title = m => String(TMAPS[m]?.title || m).replace(/^万妖塔 · /, '');
function maps(t) {
  const v = F().visited || {}, ok = m => TMAPS[m]?.mobs && v[m];
  let l = POOL[t].filter(ok);
  if (!l.length && t === 3) l = POOL[2].filter(ok);
  if (!l.length) l = POOL[2].filter(m => TMAPS[m]?.mobs);
  return l;
}
const XUN = ['一包遗落的药材', '商队丢的货箱', '据点弟子的传讯玉简', '一柄断剑的剑鞘', '走失孩童的长命锁'];
const HU = ['采药的老人', '送信的驿卒', '一队行商', '进城求医的母女'];
function makeBounty(kind, t, m, i) {
  const b = {uid:Date.now().toString(36) + i + kind, kind, t, map:m, st:0, prog:0, need:kind === 'taofa' ? 3 : 1};
  const where = title(m);
  if (kind === 'taofa') { b.name = '讨伐 · ' + where; b.goal = '在「' + where + '」打赢三场明雷战斗。'; }
  if (kind === 'jingying') { b.name = '精英 · ' + where; b.goal = '去「' + where + '」，下一场明雷会遇上悬赏的精英，把它拿下。'; }
  if (kind === 'xunwu') { b.item = pick(XUN); b.name = '寻物 · ' + b.item; b.goal = '到「' + where + '」找回' + b.item + '。'; }
  if (kind === 'husong') { b.who = pick(HU); b.name = '护送 · ' + b.who; b.goal = '护送' + b.who + '到「' + where + '」。'; }
  if (kind === 'chap') { b.name = '章悬赏 · ' + where + '的悬赏头目'; b.goal = '到「' + where + '」，会遇上悬赏头目，将它擒下。'; }
  return b;
}
// 现实日。用 r968 那只钟（记着见过的最晚时间）：手机日期往回调不算数，同一天只换一次榜。
const clockNow = () => window.GX_NOW ? GX_NOW() : Date.now();
const dayNo = ms => { const x = new Date(ms); return x.getFullYear() * 10000 + (x.getMonth() + 1) * 100 + x.getDate(); };
function data() {
  const f = F(), d = (f.r852bty ||= {cap:{}, chap:{}, day:null});
  const today = dayNo(clockNow()), t = tierNow(), ch = chapter();
  if (d.day && d.day.n == null) d.day.n = dayNo(Date.parse(d.day.date) || clockNow());   // 老存档记的是日期文字
  if (!d.day || today > d.day.n) {   // 12-22：日子只往后走才换榜；接了没办完、办妥没交的留着，只换其余的
    const l = maps(t), kinds = ['taofa', 'jingying', pick(['xunwu', 'husong'])], old = d.day?.list || [];
    d.day = {n:today, date:new Date(clockNow()).toDateString(), list:kinds.map((k, i) => old[i] && (old[i].st === 1 || old[i].st === 2) ? old[i] : makeBounty(k, t, l[(Math.floor(rnd() * l.length) + i) % l.length], i))};
  }
  if (!d.chap[ch]) { const l = maps(t); d.chap[ch] = makeBounty('chap', t, pick(l), 9); }
  d.cap[ch] ||= {gold:0, gear:0};
  return d;
}
const all = () => { const d = data(); return d.day.list.concat([d.chap[chapter()]]); };
const capNow = () => data().cap[chapter()];
function active(fn) { return all().filter(b => b.st === 1 && fn(b)); }

// ---------- 进度 ----------
if (typeof startBattle === 'function') {
  const sb = startBattle;
  startBattle = function (cfg) {
    try {
      if (cfg && /兽火|鬼火/.test(cfg.title || '') && Array.isArray(cfg.enemies) && cfg.enemies[0] && F().r852bty) {
        const b = active(x => x.kind === 'jingying' && x.map === world.mapName)[0];
        if (b) {
          const e = cfg.enemies[0];
          e.hp = e.maxhp = Math.round(e.maxhp * 1.8); e.atk = Math.round(e.atk * 1.25);
          e.name = '悬赏·' + String(e.name).replace(/^(精英|金灵)·/, '');
          cfg.r852b = b.uid;
        }
      }
    } catch (e) { console.warn('R852 bounty start', e); }
    return sb.apply(this, arguments);
  };
}
function done(b) { b.st = 2; b.prog = b.need; toast('悬赏「' + b.name + '」已办妥 · 回玄天城据点告示板交付', 3200); snd('jingle_win', .4); }
if (typeof endBattle === 'function') {
  const eb = endBattle;
  endBattle = async function (win) {
    try {
      const b = battle, c = b?.cfg;
      if (win && c && !b.r852b && F().r852bty) {
        b.r852b = 1;
        if (c.r852b) { const x = all().find(q => q.uid === c.r852b && q.st === 1); if (x) done(x); }
        if (/兽火|鬼火/.test(c.title || '')) for (const x of active(q => q.kind === 'taofa' && q.map === world.mapName)) { x.prog++; if (x.prog >= x.need) done(x); else toast('讨伐进度 ' + x.prog + ' / ' + x.need, 1800); }
        if (c.r852chap) { const x = all().find(q => q.uid === c.r852chap && q.st === 1); if (x) done(x); }
      }
    } catch (e) { console.warn('R852 bounty end', e); }
    return eb.apply(this, arguments);
  };
}
const calm = () => S.hero && world?.map && !battle && !dialog && !choice && !world.locked && !S.menu && S.hud !== false &&
  (typeof sysPanel === 'undefined' || !sysPanel) && !S.fade && !UI.open && (!window.LOADING_SHOWN || LOADING_SHOWN() === 0);
let lastMap = null, ticking = false;
setInterval(async () => {
  if (ticking || !S.hero || !F().r852bty || !world?.mapName) return;
  const m = world.mapName, entered = m !== lastMap;
  if (!calm()) { if (!battle) lastMap = m; return; }
  lastMap = m; if (!entered) return;
  ticking = true;
  try {
    for (const b of active(q => (q.kind === 'xunwu' || q.kind === 'husong') && q.map === m)) { await lines('bounty_' + b.kind); done(b); }
    const c = active(q => q.kind === 'chap' && q.map === m)[0];
    if (c) await chapFight(c);
  } catch (e) { console.warn('R852 bounty tick', e); }
  ticking = false;
}, 800);
async function chapFight(b) {
  const def = TMAPS[b.map]?.mobs; if (!def) return;
  await lines('chap_' + chapter() + '_pre');
  world.locked = true; world.path = null; if (world.player) world.player.moving = false;
  const boost = (def.lv || 0) + 2, lv = S.hero.lv, ens = [];
  for (let i = 0; i < 3; i++) {
    const ty = def.types[i % def.types.length], e = makeEnemy(ty, boost); e._type = ty; e.lv = i ? lv - 1 : lv + 1;
    if (!i) { e.hp = e.maxhp = Math.round(e.maxhp * 3); e.atk = Math.round(e.atk * 1.35); e.name = '悬赏头目·' + e.name; }
    e.name += ' Lv' + e.lv; ens.push(e);
  }
  S.flash = .5; S.flashColor = 'rgb(214,170,96)'; await sleep(120); await fadeOut(180);
  const pr = startBattle({title:'悬赏 · ' + title(b.map), bg:def.bg, enemies:ens, exp:Math.round(ens.reduce((s, e) => s + e.maxhp / 6, 0)), gold:0, flee:true, r852chap:b.uid});
  await fadeIn(220); const w = await pr;
  S.scene = drawMap; world.mobT = 10; world.locked = false;
  if (w === true) await lines('chap_' + chapter() + '_post');
  else { if (w !== 'flee') partyRevive(.3); toast('悬赏头目还在附近……重新进图再战', 2600); }
}

// ---------- 交付 ----------
function deliver(b) {
  const cap = capNow(), t = b.t, out = [], k = KIND[b.kind];
  const lim = LIMIT.gold[t] || 2000, gold = Math.max(0, Math.min(k.gold[t], lim - cap.gold));
  if (gold) { H().gold = (H().gold || 0) + gold; cap.gold += gold; out.push('灵石 +' + gold + (gold < k.gold[t] ? '（达本章上限）' : '')); }
  else out.push('本章悬赏灵石已达上限（' + lim + '）');
  H().xs = (H().xs || 0) + k.xs; out.push('悬赏点 +' + k.xs);
  const chapDone = data().chap[chapter()]?.st === 3;
  const gearOK = b.kind === 'chap' ? cap.gear < LIMIT.gear : cap.gear < (chapDone ? LIMIT.gear : LIMIT.gear - 1);
  const gear = q => { if (!gearOK) { out.push('本章悬赏成品已满 · 改给上等料'); out.push(...RG.giveMats(RG.upper(t), 2)); return; }
    const x = RG.give(RG.make(t, null, null, q)); if (x) { cap.gear++; out.push(RG.label(x)); } };
  if (b.kind === 'taofa') out.push(...RG.giveMats(RG.upper(t), 2));
  if (b.kind === 'jingying') gear(rnd() < .3 ? 'blue' : 'green');
  if (b.kind === 'xunwu' || b.kind === 'husong') {
    if (rnd() < .5) { const g = CRAFT.gemId(pick(RG.ELS), 1); if (ITEM_DB[g]) { addItem(g, 1); out.push(nm(g) + ' ×1'); } }
    else { const q = t >= 3 ? ['q_jing', 2] : ['q_sha', 3]; if (ITEM_DB[q[0]]) { addItem(q[0], q[1]); out.push(nm(q[0]) + ' ×' + q[1]); } }
  }
  if (b.kind === 'chap') { gear('blue'); out.push(...RG.giveMats(3, 1)); }
  if (b.kind !== 'chap' && rnd() < .15 && ITEM_DB.g_jy) { addItem('g_jy', 1); out.push(nm('g_jy') + ' ×1'); }   // R1220 02:17：日常小悬赏偶尔给一颗一级经验宝石（来源卡死，见 r1219jy/jy.js 第三节）
  b.st = 3; b.got = out;
  return out;
}

// ================= 二、万宝转轮 =================
const WCOST = {2:200, 3:500}, WMAX = 20;
const PRIZES = [
  {k:'green', p:9, cn:'成品 · 绿件'}, {k:'blue', p:5, cn:'成品 · 蓝件'}, {k:'purple', p:1, cn:'成品 · 紫坯'},
  {k:'mat2', p:25, cn:'上等料 ×2'}, {k:'mat3', p:5, cn:'珍稀料 ×1'}, {k:'gem1', p:13, cn:'一级灵珠'}, {k:'gem2', p:2, cn:'二级灵珠'},
  {k:'quench', p:15, cn:'强化料'}, {k:'fuse', p:10, cn:'合成辅助'}, {k:'sand', p:5, cn:'剥灵砂'}, {k:'redo', p:1, cn:'轮回石'}, {k:'bag', p:9, cn:'灵石袋'}
];
const WS = () => (F().r852wheel ||= {chap:{}, since:0, sinceP:0, n:0});
const wheelLeft = () => WMAX - (WS().chap[chapter()] || 0);
function roll(t) {
  const w = WS(); w.since++; w.sinceP++;
  let pr;
  if (w.sinceP >= 40) pr = PRIZES[2];
  else if (w.since >= 10) { const r = rnd() * 15; pr = PRIZES[r < 9 ? 0 : r < 14 ? 1 : 2]; }
  else { let r = rnd() * 100; pr = PRIZES.find(p => (r -= p.p) < 0) || PRIZES[3]; }
  const i = PRIZES.indexOf(pr), res = {i, cn:pr.cn, got:[]};
  const el = pick(RG.ELS), FU = GEARFUSE.FUSE;
  if (i <= 2) { const x = RG.give(RG.make(t, null, null, pr.k)); if (x) res.got.push(RG.label(x)); w.since = 0; if (pr.k === 'purple') w.sinceP = 0; }
  if (pr.k === 'mat2') res.got.push(...RG.giveMats(RG.upper(t), 2));
  if (pr.k === 'mat3') res.got.push(...RG.giveMats(3, 1));
  const item = (id, n) => { if (ITEM_DB[id]) { addItem(id, n); res.got.push(nm(id) + ' ×' + n); } };
  if (pr.k === 'gem1') item(CRAFT.gemId(el, 1), 1);
  if (pr.k === 'gem2') item(CRAFT.gemId(el, 2), 1);
  if (pr.k === 'quench') rnd() < .5 ? item('q_sha', 3) : item('q_jing', 2);
  if (pr.k === 'fuse') item(pick([FU.WARD, FU.DP, FU.UNDO]), 1);
  if (pr.k === 'sand') item(GEARFUSE.SAND, 1);
  if (pr.k === 'redo') item(FU.REDO, 1);
  if (pr.k === 'bag') { const g = Math.round(WCOST[t] * .4); H().gold += g; res.got.push('灵石 +' + g); }
  return res;
}
function spin(n) {
  const t = tierNow(), cost = WCOST[t] * (n === 10 ? 9 : 1), ch = chapter(), w = WS();
  if (wheelLeft() < n) return note(wheelLeft() ? '本段只剩 ' + wheelLeft() + ' 抽' : '本段 20 抽已用完，推进剧情后再来');
  if ((H().gold || 0) < cost) return note('灵石不够，还差 ' + (cost - (H().gold || 0)));
  H().gold -= cost; w.chap[ch] = (w.chap[ch] || 0) + n; w.n += n;
  const res = []; for (let i = 0; i < n; i++) res.push(roll(t));
  UI.spin = {res, t0:performance.now(), step:n === 1 ? 2200 : 2600};
  UI.results = null; snd('ui_confirm');
  return res;
}

// ================= 三、界面 =================
const UI = {open:false, mode:'board', taps:[], t0:0, sel:0, msg:'', msgT:0, spin:null, results:null};
const CLOSE = {x:1126, y:34, w:124, h:46}, P = {x:20, y:96, w:1240, h:604}, BODY = {x:40, y:112, w:1200, h:572};
const GL = {x:52, y:124, w:716, h:548}, DP = {x:780, y:124, w:448, h:548}, BY = DP.y + DP.h;
const B_GO = {x:DP.x + DP.w - 194, y:BY - 84, w:178, h:66}, B_ONE = {x:DP.x + 18, y:BY - 84, w:196, h:66}, B_TEN = {x:DP.x + DP.w - 214, y:BY - 84, w:196, h:66};
const card = i => ({x:GL.x + 12, y:GL.y + 14 + i * 128, w:GL.w - 24, h:118});
const cell = i => ({x:GL.x + 11 + (i % 3) * 234, y:GL.y + 12 + Math.floor(i / 3) * 132, w:226, h:124});
const note = (s, ok) => { UI.msg = s; UI.ok = !!ok; UI.msgT = performance.now(); if (!ok) snd('ui_cancel'); };
function btn(r, label, state, size) { D(state === 'd' ? 'button_d' : state === 'p' ? 'button_p' : 'button_n', r.x, r.y, r.w, r.h); T(label, r.x + r.w / 2, r.y + r.h / 2 + 1, size || 19, state === 'd' ? C.dim : C.gold2, KAI(), 600, 'center'); }
function para(s, x, y, w, lh, size, col) { ctx.font = '500 ' + size + 'px ' + KAI(); ctx.fillStyle = col || C.text; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; return K.wrap(s, x, y, w, lh, 6); }
const STATE = ['可接', '进行中', '可交付', '已交付'];
const stone = new Image(); stone.src = 'r155/spirit_stone.webp';
function frame(ttl) {
  D('curtain_9', 0, 0, W, H);
  ctx.save(); ctx.font = '400 54px ' + BR(); ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; textOutline(ttl, 28, 60, C.gold2, 'rgba(6,16,24,.85)', 6); ctx.restore();
  T('灵石 ' + (H().gold || 0), CLOSE.x - 24, CLOSE.y + 24, 19, C.gold, NUM(), 600, 'right');
  T('悬赏点 ' + (H().xs || 0), CLOSE.x - 200, CLOSE.y + 24, 19, C.blue, NUM(), 600, 'right');
  D('close_n', CLOSE.x, CLOSE.y, CLOSE.w, CLOSE.h); T('关　闭', CLOSE.x + CLOSE.w / 2, CLOSE.y + 24, 19, C.gold2, KAI(), 600, 'center');
  D('panel_main_9', P.x, P.y, P.w, P.h); D('panel_detail_9', BODY.x - 6, BODY.y - 2, BODY.w + 12, BODY.h + 4);
  D('panel_well_9', GL.x, GL.y, GL.w, GL.h); D('panel_well_9', DP.x, DP.y, DP.w, DP.h);
}
function drawBoard() {
  frame('玄天城 · 悬赏榜');
  const list = all(), cap = capNow(), t = tierNow(), col = [C.gold2, C.blue, C.green, C.dim];
  list.forEach((b, i) => {
    const r = card(i), on = UI.sel === i;
    D(b.st === 3 ? 'card_d_9' : on ? 'card_s_9' : 'card_n_9', r.x, r.y, r.w, r.h);
    D(on ? 'category_s' : 'category_n', r.x + 16, r.y + 16, 96, 36);
    T(KIND[b.kind].cn, r.x + 64, r.y + 35, 17, b.kind === 'chap' ? C.red : C.gold2, KAI(), 600, 'center');
    T(K.fit(b.name, r.w - 280), r.x + 130, r.y + 35, 22, C.gold2, KAI(), 600);
    ctx.font = '500 16px ' + KAI(); ctx.fillStyle = C.sub; ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
    ctx.fillText(K.fit(b.goal, r.w - 40), r.x + 18, r.y + 82);
    T(STATE[b.st] + (b.st === 1 && b.need > 1 ? '  ' + b.prog + ' / ' + b.need : ''), r.x + r.w - 20, r.y + 35, 18, col[b.st], KAI(), 600, 'right');
  });
  T('每日三条（按现实日刷新）　·　每章一条章悬赏', GL.x + 18, GL.y + GL.h - 22, 15, C.dim);
  const b = list[UI.sel] || list[0], k = KIND[b.kind], x0 = DP.x + 22;
  T(K.fit(b.name, DP.w - 44), x0, DP.y + 36, 22, C.gold2, BR(), 400);
  T((t >= 3 ? '引魂段' : '凝丹段') + ' · ' + k.cn + ' · ' + STATE[b.st], x0, DP.y + 72, 16, C.sub);
  para(b.goal, x0, DP.y + 108, DP.w - 44, 26, 17, C.text);
  T('奖　励', x0, DP.y + 196, 18, C.gold2, KAI(), 600);
  const rw = ['灵石 ' + k.gold[b.t], '悬赏点 ' + k.xs,
    b.kind === 'taofa' ? '上等料 ×2' : b.kind === 'jingying' ? '本阶成品（三成蓝件，余为绿件）' : b.kind === 'chap' ? '本阶蓝件（必得）· 珍稀料 ×1' : '一级灵珠或强化料'];
  rw.forEach((s, i) => T('· ' + s, x0 + 8, DP.y + 228 + i * 28, 17, C.text));
  if (b.st === 3 && b.got) { T('已领：', x0, DP.y + 332, 16, C.green); para(b.got.join('、'), x0 + 56, DP.y + 332, DP.w - 100, 24, 15, C.green); }
  T('本章悬赏灵石 ' + cap.gold + ' / ' + LIMIT.gold[t] + '　成品 ' + cap.gear + ' / ' + LIMIT.gear, x0, BY - 112, 15, C.sub);
  btn(B_GO, ['接　取', '进行中', '交　付', '已交付'][b.st], b.st === 0 || b.st === 2 ? 'n' : 'd', 20);
}
const exOf = t => ({green:RG.bases(t, 'weapon', 'jin')[0], blue:RG.bases(t, 'armor', 'shui')[0], purple:RG.bases(t, 'acc', 'huo')[0],
    mat2:RG.matsOf(2)[0], mat3:'m_yuntie', gem1:CRAFT.gemId('jin', 1), gem2:CRAFT.gemId('huo', 2), quench:'q_jing',
    fuse:GEARFUSE.FUSE.DP, sand:GEARFUSE.SAND, redo:GEARFUSE.FUSE.REDO, bag:null});
// 走马灯这一刻亮哪一格（先快后慢，停在本次；十连为最后一抽）
function hotOf(now) {
  let hot = -1;
  if (UI.spin) {
    const s = UI.spin, e = now - s.t0, k = Math.min(1, e / s.step), last = s.res[s.res.length - 1].i;
    const steps = 36 + last, at = Math.floor((1 - Math.pow(1 - k, 2.4)) * steps);   // 走马灯先快后慢，停在本次（十连为最后一抽）
    hot = k >= 1 ? last : at % 12;
    if (k >= 1 && e > s.step + 450) { UI.results = s.res; UI.spin = null; snd('ui_confirm'); }
  } else if (UI.results) hot = UI.results[UI.results.length - 1].i;
  return hot;
}
function drawWheel(now) {
  frame('万宝楼 · 万宝转轮');
  const t = tierNow(), w = WS();
  const hot = hotOf(now);
  const ex = exOf(t);
  PRIZES.forEach((p, i) => {
    const r = cell(i), on = i === hot;
    D(on ? 'card_s_9' : 'card_n_9', r.x, r.y, r.w, r.h);
    const id = ex[p.k];
    if (id && ITEM_DB[id]) itemIcon(id, r.x + 48, r.y + 62, 28);
    else if (stone.naturalWidth) ctx.drawImage(stone, r.x + 20, r.y + 34, 56, 56);
    T(p.cn, r.x + 90, r.y + 48, 18, i <= 2 ? C.gold2 : C.text, KAI(), 600);
    T(p.p + '%', r.x + 90, r.y + 82, 16, C.sub, NUM(), 600);
    if (on) { ctx.save(); ctx.strokeStyle = C.gold2; ctx.lineWidth = 3; ctx.strokeRect(r.x + 4, r.y + 4, r.w - 8, r.h - 8); ctx.restore(); }
  });
  const x0 = DP.x + 22, left = wheelLeft();
  T((t >= 3 ? '引魂段' : '凝丹段') + '　一抽 ' + WCOST[t] + ' 灵石', x0, DP.y + 36, 21, C.gold2, KAI(), 600);
  T('十连只收九抽的钱', x0, DP.y + 66, 16, C.sub);
  T('本段已抽 ' + (WMAX - left) + ' / ' + WMAX, x0, DP.y + 104, 17, C.text);
  T('再抽 ' + Math.max(1, 10 - w.since) + ' 次内必出成品', x0, DP.y + 132, 17, C.text);
  T('再抽 ' + Math.max(1, 40 - w.sinceP) + ' 次内必出紫坯', x0, DP.y + 160, 17, C.text);
  T('成语装备、套装不在转轮里', x0, DP.y + 188, 15, C.dim);
  if (UI.results) {
    T('本次所得', x0, DP.y + 226, 18, C.gold2, KAI(), 600);
    const got = UI.results.flatMap(r => r.got);
    got.slice(0, 10).forEach((s, i) => { ctx.font = '500 15px ' + KAI(); ctx.fillStyle = /紫坯|蓝件|绿件/.test(s) ? C.gold2 : C.text; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(K.fit(s, DP.w - 50), x0 + 6, DP.y + 256 + i * 21); });
    if (got.length > 10) T('……共 ' + got.length + ' 样，已放进行囊', x0 + 6, DP.y + 256 + 10 * 21, 14, C.sub);
  }
  const busy = !!UI.spin;
  btn(B_ONE, '抽一次 · ' + WCOST[t], busy || left < 1 ? 'd' : 'n', 18);
  btn(B_TEN, '十连 · ' + WCOST[t] * 9, busy || left < 10 ? 'd' : 'n', 18);
}
function draw() {
  if (!UI.open) return; kitLoad();
  const now = performance.now(), a = Math.min(1, (now - UI.t0) / 180);
  ctx.save(); ctx.fillStyle = 'rgba(5,13,19,' + .9 * a + ')'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = a;
  if (!kitReady()) { T('稍等……', W / 2, H / 2, 22, C.gold2, KAI(), 500, 'center'); ctx.restore(); return; }
  if (UI.mode === 'board') drawBoard(); else if (UI.skin) UI.skin.draw(now, WAPI); else drawWheel(now);
  if (UI.msg && !UI.skin && now - UI.msgT < 3200) T(UI.msg, GL.x + 16, BY + 22, 17, UI.ok ? C.green : C.gold2);
  ctx.restore();
}
const layer = {draw() { try { draw(); } catch (e) { console.warn('R852 ui', e); try { ctx.restore(); } catch (e2) {} } }};
function tap(p) {
  if (UI.mode === 'board') {
    const list = all();
    for (let i = 0; i < list.length; i++) if (inR(p, card(i))) { if (UI.sel !== i) { UI.sel = i; snd('ui_click'); } return; }
    const b = list[UI.sel]; if (!b || !inR(p, B_GO)) return;
    if (b.st === 0) { b.st = 1; snd('ui_confirm'); note('已接下：' + b.name, true); return; }
    if (b.st === 2) { const out = deliver(b); snd('jingle_win', .45); note('交付成功：' + out.slice(0, 3).join('，'), true); return; }
    note(b.st === 1 ? '还没办妥：' + b.goal : '这条已经交付过了');
    return;
  }
  if (UI.spin) return;
  if (UI.skin) { const k = UI.skin.tap(p); if (k) spin(k); return; }
  if (inR(p, B_ONE)) spin(1); else if (inR(p, B_TEN)) spin(10);
}
const WAPI = {hotOf, exOf, wheelLeft, WCOST, WMAX, PRIZES, UI, WS, tierNow};
async function openUI(mode, skin) {   // skin：别处开转轮时用自己的版面（天剑集市寻宝阁，r1254shop/shop.js）
  if (UI.open) return;
  data();
  const lock0 = world.locked, hud0 = S.hud; S.hud = false; world.locked = true; world.path = null; if (world.player) world.player.moving = false;
  Object.assign(UI, {open:true, mode, skin:mode === 'wheel' && skin || null, t0:performance.now(), sel:0, msg:'', spin:null, results:null}); UI.taps.length = 0;
  kitLoad(); S.overlay.push(layer); try { input.tapped = null; } catch (e) {} snd('ui_open');
  try { for (;;) { await nextFrame(); if (!UI.open) break; const p = UI.taps.shift(); if (!p) continue; if (!kitReady()) continue; if (inR(p, UI.skin ? UI.skin.close : CLOSE) && !UI.spin) break; tap(p); } }
  finally { UI.open = false; const i = S.overlay.indexOf(layer); if (i >= 0) S.overlay.splice(i, 1); world.locked = lock0; if (S.hud === false) S.hud = hud0; try { input.tapped = null; } catch (e) {} snd('ui_click'); }
}
cv.addEventListener('pointerdown', e => { if (!UI.open) return; e.stopImmediatePropagation(); e.preventDefault(); UI.taps.push(toLogical(e)); try { input.tapped = null; } catch (e2) {} }, true);

// ---------- 入口：据点任务告示板、万宝楼伙计 ----------
function hook() {
  const board = TMAPS.xt_sect_court?.npcs?.find(n => n.name === '任务告示板');
  if (board && board._r287 && !board._r852) {
    board._r852 = 1; const o = board.talk;
    board.talk = async function () {
      const k = await choose('任务告示板', ['悬赏榜（每日悬赏、章悬赏）', '任务榜（支线）', '离开']);
      if (k === 0) return openUI('board');
      if (k === 1) return typeof o === 'function' ? o.apply(this, arguments) : null;
    };
  }
  const man = TMAPS.xt_wanbao?.npcs?.find(n => n.name === '万宝楼伙计' && !n.hidden);
  if (man && !man._r852) {
    man._r852 = 1; const o = man.talk;
    man.talk = async function (a) {
      const k = await choose('万宝楼伙计', ['万宝转轮（碰碰运气）', '说说话', '离开']);
      if (k === 0) return openUI('wheel');
      if (k !== 1) return;
      if (typeof o === 'function') return o.call(this, a);
      const L = Array.isArray(o) ? o : [o || '……'];
      for (const l of man.random ? [L[Math.floor(rnd() * L.length)]] : L) await say('万宝楼伙计', l);
    };
  }
  return !!(board?._r852 && man?._r852);
}
const hk = setInterval(() => { try { if (hook()) clearInterval(hk); } catch (e) {} }, 2000);

window.R852 = {open:openUI, close:() => { UI.open = false; }, busy:() => UI.open, data, all, deliver, spin, roll, WS, PRIZES, KIND, LIMIT, UI, LINES, hook};
})();
