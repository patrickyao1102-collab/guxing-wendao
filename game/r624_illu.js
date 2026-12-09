// ================= R624 · 主线补缺：8 张载入插画（Codex R624，只进测试版） =================
// 原来这 8 张地图借别的图（tj_houshan / tj_luoxing / tj_scripture / tj_market / tj_yunjie / tj_shanmen 借演武广场，m_yy_verge 借追虎迷径，m_nw_stones 借古樟井庭）。
// 不改 r478/illu.json（正式版共用）：拦下它的读取，测试版里把这 8 张指到 r624/（插画路径是 'r478/illu/'+名+'.webp'，名字写成 ../../r624/xxx）。
(function () {
  const R626 = { tj_yj_b: { lum: .244, std: .059 }, tj_yj_c: { lum: .283, std: .145 } };   // R626 星湖断碑、四象剑坪
  const IDS = ['tj_houshan', 'tj_luoxing', 'tj_scripture', 'tj_market', 'tj_yunjie', 'tj_shanmen', 'm_yy_verge', 'm_nw_stones'];
  let FILES = null; const pf = window.fetch('r624/files.json?v=1').then(r => r.json()).then(j => { FILES = j; }).catch(() => { FILES = {}; });
  const of = window.fetch.bind(window);
  window.fetch = function (u) {
    const p = of.apply(this, arguments);
    if (typeof u !== 'string' || !/^r478\/illu\.json/.test(u)) return p;
    return Promise.all([p, pf]).then(([r]) => r.clone().json().then(j => {
      try { for (const id of IDS) { const k = '../../r624/' + id; j.maps[id] = k; j.files[k] = (FILES || {})[id] || { lum: .25, std: .1 }; } for (const id in R626) { const k = '../../r626/' + id; j.maps[id] = k; j.files[k] = R626[id]; } } catch (e) {}
      return new Response(JSON.stringify(j), { headers: { 'Content-Type': 'application/json' } }); }));
  };
})();
