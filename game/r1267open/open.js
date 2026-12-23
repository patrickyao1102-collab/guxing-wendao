// ================= R1267 · 新开场（作者 12-23 11:27 定的方向）=================
// 后山崖顶照老版演（流星、陨坑、黑玉、星旋，台词配音一字不动）→ 青龙石像亮、抖 → 叶孤星问、星旋说 → 石像的光把两人接走 → 四象剑坪：观星仪一亮，四把剑一把接一把醒，青龙从剑里出来
// → 拔寒星剑、打青龙（r1265ql/）→ 收下青龙之魂 → 接回老版「一百星辰点 / 残本」那几句 → 回后山自由走。
// 台词：第二、三、四场 Gemini 写（/home/claude/t1222/新开场/台词_定稿候选_1223.md），配音 r1267open/vo/；石像光效 Codex R1062，剑坪光效 Codex R1050。
// 新开一局默认走这条；网址带 ?oldopen 回老开场。
(function () {
  'use strict';
  if (window.R1267OPEN || typeof part1 !== 'function') return;
  const ID = 'tj_yj_c', V0 = '?v=1', V1 = '?v=1', DIR = 'r1241open/fx/', SFX = 'r1251open/sfx/';
  // 名字：[文件, 列, 行, 单格宽, 单格高, 显示 x, y, w, h]
  const SH = {
    yi1: ['045_引星', 12, 4, 204, 196, 1133, 6, 204, 196], yi2: ['045_满辉', 12, 4, 204, 196, 1133, 6, 204, 196],
    tide1: ['110_石上星潮_1', 4, 6, 374, 234, 744, 0, 748, 468], tide2: ['110_石上星潮_2', 4, 6, 606, 360, 282, 0, 1212, 720], tide3: ['110_石上星潮_3', 4, 6, 598, 422, 156, 116, 1196, 844], tide4: ['110_石上星潮_4', 4, 6, 478, 304, 160, 354, 956, 608],
    ql1: ['101_青龙_醒来', 8, 6, 340, 427, 194, 194, 340, 427], ql2: ['101_青龙_常亮', 8, 6, 340, 427, 194, 194, 340, 427],
    bh1: ['102_白虎_醒来', 8, 6, 340, 427, 110, 520, 340, 427], bh2: ['102_白虎_常亮', 8, 6, 340, 427, 110, 520, 340, 427],
    zq1: ['103_朱雀_醒来', 8, 6, 340, 427, 810, 181, 340, 427], zq2: ['103_朱雀_常亮', 8, 6, 340, 427, 810, 181, 340, 427],
    xw1: ['104_玄武_醒来', 8, 6, 340, 427, 820, 537, 340, 427], xw2: ['104_玄武_常亮', 8, 6, 340, 427, 820, 537, 340, 427] };
  const mobile = !!(window.R846Memory && R846Memory.mobile), BM = {}, now = () => performance.now() / 1000;
  // 图集很大（一张解开二三十兆）。以前整张拿着画，五六张轮着用，每帧都要重传给显卡，这场戏只剩十一二帧；缩图也卡主线程。
  // 现在放到后台线程去解、去缩、切成一格一格，画的时候只碰当前那一格；用完就放；手机上缩一半
  const WSRC = `onmessage = async e => { const { id, b, w, h, z } = e.data; try { const a = await createImageBitmap(b), c = Math.round(a.width / w), r = Math.round(a.height / h), W = Math.round(w * z), H = Math.round(h * z), fr = []; for (let i = 0; i < c * r; i++) fr.push(await (z === 1 ? createImageBitmap(a, i % c * w, Math.floor(i / c) * h, w, h) : createImageBitmap(a, i % c * w, Math.floor(i / c) * h, w, h, { resizeWidth: W, resizeHeight: H, resizeQuality: 'high' }))); a.close(); postMessage({ id, fr }, fr); } catch (x) { postMessage({ id, err: String(x) }); } }`;
  const WQ = new Map(); let WK = null, wid = 0; const wdone = d => { const q = WQ.get(d.id); if (!q) return; WQ.delete(d.id); d.fr ? q[0](d.fr) : q[1](d.err); };
  function worker() { if (WK) return WK; WK = []; try { const u = URL.createObjectURL(new Blob([WSRC], { type: 'text/javascript' })); for (let i = 0; i < 2; i++) { const w = new Worker(u); w.onmessage = e => wdone(e.data); w.onerror = () => { WK = []; for (const id of [...WQ.keys()]) wdone({ id, err: 'worker' }); }; WK.push(w); } } catch (e) { WK = []; } return WK; }
  async function slice(b, w, h, z) { const W = worker(); if (W.length) try { return await new Promise((ok, no) => { const id = ++wid; WQ.set(id, [ok, no]); W[id % W.length].postMessage({ id, b, w, h, z }); setTimeout(() => wdone({ id, err: 'late' }), 9000); }); } catch (e) { console.warn('R1267 slice', e); }
    const a = await createImageBitmap(b), c = Math.round(a.width / w), r = Math.round(a.height / h), fr = []; for (let i = 0; i < c * r; i++) fr.push(await createImageBitmap(a, i % c * w, Math.floor(i / c) * h, w, h, { resizeWidth: Math.round(w * z), resizeHeight: Math.round(h * z), resizeQuality: 'medium' })); a.close(); return fr; }
  async function sheet(k) { if (BM[k]) return BM[k]; const [f, , , w, h] = SH[k]; return BM[k] = (async () => { const b = await (await fetch(encodeURI(DIR + f + '.webp') + V0)).blob(); return BM[k] = { fr: await slice(b, w, h, mobile ? .5 : 1) }; })(); }
  const drop = (...ks) => ks.forEach(k => { const b = BM[k]; if (b && b.fr) { b.fr.forEach(x => x.close()); delete BM[k]; } });
  // 正在画的：{k, t0, loop, lay:'G' 贴地 / 'T' 上层, a}
  let ON = [], live = false, FLAG = null, DOORS = null, LK = null;
  // 这一夜比平时的夜景再沉一点（和后山、开打后的背景接上）：把这张图自己的夜色层再叠一次，灯和剑那里本来就挖空了，不会暗
  function dusk(b) { const n = b.images && b.images.n207; if (!n) return; ctx.save(); ctx.globalCompositeOperation = 'multiply'; for (const a of [.75, .3]) { ctx.globalAlpha = a; ctx.drawImage(n, 0, 0, n.width, n.height); } ctx.restore(); }
  const put = (k, lay, loop, next) => { const o = { k, lay, loop, next, t0: now(), a: 1 }; ON.push(o); return o; };
  const off = k => { ON = ON.filter(o => o.k !== k); };
  function paint(lay, k) {
    if (!ON.length) return; const t = now(); ctx.save(); if (k) ctx.globalCompositeOperation = 'screen'; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    for (const o of ON.slice()) { if (o.lay !== lay) continue; let b = BM[o.k]; if (!b || !b.fr) continue; const S = SH[o.k], n = S[1] * S[2]; let f = Math.floor((t - o.t0) * 24);
      if (f < 0) continue;
      if (f >= n) { if (o.loop) f %= n; else if (o.next && BM[o.next] && BM[o.next].fr) { const p = o.k; o.k = o.next; o.next = null; o.loop = true; o.t0 += n / 24; drop(p); f = 0; b = BM[o.k]; } else { ON.splice(ON.indexOf(o), 1); continue; } }
      if (!b.fr[f]) continue; let a = o.a * (k || 1); if (o.fade) a *= Math.min(1, (t - o.t0) / o.fade); if (o.out) a *= Math.max(0, 1 - (t - o.out) / .5);
      ctx.globalAlpha = a; const dr = () => ctx.drawImage(b.fr[f], S[5], S[6], S[7], S[8]); if (/^bh/.test(o.k) && window.QLFIGHT && QLFIGHT.dimmed) QLFIGHT.dimmed(dr); else dr();   /* 白虎的虚影正好在青龙头像下巴底下：头像出来时，跟场景里那条龙一起让开 */ }
    ctx.restore(); }
  // 接到四象剑坪自己的画法上：贴地的光画在石面上、人脚下；剑光、仪器光、天上的光画在夜色层之后
  const R = window.R871; if (!R) return; const pk = R.pack;
  R.pack = async function (id) { const b = await pk.apply(this, arguments); if (id === ID && b && b.r871 && !b.r871._o1241) { b.r871._o1241 = 1; const g = b.r871.ground, h = b.r871.high;
    b.r871.ground = function (t) { g.call(this, t); if (live) paint('G'); }; b.r871.high = function (t) { h.call(this, t); if (live) { dusk(b); relight(); paint('G', .5); paint('T'); drawSword(); castFx(); } }; } return b; };
  // 夜色层会把人也压暗：人物在夜色之后再照亮一遍（被东西挡住时不照，免得透过去）
  function relight() { const az = typeof AZ === 'function' ? AZ() : 1, T = world.map && world.map.T, t = now();
    for (const a of world.actors) { if (a.hidden) continue; const k = a.key === 'w_xingxuan' ? .9 : .66;
      if (T && a.key !== 'w_xingxuan' && T.objs.some(o => o.sy > a.y + 2 && o.w && !o.flat && a.x > o.x + 14 && a.x < o.x + o.w - 14 && a.y - 70 > o.y && a.y - 70 < o.y + o.h)) continue;
      const al = a.alpha; a.alpha = (al == null ? 1 : al) * k; ctx.save(); try { if (az !== 1) { ctx.translate(a.x, a.y); ctx.scale(az, az); ctx.translate(-a.x, -a.y); } drawActorT(a, t); } catch (e) {} ctx.restore(); a.alpha = al; } }
  // ---------- 声音 ----------
  const AU = {}; const quiet = () => { try { return document.hidden || typeof AUD === 'undefined' || AUD.muted || !AUD.mode; } catch (e) { return true; } };
  function snd(k, v, loop) { if (quiet()) return null; try { const a = new Audio(SFX + k + '.mp3' + V0); a.volume = (v == null ? .8 : v) * (window.QLFIGHT && QLFIGHT.talking && QLFIGHT.talking() ? .4 : 1); a.loop = !!loop; a.play().catch(() => {}); if (loop) AU[k] = a; return a; } catch (e) { return null; } }
  function hush(k) { const a = AU[k]; if (!a) return; delete AU[k]; const iv = setInterval(() => { a.volume = Math.max(0, a.volume - .06); if (a.volume <= 0) { clearInterval(iv); a.pause(); } }, 60); }
  // ---------- 走位 ----------
  const P = (x, y) => [x / 64 - .5, y / 64 - .8];
  async function path(a, pts, spd) { for (const [x, y] of pts) await moveActor(a, x, y, spd || 170); }
  const face = (a, d) => { a.face = d; a.face8 = null; if (d === 'left') a.dir = -1; if (d === 'right') a.dir = 1; };
  const cam = (x, y) => { world.camFocus = [x, y]; };
  const glide = (x, y, ms) => { const c0 = (world.camFocus || [world.player.x, world.player.y]).slice(); return tween(ms, t => { const u = t * t * (3 - 2 * t); world.camFocus = [c0[0] + (x - c0[0]) * u, c0[1] + (y - c0[1]) * u]; }); };
  const until = async (t0, f) => { const ms = (t0 + f / 24 - now()) * 1000; if (ms > 0) await sleep(ms); };
  const untilSaid = async () => { while (typeof dialog !== 'undefined' && dialog) await sleep(60); };
  function wake(k, t0, s) { const q = put(k + '1', 'T', false, k + '2'); q.t0 = t0; if (s) snd(s, .85); sheet(k + '2'); }
  let SWORD = null, shakeSword = 0;
  // 插在盘心的寒星剑：用背包里那把剑的原图，剑尖朝下插着，脚下一圈柔光
  function drawSword() { if (!SWORD || !window.R1240MAT) return; const q = R1240MAT.PIC.w_hanxing || R1240MAT.PIC.w_hantie, im = q && R1240MAT.im(q[0]); if (!im) return; const h = 156, z = h / Math.hypot(q[3], q[4]), w = q[3] * z, k = q[4] * z;
    ctx.save(); ctx.beginPath(); ctx.rect(SWORD.x - 80, SWORD.y - 200, 160, 200); ctx.clip(); ctx.translate(SWORD.x, SWORD.y - h / 2 + 16); ctx.rotate(Math.PI * .75 + .06); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, q[1], q[2], q[3], q[4], -w / 2, -k / 2, w, k); ctx.restore(); }
  if (window.TOD) window.TOD = (o => function () { return live && world.mapName === ID ? 'night' : o.apply(this, arguments); })(window.TOD);   // 十八岁生辰那一夜：剑坪也是夜里，和后山、开打后的背景接得上
  function end() { live = false; if (FLAG) { FLAG[0].objs.push(FLAG[1]); FLAG = null; } if (DOORS) { DOORS[0].doors = DOORS[1]; DOORS = null; } CZ.q = null; CZ.im = {}; ON = []; for (const k in BM) drop(k); for (const k in AU) hush(k); SWORD = null; world.camFocus = null; }

  // ---------- 说话带配音 ----------
  let cur = null;
  function V(id, who, text) { try { if (cur) cur.pause(); } catch (e) {} cur = null; try { if (!quiet() && !(window.R379 && R379.ff) && localStorage.getItem('r227_vo_off') !== '1') { cur = new Audio('r1267open/vo/' + id + '.mp3' + V1); cur.volume = .95; cur.play().catch(() => {}); } } catch (e) {} return say(who, text).then(r => { try { if (cur) cur.pause(); } catch (e) {} cur = null; return r; }); }
  // ---------- 后山：青龙石像（Codex R1062，石像在地图上 716,181 / 204×209，原画石像 314×322） ----------
  const SX = 716, SY = 181, SK = 204 / 314, STI = {}, LAY = { wake: [416, 448, -50, -84, 8, 48], idle: [416, 448, -50, -84, 8, 48], back: [896, 912, -480, -272, 4, 40], front: [896, 912, -480, -272, 4, 40] };
  // 先解好切好再用：边画边解会卡住半秒多（作者那条「传送」只剩三四帧就是这么来的）
  const im = k => { let o = STI[k]; if (!o) { o = STI[k] = { fr: null }; (async () => { try { const b = await (await fetch('r1267open/st/' + k + '.webp' + V1)).blob(), L = LAY[k.replace(/\d$/, '')], fr = await slice(b, L[0], L[1], mobile ? .5 : .75); if (STI[k] === o) o.fr = fr; else fr.forEach(x => x.close()); } catch (e) { delete STI[k]; } })(); } return o.fr ? o : null; }, drop2 = () => { for (const k in STI) { if (STI[k].fr) STI[k].fr.forEach(x => x.close()); delete STI[k]; } }, ready = ks => ks.every(k => im(k));
  let ST = null, SUM = null;   // ST = {k, t0}：石像亮；SUM = t0：接引
  function cell(k, f) { const [w, h, ox, oy, c, n] = LAY[k]; f = Math.max(0, Math.min(n - 1, f)); let q = f, name = k; if (k === 'back' || k === 'front') { const p = f < 16 ? 0 : f < 32 ? 1 : 2; q = f - p * 16; name = k + (p + 1); } const m = im(name); if (!m || !m.fr[q]) return; ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(m.fr[q], SX + ox * SK, SY + oy * SK, w * SK, h * SK); ctx.restore(); }
  function statue() { if (!ST || world.mapName !== 'tj_houshan') return; const f = Math.floor((now() - ST.t0) * 24); if (ST.k === 'wake' && f >= 48) { ST = { k: 'idle', t0: ST.t0 + 2 }; return statue(); } cell(ST.k, ST.k === 'idle' ? f % 48 : f); }
  if (typeof tileAmbientHigh === 'function') tileAmbientHigh = (o => function () { const r = o.apply(this, arguments); if (world.mapName === 'tj_houshan') { if (!SUM) statue(); else { lightBack(); drawnBack = false; cell('front', Math.floor((now() - SUM) * 24)); } } return r; })(tileAmbientHigh);
  let drawnBack = false; const lightBack = () => { if (drawnBack) return; drawnBack = true; statue(); cell('back', Math.floor((now() - SUM) * 24)); };   // 一帧只画一次：以前按时间隔开，画面一慢就叠好几层，光糊成一片
  drawActorT = (o => function (a) { if (SUM && world.mapName === 'tj_houshan') lightBack(); return o.apply(this, arguments); })(drawActorT);
  // 接引光落脚的地方：原画里两人脚底正中 (301.5,794.3)
  const FEET = [SX + (301.54 - 480) * SK, SY + (794.3 - 272) * SK];

  // ---------- 星旋催动观星仪（Codex R1077，作者 12-23 19:01：「星旋手里有一道光，一道光闪过去」） ----------
  // 24 张人物（每格 240×360，脚底 (152.25,348)）：第 12 张出手，13–18 稳住循环，19 起收手；三样光黑底，叠加着画
  const TIP = [[250, 280], [248, 281], [241, 226], [266, 158], [268, 139], [259, 111], [260, 93], [251, 81], [247, 78], [282, 94], [303, 85], [309, 39], [308, 35]], AT = [0, .23, .37, .5, .63, .77, .9, 1.03, 1.17, 1.27, 1.33, 1.4], REL = 1.4, YI = [1235, 104];
  const CZ = { q: null, im: {}, load() { for (const k of ['xx', 'ju', 'fei', 'zhong']) if (!CZ.im[k]) { const i = CZ.im[k] = new Image(); i.src = 'r1267open/cast/' + k + '.webp' + V1; if (i.decode) i.decode().catch(() => {}); } }, ok: () => ['xx', 'ju', 'fei', 'zhong'].every(k => CZ.im[k] && CZ.im[k].complete && CZ.im[k].naturalWidth) };
  const castF = q => { if (q.out && now() >= q.out) return Math.min(23, 18 + Math.floor((now() - q.out) / .133)); const t = now() - q.t0; if (t >= 1.5) return 12 + Math.floor((t - 1.5) / .1167) % 6; let i = 0; while (i < 11 && t >= AT[i + 1]) i++; return i; };
  const manK = () => .46 * (typeof AZ === 'function' ? AZ() : 1), tipAt = (a, f) => { const p = TIP[Math.min(12, f)], z = manK() / 2; return [a.x + (p[0] - 203) * z, a.y + (p[1] - 464) * z]; };
  drawActorT = (o => function (a) { const q = a && a._c1077; if (!q || a.hidden || !CZ.ok()) return o.apply(this, arguments); const f = castF(q), z = .46;
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.30)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 20, 7, 0, 0, 7); ctx.fill(); ctx.globalAlpha *= a.alpha == null ? 1 : a.alpha; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(CZ.im.xx, f % 6 * 240, Math.floor(f / 6) * 360, 240, 360, a.x - 101.5 * z, a.y - 232 * z, 160 * z, 240 * z); ctx.restore(); })(drawActorT);
  function castFx() { const q = CZ.q; if (!q || !CZ.ok()) return; const t = now() - q.t0, k = manK() / .46, at = (im, f, c, w, h, x, y, s) => ctx.drawImage(im, f % c * w, Math.floor(f / c) * h, w, h, x - s / 2, y - s * h / w / 2, s, s * h / w);
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.imageSmoothingQuality = 'high';
    const g = Math.floor((t - .4) * 15); if (g >= 0 && t < REL) { const [x, y] = tipAt(q.a, castF(q)); at(CZ.im.ju, Math.min(15, g), 4, 200, 200, x, y, 54 * k); }
    // 飞：从指尖出去，先顺着手指往上，再弯过去落在仪器正中；刚出手时只露出飞过的那一截尾巴
    const u = (t - REL) / q.fly; if (u >= 0 && u < 1) { const S0 = q.S || (q.S = tipAt(q.a, 11)), C = [S0[0] + (YI[0] - S0[0]) * .34, S0[1] + (YI[1] - S0[1]) * .62], v = u * (.62 + .38 * u), w = 1 - v, X = w * w * S0[0] + 2 * w * v * C[0] + v * v * YI[0], Y = w * w * S0[1] + 2 * w * v * C[1] + v * v * YI[1], dx = 2 * w * (C[0] - S0[0]) + 2 * v * (YI[0] - C[0]), dy = 2 * w * (C[1] - S0[1]) + 2 * v * (YI[1] - C[1]);
      const f = Math.floor((t - REL) * 24) % 16, z = .62 * k, far = Math.hypot(X - S0[0], Y - S0[1]) / z, sx = Math.max(0, 540 - far); const tl = CZ.cv || (CZ.cv = Object.assign(document.createElement('canvas'), { width: 672, height: 96 })), g2 = tl.getContext('2d'); g2.globalCompositeOperation = 'source-over'; g2.clearRect(0, 0, 672, 96); g2.drawImage(CZ.im.fei, f % 2 * 672, Math.floor(f / 2) * 96, 672, 96, 0, 0, 672, 96);
      const m = g2.createLinearGradient(Math.min(sx, 500), 0, Math.min(sx + 220, 536), 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, '#000'); g2.globalCompositeOperation = 'destination-in'; g2.fillStyle = m; g2.fillRect(0, 0, 672, 96);   // 尾巴根上淡出去，不留一刀切的边
      ctx.save(); ctx.translate(X, Y); ctx.rotate(Math.atan2(dy, dx)); ctx.drawImage(tl, -540 * z, -48 * z, 672 * z, 96 * z); ctx.restore(); }
    const h = Math.floor((t - REL - q.fly) * 20); if (h >= 0 && h < 20) at(CZ.im.zhong, h, 5, 256, 256, YI[0], YI[1], 250);
    ctx.restore(); }
  const hushA = (a, after = 0) => { if (a) setTimeout(() => { const iv = setInterval(() => { a.volume = Math.max(0, a.volume - .04); if (a.volume <= 0) { clearInterval(iv); a.pause(); } }, 50); }, after); };

  // ---------- 剑坪上的青龙：r1265ql 那条龙直接画进地图（缩小一点，从青龙剑里钻出来） ----------
  let DR = null; const DK = .72, SWQ = [364, 452];
  const drLayer = { t: 0, draw() { if (world.mapName === ID && !battle && window.QLFIGHT && QLFIGHT.drawSub) QLFIGHT.drawSub(); if (!DR || world.mapName !== ID || (typeof battle !== 'undefined' && battle)) return; const { L, ox, oy } = DR; ctx.save(); ctx.translate(ox, oy); ctx.scale(DK, DK); try { QLFIGHT.dim(); if (!QLFIGHT.dimmed(() => { L.drawBack(ctx); L.drawFront(ctx); })) L.step(); } finally { ctx.restore(); } } }; S.overlay.unshift(drLayer);   // 垫在最底下：弹「获得物品」时龙不能盖在框上
  async function dragonOut() { QL.load(); QLFX.want(['floor', 'dust']); for (let i = 0; i < 160 && !(QL.ready() && QLFX.ready(['floor', 'dust'])); i++) await sleep(50); const z = VZ(), c = world.cam || { x: 0, y: 0 }, sx = (SWQ[0] - c.x) * z, sy = (SWQ[1] - c.y) * z, ox = Math.max(280, Math.min(470, sx + 90)) - DK * 300, oy = 322 - DK * 360;
    const L = QL.make(); L.noFloor = 1; DR = { L, ox, oy }; const d = L.go('enter'); snd('out', .6); snd('roar_in', 1); S.shake = 10; return d; }

  // 换完图怎么露脸：图没好之前黑幕留着，载入插画画在黑幕上面（地名牌、任务框都露不出来）；图一好就撤黑幕，从插画直接化到地图。图早就好了、没盖插画 → 照常从黑里亮起来
  async function unveil(ms) { const ld = () => typeof MAP_LOADING === 'function' && MAP_LOADING(), sh = () => window.LOADING_SHOWN ? LOADING_SHOWN() : 0, t = now(); let up = 0;
    for (let i = 0; now() - t < 65; i++) { await new Promise(r => requestAnimationFrame(r)); if (sh() >= .99) up = 1; else if (up || (i > 5 && !ld())) break; }   // up：插画盖上了；等到它自己开始变淡（那才是真好了）
    if (up && sh() > .5) S.fade = 0; else await fadeIn(ms); }

  const HERO = [742, 522], XX = [812, 520];
  async function after(p, o = {}) {   // 接在「你修炼，是为了什么」那段后面
    const F = S.flags; Promise.all([]).then(() => ['wake', 'idle'].forEach(im)); QL.load(); QLFIGHT.faces(); setTimeout(() => R779Maps.prepare(ID).catch(() => {}), 2500); try { for (const v of ['light', 'dark']) { const i = new Image(); i.src = window.LOADING_TITLE_SRC ? LOADING_TITLE_SRC(ID, v) || '' : 'r163/' + ID + '_' + v + '.webp'; } } catch (e) {}
    // 后山的星旋原来是画在物件里、不会动的一张；换成同一个人的走路小人，站在原处
    let xx = (world.actors || []).find(a => a.key === 'w_xingxuan'); if (!xx) { const T = world.map && world.map.T, q = T && (T.objs || []).find(q => q.id === 'xingxuan'); xx = addActor('w_xingxuan', q ? q.ax : p.x - 70, q ? q.ay : p.y - 6, '星旋', '#cfe0ff'); xx.h = 104; xx.labelOff = true; face(xx, 'right'); if (q) T.objs = T.objs.filter(k => k !== q); }
    for (let i = 0; i < 120 && !ready(['wake', 'idle']); i++) await sleep(50);
    // 石像醒
    ST = { k: 'wake', t0: now() }; snd('wake', .9); S.shake = 6; await sleep(420); S.shake = 9; face(p, 'up'); if (xx) face(xx, 'up'); await sleep(900);
    // 作者 12-23 17:11「就用老版的」：前后全是老版原词原声，中间只补这几句（作者的原话）
    ['back1', 'back2', 'back3', 'front1', 'front2', 'front3'].forEach(im);
    let quake = 3; const Q2 = setInterval(() => { S.shake = Math.max(S.shake || 0, quake); }, 90);   // 石像亮了，地开始震
    await V('n1', '叶孤星·惊', '发生了什么事？这石像怎么亮了？');
    quake = 7; snd('wake', .9); await sleep(350);
    await V('n2', '星旋·坏笑', '嘿嘿，没事，先考验考验你。');
    // 接引：两人走到光落下来的地方，光裹住，人没了
    for (let i = 0; i < 160 && !ready(['back1', 'back2', 'back3', 'front1', 'front2', 'front3']); i++) await sleep(50);
    if (xx) moveActor(xx, FEET[0] + 40, FEET[1], 700); await moveActor(p, FEET[0] - 38, FEET[1], 700);   /* 唰的一下 */ face(p, 'up'); if (xx) face(xx, 'up'); R779Maps.prepare(ID).catch(() => {}); ['yi1', 'yi2'].forEach(k => sheet(k).catch(() => {}));
    SUM = now(); snd('press', .8); snd('up', .7); await sleep(1250); S.shake = 8; p.hidden = true; if (xx) xx.hidden = true; await sleep(330); clearInterval(Q2); await fadeOut(260); await sleep(50); SUM = null; ST = null; drop2();
    await swordGround(p, o); }

  async function swordGround(p0, o) {
    const F = S.flags; live = true; ON = []; try { await R779Maps.prepare(ID); } catch (e) {}
    const [c, r] = P(588, 690), mw = window.LOAD_MUSIC_WAIT; window.LOAD_MUSIC_WAIT = 1; setTimeout(() => { window.LOAD_MUSIC_WAIT = mw; }, 6000); { let k = null; try { const e = window.R478 && R478.lore(ID); k = e && e.k; } catch (er) {} if (k && !(F.r478 && F.r478[k])) { (F.r478 = F.r478 || {})[k] = 1; LK = k; } }   /* 这一跳是被光送过去的，不停下来看来历；以后自己走来再看 */
    // 图早就备好了，零点几秒就换完：载入插画先按住不放，不然黑幕里会闪一下亮图；真要等（过了 0.9 秒还没好）才照常盖插画
    const LY = window.LOADING_LAYER, LD = LY && LY.draw, LT = now() + .9; let slow = 0; if (LD) LY.draw = function () { if (!slow && now() > LT && typeof MAP_LOADING === 'function' && MAP_LOADING()) slow = 1; if (slow) return LD.apply(this, arguments); };
    tileSetMap(ID, c, r, 'up');   /* 传送：不为等曲子停在载入图上 */ world.banner = null;   /* 地名由下面的字幕报，不再叠一块地名牌 */ world.locked = true; S.hud = false; S.scene = drawMap; world.camFocus = [650, 580];
    for (let i = 0; i < 400 && !(R779Maps.get(ID) && R779Maps.get(ID).r871 && !(typeof MAP_LOADING === 'function' && MAP_LOADING())); i++) await sleep(50);
    { const T = world.map && world.map.T, k = T && T.objs ? T.objs.findIndex(o => /i252/.test(o.uid || '')) : -1; if (k >= 0) FLAG = [T, T.objs[k]], T.objs.splice(k, 1); }   // 坪子正南那面旗挡在两人身前，这场戏先收起来
    { const T = world.map && world.map.T; if (T && T.doors && T.doors.length) { DOORS = [T, T.doors]; T.doors = []; } }   // 出口的牌子也收起来
    const p = world.player; p.hidden = false; p.x = 700; p.y = 706; face(p, 'up'); world.followers = []; world.actors = world.actors.filter(a => a === p);
    const xx = addActor('w_xingxuan', 790, 716, '星旋', '#cfe0ff'); xx.h = 104; xx.labelOff = true; face(xx, 'up'); F.hs_meet = 1; await Promise.all(['yi1', 'yi2'].map(sheet)); await sleep(300); S.flash = .5; S.flashColor = '#bff7e6'; await fadeIn(700); if (LD) LY.draw = LD; await caption('天剑宗后山 · 四象剑坪', 1400);
    Promise.all(['tide1', 'tide2', 'zq1', 'xw1', 'bh1'].map(sheet)).catch(() => {});
    await sleep(300); face(p, 'left'); await sleep(260); face(p, 'right'); await V('n4', '叶孤星·惊', '这不是剑坪吗？');
    // 星旋上前一步 → 抬手聚光 → 一推，光飞过去 → 打在观星仪上，仪器才转起来
    CZ.load(); glide(980, 420, 1700); await moveActor(xx, 862, 632, 120); face(xx, 'right'); for (let i = 0; i < 60 && !CZ.ok(); i++) await sleep(50);
    if (CZ.ok()) { const q = CZ.q = xx._c1077 = { a: xx, t0: now(), fly: .66 }, till = async s => { const ms = (q.t0 + s - now()) * 1000; if (ms > 0) await sleep(ms); };
      await till(.4); hushA(snd('star', .75), 1500); await till(REL); hushA(snd('out', .4), 650); face(p, 'up'); await till(REL + .1); snd('yi_start', .8); await till(REL + q.fly + .05); S.shake = 5; await till(REL + q.fly + .2); }
    else snd('yi_start', .8);
    // 观星仪亮 → 光在石上漫开 → 四把剑一把接一把醒，青龙最后
    put('yi1', 'T', false, 'yi2'); const T0 = now(); await until(T0, 38); snd('yi_loop', .4, true); snd('tide', .8); await Promise.all(['tide1', 'tide2', 'zq1', 'xw1', 'bh1'].map(sheet)); ['tide3', 'tide4', 'zq2', 'xw2', 'bh2', 'ql1'].forEach(sheet);
    const T1 = Math.max(T0, now() - 38 / 24), td = put('tide1', 'G'); td.t0 = T1 + 38 / 24; [['tide2', 62], ['tide3', 86], ['tide4', 110]].forEach(([k, f]) => { sheet(k); const q = put(k, 'G'); q.t0 = T1 + f / 24; });
    glide(860, 520, 2600); if (CZ.q) CZ.q.out = T1 + 60 / 24;   /* 光漫开了，他才把手放下 */ await until(T1, 72); wake('zq', T1 + 72 / 24, 'zhuque'); await until(T1, 107); wake('xw', T1 + 107 / 24, 'xuanwu'); drop('tide1'); await until(T1, 125); wake('bh', T1 + 125 / 24, 'baihu'); await until(T1, 150); drop('tide2', 'tide3', 'tide4');
    sheet('ql2'); await sheet('ql1'); xx._c1077 = null; CZ.q = null; CZ.im = {}; face(p, 'left'); face(xx, 'left'); glide(640, 540, 900); snd('wake', .9); await sleep(500); S.shake = 8; wake('ql', now(), null); await sleep(1500); S.shake = 12;
    const d = await dragonOut(); await sleep(d * 1000 - 300); S.shake = 14; DR.L.act('roar'); snd('scale', .8); await sleep(1500);
    // 青龙跟叶孤星对两句（青龙的字压在画面底下，不进对话框）
    if (AU.yi_loop) AU.yi_loop.volume = .14; face(p, 'left'); await QLFIGHT.speak('q_who'); await V('n5', '叶孤星·惊', '被九曜剑典选中？……我？');
    await sleep(250);   // 作者 12-23 18:25：开场不捡寒星剑了，剑还在后山那个宝箱里
    face(p, 'left'); await QLFIGHT.speak('q_first'); await V('n6', '叶孤星·坚定', '那我不客气了！');
    S.hero.hp = S.hero.maxhp; S.hero.mp = S.hero.maxmp; DR.L.act('back' in QL.MOVES ? 'back' : 'beam'); hush('yi_loop'); await sleep(350); await fadeOut(260); QLFIGHT.load();
    const L0 = DR; DR = null; const lv = S.hero.lv; await QLFIGHT.run({ here: 1, say: async k => { if (k !== 1) return;   // 被一招打死以后：老版「借力一战」那两句
      await V('jl1', '星旋·坏笑', '啧啧，练气六重果然不行啊……你自己瞎琢磨的那招星落？路子倒也不算太歪。');
      await V('jl2', '星旋·严肃', '借你看看——它将来长成什么样！'); } }); S.hero.hp = S.hero.maxhp; S.hero.mp = S.hero.maxmp;
    // 打完
    p.x = 716; p.y = 676; face(p, 'left'); xx.x = 800; xx.y = 690; face(xx, 'left'); world.camFocus = [700, 560]; off('ql1'); await fadeIn(600);
    face(p, 'right');
    await V('jl3', '叶孤星·惊', '这……是我那招星落？');
    await V('jl4', '星旋·笑', '是你将来的星落。现在嘛——还你那三颗半的小星星。');
    if (!F.qlhun_got) { F.qlhun_got = 1; addItem('m_qlhun', 1); } if (window.itemGet) await itemGet([{ icon: 'ql_soul', name: '青龙之魂', count: '×1', desc: ITEM_DB.m_qlhun.desc }], '青龙认主');
    await V('n7', '星旋·笑', '收好。四大神兽的魂凑齐了，能铸一件威震天下的仙器。');
    // 作者 12-23 18:03：从「小星星」一下跳到「残本」太断。补两句，把老版原来的「要兑换」接回来（老版原声按台词自动配）
    await V('n8', '叶孤星·思', '刚才那一剑……我要怎么练，才能真的使出来？');
    await V('n9', '星旋·坏笑', '修九曜剑典啊。长青剑仙当年，就是靠它走到那一步的。想要？拿一百点来换。');
    await say('叶孤星·怒', '还要兑换？一百点？我才这么几点，你耍我呢？');
    await say('星旋', '咳……玉佩的规矩，宝物都得兑换。我也没想到你这么菜。');
    await say('星旋·坏笑', '不过有办法。你们藏经阁不是有九曜剑典的残本吗？拿来残本抵正版，我做主给你打一折。');
    await say('叶孤星·惊', '残本锁在藏经阁禁区，连长老都不能随便取——你是让我去偷？！被发现了，我爹会把我逐出宗门！');
    await say('星旋·坏笑', '你不说我不说，谁知道？再说你名声早就坏透了，也不差这一件。不拿残本，你就甘心当一辈子废柴？');
    await say('叶孤星·思', '…………');
    await say('叶孤星·坚定', '好！今晚我就去藏经阁走一趟！');
    return home(F); }

  // 收尾：暗下去 → 回后山崖顶，自由走
  async function home(F) {
    await fadeOut(400); await sleep(50); end(); QLFIGHT.faces(0); Object.assign(F, { hs_left: 1, hs_explored: 1, op1267: 1 }); world.hold = false;
    const [c2, r2] = P(742, 540); tileSetMap('tj_houshan', c2, r2, 'down'); world.banner = null;   /* 载入插画上已经写了地名；地名牌留着会和「主线·新目标」叠在一起 */ if (LK && S.flags.r478) delete S.flags.r478[LK]; LK = null; world.camFocus = null; world.locked = true; S.scene = drawMap; S.hud = true; await unveil(600);
    S.quest = '从水亭左侧法阵去藏经阁外院（可先在后山打兽火历练）';
    { const G = F.r532, q = S.quest; if (G) { G.q = q; setTimeout(() => { if (S.quest === q && S.flags.r532 === G) G.q = ''; }, 3200); } }   // 「主线·新目标」晚三秒再报：进图的地名牌（四秒）也在同一个位置，一起出来两块牌子的字会叠住
    toast('点地面行走，点右上角任务可自动寻路 · 问心奖励 ' + (S.hero.bonus || ''), 3200); world.locked = false; try { typeof autoSave === 'function' && autoSave(); } catch (e) {} return 'ok'; }

  // 青龙之魂：图先用 Codex R1053 第 1 张（1249），作者还没挑定
  if (typeof ITEM_DB !== 'undefined' && !ITEM_DB.m_qlhun) ITEM_DB.m_qlhun = { name: '青龙之魂', type: 'mat', desc: '青龙剑灵散去时留下的一缕龙魂。集齐青龙、白虎、朱雀、玄武四魂，可铸仙器「四象镇天印」。', q: 5 };
  if (typeof IMG !== 'undefined' && !IMG.ql_soul) { const i = new Image(); i.onload = () => { IMG.ql_soul = i; }; i.src = 'r1265ql/soul.webp' + V1; }
  const on = !new URLSearchParams(location.search).has('oldopen');
  window.R1267OPEN = { get on() { return on || !!window.__open1267; }, after, swordGround, home, end, put, sheet, drop, off, SH, BM, FEET, get DR() { return DR; }, set ST(v) { ST = v; }, set SUM(v) { SUM = v; }, now,
    try() { window.__open1267 = 1; return part1(); } };
})();
