// ================= FB1223 · 四间卧室活起来（作者 12-22 23:31 反馈第 2 条「花花草草像贴图的，没有生机」）=================
// 弟子院的树早就会随风摆了（r986/court.js）；卧室里的盆栽、灯烛还是死的。这里只动 r1229life/l933.js 画的那几样摆件，不加图、不换图：
//   竹子、兰花、花枝：叶子和花轻轻摆，盆不动；红烛：火苗一跳一跳，四周一小圈暖光明灭；荷花灯：灯光慢慢呼吸；
//   吊灯：极轻地晃，穗子跟着走；床帐两边、衣架上的衣裳：下摆微微飘。
// 一秒重画约十五次，一间屋最多十来样，离开就放掉。关掉：网址加 ?room1223off
(() => {
  'use strict';
  if (window.ROOM1223 || new URLSearchParams(location.search).has('room1223off') || !window.L933) return;
  const RE = /^r[1-4]\/[DN]\/\d+_(bamboo|orchid|bloom|candle|lotus|lantern|silk|indigo|lilac)\.webp$/, C = {}, V = '?v=6';
  const hash = s => { let h = 7; for (let i = 0; i < s.length; i++) h = h * 31 + s.charCodeAt(i) >>> 0; return h; };
  const wob = (t, p) => Math.sin(t * 1.1 + p) + .4 * Math.sin(t * 2.3 + p * 1.7), gust = (t, p) => .6 + .4 * Math.sin(t * .31 + p * .2);
  const flick = (t, p) => .5 + .22 * Math.sin(t * 7.3 + p) + .16 * Math.sin(t * 12.7 + p * 2.1) + .12 * Math.sin(t * 19.1 + p * .7);
  function slot(f) {
    let o = C[f]; if (o) return o; const k = RE.exec(f)[1]; o = C[f] = { k, ph: hash(f) % 628 / 100, t: -1, im: new Image(), ok: false };
    o.im.onload = () => { o.ok = true; o.w = o.im.naturalWidth; o.h = o.im.naturalHeight; o.pad = 8; o.c = document.createElement('canvas'); o.c.width = o.w + 16; o.c.height = o.h; }; o.im.src = 'r1229life/' + f + V; return o;
  }
  // 横条错位：amp(v) 给这一条往旁边挪多少像素（图是两倍清晰度，所以 2 像素看着是 1）
  function strips(o, n, amp, x0 = 0, x1 = 1) { const g = o.c.getContext('2d'), a = Math.round(o.w * x0), b = Math.round(o.w * x1); for (let i = 0; i < n; i++) { const y0 = Math.round(o.h * i / n), y1 = Math.round(o.h * (i + 1) / n); if (y1 > y0) g.drawImage(o.im, a, y0, b - a, y1 - y0, o.pad + a + amp((i + .5) / n), y0, b - a, y1 - y0); } }
  function paint(o, t) {
    const g = o.c.getContext('2d'), p = o.ph; g.clearRect(0, 0, o.c.width, o.c.height); g.imageSmoothingQuality = 'high';
    if (/bamboo|orchid|bloom/.test(o.k)) { const top = .6, A = o.k === 'bamboo' ? 4.2 : o.k === 'orchid' ? 3.4 : 2.4; strips(o, 26, v => v > top ? 0 : A * Math.pow(1 - v / top, 1.15) * gust(t, p) * wob(t - v * .5, p)); }
    else if (o.k === 'silk') strips(o, 22, v => v < .15 || v > .86 ? 0 : 1.5 * Math.sin((v - .15) / .71 * Math.PI * .8) * gust(t, p) * wob(t * .8 - v, p));
    else if (/indigo|lilac/.test(o.k)) { g.drawImage(o.im, o.pad, 0); for (const [a, b, s] of [[.02, .2, 1], [.8, .98, -1]]) { const x = Math.round(o.w * a), w = Math.round(o.w * (b - a)), y = Math.round(o.h * .16), h = Math.round(o.h * .56), n = 14; for (let i = 0; i < n; i++) { const y0 = y + Math.round(h * i / n), y1 = y + Math.round(h * (i + 1) / n), v = (i + .5) / n, d = 1.6 * Math.sin(v * Math.PI) * gust(t, p) * wob(t * .8 - v * 1.4, p + s); g.drawImage(o.im, x, y0, w, y1 - y0, o.pad + x + d, y0, w, y1 - y0); } } }
    else if (o.k === 'candle') { const cut = Math.round(o.h * .3), f = flick(t, p), hh = cut * (.94 + .16 * f), dx = 1.1 * Math.sin(t * 5.1 + p); g.drawImage(o.im, 0, cut, o.w, o.h - cut, o.pad, cut, o.w, o.h - cut); g.drawImage(o.im, 0, 0, o.w, cut, o.pad + dx * .6, cut - hh, o.w, hh); }
  }
  function light(c, x, y, r, col, a) { c.save(); c.globalCompositeOperation = 'lighter'; const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.45, `rgba(${col},${a * .4})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); }
  L933.draw = (old => function (c, it, U, ox) {
    if (!it || !RE.test(it.f || '')) return old.apply(this, arguments);
    const o = slot(it.f); if (!o.ok) return old.apply(this, arguments);
    const t = performance.now() / 1000, x = it.left * U + (ox || 0), y = it.top * U, w = it.w * U, h = it.h * U, n = /\/N\//.test(it.f);
    if (o.k === 'lantern') { const px = x + w / 2, r = .014 * gust(t, o.ph) * wob(t * .9, o.ph); c.save(); c.translate(px, y); c.rotate(r); c.drawImage(o.im, -w / 2, 0, w, h); c.restore(); light(c, px, y + h * .36, w * 1.7, '255,196,110', (n ? .2 : .1) * (.75 + .25 * Math.sin(t * 1.7 + o.ph))); return; }
    if (o.k === 'lotus') { c.drawImage(o.im, x, y, w, h); const left = /r3\/.\/013|r4\/.\/007/.test(it.f); light(c, x + w * (left ? .36 : .63), y + h * .2, w * .62, '255,200,130', (n ? .26 : .13) * (.7 + .3 * Math.sin(t * 1.5 + o.ph))); return; }
    if (t - o.t > .066 || t < o.t) { o.t = t; paint(o, t); }
    const k = w / o.w; c.drawImage(o.c, x - o.pad * k, y, o.c.width * k, h);
    if (o.k === 'candle') { const f = flick(t, o.ph); light(c, x + w / 2, y + h * .16, 46, '255,186,96', (n ? .4 : .24) * (.65 + .5 * f)); }
  })(L933.draw);
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (name) { const r = o.apply(this, arguments); if (!/^tj_life_(e|w)\d/.test(name)) for (const f in C) { if (C[f].c) C[f].c.width = 0; delete C[f]; } return r; })(tileSetMap);
  window.ROOM1223 = { C, RE };
})();
