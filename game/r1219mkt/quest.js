// 集市排查 1219：下山前「东口集市补给」写成明确的两步主线（作者 12-19：任务上一点都没讲要去集市买什么）。
// 只改任务栏 / 任务详情文字 + 自动带路，不加台词、不拦出发：
//   ① 云霆在队、还没有《九天神雷》→「集市备货：去典籍阁找老修士，领云霆的《九天神雷》秘传」（宗门全额抵扣，0 灵石）
//   ② 去丹药铺找老丹师买回春丹 / 回灵丹（买到任意一瓶就算）
//   两步都完成 → 回到「从演武广场南边山门出发……」。点任务栏一条，带路到对应掌柜（route_fix 的 pick = 柜台交互点名）。
// 前缀不用「集市采买」：r134_fix 换图时会把含「集市采买」的任务改写成出发。
(() => {
  'use strict';
  const F = () => (S.flags = S.flags || {});
  const OLDB = '从演武广场南边山门出发（东侧悬剑台可进万妖塔）', BACK = /[?&]pace1223off\b/.test(location.search) ? OLDB : '从演武广场南边山门出发（东口可补给）';   // 12-23：下山前不提万妖塔
  const DEPART = new Set([OLDB, '从演武广场南边山门出发（东口可补给）', '回演武广场，从南边山门出发（东口可补给）']);
  const Q1 = '集市备货：去典籍阁找老修士，领云霆的《九天神雷》秘传（宗门全额抵扣，不花灵石）';
  const Q2 = '集市备货：去丹药铺找老丹师，买几瓶回春丹、回灵丹路上用';
  const Q3 = '集市备货：打开问道录的乾坤袋，点《九天神雷》的「使用」，云霆才会领悟';   // 作者 11-12：要玩家自己点使用
  const MED = ['p_small', 'p_mp', 'p_big'];
  const cnt = id => { try { return itemCount(id) || 0; } catch (e) { return 0; } };
  const meds = () => MED.reduce((a, id) => a + cnt(id), 0);
  function stage() {
    const f = F();
    if (!f.ch2_hall || !f.ch2_liuyun || f.ch2_depart) return -1;
    if ((S.party || []).includes('yunting') && !f.yt_jiutian && !f.r854Thunder && !cnt('bk_yt_jiutian')) return 1;
    if ((S.party || []).includes('yunting') && !f.yt_jiutian && !f.r854Thunder && S.hero.lv >= 11) return 3;
    if (!f.mk1219_med) {
      if (f.mk1219_base == null) f.mk1219_base = meds();
      if (meds() > f.mk1219_base) f.mk1219_med = 1; else return 2;
    }
    return 0;
  }
  setInterval(() => {
    try {
      const q = String(S.quest || '');
      if (!DEPART.has(q) && !q.startsWith('集市备货：')) return;
      const s = stage();
      const want = s === 1 ? Q1 : s === 2 ? Q2 : s === 3 ? Q3 : q.startsWith('集市备货：') ? BACK : q;
      if (want !== q) { S.quest = want; if (s === 0 && window.toast) toast('集市备齐了，回演武广场从南边山门出发', 2400); }
    } catch (e) {}
  }, 700);
  try {
    const R = window.QUEST_ROUTE;
    if (R && Array.isArray(R.RULES)) {
      R.RULES.unshift([/^集市备货：.*丹药铺/, () => ({ map: 'tj_market', pick: '丹药铺' })]);
      R.RULES.unshift([/^集市备货：.*典籍阁/, () => ({ map: 'tj_market', pick: '典籍阁' })]);
    }
  } catch (e) {}
  // 12-24：任务是「打开乾坤袋点使用」时，点任务栏不带路——原来会走去找地图上随便一个头顶有「！」的人，还顺手接了别的支线。改成就地说该点哪里。
  try {
    const N = window.QUEST_NAV, s0 = N && N.start;
    if (s0) N.start = function () { if (!window.QNAV_GOAL && String(S.quest || '') === Q3) { try { N.stop && N.stop(); } catch (e) {} toast(Q3.replace('集市备货：', ''), 3600); return; } return s0.apply(this, arguments); };
  } catch (e) {}
  window.MK1219_QUEST = { stage, Q1, Q2, Q3 };
})();
