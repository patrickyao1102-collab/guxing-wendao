// R1219 问道录小修 · 存档页的确认框
// K2：存档页里弹出的确认（读档 / 覆盖存档 / 返回主界面）原来走 F「流云垂珠」象牙白选项牌（作者否过的白玉样式），
//     这里只把「问道录存档页」弹出的选项标记出来，让它退回 R505「乌木描金」选项框（r505ui/choice_*.webp，游戏里现成的）；
//     其他地方的选项照旧。确认框弹出时问道录不再消失，留在后面（压暗）。
// K3：覆盖旧档前确认（r201_bag 原有）、存完给提示：提示改成在问道录上面明显显示。
(() => {
'use strict';
if (typeof choose !== 'function' || typeof drawChoice !== 'function') return;
const onSavePage = () => !!(S.menu && S.menu.savePage && window.R833 && !battle);
// 1) 存档页弹出的选项打上记号
const choose0 = choose;
choose = function () {
 const p = choose0.apply(this, arguments);
 try { if (onSavePage() && choice) choice._wood = true; } catch (e) {}
 return p;
};
// 2) 带记号的选项：F 流云垂珠让位给 R505 乌木描金（F_CHOICE_OFF 原本就是 f_confirm.js 留的整组退回开关，这里只在这一个框开着时为真）
let offBase = window.F_CHOICE_OFF;
try {
 Object.defineProperty(window, 'F_CHOICE_OFF', { configurable: true, get() { return !!offBase || !!(typeof choice !== 'undefined' && choice && choice._wood); }, set(v) { offBase = v; } });
} catch (e) {}
// 3) 带记号的选项弹出时，问道录照样画在后面
const draw0 = drawChoice;
drawChoice = function () {
 if (choice && choice._wood && S.menu && window.R833) { ctx.save(); try { R833.draw(); } catch (e) {} finally { ctx.restore(); } }
 return draw0.apply(this, arguments);
};
window.R1219WDL = { onSavePage };
})();
