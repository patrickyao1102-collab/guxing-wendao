// ================= R891 · 四象剑坪东扩：万宝谷口（作者 12-20 08:06「四象剑坪是去万宝谷」）=================
// Codex R891：四象剑坪（tj_yj_c）原画框 1894×1066 向东扩 840 → 2734×1066。东桥过来，山道分岔：北转入峡口（万宝谷口，铁链木栅 + 朱红封条，暂封），
// 东去落星坡（出口从原来的 (1877,580) 挪到新东端 (2717,523)）。
// 拼法照 R891 拼接坐标.json：原画框右侧依次画 01 云海、02 万宝谷山道与峡口（地面层），04 近景栏杆与松树、05 宫灯（物件，和人物按脚底排前后）。
// 夜里用东侧自己的夜景图（R891 说明：东侧夜图已含夜色，不再叠 207 压暗）。
// 通行：原 119×67 格（16 像素）原样保留，东侧按 R891 日景石板路面逐格取（栏杆、草坡、峡口木栅以外）。
// 回退：网址加 ?wbg891off。
(function () {
  'use strict';
  if (new URLSearchParams(location.search).has('wbg891off')) return;
  const ID = 'tj_yj_c', T = typeof TMAPS !== 'undefined' && TMAPS[ID]; if (!T || !T.baked || !window.R891_GRID) return;
  const OW = 1894, W = 2734, H = 1066, X0 = 1894, D = 'r1230wbg/', V = '?v=1';
  const b0 = T.baked; b0.w = W; b0.cols = R891_GRID.cols; b0.rows = R891_GRID.rows; b0.blocked = R891_GRID.blocked; b0.r891 = true;
  const P = (x, y) => [x / 64 - .5, y / 64 - .8];
  const EXIT = [2717, 523], GATE = [2318, 387];
  // 去落星坡的出口挪到新东端；落星坡回来落在新东端西侧
  const fixExits = () => {
    for (const e of T.exits || []) if (e.to === 'tj_luoxing') { e.x = Math.floor(EXIT[0] / 16) - 3; e.y = Math.floor(EXIT[1] / 16) - 3; e.w = 4; e.h = 6; e.spotAt = EXIT.slice(); e.r891 = true; }
    const LX = TMAPS.tj_luoxing; if (LX) for (const e of LX.exits || []) if (e.to === ID) { e.at = P(2640, 548); e.face = 'left'; }
  };
  fixExits(); setTimeout(fixExits, 0); setTimeout(fixExits, 3000);
  // 万宝谷口：封着，走近能点
  if (!T.npcs.some(n => n.name === '万宝谷口')) T.npcs.push({ key: 'none', name: '万宝谷口', hidden: true, h: 90, c: P(GATE[0], GATE[1] + 14)[0], r: P(GATE[0], GATE[1] + 14)[1],
    talk: async () => {
      const f = S.flags || {}; if ((f.c9 || 0) >= 2 || f.wbg_gate) { await say('', '令牌一靠近，封条上的禁制便让开了一线。踏上谷口的法阵，就能进万宝谷。'); return; }   // 12-23：去万宝谷改从这里走（出口在 r704_wbg.js）
      await say('', '两道粗铁链在峡口交叉锁住木栅，金锁沉甸甸地压在当中，两张朱红封条随风轻晃。');
      await say('', '旁边的界碑上刻着「万宝谷」三个字。宗门宝库重地，没有长老的令牌，谁也进不去。');
    } });
  // ---- 素材 ----
  const IM = {}; const im = k => { let o = IM[k]; if (!o) { o = IM[k] = new Image(); o.src = D + k + '.webp' + V; } if (o.__q && window.IMG_GUARD && IMG_GUARD.bump) try { IMG_GUARD.bump(o); } catch (e) {} /* 要画了就插队，不然东半边黑着等 */ return o.complete && o.naturalWidth ? o : null; };
  ['sea_d', 'sea_n', 'path_d', 'path_n', 'rail_d', 'rail_n', 'lamp'].forEach(im);
  const L = { sea: [1894, 0, 840, 1066], path: [1894, 0, 840, 980], rail: [1894, 603, 840, 194], lamp: [2041, 549, 582, 93] };
  const kNight = () => { const d = window.TOD && TOD(); return d === 'night' ? 1 : d === 'dusk' ? .55 : d === 'dawn' ? .24 : 0; };
  // 12-23（作者「中间这两块色泽不一样，一块亮一块暗，有明显的分层」）：东侧夜图是按 207 夜色层原透明度（.87）烘死的，而左边原图从 R871 起把 207 又乘了 .72（作者要「夜里亮」），
  //   傍晚 / 夜里两边就差一截。山道、栏杆、开着的谷口照左边同一个系数淡入；云海（sea）左边本来就没压 207，不打折。
  const NG = .72, gain = base => base === 'sea' ? 1 : NG;
  function dn(c, base, r) { const kn = kNight() * gain(base), a = im(base + '_d'), n = im(base + '_n'); if (a) { c.drawImage(a, r[0], r[1], r[2], r[3]); if (r[0] === X0) c.drawImage(a, 0, 0, 3, a.naturalHeight, X0 - 1.5, r[1], 1.6, r[3]); /* 压住左右两张图拼缝处那条半透明细线 */ } if (kn && n) { c.save(); c.globalAlpha = kn; c.drawImage(n, r[0], r[1], r[2], r[3]); if (r[0] === X0 && base === 'sea') /* 只补云海：石板那条上面还会再盖一层左边的夜色 */ c.drawImage(n, 0, 0, 3, n.naturalHeight, X0 - 1.5, r[1], 1.5, r[3]); /* 1223：拼缝那条原来只垫了日景，夜里云海正中一道竖亮线 */ c.restore(); } }
  // 界碑题字（Codex 留了空碑面：竖排框左上 (2444,362) 宽 22 高 44）
  function stele(c) { c.save(); c.font = `700 12px ${typeof BRUSH !== 'undefined' ? BRUSH : 'serif'}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(52,48,44,.78)';
    ['万', '宝', '谷'].forEach((ch, i) => c.fillText(ch, 2455, 368 + i * 14)); c.restore(); }
  // 12-23 Codex R991：拿到万宝谷令牌以后，峡口换成打开的样子（木栅、铁链、金锁、封条都没了），贴在原图同一位置；日夜各一张
  const OPEN = () => { const f = (typeof S !== 'undefined' && S.flags) || {}; return (f.c9 || 0) >= 2 || !!f.wbg_gate; }, OR = [2144, 180, 450, 340];
  // ---- 接到 R871 四象的拼装包上 ----
  function extend(b) {
    if (!b || b.r891) return b; b.r891 = true; b.w = W;
    const r = b.r871, g0 = r.ground.bind(r);
    r.ground = function (t) { g0(t); dn(ctx, 'sea', L.sea); dn(ctx, 'path', L.path); if (OPEN()) dn(ctx, 'gate_open', OR); stele(ctx); };
    // 1223：原图最右那两根栏杆柱伸出旧画框几十像素，夜色层只盖到旧画框 → 夜里那两截特别亮。东侧画里本来就有同样的柱子，伸出去的部分裁掉
    for (const o of b.objects) if (o.x < X0 && o.x + o.w > X0 && o.src && o.src.length >= 5) { const nw = X0 - o.x; o.src = o.src.slice(); o.src[3] *= nw / o.w; o.w = nw; }
    // 物件：近景栏杆松树（脚底 797）、宫灯（脚底 642）
    const mk = (key, base, rr, sy) => { const c = document.createElement('canvas'); c.width = rr[2]; c.height = rr[3]; b.images[key] = c; b.objects.push({ id: 'r871', uid: 'r891_' + key, x: rr[0], y: rr[1], w: rr[2], h: rr[3], sy, src: [key, 0, 0, rr[2], rr[3]] }); return { c, base, rr }; };
    // 12-23：两盏宫灯原来只有人的六成高，按脚点放大 1.8 倍（原图一条长条里左右各一盏，拆开画）
    const LK = 1.8, lampAt = (key, sx) => { const p = mk(key, 'lamp', [L.lamp[0] + sx + 14 - 14 * LK, L.lamp[1] + L.lamp[3] - 93 * LK, 28 * LK, 93 * LK], 636); p.sx = sx * 2; p.c.width *= 2; p.c.height *= 2; b.objects[b.objects.length - 1].src = [key, 0, 0, p.c.width, p.c.height]; return p; };
    const parts = [mk('r891rail', 'rail', L.rail, 760), lampAt('r891lampA', 0), lampAt('r891lampB', 554)];
    let lastK = -1;
    const paint = () => { const kn = kNight(); if (kn === lastK && parts.every(p => p.ok)) return; lastK = kn;
      for (const p of parts) { const x = p.c.getContext('2d'); x.clearRect(0, 0, p.c.width, p.c.height);
        const a = im(p.base === 'lamp' ? 'lamp' : p.base + '_d'), n = p.base === 'lamp' ? null : im(p.base + '_n'); p.ok = !!a;
        if (a && p.sx != null) x.drawImage(a, p.sx, 0, 56, 186, 0, 0, p.c.width, p.c.height); else if (a) x.drawImage(a, 0, 0, p.c.width, p.c.height); if (kn && n) { x.globalAlpha = kn * gain(p.base); x.drawImage(n, 0, 0, p.c.width, p.c.height); x.globalAlpha = 1; } } };
    if (r.mini) { const m0 = r.mini; r.mini = c => { m0(c); for (const k of ['sea', 'path']) { const i = im(k + '_d'); if (i) c.drawImage(i, L[k][0], L[k][1], L[k][2], L[k][3]); } const go = OPEN() && im('gate_open_d'); if (go) c.drawImage(go, ...OR); }; }
    const g1 = r.ground; r.ground = function (t) { paint(); return g1.call(this, t); };
    // 小地图：东侧补上
    try { const m = b.images.mini, mc = document.createElement('canvas'); mc.width = W; mc.height = H; const x = mc.getContext('2d'); x.drawImage(m, 0, 0, OW, H);
      const fill = () => { for (const k of ['sea_d', 'path_d']) { const i = im(k); if (i) x.drawImage(i, X0, 0, 840, k === 'sea_d' ? 1066 : 980); } }; fill(); setTimeout(fill, 1500);
      b.images.mini = mc; } catch (e) {}
    return b;
  }
  // 1223：等东侧云海、山道的图到了再交出地图包（最多等 6 秒）——原来图没到就先画了左上角小地图，东半边一直是黑的
  const eastReady = () => { const t0 = performance.now(); return new Promise(res => { const f = () => (im('sea_d') && im('path_d')) || performance.now() - t0 > 15000 ? res() : setTimeout(f, 60); f(); }); };
  const hook = () => {
    const SX = window.R871SX; if (!SX || SX.__r891) return !!SX; SX.__r891 = true;
    const p0 = SX.pack; SX.pack = async id => { const b = await p0(id); if (id === ID) await eastReady(); return extend(b); };
    const R = window.R871; if (R && R.pack) { const q0 = R.pack; R.pack = id => id === ID ? SX.pack(id) : q0(id); }
    return true;
  };
  if (!hook()) setTimeout(hook, 0);
  window.R891 = { extend, fixExits, GATE, EXIT };
})();
