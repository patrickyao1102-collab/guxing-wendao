// ================= R634 · 第一章末「当夜，宗主居所」：叶擎苍窗前夜望搬上地图（原来黑屏 + 旁白；清点报告 J4/S16）。只进测试版 =================
// 地图 r634_study（Codex 宗主居所书房夜景，1600×1120，40 像素格）；叶擎苍背影 48 帧呼吸 + 16 帧叹气（192 方、脚底 96,162）；灯与星光加色循环。
(function () {
  const V = '?v=1'; let M = null; const IMR = {};
  const reg = (k, p) => { img(p); const im = IMR[p]; if (im.complete && im.naturalWidth) IMG[k] = im; else im.addEventListener('load', () => { IMG[k] = im; }); };
  const img = p => { let im = IMR[p]; if (!im) { im = IMR[p] = new Image(); im.src = 'r634/' + p + V; } return im.complete && im.naturalWidth ? im : null; };
  fetch('r634/meta.json' + V).then(r => r.json()).then(j => { M = j;
    // 作者 12-23「书房里叶孤星可以穿到衣柜后面去」：圆博古架、屏风后面整片挡住，不再只挡柜脚那一条
    { const m = j.mask.split(''), box = (c0, r0, c1, r1) => { for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) m[r * j.cols + c] = '1'; }; box(33, 16, 37, 20); box(26, 19, 31, 23); j.mask = m.join(''); }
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
  // R794 · 书房独立使用 R787 的去光斑底层。00 已含在底图内，01–04 只覆盖圆窗。
  let layers, loading, story = false;
  function prepareCurtain() {
    if (window.R779Maps?.old) return;
    if (loading) return loading;
    loading = Promise.all(['day', 'night', 'light'].map(async name => {
      const scale = name === 'light' ? 2 : 1;
      const frames = await Promise.all(['base', '01', '02', '03', '04'].map(async (file, i) => {
        const im = new Image();
        im.src = 'r634/curtain794/' + name + '/' + file + '.png';
        await im.decode();
        if (im.naturalWidth * scale !== (i ? 480 : 1600) || im.naturalHeight * scale !== (i ? 608 : 1120))
          throw Error(im.src);
        return im;
      }));
      // 先回拼再整层绘制，避免夜间在局部帧上重复正片叠底。
      const canvas = document.createElement('canvas');
      canvas.width = frames[0].width; canvas.height = frames[0].height;
      const g = canvas.getContext('2d');
      g.drawImage(frames[0], 0, 0);
      const x = 560 / scale, y = 16 / scale, w = 480 / scale, h = 608 / scale;
      // 只留合帘局部，避免再常驻一整张底图。
      const closed = document.createElement('canvas');
      closed.width = w; closed.height = h;
      closed.getContext('2d').drawImage(canvas, x, y, w, h, 0, 0, w, h);
      frames[0] = closed;
      let last = 0;
      return frame => {
        if (frame !== last) {
          g.drawImage(frames[frame], x, y);
          last = frame;
        }
        return canvas;
      };
    })).then(([day, night, light]) => { layers = { day, night, light }; })
       .catch(e => console.warn('书房窗帘未就绪，沿用原景', e));
    window.IMG_GUARD?.bumpMatch?.(['r634/curtain794/']);
    return loading;
  }
  const curtain = { frame: 0, target: 0, start: 0, from: 0, night: false };
  function curtainFrame() {
    if (!layers) { prepareCurtain(); return null; }
    const c = curtain;
    if (c.room !== world.map.T) {
      c.room = world.map.T;
      c.frame = c.from = c.target = 0;
    }
    const steps = Math.floor((performance.now() - c.start) / 85);
    c.frame = c.target ? Math.min(4, c.from + steps) : Math.max(0, c.from - steps);
    c.night = window.TOD?.() === 'night';
    c.ground = (c.night ? layers.night : layers.day)(c.frame);
    return c;
  }
  function interactive() {
    return world.mapName === 'r634_study' && curtain.room === world.map?.T && S.scene === drawMap &&
      !S.menu && !battle && !choice && !sysPanel && !S.fade &&
      (story ? !!dialog : !world.locked && !dialog);
  }
  function drawStudyLight(b, now) {
    if (curtain.night) {
      ctx.save();
      ctx.globalCompositeOperation = 'multiply';
      ctx.drawImage(layers.light(curtain.frame), 0, 0, b.w, b.h);
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(b.images[b.glow], 0, 0, b.w, b.h);
      ctx.restore();
    }
    // 章节独白没有地图 HUD，直接绘制同一只手，不往 HUD 队列积压提示。
    if (interactive()) window.SEARCH_HAND?.draw?.(919, 244 + Math.sin(now * 3) * 3, now,
      curtain.target ? '点一下 · 合帘' : '点一下 · 开帘', .84);
  }
  function onCurtain(e) {
    if (!interactive()) return false;
    const p = toLogical(e), z = VZ();
    const x = p.x / z + Math.round(world.cam?.x || 0), y = p.y / z + Math.round(world.cam?.y || 0);
    return ((x - 800) / 196) ** 2 + ((y - 231) / 190) ** 2 <= 1;
  }
  cv.addEventListener('mousemove', e => { if (onCurtain(e)) cv.style.cursor = 'pointer'; });
  // 圆窗内的触摸只开合窗帘，窗外仍由原有对话和行走逻辑处理。
  cv.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary || !onCurtain(e)) return;
    e.stopImmediatePropagation();
    curtain.from = curtain.frame;
    curtain.target = curtain.target ? 0 : 4;
    curtain.start = performance.now();
    window.SEARCH_HAND_PRESS?.();
  }, true);
  async function play(lines) {
    // R649 暂存了书房专用图片。独白先等人物就绪才切图，需要在进入地图前放行。
    for (let i = 0; i < 150 && !(M && TMAPS.r634_study && IMG.r634_base && img('breath.webp')); i++) {
      if (M) window.IMG_GUARD?.bumpMatch?.(['r634/']);
      await sleep(100);
    }
    if (!(M && TMAPS.r634_study && IMG.r634_base && img('breath.webp'))) return false;
    if (window.SET_TOD) SET_TOD('night');
    await Promise.all([window.R779Maps?.prepare('r634_study'), prepareCurtain()]);
    tileSetMap('r634_study', 800 / 64 - .5, 1000 / 64 - .8, 'up'); S.scene = drawMap; S.hud = false; world.locked = true;
    const pl = world.player, ha = pl.alpha; pl.alpha = 0; (world.followers || []).forEach(f => f.alpha = 0);
    // 独白时地名牌会停在窗前；镜头同时容纳圆窗、人物和下方对白。
    if (layers) world.banner = null;
    world.camFocus = [800, layers ? 346 : 470]; ST.clip = 'breath'; ST.t0 = performance.now() / 1000;
    const fx = addFx({ life: 1e9, layer: 2, draw(f) { if (world.mapName !== 'r634_study') { f.t = f.life; return; } const cm = world.cam || { x: 0, y: 0 }, z = typeof VZ === 'function' ? VZ() : 1, fr = Math.floor(performance.now() / 1000 * 24) % 48;
      ctx.save(); if (z !== 1) ctx.scale(z, z); ctx.translate(-Math.round(cm.x), -Math.round(cm.y)); ctx.globalCompositeOperation = 'lighter';
      if(!window.R779Maps?.get()) for (const e of M.fx) { const a = img(e.k + '.jpg'); if (a) ctx.drawImage(a, (fr % 8) * e.w, Math.floor(fr / 8) * e.h, e.w, e.h, e.x, e.y, e.w, e.h); }
      ctx.restore(); } });
    await fadeIn(800);
    story = true;
    try { await lines(() => { ST.clip = 'sigh'; ST.t0 = performance.now() / 1000; }); }
    finally { story = false; cv.style.cursor = ''; }
    await fadeOut(700);
    fx.life = 0; world.camFocus = null; pl.alpha = ha ?? 1; (world.followers || []).forEach(f => f.alpha = 1);
    if (window.SET_TOD) SET_TOD('');
    return true;
  }
  window.R634 = { play, curtainFrame, drawStudyLight };
})();
