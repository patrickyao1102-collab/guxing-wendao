// ================= R512 · 绛蘅形态二「花冢」更狠（只进测试版）=================
// 作者 11-30 08:52：「花妖 P 二阶段之后，它技能应该要比 P 一要更加炫酷啊，然后更加伤害威力更大」
// 伤害：换成花冢那一刻起攻击 ×1.3（刀瓣、花葬、花开召来的花魇都跟着更疼）；形态一不动。特效由 Codex R512 重画，到了再接。
(function () {
  const K = 1.3;
  setInterval(() => { try { const b = typeof battle !== 'undefined' && battle; if (!b || !b.enemies) return;
    for (const e of b.enemies) if (e && e._tw && e._tw.n === 1 && e._ph2 && !e._r512) { e._r512 = 1; e.atk = Math.round(e.atk * K); if (e._atk0b) e._atk0b = e.atk; } } catch (e) {} }, 200);
  // 作者 11-30 10:47：「第二阶段应该召唤出精英怪啊——精英梦仆、精英梦傀，比较厉害的」
  // 花开原来召两朵花魇（tw_huayan）；改成召 R474 真画的精英梦傀（梦傀那套 idle/蓄力/出招/招牌技都现成）：
  //   第一回花开：精英·梦仆 + 精英·梦傀；第二回（血剩四分之一）：精英·梦傀首 + 精英·梦仆。
  //   仍然是她的「随从」（_add），吸梦照样靠它们回血；被云霆打死的那一只照旧算「火烧」——她下一轮吸不到。
  const H = window.R370_H, NY = window.R474NY;
  const SETS = [['meng_pu', 'meng_kui'], ['meng_kui_shou', 'meng_pu']];
  const NAME = { meng_pu: '精英·梦仆', meng_kui: '精英·梦傀', meng_kui_shou: '精英·梦傀首' };
  if (H && H.summon && NY) H.summon = (o => function (b, e, types, name) {
    try { if (e && e._tw && e._tw.n === 1 && e._ph2 && Array.isArray(types) && types.length && types.every(t => t === 'tw_huayan')) {
        const set = SETS[e._r512n ? 1 : 0]; e._r512n = (e._r512n || 0) + 1; for (const k of set) try { NY.load(k); } catch (er) {}
        const n0 = b.enemies.length; const r = o.call(this, b, e, types.map(() => 'tw_mengkui'), name);
        b.enemies.slice(n0).forEach((u, i) => { const k = set[i % set.length]; u._ny = k; u._r512 = 1; u._wx = 'mu';
          const hk = k === 'meng_kui_shou' ? 2.6 : 2.0, ak = k === 'meng_kui_shou' ? 1.35 : 1.25;
          u.hp = u.maxhp = Math.round(u.maxhp * hk); u.atk = Math.round(u.atk * ak); u.name = NAME[k] + ' Lv' + (u.lv || 12); });
        return r; } } catch (er) { console.warn('R512 summon', er); }
    return o.apply(this, arguments); })(H.summon);
  // 火烧：精英随从死的那一刻要是云霆在出手，她下一轮吸梦落空（跟原来的花魇一样）
  setInterval(() => { try { const b = typeof battle !== 'undefined' && battle; if (!b || !b.enemies) return;
    for (const u of b.enemies) if (u._r512 && !u.alive && !u._r512d) { u._r512d = 1; if (b.active && b.active.ally === 'yunting') { const boss = b.enemies.find(x => x._tw && x._tw.n === 1); if (boss) boss._burnt = 1; } } } catch (e) {} }, 100);
  window.R512 = { K, SETS };
})();
