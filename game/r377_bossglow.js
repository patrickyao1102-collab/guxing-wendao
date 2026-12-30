// ================= R377 · Boss 的光（作者 11-27 凌晨：「Boss 做得尽量好看一点，光感足一点，让它有 Boss 的感觉」）（只进测试版）=================
// 原来妖王 / 主线首领在战斗里只是「放大的普通妖兽」，身上没有光。妖兽本体不重画，这里给所有首领叠四层光：
//   ① 脚下妖阵（Codex R377 seal_<id>，没到之前用代码画的光圈顶着）　② 身后光轮（halo_<id>，慢转 + 呼吸）
//   ③ 身体描边光（把当前这一帧抠成纯色剪影，在身后错位叠八次——只有序列帧妖兽有）　④ 身前往上飘的光尘
// 蓄力时整体更亮、跳得更快；破绽（力竭）时暗下去。六只妖王各用自己的颜色，主线首领用通用的暗红（或它自己的招式色）。
// 地图上妖王巢穴也垫上同一套光轮 / 妖阵。只加显示，不动数值。
(function () {
  if (typeof drawUnit !== 'function' || typeof ctx === 'undefined') return;
  const COL = { boar: [240, 190, 84], wolf: [140, 205, 255], leopard: [255, 140, 60], spider: [255, 214, 90], treant: [130, 230, 140], rhino: [226, 186, 104], boss: [255, 96, 96] };
  // 12-10 查bug：r377/ 里只有这几套光轮 / 妖阵；绛蘅、焚羽等（tw_*）没有自己的图，原来照样去要 seal_tw_* / halo_tw_*，一场 404 十几次 → 没有的不要，直接用通用首领那套
  const HAVE = window.R377_HAVE = window.R377_HAVE || new Set(['boar', 'boss', 'leopard', 'rhino', 'spider', 'treant', 'wolf']);
  const art0 = n => { const m = /^(?:halo|seal)_(.+)$/.exec(n); if (m && !HAVE.has(m[1])) return null; return window.R370_ART ? R370_ART(n, 'r377') : null; };
  // 借别家的光轮 / 妖阵（头目不单画一套）：R377_ALIAS[id] = '借谁的' 或 ['借谁的', 'silver']（去色成银白，金属性用）。COL 也交出去，头目自己登记颜色。
  const ALIAS = window.R377_ALIAS = window.R377_ALIAS || {}; window.R377_COL = COL; ALIAS.xingwolf = ALIAS.xingwolf || 'leopard'; ALIAS.ice = ALIAS.ice || ['boss', 'ice']; COL.ice = [120, 205, 255]; ALIAS.yws = ALIAS.yws || ['boss', 'violet']; COL.yws = [190, 120, 255];   // 幽冥帝君殷无赦：幽紫   // 冰水系首领（寒蛟）：通用光轮去色成冰蓝
  const TINT = {};
  // R712（12-11 审计第 6 条）：塔里几位首领先各配各的颜色（专属光圈画出来之前的过渡）。原来没指定，全走通用那套的红色——金系白虎、水系龙女、土系山神脚下都是同一圈红光。
  //   玄锋 银白（借通用图去色成银白，和星狼一个做法）、霁月 水蓝、焚羽 赤金、庙祝 / 山神 土黄琥珀。绛蘅还是绯红（通用那套本色）。
  const TINT3 = { aqua: [.30, .74, 1.08, 0, 8, 22], redgold: [1.16, .62, .14, 18, 6, 0], amber: [1.04, .76, .30, 10, 6, 0] };   // [红, 绿, 蓝 的倍率, 各自再加多少]
  Object.assign(ALIAS, { tw_baihu: ['boss', 'silver'], tw_longnv: ['boss', 'aqua'], tw_fenyu: ['boss', 'redgold'], shanshen: ['boss', 'amber'] });
  Object.assign(COL, { tw_baihu: [228, 236, 250], tw_longnv: [92, 188, 255], tw_fenyu: [255, 150, 56], shanshen: [232, 178, 86] });
  function silver(im, key, ice) { if (TINT[key]) return TINT[key]; try { const cv2 = document.createElement('canvas'); cv2.width = im.naturalWidth || im.width; cv2.height = im.naturalHeight || im.height; const g = cv2.getContext('2d'); g.drawImage(im, 0, 0);
      const d = g.getImageData(0, 0, cv2.width, cv2.height), a = d.data; for (let i = 0; i < a.length; i += 4) { if (!a[i + 3]) continue; const l = Math.min(255, (a[i] * .5 + a[i + 1] * .4 + a[i + 2] * .1) * 1.12 + 8); if (ice === 'violet') { a[i] = Math.min(255, l * .78 + 10); a[i + 1] = l * .42; a[i + 2] = Math.min(255, l * 1.12 + 25); } else if (TINT3[ice]) { const k = TINT3[ice]; a[i] = Math.min(255, l * k[0] + k[3]); a[i + 1] = Math.min(255, l * k[1] + k[4]); a[i + 2] = Math.min(255, l * k[2] + k[5]); } else if (ice) { a[i] = l * .45; a[i + 1] = Math.min(255, l * .82); a[i + 2] = Math.min(255, l * 1.15 + 20); } else { a[i] = l * .93; a[i + 1] = l * .97; a[i + 2] = Math.min(255, l * 1.04); } } g.putImageData(d, 0, 0); return (TINT[key] = cv2); } catch (e) { return im; } }
  const art = n => { const m = /^(halo|seal)_(.+)$/.exec(n), al = m && ALIAS[m[2]]; if (!al) return art0(n); const [src, tint] = Array.isArray(al) ? al : [al, null], im = art0(m[1] + '_' + src); return im && (tint === 'silver' || tint === 'ice' || tint === 'violet' || TINT3[tint]) ? silver(im, n, tint === 'ice' ? true : tint === 'violet' || TINT3[tint] ? tint : false) : im; };
  const hex = h => { const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(h || ''); return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : null; };
  const lift = c => { const mx = Math.max(c[0], c[1], c[2], 1), k = Math.max(1, 235 / mx); return c.map(v => Math.min(255, Math.round(v * k * .92 + 20))); };   // 太暗的招式色提亮一点
  // R1219（作者 12-19：「方烈、周虎的光环为什么用的是绛蘅的」「魔族首领的光环也不对」）：通用那套 halo_boss / seal_boss 就是绛蘅的光圈（12-12 她留用的那套），
  //   原来凡是没有自己那套图的首领（idOf 落到 'boss'）都套它。改成：原样的 boss 那套只给绛蘅（塔一层 tw_bianhua）用；
  //   别的落到 'boss' 的首领（周虎、方烈、魔族高手等）、以及没有自己光圈图也没登记借用的头目，不画妖阵 / 光轮（不借绛蘅的，也不画代码圈），
  //   只留原来就有的身后暗底、地上光晕、身体描边光和光尘（用它自己的颜色）。六位妖王、星狼、寒蛟、殷无赦、塔里各层的登记照旧不动。
  //   等 Codex 给这几位画了各自的光圈，放进 r377/ 并在 HAVE 里登记、给首领设 u._r377 即可。window.R377_BORROW = true 回到老的借用规则。
  const isJH = u => !!u && ((u._tw && u._tw.id === 'tw_bianhua') || u._id === 'tw_bianhua');
  const ownRing = (id, u) => { if (window.R377_BORROW) return id; if (id === 'tw_bianhua' || isJH(u)) return 'boss';   // 绛蘅（塔一层，idOf 给 tw_bianhua）：她自己那套
    if (id === 'boss') return u ? null : 'boss'; return HAVE.has(id) || ALIAS[id] ? id : null; };   // u 为空 = 地图巢穴，照旧
  const idOf = u => u._r377 || (u._yw && u._id) || (!u._yw && /^烈焰妖豹/.test(u.name || '') ? 'leopard' : 'boss');   // 剧情里那只「烈焰妖豹（凝丹四重）」就是妖王烈焰妖豹本尊，用它自己的   // u._r377：首领自己指定一套光（如寒蛟用冰蓝）
  const colOf = u => COL[u._r377] || COL[u._id] || (u.fxColor && hex(u.fxColor) ? lift(hex(u.fxColor)) : COL.boss);
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;
  setTimeout(() => { for (const k of ['boss', 'boar', 'wolf', 'leopard', 'spider', 'treant', 'rhino']) { art('halo_' + k); art('seal_' + k); } }, 14000);

  // ---- 当前这一帧的纯色剪影（序列帧妖兽）----
  const SIL = document.createElement('canvas'), sg = SIL.getContext('2d'), SIM = {};
  R846Memory.onBattleEnd(() => {
    for (const k in STC) { R846Memory.drop(STC[k].cv); delete STC[k]; }
    R846Memory.purge(SIM); R846Memory.purge(TINT); SIL.width = SIL.height = 0;
  });
  function vsFrame(u, now) { const V = window.VSPRITES && VSPRITES[(u && u._vk) || (u && u.key)]; if (!V) return null; let im = SIM[V.id];
    if (!im) { im = SIM[V.id] = new Image(); im.src = 'rig/' + V.id + '.webp' + (window.RIG_VER && RIG_VER[V.id] ? '?v=' + RIG_VER[V.id] : ''); } if (!im.complete || !im.naturalWidth) return null;
    const m = V.meta; let f = -1, id = V.id, pn = 0; if (u._va != null) { f = m.idleEnd + 1 + Math.floor((now - u._va) * (m.afps || 20)); if (f >= m.n) f = -1; }
    if (f < 0) { const L = m.idleEnd + 1, k = Math.floor((now + (u.x % 3)) * (m.ifps || 8)) % (m.loop ? L : (L * 2 - 2 || 1)); f = m.loop || k < L ? k : L * 2 - 2 - k; }
    if (m.map) f = m.map[f]; if (m.per) { const pg = Math.floor(f / m.per); f = f % m.per; if (pg) { let q = SIM[V.id + '_p' + pg]; if (!q) { q = SIM[V.id + '_p' + pg] = new Image(); q.src = 'rig/' + V.id + '_p' + pg + '.webp' + (window.RIG_VER && RIG_VER[V.id + '_p' + pg] ? '?v=' + RIG_VER[V.id + '_p' + pg] : ''); } if (q.complete && q.naturalWidth) im = q; else f = 0; if (im === q) { id = V.id + '_p' + pg; pn = pg; } } } const H = V.h * ((window.VS_SCALE || {})[u.key] || 1); return { im, m, f, H, S: H / m.fh, id, pg: pn }; }
  function silhouette(fr, c) { const m = fr.m, w = Math.ceil(m.fw / 2), h = Math.ceil(m.fh / 2); if (SIL.width !== w || SIL.height !== h) { SIL.width = w; SIL.height = h; } else sg.clearRect(0, 0, w, h);
    sg.globalCompositeOperation = 'source-over'; sg.drawImage(fr.im, (fr.f % m.cols) * m.fw, Math.floor(fr.f / m.cols) * m.fh, m.fw, m.fh, 0, 0, w, h);
    sg.globalCompositeOperation = 'source-in'; sg.fillStyle = rgba(c, 1); sg.fillRect(0, 0, w, h); sg.globalCompositeOperation = 'source-over'; return SIL; }

  // ================= 12-24（二层组）· 首领的本体和描边光：每格动画只从大图集里取一次，画面不变 =================
  // 原来每一帧都从整张大图集里现抠两回（本体一回、剪影一回），剪影再错位叠 8 遍。玄锋的图集有 3360×2613，先走过剧情、内存紧的时候，
  // 浏览器每帧都把整张重新解开两遍，云端实测一帧 600～900 毫秒，八成花在这上面。现在每格动画第一次用到时取出来存着，以后只碰那一小张：
  //   本体　甲：浏览器用软件画的时候（云端），照它自己缩图的规矩取，站着、冲刺、抖动、推镜头贴出来都和现画的一样（先各画一遍比过，对得上才用甲）；
  //   　　　乙：用显卡画的时候（手机、电脑），按站定时屏幕上的实际大小存，站着不动一模一样，动起来按小数位置贴，镜头推近拉远时照老办法现画。
  //   描边光　站着不动：8 遍先叠好存一张，贴一次；动的时候：甲照样叠 8 遍，只是剪影用存好的；乙直接贴叠好的那张。
  // 打完全部放掉（R846 那套收尾里）；打的时候也有上限，先放最久没用的，不会越打越占。关掉：window.R377_BAKE = false
  const BK = new Map(), HOME = new WeakMap(), WAY = new Map(), AHEAD = new Set(), CAP = (R846Memory.mobile ? 48 : 120) * 1048576; let BKB = 0;
  const bkFree = o => { if (!BK.delete(o.k)) return; BKB -= o.size; R846Memory.drop(o.cv); };
  R846Memory.onBattleEnd(() => { for (const o of [...BK.values()]) bkFree(o); AHEAD.clear(); });
  window.R377_BAKED = () => ({ n: BK.size, mb: +(BKB / 1048576).toFixed(1), cap: CAP / 1048576, way: [...WAY].map(([k, v]) => k.split('/').pop() + (v.ok ? ' 甲' : ' 乙')) });
  // 换了形态、这几套图以后不画了：中途就放掉，不等打完（玄锋变身时 r1168bh/bh.js 来叫）
  window.R377_FREE = ids => { for (const o of [...BK.values()]) if (ids.includes(o.k.split('|')[1])) bkFree(o); for (const id of ids) if (SIM[id]) { R846Memory.drop(SIM[id]); delete SIM[id]; } };
  const eq = (a, b) => Math.abs(a - b) < 1e-6, whole = v => Math.abs(v - Math.round(v)) < 1 / 256;
  const take = k => { const o = BK.get(k); if (o) { BK.delete(k); BK.set(k, o); } return o; };
  function keep(k, w, h, paint, o = {}) { const size = w * h * 4; if (!(size > 0) || size > CAP / 6) return null; while (BK.size && BKB + size > CAP) bkFree(BK.values().next().value);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'); g.imageSmoothingEnabled = ctx.imageSmoothingEnabled; g.imageSmoothingQuality = ctx.imageSmoothingQuality; paint(g);
    BK.set(k, Object.assign(o, { k, cv, size })); BKB += size; return o; }
  // 记首领此刻的变换；连着两帧一模一样 = 站定了，就按这时的缩放和小数位置存
  function stand(u, M) { let h = HOME.get(u); if (!h) HOME.set(u, h = {}); const L = h.M; h.M = M;
    h.still = !!L && !u.ox && !u.oy && !(S.shake > 0) && !M.b && !M.c && M.a < 0 && M.d > 0 && eq(L.a, M.a) && eq(L.d, M.d) && eq(L.e, M.e) && eq(L.f, M.f); if (h.still) h.Q = M; return h; }
  const CELLS = new WeakMap();   // 这一页图集里有哪几格：全部的、待机用的
  function cells(m, pg) { let T = CELLS.get(m); if (!T) CELLS.set(m, T = {}); if (T[pg]) return T[pg];
    const pick = n => [...new Set(Array.from({ length: n }, (_, i) => m.map ? m.map[i] : i))].filter(f => (m.per ? Math.floor(f / m.per) : 0) === pg).map(f => m.per ? f % m.per : f);
    return T[pg] = { all: pick(m.n), idle: pick(m.idleEnd + 1) }; }
  const raw = (g, im, m, f, Sc) => g.drawImage(im, (f % m.cols) * m.fw, Math.floor(f / m.cols) * m.fh, m.fw, m.fh, -m.footX * Sc, -m.footY * Sc, m.fw * Sc, m.fh * Sc);   // 原来的画法
  // ---- 甲 ----
  const layA = (g, o, m, Sc) => { g.imageSmoothingQuality = 'low'; g.drawImage(o.cv, 0, 0, o.cv.width, o.cv.height, -m.footX * Sc, -m.footY * Sc, m.fw * Sc, m.fh * Sc); };
  function matchA(m, Sc, x, y, p, q) { const w = Math.ceil(m.fw * Sc * x) + 6, h = Math.ceil(m.fh * Sc * y) + 6;   // 垫不透明底色，同一个位置（带小数）两种画法各画一遍：最多差几级、平均几乎没差才算一样
    const D = paint => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); g.imageSmoothingEnabled = ctx.imageSmoothingEnabled; g.imageSmoothingQuality = ctx.imageSmoothingQuality; g.fillStyle = '#5a6a80'; g.fillRect(0, 0, w, h); g.setTransform(-x, 0, 0, y, (m.fw - m.footX) * Sc * x + 2.4, m.footY * Sc * y + 2.6); paint(g); const d = g.getImageData(0, 0, w, h).data; c.width = c.height = 0; return d; };
    const A = D(p), B = D(q); let sum = 0; for (let i = 0; i < A.length; i++) { const d = Math.abs(A[i] - B[i]); if (d > 12) return false; sum += d; } return sum / A.length < .15; }
  function cellA(u, id, im, m, f, Sc, M) { if (R846Memory.mobile) return null; const x = Math.hypot(M.a, M.b), y = Math.hypot(M.c, M.d), tw = Math.round(m.fw * Sc * x), th = Math.round(m.fh * Sc * y), h = HOME.get(u), W0 = WAY.get(id), old = W0 && !(h && h.still && W0.tw !== tw); if (old && !W0.ok) return null;
    let L = 0; const lv = (n, l) => Math.ceil(n / (1 << l)); while (L < 4 && lv(m.fw, L + 1) >= tw && lv(m.fh, L + 1) >= th) L++;   // 缩小时浏览器先把这一格减半（减到不小于目标为止，尺寸向上取整），再缩到位
    const k = 'c' + L + '|' + id + '|' + f, w = lv(m.fw, L), hh = lv(m.fh, L), o = take(k) || keep(k, w, hh, g => g.drawImage(im, (f % m.cols) * m.fw, Math.floor(f / m.cols) * m.fh, m.fw, m.fh, 0, 0, w, hh)); if (!o) return null;
    if (!old) { const ok = matchA(m, Sc, x, y, g => raw(g, im, m, f, Sc), g => layA(g, o, m, Sc)); WAY.set(id, { tw, ok }); if (!ok) { bkFree(o); return null; } }
    return o; }
  // ---- 按站定时的大小存（乙的本体、两种都用的描边光）。返回 null = 这会儿不能用（镜头在推、还没站定过、一圈待机都放不下）----
  function baked(u, k, m, pg, Sc, M, pad, paint) {
    const h = HOME.get(u), Q = h && h.Q; if (!Q || M.b || M.c || !eq(M.a, Q.a) || !eq(M.d, Q.d)) return null;
    const o = take(k); if (o) { if (eq(o.a, Q.a) && eq(o.d, Q.d) && !(h.still && eq(M.e, Q.e) && eq(M.f, Q.f) && !(whole(M.e - o.fe) && whole(M.f - o.ff)))) return o; bkFree(o); }
    const x = -Q.a, y = Q.d, px = pad * x + 3, py = pad * y + 3, l = Math.ceil((m.fw - m.footX) * Sc * x + px), t = Math.ceil(m.footY * Sc * y + py), w = l + Math.ceil(m.footX * Sc * x + px), hh = t + Math.ceil((m.fh - m.footY) * Sc * y + py), fe = Q.e - Math.floor(Q.e), ff = Q.f - Math.floor(Q.f);
    if (w * hh * 8 * cells(m, pg).idle.length > CAP * .9) return null;
    return keep(k, w, hh, g => { g.setTransform(Q.a, 0, 0, Q.d, l + fe, t + ff); paint(g); }, { a: Q.a, d: Q.d, fe, ff, l, t }); }
  function paste(o, M) { const x = M.e - o.fe - o.l, y = M.f - o.ff - o.t; ctx.setTransform(1, 0, 0, 1, whole(x) ? Math.round(x) : x, whole(y) ? Math.round(y) : y); ctx.drawImage(o.cv, 0, 0); }
  const bodyB = (u, id, pg, im, m, f, Sc, M) => baked(u, 'b|' + id + '|' + f, m, pg, Sc, M, 0, g => raw(g, im, m, f, Sc));
  // 本体的一格（index.html 画序列帧那里来拿）；返回 false = 照原来的画
  window.R377_BODY = (u, id, pg, im, m, f, Sc) => { if (window.R377_BAKE === false || !HOME.has(u)) return false; try { const M = ctx.getTransform(), a = cellA(u, id, im, m, f, Sc, M), o = a || bodyB(u, id, pg, im, m, f, Sc, M); if (!o) return false; ctx.save(); if (a) layA(ctx, a, m, Sc); else paste(o, M); ctx.restore(); return true; } catch (e) { return false; } };
  // 描边光：剪影错位叠 8 遍。full = 开场渐亮已经走完
  function outline(u, fr, c, power, sc, ax, ay, full) { const m = fr.m, Sc = fr.S, r = 5 / sc + power * 3; let ex = false;
    const sil = q => { if (!ex) return silhouette(q, c); const k = 's|' + q.id + '|' + q.f + '|' + c, o = take(k); if (o) return o.cv; const s = silhouette(q, c), n = keep(k, s.width, s.height, g => g.drawImage(s, 0, 0)); return n ? n.cv : s; };
    const eight = q => g => { const s = sil(q); g.globalCompositeOperation = 'lighter'; g.globalAlpha = .1 + power * .2; for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; g.drawImage(s, -m.footX * Sc + Math.cos(an) * r, -m.footY * Sc + Math.sin(an) * r, m.fw * Sc, m.fh * Sc); } };
    const stack = (q, M) => baked(u, 'o|' + q.id + '|' + q.f + '|' + power + '|' + c, m, q.pg, Sc, M, r, eight(q));
    ctx.save(); ctx.translate(ax, ay); ctx.scale(-1, 1); let o = null, M = null, h = null;
    if (window.R377_BAKE !== false) try { M = ctx.getTransform(); h = stand(u, M); const W0 = WAY.get(fr.id); ex = !!(W0 && W0.ok); if (full && (h.still || !ex)) o = stack(fr, M); } catch (e) { o = null; }
    if (o) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = 1; paste(o, M); } else eight(fr)(ctx);
    ctx.restore();
    // 站着的时候每帧顺手多备一格，别等出手那一下才取（那时最忙）；快到上限就不备了
    if (o && h.still) try { const f = cells(m, fr.pg).all.find(f => !AHEAD.has(fr.id + '|' + f)); if (f != null) { AHEAD.add(fr.id + '|' + f); if (BKB + o.size * 4 + m.fw * m.fh * 4 < CAP * .85) { ctx.save(); ctx.translate(ax, ay); ctx.scale(-1, 1); try { cellA(u, fr.id, fr.im, m, f, Sc, M) || bodyB(u, fr.id, fr.pg, fr.im, m, f, Sc, M); stack({ ...fr, f }, M); } finally { ctx.restore(); } } } } catch (e) {} }

  // 静态立绘的首领（没有序列帧、也不是骨骼动画的）：剪影只抠一次
  const STC = {};
  function staticSil(u, c) { try { if (typeof IMG === 'undefined' || !u.key || (window.RIG_MAP && RIG_MAP[u.key])) return null; const d = Object.getOwnPropertyDescriptor(IMG, u.key); if (!d || d.get) return null; const im = IMG[u.key]; if (!im || !im.width) return null;
      const k = u.key + '|' + c.join(','); let o = STC[k]; if (!o) { const w = Math.max(1, Math.round(im.width / 2)), h = Math.max(1, Math.round(im.height / 2)), cv2 = document.createElement('canvas'); cv2.width = w; cv2.height = h; const g = cv2.getContext('2d'); g.drawImage(im, 0, 0, w, h); g.globalCompositeOperation = 'source-in'; g.fillStyle = rgba(c, 1); g.fillRect(0, 0, w, h); o = STC[k] = { cv: cv2, ar: im.width / im.height }; }
      return o; } catch (e) { return null; } }

  // ---- 光轮 + 妖阵（战斗和地图共用）：x,y = 脚底；H = 身高 ----
  let curU = null;   // R655：正在画的战斗单位（地图巢穴为 null）
  function back(id, c, x, y, H, t, power, seed) {
    const pulse = .5 + .5 * Math.sin(t * (1.6 + power * 2.4) + seed), a0 = (.35 + power * .65) * (curU && curU._r377k != null ? curU._r377k : 1);   // _r377k：单个首领整体光强（殷无赦 .4）
    let ka = 1, ks = 1; try { const k = curU && window.R377_SEALK && R377_SEALK(curU); if (k) { ka = k.a; ks = k.s; } } catch (e) {}   // R655：首领战脚下光轮减半、略小
    // 先把身后压暗一圈（白天的背景太亮，光叠上去不显）
    { ctx.save(); const cy0 = y - H * .5, g0 = ctx.createRadialGradient(x, cy0, H * .15, x, cy0, H * 1.25); g0.addColorStop(0, `rgba(8,6,10,${.34 * a0})`); g0.addColorStop(.6, `rgba(8,6,10,${.2 * a0})`); g0.addColorStop(1, 'rgba(8,6,10,0)'); ctx.fillStyle = g0; ctx.beginPath(); ctx.arc(x, cy0, H * 1.25, 0, 7); ctx.fill(); ctx.restore(); }
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    // 地上的光
    { const rw = H * 1.05 * ks, g = ctx.createRadialGradient(x, y, 4, x, y, rw); g.addColorStop(0, rgba(c, .42 * a0 * ka)); g.addColorStop(.55, rgba(c, .14 * a0 * ka)); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.save(); ctx.translate(x, y); ctx.scale(1, .3); ctx.translate(-x, -y); ctx.beginPath(); ctx.arc(x, y, rw, 0, 7); ctx.fill(); ctx.restore(); }
    // R712（12-12）：塔里六位首领有了 Codex 画的专属光轮 / 环身后层 / 脚下阵（r712_bossring.js），接管了就不再画下面这套代码光圈；window.R712_RING = false 或网址带 ?oldring 回到老的
    let r712 = false; try { r712 = !!(curU && window.R712R && R712R.back(curU, x, y, a0)); } catch (e) {}
    if (r712) { ctx.restore(); return; }
    const own = ownRing(id, curU); if (!own) { ctx.restore(); return; }   // R1219：没有自己那套光圈的首领不画妖阵 / 光轮（不借别人的，也不画代码圈）
    id = own;
    // 妖阵
    const seal = art('seal_' + id) || (window.R377_BORROW ? art('seal_boss') : null), sw = H * 1.95 * ks;
    if (seal) { ctx.globalAlpha = Math.min(1, (.55 + pulse * .25) * a0 * 1.1) * ka; ctx.drawImage(seal, x - sw / 2, y - sw / 4 + H * .01, sw, sw / 2); ctx.globalAlpha = 1; }
    else { ctx.lineWidth = 3; for (let i = 0; i < 3; i++) { const r = H * (.42 + i * .2) * (1 + pulse * .03) * ks; ctx.strokeStyle = rgba(c, (.5 - i * .13) * a0 * ka); ctx.beginPath(); ctx.ellipse(x, y, r, r * .3, 0, 0, 7); ctx.stroke(); }
      ctx.setLineDash([10, 16]); ctx.lineDashOffset = -t * 30; ctx.strokeStyle = rgba(c, .55 * a0 * ka); ctx.beginPath(); ctx.ellipse(x, y, H * .72 * ks, H * .216 * ks, 0, 0, 7); ctx.stroke(); ctx.setLineDash([]); }
    // 光轮
    const halo = art('halo_' + id) || (window.R377_BORROW ? art('halo_boss') : null), cy = y - H * .56, hs = H * 1.8 * (1 + pulse * .035);
    ctx.globalAlpha = 1; { const g = ctx.createRadialGradient(x, cy, H * .1, x, cy, H * .95); g.addColorStop(0, rgba(c, .2 * a0)); g.addColorStop(.5, rgba(c, .08 * a0)); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, cy, H * .95, 0, 7); ctx.fill(); }
    if (halo) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.translate(x, cy); ctx.rotate(t * .1 + seed); ctx.globalAlpha = Math.min(1, (.5 + pulse * .22) * a0 * 1.05); ctx.drawImage(halo, -hs / 2, -hs / 2, hs, hs); ctx.restore(); }   /* screen：比 lighter 不容易曝成一片白 */
    else { ctx.save(); ctx.translate(x, cy); ctx.rotate(t * .25 + seed); ctx.lineWidth = 2.5; for (let i = 0; i < 2; i++) { const r = H * (.62 + i * .14); ctx.strokeStyle = rgba(c, (.5 - i * .15) * a0 * (.7 + pulse * .3)); ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.stroke(); }
      for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6, r0 = H * .64, r1 = H * (.8 + (i % 2) * .08); ctx.strokeStyle = rgba(c, .35 * a0); ctx.beginPath(); ctx.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); ctx.lineTo(Math.cos(an) * r1, Math.sin(an) * r1); ctx.stroke(); } ctx.restore(); }
    ctx.restore();
  }
  function motes(c, x, y, H, t, power, seed) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const n = 16;
    for (let i = 0; i < n; i++) { const k = (t * (.22 + (i % 5) * .035) + i / n + seed) % 1, px = x + Math.sin(i * 12.9898 + seed * 7) * H * .52 + Math.sin(t * 1.3 + i) * 8, py = y - k * H * 1.15, a = Math.sin(k * Math.PI) * (.45 + power * .5), r = (2.2 + (i % 3)) * (1 - k * .5);
      const g = ctx.createRadialGradient(px, py, 0, px, py, r * 3.2); g.addColorStop(0, rgba([255, 255, 255], a)); g.addColorStop(.35, rgba(c, a * .8)); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(px, py, r * 3.2, 0, 7); ctx.fill(); }
    ctx.restore(); }

  // ---- 战斗 ----
  drawUnit = (orig => function (u) {
    let on = false; try { on = !!(u && u.side === 'enemy' && u.alive && (u._yw || u.boss || u._r377) && !u.eye && !u._noR377 && typeof battle !== 'undefined' && battle); } catch (e) {}   // u._noR377：有自己手绘光效的首领（R908 魔族首领）不叠这套代码光
    if (!on) return orig.apply(this, arguments);
    const now = performance.now() / 1000, t0 = u._glowT0 || (u._glowT0 = now), ramp = Math.min(1, (now - t0) / .9), c = colOf(u), id = idOf(u);
    const power = (u._break > 0 ? .12 : u._charge ? 1 : .62) * ramp, sc = u._scale || 1, ax = u.x + (u.ox || 0), ay = u.y + (u.oy || 0), seed = (u.x * .013) % 6.28;
    let fr = null; try { fr = vsFrame(u, now); } catch (e) {} const H = (u._yw && u._yw.vh) ? u._yw.vh / .92 : fr ? fr.H : (u.h || 260);   /* 重画过的妖王：图集留了出手的余量，光按身体的高度算 */
    const xf = () => { if (sc !== 1) { ctx.translate(ax, ay); ctx.scale(sc, sc); ctx.translate(-ax, -ay); } };
    try { ctx.save(); xf(); curU = u; try { back(id, c, ax, ay, H, now, power, seed); } finally { curU = null; }
      if (fr) outline(u, fr, c, power, sc, ax, ay, ramp >= 1);
      else { const o = staticSil(u, c); if (o) { const br = Math.sin(now * 2.4 + u.x) * 3, h = (u.h || 260) + br, w = h * o.ar, r = 5 / sc + power * 3; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .1 + power * .2;
          for (let i = 0; i < 8; i++) { const an = i * Math.PI / 4; ctx.drawImage(o.cv, ax - w / 2 + Math.cos(an) * r, ay + br * .3 - h + Math.sin(an) * r, w, h); } ctx.restore(); } }
      ctx.restore(); } catch (e) { try { ctx.restore(); } catch (e2) {} }
    const res = orig.apply(this, arguments);
    if (u._r377k == null || u._r377k > .5) try { ctx.save(); xf(); motes(c, ax, ay, H, now, power, seed); ctx.restore(); } catch (e) {}
    return res; })(drawUnit);

  // ---- 首领蓄力时：屏幕四边压一圈它的颜色 ----
  try { S.overlay.push({ draw() { try { const b = typeof battle !== 'undefined' && battle; if (!b || b.state === 'end') return; const e = (b.enemies || []).find(u => u && u.alive && u._charge && (u._yw || u.boss)); if (!e) return;
      const c = colOf(e), t = performance.now() / 1000, a = .2 + .12 * Math.sin(t * 7); ctx.save(); const g = ctx.createRadialGradient(640, 360, 300, 640, 360, 760); g.addColorStop(0, rgba(c, 0)); g.addColorStop(1, rgba(c, a)); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); ctx.restore(); } catch (er) {} } }); } catch (e) {}

  // ---- 妖王登场：开打头一两秒，一道墨带横过屏幕，名号用它自己的颜色亮出来 ----
  try { S.overlay.push({ draw() { try { const b = typeof battle !== 'undefined' && battle, e = b && b._yw; if (!e || !e.alive || b.state === 'end') return; if (b.__warm || (window.FXW_BLOCKING && FXW_BLOCKING())) return;
      const now = performance.now() / 1000; if (!b._r377t) { b._r377t = now; try { S.flash = .5; S.flashColor = rgba(colOf(e), 1); S.shake = 10; playSnd('sfx_ult', .45); } catch (er) {}
        // 登场镜头：先贴在妖王身上，再拉开到全景（作者 11-27 晨：妖王不靠画得大来撑场面，「想想有没有把人物跟远景拉开的效果」）。
        // 用的是技能镜头那个现成的口子（只推战场、不推界面），一秒半后自己交还。
        try { if (!window.__R83ZOOM) { const t0 = performance.now(), ex = e.x + 30, ey = e.y - (e.h || 300) * .5; const zf = () => { const t = (performance.now() - t0) / 1000, D = 1.6; if (t > D || battle !== b) { if (window.__R83ZOOM === zf) window.__R83ZOOM = null; return null; } const k = Math.min(1, Math.max(0, (t - .25) / (D - .25))), ez = 1 - Math.pow(1 - k, 3); return { s: 1.34 - .34 * ez, px: ex, py: ey }; }; window.__R83ZOOM = zf; } } catch (er) {} }
      const dt = now - b._r377t, D = 1.9; if (dt > D) return; const c = colOf(e), a = Math.min(1, dt / .18) * Math.min(1, (D - dt) / .45), sl = (1 - Math.min(1, dt / .22)) * 260, sc = 1 + Math.max(0, .22 - dt) * 1.8;
      ctx.save(); ctx.globalAlpha = a; const g = ctx.createLinearGradient(0, 250, 0, 470); g.addColorStop(0, 'rgba(6,4,3,0)'); g.addColorStop(.22, 'rgba(6,4,3,.86)'); g.addColorStop(.78, 'rgba(6,4,3,.86)'); g.addColorStop(1, 'rgba(6,4,3,0)'); ctx.fillStyle = g; ctx.fillRect(0, 250, W, 220);
      ctx.fillStyle = rgba(c, .75); ctx.fillRect(sl, 296, W, 2); ctx.fillRect(-sl, 424, W, 2);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.translate(640 - sl * .4, 350); ctx.scale(sc, sc);
      ctx.shadowColor = rgba(c, .95); ctx.shadowBlur = 34; ctx.font = `92px ${BRUSH}`; ctx.fillStyle = rgba(c, 1); ctx.fillText(e._ep || '', 0, -6); ctx.shadowBlur = 0;
      ctx.font = `92px ${BRUSH}`; ctx.fillStyle = 'rgba(255,250,236,.92)'; ctx.fillText(e._ep || '', 0, -6);
      ctx.font = `700 24px ${FONT}`; ctx.fillStyle = rgba(c, 1); ctx.fillText((e._tw ? '万妖塔 · 第' + '一二三四五六七八九'[(window.R1840 ? { 3: 4, 4: 3 }[e._tw.n] || e._tw.n : e._tw.n || 1) - 1] + '层' : e._yw && e._yw.mini ? '头目' : '妖王') + '　·　' + ((e._yw && e._yw.name) || '') + '　Lv' + e.lv, 0, 56); ctx.restore(); } catch (er) { try { ctx.restore(); } catch (e2) {} } } }); } catch (e) {}

  // ---- 地图上的妖王巢穴：垫在本体后面 ----
  if (typeof tileAmbientHigh === 'function') tileAmbientHigh = (orig => function (T, cam, now) {
    let ys = []; try { ys = (typeof battle !== 'undefined' && battle) ? [] : window.R370_HERE_ALL ? R370_HERE_ALL() : (window.R370_HERE && R370_HERE()) ? [R370_HERE()] : []; } catch (e) {}
    const t = performance.now() / 1000, gh = y => (y.gh || y.mh * .92);   /* y.gh：身体在地图上的高度（图集给出手留了余量的头目用，光按身体算） */
    for (const y of ys) { try { back(y.id, COL[y.id] || COL.boss, y.pos[0], y.pos[1], gh(y), t, .7, 1.3); } catch (e) {} }
    const r = orig && orig.apply(this, arguments);
    for (const y of ys) { try { motes(COL[y.id] || COL.boss, y.pos[0], y.pos[1], gh(y), t, .6, 1.3); } catch (e) {} }
    return r; })(tileAmbientHigh);
})();
