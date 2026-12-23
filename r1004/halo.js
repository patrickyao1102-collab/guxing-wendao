// ================= R1004 · 藏经阁外院 剑仙像脚下的光环活起来（作者 12-23「这个光环应该是转、发亮，应该是动态的，现在像一个静态的」）=================
// 原来：光环是死画在夜色图 night.webp / 辉光图 glow.webp 里的一圈，永远不动。
// 现在：夜色图、辉光图里的那一圈在内存里去掉（原文件不改），改成三层会动的光，都从现有手绘件取：
//   ① 石刻卷草纹（ground.webp 像座那圈石刻拓下来的金纹）慢慢顺时针转，约 22 秒一圈；
//   ② 青色双环沿着石刻内外圈描边，上面三道亮头逆时针流过，约 6 秒一圈；
//   ③ 云纹光涡（Codex 群星阵 sx_assets/array4 外圈那一格）贴着环带转，约 14 秒一圈；
//   整体 4.6 秒一呼吸。画在地面上、石像和人的脚下；夜色盖上以后再补一层辉光（石像挡住的地方抠掉）。
// 回退：网址加 ?halo1004off
(function () {
  'use strict';
  if (/[?&]halo1004off/.test(location.search) || !window.R779Maps) return;
  const ID = 'tj_scripture', CX = 1023.5, CY = 1474, RX = 187, RY = 125, V = '?v=1';
  const IM = {}; const im = k => { let o = IM[k]; if (!o) { o = IM[k] = new Image(); o.src = 'r1004/halo_' + k + '.webp' + V; } try { if (o.__q && window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(o); } catch (e) {} return o.complete && o.naturalWidth ? o : null; };
  const ready = () => ['scroll', 'line', 'swirl', 'night_patch'].map(im).every(Boolean);
  // ---------- 去掉画死的那一圈 ----------
  const done = new WeakSet();
  function strip(b) {
    if (done.has(b) || !b.images) return; const n = b.images[b.night], g = b.images[b.glow];
    const w = i => i && (i.naturalWidth || i.width) || 0, h = i => i.naturalHeight || i.height; if (w(n) < 9 || w(g) < 9) return; done.add(b);
    const copy = s => { const c = document.createElement('canvas'); c.width = w(s); c.height = h(s); const x = c.getContext('2d'); x.drawImage(s, 0, 0); x.scale(c.width / b.w, c.height / b.h); return [c, x]; };
    { const [c, x] = copy(n); x.drawImage(IM.night_patch, 800, 1280, 452, 380); b.images[b.night] = c; }
    { const [c, x] = copy(g); x.save(); x.translate(CX, CY); x.scale(1, RY / RX); const q = x.createRadialGradient(0, 0, RX * 1.2, 0, 0, RX * 1.55); q.addColorStop(0, '#000'); q.addColorStop(1, 'rgba(0,0,0,0)'); x.globalCompositeOperation = 'destination-out'; x.fillStyle = q; x.beginPath(); x.arc(0, 0, RX * 1.55, 0, 7); x.fill(); x.restore(); b.images[b.glow] = c; }
  }
  // ---------- 画 ----------
  function layer(c, k, half, rot, a) { const i = IM[k]; if (a <= .01) return; c.save(); c.globalAlpha *= Math.min(1, a); c.scale(1, RY / RX); c.rotate(rot); c.drawImage(i, -half, -half, half * 2, half * 2); c.restore(); }
  function ring(c, t, a) {
    const br = .5 + .5 * Math.sin(t * 2 * Math.PI / 4.6), T = 2 * Math.PI;
    c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    layer(c, 'swirl', RX * 1.13, t * T / 14, a * (.50 + .40 * br));
    layer(c, 'scroll', RX * 1.1, t * T / 22, a * (.70 + .30 * br));
    layer(c, 'line', RX * 1.1, -t * T / 6, a * (.80 + .20 * br));
  }
  const kNight = () => { try { if (S.flags && S.flags.lib_ch1) return 1; } catch (e) {} const d = window.TOD && TOD(); return d === 'night' ? 1 : d === 'dusk' ? .8 : d === 'dawn' ? .65 : .55; };
  const visible = () => { const p = world.cam; if (!p) return true; const z = typeof VZ === 'function' ? VZ() : 1; return CX + 260 > p.x && CX - 260 < p.x + W / z && CY + 190 > p.y && CY - 190 < p.y + H / z; };
  const g0 = R779Maps.ground; R779Maps.ground = function (b, t) { const r = g0.apply(this, arguments);
    if (b && b.mapId === ID && ready()) { try { strip(b); if (visible()) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(CX, CY); ring(ctx, performance.now() / 1000, kNight()); ctx.restore(); } } catch (e) { console.warn('R1004 halo', e); } }
    return r; };
  // 夜色盖过以后补一层辉光：先画到小画布，把石像和站在环上的人抠掉，再滤色叠上去——光只在地上，后半圈被石像挡住
  // 12-24 作者「那个光圈都把那个雕像给遮起来了」：原来抠石像找的图名少了 cx2_ 前缀，一直没抠成。改成直接用石像物件自己的图和位置；图还没载好就先不补这一层
  const statue = () => { const o = ((TMAPS[ID] || {}).baked.objs || []).find(o => o.id === 'changqing_statue_r37'), i = o && IMG[o.img]; return i && i.width ? [i, o] : null; };
  const C8 = { w_yunting: 'yunting', b_yunting: 'yunting', w_linxue: 'linxue', b_linxue: 'linxue' }, ROW8 = { down: [0, 0], downleft: [1, 0], left: [2, 0], upleft: [3, 0], up: [4, 0], downright: [1, 1], right: [2, 1], upright: [3, 1] }, IM8 = {};
  function body(x, a) {   // 把这个人此刻的样子画进小画布（只当抠图用）
    const z = AZ(); x.save(); x.translate(a.x, a.y); x.scale(z, z); x.translate(-a.x, -a.y);
    try { if (a === world.player && window.WALK8 && WALK8.ready) { const w = a._wl || {}, mv = !!a.moving || performance.now() / 1000 - (w.mt || 0) < .12; WALK8.drawRaw(x, a.face8 && /_/.test(a.face8) ? a.face8 : (a.face || 'down'), mv, a.x, a.y, 95); }
      else if (C8[a.key] && a._c8) { const id = C8[a.key]; let i = IM8[id]; if (!i) { i = IM8[id] = new Image(); i.src = 'walk8c/' + id + '.webp'; } const q = a._c8, r = ROW8[q.dir] || ROW8.down, f = q.mv ? 1 + Math.floor((performance.now() - q.t0) / 160) % 8 : 0, k = 95 / 224;
        if (i.complete && i.naturalWidth) { x.translate(a.x, a.y); if (r[1]) x.scale(-1, 1); x.drawImage(i, f * 224, r[0] * 240, 224, 240, -112 * k, -232 * k, 224 * k, 240 * k); } } } catch (e) {}
    x.restore(); }
  let buf = null; const BX = CX - 260, BY = CY - 190, BW = 520, BH = 380, K = 1.5; let fade = 1;
  const h0 = R779Maps.high; R779Maps.high = function (b, t) { const r = h0.apply(this, arguments);
    if (b && b.mapId === ID && ready() && visible()) { try { const kn = kNight(), st = statue(); if (kn > .5 && st) {
        if (!buf) { buf = document.createElement('canvas'); buf.width = BW * K; buf.height = BH * K; }
        const x = buf.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, buf.width, buf.height); x.setTransform(K, 0, 0, K, -BX * K, -BY * K);
        x.save(); x.translate(CX, CY); ring(x, performance.now() / 1000, 1); x.restore();
        const on = a => { if (!a || a.hidden) return false; const d = Math.hypot((a.x - CX) / (RX + 40), (a.y - 40 - CY) / (RY + 70)); return d < 1; };
        const who = [world.player, ...(world.followers || [])].filter(on); fade += ((who.length ? .85 : 1) - fade) * .08;
        x.globalCompositeOperation = 'destination-out'; x.drawImage(st[0], st[1].x, st[1].y, st[1].w, st[1].h); for (const a of who) body(x, a); x.globalCompositeOperation = 'source-over';
        ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha *= Math.min(1, (.8 + .2 * Math.sin(performance.now() / 1000 * 2 * Math.PI / 4.6)) * kn * fade); ctx.drawImage(buf, BX, BY, BW, BH); ctx.restore(); } } catch (e) { console.warn('R1004 halo', e); } }
    return r; };
  window.R1004_HALO = { ready, ring };
})();
