// ================= R632 · 万妖塔三~六层地图上的妖兽/活物待机动态（Codex R632 交付，~/r632/build.py 转成图集）。只进测试版 =================
// 地图上原来是静图的怪（明雷、子场景妖兽、首领站位、捧露鼠/食铃貘等），换成 48 帧呼吸待机 + 加色光效层；被打败（条件变假）时播 24 帧化光消散。
(function () {
  const V = '?v=2', C = 8; let IDX = null; const MAP = {}, IMR = {}, ST = {};
  fetch('r632/index.json' + V).then(r => r.json()).then(j => { IDX = j; for (const s in j) for (const [n, k, id] of j[s].at) MAP[n + k + '_' + id] = s; }).catch(() => {});
  R846Memory.onLeave(() => {
    R846Memory.purge(IMR);
    for (const k in ST) delete ST[k];
  });
  const img = p => { let im = IMR[p]; if (im && im.complete && !im.naturalWidth && performance.now() - im._t > 2000 && (im._n || 0) < 6) { IMR['_n' + p] = (im._n || 0) + 1; im = null; }
    if (!im) { im = IMR[p] = new Image(); im._t = performance.now(); im._n = IMR['_n' + p] || 0; im.src = 'r632/' + p + V + (im._n ? '&r=' + im._n : ''); } return im.complete && im.naturalWidth ? im : null; };
  const cell = (im, s, f, x, y, w, h) => { const D = IDX[s]; ctx.drawImage(im, (f % C) * D.w, Math.floor(f / C) * D.h, D.w, D.h, x, y, w, h); };
  function draw(s, x, y, w, h, st) {   // 返回 false 表示图还没到，交回原来的静图
    const D = IDX[s], now = performance.now() / 1000;
    if (st.v0) { const f = Math.floor((now - st.v0) * 24); if (f >= D.n.vanish) return true; const v = img(s + '/vanish.webp'); if (v) cell(v, s, f, x, y, w, h); return true; }
    const id = img(s + '/idle.webp'); if (!id) return false; const f = Math.floor(now * 24 + (st.ph || 0)) % D.n.idle;
    cell(id, s, f, x, y, w, h); const g = img(s + '/glow.jpg');
    if (g) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; cell(g, s, f, x, y, w, h); ctx.restore(); }
    return true; }
  if (typeof drawBaked === 'function') drawBaked = (orig => function (o, now) {
    if (!IDX || !o || typeof o.uid !== 'string') return orig.apply(this, arguments);
    const m = /^r627_(\d)([0-9AB])_o\d+_(.+)$/.exec(o.uid), s = m && MAP[m[1] + m[2] + '_' + m[3]]; if (!s) return orig.apply(this, arguments);
    const st = ST[o.uid] || (ST[o.uid] = { ph: Math.random() * 48 }), vis = !o.r627w || !window.R627 || R627.when(o.r627w);
    if (vis) { st.seen = 1; st.v0 = 0; const fy = o.sy || o.y + o.h, br = 1 + Math.sin(performance.now() / 1000 * Math.PI) * .04; ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, fy - 4, o.w * .34 * br, Math.max(8, o.w * .08), 0, 0, 7); ctx.fill(); ctx.restore();   // 脚下接触阴影，随呼吸微缩放
      if (!draw(s, o.x, o.y, o.w, o.h, st)) orig.apply(this, arguments); return; }
    if (st.seen && !st.v0 && IDX[s].kind === 'enemy') st.v0 = performance.now() / 1000;
    st.seen = 0; if (st.v0) draw(s, o.x, o.y, o.w, o.h, st);
  })(drawBaked);
  // 子场景里当 NPC 摆着的活物（捧露鼠、食铃貘）
  if (typeof drawActorT === 'function') drawActorT = (orig => function (a, now) {
    if (!IDX || !a || typeof a.key !== 'string' || !a.key.startsWith('r627npc:') || !world.mapName) return orig.apply(this, arguments);
    const mm = /^wyt(\d)_(\w)$/.exec(world.mapName), s = mm && MAP[mm[1] + mm[2] + '_' + a.key.slice(8)]; if (!s) return orig.apply(this, arguments);
    const D = IDX[s], st = ST[a.key] || (ST[a.key] = { ph: Math.random() * 48 }); let w, h, x, y;
    if (D.w === 192 && D.h === 192) { const sc = .95; w = h = 192 * sc; x = a.x - 96 * sc; y = a.y - 162 * sc; } else { h = 150 * .95; w = D.w * h / D.h; x = a.x - w / 2; y = a.y - h; }
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 26, 8, 0, 0, 7); ctx.fill(); ctx.restore();
    if (!draw(s, x, y, w, h, st)) return orig.apply(this, arguments);
  })(drawActorT);
})();
