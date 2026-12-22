// ================= R972 · 藏经阁一层左下角打盹的值守弟子（作者 12-22：「有个人的建模大小跟叶孤星还有别的 NPC 严重不匹配」）=================
// Codex 重画：桌子大小不变，人换成正常大小。wake.webp（被吵醒揉眼睛）先备着，以后有台词再用。关掉：?guard972off
(function () {
  'use strict';
  if (/[?&]guard972off\b/.test(location.search) || typeof TMAPS === 'undefined') return;
  const m = new Image(); m.onload = () => { IMG.r972_guard = m; for (const k in TMAPS) { const B = TMAPS[k] && TMAPS[k].baked; if (!B || !B.objs) continue; for (const o of B.objs) if (/^sleeping_guard_desk/.test(o.id || '') && !o.r972) { const bt = o.y + o.h * 220 / 224, w = o.w * 292 / 300, h = w * 485 / 600; o.r972 = 1; o.x += o.w * 4 / 300; o.y = bt - h; o.w = w; o.h = h; o.img = 'r972_guard'; } }
    try { const T = world && world.map && world.map.T; for (const o of (T && T.objs) || []) if (/^sleeping_guard_desk/.test(o.id || '') && !o.r972) { const bt = o.y + o.h * 220 / 224, w = o.w * 292 / 300, h = w * 485 / 600; o.r972 = 1; o.x += o.w * 4 / 300; o.y = bt - h; o.w = w; o.h = h; o.img = 'r972_guard'; } } catch (e) {} };
  m.src = 'r972/sleep.webp?v=1';
})();
