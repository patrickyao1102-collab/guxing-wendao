// ================= FB1223 · 小院杂役按队伍说话（作者 12-23 00:59 反馈第 16 条）=================
// 作者：「云霆入队后，根据队伍人数和队友组成，在进出小院、与杂役们对话时出现不同的对话。比如云霆刚来时，杂役可以说：少爷，您带人回来了。」
//   · 同伴第一次进小院：各一小段，只演一次；第一次凑满三个人以上，另有一段。要说话的杂役当场站到叶孤星跟前（没有人在场就不说话，不搞虚空交谈），说完各回各处。
//   · 以后进院：偶尔头顶冒一句，不打断走路；一个人回来说一个人的。
//   · 点杂役说话：队伍里有谁，先说一句跟他有关的；看过的不再重复，说完回到平常的闲话。身上有任务要说的先说任务。
// 台词全在 fb1223/lines.js（Gemini 写），空着就不出现、也不记「看过」。关掉：网址加 ?yard1223off
(() => {
  'use strict';
  if (window.YARD1223 || new URLSearchParams(location.search).has('yard1223off') || typeof tileSetMap !== 'function' || !TMAPS.qingzhu_court) return;
  const ID = 'qingzhu_court', F = () => (S.flags = S.flags || {}), Y = () => (window.L1223 || {}).yard || {}, nap = ms => new Promise(r => setTimeout(r, ms));
  const WHO = ['yunting', 'linxue', 'luochen', 'shenle'], HOUSE = ['侍女青禾', '侍女小桃', '小厮阿福', '松伯'];
  const root = k => String(k || '').replace(/^(w_|b_)/, ''), party = () => { const p = (S.party || []).map(root); return WHO.filter(k => p.some(x => x.startsWith(k))); };
  const ST = () => { const f = F(); if (!f.fb1_yard) { f.fb1_yard = { first: {}, seen: {}, n: 0 }; if ((f.c9 || 0) >= 1) for (const k of [...WHO.slice(0, 3), 'full']) f.fb1_yard.first[k] = 1; } return f.fb1_yard; };   // 走到第九章的老存档：他们早在院里住过，不再当头一回见面
  const story = () => { const f = F(); return !!((f.c9 || 0) > 0 && (f.c9 || 0) < 7) || world.scripted || (window.R943S && R943S.on && R943S.on()); };   // 第九章小院出事那阵子不闲聊
  const free = () => typeof battle !== 'undefined' && !battle && S.scene === drawMap && !world.locked && !dialog && !choice && !sysPanel && !S.menu && S.hud !== false && !(window.IG_OPEN && IG_OPEN()) && !(window.ITEMGET_ACTIVE && ITEMGET_ACTIVE()) && !(S.fade > .02) && !(window.MAP_LOADING && MAP_LOADING()) && !(window.LOADING_SHOWN && LOADING_SHOWN());
  const live = n => (world.actors || []).find(a => a.npc && !a.hidden && a.npc.name === n);

  // ---------- 第一次带谁回来：杂役站到跟前说 ----------
  const okAt = (x, y) => { try { return canStand(world.map.T, x, y); } catch (e) { return false; } };
  function spot(p, dx, dy, used) {   // 叶孤星身边找一处站得下的地方
    for (let r = 0; r <= 120; r += 12) for (let k = 0; k < (r ? 12 : 1); k++) { const an = k / 12 * Math.PI * 2, x = p.x + dx + Math.cos(an) * r, y = p.y + dy + Math.sin(an) * r * .7;
      if (Math.hypot(x - p.x, (y - p.y) * 1.3) < 62 || used.some(q => Math.hypot(q[0] - x, (q[1] - y) * 1.3) < 58)) continue; if (okAt(x, y) && okAt(x, y - 10)) return [x, y]; }
    return null;
  }
  const look = (a, x) => { const l = x < a.x; a.face = l ? 'left' : 'right'; a.dir = l ? -1 : 1; const r1 = a._r135; if (r1) { r1.dir = a.dir; r1.mv = false; } };
  async function scene(L) {
    const l0 = world.locked, p = world.player, h0 = S.hud; world.locked = true; world.path = null; world.walkTarget = null; p.moving = false; S.hud = false;
    const names = HOUSE.filter(n => L.some(q => q[0] === n)), back = [], made = [], used = [], hold = []; let y0 = 0;
    try {
      await fadeOut(260);
      { const T = world.map.T, z = VZ(), lim = T.mh - H / z + 440 / z;   // 12-25：刚进院门就站在图的最底下，几个人全在对话框后头 → 往院里走几步再说话，同伴站在他身后
        if (p.y > lim) for (let y = lim; y > lim - 100; y -= 10) if (okAt(p.x, y)) { y0 = p.y; p.y = y; (world.followers || []).forEach((f, i) => { hold.push([f, f.follower, f._lc]); f.follower = null; f._lc = 1; /* 说话这会儿站住别跟，不然主循环又把他们拉回他脚后跟叠成一摞 */ const q = [[-46, -58], [46, -58], [0, -100]][i % 3]; if (okAt(p.x + q[0], y + q[1])) { f.x = p.x + q[0]; f.y = y + q[1]; } f.face = 'down'; f.moving = false; }); break; } }
      for (const a of world.followers || []) used.push([a.x, a.y]);
      const slots = [[-104, -22], [104, -22], [-150, 26], [150, 26]];
      names.forEach((n, i) => {
        const at = spot(p, slots[i][0], slots[i][1], used); if (!at) return; used.push(at);
        let a = live(n);
        if (a) { const q = a._q; back.push([a, a.x, a.y, a.talking, a.npc.job, a._act, q, q && q.st, q && q.oy]); if (q) { q.st = {}; q.oy = 0; } }   /* 手上的活先停下（劈柴、坐着歇的），站着说话 */
        else { const d = (TMAPS[ID].npcs || []).find(q => q.name === n && !q.q162) || (TMAPS[ID].npcs || []).find(q => q.name === n); if (!d) return; a = addActor('none', at[0], at[1], n, '#e8d7b0'); a.npc = Object.assign({}, d, { cond: undefined, route: null, r139: null, _r135day: 0, mark: () => false, talk: async () => {} }); a.h = d.h || 108; made.push(a); }
        a.x = at[0]; a.y = at[1]; a.moving = false; a.talking = true; if (a.npc) a.npc.job = null; a._act = null; look(a, p.x);
      });
      p.face = 'down'; await nap(60); await fadeIn(320);
      for (const [w, t] of L) { if (!w) { await narrate(t); continue; } const a = live(w); if (a) p.face = a.x < p.x ? 'left' : 'right'; await say(w, t); }
      await fadeOut(260);
    } catch (e) { console.warn('YARD1223', e); }
    finally {
      for (const [f, n, l] of hold) { f.follower = n; f._lc = l; }
      for (const [a, x, y, t, j, c, q, st, oy] of back) { if (q) { q.st = st; q.oy = oy; } a.x = x; a.y = y; a.talking = t; a.npc.job = j; a._act = c; if (a._s) a._s.path = null; }
      if (made.length) world.actors = world.actors.filter(a => !made.includes(a));
      if (y0) { world.trail = Array.from({ length: 61 }, (_, k) => [p.x, Math.min(p.y + k * 6, y0), 'up']); for (const f of world.followers || []) { const q = world.trail[Math.min(60, f.follower * 11)]; f.x = q[0]; f.y = q[1]; f.face = 'up'; } p.face = 'up'; }
      S.hud = h0; await fadeIn(260); world.locked = l0;
    }
  }
  function firstOf() {
    const s = ST(), P = party(), L = Y().first || {};
    for (const k of P) if (!s.first[k] && (L[k] || []).length) return [k, L[k]];
    if (P.length >= 2 && !s.first.full && (Y().full || []).length) return ['full', Y().full];
    return null;
  }
  // ---------- 进院偶尔一句 ----------
  function murmur() {
    const s = ST(), E = Y().enter || {}, P = party(), keys = !P.length ? ['solo'] : P.length >= 2 ? ['many', ...P] : P, pool = [];
    for (const k of keys) (E[k] || []).forEach((q, i) => { const a = q && q[1] && live(q[0]); if (a && s.last !== k + i) pool.push([k + i, a, q[1]]); });
    if (!pool.length || typeof window.mapBubble !== 'function') return false;
    const c = world.cam || { x: 0, y: 0 }, z = VZ(), on = pool.filter(q => q[1].x > c.x + 40 && q[1].x < c.x + W / z - 40 && q[1].y > c.y + 60 && q[1].y < c.y + H / z); if (!on.length) return false;
    const [id, a, t] = on[Math.floor(Math.random() * on.length)]; s.last = id; mapBubble(a, t, 2600 + [...t].length * 90); return true;
  }
  let tm = 0;
  function enter() {
    clearInterval(tm); if (story()) return; const s = ST(), t0 = performance.now(); s.n++; const chat = s.n % 3 === 1 || Math.random() < .3;
    tm = setInterval(async () => {
      if (world.mapName !== ID || performance.now() - t0 > 40000) return clearInterval(tm);
      if (performance.now() - t0 < 1500 || !free() || story()) return;
      const q = firstOf(); if (q) { clearInterval(tm); ST().first[q[0]] = 1; await scene(q[1]); return; }
      if (!chat || murmur() !== false) clearInterval(tm);
    }, 400);
  }

  // ---------- 点杂役说话 ----------
  const QK = { 侍女青禾: 'maid1', 侍女小桃: 'maid2', 小厮阿福: 'servant', 松伯: 'steward' };
  const busyQ = n => { try { const m = typeof n.mark === 'function' ? n.mark.call(n) : n.mark; if (m) return true; if (window.R162 && R162.questTalk && R162.questTalk(QK[n.name])) return true; } catch (e) {} /* 12-25：《青竹小记》的支线这一步要找他，先说支线（原来要先听完四五句招呼才轮到） */ const sq = F().sq || {};
    return (window.SQ_DEFS || []).some(q => { const s = sq[q.id] || { s: 0 }; return s.s === 1 && ((q.target && q.target[0] === world.mapName && q.target[1] === n.name) || (q.giver && q.giver[0] === world.mapName && q.giver[1] === n.name)); }); };
  function pick(name) {
    const D = (Y().talk || {})[name] || {}, E = Y().enter || {}, P = party(), s = ST(), keys = P.length >= 2 ? ['many', ...P] : P;
    for (const k of keys) { const L = (D[k] || []).concat((E[k] || []).filter(q => q[0] === name).map(q => [['@', q[1]]])); for (const q of L) { const id = name + '/' + q[0][1].slice(0, 12); if (!s.seen[id]) return [id, q]; } } return null;
  }
  function wrap(n) {
    if (!n || n._yard1223 === n.talk || !HOUSE.includes(n.name)) return; const o = n.talk;
    const fn = async function () { try { if (!story() && !busyQ(n)) { const q = pick(n.name); if (q) { ST().seen[q[0]] = 1; for (const [w, t] of q[1]) { if (w) await say(w === '@' ? n.name : w, t); else await narrate(t); } return true; } } } catch (e) { console.warn('YARD1223', e); }
      if (typeof o === 'function') return o.apply(this, arguments); for (const l of Array.isArray(o) ? o : [o]) if (l) await say(n.name, l); };
    n.talk = fn; n._yard1223 = fn;
  }
  tileSetMap = (o => function (name) { const from = world && world.mapName, r = o.apply(this, arguments);
    try { if (/^qingzhu_/.test(name)) for (const a of world.actors || []) if (a.npc) wrap(a.npc);
      if (name === ID && !/^qingzhu_(room|kitchen|steward|servant)|^tj_room$/.test(from || '')) enter(); else if (name !== ID) clearInterval(tm); } catch (e) { console.warn('YARD1223', e); }
    return r; })(tileSetMap);
  window.YARD1223 = { party, firstOf, pick, enter, murmur, scene };
})();
