// ================= R635 · 第四章末反派插叙「荒魂山脉 · 魂灯殿」搬上地图（原来黑屏 + 代码画七个光点；清点报告 J5）。只进测试版 =================
// 地图 r635_hall（Codex 魂灯殿夜景 1600×1000）；七盏魂灯各自冥火循环，第 4 盏「熄灭」24 帧后接余烟循环；
// 神秘人（???，不露脸）背影 48 帧呼吸，说「有意思」时抬手 16 帧（末帧保持）。做法同 r634_study.js。
(function () {
  const V = '?v=1'; let M = null; const IMR = {};
  const img = p => { let im = IMR[p]; if (!im) { im = IMR[p] = new Image(); im.src = 'r635/' + p + V; } return im.complete && im.naturalWidth ? im : null; };
  const reg = (k, p) => { img(p); const im = IMR[p]; if (im.complete && im.naturalWidth) IMG[k] = im; else im.addEventListener('load', () => { IMG[k] = im; }); };
  const ST = { clip: 'breath', t0: 0, lamp4: 'lit', l0: 0 };
  fetch('r635/meta.json' + V).then(r => r.json()).then(j => { M = j;
    const objs = j.objs.map(([x, y, w, h, fy, f]) => { const k = 'r635_' + f; reg(k, f + '.webp'); return { id: 'r635_ov', uid: k, img: k, x, y, w, h, sy: fy, flat: false, flip: false, noBlock: true, noPre: true }; });
    const [fx, fy] = j.feet; objs.push({ id: 'r635_fig', uid: 'r635_fig', img: 'r635_fig', x: fx - 96, y: fy - 162, w: 192, h: 192, sy: fy, flat: false, flip: false, noBlock: true, noPre: true });
    IMG.r635_fig = IMG.r635_fig || new Image(1, 1); reg('r635_base', 'base.webp');
    ['breath.webp', 'raise.webp', 'shadow.webp'].concat(j.lamps.map(l => l.k + '.jpg')).forEach(img);
    TMAPS.r635_hall = { title: '荒魂山脉 · 魂灯殿', name: 'r635_hall', indoor: true, leaves: false, chests: [], npcs: [], start: [800 / 64 - .5, 980 / 64 - .8],
      baked: { ground: 'r635_base', w: j.w, h: j.h, cs: 40, cols: j.cols, rows: j.rows, blocked: j.mask, objs }, exits: [] };
  }).catch(() => {});
  if (typeof drawBaked === 'function') drawBaked = (orig => function (o, now) {
    if (!o || o.uid !== 'r635_fig') return orig.apply(this, arguments);
    const t = performance.now() / 1000; let f = Math.floor((t - ST.t0) * 24);
    if (ST.clip === 'raise') f = Math.min(f, M.n.raise - 1); else f %= M.n.breath;   // 抬手末帧保持到切场
    const sh = img('shadow.webp'); if (sh) ctx.drawImage(sh, M.feet[0] + M.shadow.dx, M.feet[1] + M.shadow.dy);
    const im = img(ST.clip + '.webp'); if (im) ctx.drawImage(im, (f % 8) * 192, Math.floor(f / 8) * 192, 192, 192, o.x, o.y, 192, 192);
  })(drawBaked);
  function lampDraw() { const t = performance.now() / 1000, g = Math.floor(t * 24);
    for (const L of M.lamps) { let f;
      if (L.id === 4) { if (L.st !== ST.lamp4) continue; if (ST.lamp4 === 'extinguish') { f = Math.floor((t - ST.l0) * 24); if (f >= L.n) { ST.lamp4 = 'smoke'; ST.l0 = t; continue; } } else f = g % L.n; }
      else f = g % L.n;
      const a = img(L.k + '.jpg'); if (a) ctx.drawImage(a, (f % 8) * L.w, Math.floor(f / 8) * L.h, L.w, L.h, L.x, L.y, L.w, L.h); } }
  async function play(lines) {
    try { window.MAP_EXTRA_READY && MAP_EXTRA_READY('r635_hall'); } catch (e) {}   // 12-23：图被 r649 省内存名单扣着，先放行，不然等满 15 秒黑屏再退回旧画面
    for (let i = 0; i < 150 && !(M && TMAPS.r635_hall && IMG.r635_base && img('breath.webp')); i++) await sleep(100);
    if (!(M && TMAPS.r635_hall && IMG.r635_base && img('breath.webp'))) return false;
    tileSetMap('r635_hall', 800 / 64 - .5, 900 / 64 - .8, 'up'); S.scene = drawMap; S.hud = false; world.locked = true;
    const pl = world.player, ha = pl.alpha; pl.alpha = 0; (world.followers || []).forEach(f => f.alpha = 0);
    world.camFocus = [800, 470]; ST.clip = 'breath'; ST.t0 = performance.now() / 1000; ST.lamp4 = 'lit';
    const fx = addFx({ life: 1e9, layer: 2, draw(f) { if (world.mapName !== 'r635_hall') { f.t = f.life; return; } const cm = world.cam || { x: 0, y: 0 }, z = typeof VZ === 'function' ? VZ() : 1;
      ctx.save(); if (z !== 1) ctx.scale(z, z); ctx.translate(-Math.round(cm.x), -Math.round(cm.y)); ctx.globalCompositeOperation = 'lighter'; lampDraw(); ctx.restore(); } });
    await fadeIn(800);
    await lines({ out: () => { ST.lamp4 = 'extinguish'; ST.l0 = performance.now() / 1000; }, raise: () => { ST.clip = 'raise'; ST.t0 = performance.now() / 1000; } });
    await fadeOut(900);
    fx.life = 0; world.camFocus = null; pl.alpha = ha ?? 1; (world.followers || []).forEach(f => f.alpha = 1);
    return true;
  }
  window.R635 = { play };
})();
