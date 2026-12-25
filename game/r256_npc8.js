// ================= R256 · 街头路人换成八向行走（作者 11-13：路人走路像鬼畜 → 学叶孤星 / 四伙伴，出八向行走）=================
// Codex R253 重做的路人行走图：和四伙伴同一格式——每人一张 2016×1200，五行 = 下 / 左下 / 左 / 左上 / 上，第 0 格站立，第 1–8 格行走，
// 格子 224×240，脚底 (112,232)，每帧 160ms；右、右下、右上由左侧镜像。图放在 r253w/<名字>.webp，到一张换一张，没到的还用旧图。
// 管两处：玄天城 / 青阳镇街上闲逛的路人（r66 那一批），天剑集市里按路线走的访客。人物在屏幕上的高度和旧图一样（载入时量站立帧）。只进测试版。
(function () {
  if (typeof drawActorT !== 'function' || !window.R66_NPC) return;
  const KEYS = ['xiaohe', 'zhaopopo', 'zhaopo', 'daniu', 'afu', 'laoqiaofu', 'laozhou', 'xuyan', 'liuniang', 'suling', 'ashi', 'qingfeng', 'qinxiaowan', 'man', 'woman'];
  const ROW = { down: [0, 0], downleft: [1, 0], left: [2, 0], upleft: [3, 0], up: [4, 0], downright: [1, 1], right: [2, 1], upright: [3, 1] };
  const DIRS = ['right', 'downright', 'down', 'downleft', 'left', 'upleft', 'up', 'upright'];
  const IM = {}, SC = {};
  const OFF = { laoqiaofu: { 1: [3, 0, -1, -1, 1, 2, -2, -2], 2: [1, 2, -1, -2, 1, 2, -1, -2], 3: [0, 0, 3, -5, 2, 1, 0, -1] } };   // 12-25：老樵夫走路有几格画偏了，画的时候反着挪回来（量法同 companions8.js；别的人都在两三个像素以内，不用管）
  const top = (im, sx, sy, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, sx, sy, w, h, 0, 0, w, h); const d = g.getImageData(0, 0, w, h).data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x += 2) if (d[(y * w + x) * 4 + 3] > 60) return y; return 0; };
  const pending = {};
  function request(k) {
    if (!KEYS.includes(k) || pending[k] || IM[k]) return;
    const im = pending[k] = new Image();
    im.onload = () => {
      if (pending[k] !== im) return;
      delete pending[k]; if (im.width < 2016 || im.height < 1200) return;
      // 新图站立帧的人有多高 → 缩到和旧图画出来一样高（旧图：160×240 的格子按 0.5 画，脚底 232）
      let want = 103; try { const old = k === 'zhaopo' ? null : R66_NPC.img('visitor_' + k); if (old && old.width) want = (232 - top(old, 0, 0, 160, 240)) * .5; } catch (e) {}
      // 作者 11-17 21:52「人物明显比 NPC 矮很多」：叶孤星画出来约 99 高，路人照着他定身高（男 ≈ 他，女、老人略矮）
      const CAP = { xiaohe: 90, zhaopopo: 90, zhaopo: 90, daniu: 101, afu: 93, laoqiaofu: 96, laozhou: 99, xuyan: 99, liuniang: 93, suling: 93, ashi: 93, qingfeng: 87, qinxiaowan: 93, man: 99, woman: 93 };
      if (CAP[k]) want = Math.min(want, CAP[k]);
      const h = 232 - top(im, 0, 0, 224, 240); SC[k] = h > 40 ? want / h : .46; IM[k] = im; (window.R256_H = window.R256_H || {})[k] = [want, h]; };
    im.src = 'r253w/' + k + '.webp' + (/^(daniu|zhaopopo|laoqiaofu)$/.test(k) ? '?v=2' : '');   // 12-24 Codex R1089 重画
    window.IMG_GUARD?.bump?.(im);
  }
  const enter = tileSetMap;
  tileSetMap = function (name) {
    const result = enter.apply(this, arguments);
    if (name === 'tj_market') KEYS.forEach(request);
    for (const a of world.actors || []) if (a.npc?.r66) request((NAMED[a.npc.name] || a.npc.r66).replace(/^visitor_/, ''));
    return result;
  };
  R846Memory.onLeave(name => {
    if (name === 'tj_market' || name === 'xt_city' || name === 'qy_town') return;
    R846Memory.purge(pending); R846Memory.purge(IM);
  });
  // 12-24 Codex R1156：赵婆婆自己的样子（红衣、抱着梅子坛），和对话立绘一致；原来那张拄杖提篮的（zhaopopo）留给苍月城「拄杖的老妪」。只有 6 格走路
  const NAMED = { 赵婆婆: 'visitor_zhaopo' }, NF = { zhaopo: 6 };
  const keyOf = t => { const k = String(t || '').replace(/^visitor_/, ''); request(k); return IM[k] ? k : null; };
  // st：这个人自己的步态状态；(x,y) 脚底；moving：这一帧是不是在走；face：停下时朝哪
  function draw8(k, st, x, y, moving, alpha) {
    const ms = performance.now(), dx = x - (st.px ?? x), dy = y - (st.py ?? y); st.px = x; st.py = y;
    if (moving && Math.hypot(dx, dy) > .05) { st.dir = DIRS[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8]; st.mt = ms; }
    const mv = moving || ms - (st.mt || 0) < 120; if (mv && !st.mv) st.t0 = ms; st.mv = mv;
    const f = mv ? 1 + Math.floor((ms - st.t0) / (NF[k] ? 175 : 160)) % (NF[k] || 8) : 0, r = ROW[st.dir] || ROW.down, sc = SC[k];
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(x, y, 20, 6, 0, 0, 7); ctx.fill();
    ctx.globalAlpha *= alpha ?? 1; ctx.translate(x, y); if (r[1]) ctx.scale(-1, 1); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    const o = f && OFF[k] && OFF[k][r[0]], ox = o ? o[f - 1] : 0;
    ctx.drawImage(IM[k], f * 224, r[0] * 240, 224, 240, (-112 - ox) * sc, -232 * sc, 224 * sc, 240 * sc); ctx.restore();
  }
  // 作者 11-13 晚：「这些 NPC 怎么变小了这么多，而且都是平移不会走路了」——两处毛病：
  //   ① 集市整图是缩小着看的（VZ 0.6），R91 把集市里的人统一反向放大（1.2 × 反缩放）；这里自己画人时漏了这一步，人就小了一大截。
  //   ② 访客的姿态对象每一帧都是新做的，步态状态存在它身上等于每帧清零，「在不在走」永远算不出来，只剩站立帧平移。
  //   → 步态状态按人存；集市里照 R91 的倍数放大；走没走直接看路线给的动作（walk / stand）。
  const MK = () => world.mapName === 'tj_market' && window.R80_ON && !(window.R80 && R80.r93) ? 1.2 : 1;   // 和 R91 的 CHAR_K 一致
  const AZK = () => { try { return typeof AZ === 'function' ? AZ() : 1; } catch (e) { return 1; } };
  const scaled = (x, y, k, fn) => { if (k === 1) return fn(); ctx.save(); ctx.translate(x, y); ctx.scale(k, k); ctx.translate(-x, -y); try { return fn(); } finally { ctx.restore(); } };
  // 城里闲逛的路人
  drawActorT = (orig => function (a, now) {
    const k = a && !a.hidden && a.npc && a.npc.r66 && keyOf(NAMED[a.npc.name] || a.npc.r66); if (!k) return orig.apply(this, arguments);
    const st = a._n8 || (a._n8 = { dir: a.dir > 0 ? 'downright' : 'downleft' }); scaled(a.x, a.y, MK(), () => draw8(k, st, a.x, a.y, !!a.moving, a.alpha));
  })(drawActorT);
  // 集市里按路线走的访客：影子、名牌、任务标记还走原来那套（画的时候先把贴图关掉），人换成八向图
  const ST = {};
  if (typeof drawBaked === 'function') drawBaked = (orig => function (o, now) {
    const p = o && o.r60 && o.pose, k = p && /^visitor_/.test(p.texture || '') && keyOf(p.texture === 'visitor_zhaopopo' ? 'visitor_zhaopo' : p.texture);
    if (!k || !p.anchor) return orig.apply(this, arguments);
    const di = ctx.drawImage; ctx.drawImage = function () {}; try { orig.apply(this, arguments); } finally { delete ctx.drawImage; if (ctx.drawImage !== di) ctx.drawImage = di; }
    const id = o.r60, st = ST[id] || (ST[id] = { dir: p.row === 1 ? 'up' : p.row === 2 ? (p.flip ? 'right' : 'left') : 'down' }), [ax, ay] = p.anchor;
    const mv = p.action === 'walk' || Math.hypot(ax - (st.px ?? ax), ay - (st.py ?? ay)) > .05;
    scaled(ax, ay, world.mapName === 'tj_market' ? MK() * AZK() : 1, () => draw8(k, st, ax, ay, mv, 1));
  })(drawBaked);
  window.R256 = { IM, SC, request };
})();
