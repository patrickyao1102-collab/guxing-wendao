// 天剑宗实玩修整A（12-18）· 藏经阁一层卡住 / 夜里太暗 / 二层火折子引导
// 作者 12-18 实玩：
//  ①「藏经阁一层往左走会卡住」——病根：第一章夜入藏经阁走「竹林侧廊」进一层，落脚点 (1312,1164) 在右下角书架和栏杆之间的窄缝里，
//     往左走两步就被门口柱子挡死，只有贴着最右边才绕得出去。改：侧廊进来落在右侧书架间的过道上（开阔，四面都能走）。
//  ②「夜里的地图不要太暗，宁亮勿暗」——一层换回老版后，老版夜里那层深蓝压色（rgb 58,66,108）太黑，换成浅一些的月色（不改美术）。
//     新美术各图的夜色层浓度在 r779_maps.js 里按 R1218A_DIM 统一调（天剑宗各图夜色只盖一半）。
//  ③「二层火折子第一次进去根本找不到」——找火折子 / 点灯两步：目标头顶一束金光 + 上下浮动的金色菱形和字、主角脚下金色箭头指过去，
//     走近了提示「点一下翻找」，任务栏写明去哪；点灯之后整层亮得和白天一样明亮通透（夜色层 2.6 秒褪干净）。
(() => {
  'use strict';
  const F = () => (S.flags = S.flags || {});
  // ---------- ① 竹林侧廊落脚点 ----------
  // 12-18 晚：一层换回最早原版（CXB2 布局），(1440,1072) 在原版里是柱子；改落在右下开阔处 (1376,1120)
  const SIDE_AT = [1376 / 64 - .5, 1120 / 64 - .8];
  // 一层原版素材是 1 倍图（1536×1280）：镜头不再放大（地图倍率 × 清爽模式 1.15 = 1.0），屏幕上按原图 1:1 显示
  try { if (typeof MAP_ZOOM === 'object' && !MAP_ZOOM.tj_library) MAP_ZOOM.tj_library = 1 / 1.15; } catch (e) {}
  const fixSide = () => { try { const M = TMAPS.tj_scripture; for (const e of [].concat(M.exits || [], M.doors || [])) if (e && e.to === 'tj_library' && /侧廊/.test(e.label || '')) { e.at = SIDE_AT.slice(); e.face = 'left'; } } catch (e) {} };
  fixSide();
  if (typeof tileSetMap === 'function') { const o = tileSetMap; tileSetMap = function (name) { if (name === 'tj_scripture') fixSide(); return o.apply(this, arguments); }; for (const k of Object.keys(o)) try { tileSetMap[k] = o[k]; } catch (e) {} }
  // 已经站在那条窄缝里的（老存档）：进图时挪到过道上
  const inSlot = p => false;   // 原版一层没有那条窄缝（拼接版才有），不再挪人

  // ---------- 火折子 / 点灯的目标 ----------
  const here = () => world.mapName === 'tj_forbidden' && !!F().lib_ch1;
  const fire = () => F().lib_fire || 0;
  const want = () => here() && /找火折子|点灯/.test(S.quest || '') && fire() <= 1;
  const QUEST0 = '找火折子：走近书架、柜子，冒出小手就点开翻', QUEST1 = '找火折子：去右边金光处的竹简架，点它翻找';
  function target() {
    const p = world.player; if (!p) return null;
    const A = (world.actors || []).filter(a => a.npc && a.npc.r316);
    if (fire() === 0) { const a = A.find(a => a.npc.name === '竹简架'); if (!a) return null; const r = a.npc.tapRect || [a.x - 60, a.y - 260, a.x + 60, a.y];
      return { a, x: (r[0] + r[2]) / 2, top: r[1], foot: [a.x, a.y], label: '竹简架 · 火折子', near: '点一下 · 翻找竹简架', ch: '寻' }; }
    let best = null, bd = 1e9; for (const a of A) if (a.npc.name === '灯') { const d = Math.hypot(a.x - p.x, a.y - p.y); if (d < bd) { bd = d; best = a; } }
    if (!best) return null; const r = best.npc.tapRect || [best.x - 30, best.y - 200, best.x + 30, best.y];
    return { a: best, x: (r[0] + r[2]) / 2, top: r[1], foot: [best.x, best.y], label: '落地灯 · 点灯', near: '点一下 · 点灯', ch: '火' };
  }
  // ---------- 夜色浓度（r779_maps.js 读这里）：天剑宗各图夜色盖一半；二层点灯后整层褪到白天 ----------
  let litAt = 0;
  window.R1218A_DIM = id => {
    if (id === 'tj_forbidden' && F().lib_ch1) {
      const s = fire(); if (s === 2) { if (!litAt) litAt = performance.now(); return .5 * Math.max(0, 1 - (performance.now() - litAt) / 2600); }
      litAt = 0; return .5;
    }
    return /^tj_/.test(id || '') ? .5 : 1;
  };
  // ---------- 画 ----------
  let hzI = null; const hzz = () => { if (!hzI) { hzI = new Image(); hzI.src = 'r1004/huozhezi.webp?v=1'; } try { if (hzI.__q && window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(hzI); } catch (e) {} return hzI.complete && hzI.naturalWidth ? hzI : null; };
  function beacon(t, now, near) {
    const p = .5 + .5 * Math.sin(now * 3), x = t.x, foot = t.foot, top = t.top - 20;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, top - 300, 0, foot[1]); g.addColorStop(0, 'rgba(255,214,110,0)'); g.addColorStop(.55, 'rgba(255,214,110,' + (.20 + .10 * p) + ')'); g.addColorStop(1, 'rgba(255,236,170,' + (.34 + .14 * p) + ')');
    ctx.fillStyle = g; ctx.beginPath(); ctx.moveTo(x - 40, foot[1]); ctx.lineTo(x - 78, top - 300); ctx.lineTo(x + 78, top - 300); ctx.lineTo(x + 40, foot[1]); ctx.closePath(); ctx.fill();
    ctx.translate(foot[0], foot[1]); ctx.scale(1, .42); ctx.lineWidth = 5; ctx.strokeStyle = 'rgba(255,220,120,' + (.55 + .35 * p) + ')'; ctx.shadowColor = '#ffc24a'; ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(0, 0, 66 + 10 * p, 0, 7); ctx.stroke();
    ctx.restore();
    const cam = world.cam || { x: 0, y: 0 }, by = Math.max(top - 46, cam.y + 96 / VZ()) - 10 * Math.sin(now * 2.4);   // 灵台靠地图上沿时，菱形和字压回画面里
    ctx.save(); ctx.translate(x, by); ctx.shadowColor = '#ffb43a'; ctx.shadowBlur = 26 + 12 * p;
    const hz = t.ch === '火' ? hzz() : null;   // 点灯那一步：菱形「火」字换成真的火折子图（作者 12-23「火折子的图标不像火折子」）
    if (hz) { ctx.shadowBlur = 0; const g2 = ctx.createRadialGradient(0, 0, 4, 0, 0, 62); g2.addColorStop(0, 'rgba(255,206,110,' + (.42 + .16 * p) + ')'); g2.addColorStop(1, 'rgba(255,180,70,0)'); ctx.fillStyle = g2; ctx.fillRect(-62, -62, 124, 124); ctx.drawImage(hz, -44, -46, 88, 88); }
    else { ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(28, 0); ctx.lineTo(0, 34); ctx.lineTo(-28, 0); ctx.closePath(); ctx.fillStyle = '#ffd25a'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#fff4c4'; ctx.stroke();
    ctx.shadowBlur = 0; ctx.font = `30px ${typeof BRUSH !== 'undefined' ? BRUSH : FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#5a2a08'; ctx.fillText(t.ch, 0, 2); }
    ctx.restore();
    const lab = near ? t.near : t.label;
    ctx.save(); ctx.font = `600 20px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const w = ctx.measureText(lab).width + 30, ly = by - (t.ch === '火' && hzz() ? 74 : 66);
    ctx.fillStyle = near ? 'rgba(90,48,8,.9)' : 'rgba(20,14,6,.84)'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - w / 2, ly - 16, w, 32, 16) : ctx.rect(x - w / 2, ly - 16, w, 32); ctx.fill();
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(255,214,110,.9)'; ctx.stroke(); ctx.fillStyle = '#ffe9b0'; ctx.fillText(lab, x, ly + 1); ctx.restore();
  }
  function arrow(p, b, now) {
    const dx = b[0] - p.x, dy = b[1] - p.y, d = Math.hypot(dx, dy); if (d < 150) return;
    const a = Math.atan2(dy, dx), fade = Math.min(1, (d - 150) / 160);
    ctx.save(); ctx.translate(p.x, p.y); ctx.scale(1, .5);
    ctx.globalAlpha = .85 * fade; ctx.lineWidth = 3.2; ctx.strokeStyle = '#ffd25a'; ctx.shadowColor = '#ffb43a'; ctx.shadowBlur = 12; ctx.beginPath(); ctx.arc(0, 0, 60, 0, 7); ctx.stroke();
    ctx.rotate(a);
    for (let i = 0; i < 3; i++) { const k = (now * 1.6 - i * .28) % 1, al = Math.max(0, Math.sin(Math.PI * Math.max(0, k))), x = 78 + i * 38; ctx.globalAlpha = fade * (.55 + .45 * al);
      ctx.beginPath(); ctx.moveTo(x + 24, 0); ctx.lineTo(x - 8, -20); ctx.lineTo(x + 1, 0); ctx.lineTo(x - 8, 20); ctx.closePath();
      ctx.shadowBlur = 0; ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = 'rgba(60,36,8,.6)'; ctx.stroke(); ctx.shadowColor = '#ffb43a'; ctx.shadowBlur = 14; ctx.fillStyle = al > .6 ? '#fff4c4' : '#ffd25a'; ctx.fill(); }
    ctx.restore();
  }
  let nearSaid = -1, fixedOld = null;
  if (typeof tileDraw === 'function') {
    const od = tileDraw;
    tileDraw = function () {
      const m = world.mapName;
      // ② 老版一层 / 二层（没换新美术时）夜里那层深蓝压色调浅
      let swap = false; const r777 = window.R779Maps && R779Maps.get && R779Maps.get();
      if (!r777 && (m === 'tj_library' || m === 'tj_forbidden')) {
        const fr = ctx.fillRect; swap = true;
        ctx.fillRect = function () { if (ctx.globalCompositeOperation === 'multiply' && String(ctx.fillStyle).toLowerCase() === '#3a426c') { const s = ctx.fillStyle; ctx.fillStyle = '#9aa2cc'; try { return fr.apply(this, arguments); } finally { ctx.fillStyle = s; } } return fr.apply(this, arguments); };
        try { od.apply(this, arguments); } finally { delete ctx.fillRect; if (ctx.fillRect !== fr) ctx.fillRect = fr; }
      } else od.apply(this, arguments);
      try {
        const p = world.player;
        if (m === 'tj_library' && p && fixedOld !== world.map && inSlot(p)) { fixedOld = world.map; p.x = 1376; p.y = 1120; world.cam = null; }
        if (m !== 'tj_library') fixedOld = null;
        if (!want() || (typeof battle !== 'undefined' && battle) || !p) { nearSaid = -1; return; }
        if (S.quest === QUEST0) S.quest = QUEST1;
        if (fire() === 1 && /^点灯：走到一盏灯旁边/.test(S.quest || '')) S.quest = '点灯：走到金光处的落地灯旁边，点一下';
        const t = target(); if (!t) return;
        const now = performance.now() / 1000, cam = world.cam || { x: 0, y: 0 }, z = VZ();
        const near = Math.hypot(t.foot[0] - p.x, t.foot[1] - p.y) < 190;
        ctx.save(); if (z !== 1) ctx.scale(z, z); ctx.translate(-Math.round(cam.x), -Math.round(cam.y));
        if (!world.locked && !dialog) arrow(p, t.foot, now);
        beacon(t, now, near);
        ctx.restore();
        if (near && nearSaid !== fire() && !dialog && !world.locked) { nearSaid = fire(); try { toast(fire() === 0 ? '竹简架就在眼前——点一下翻找' : '点一下落地灯，把灯点上', 2200); } catch (e) {} }
      } catch (e) {}
    };
    for (const k of Object.keys(od)) try { tileDraw[k] = od[k]; } catch (e) {}
  }
  window.R1218A_TJ = { ver: 1, SIDE_AT, target };
})();
