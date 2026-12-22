// R1035 · 天剑宗后山聊天的两位弟子换回 Codex R885 那一对（一男一女，有说话 / 听 / 站着的动作帧）
// 作者 12-23：「之前让 Codex 做过一男一女聊天的，现在后山地图上是两个男的」——R885 交货后一直没接进来，12-19 换成了单张站姿。
// 只换画面：站位、台词、气泡、配音还是 hs1218/npc.js 的。关掉：网址加 ?pair1035off。
(() => {
  if (window.R1035 || typeof drawActorT !== 'function' || new URLSearchParams(location.search).has('pair1035off')) return;
  const WHO = { 练剑弟子甲: ['m_right', 'right'], 练剑弟子乙: ['f_left', 'left'] };
  const N = { idle: 4, listen: 4, talk: 8 }, MS = { idle: 260, listen: 260, talk: 130 };
  const S = {}; let asked = false, left = 6;
  function load() {
    if (asked) return; asked = true;
    for (const [k] of Object.values(WHO)) for (const st in N) { const im = new Image(); im.onload = () => { S[k + '_' + st] = im; left--; }; im.src = `r1035/${k}_${st}.webp?v=1`; }
  }
  const nm = a => a && a.npc && !a.hidden && world.mapName === 'tj_houshan' && WHO[String(a.npc.name || '').replace(/\s/g, '')];
  // 谁头顶正冒气泡（自己两人互聊），或者正跟叶孤星说话
  function state(a) {
    const now = performance.now();
    if (a.talking) return 'talk';
    let me = false, other = false;
    for (const b of world.actors || []) if (nm(b) && b._pairUntil > now) { if (b === a) me = true; else other = true; }
    return me ? 'talk' : other ? 'listen' : 'idle';
  }
  if (typeof window.mapBubble === 'function') window.mapBubble = (o => function (a, text, ms) { try { if (nm(a)) a._pairUntil = performance.now() + (ms || 2500); } catch (e) {} return o.apply(this, arguments); })(window.mapBubble);
  drawActorT = (old => function (a) {
    const w = nm(a); if (!w) return old.apply(this, arguments);
    load(); if (left) return old.apply(this, arguments);
    const st = state(a), im = S[w[0] + '_' + st], f = Math.floor(performance.now() / MS[st]) % N[st];
    const want = a.talking ? (a.dir > 0 ? 'right' : 'left') : w[1];
    const prev = ctx.drawImage, own = Object.hasOwn(ctx, 'drawImage'); let used = false;
    ctx.drawImage = function (src, ...p) {
      const [x, y, dw, h] = p.slice(-4), sw = p.length === 8 ? p[2] : src.width, sh = p.length === 8 ? p[3] : src.height;
      if (used || (p.length !== 4 && p.length !== 8) || sw >= sh || sh < 100 || !(h > 0)) return prev.call(this, src, ...p);
      used = true;
      const flip = (want !== w[1]) !== (this.getTransform().a < 0), cw = h * 160 / 240, cx = x + dw / 2;
      this.save(); this.translate(cx, 0); if (flip) this.scale(-1, 1);
      const r = prev.call(this, im, f * 320, 0, 320, 480, -cw / 2, y, cw, h); this.restore(); return r;
    };
    try { return old.apply(this, arguments); } finally { if (own) ctx.drawImage = prev; else delete ctx.drawImage; }
  })(drawActorT);
  window.R1035 = { state, get ready() { return !left; } };
})();
