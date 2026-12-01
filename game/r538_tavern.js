// ================= R538 · 醉仙楼卖酒菜，不卖丹药（只进测试版）=================
// 作者 12-01：「醉仙楼老板怎么卖的是大还丹？这不对啊。」——酒楼卖丹药不合情理，丹药归百草轩 / 丹霞堂。
// 醉仙楼改卖三样自家酒菜：吃了回气血 / 灵力，战斗里也能用（和丹药一样走「道具」），但比同价丹药略弱，图个合理不抢药铺生意。
// 图标：Codex 画好放 r538/ 后自动换上；没到之前先用通用图标。
(function () {
  if (typeof ITEM_DB === 'undefined') return;
  const FOOD = {
    f_noodle: { name: '阳春面', use: 'heal', cat: '酒菜', hp: 60, mp: 10, price: 10, desc: '一碗清汤阳春面，葱花撒得匀。恢复 60 气血、10 灵力' },
    f_beef: { name: '酱牛肉', use: 'heal', cat: '酒菜', hp: 130, mp: 0, price: 26, desc: '醉仙楼招牌，卤得透，切得薄。恢复 130 气血' },
    f_wine: { name: '醉仙酿', use: 'heal', cat: '酒菜', hp: 20, mp: 55, price: 22, desc: '醉仙楼自酿，入口绵，回味甘。恢复 55 灵力、20 气血' },
  };
  Object.assign(ITEM_DB, FOOD);
  const MENU = ['f_noodle', 'f_beef', 'f_wine'];
  window.ITEM_USE && Object.assign(window.ITEM_USE, { f_noodle: '战斗中点「道具」吃，或在行囊里用', f_beef: '战斗中点「道具」吃，或在行囊里用', f_wine: '战斗中点「道具」喝，或在行囊里用' });
  // 所有地图里叫「醉仙楼掌柜」的人：换成酒菜单
  const fix = () => { let n = 0;
    const each = list => (list || []).forEach(o => { if (o && o.name === '醉仙楼掌柜' && o.shop && o.shop.join() !== MENU.join()) { o.shop = MENU.slice(); n++; } });
    try { for (const k in TMAPS) each(TMAPS[k].npcs); } catch (e) {}
    try { if (world && world.map) { each(world.map.npcs); each(world.npcs); if (world.map.def) each(world.map.def.npcs); } } catch (e) {}
    return n; };
  fix(); setInterval(fix, 1500);
  // 图标
  const IC = {}; for (const id of MENU) { const im = new Image(); im.onload = () => { IC[id] = im; }; im.onerror = () => {}; im.src = 'r538/' + id + '.webp?v=1'; }
  const hook = () => { const U = window.UI_ICON2; if (!U || U.__r538) return !!U; const has0 = U.has, draw0 = U.draw;
    U.has = k => !!IC[k] || has0(k);
    U.draw = function (k, x, y, size) { const im = IC[k]; if (im) { const s = size * 1.15; ctx.drawImage(im, x - s / 2, y - s / 2, s, s); return true; } return draw0.apply(this, arguments); };
    U.__r538 = true; return true; };
  if (!hook()) { const iv = setInterval(() => { if (hook()) clearInterval(iv); }, 300); }
  if (typeof itemIcon === 'function') itemIcon = (o => function (id, x, y, r) { const im = IC[id]; if (im) { const s = r * 2.4; ctx.drawImage(im, x - s / 2, y - s / 2, s, s); return; } return o.apply(this, arguments); })(itemIcon);
  window.R538 = { FOOD, MENU, fix };
})();
