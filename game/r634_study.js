// ================= R634 · 第一章末「当夜，宗主居所」：叶擎苍窗前夜望搬上地图（原来黑屏 + 旁白；清点报告 J4/S16）。只进测试版 =================
// 地图 r634_study（Codex 宗主居所书房夜景，1600×1120，40 像素格）；叶擎苍背影 48 帧呼吸 + 16 帧叹气（192 方、脚底 96,162）；灯与星光加色循环。
(function () {
  const V = '?v=1'; let M = null; const IMR = {};
  const reg = (k, p) => { img(p); const im = IMR[p]; if (im.complete && im.naturalWidth) IMG[k] = im; else im.addEventListener('load', () => { IMG[k] = im; }); };
  const img = p => { let im = IMR[p]; if (!im) { im = IMR[p] = new Image(); im.src = 'r634/' + p + V; } return im.complete && im.naturalWidth ? im : null; };
  fetch('r634/meta.json' + V).then(r => r.json()).then(j => { M = j;
    const objs = j.objs.map(([x, y, w, h, fy, f, id]) => { const k = 'r634_' + f; reg(k, f + '.webp'); return { id: 'r634_ov', uid: k, img: k, x, y, w, h, sy: fy, flat: false, flip: false, noBlock: true, noPre: true }; });
    const [fx, fy] = j.feet; objs.push({ id: 'r634_father', uid: 'r634_father', img: 'r634_father', x: fx - 96, y: fy - 162, w: 192, h: 192, sy: fy, flat: false, flip: false, noBlock: true, noPre: true });
    IMG.r634_father = IMG.r634_father || new Image(1, 1);
    reg('r634_base', 'base.webp');
    ['breath.webp', 'sigh.webp', 'shadow.webp', 'fx0.jpg', 'fx1.jpg'].forEach(img);
    const en = j.entry || [800, 1100];
    TMAPS.r634_study = { title: '天剑宗 · 宗主居所 · 书房', name: 'r634_study', indoor: true, leaves: false, chests: [], npcs: [], start: [en[0] / 64 - .5, en[1] / 64 - .8],
      baked: { ground: 'r634_base', w: j.w, h: j.h, cs: 40, cols: j.cols, rows: j.rows, blocked: j.mask, objs }, exits: [] };
  }).catch(() => {});
  const ST = { clip: 'breath', t0: 0 };
  if (typeof drawBaked === 'function') drawBaked = (orig => function (o, now) {
    if (!o || o.uid !== 'r634_father') return orig.apply(this, arguments);
    const t = performance.now() / 1000; let clip = ST.clip, f = Math.floor((t - ST.t0) * 24);
    if (clip === 'sigh' && f >= M.n.sigh) { ST.clip = clip = 'breath'; ST.t0 = t; f = 0; }
    if (clip === 'breath') f %= M.n.breath;
    const sh = img('shadow.webp'); if (sh) ctx.drawImage(sh, M.feet[0] + M.shadow.dx, M.feet[1] + M.shadow.dy);
    const im = img(clip + '.webp'); if (im) ctx.drawImage(im, (f % 8) * 192, Math.floor(f / 8) * 192, 192, 192, o.x, o.y, 192, 192);
  })(drawBaked);
  async function play(lines) {
    for (let i = 0; i < 150 && !(M && TMAPS.r634_study && IMG.r634_base && img('breath.webp')); i++) await sleep(100);
    if (!(M && TMAPS.r634_study && IMG.r634_base && img('breath.webp'))) return false;
    if (window.SET_TOD) SET_TOD('night');
    tileSetMap('r634_study', 800 / 64 - .5, 1000 / 64 - .8, 'up'); S.scene = drawMap; S.hud = false; world.locked = true;
    const pl = world.player, ha = pl.alpha; pl.alpha = 0; (world.followers || []).forEach(f => f.alpha = 0);
    world.camFocus = [800, 470]; ST.clip = 'breath'; ST.t0 = performance.now() / 1000;
    const fx = addFx({ life: 1e9, layer: 2, draw(f) { if (world.mapName !== 'r634_study') { f.t = f.life; return; } const cm = world.cam || { x: 0, y: 0 }, z = typeof VZ === 'function' ? VZ() : 1, fr = Math.floor(performance.now() / 1000 * 24) % 48;
      ctx.save(); if (z !== 1) ctx.scale(z, z); ctx.translate(-Math.round(cm.x), -Math.round(cm.y)); ctx.globalCompositeOperation = 'lighter';
      for (const e of M.fx) { const a = img(e.k + '.jpg'); if (a) ctx.drawImage(a, (fr % 8) * e.w, Math.floor(fr / 8) * e.h, e.w, e.h, e.x, e.y, e.w, e.h); }
      ctx.restore(); } });
    await fadeIn(800);
    await lines(() => { ST.clip = 'sigh'; ST.t0 = performance.now() / 1000; });
    await fadeOut(700);
    fx.life = 0; world.camFocus = null; pl.alpha = ha ?? 1; (world.followers || []).forEach(f => f.alpha = 1);
    if (window.SET_TOD) SET_TOD('');
    return true;
  }
  window.R634 = { play };
})();
