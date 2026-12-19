// R1219 · 天剑宗旧画风 NPC 换新（作者 12-19 同意普查表①②两组）
// 只换身体贴图：用 R782 已审站姿（r782/stand.webp）。名字、台词、任务、脚点、头顶标记都照旧（演武广场两位弟子从祖师像台座挪到台下是唯一的挪位）。
// 身高交给 r1219height（外层，成年人 1.00）。扫地 / 扫竹叶的杂役改成站定不走（站姿图不能走路）。
// 规则按「地图 → 名字 / 判定」写在这里，不写进 r782_npc.js（那个文件不许出现某些名字，见守卫）。
// 关掉：网址加 ?npc782=old（和 R782 同一个开关）。
(() => {
  if (window.R1219NPC || !window.R782 || typeof R782.render !== 'function' || typeof drawActorT !== 'function') return;
  if (new URLSearchParams(location.search).get('npc782') === 'old') return;
  const nm = n => String(n && n.name || '').replace(/\s/g, '');
  // [判定(名字或函数), 站姿格]
  const RULES = {
    tj_front: [[n => n.key === 'c_d1' && nm(n) === '外门弟子', 'H2'], [n => n.key === 'c_a3' && nm(n) === '内门弟子', 'H3'], [n => n.key === 'c_b3' && nm(n) === '杂役', 'D2'],
      ['守像老人', 'D6']],   // R782 早给他配了 D6，但他的旧贴图在这张图上一直被按图暂缓、没画出来，D6 也就套不上；这里没画出来时直接画 D6
    tj_hall: [['待命弟子', 'B6'], ['内门师姐', 'A6']],
    tj_scripture: [['扫地杂役', 'D2']],
    tj_library: [['借书的女弟子', 'H3']],
    tj_houshan: [['守夜弟子', 'D4'], ['练剑弟子甲', 'A3'], ['练剑弟子乙', 'H2']],
    tj_yunjie: [['观瀑的弟子', 'I6']],
    qingzhu_upper_pavilion: [['看云海的师妹', 'H4']],   // 12-19 作者：铸剑师用回他原来的形象，不换铁匠图
    qingzhu_bamboo: [['扫竹叶的杂役', 'C3']],
  };
  // 演武广场：外门弟子、内门弟子原来站在祖师像台座上（被两把飞剑的光罩住），挪到台座前的地面上
  // R910（12-19 晚）：左边那位离左下飞剑的光还是太近、杂役挤着弟子 → 三人都挪到祖师像台下的空地：
  //   杂役靠左上、外门弟子到左下（屋脊前）、内门弟子到右下（胖师兄右边，不再挡宝箱、不碰右下飞剑的光）
  const MOVE = { c_d1: [1530, 1598], c_a3: [2090, 1598], c_b3: [1498, 1462] };
  const MOVE_NAME = { c_d1: '外门弟子', c_a3: '内门弟子', c_b3: '杂役' };
  function key(a) {
    const L = RULES[world.mapName], n = a && a.npc;
    if (!L || !n || a === world.player || a.follower != null) return;
    for (const [t, k] of L) if (typeof t === 'function' ? t(n) : nm(n) === t) return k;
  }
  // 原画法没画出身体（贴图被按图暂缓等）时，直接在脚点画站姿
  const sheet = new Image(); sheet.src = 'r782/stand.webp?v=dsxD1219';
  const stub = { width: 160, height: 240 };
  function direct(a) {
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.30)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 22, 7, 0, 0, 7); ctx.fill();
    ctx.globalAlpha *= a.alpha ?? 1; ctx.translate(a.x, a.y); if (a.dir < 0) ctx.scale(-1, 1); ctx.scale(.52, .52);
    ctx.drawImage(stub, 0, 0, 160, 240, -80, -232, 160, 240); ctx.restore();
  }
  const old = drawActorT;
  drawActorT = function (a) {
    const k = !a?.hidden && R782.ready && key(a);
    if (!k) return old.apply(this, arguments);
    let drew = false; const d0 = ctx.drawImage, own = Object.hasOwn(ctx, 'drawImage');
    ctx.drawImage = function () { drew = true; return d0.apply(this, arguments); };
    let r;
    try { r = R782.render(old, this, arguments, k); } finally { if (own) ctx.drawImage = d0; else delete ctx.drawImage; }
    if (!drew) R782.render(() => direct(a), this, arguments, k);
    return r;
  };
  // 站定：换了站姿的人不闲逛（扫地杂役原来靠 home 来回走）
  if (typeof tileUpdate === 'function') tileUpdate = (o => function () {
    const r = o.apply(this, arguments);
    try { if (RULES[world.mapName]) for (const a of world.actors || []) if (a.npc && (a.home || a.tx) && key(a)) {
      if (!a._r1219at) a._r1219at = a.home ? [a.home[0], a.home[1]] : [a.x, a.y];
      a.home = null; a.tx = a.ty = null; a.moving = false; a.x = a._r1219at[0]; a.y = a._r1219at[1];
    } } catch (e) {}
    return r;
  })(tileUpdate);
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (name) {
    try { if (name === 'tj_front') for (const n of TMAPS.tj_front?.npcs || []) { const p = MOVE[n.key]; if (p && !n.hidden && n.name === MOVE_NAME[n.key]) { n.c = p[0] / 64 - .5; n.r = p[1] / 64 - .8; } } } catch (e) {}
    return o.apply(this, arguments);
  })(tileSetMap);
  window.R1219NPC = { key, RULES, MOVE };
})();
