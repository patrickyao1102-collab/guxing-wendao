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
      await say('', '两道粗铁链在峡口交叉锁住木栅，金锁沉甸甸地压在当中，两张朱红封条随风轻晃。');
      await say('', '旁边的界碑上刻着「万宝谷」三个字。宗门宝库重地，没有长老的令牌，谁也进不去。');
    } });
  // ---- 素材 ----
  const IM = {}; const im = k => { let o = IM[k]; if (!o) { o = IM[k] = new Image(); o.src = D + k + '.webp' + V; } return o.complete && o.naturalWidth ? o : null; };
  ['sea_d', 'sea_n', 'path_d', 'path_n', 'rail_d', 'rail_n', 'lamp'].forEach(im);
  const L = { sea: [1894, 0, 840, 1066], path: [1894, 0, 840, 980], rail: [1894, 603, 840, 194], lamp: [2041, 549, 582, 93] };
  const kNight = () => { const d = window.TOD && TOD(); return d === 'night' ? 1 : d === 'dusk' ? .55 : d === 'dawn' ? .24 : 0; };
  function dn(c, base, r) { const kn = kNight(), a = im(base + '_d'), n = im(base + '_n'); if (a) c.drawImage(a, r[0], r[1], r[2], r[3]); if (kn && n) { c.save(); c.globalAlpha = kn; c.drawImage(n, r[0], r[1], r[2], r[3]); c.restore(); } }
  // 界碑题字（Codex 留了空碑面：竖排框左上 (2444,362) 宽 22 高 44）
  function stele(c) { c.save(); c.font = `700 12px ${typeof BRUSH !== 'undefined' ? BRUSH : 'serif'}`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = 'rgba(52,48,44,.78)';
    ['万', '宝', '谷'].forEach((ch, i) => c.fillText(ch, 2455, 368 + i * 14)); c.restore(); }
  // ---- 接到 R871 四象的拼装包上 ----
  function extend(b) {
    if (!b || b.r891) return b; b.r891 = true; b.w = W;
    const r = b.r871, g0 = r.ground.bind(r);
    r.ground = function (t) { g0(t); dn(ctx, 'sea', L.sea); dn(ctx, 'path', L.path); stele(ctx); };
    // 物件：近景栏杆松树（脚底 797）、宫灯（脚底 642）
    const mk = (key, base, rr, sy) => { const c = document.createElement('canvas'); c.width = rr[2]; c.height = rr[3]; b.images[key] = c; b.objects.push({ id: 'r871', uid: 'r891_' + key, x: rr[0], y: rr[1], w: rr[2], h: rr[3], sy, src: [key, 0, 0, rr[2], rr[3]] }); return { c, base, rr }; };
    const parts = [mk('r891rail', 'rail', L.rail, 760), mk('r891lamp', 'lamp', L.lamp, 636)];
    let lastK = -1;
    const paint = () => { const kn = kNight(); if (kn === lastK && parts.every(p => p.ok)) return; lastK = kn;
      for (const p of parts) { const x = p.c.getContext('2d'); x.clearRect(0, 0, p.c.width, p.c.height);
        const a = im(p.base === 'lamp' ? 'lamp' : p.base + '_d'), n = p.base === 'lamp' ? null : im(p.base + '_n'); p.ok = !!a;
        if (a) x.drawImage(a, 0, 0, p.c.width, p.c.height); if (kn && n) { x.globalAlpha = kn; x.drawImage(n, 0, 0, p.c.width, p.c.height); x.globalAlpha = 1; } } };
    const g1 = r.ground; r.ground = function (t) { paint(); return g1.call(this, t); };
    // 小地图：东侧补上
    try { const m = b.images.mini, mc = document.createElement('canvas'); mc.width = W; mc.height = H; const x = mc.getContext('2d'); x.drawImage(m, 0, 0, OW, H);
      const fill = () => { for (const k of ['sea_d', 'path_d']) { const i = im(k); if (i) x.drawImage(i, X0, 0, 840, k === 'sea_d' ? 1066 : 980); } }; fill(); setTimeout(fill, 1500);
      b.images.mini = mc; } catch (e) {}
    return b;
  }
  const hook = () => {
    const SX = window.R871SX; if (!SX || SX.__r891) return !!SX; SX.__r891 = true;
    const p0 = SX.pack; SX.pack = async id => extend(await p0(id));
    const R = window.R871; if (R && R.pack) { const q0 = R.pack; R.pack = id => id === ID ? SX.pack(id) : q0(id); }
    return true;
  };
  if (!hook()) setTimeout(hook, 0);
  window.R891 = { extend, fixExits, GATE, EXIT };
})();
