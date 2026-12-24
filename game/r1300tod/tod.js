// ================= R1300 · 测试版：白天 / 夜里 开关（作者 12-24 19:46）=================
// 「那种有夜景的地图，最好切换一个白天，就在测试版里面切换一个白天昼夜的模式……这样我测试版可以切换到白天跟昼夜，但正式版肯定没有这个切换功能。」
// 左下「跳关」上面多一个钮：点一下 白天 → 夜里 → 跟剧情。换了以后走到别的图也跟着；天剑宗里连时辰一起定住（午时 / 戌时），时钟不往前走。
// 只在测试版：正式版 / 安装包里 window.GX_RELEASE 有值，整段不跑；标签也由 tools/build_release.py 的「只进测试版」名单去掉。
(function () {
  'use strict';
  if (window.GX_RELEASE || window.R1300T || typeof tileSetMap !== 'function' || typeof S === 'undefined') return;
  const KEY = 'gx_test_tod', F = () => S.flags || (S.flags = {}), NAME = { '': '跟剧情', day: '白天', night: '夜里' };
  let mode = ''; try { mode = sessionStorage.getItem(KEY) || ''; } catch (e) {}
  const zone = m => { try { return !!(window.QZ_CLOCK && QZ_CLOCK.zone(m)); } catch (e) { return false; } };
  // 剧情自己的时辰先存着，改回「跟剧情」时原样还回去
  function keep() { const f = F(); if (!f.tod_test) f.tod_test = { tod: f.res_tod || '', shi: f.qz_shi || '', clk: f.clk ? Object.assign({}, f.clk) : null }; }
  function back() { const f = F(), k = f.tod_test; if (!k) return; f.res_tod = k.tod; f.qz_shi = k.shi; if (k.clk) f.clk = k.clk; delete f.tod_test; }
  function force(m) { if (!mode) { if (F().tod_test) back(); return; } keep(); const f = F(), n = mode === 'night';
    if (zone(m) && f.clk) { f.qz_shi = n ? '戌' : '午'; f.clk.shi = f.qz_shi; f.clk.t = 0; f.res_tod = n ? 'night' : ''; } else { if (f.qz_shi) f.qz_shi = ''; f.res_tod = n ? 'night' : 'day'; } }
  tileSetMap = (o => function (name) { try { force(name); } catch (e) {} const r = o.apply(this, arguments); try { if (mode) force(name); } catch (e) {} return r; })(tileSetMap);
  // 别的脚本中途把时辰改回去的，下一帧再按住（剧情锁着的时候不管，免得搅戏）
  if (typeof drawMap === 'function') { let t = 0; const o = drawMap; const d = function () { const n = performance.now(); if (mode && n - t > 500 && !world.locked) { t = n; try { const f = F(), want = mode === 'night' ? 'night' : zone(world.mapName) && f.clk ? '' : 'day'; if ((f.res_tod || '') !== want || (zone(world.mapName) && f.clk && f.clk.t > 1)) force(world.mapName); } catch (e) {} } return o.apply(this, arguments); }; const was = S.scene === drawMap; drawMap = d; if (was) S.scene = d; }
  // 拍两张小图比一比：换了时辰画面没变，就是这张图没有夜景
  const snap = () => { try { const c = document.createElement('canvas'); c.width = 48; c.height = 27; const g = c.getContext('2d'); g.drawImage(cv, 0, 0, 48, 27); const d = g.getImageData(0, 0, 48, 27).data; let s = 0; for (let i = 0; i < d.length; i += 4) s += d[i] + d[i + 1] + d[i + 2]; return s / (d.length / 4 * 3); } catch (e) { return -1; } };
  let shot = null;
  function set(m) {
    if (!S.started || !world.map || !world.player) return toast('进了游戏再切换');
    if (world.locked || (typeof dialog !== 'undefined' && dialog) || (typeof battle !== 'undefined' && battle) || (window.MAP_LOADING && MAP_LOADING())) return toast('正在演剧情或打斗，等一下再切换', 1800);
    const b0 = snap(), prev = mode, id = world.mapName; mode = m; try { sessionStorage.setItem(KEY, m); } catch (e) {} label();
    const p = world.player; tileSetMap(id, p.x / 64 - .5, p.y / 64 - .8, p.face || 'down'); S.scene = drawMap;
    toast(m ? '换成' + NAME[m] + '了' : '时辰跟着剧情走', 1500); clearTimeout(shot);
    if (m === 'night' || prev === 'night') shot = setTimeout(() => { const b1 = snap(); if (world.mapName === id && b0 > 0 && b1 > 0 && Math.abs(b1 - b0) < 4 && m === 'night') toast('这张图没有单独的夜景', 2200); }, 2600); }
  // ---------- 按钮 ----------
  const css = document.createElement('style'); css.textContent = '#todBtn{position:fixed;left:8px;bottom:92px;z-index:9999;padding:6px 14px;border-radius:16px;border:1px solid #c9a35a;background:linear-gradient(#2b1c10,#170e07);color:#f3dfae;font:600 14px "GuxingWKB","Noto Serif SC",serif;letter-spacing:1px;cursor:pointer;opacity:.85;box-shadow:0 2px 8px rgba(0,0,0,.5)}'; document.head.appendChild(css);
  const btn = document.createElement('button'); btn.id = 'todBtn'; const label = () => { btn.textContent = '昼夜·' + NAME[mode]; }; label();
  btn.onclick = e => { e.stopPropagation(); set(mode === '' ? 'day' : mode === 'day' ? 'night' : ''); };
  for (const k of ['pointerdown', 'touchstart', 'mousedown']) btn.addEventListener(k, e => e.stopPropagation(), { passive: true });
  document.body.appendChild(btn);
  window.R1300T = { set, get mode() { return mode; } };
})();
