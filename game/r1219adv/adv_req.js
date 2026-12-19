// ================= R1219 · 进阶装备的穿戴等级跟着当前阶走 =================
// 作者 12-19：等级上限 90 级，九个境界每境 10 级（练气 1–10、凝丹 11–20、引魂 21–30、归元 31–40……无上 81–90）。
//   星痕剑（两个品阶）、昼夜轮、流云仙衣这三件能在剑炉逐境进阶的装备，原来的「需要等级」是写死的（r134：流云仙衣 9、星痕剑 6……），
//   和当前阶对不上。现在：需要等级 = 当前阶所在境界的起始级（第 1 阶 1 级、第 2 阶 11 级……第 9 阶 81 级）。
// 做法：给这几件的原型装上 lvReq 读数（只读；别处写 lvReq 时不报错也不生效），所以行囊、装备面板、问道录、商店、剑炉里
//   所有读 lvReq 的地方（显示「需要 N 级」、穿戴时拦等级不够）自动一致；说明末尾那句「（需要 N 级）」也换成现算的。
//   进阶要先到对应境界（R844.tier），所以正常玩下来身上的进阶装备不会被锁；开局送的第 1 阶只要 1 级，不会卡住。
// 穿戴时等级不够：拦下并提示一句短话（不满 20 字，不会被转成星旋对白）。剧情直接给装备（world.locked / 对话中）照旧不拦。
(function () {
  'use strict';
  if (window.ADV_REQ || typeof ITEM_DB === 'undefined' || !window.R844) return;
  const START = st => (Math.max(1, Math.min(9, st | 0)) - 1) * 10 + 1;
  const ROBE = 'a_liuyun', XH = ['w_xinghen', 'w_xinghen2'];
  const wheelId = () => (window.R818 && R818.ID) || 'w_zhouye818';
  function stageOf(id) {
    const it = ITEM_DB[id]; if (!it) return 0; const b = it.base || id;
    try {
      if (b === ROBE) return window.R858 && R858.stage ? R858.stage() : 1;
      if (b === wheelId()) return R844.stage(true);
      if ((window.WX5 && WX5.isXH && WX5.isXH(b)) || XH.includes(b)) return R844.stage(false);
    } catch (e) {}
    return 0;
  }
  const isAdv = id => stageOf(id) > 0;
  const reqOf = id => { const st = stageOf(id); return st ? START(st) : 0; };
  const realmTxt = id => { const st = Math.max(1, Math.min(9, stageOf(id) || 1)); return R844.realm(st) + '境（' + START(st) + '–' + st * 10 + ' 级）'; };
  const NEED = /（需要[^）]*）/g;
  function patch(id) {
    const it = ITEM_DB[id]; if (!it || it._advReq) return;
    try {
      Object.defineProperty(it, 'lvReq', { configurable: true, enumerable: true, get: () => reqOf(id), set() {} });
      const d = Object.getOwnPropertyDescriptor(it, 'desc');
      if (!d || d.configurable) {
        let val = d && !d.get ? d.value : undefined;
        const raw = () => String(d && d.get ? d.get.call(it) : (val || ''));
        Object.defineProperty(it, 'desc', { configurable: true, enumerable: d ? d.enumerable : true,
          get: () => raw().replace(NEED, '').trim() + '（需要 ' + reqOf(id) + ' 级）',
          set(v) { const s = String(v == null ? '' : v).replace(NEED, ''); if (d && d.set) d.set.call(it, s); else val = s; } });
      }
      it._advReq = 1;
    } catch (e) { console.warn('ADV_REQ', id, e); }
  }
  const ids = () => [ROBE, wheelId()].concat(XH).filter(id => ITEM_DB[id]);
  const run = () => { for (const id of ids()) patch(id); };
  run(); setTimeout(run, 1500); setTimeout(run, 6000);
  // 穿戴：等级不够拦下（r134 / 行囊 / 装备面板各自也按 lvReq 拦，这里给进阶装备一句写明境界的短话）
  if (typeof equipItem === 'function') equipItem = (orig => function (id) {
    try {
      const it = ITEM_DB[id], h = S.hero;
      if (it && h && isAdv(id) && (h.lv || 1) < reqOf(id) && !(typeof world !== 'undefined' && world.locked) && !(typeof dialog !== 'undefined' && dialog)) {
        const nm = String(it.name || '').replace(/（[^）]*）$/, '').replace(/ \+\d+$/, '');
        toast('等级不足：' + nm + '需 ' + reqOf(id) + ' 级', 2200); try { playSnd('ui_cancel'); } catch (e) {} return;
      }
    } catch (e) {}
    return orig.apply(this, arguments);
  })(equipItem);
  window.ADV_REQ = { stageOf, reqOf, isAdv, realmTxt, START };
})();
