// ================= FB1223 · 赤焰狼王延后、重做（作者 12-23 00:34 反馈第 5 条）=================
// 作者：「把妖狼的等级提高，延后到林雪入队以后再去打。加强难度……P2、P3 阶段，对标万妖塔的 Boss。重新设计妖狼的技能。」
//   · 林雪入过队，狼王才在陨星坑里露面；小厮阿福 / 守夜弟子来报、悬赏榜那一条也都跟着延后（r1219lx/lxwolf.js、r1219xs/bounty.js 读 WOLF1223.open）。
//   · 林雪入队之前，坑边换成一群普通妖狼（三只，跟着主角等级走），打赢给的材料和原来打狼王一样；四象剑坪的剑光照旧在这时候亮。
//   · 狼王 7 级 → 17 级（林雪入队时主角多半十六七级），三段：
//       一段 扑咬：三手一嚎，嚎完那一扑（赤焰扑）要防御，扑空喘息。
//       二段（七成血起）鬃火：爪子带火，没防住的人会被点着（每轮掉血，那人防御一次或祭回春就灭）；隔两手来一次「赤焰燎野」，全队防御。
//       三段（三成血起）衔星：仰天长嚎召陨星，嚎的那一回合全队防御，砸完趴下喘，趁机猛打。
//   · 三段的本体、变身、招式全是 Codex R1043 手绘帧（r1224wolf/，WOLFART 负责画和播）；那边没载到时退回老图老特效（下面 plain）。
//   · 首领提速（r684）给它加的那几手，只出当前阶段的普通扑击，不碰蓄力 → 大招这个来回；亮招名以后等我方每人都动过一手再落。
// 老存档已经打赢过狼王的不受影响。关掉：网址加 ?wolf1223off
(() => {
  'use strict';
  if (window.WOLF1223 || new URLSearchParams(location.search).has('wolf1223off') || !window.R388 || !window.R370_AI || !window.R370_H || !TMAPS.tj_luoxing) return;
  const ID = 'tj_luoxing', y = R388.y, F = () => (S.flags = S.flags || {}), AI = R370_AI, H = R370_H;
  const open = () => { const f = F(); return !!(f.yw_xingwolf || (f.met && f.met.linxue) || (S.party || []).some(k => /linxue/.test(k)) || f.ch4 || (f.ly || 0) >= 1); };
  // ---------- 狼王 ----------
  { const c0 = y.cond; y.cond = () => open() && (!c0 || c0()); }
  Object.assign(y, { lv: 17, hp: 9500, atk: 205, def: 30, spd: 17, exp: 620, gold: 480,
    tip: '它仰头长嚎的那一回合，全队防御。鬃毛烧起来以后，被点着的人防御一次就能把火压灭。砸完、扑完它会趴下喘，那是下重手的时候。' });
  const PACK = (y.extra || []).slice();   // 原来打赢狼王给的那一份 → 现在由妖狼群给
  y.extra = PACK.filter(id => id !== 'q_sha' && id !== 'p_small').concat(['q_jing', 'q_jing', 'q_jing', 'p_big', 'p_big']);
  y.after = async () => { await say('星旋', '它肩上那两块星晶你收好，是打好东西的料。这一桩本神仙给你记上，回头到玉佩里来交。'); };
  const quake = (t, c, z) => { H.big(t, c, z || 66); S.shake = 16; };
  const put = P => { if (P._burn > 0) { P._burn = 0; floatText(P.x, P.y - P.h - 24, '火压灭了', '#9fd3ff', 30); } };
  const light = (P, n) => { P._burn = Math.max(P._burn || 0, n); floatText(P.x, P.y - P.h - 30, '点着了 · 防御可灭', '#ff8a3a', 32); };
  function meteor(P, i) { const sx = P.x - 300 - i * 30, sy = -140, tx = P.x, ty = P.y - P.h * .35, rot = Math.atan2(ty - sy, tx - sx) - Math.PI / 2;
    try { fx('fx4_meteor', { loop: true, life: .34, layer: 2, ax: .5, ay: .86, x: k => sx + (tx - sx) * k * k, y: k => sy + (ty - sy) * k * k, rot, scale: .72, alpha: 1.5 }); } catch (e) {}
    setTimeout(() => { try { fx('fx3_burst_red', { x: tx, y: P.y - P.h * .3, scale: 1.25, alpha: 1.4 }); S.shake = 20; playSnd('sfx_boom', .7); } catch (e) {} }, 330); }
  const plain = async (e, b) => {
    // 身上还烧着的先掉一口血；那一轮选了防御的，火就灭了
    for (const P of H.heroes(b)) if (P._burn > 0) { if (P.buffs && P.buffs.def) { put(P); continue; } P._burn--; const d = Math.max(1, Math.round(P.maxhp * .05)); P.hp = Math.max(1, P.hp - d); floatText(P.x, P.y - P.h * .8, '灼烧 −' + d, '#ff8a3a', 34); }
    const k = e.hp / e.maxhp; e._ph = e._ph || 1;
    if (e._ph === 1 && k < .7) { e._ph = 2; e._charge = null; e._t = 0; quake('鬃火焚身', '#ff7a3a'); try { playSnd('sfx_charge'); for (const [dx, dy, s] of [[0, .5, 1.5], [-90, .3, 1], [80, .35, 1.1]]) fx('fx3_burst_red', { x: e.x + dx, y: e.y - e.h * dy, scale: s, alpha: 1.4 }); } catch (er) {} S.flash = .4; S.flashColor = '#ff7a2a'; e.atk = Math.round(e.atk * 1.1); e.spd += 2; await sleep(1100); return true; }
    if (e._ph === 2 && k < .3) { e._ph = 3; e._t = 0; e._charge = null; quake('衔星陨', '#ffd27a', 78); try { playSnd('sfx_charge'); fx('fx4_star_red', { x: e.x + 30, y: e.y - e.h * 1.05, life: 1.1, layer: 2, scale: q => .5 + q * .9, alpha: q => 1.4 * (1 - q * .5) }); } catch (er) {} S.flash = .5; S.flashColor = '#ffb050'; e.atk = Math.round(e.atk * 1.08); await sleep(900); return H.charge(e, '它仰天长嚎，天上有东西应声落下来——全队防御！'); }
    const t = e._t = (e._t == null ? 0 : e._t + 1), hs = H.heroes(b), rnd = () => hs[Math.floor(Math.random() * hs.length)];
    if (e._ph === 3) {
      if (e._charge) { e._charge = null; H.big('陨星坠', '#ffcf6a', 74); await dimTo(.45, 220); H.heroes(b).forEach((P, i) => setTimeout(() => meteor(P, i), i * 170)); await sleep(360 + hs.length * 170);
        b._aoe = 1; try { for (const P of H.heroes(b)) { let { d, crit } = dmgCalc(e, P, 1.75, .05); const g = H.guard(P); applyDamage(P, Math.round(d * g), crit); if (P.alive && g === 1) light(P, 2); } } finally { b._aoe = 0; } await sleep(600); await dimTo(0, 220); await H.tired(e); e._t = -1; return true; }
      if (t % 3 === 2) return H.charge(e, '它又仰起头长嚎——全队防御！');
      const P = rnd(), g0 = P.buffs && (P.buffs.def || P.buffs.shield); await H.strike(e, b, P, null, 1.1, 'fx3_claw_red'); if (P.alive && !g0 && Math.random() < .5) light(P, 2); return true;
    }
    if (e._ph === 2) {
      if (e._charge) { e._t = -1; return H.aoe(e, b, '赤焰燎野', 'fx3_burst_red', 1.3, '#ff7a3a', (P, g) => { if (!g) light(P, 3); }); }
      if (t % 3 === 2) return H.charge(e, '它鬃毛上的火越烧越高——「赤焰燎野」，全队防御！');
      const P = rnd(), g0 = P.buffs && (P.buffs.def || P.buffs.shield); await H.strike(e, b, P, null, 1.05, 'fx3_claw_red'); if (P.alive && !g0) light(P, 2); return true;
    }
    if (e._charge) { e._charge = null; const P = hs.slice().sort((a, c) => c.hp - a.hp)[0]; await H.strike(e, b, P, '赤焰扑', 2, 'fx3_burst_red'); S.shake = 18; await H.tired(e); e._t = -1; return true; }
    if (t % 4 === 3) return H.charge(e, '它仰头长嚎，浑身的火往上窜——这一扑要防御！');
    return false;
  };

  // ---------- 新画的打法（WOLFART）----------
  Object.assign(y, { bpos: [332, 632] });
  const T = Object.assign({ bite: 1, leap: 3.2, strike: 1.05, wave: 3.2, meteor: 3.8 }, window.WOLF1223_TUNE || {});
  const snd = (n, v = 1) => { try { playSnd(n, v); } catch (e) {} };
  const hit = (e, P, m, cr = .05) => { if (!P || !P.alive) return 0; const { d, crit } = dmgCalc(e, P, m, cr), g = H.guard(P); applyDamage(P, Math.round(d * g), crit); return g; };
  const rndOf = L => L[Math.floor(Math.random() * L.length)], extra = () => { try { return !!(window.R684 && R684.dbg().INFREE > 0); } catch (e) { return false; } };
  // 亮出招名，等我方每人（刚被控住的也算）都能动一手，大招再落
  function warn(e, name) {
    e._told = 1; e._charge = '「' + name + '」，' + (e._ph === 1 ? '' : '全队') + '防御！'; const hs = H.heroes(battle), R = e._r684, sp = e.spd || 17;
    const t = Math.max(...hs.map(u => (100 - Math.min(100, u.gauge || 0)) / Math.max(1, u.spd || 1))) * 1.1;
    e.gauge = Math.min(e.gauge || 0, 100 - t * sp); if (R) { R.xg = Math.min(R.xg || 0, 99 - t * sp * Math.max(0, (R.k || 1) - 1)); R.sinceBig = 9; } }
  async function rise(e, A) { const p = e._wPant; if (!p) return; e._wPant = null; await A.play(e, p.a, { to: p.to }); A.rest(e); }   // 趴着喘完先站起来
  const pant = (e, A, a, up, to) => { A.loop(e, a, to); e._wPant = { a: up, to }; e._break = 2; snd('sfx_boom', .35); };
  async function swipe(e, b, A) {   // 普通一下：一段扑咬，二段起带火扑击
    const P = rndOf(H.heroes(b)); if (!P) return; e._sw = (e._sw || 0) + 1; const f2 = e._ph > 1, to = [P.x, P.y];
    await A.play(e, f2 ? '09_strike' : '02_bite', { to, ev: { [f2 ? 6 : 7]: () => snd('sfx_wind', .7), 12: () => { snd('sfx_claw', .9); S.shake = 9; const g = hit(e, P, f2 ? T.strike : T.bite); if (g === 1 && P.alive && (e._ph === 2 || e._ph === 3 && Math.random() < .5)) light(P, 2); } } }); A.rest(e); }
  // 变身各占它一个回合：先站起来，画面压暗，播完再停一拍让人看清
  async function turn2(e, b, A) { e._ph = 2; e._sw = 0; e._charge = null; await rise(e, A); await A.prep('07_ignite'); A.want('08_idle'); await dimTo(.35, 260);
    await A.play(e, '07_ignite', { ev: { 3: () => snd('sfx_charge'), 11: () => { quake('鬃火焚身', '#ff7a3a', 74); snd('sfx_wolf_howl', .9); /* 先亮招名：R1235 跟着招名放新吼声，它响了老的这声就不出 */ }, 15: () => { snd('sfx_boom', .7); S.shake = 16; } } });
    A.phase(e, 2); A.rest(e); e.atk = Math.round(e.atk * 1.1); e.spd += 2; await sleep(800); await dimTo(0, 300); }
  async function howl(e, A) {   // 长嚎：起势 → 循环，嚎到它下一回合
    await A.play(e, '14_lift', { ev: { 13: () => { snd('sfx_wolf_howl', 1); S.shake = 10; } } }); A.loop(e, '15_summon'); warn(e, '陨星坠'); }
  async function turn3(e, b, A) { e._ph = 3; e._sw = 0; e._charge = null; await rise(e, A); await A.prep('12_split'); A.want('13_idle'); await dimTo(.45, 260);
    await A.play(e, '12_split', { ev: { 3: () => snd('sfx_charge'), 10: () => { snd('sfx_crit', .8); quake('衔星陨', '#ffd27a', 80); }, 14: () => { snd('sfx_boom', .8); S.shake = 18; } } });
    A.phase(e, 3); A.rest(e); e.atk = Math.round(e.atk * 1.08); await sleep(800); await dimTo(0, 300); await howl(e, A); }
  async function act(e, b) {
    const A = window.WOLFART, free = extra(), k = e.hp / e.maxhp; e._ph = e._ph || 1;
    if (!free) for (const P of H.heroes(b)) if (P._burn > 0) { if (P.buffs && P.buffs.def) { put(P); continue; } P._burn--; const d = Math.max(1, Math.round(P.maxhp * .05)); P.hp = Math.max(1, P.hp - d); floatText(P.x, P.y - P.h * .8, '灼烧 −' + d, '#ff8a3a', 34); }
    if (e._ph === 1 && k < .7) { await turn2(e, b, A); return true; }
    if (e._ph === 2 && k < .3) { await turn3(e, b, A); return true; }
    if (free) { if (e._charge || e._break > 0 || e._wPant) return true; await swipe(e, b, A); return true; }
    if (e._break > 0) { e._break--; if (e._break > 0) { await sleep(500); return true; } }
    await rise(e, A);
    const hs = H.heroes(b), told = e._told; e._told = 0;
    if (told && !e._charge) { A.rest(e); e._sw = 0; await swipe(e, b, A); return true; }   // 蓄着的招被打断：这一手只剩普通扑击
    if (e._charge) { e._charge = null; e._sw = 0; const L = b.heroes || [b.P];
      if (e._ph === 1) { const P = hs.slice().sort((a, c) => c.hp - a.hp)[0], to = [P.x, P.y]; H.big('赤焰扑', '#ffb04a', 66);
        await A.play(e, '04_leap', { to, ev: { 9: () => { snd('sfx_wind'); S.shake = 8; }, 16: () => { snd('sfx_hit_heavy'); snd('sfx_boom', .5); S.shake = 18; hit(e, P, T.leap, 0); } } }); pant(e, A, '05_pant', '06_recover', to); await sleep(400); return true; }
      const all = (m, n) => i => { const P = L[i]; if (!P || !P.alive) return; b._aoe = 1; try { const g = hit(e, P, m, 0); if (g === 1 && P.alive) light(P, n); } finally { b._aoe = 0; } };
      if (e._ph === 2) { const h = all(T.wave, 3); H.big('赤焰燎野', '#ff7a3a', 74);
        await A.play(e, '11_wave', { ev: { 7: () => { snd('sfx_beam', .8); S.shake = 10; }, 13: () => { snd('sfx_boom', .6); S.shake = 14; h(0); }, 16: () => { S.shake = 12; h(1); }, 18: () => { S.shake = 14; h(2); } } }); A.rest(e); e._break = 2; await sleep(300); return true; }
      const h = all(T.meteor, 2), fall = i => () => { snd('sfx_rock', 1); snd('sfx_boom', .6); S.shake = 20; h(i); }; H.big('陨星坠', '#ffcf6a', 78); await dimTo(.4, 200);
      await A.play(e, '16_meteors', { ev: { 1: () => snd('sfx_beam', .7), 8: fall(1), 13: fall(0), 18: fall(2) } }); await dimTo(0, 240); pant(e, A, '17_pant', '18_rise'); await sleep(400); return true; }
    // 扑够几手就蓄大招（提速多出来的那几手也算）：一段三手，二段两手，三段一手
    if ((e._sw || 0) >= (e._ph === 1 ? 3 : e._ph === 2 ? 2 : 1)) {
      if (e._ph === 3) { await howl(e, A); return true; }
      const a = e._ph === 1 ? '03_charge' : '10_flare'; await A.play(e, a, { mode: 'hold', ev: { 9: () => { snd(e._ph === 1 ? 'sfx_wolf_howl' : 'sfx_charge', .9); S.shake = 8; } } }); warn(e, e._ph === 1 ? '赤焰扑' : '赤焰燎野'); return true; }
    await swipe(e, b, A); return true;
  }
  AI.xingwolf = plain;
  if (typeof startBattle === 'function') startBattle = (o => function (cfg) { const r = o.apply(this, arguments);
    try { if (cfg && cfg.yw === 'xingwolf' && battle && window.WOLFART) for (const u of battle.enemies) if (WOLFART.on(u)) {
      const mine = async (e, b) => { if (!extra()) e.turn = (e.turn || 0) + 1; try { return await act(e, b); } catch (er) { console.warn('WOLF act', er); e._wPant = null; WOLFART.rest(e); return true; } };
      Object.defineProperty(u, 'ai', { configurable: true, get: () => mine, set() {} }); } } catch (e) { console.warn('WOLF1223 battle', e); } return r; })(startBattle);

  // ---------- 林雪入队之前：坑边一群普通妖狼 ----------
  const here = () => world && world.mapName === ID && !open() && !F().fb1_pack;
  const AT = () => { const [x, yy] = y.pos; return [[x, yy], [x - 92, yy + 34], [x + 88, yy + 40]]; };
  const IM = {};
  function wolf(x, yy, Ht, right, t, ph) {
    const m = MOB_DB.wolf, V = window.VSPRITES && VSPRITES[m.key]; ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x, yy, Ht * .42, Ht * .1, 0, 0, 7); ctx.fill(); ctx.restore();
    if (V) { let im = IM[V.id]; if (!im) { im = IM[V.id] = new Image(); im.src = 'rig/' + V.id + '.webp' + (window.RIG_VER && RIG_VER[V.id] ? '?v=' + RIG_VER[V.id] : ''); } if (!im.complete || !im.naturalWidth) return;
      const mt = V.meta, L = mt.idleEnd + 1, k = Math.floor(t * 8 + ph) % (L * 2 - 2 || 1), f0 = k < L ? k : L * 2 - 2 - k, f = mt.map ? mt.map[f0] : f0, sc = Ht / mt.fh;
      ctx.save(); ctx.translate(x, yy); if (right) ctx.scale(-1, 1); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, (f % mt.cols) * mt.fw, Math.floor(f / mt.cols) * mt.fh, mt.fw, mt.fh, -mt.footX * sc, -mt.footY * sc, mt.fw * sc, mt.fh * sc); ctx.restore(); return; }
    if (IMG[m.key] || (window.RIG_MAP && RIG_MAP[m.key])) drawSprite(m.key, x, yy, Ht, right, 1, '#a33', '');
  }
  if (typeof tileAmbientHigh === 'function') tileAmbientHigh = (o => function () { const r = o.apply(this, arguments);
    try { if (here() && !battle) { const p = world.player, t = performance.now() / 1000; AT().forEach(([x, yy], i) => wolf(x, yy, 104, p && p.x > x, t, i * 5)); } } catch (e) {} return r; })(tileAmbientHigh);
  async function pack() {
    const f = F(), h = S.hero, lv = Math.max(8, Math.min(12, (h.lv || 9)));
    world.locked = true; world.path = null; world.walkTarget = null; if (world.player) world.player.moving = false;
    try { playSnd('sfx_claw', .6); } catch (e) {} S.flash = .5; S.flashColor = '#ff8a3a'; await sleep(120); await fadeOut(200);
    const ens = [0, 1, 2].map(() => { const e = makeEnemy('wolf', 0); e.name += ' Lv' + lv; e.lv = lv; e._type = 'wolf'; e.hp = e.maxhp = 300 + (lv - 8) * 30; e.atk = 34 + (lv - 8) * 3; e.def = 8; return e; });   // 三只加起来和原来那头狼王差不多耐打，别一剑清场
    const pr = startBattle({ title: '落星坡 · 妖狼群', bg: 'bg_night', enemies: ens, exp: 280, gold: 120, flee: true }); await fadeIn(240); const win = await pr; S.scene = drawMap;
    if (win === true) { f.fb1_pack = 1; f.r544_lit = 1; const cnt = {}; for (const id of PACK) if (ITEM_DB[id]) cnt[id] = (cnt[id] || 0) + 1; const g = Object.entries(cnt); for (const [id, n] of g) addItem(id, n);
      if (window.itemGet && g.length) await itemGet(g.map(([id, n]) => ({ icon: 'item:' + id, name: ITEM_DB[id].name, count: '×' + n, desc: ITEM_DB[id].desc })), '打退 妖狼群'); try { saveGame(); } catch (e) {} }
    else if (win !== 'flee') { partyRevive(.3); if (world.player) world.player.y += 150; toast('败下阵来……狼群没有追。养好伤再来', 2600); } else if (world.player) world.player.y += 110;
    world.locked = false;
  }
  let ask = 0;
  if (typeof tileMobs === 'function') tileMobs = (o => function (dt, T, free) { const r = o.apply(this, arguments);
    try { if (here() && !battle) { const p = world.player, [x, yy] = y.pos, d = Math.hypot(p.x - x, p.y - yy); for (const a of world.mobs || []) if (Math.hypot(a.x - x, a.y - yy) < 230) { a.tx = a.home[0]; a.ty = a.home[1]; if (Math.hypot(a.home[0] - x, a.home[1] - yy) < 260) a.hidden = true; }
        if (d > 250) ask = 0; if (free && !world.locked && !dialog && !choice && d < 140 && !ask) { ask = 1; world.locked = true; world.path = null; p.moving = false; (async () => { try { const c = await choose('落星坡 · 三只妖狼守着陨星坑', ['打', '先不打']); if (c === 0) await pack(); } finally { world.locked = false; } })(); } } } catch (e) { console.warn('WOLF1223', e); }
    return r; })(tileMobs);

  window.WOLF1223 = { open, pack, PACK, y, here, T };
})();
