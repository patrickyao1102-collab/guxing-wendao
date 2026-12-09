// ================= R175 · 小怪战斗建模重做（作者 11-09：「很多小怪的建模都很不好看」「你认为不好的都去重做」）=================
// 第一阶段：Codex 交付 15 只新立绘 → 图鉴 / 大地图用的静态图（r175/<key>.webp）。
// 第二阶段：Codex 交付 20 套动画（R660 12-10 去抖补帧 → R664 12-10 减帧：24 帧待机单向循环 + 24 帧出手，待机 12fps、出手 24fps，每套按宽度 4–8 列；原为 8 帧来回播 + 12 帧出手，含黑风寨喽啰四款、斗笠弓手）
//   → 打成图集 rig/v175_<key>.webp，挂进「序列帧妖兽」系统（VSPRITE_ADD）：待机循环 / 出手整段 / 受击闪白 / 倒地化灰。
// 原来这些 key 有的走旧的即梦序列帧、有的走骨骼动画，这里统一换成新动画，并把旧的摘掉。
(function () {
  // key: [h（整帧显示高度，按 BATTLE_SIZE ÷ 待机本体占比换算）, 图集参数]
  // R664 12-10：待机 48 帧隔一取一减到 24 帧（ifps 12，一圈仍 2 秒），出手 24 帧不变；图集左右按全部帧外框裁边（上下不裁，h 含义不变）、整体缩 0.9，每套宽高都 ≤4096
  const M = (fw, fh, footX, footY, cols) => ({ idleEnd: 23, impact: 34, n: 48, cols, fw, fh, footX, footY, fps: 24, ifps: 12, afps: 24, loop: true });   // 命中仍是出手第 11 帧（图集下标 34）
  window.RIG_VER = window.RIG_VER || {};
  const ANIM = {
    m_wolf: [136, M(466, 244, 208.1, 238.8, 6)],
    m_monkey: [205, M(346, 306, 187.9, 301.9, 6)],
    m_tree: [165, M(322, 306, 199.5, 302.1, 6)],
    e_grunt: [245, M(301, 306, 183.4, 302.3, 8)],
    e_grunt_b: [262, M(320, 306, 188.8, 302.3, 6)],
    e_grunt_c: [250, M(450, 306, 288.8, 300.2, 6)],
    e_grunt_d: [240, M(270, 306, 156.7, 302.5, 8)],
    e_archer: [242, M(304, 306, 173.9, 302.4, 8)],
    e_boar: [136, M(472, 306, 268.2, 300.6, 6)],
    e_wolf2: [143, M(452, 306, 193.4, 301.0, 6)],
    e_rhino: [160, M(445, 306, 271.1, 300.4, 6)],
    e_spider: [189, M(435, 306, 216.3, 301.1, 6)],
    e_xiexiu: [242, M(282, 306, 111.9, 302.5, 8)],
    e_corpse2: [242, M(348, 306, 222.3, 301.6, 6)],
    e_xbat: [280, M(423, 306, 236.0, 301.2, 6)],
    e_xwraith: [266, Object.assign(M(459, 306, 309.2, 299.4, 6), { idleEnd: 47, impact: 58, n: 72, ifps: 24 })],   // 幽魂飘带多，隔帧取会超抖动线：保留 48 帧待机（24fps），出手 24 帧
    e_xspider: [266, M(420, 306, 212.6, 301.3, 6)],
    e_xguard1: [263, M(458, 306, 282.4, 300.0, 6)],
    e_xguard2: [267, M(360, 306, 167.6, 302.1, 6)],
    e_xguard3: [262, M(294, 306, 154.8, 302.5, 8)],
  };
  // 第一阶段静态立绘（图鉴 / 大地图）；喽啰 / 弓手没有单独静态图，用图集第一帧（own = true）
  for (const k in ANIM) RIG_VER['v175_' + k] = k === 'e_xwraith' ? 4 : 3;   // R664 减帧重打图集，加载时带 ?v=3
  const KEYS = ['m_wolf', 'm_monkey', 'm_tree', 'e_boar', 'e_wolf2', 'e_rhino', 'e_spider', 'e_xiexiu', 'e_corpse2', 'e_xbat', 'e_xwraith', 'e_xspider', 'e_xguard1', 'e_xguard2', 'e_xguard3'];
  const OWN = { e_grunt: 1, e_archer: 1 };
  const NEW = {};
  for (const k of KEYS) { const im = new Image(); im.onload = () => { NEW[k] = im; }; im.src = 'r175/' + k + '.webp'; }
  function enforce() {
    try {
      if (typeof VSPRITE_ADD === 'function') for (const k in ANIM) {
        const id = 'v175_' + k, V = window.VSPRITES && VSPRITES[k];
        if (!V || V.id !== id) VSPRITE_ADD(k, id, ANIM[k][1], ANIM[k][0], !!OWN[k], !!OWN[k]);
        if (window.RIG_MAP && RIG_MAP[k]) delete RIG_MAP[k];
      }
      if (window.VS_SCALE) for (const k in ANIM) delete VS_SCALE[k];
      for (const k of KEYS) if (NEW[k] && typeof IMG !== 'undefined' && IMG[k] !== NEW[k]) IMG[k] = NEW[k];
    } catch (e) {}
  }
  enforce(); setInterval(enforce, 500);
  // 图集在 rig/ 下会被图片队列排到最后；开打时让它插队（战斗载入画面会等它下完）
  if (typeof startBattle === 'function') startBattle = (o => function () {
    enforce(); const r = o.apply(this, arguments);
    try { if (window.IMG_GUARD && IMG_GUARD.bumpMatch) IMG_GUARD.bumpMatch(['rig/v175_']); } catch (e) {}
    return r;
  })(startBattle);
  window.R175_MOBS = { KEYS, ANIM, ready: () => KEYS.every(k => NEW[k]) };
})();
