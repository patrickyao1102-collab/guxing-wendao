// ================= FB1223 · 赤焰狼王延后、重做（作者 12-23 00:34 反馈第 5 条）=================
// 作者：「把妖狼的等级提高，延后到林雪入队以后再去打。加强难度……P2、P3 阶段，对标万妖塔的 Boss。重新设计妖狼的技能。」
//   · 林雪入过队，狼王才在陨星坑里露面；小厮阿福 / 守夜弟子来报、悬赏榜那一条也都跟着延后（r1219lx/lxwolf.js、r1219xs/bounty.js 读 WOLF1223.open）。
//   · 林雪入队之前，坑边换成一群普通妖狼（三只，跟着主角等级走），打赢给的材料和原来打狼王一样；四象剑坪的剑光照旧在这时候亮。
//   · 狼王 7 级 → 17 级（林雪入队时主角多半十六七级），三段：
//       一段 扑咬：三手一嚎，嚎完那一扑（赤焰扑）要防御，扑空喘息。
//       二段（七成血起）鬃火：爪子带火，没防住的人会被点着（每轮掉血，那人防御一次或祭回春就灭）；隔两手来一次「赤焰燎野」，全队防御。
//       三段（三成血起）衔星：仰天长嚎召陨星，嚎的那一回合全队防御，砸完趴下喘，趁机猛打。
//   · 二段、三段的本体和变身等 Codex 画（下单文案在 t1222/反馈0107/给Codex_下单文案.md），眼下先用现成的蓄力 / 出手 / 喘息帧和手绘火焰、陨星特效。
// 老存档已经打赢过狼王的不受影响。关掉：网址加 ?wolf1223off
(() => {
  'use strict';
  if (window.WOLF1223 || new URLSearchParams(location.search).has('wolf1223off') || !window.R388 || !window.R370_AI || !window.R370_H || !TMAPS.tj_luoxing) return;
  const ID = 'tj_luoxing', y = R388.y, F = () => (S.flags = S.flags || {}), AI = R370_AI, H = R370_H;
  const open = () => { const f = F(); return !!(f.yw_xingwolf || (f.met && f.met.linxue) || (S.party || []).some(k => /linxue/.test(k)) || f.ch4 || (f.ly || 0) >= 1); };
  // ---------- 狼王 ----------
  { const c0 = y.cond; y.cond = () => open() && (!c0 || c0()); }
  Object.assign(y, { lv: 17, hp: 9000, atk: 153, def: 30, spd: 17, exp: 620, gold: 480,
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
  AI.xingwolf = async (e, b) => {
    // 身上还烧着的先掉一口血；那一轮选了防御的，火就灭了
    for (const P of H.heroes(b)) if (P._burn > 0) { if (P.buffs && P.buffs.def) { put(P); continue; } P._burn--; const d = Math.max(1, Math.round(P.maxhp * .05)); P.hp = Math.max(1, P.hp - d); floatText(P.x, P.y - P.h * .8, '灼烧 −' + d, '#ff8a3a', 34); }
    const k = e.hp / e.maxhp; e._ph = e._ph || 1;
    if (e._ph === 1 && k < .7) { e._ph = 2; e._charge = null; e._t = 0; quake('鬃火焚身', '#ff7a3a'); try { playSnd('sfx_charge'); for (const [dx, dy, s] of [[0, .5, 1.5], [-90, .3, 1], [80, .35, 1.1]]) fx('fx3_burst_red', { x: e.x + dx, y: e.y - e.h * dy, scale: s, alpha: 1.4 }); } catch (er) {} S.flash = .4; S.flashColor = '#ff7a2a'; e.atk = Math.round(e.atk * 1.1); e.spd += 2; await sleep(1100); return true; }
    if (e._ph === 2 && k < .3) { e._ph = 3; e._t = 0; e._charge = null; quake('衔星', '#ffd27a', 78); try { playSnd('sfx_charge'); fx('fx4_star_red', { x: e.x + 30, y: e.y - e.h * 1.05, life: 1.1, layer: 2, scale: q => .5 + q * .9, alpha: q => 1.4 * (1 - q * .5) }); } catch (er) {} S.flash = .5; S.flashColor = '#ffb050'; e.atk = Math.round(e.atk * 1.08); await sleep(900); return H.charge(e, '它仰天长嚎，天上有东西应声落下来——全队防御！'); }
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

  window.WOLF1223 = { open, pack, PACK, y, here };
})();
