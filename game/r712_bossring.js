// ================= R712 · 万妖塔六位首领的专属光圈（Codex R712 v6 通过版）（只进测试版）=================
// 作者规矩：每个首领要有自己的气场 / 脚下光圈，不能是同一圈光换颜色。原来塔里首领都用 r377 那套代码画的通用光圈（12-11 先按首领各配了颜色过渡）。
// 现在换成 Codex 逐帧画的四层：身后光轮 halo → 环身后层 back → 脚下阵 seal → 本体 → 环身前层 front。每层 96 帧、24fps 循环、黑底「变亮」叠加。
// 尺寸、位置照 Codex 每套的 aura.json（显示大小、相对脚底偏移都是 1280×720 战场坐标，首领在它的标准站位、标准大小）。
//   前三层由 r377 在画本体之前调 R712R.back（r377 原来的代码光圈让出来）；前层在最外层 drawUnit 之后补画（这个脚本最后加载）。
//   绛蘅 / 玄锋 / 霁月 / 焚羽 按塔层首领 id；寒蛟·潜鳞 按 r631 给的冰蓝标记；负城庙祝 / 山神 按 r654，山神形态换成更大的「山神光轮」（交付说明 formOverrides）。
//   霁月的七相月轮：Codex 提醒手机宽 360 下偏小 → 显示放大 15%。
// 绛蘅不换（作者 12-12：原来的就很好看），在 R712_SKIP 排除名单里，照旧走 r377；她那套素材留在 r712/jianghen/ 不加载。
// 开关：window.R712_RING = false 或网址带 ?oldring → 回到 r377 的老光圈（素材没拉完时也自动用老的）。
(function () {
  if (typeof drawUnit !== 'function') return;
  if (/[?&]oldring\b/.test(location.search)) window.R712_RING = false;
  const V = '?v=1', N = 96, FPS = 24, DIR = 'r712/';
  // [显示宽, 显示高, 中心相对脚底 x, y]（Codex aura.json）
  const L = (h, b, s, f) => ({ halo: h, back: b, seal: s, front: f });
  const SETS = {
    jianghen: L([465, 465, 0, -235], [370, 170, 0, -83], [528, 226, 0, 0], [335, 150, 0, -57]),
    xuanfeng: L([458, 458, 0, -233], [395, 170, 0, -90], [510, 212, 0, 0], [335, 146, 0, -64]),
    hanjiao: L([645, 600, 0, -221], [435, 160, 0, -100], [600, 178, 0, 0], [360, 130, 0, -60]),
    jiyue: L([455 * 1.15, 455 * 1.15, 0, -245], [380, 150, 0, -94], [500, 190, 0, 0], [350, 140, 0, -61]),
    fenyu: L([520, 520, 0, -255], [380, 145, 0, -98], [515, 182, 0, 0], [350, 132, 0, -58]),
    miaozhu: L([425, 425, 0, -195], [370, 130, 0, -90], [482, 156, 0, 0], [325, 112, 0, -53]),
  };
  const SHANSHEN = { halo: [880, 548, 40, -283], dir: 'shanshen_halo', footDy: 0 };   // 山神形态 r654 已把脚底挪到 (305,490)（= Codex 的 refFootByForm.山神），不用再加
  const IDS = { tw_bianhua: 'jianghen', tw_baihu: 'xuanfeng', tw_longnv: 'jiyue', tw_fenyu: 'fenyu' };
  function setOf(u) { if (!u || u.side !== 'enemy') return null;
    if (u._r654 || u._r377 === 'shanshen') return 'miaozhu';
    if (u._r377 === 'ice') return 'hanjiao';
    return (u._tw && IDS[u._tw.id]) || IDS[u._id] || null; }
  // 按首领排除：名单里的首领不换新光圈，照旧走 r377 的代码光圈和光轮。作者 12-12 看了实录：「绛蘅原来的光圈就很好看，不要换」
  const SKIP = window.R712_SKIP = window.R712_SKIP || new Set(['jianghen']);
  const isShan = u => !!(u && u._r654s && u._r654s.form === 1);

  const IM = {}, LAST = {};
  const img = p => { let im = IM[p]; if (!im) { im = IM[p] = new Image(); im.decoding = 'async'; im.src = DIR + p + V; } return im.complete && im.naturalWidth ? im : null; };
  const pad = i => String(i).padStart(3, '0');
  const LOADED = {};
  let generation = 0;
  R846Memory.onBattleEnd(() => {
    generation++; R846Memory.purge(IM);
    for (const k in LAST) delete LAST[k];
    for (const k in LOADED) delete LOADED[k];
  });
  function preload(k) { if (LOADED[k]) return; LOADED[k] = 1; const ls = ['halo', 'back', 'seal', 'front']; if (k === 'miaozhu') ls.push(SHANSHEN.dir);
    const run = generation; let i = 1; const step = () => { if (run !== generation) return; for (let j = 0; j < 24 && i <= N; j++, i++) for (const l of ls) img(k + '/' + l + '/' + pad(i) + '.webp'); if (i <= N) setTimeout(step, 120); }; step(); }
  // 当前帧没解码好就用这一层上一张画过的，一张都没有时交回 r377 画老的
  function frame(k, l, f) { const im = img(k + '/' + l + '/' + pad(f + 1) + '.webp'); if (im) { LAST[k + l] = im; return im; } return LAST[k + l] || null; }
  const on = () => window.R712_RING !== false;
  const fi = () => Math.floor(performance.now() / 1000 * FPS) % N;

  function layer(u, k, l, x, y, a) { let G = SETS[k][l], dir = l, dy = 0;
    if (k === 'miaozhu' && isShan(u)) { dy = SHANSHEN.footDy; if (l === 'halo') { G = SHANSHEN.halo; dir = SHANSHEN.dir; } }
    const im = frame(k, dir, fi()); if (!im) return false; const [w, h, ox, oy] = G;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.max(0, Math.min(1, a)); ctx.drawImage(im, x + ox - w / 2, y + dy + oy - h / 2, w, h); ctx.restore(); return true; }
  // 亮度：照 Codex 通过版原亮度；破绽（力竭）时压暗到六成；死了不画
  const alphaOf = u => (u._break > 0 ? .6 : 1) * (u._r712k != null ? u._r712k : 1);
  const EXTRA_BACK = [], EXTRA_FRONT = [];   // 别的脚本挂在首领身后 / 身前的东西（R716 霁月的蓝条段位）
  window.R712R = {
    SETS, setOf, EXTRA_BACK, EXTRA_FRONT, preload,
    // 换了形态、这一套以后不画了：中途就放掉，不等打完（玄锋变身时 r1168bh/bh.js 来叫）
    free(k) { for (const p in IM) if (p.startsWith(k + '/')) { R846Memory.drop(IM[p]); delete IM[p]; } for (const l in LAST) if (l.startsWith(k)) delete LAST[l]; },
    ready(k) { preload(k); const ls = ['halo', 'back', 'seal', 'front'].concat(k === 'miaozhu' ? [SHANSHEN.dir] : []); for (const l of ls) for (let i = 1; i <= N; i++) if (!img(k + '/' + l + '/' + pad(i) + '.webp')) return false; return true; },   // 录屏用：这一套 96 帧都解码好了没有
    // r377 画本体之前调：画 halo / back / seal，返回 true = 接管了（r377 不再画代码光圈）
    back(u, x, y, a0) { for (const f of EXTRA_BACK) { try { f(u, x, y); } catch (e) {} }
      u._r712on = 0; if (!on() || !u.alive) return false; const k = setOf(u); if (!k || SKIP.has(k)) return false; preload(k);
      const a = alphaOf(u); if (!frame(k, 'seal', fi())) return false;
      layer(u, k, 'halo', x, y, a); layer(u, k, 'back', x, y, a); layer(u, k, 'seal', x, y, a); u._r712on = 1; return true; },
  };
  // 环身前层：最外层 drawUnit 画完本体之后补上（缩放照 r377 的 _scale 以脚底为心）
  drawUnit = (orig => function (u) { const r = orig.apply(this, arguments);
    try { if (u && u.side === 'enemy' && typeof battle !== 'undefined' && battle) {
        const sc = u._scale || 1, ax = u.x + (u.ox || 0), ay = u.y + (u.oy || 0), xf = () => { if (sc !== 1) { ctx.translate(ax, ay); ctx.scale(sc, sc); ctx.translate(-ax, -ay); } };
        if (u._r712on && u.alive && on()) { const k = setOf(u); if (k) { ctx.save(); xf(); layer(u, k, 'front', ax, ay, alphaOf(u)); ctx.restore(); } }
        if (EXTRA_FRONT.length && u.alive) { ctx.save(); xf(); for (const f of EXTRA_FRONT) { try { f(u, ax, ay); } catch (e) {} } ctx.restore(); } } } catch (e) {}
    return r; })(drawUnit);
})();
