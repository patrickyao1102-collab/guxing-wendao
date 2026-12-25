// R986 · 宗门日常（作者 12-22 23:41 反馈 6：外门弟子院那块告示牌「可以拿来接日常任务，和悬赏任务不一样」）
// 每天（现实日，用 r968 那只不能往回拨的钟）从六样杂务里挂出三样；接了没办完的第二天照留。办妥当场结：灵石 + 修为。悬赏榜（r1219xs）管打头目，两边不相干。
// 杂务都用现成地图、现成材料，不新增怪。界面沿用问道录 / 悬赏榜那套乌木手绘件。关掉：网址加 ?r986off
(() => {
  'use strict';
  if (window.R986D || new URLSearchParams(location.search).has('r986off') || !window.SQ_DEFS || typeof TMAPS === 'undefined' || !TMAPS.tj_life_court || typeof updateMap !== 'function') return;
  const MAP = 'tj_life_court', AT = [3190, 1452];
  const F = () => (S.flags = S.flags || {}), Hh = () => S.hero;
  // steps：[地图, 整图上的横向 / 纵向位置（0–1，落到最近能走到的地方）, 点上的名字, 做完那句提示]
  const D = {
    patrol: { name: '巡山', desc: '沿后山走一圈，三处哨点各看一眼。', steps: [['tj_houshan', .3, .72, '哨点', '此处无事'], ['tj_houshan', .5, .6, '哨点', '此处无事'], ['tj_houshan', .72, .5, '哨点', '此处无事']] },
    pills: { name: '送丹', desc: '到集市丹药铺取一匣丹药，送去药圃。', steps: [['tj_market', .245, .243, '取丹药', '领到丹药一匣'], ['tj_life_garden', .5, .62, '交丹药', '丹药已送到']] },
    water: { name: '浇药圃', desc: '药圃三畦灵草，各浇一遍水。', steps: [['tj_life_garden', .25, .5, '浇水', '这一畦浇好了'], ['tj_life_garden', .75, .5, '浇水', '这一畦浇好了'], ['tj_life_garden', .5, .8, '浇水', '这一畦浇好了']] },
    spar: { name: '陪练', desc: '去演武广场，陪师弟师妹走两趟剑。', steps: [['tj_front', .38, .62, '陪练', '第一趟剑走完'], ['tj_front', .6, .62, '陪练', '第二趟剑走完']] },
    clear: { name: '清妖', desc: '任意野外打赢三场。', win: 3 },
    hand: { name: '收料', desc: '交狼牙或兽皮，共四件。', need: 4, mats: ['m_fang', 'm_hide'] },
  };
  const KEYS = Object.keys(D), id = k => 'rc_' + k;
  const rew = () => { const lv = (Hh() && Hh().lv) || 1; return { gold: 60 + lv * 8, exp: 30 + lv * 6 }; };
  const now = () => window.GX_NOW ? GX_NOW() : Date.now();
  const dayNo = () => { const x = new Date(now()); return x.getFullYear() * 10000 + (x.getMonth() + 1) * 100 + x.getDate(); };
  const sq = k => { const f = F(); f.sq = f.sq || {}; return f.sq[id(k)] || (f.sq[id(k)] = { s: 0, n: 0, k: 0 }); };
  function data() {
    const f = F(), d = f.r986d || (f.r986d = { day: 0, list: [] }), t = dayNo();
    if (t > d.day) { d.day = t; const keep = d.list.filter(k => D[k] && sq(k).s === 1); let h = t * 2654435761 >>> 0; const pool = KEYS.filter(k => !keep.includes(k)); const out = keep.slice(0, 3);
      while (out.length < 3 && pool.length) { h = (Math.imul(h, 1664525) + 1013904223) >>> 0; out.push(pool.splice(h % pool.length, 1)[0]); }
      for (const k of KEYS) if (sq(k).s !== 1) { const s = sq(k); s.s = 0; s.n = 0; s.k = 0; } d.list = out; }
    return d;
  }
  const total = k => D[k].steps ? D[k].steps.length : D[k].win || D[k].need;
  const have = () => D.hand.mats.reduce((s, m) => s + ((Hh().bag || {})[m] || 0), 0);
  const prog = k => k === 'hand' ? Math.min(D.hand.need, have()) : sq(k).k;
  const mapT = m => String((TMAPS[m] && TMAPS[m].title) || '').replace(/^天剑宗 · /, '');
  const goalText = k => { const q = D[k], s = sq(k); if (q.steps) { const st = q.steps[Math.min(s.k, q.steps.length - 1)]; return mapT(st[0]) + '：' + st[3] + '（' + s.k + '/' + q.steps.length + '）'; } return k === 'clear' ? '打赢任意野外战斗（' + s.k + '/' + q.win + '）' : '攒四件狼牙或兽皮，交到弟子院告示牌（' + prog(k) + '/' + q.need + '）'; };
  for (const k of KEYS) { const q = { id: id(k), name: '日常 · ' + D[k].name, giver: [MAP, '宗门日常'], where: '外门弟子院 · 告示牌', cond: () => false, desc: D[k].desc, type: 'kill', kill: { maps: [], mobs: ['__rc__'] }, n: 1, reward: {} };
    Object.defineProperty(q, 'goal', { enumerable: true, get: () => goalText(k) }); Object.defineProperty(q, 'reward', { enumerable: true, get: rew, set() {} }); if (!SQ_DEFS.some(x => x.id === q.id)) SQ_DEFS.push(q); }
  // ---- 点位：落到从主角这里走得到的最近一格 ----
  let act = null;
  function spotOf(st) { const T = world.map && world.map.T, p = world.player; if (!T || !p) return null; const key = st[1] + ',' + st[2]; T._r986 = T._r986 || {}; if (T._r986[key]) return T._r986[key];
    const [c0, r0] = cellOf(p.x, p.y), cs = T.cs || 32, step = Math.max(1, Math.round(32 / cs)), tx = st[1] * T.mw, ty = st[2] * T.mh, seen = new Set(), q = [[c0, r0]]; let best = null, bd = 1e9; seen.add(c0 + ',' + r0);
    for (let i = 0; i < q.length && i < 40000; i++) { const [c, r] = q[i], x = (c + .5) * cs, y = (r + .5) * cs, d = Math.hypot(x - tx, y - ty); if (d < bd && canStand(T, x, y)) { bd = d; best = [x, y]; } for (const [a, b] of [[step, 0], [-step, 0], [0, step], [0, -step]]) { const k = (c + a) + ',' + (r + b); if (!seen.has(k) && walkable(T, c + a, r + b)) { seen.add(k); q.push([c + a, r + b]); } } }
    if (best) T._r986[key] = best; return best; }
  const cur = () => { data(); for (const k of KEYS) { const q = D[k], s = sq(k); if (s.s === 1 && q.steps) { const st = q.steps[s.k]; if (st && st[0] === world.mapName) return [k, st]; } } return null; };
  function refresh() {
    const c = world.map && !battle && cur(), tag = c ? c[0] + sq(c[0]).k + world.mapName : '';
    if (act && (act.tag !== tag || !world.actors.includes(act.a))) { const i = world.actors.indexOf(act.a); if (i >= 0) world.actors.splice(i, 1); act = null; }
    if (!c || act) return; const p = spotOf(c[1]); if (!p) return;
    const a = addActor('none', p[0], p[1], c[1][3], '#ffe9b0'); a.h = 84; a.r986 = 1; a.npc = { key: 'none', name: c[1][3], h: 84, hgtCat: '特殊', mark: () => true, talk: () => doStep(c[0]) }; act = { tag, a };
  }
  let busy = false;
  async function doStep(k) { if (busy) return true; busy = true; try { const q = D[k], s = sq(k), st = q.steps[s.k]; if (s.s !== 1 || !st) return true; const l0 = world.locked; world.locked = true; try { playSnd(k === 'spar' ? 'sfx_sword_ring' : 'ui_confirm', .5); } catch (e) {} await new Promise(r => setTimeout(r, 600)); world.locked = l0; s.k++; toast(st[4], 1600); if (s.k >= q.steps.length) await finish(k); else refresh(); } finally { busy = false; } return true; }
  async function finish(k) { const s = sq(k); if (s.s !== 1) return; s.s = 3; const r = rew(), lv0 = Hh().lv; Hh().gold = (Hh().gold || 0) + r.gold; const ups = gainExp(r.exp); refresh(); try { playSnd('jingle_win', .5); } catch (e) {}
    await showPanel('日常办妥 · ' + D[k].name, ['灵石 +' + r.gold, '修为 +' + r.exp]); if (ups && typeof levelUpShow === 'function') await levelUpShow(lv0); try { saveGame(); } catch (e) {} }
  endBattle = (o => async function (win) { const b = battle, mock = !b || (b.cfg && (b.cfg.trial || b.cfg.sunKill)); const r = await o.apply(this, arguments);
    try { const s = sq('clear'); if (win && !mock && s.s === 1 && s.k < D.clear.win) { s.k++; if (s.k < D.clear.win) setTimeout(() => toast('日常 · 清妖 ' + s.k + '/' + D.clear.win, 1600), 1800); } } catch (e) {} return r; })(endBattle);
  // ---- 任务栏寻路 ----
  function nav(k) { const s = sq(k), q = D[k]; if (s.s !== 1) return { side: true, msg: '这样日常今天已经结了' };
    if (q.steps) { const st = q.steps[s.k]; if (world.mapName !== st[0]) return { side: true, map: st[0], msg: null }; const p = spotOf(st); return { side: false, map: st[0], pt: p ? p.slice() : null, msg: st[3] + ' 就在前面' }; }
    if (k === 'hand') return prog(k) >= q.need ? { side: true, map: MAP, pick: '宗门日常', msg: '到告示牌交料' } : { side: true, msg: '狼牙、兽皮打野外的狼和野兽会掉' };
    return { side: true, msg: '去野外打赢三场就行' }; }
  const inst = () => { if (!window.R140Q || !R140Q.GO) return false; for (const k of KEYS) Object.defineProperty(R140Q.GO, id(k), { configurable: true, enumerable: true, get: () => nav(k) }); try { if (window.R284S && R284S.T) for (const k of KEYS) R284S.T[id(k)] = () => { const st = D[k].steps && D[k].steps[sq(k).k]; if (!st) return k === 'hand' && prog(k) >= D.hand.need ? { area: [MAP, AT[0], AT[1], 80, '宗门日常'] } : {}; const p = world.mapName === st[0] && spotOf(st); return { area: p ? [st[0], p[0], p[1], 80, st[3]] : [st[0], null, null, 0, st[3]] }; }; } catch (e) {} return true; };
  if (!inst()) { const iv = setInterval(() => { if (inst()) clearInterval(iv); }, 500); setTimeout(() => clearInterval(iv), 60000); }

  // ---- 告示牌界面 ----
  const ART = { panel: ['r505ui/panel.webp?v=1'], ptitle: ['r505ui/panel_title.webp?v=1'], row: ['r882/q_quest_row_normal.webp', 22], rowOn: ['r882/q_quest_row_selected.webp', 22], go: ['r882/btn_l_primary.webp', 19], off: ['r882/btn_l_disabled.webp', 19], bs: ['r882/btn_s_normal.webp', 14] }, IM = {};
  const im = k => { let o = IM[k]; if (!o) { o = IM[k] = new Image(); o.src = ART[k][0]; } return o.complete && o.naturalWidth ? o : null; };
  function n9(k, x, y, w, h, sc = 1, I) { const g = im(k); if (!g) return; const i = I || [ART[k][1], ART[k][1], ART[k][1], ART[k][1]], sx = [0, i[0], g.width - i[2], g.width], sy = [0, i[1], g.height - i[3], g.height], dx = [x, x + i[0] * sc, x + w - i[2] * sc, x + w], dy = [y, y + i[1] * sc, y + h - i[3] * sc, y + h];
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) ctx.drawImage(g, sx[a], sy[b], sx[a + 1] - sx[a], sy[b + 1] - sy[b], dx[a], dy[b], dx[a + 1] - dx[a], dy[b + 1] - dy[b]); }
  const tx = (t, x, y, z, col, al, brush) => { ctx.save(); ctx.font = (brush ? '400 ' : '600 ') + z + 'px ' + (brush ? '"GuxingDF","R201MS",' + BRUSH : (window.R882 && R882.KAI) || '"GuxingWKB","R201WK",' + FONT); ctx.textAlign = al || 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; if (col !== '#2c1907') { ctx.shadowColor = '#0a0300'; ctx.shadowOffsetY = 1; ctx.shadowBlur = 2; } ctx.fillText(t, x, y); ctx.restore(); };
  const UI = { open: false, taps: [] }, BX = { x: 250, y: 120, w: 780, h: 480 }, CL = { x: 902, y: 146, w: 92, h: 40 }, RR = i => ({ x: 284, y: 208 + i * 112, w: 712, h: 100 }), BT = i => ({ x: 838, y: 233 + i * 112, w: 138, h: 50 });
  const inR = (t, r) => t.x >= r.x && t.x <= r.x + r.w && t.y >= r.y && t.y <= r.y + r.h;
  const label = k => { const s = sq(k); return s.s === 3 ? ['今日已结', 0] : s.s === 1 ? (k === 'hand' && prog(k) >= D.hand.need ? ['交料', 1] : D[k].steps ? ['带我去', 1] : ['进行中', 0]) : ['接下', 1]; };
  const layer = { draw() { if (!UI.open || UI.hide) return; S.hud = false; world.locked = true; if (!['panel', 'ptitle', 'row', 'rowOn', 'go', 'off', 'bs'].map(im).every(Boolean)) return;
    ctx.save(); ctx.fillStyle = 'rgba(6,3,1,.6)'; ctx.fillRect(0, 0, W, H); ctx.restore(); n9('panel', BX.x, BX.y, BX.w, BX.h, .5, [96, 82, 96, 82]); n9('panel', BX.x, BX.y, BX.w, BX.h, .5, [96, 82, 96, 82]);
    const t = im('ptitle'), tw = 300, th = 60; ctx.drawImage(t, 0, 0, 48, t.height, 640 - tw / 2, BX.y - 26, 24, th); ctx.drawImage(t, 48, 0, t.width - 96, t.height, 640 - tw / 2 + 24, BX.y - 26, tw - 48, th); ctx.drawImage(t, t.width - 48, 0, 48, t.height, 640 + tw / 2 - 24, BX.y - 26, 24, th);
    tx('宗门日常', 640, BX.y + 5, 28, '#ffdb96', 'center', 1); tx('每日三样，办妥即结', 296, 178, 18, '#dec5a2'); n9('bs', CL.x, CL.y, CL.w, CL.h); tx('合上', CL.x + CL.w / 2, CL.y + 21, 19, '#ffdb96', 'center');
    const r0 = rew(); data().list.forEach((k, i) => { const r = RR(i), s = sq(k), b = BT(i), [lb, on] = label(k); n9(s.s === 1 ? 'rowOn' : 'row', r.x, r.y, r.w, r.h); tx(D[k].name, r.x + 28, r.y + 30, 24, s.s === 3 ? '#9a8a72' : '#ffdb96'); if (s.s === 1) tx(prog(k) + ' / ' + total(k), r.x + 120, r.y + 31, 18, '#9ae3bb');
      tx(D[k].desc, r.x + 28, r.y + 59, 17, s.s === 3 ? '#9a8a72' : '#fff0d4'); tx('灵石 ' + r0.gold + '　修为 ' + r0.exp, r.x + 28, r.y + 82, 15, '#dec5a2'); n9(on ? 'go' : 'off', b.x, b.y, b.w, b.h); tx(lb, b.x + b.w / 2, b.y + 26, 20, on ? '#2c1907' : '#9a8a72', 'center'); }); } };
  async function open() {
    if (UI.open) return true; for (const k in ART) im(k); data(); const l0 = world.locked, h0 = S.hud; let go = null; world.path = null; UI.taps.length = 0; UI.open = true; S.overlay.push(layer); try { input.tapped = null; playSnd('ui_open'); } catch (e) {}
    try { for (;;) { await nextFrame(); const t = UI.taps.shift(); if (!t) continue; if (inR(t, CL) || !inR(t, BX)) break; const L = data().list, i = L.findIndex((k, j) => inR(t, BT(j))); if (i < 0) continue; const k = L[i], s = sq(k);
        if (s.s === 3) continue; try { playSnd('ui_confirm'); } catch (e) {}
        if (s.s === 0) { s.s = 1; s.n = 0; s.k = 0; const f = F(); if (!Array.isArray(f.qt_track)) f.qt_track = []; const q = f.qt_track, j = q.indexOf(id(k)); if (j >= 0) q.splice(j, 1); q.unshift(id(k)); if (q.length > 2) q.length = 2; toast('接下日常：' + D[k].name + '　点右上任务栏自动带路', 2400); continue; }
        if (k === 'hand' && prog(k) >= D.hand.need) { let n = D.hand.need; for (const m of D.hand.mats) { const c = Math.min(n, Hh().bag[m] || 0); if (c) { Hh().bag[m] -= c; if (Hh().bag[m] <= 0) delete Hh().bag[m]; n -= c; } } UI.hide = true; try { world.locked = l0; await finish(k); } finally { UI.hide = false; UI.taps.length = 0; } continue; }
        if (!D[k].steps) continue; go = k; break; } }
    finally { UI.open = false; const i = S.overlay.indexOf(layer); if (i >= 0) S.overlay.splice(i, 1); world.locked = l0; if (S.hud === false) S.hud = h0; try { input.tapped = null; } catch (e) {} }
    if (go) setTimeout(() => { try { R140Q.goSide(id(go)); } catch (e) {} }, 60); return true;
  }
  try { cv.addEventListener('pointerdown', e => { if (!UI.open || UI.hide) return; e.stopImmediatePropagation(); e.preventDefault(); UI.taps.push(toLogical(e)); }, true); } catch (e) {}
  // ---- 告示牌可点 ----
  function board() { if (world.mapName !== MAP || (world.actors || []).some(a => a.r986b)) return; const a = addActor('none', AT[0], AT[1], '宗门日常', '#ffe9b0'); a.h = 96; a.r986b = 1; a.npc = { l1219b: true, key: 'none', name: '宗门日常', h: 96, hgtCat: '特殊', tapRect: [3088, 1282, 3292, 1424], mark: () => data().list.some(k => sq(k).s === 0) || (sq('hand').s === 1 && prog('hand') >= D.hand.need), talk: open }; }
  drawActorT = (o => function (a) { if (a && (a.r986 || a.r986b) && a.npc) return; return o.apply(this, arguments); })(drawActorT);
  let acc = 0; updateMap = (o => function (dt) { const r = o.apply(this, arguments); acc += dt || 0; if (acc > .5) { acc = 0; try { board(); refresh(); const c = sq('clear'); if (c.s === 1 && c.k >= D.clear.win && !battle && !dialog && !choice && !world.locked && S.scene === drawMap) finish('clear'); } catch (e) { console.warn('R986D', e); } } return r; })(updateMap);
  window.R986D = { D, open, data, sq, doStep, finish, spotOf, cur, UI };
})();
