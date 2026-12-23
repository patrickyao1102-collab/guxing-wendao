// ================= R507 · 守剑长老、传功长老换正面地图形象（只进测试版）=================
// 作者 11-30：悬剑旁那位长老「像随便套了个剑模、脸还是斜着的」，重要 NPC 要正面。Codex R507 照两人的对话立绘画了正面全身待机（16 帧循环），
//   守剑长老另有掐剑诀 D_raise / D_hold / D_lower（替换 R503 那版脸画错的 D）。
// · 守剑长老（演武广场 n_scholar）：作者 07:26「站到台阶上好奇怪，站到剑旁边一点点」→ 从石阶顶挪到悬剑右手边的台面上（不挡开阵时三人的站位）。
// · 传功长老（天剑大殿 teaching_elder）：以后兼技能导师，形象换成持书卷的白衣长老；测灵碑旁那个同名的拄拐老头（演武广场 c_b1）撤掉，传功长老只在大殿。
// 画法：接在 drawActorT 上，遇到这两位就画新帧（脚底对准原来的落脚点，高度照原来人物的高度），别的人不动。
(function () {
  if (typeof drawActorT !== 'function') return;
  const FW = 164, FH = 240;
  const IM = {}; const load = k => { if (IM[k] !== undefined) return IM[k]; IM[k] = null; const im = new Image(); im.onload = () => { IM[k] = im; }; im.src = 'r507/' + k + '.webp?v=1'; return null; };
  const WHO = { n_scholar: 'sj', teaching_elder: 'cg' };
  const SEQ = { idle: { n: 16, fps: 8, loop: true }, D_raise: { n: 12, fps: 18 }, D_hold: { n: 12, fps: 18, loop: true }, D_lower: { n: 10, fps: 18 } };
  const anim = {};   // key → { id, t0 }
  window.R507 = {
    play(key, id) { if (!SEQ[id] || !load(id === 'idle' ? WHO[key] + '_idle' : id)) return 0; anim[key] = { id, t0: performance.now() }; return SEQ[id].n / SEQ[id].fps * 1000; },
    idle(key) { delete anim[key]; },
    ready: () => !!(load('sj_idle') && load('cg_idle') && load('D_raise') && load('D_hold') && load('D_lower')),
  };
  drawActorT = (o => function (a, now) {
    const w = a && a.npc && ((a.npc.key !== 'n_scholar' || world.mapName === 'tj_front') && WHO[a.npc.key] || (a.npc.cx === 'teaching_elder' && world.mapName === 'tj_hall' ? 'cg' : null)); if (!w) return o.apply(this, arguments);   // 12-19：大殿传功长老 key 是 'none'，原来按 key 认不到，正面像一直没画上
    const an = anim[a.npc.key === 'none' ? 'teaching_elder' : a.npc.key], id = an ? an.id : 'idle', q = SEQ[id], im = load(id === 'idle' ? w + '_idle' : id);
    if (!im) return o.apply(this, arguments);
    let f = Math.floor(((performance.now() - (an ? an.t0 : 0)) / 1000) * q.fps); if (f >= q.n) f = q.loop ? f % q.n : q.n - 1;
    const h = (a.h || 108) * .96, ww = h * FW / FH;   // 和队里三人差不多高（1.12 时比叶孤星高出一头）
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.30)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 24, 8, 0, 0, 7); ctx.fill();
    ctx.globalAlpha *= a.alpha ?? 1; ctx.drawImage(im, f * FW * (im.height / FH), 0, FW * (im.height / FH), im.height, a.x - ww / 2, a.y + 4 - h, ww, h); ctx.restore();
  })(drawActorT);
  // 守剑长老挪到悬剑右手边（改 NPC 表里的格子坐标：c = x/64 - .5，r = y/64 - .8，和 r502 HOME 的换算一样）；测灵碑旁同名的拄拐「传功长老」撤掉
  const SJ_AT = [2872, 1342];
  try { const M = TMAPS.tj_front; if (M && M.npcs) {
      const sj = M.npcs.find(n => n.key === 'n_scholar'); if (sj) { sj.c = SJ_AT[0] / 64 - .5; sj.r = SJ_AT[1] / 64 - .8; sj.face = 'down'; }
      M.npcs = M.npcs.filter(n => !(n.key === 'c_b1' && n.name === '传功长老')); } } catch (e) {}
})();
