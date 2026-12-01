// ================= R539 · 云来客栈二楼走廊去掉大楼梯（只进测试版）=================
// 作者 12-01：「云来客栈二楼，我说了不要设置那种大阶梯，直接来个传送法阵表示能传送到一楼就可以了。」
// Codex R539 重画了走廊底图：右下角的楼梯和扶手去掉，铺成地板，楼梯原位置放一块小方毯（中心 1643,561）。
// 这里：去掉两根楼梯扶手遮挡件、横栏换成整宽、楼梯那段改成不能走；「下楼 · 大堂」传送阵挪到小方毯上；从大堂上来落在方毯左边。
(function () {
  const go = () => { const T = typeof TMAPS !== 'undefined' && TMAPS.xt_inn_corr, B = T && T.baked; if (!B || !B.blocked) return false;
    if (B.__r539) return true; B.__r539 = true;
    B.objs = (B.objs || []).filter(o => !/stair_rail/.test(o.img));
    for (const o of B.objs) if (/balcony_rail/.test(o.img)) { o.w = 1792; }
    const cs = B.cs || 8, cols = B.cols, y0 = Math.floor(733 / cs) + 1; let s = B.blocked.split('');
    for (let r = y0; r < B.rows; r++) for (let c = 0; c < cols; c++) s[r * cols + c] = '1';
    B.blocked = s.join('');
    const e = (T.exits || []).find(x => /下楼/.test(x.label || '')); if (e) Object.assign(e, { x: Math.floor((1643 - 52) / cs), y: Math.floor((561 - 50) / cs), w: 13, h: 15 });   // 方毯上下各放宽一点：从左边平着走过来也踩得进
    const P = (x, y) => [x / 64 - .5, y / 64 - .8];
    for (const [k, M] of Object.entries(TMAPS)) for (const x of (M && M.exits) || []) if (x.to === 'xt_inn_corr' && k !== 'xt_inn_corr' && /上楼|二楼/.test(x.label || '')) x.at = P(1530, 600);
    return true; };
  if (!go()) { let n = 0; const iv = setInterval(() => { if (go() || ++n > 40) clearInterval(iv); }, 250); }
})();
