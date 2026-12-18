// ================= R637 · 主线 NPC 八向行走（清点报告 S14：叶擎苍、张长老、林震山、苍月城主、蒙面人×3、苍月府兵、苍月侍女）。只进测试版 =================
// 图集同 walk8c（2016×1200，行 0–4 = 下/左下/左/左上/上，右侧镜像；第 0 列站立、1–8 列走路，每帧 160ms，脚底 112,232）。
// 按角色名（和 key）认人，画在 drawActorT 最外层；原来那张单图只在图集没到时兜底。
(function () {
  if (typeof drawActorT !== 'function') return;
  const V = '?v=1', IM = {}, OK = {};
  const load = id => { if (!IM[id]) { const im = IM[id] = new Image(); im.onload = () => { OK[id] = 1; }; im.src = 'r637/' + id + '.webp' + V; } return OK[id]; };
  const MASK = { n_xguard1: 'mengmianren', n_xguard2: 'mengmianren2', n_xguard3: 'mengmianren3' };
  const idOf = a => { const n = a.name || '', k = String(a.key || ''), m = world.mapName || '';
    if (n === '叶擎苍') return 'yeqingcang';
    if (n === '张长老' && !(a._f > 0)) return 'zhangzhanglao';   // 滑倒那几帧还用原来的图集
    if (n === '林震山') return 'linzhenshan';
    if (n === '苍月城主') return 'cangyuechengzhu';
    if (n === '蒙面人') return MASK[k] || 'mengmianren';
    if (n === '府兵' && /cy/.test(m)) return 'cangyuefubing';
    if (n === '侍女' && /cy/.test(m)) return 'cangyueshinv';
    return null; };
  const ROW = { down: [0, 0], downleft: [1, 0], left: [2, 0], upleft: [3, 0], up: [4, 0], downright: [1, 1], right: [2, 1], upright: [3, 1] };
  const DIRS = ['right', 'downright', 'down', 'downleft', 'left', 'upleft', 'up', 'upright'];
  drawActorT = (orig => function (a, now) {
    let id; try { id = a && !a.hidden && idOf(a); } catch (e) { id = null; }
    if (!id || !load(id)) return orig.apply(this, arguments);
    const s = a._r637 || (a._r637 = { dir: a.face === 'up' || a.face === 'left' || a.face === 'right' ? a.face : (a.dir === -1 ? 'left' : 'down'), px: a.x, py: a.y, t0: 0, mv: false, mt: 0, face: a.face });
    const dx = a.x - s.px, dy = a.y - s.py, ms = performance.now(); s.px = a.x; s.py = a.y;
    if (Math.hypot(dx, dy) > .05) { s.dir = DIRS[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8]; s.mt = ms; }
    else if (a.face !== s.face && a.face) s.dir = a.face === 'up' || a.face === 'left' || a.face === 'right' ? a.face : 'down';
    s.face = a.face;
    const mv = ms - s.mt < 140; if (mv && !s.mv) s.t0 = ms; s.mv = mv;
    const f = mv ? 1 + Math.floor((ms - s.t0) / 160) % 8 : 0, r = ROW[s.dir] || ROW.down, sc = 95 / 224 * ((a.h || 112) / 112);
    ctx.save(); ctx.globalAlpha *= a.alpha ?? 1; ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 24, 7, 0, 0, 7); ctx.fill();
    ctx.translate(a.x, a.y); if (r[1]) ctx.scale(-1, 1); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(IM[id], f * 224, r[0] * 240, 224, 240, -112 * sc, -232 * sc, 224 * sc, 240 * sc); ctx.restore();
  })(drawActorT);
  const enter = tileSetMap;
  tileSetMap = function () {
    const result = enter.apply(this, arguments);
    for (const a of world.actors || []) { const id = idOf(a); if (id) load(id); }
    return result;
  };
  R846Memory.onLeave(() => { R846Memory.purge(IM); for (const id in OK) delete OK[id]; });
})();
