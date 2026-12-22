// ================= R1004 · 云霆「雷印·封脉」挪到后面学（作者 12-23 第 14 条「云霆的雷印·封脉技能放到后面」）=================
// 原来 11 级就会，那时候还没碰上会回血的敌人，封脉没用处。现在：林雪入队（第四章）以后、15 级领悟——后面幽影林的金丝蛛后、荆棘妖姬都会回血。
// 有人林雪没来就先去打万妖塔一层，绛蘅会吸血：走进一层内苑时也领悟。
// 旧存档已经会了的不收回（flags.r1004_fm）。学会没有，r854/skills.js 的 cap、r854/combat.js 的出招菜单都只认这个标记。
(function () {
  'use strict';
  const F = () => (S.flags = S.flags || {}), has = w => (S.party || []).includes(w);
  const LV = 15, BOSS1 = /^wyt_f1c$/;
  const busy = () => world.locked || (typeof battle !== 'undefined' && battle) || (typeof dialog !== 'undefined' && dialog) || (typeof choice !== 'undefined' && choice) || (typeof sysPanel !== 'undefined' && sysPanel) || (typeof MAP_LOADING === 'function' && MAP_LOADING()) || S.scene !== drawMap;
  function tick() { if (!S.started || !S.hero || !world || !world.map) return; const f = F();
    if (!f.r1004_fmv) { f.r1004_fmv = 1; if (S.hero.lv >= 11 && (has('yunting') || f.ch2_hall)) f.r1004_fm = 1; return; }   // 旧存档头一回进来：本来就会的，记下来
    if (f.r1004_fm || !has('yunting') || busy()) return;
    if (!((S.hero.lv >= LV && (has('linxue') || f.ch4)) || BOSS1.test(world.mapName || ''))) return;
    f.r1004_fm = 1; const x = SK4.X.yunting.fengmai797;
    try { SKWIN.learn({ k: 'jiutian' /* 封脉没有单独图标，和技能树一样用雷纹那张 */, name: x.name, desc: x.desc, meta: '消耗灵力：' + x.cost, note: '云霆 领悟' }); } catch (e) { toast('云霆领悟 · ' + x.name, 2600); } }
  try { Object.defineProperty(SK4.X.yunting.fengmai797, 'lv', { configurable: true, enumerable: true, get: () => (S.flags || {}).r1004_fm ? 1 : LV, set() {} }); } catch (e) {}   // 12 级的旧存档已经会了：出招菜单也按这个等级认
  setInterval(() => { try { tick(); } catch (e) {} }, 500);
  (window.R1004_LEARN = window.R1004_LEARN || {})['yunting.fengmai797'] = '林雪入队以后，15 级领悟；先去打万妖塔的，走进一层内苑时领悟';
  window.R1004_FM = { tick };
})();
