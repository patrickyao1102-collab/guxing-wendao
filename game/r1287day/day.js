// ================= R1287 · 写死的夜景改成白天（作者 12-23：「地图都要晴天」）=================
// ① 后山落星坡：r779_maps.js 里写死一直是夜里 → 平时用白天底图。小院时辰走到戌时、子时，还是原来的夜景。
//    白天底图 luoxing.webp：山坡取原夜景那张（石头、灯柱都干净），天空取原白天那张，擦掉星星和银河，草调成鲜绿。白天在这张图上开打，背景也换成白天的山。
// ② 幽影林：12-24 上午改过一版白天的，作者 16:55「幽影林就应该是暗的啊」→ 两张地图、树石、战斗背景、载入插画全部退回原来的暗林子，这里不再碰它。
// ③ 旧名字 yy_forest（老存档、测试跳转还会用到）会多压一层「常夜」→ 一律进新图 m_yy_tiger。
// 不动：宗主书房（只在第一章末的夜里出现）、藏经阁夜探、生辰夜和新开场、拍卖夜、青阳夜庙会、小院入夜。原图一张没改。关掉：网址加 ?r1287off
(() => {
  'use strict';
  if (window.R1287 || new URLSearchParams(location.search).has('r1287off')) return;
  const DIR = 'r1287day/', V = '?v=1';
  const SWAP = { 'r777/tj_luoxing/ground.webp': 'luoxing.webp' };
  const desc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
  if (desc && desc.set) Object.defineProperty(HTMLImageElement.prototype, 'src', { configurable: true, enumerable: desc.enumerable, get: desc.get,
    set(v) { let n; try { n = SWAP[String(v).split('?')[0]]; if (n) v = DIR + n + V; } catch (e) {} desc.set.call(this, v); if (n) try { IMG_GUARD.bump(this); } catch (e) {} } });   // 都是进图才要的：不排在开局预载的几千张后面
  const night = () => { try { return !!window.TOD && TOD() === 'night'; } catch (e) { return false; } };

  // ① 落星坡
  const LX = 'tj_luoxing', M = window.R779Maps, dayLX = b => !!b && b.mapId === LX && !night();
  if (M && M.ground && M.high) {
    M.ground = (o => function (b) { if (!dayLX(b)) return o.apply(this, arguments); const g = b.groundNight; b.groundNight = null; try { return o.apply(this, arguments); } finally { b.groundNight = g; } })(M.ground);
    M.high = (o => function (b) { return dayLX(b) ? undefined : o.apply(this, arguments); })(M.high);
  }
  if (typeof startBattle === 'function') startBattle = (o => function (cfg) { try { if (cfg && cfg.bg === 'bg_night' && world.mapName === LX && !night() && IMG.bg_mountain) cfg.bg = 'bg_mountain'; } catch (e) {} return o.apply(this, arguments); })(startBattle);

  // ③ 旧名字
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (name) { if (name === 'yy_forest' && TMAPS.m_yy_tiger) arguments[0] = 'm_yy_tiger'; return o.apply(this, arguments); })(tileSetMap);
  window.R1287 = { night };
})();
