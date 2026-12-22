// ================= R968 · 万妖塔二到六层的敌人数值（12-22）=================
// 原来一层绛蘅攻 420，二层以后首领只有 110～200、小怪一碰就倒，越往上越简单。这里把二到六层接着一层往上排。
// 一层、绛蘅、殷无赦不动。只改敌人的血、攻、防、身法，不碰任何技能和招式。
// 小怪：每层一行底数，血厚的怪上浮、快的怪下调（最多一成）；精英 / 金灵 / 悬赏照原来的倍数乘。
(function () {
  if (typeof startBattle !== 'function' || !window.TOWER || window.R968N) return;
  const MOB = { 2: [1900, 240, 34, 24], 3: [2200, 260, 36, 24], 4: [2400, 285, 38, 25], 5: [2700, 300, 42, 24], 6: [3000, 320, 44, 26] };   // 血 / 攻 / 防 / 身法
  // 首领血 / 攻 / 防（六层殷无赦在 r737，不动）。按「中等配装、会防蓄力、不吃丹」实打模拟调到六到八成胜率。
  // 攻击不是一层比一层高，因为出招不同：玄锋多半只打一个人，所以攻最高；霁月、焚羽群攻多，攻就低些。
  const BOSS = { 2: [23000, 370, 32], 3: [20000, 300, 34], 4: [22000, 335, 38], 5: [27000, 320, 40] };
  const API = window.R968N = { MOB, BOSS, off: false };
  const floorOf = m => { const r = /^wyt_?f?(\d)/.exec(m || ''); return r ? +r[1] : 0; };
  const old = {}; for (const n of [2, 3, 4]) { const B = TOWER.BOSS[n]; if (B) old[n] = { hp: B.hp, atk: B.atk, def: B.def }; }
  API.apply = () => { for (const n in old) { const B = TOWER.BOSS[n], q = API.off ? null : BOSS[n]; B.hp = q ? q[0] : old[n].hp; B.atk = q ? q[1] : old[n].atk; B.def = q ? q[2] : old[n].def; } };
  API.apply();
  const isBoss = e => !!(e._tw || e.boss || e._mkP || e._yws || e._yw || e._jiao);
  function tune(e, n) {
    if (e._r968n) return; const q = MOB[n]; if (!q) return; e._r968n = 1;
    const base = Object.values(typeof MOB_DB === 'object' ? MOB_DB : {}).find(m => m.key === e.key) || { hp: 850, spd: 14 }, cl = v => Math.max(.9, Math.min(1.1, v));
    const h = cl(base.hp / 850), nm = String(e.name || ''), k = /^精英/.test(nm) ? [1.6, 1.2] : /^金灵/.test(nm) ? [.8, 1] : /^悬赏头目/.test(nm) ? [3, 1.35] : /^悬赏/.test(nm) ? [1.8, 1.25] : [1, 1];
    e.hp = e.maxhp = Math.round(q[0] * h * k[0]); e.atk = Math.round(q[1] * (2 - h) * k[1]); e.def = q[2]; e.spd = Math.round(q[3] * cl((base.spd || 14) / 14));
  }
  API.tune = tune;
  startBattle = (orig => function (cfg) {
    try { const n = floorOf(world && world.mapName);
      if (!API.off && cfg && n >= 2 && n <= 6 && Array.isArray(cfg.enemies)) for (const e of cfg.enemies) {
        if (e && e._mk === 'tw_miaozhu' && e.boss) { const q = BOSS[5]; e.hp = e.maxhp = q[0]; e.atk = q[1]; e.def = q[2]; e._wx = 'tu'; }   // 庙祝借的是冰甲残兵的底子，五行一直读成水；剧情和掉落都是土
        else if (e && !isBoss(e)) tune(e, n); } } catch (er) { console.warn('R968 num', er); }
    return orig.apply(this, arguments); })(startBattle);
})();
