// ================= R134 · 金色海棠云窗：队友也弹升级（接在另一窗口的 levelup_panel.js 后面）=================
// levelup_panel.js 只弹叶孤星一张。作者要的是「五人等级提升」：叶孤星那张点掉之后，队伍里有拆件立绘的队友（云霆 / 林雪 / 洛尘 / 神乐）各弹一张，最后才进「领悟剑诀」。
// 队友属性按队友自己的等级长（10 级以上才长），旧值 = 现值 − 这几级长的量（装备加成不受影响）。
(function () {
  if (typeof window.levelPanel !== 'function' || typeof levelUpShow !== 'function') return;
  const STATS = [['maxhp', '气血'], ['maxmp', '灵力'], ['atk', '攻击'], ['def', '防御'], ['spd', '身法']];
  const HAS = { yunting: 1, linxue: 1, luochen: 1, shenle: 1 };
  let pend = null;
  // 作者 12-23 05:32「叶孤星升级，云霆会跟着显示升级，其实云霆没有升级，现在经验是独立的」：
  //   队友的等级按各自的经验算（r1219jy allyLv）。每次得经验前后各量一次，谁真的升了才弹谁的；叶孤星没升、队友升了，等空下来补弹。
  const LV = k => { try { return window.R1219JY && R1219JY.allyLv ? R1219JY.allyLv(k).lv : S.hero.lv; } catch (e) { return (S.hero && S.hero.lv) || 1; } };
  const Q = {};
  async function allies() {
    const B = GXLV(10);
    for (const k of (S.party || []).slice()) { const q = Q[k]; if (!q) continue; delete Q[k];
      const lv0 = q[0], lv1 = q[1], L0 = Math.max(B, lv0), L1 = Math.max(B, lv1);   /* 同伴从凝丹一重起每级长一截；这个数在测试版的新等级表上是 11 */ if (L1 <= L0) continue;
      const d = PARTY_DB[k]; if (!d || !HAS[k] || !d.base) continue;
      let cur; try { cur = allyStats(k); } catch (e) { continue; }
      const rows = STATS.filter(([s]) => d.base[s] != null).map(([s, l]) => { const g = (d.grow || {})[s] || 0, dl = Math.round(d.base[s] + g * (L1 - B)) - Math.round(d.base[s] + g * (L0 - B)), nv = Math.round(cur[s]); return [l, nv - dl, nv]; });
      if (rows.length >= 3) await levelPanel({ who: k, name: d.name, lv0, lv1, rows });
    }
  }
  const watch = () => { if (typeof gainExp !== 'function' || gainExp._lvq) return;
    const g0 = gainExp; gainExp = function () { const was = {};
      try { const J = window.R1219JY && R1219JY.last, inB = typeof battle !== 'undefined' && battle && J && J.b === battle; for (const k of S.party || []) was[k] = inB && J.lv0 && J.lv0[k] != null ? Math.min(J.lv0[k], LV(k)) : LV(k); } catch (e) {}
      const r = g0.apply(this, arguments);
      try { for (const k in was) { const n = LV(k); if (n > was[k]) Q[k] = [Q[k] ? Q[k][0] : was[k], n]; } } catch (e) {}
      return r; }; gainExp._lvq = 1; };
  if (document.readyState === 'complete') watch(); else window.addEventListener('load', watch);
  let busy = false;
  setInterval(async () => { try { if (busy || pend || !Object.keys(Q).length) return;
    if (battle || world.locked || dialog || choice || S.menu || sysPanel || S.fade > 0 || S.scene !== drawMap || (window.LOADING_SHOWN && LOADING_SHOWN() > 0)) return;
    busy = true; world.locked = true; try { await allies(); } finally { world.locked = false; busy = false; } } catch (e) { busy = false; } }, 700);
  // 叶孤星那张关掉后、领悟剑诀之前插入队友
  const lp = window.levelPanel;
  window.levelPanel = async function (o = {}) { const r = await lp.apply(this, arguments); if (pend && (o.who || 'hero') === 'hero') { pend = null; try { await allies(); } catch (e) {} } return r; };
  levelUpShow = (orig => async function (lv0) { pend = { lv0, lv1: S.hero && S.hero.lv }; try { return await orig.apply(this, arguments); } finally { pend = null; } })(levelUpShow);
})();
