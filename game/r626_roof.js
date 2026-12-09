// ================= R626/04 · 第二章末「同一时刻，苍月城」：林雪立在城主府屋檐上（原来是黑屏 + 立绘，作者 11-11 要苍月的插画剧情都搬到地图上演）。只进测试版 =================
// 地图：m_cy_manor（临水环院），正堂屋顶前檐。林雪 12 帧衣袂循环（224×240，脚底 112,232，缩放 95/224，每帧 120ms），画在建筑之上。
(function () {
  const V = '?v=1', ROOF = { x: 1280, y: 300 };   // 正堂前檐上站的位置（世界坐标）
  let im = null; const load = () => { if (!im) { im = new Image(); im.src = 'r626/linxue_roof.webp' + V; } return im.complete && im.naturalWidth ? im : null; };
  setTimeout(load, 2500);
  async function play(lines) {
    load(); for (let i = 0; i < 150 && !load(); i++) await sleep(100); if (!load() || !TMAPS.m_cy_manor) return false;
    if (window.SET_TOD) SET_TOD('night');
    tileSetMap('m_cy_manor', ROOF.x / 64 - .5, (ROOF.y + 700) / 64 - .8, 'up'); S.scene = drawMap; S.hud = false; world.locked = true;
    for (let i = 0; i < 80 && !IMG['r107g_cy_manor']; i++) await sleep(100);
    const pl = world.player, ha = pl.alpha; pl.alpha = 0; (world.followers || []).forEach(f => f.alpha = 0);
    const others = (world.actors || []).filter(a => a !== pl && !(world.followers || []).includes(a)).map(a => [a, a.alpha]); others.forEach(([a]) => a.alpha = 0);   // 夜里府中无人：家丁侍女先藏起来
    const hp = window.PORTALS_HIDE; window.PORTALS_HIDE = 1;
    world.camFocus = [ROOF.x, ROOF.y + 80];
    const fx = { life: 1e9, layer: 2, t: 0, draw(f) { if (world.mapName !== 'm_cy_manor') { f.t = f.life; return; } const g = load(); if (!g) return;
      const fr = Math.floor(performance.now() / 120) % 12, cm = world.cam || { x: 0, y: 0 }, z = typeof VZ === 'function' ? VZ() : 1, sc = 95 / 224 * 1.15;
      ctx.save(); if (z !== 1) ctx.scale(z, z); ctx.translate(-Math.round(cm.x), -Math.round(cm.y));
      ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(ROOF.x, ROOF.y - 2, 20, 6, 0, 0, 7); ctx.fill();
      ctx.drawImage(g, fr * 224, 0, 224, 240, ROOF.x - 112 * sc, ROOF.y - 232 * sc, 224 * sc, 240 * sc);
      // 月下一点冷光
      const gr = ctx.createRadialGradient(ROOF.x, ROOF.y - 60, 4, ROOF.x, ROOF.y - 60, 120); gr.addColorStop(0, 'rgba(190,220,255,.16)'); gr.addColorStop(1, 'rgba(190,220,255,0)'); ctx.fillStyle = gr; ctx.globalCompositeOperation = 'lighter'; ctx.fillRect(ROOF.x - 120, ROOF.y - 180, 240, 240);
      ctx.restore(); } };
    addFx(fx);
    await fadeIn(800);
    await lines();
    await fadeOut(800);
    fx.life = 0; world.camFocus = null; pl.alpha = ha ?? 1; (world.followers || []).forEach(f => f.alpha = 1); others.forEach(([a, al]) => a.alpha = al ?? 1); window.PORTALS_HIDE = hp;
    if (window.SET_TOD) SET_TOD('');
    return true;
  }
  window.R626ROOF = { play, ROOF };
})();
