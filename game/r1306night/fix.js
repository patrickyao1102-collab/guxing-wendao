// ================= R1306 · 12-25 夜里走查修的小毛病 =================
(function () {
  'use strict';
  if (window.R1306 || typeof TMAPS === 'undefined') return; window.R1306 = 1;
  // 1. 黑风寨、炼魂密室的木笼：笼里的人画得比外头站着的人大一圈（约 1.35 倍），笼子连人缩到八成，底边不动
  for (const m of ['hf_camp', 'm_xx_b2']) for (const o of ((TMAPS[m] || {}).baked || {}).objs || []) if (/prison_cage/.test(o.img || '') && !o.r1306) { const k = .8, w = o.w * k, h = o.h * k; o.x += (o.w - w) / 2; o.y += o.h - h; o.w = w; o.h = h; o.r1306 = 1; }
  // 2. 演戏的时候，同一个人不站两个：常驻的那位（如大殿里的宗主）、跟在身后的那位（如洛尘）先收起来，戏散了再出来
  const base = n => String(n || '').split('·').pop().trim(), mine = new Set(), GEN = /弟子|师兄|师姐|师弟|师妹|守卫|兵$|客$|路人|百姓|行人|村民|丫鬟|家丁|伙计|邪修/;   // 泛称的（几个「弟子」）不算同一个人
  const mate = a => { if (!a.follower) return ''; for (const k in PARTY_DB) if (PARTY_DB[k].walk === a.key) return PARTY_DB[k].name; return ''; };
  setInterval(() => { try {
    const w = world, A = w.actors || [], D = (w.map && w.map.def && w.map.def.npcs) || [];
    for (const a of mine) if (!A.includes(a)) mine.delete(a);
    if (!w.locked) { for (const a of mine) a.hidden = false; mine.clear(); return; }
    const on = new Set(); for (const a of A) if (a !== w.player && !a.follower && !a.hidden && (a.alpha ?? 1) > .05 && !(a.npc && D.includes(a.npc))) { const n = a.npc ? a.npc.scripted && a.npc.name : a.name || a.label; if (n && !GEN.test(base(n))) on.add(base(n)); }
    const nm = a => a.follower ? mate(a) : a.npc && D.includes(a.npc) ? base(a.npc.name) : '';
    for (const a of A) { const n = !a.hidden && nm(a); if (n && on.has(n)) { a.hidden = true; mine.add(a); } }
    for (const a of mine) if (!on.has(nm(a))) { a.hidden = false; mine.delete(a); }
  } catch (e) {} }, 120);
})();
