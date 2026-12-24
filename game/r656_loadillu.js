// ================= R656 · 分地区载入插画（Codex R647 第 2 批，8 张；只进测试版）=================
// 天剑宗 / 青阳镇 / 玄天城 / 苍月城 / 幽影林·女娲秘境 / 落云岭·荒野 / 万妖塔 / 林府·大户人家，各一张 1280×720（左侧留给题名和来历，底部留给提示和进度条）。
// 怎么选图：接在 R478「每张地图专属插画」（LOADING_MAP_ART，loading.js 换图时问它要图）外面——
//   'enter'（默认）：从别的地区（或读档 / 开局）进入某地区的第一张图，放这个地区的插画；同一地区里换图照旧放 R478 那张地图自己的专属插画；
//                    这张图没有专属插画（万妖塔二～六层新房间等）就一直放地区插画。
//   'all'：地区里每张图都放地区插画。　'fill'：只给没有专属插画的图补地区插画。　改 window.R656_MODE 就行。
// 不在任何地区里的图（回忆里的旧院子、试用房间、老式整图地图）照旧。
// 8 张一开游戏就在后台挨个下好（共约 1.1MB），换图时不用拿 R157 人物图先垫着。
(function () {
  if (window.R656) return;
  const V = '?v=1';
  const NAME = { tianjian: '天剑宗', qingyang: '青阳镇', xuantian: '玄天城', cangyue: '苍月城', youying: '幽影林 · 女娲秘境', luoyun: '落云岭 · 荒野', wanyao: '万妖塔', linfu: '林府 · 大户人家' };
  // 地图 → 地区（先按整名，再按前缀）。连通关系按 TMAPS 出口 / 门查过：dh_* 六户大户（五户在玄天城、韩府在青阳镇）归「大户人家」
  const EXACT = { lin_forest: 'luoyun', xt_road: 'luoyun', tj_xiashan: 'luoyun', r635_hall: 'luoyun', seal_field: 'tianjian', r634_study: 'tianjian', yy_forest: 'youying',
    dx_home_old: null, qy_chehome_old: null,
    qy_tavern: 'xuantian' };   // 12-10 查bug：醉仙楼（R282 起门开在玄天城、出门回玄天城）不按 qy_ 前缀归青阳镇   // 十几年前的回忆院子：不算地区
  const PRE = [['wyt', 'wanyao'], ['tj_', 'tianjian'], ['qingzhu_', 'tianjian'], ['qy_', 'qingyang'], ['lin_', 'linfu'], ['dh_', 'linfu'], ['xt_', 'xuantian'], ['ml_', 'xuantian'], ['dx_', 'xuantian'],
    ['m_cy_', 'cangyue'], ['m_xx_', 'cangyue'], ['m_yy_', 'youying'], ['m_nw_', 'youying'], ['ly_', 'luoyun'], ['hf_', 'luoyun']];
  const regionOf = m => { if (!m) return null; if (m in EXACT) return EXACT[m]; for (const [p, r] of PRE) if (m.startsWith(p)) return r; return null; };

  // 12-25 终审：玄天城换成作者要的三张新画（白天 / 黄昏 / 夜里随机一张，在 r478/illu.json 的 alt），原来的地区画是另一座城；
  //   万妖塔换成塔下荒原那张（九层黑塔、铁链、六芒星阵、六道血光柱，跟飞进来看到的塔一个样），原来的地区画是另一座塔。
  const SRC = { wanyao: 'r478/illu/wyt_base.webp?v=2', xuantian: 'r478/illu/xt_city_d.webp?v=1' };
  // 这几处从别的地区进来也放自己那张专属画：玄天城一带；幽影林（作者：「幽影林就应该是暗的」，地区画是紫藤水潭，那是女娲秘境）
  const OWN = (to, r) => r === 'xuantian' || /^m_yy_/.test(to);
  const ART = {};
  function art(r) { let a = ART[r]; if (!a) { a = ART[r] = { im: new Image(), ok: false, swap: 1, need: 1, min: 0, key: 'r656_' + r, col: '#FFF2D5', use() {} };
      a.im.onload = () => { a.ok = true; }; a.im.onerror = () => { a.bad = true; }; a.im.decoding = 'async'; a.im.src = SRC[r] || 'r656/' + r + '.webp' + V; } return a; }
  // 后台挨个下（一张下完再下下一张，不跟进图的素材抢带宽）
  setTimeout(() => { const L = Object.keys(NAME); let i = 0; const next = () => { if (i >= L.length) return; const r = L[i++]; let a = null; if (r === 'xuantian') try { a = base && base('xt_city'); } catch (e) {} a = a || art(r); if (a.ok || a.bad) return next();   /* 玄天城先下好这回抽中的那张 */ a.im.addEventListener('load', next); a.im.addEventListener('error', next); }; next(); }, 2500);

  let base = null, last = null;
  function pick(to, from) {
    const mode = window.R656_MODE || 'enter', r = regionOf(to); if (!r) return null;
    let own = null; try { own = base ? base(to, from) : null; } catch (e) { own = null; }
    const hasOwn = !!own;
    if (mode === 'fill' && hasOwn) return own;
    if (mode === 'enter' && hasOwn && regionOf(from) === r) return own;
    if (mode === 'enter' && hasOwn && OWN(to, r)) { own.need = 1; return own; }   // 没下好就等一等，不先垫别的画
    const a = art(r); if (a.bad) return own;
    if (own && own.min) a.min = own.min;   // R478 录屏模式要求停够几秒：照样
    return a;
  }
  function wrap() {
    if (typeof window.LOADING_MAP_ART !== 'function' || window.LOADING_MAP_ART.__r656) return !!(window.LOADING_MAP_ART && window.LOADING_MAP_ART.__r656);
    base = window.LOADING_MAP_ART;
    const f = function (to, from) {
      // 只给地图名（R478 量亮度、录屏预载）：沿用这次换图已经定下的那张，免得两边对不上
      if (arguments.length < 2) { if (last && last.to === to) return last.a; let a = null; try { a = base(to); } catch (e) {} return a; }
      let a = null; try { a = pick(to, from); } catch (e) { a = null; }
      if (!a) { try { a = base(to, from); } catch (e) { a = null; } }
      last = { to, a }; return a; };
    f.__r656 = 1; window.LOADING_MAP_ART = f; return true; }
  if (!wrap()) { let n = 0; const iv = setInterval(() => { if (wrap() || ++n > 100) clearInterval(iv); }, 200); }

  window.R656 = { regionOf, art, NAME, get last() { return last; } };
})();
