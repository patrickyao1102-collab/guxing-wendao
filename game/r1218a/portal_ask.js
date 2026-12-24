// 天剑宗实玩修整A（12-18）· 踩上传送法阵 / 出口先问一声「是否传送」
// 作者 12-18 实玩：「走到传送法阵那里居然不用询问了，以前是有询问是否传送的……它就自动传送，这是不对的。」
// 病根：原来的询问在 r134_fix.js（作者 11-07 第 7 条「是否进入 ××」）。它只在 tileUpdate 同步调到 goMap 时才问（stepping 标记）。
//   后来几层换图包装都在往下传之前先 await 素材：r646_pinjie.js（12-12，45 间拼接屋第一次进）、r718_funiu.js（伏牛镇），
//   以及 r779_maps.js（R777 二轮，12-15，天剑宗 / 青竹 / 玄天城等新图：先等新地图美术解码最多 1.7 秒）。
//   等传到 r134 那层时已经是异步的，stepping=false，于是不问直接传——天剑宗一带的阵基本全哑了。
// 改法：放在所有脚本最后，在最外层再包一层（不改 r134/r779 原文件）：
//   走路踩到当前地图的门 / 出口 / 传送阵（tileUpdate 同步调用、且对得上当前地图的出口）→ 先弹游戏现有的选择框
//   「是否传送到「××」？ 确定 / 取消」。确定才换图；取消就原地不动，站在阵上不会再弹，走开再踩上来会再问。
//   点任务栏自动寻路路过的门照旧不问（作者 11-15 定的）；玄天城南门有自己的选路菜单（r338），不再叠一层。
(() => {
  'use strict';
  if (typeof goMap !== 'function' || typeof tileUpdate !== 'function' || typeof choose !== 'function') return;
  let stepping = false, asking = false;
  const upd = tileUpdate;
  tileUpdate = function () { stepping = true; try { return upd.apply(this, arguments); } finally { stepping = false; } };
  const same = (a, b) => Math.abs(a - b) < 1e-6;
  const doorOf = (name, c, r) => {
    const T = world.map && world.map.T; if (!T) return null;
    return (T.doors || []).find(d => d && d.to === name && Array.isArray(d.at) && same(d.at[0], c) && same(d.at[1], r)) || null;
  };
  const titleOf = (name, d) => {
    const M = TMAPS[name] || {};
    let t = String(M.title || d.label || M.name || name).replace(/^(进入|前往)\s*·\s*/, '').trim();
    return t || name;
  };
  // 12-25：万妖塔各层的出口表里写的还是老地方（云海大亭 · 铸剑师身边），r472 半路改送到塔下荒原 → 问「是否进入」也按真正去的地方问（原来问的是云海大亭，图也是云海大亭）
  const realOf = name => name === 'qingzhu_upper_pavilion' && /^wyt_f\d|^wyt\d_/.test(world.mapName || '') && window.R472 && TMAPS.wyt_base ? 'wyt_base' : name;   // 哪些图算塔里，和 r472 的 isFloor 一样
  const busy = () => (typeof battle !== 'undefined' && battle) || (typeof dialog !== 'undefined' && dialog) || (typeof choice !== 'undefined' && choice);
  const go = goMap;
  goMap = async function (name, c, r, face) {
    let d = null;
    try {
      if (stepping && !asking && name !== world.mapName && TMAPS[name] && !(window.QUEST_NAV && QUEST_NAV.on) && !busy() && !window.PORTAL_ASK_OFF) d = doorOf(name, c, r);
      if (d && d._r338) d = null;
    } catch (e) { d = null; }
    // 12-23：自动带路半路踩过「不是要去的那座」阵：当没踩到，接着走（以前会被直接传走）
    try { const N = window.QUEST_NAV, a = N && N.on && N.arrive, q = world.player;
      if (stepping && a && q && world.path && name !== world.mapName && Math.hypot(q.x - a.x, q.y - a.y) > Math.max(260, a.r || 0)) { const e = doorOf(name, c, r); if (e) { (world._spawnDoors || (world._spawnDoors = new Set())).add(e); return; } } } catch (e) {}
    if (!d) return go.apply(this, arguments);
    const p = world.player;
    asking = true; world.locked = true; world.path = null; world.walkTarget = null; if (p) p.moving = false;
    let i = 1;
    // 12-19 作者：要回到很早那版——上面地图图标，问「是否进入「××」？ 进入 / 暂不进入」；框换成 F 套确认弹窗（r1219ui/f_confirm.js）
    const rn = realOf(name), tt = titleOf(rn, rn === name ? d : {}), txt = '是否进入「' + tt + '」？';
    try { i = await (window.F_CONFIRM ? F_CONFIRM.ask({ title: '前往', text: txt, sub: F_CONFIRM.areaOf(rn), map: rn, options: ['进入', '暂不进入'] }) : choose(txt, ['进入', '暂不进入'])); }
    catch (e) { i = 0; }
    finally { asking = false; }
    if (i === 0) { world.locked = false; return go.apply(this, arguments); }
    // 取消：留在原地；记下这个阵，站在上面不再弹，走开后再踩上来会重新问（同 tileUpdate 里 _spawnDoors 的规矩）
    try { if (!world._spawnDoors) world._spawnDoors = new Set(); world._spawnDoors.add(d); } catch (e) {}
    if (p) p.moving = false;
    world.locked = false;
  };
  for (const k of Object.keys(go)) { try { goMap[k] = go[k]; } catch (e) {} }
  window.PORTAL_ASK = { ver: 2 };
})();
