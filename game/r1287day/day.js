// ================= R1287 · 写死的夜景改成白天（作者 12-23：「地图都要晴天」；12-24 上线前先给作者看对照图）=================
// ① 后山落星坡：r779_maps.js 里写死一直是夜里 → 平时用白天底图。小院时辰走到戌时、子时，还是原来的夜景。
//    白天底图 luoxing.webp：山坡取原夜景那张（石头、灯柱都干净），天空取原白天那张，擦掉星星和银河，草调成鲜绿。白天在这张图上开打，背景也换成白天的山。
// ② 幽影林（追虎迷径、林尽闻声）：两张地面调亮——草鲜绿、路暖亮、溪水清亮；树和石头跟着提亮；去掉压在整张图上的那层青灰。还是密林，人和路一眼看得清。
//    出秘境后偷听邪修那一夜照旧是夜里（剧情）。
//    在这两张图上打起来，背景也是白天的林子（Codex R1154，一张图一张）；夜里、图还没下好时用原来那张。
// ③ 旧名字 yy_forest（老存档、测试跳转还会用到）会多压一层「常夜」→ 一律进新图 m_yy_tiger。
// 不动：宗主书房（只在第一章末的夜里出现）、藏经阁夜探、生辰夜和新开场、拍卖夜、青阳夜庙会、小院入夜。原图一张没改。关掉：网址加 ?r1287off
(() => {
  'use strict';
  if (window.R1287 || new URLSearchParams(location.search).has('r1287off')) return;
  const DIR = 'r1287day/', V = '?v=1';
  const SWAP = { 'r777/tj_luoxing/ground.webp': 'luoxing.webp', 'r107/g_yy_tiger.webp': 'g_yy_tiger.webp', 'r107/g_yy_verge.webp': 'g_yy_verge.webp',
    '/_blob/17711a5becc6e227a587a2f880f4b3ca': 'g_yy_tiger.webp', '/_blob/6d0beeccd6f24c35f8b08a61d30510cd': 'g_yy_verge.webp' };   // 后两个是另一种发布方式用的编号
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

  // ② 幽影林
  const YY = new Set(['m_yy_tiger', 'm_yy_verge']), RD = window.R107_MAPS && R107_MAPS.DATA;
  if (RD) for (const k of ['yy_tiger', 'yy_verge']) if (RD[k] && RD[k].meta) delete RD[k].meta.grade;
  // 树、石头：每张小图第一次用到时提亮一次（红绿 1.32 倍、蓝 1.06 倍），之后照常画，不多花时间。只有幽影林两张图用这些小图（yyt_ / yyv_ 开头）
  const GAIN = [1.32, 1.33, 1.06], DODGE = 'rgb(' + GAIN.map(g => Math.round(255 * (1 - 1 / g))).join(',') + ')', tmp = document.createElement('canvas');
  function bright(s) {
    const w = s.width, h = s.height; if (!w || !h) return; if (tmp.width < w) tmp.width = w; if (tmp.height < h) tmp.height = h;
    const t = tmp.getContext('2d'), g = s.getContext('2d'); t.clearRect(0, 0, tmp.width, tmp.height); t.drawImage(s, 0, 0);
    g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'color-dodge'; g.fillStyle = DODGE; g.fillRect(0, 0, w, h);
    g.globalCompositeOperation = 'destination-in'; g.drawImage(tmp, 0, 0, w, h, 0, 0, w, h); g.restore();
  }
  const KEYS = Object.keys(RD ? (() => { const r = {}; for (const m of YY) for (const o of (TMAPS[m] && TMAPS[m].baked.objs) || []) if (/^r107_yy[tv]_/.test(o.img || '')) r[o.img] = 1; return r; })() : {});
  let left = 0, mark = null;
  function wrapAll() {
    const c0 = IMG[KEYS[0]]; if (c0 && c0 === mark && !left) return; left = 0;
    for (const k of KEYS) { const c = IMG[k]; if (!c) { left++; continue; } if (!c._r846Fill || c._r1287) continue; const f = c._r846Fill; c._r1287 = 1; c._r846Fill = function () { const s = f(); if (s && !s._r1287) { s._r1287 = 1; try { bright(s); } catch (e) {} } return s; }; }
    mark = c0;
  }
  if (KEYS.length && typeof tileAmbientLow === 'function') tileAmbientLow = (o => function () { try { if (YY.has(world.mapName)) wrapAll(); } catch (e) {} return o.apply(this, arguments); })(tileAmbientLow);

  const BG = { m_yy_tiger: 1, m_yy_verge: 2 }, bgOf = m => BG[m] ? IMG['bg_r1287_' + BG[m]] : null;
  for (const i of [1, 2]) { let im = null; Object.defineProperty(IMG, 'bg_r1287_' + i, { configurable: true, enumerable: false, set() {}, get() { if (!im) { im = new Image(); im.src = DIR + 'bg_youying_' + i + '.webp'; try { IMG_GUARD.bump(im); } catch (e) {} } return im; } }); }
  if (typeof startBattle === 'function') startBattle = (o => function (cfg) { try { const m = world.mapName; if (cfg && cfg.bg === 'bg_youying' && BG[m] && !night()) { const im = bgOf(m); if (im && im.complete && im.naturalWidth) cfg.bg = 'bg_r1287_' + BG[m]; } } catch (e) {} return o.apply(this, arguments); })(startBattle);
  // ③ 旧名字
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (name) { if (name === 'yy_forest' && TMAPS.m_yy_tiger) arguments[0] = name = 'm_yy_tiger'; const r = o.apply(this, arguments); try { if (!night()) bgOf(name); } catch (e) {} return r; })(tileSetMap);
  window.R1287 = { KEYS, GAIN, night };
})();
