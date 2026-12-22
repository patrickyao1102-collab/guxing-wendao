// R910 · 天剑宗四位 NPC 换 Codex 新画（作者 12-19 同意）。名字、台词、任务挂钩全不动，只换身体贴图。
// ① 天剑大殿 戒律长老：正面持戒尺待机（右侧，与左侧 r507 传功长老成对；身高 1.06 由 r1219height 标准表「大殿长老」管）
// ② 藏经阁一层 守阁长者：正面抱经提灯待机（1.00）
// ③ 藏经阁一层 抄经弟子：坐在自带书案后抄经（帧内含书案和坐凳；身高按「坐姿含案」0.72 不拉成站高）。挪到中间空地，书案给碰撞。
// ④ 云阶松径 下山采药的师妹：四向行走 + 站姿待机，照旧在云阶上走动
// 另：松风林道老松魈树根上的宝箱挪到树旁草地（内容、开没开过都保留）。
// 贴图：r1219npc/r910/（Codex R910 原图 1/2 缩小；单帧 164×240 / 行走 224×240，脚点 (82,235) / (112,235)）。
// 关掉：网址加 ?r910=old
(() => {
  if (window.R910 || typeof drawActorT !== 'function') return;
  if (new URLSearchParams(location.search).get('r910') === 'old') return;
  const IM = {};
  const img = k => { let im = IM[k]; if (!im) { im = IM[k] = new Image(); im.onload = () => { im._ok = 1; }; im.src = 'r1219npc/r910/' + k + '.webp?v=1'; } return im._ok ? im : null; };
  const IDLE = { fw: 164, fh: 240, fx: 82, fy: 235, n: 16, cols: 8, fps: 8 };
  const WALK = { fw: 224, fh: 240, fx: 112, fy: 235, n: 8, fps: 8 };
  const nm = n => String(n && n.name || '').replace(/\s/g, '');
  // 地图 → 名字 → 贴图
  const WHO = { tj_hall: { 戒律长老: 'jielv' }, tj_library: { 守阁长者: 'shouge', 抄经弟子: 'chaojing' }, tj_yunjie: { 下山采药的师妹: 'caiyao' } };
  const who = a => { const W = WHO[world.mapName]; return W && a && a.npc && !a.hidden && W[nm(a.npc)]; };
  const SC = .52;   // 和其他 NPC 同一基准（成片身高再由 r1219height 统一对齐）
  function shadow(a, rx) { ctx.fillStyle = 'rgba(0,0,0,.30)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, rx, rx * .32, 0, 0, 7); ctx.fill(); }
  drawActorT = (o => function (a, now) {
    const k = who(a); if (!k) return o.apply(this, arguments);
    const t = performance.now() / 1000 + ((a.x * .37) % 1);
    let im, S, col, row = 0, flip = false;
    if (k === 'caiyao') {
      let dx = (a.tx ?? a.x) - a.x, dy = (a.ty ?? a.y) - a.y;
      if (a._r910x != null && Math.hypot(a.x - a._r910x, a.y - a._r910y) > .2) { dx = a.x - a._r910x; dy = a.y - a._r910y; }
      a._r910x = a.x; a._r910y = a.y;
      if (a.moving && Math.abs(dx) + Math.abs(dy) > .01) {
        a._r910row = Math.abs(dx) > Math.abs(dy) * .8 ? (dx < 0 ? 1 : 2) : (dy < 0 ? 3 : 0);
        im = img('caiyao_walk'); S = WALK; col = Math.floor(t * S.fps) % S.n; row = a._r910row;
      }
    }
    if (!im) { im = img(k + '_idle'); S = IDLE; const f = Math.floor(t * S.fps) % S.n; col = f % S.cols; row = Math.floor(f / S.cols); }
    if (!im && k === 'chaojing') return;   // 12-22：坐着抄经的图还没载到时，原来会先画成站着的旧小人，又被按坐姿缩到 0.72，比别人矮一大截（作者点名）。没载到就先不画
    if (!im) return o.apply(this, arguments);
    ctx.save(); shadow(a, k === 'chaojing' ? 30 : 22);
    ctx.globalAlpha *= a.alpha ?? 1; ctx.translate(a.x, a.y); if (flip) ctx.scale(-1, 1); ctx.scale(SC, SC);
    ctx.drawImage(im, col * S.fw, row * S.fh, S.fw, S.fh, -S.fx, -S.fy, S.fw, S.fh); ctx.restore();
  })(drawActorT);
  for (const k of ['jielv_idle', 'shouge_idle', 'chaojing_idle', 'caiyao_idle', 'caiyao_walk']) img(k);

  // ---- 抄经弟子：挪到藏经阁一层中间偏左的空地（两盏落地灯之间、出口通道左侧），书案占地给碰撞 ----
  const SCRIBE = [688, 968], DESK = { l: -44, r: 44, t: -34, b: 6 };
  // ---- 松风林道：老松魈树根上的宝箱（r398 自动挑的点）挪到树右下方的草地 ----
  const CHEST_FROM = [420, 1988], CHEST_TO = [600, 2130];
  const ck = (m, c) => 'chest_' + m + '_' + c.c + '_' + c.r;
  if (typeof tileSetMap === 'function') tileSetMap = (orig => function (name) {
    try { if (name === 'tj_library') for (const n of TMAPS.tj_library?.npcs || []) if (nm(n) === '抄经弟子') { n.c = SCRIBE[0] / 64 - .5; n.r = SCRIBE[1] / 64 - .8; n.wander = false; } } catch (e) {}
    const r = orig.apply(this, arguments);
    try {
      if (world.mapName === 'tj_library') {
        const a = (world.actors || []).find(a => a.npc && nm(a.npc) === '抄经弟子' && !a.hidden), T = world.map && world.map.T;
        if (a && T && T.block) { const cs = T.cs || 64, c0 = T.c0 || 0;
          for (let y = a.y + DESK.t; y <= a.y + DESK.b; y += cs / 2) for (let x = a.x + DESK.l; x <= a.x + DESK.r; x += cs / 2) { const c = Math.floor(x / cs) - c0, rr = Math.floor(y / cs); if (T.block[rr] && c >= 0 && c < T.cols) T.block[rr][c] = 1; } }
      }
      if (world.mapName === 'tj_xiashan') {
        const M = TMAPS.tj_xiashan;
        for (const ch of M.chests || []) { if (!ch._r398 || ch._r910) continue;
          const x = (ch.c + .5) * 64, y = (ch.r + .8) * 64; if (Math.hypot(x - CHEST_FROM[0], y - CHEST_FROM[1]) > 60) continue;
          const old = ck('tj_xiashan', ch); ch.c = CHEST_TO[0] / 64 - .5; ch.r = CHEST_TO[1] / 64 - .8; ch._r910 = 1;
          const nk = ck('tj_xiashan', ch); if (S.flags && S.flags[old] && !S.flags[nk]) S.flags[nk] = S.flags[old];
          const w = (world.chests || []).find(w => Math.hypot((w.c + .5) * 64 - x, (w.r + .8) * 64 - y) < 2);
          if (w) { w.c = ch.c; w.r = ch.r; w.opened = !!(S.flags && S.flags[nk]); }
        }
        // 已经挪过（第二次进图）：开没开过照新键
      }
    } catch (e) { console.warn('R910', e); }
    return r;
  })(tileSetMap);
  window.R910 = { WHO, SCRIBE, CHEST_TO, img };
})();
