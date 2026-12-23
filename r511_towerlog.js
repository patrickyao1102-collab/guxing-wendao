// ================= R511 · 塔下荒原「闯塔录」碑 + 守剑长老逐层赏（只进测试版）=================
// 作者 11-30：「镇妖碑现在的就特别好，不要再给它加东西了，旁边可以随便弄一块碑……可以记录自己的闯关时间」（单机，只记自己的）
//            「每闯过一层呢……回去找那个长老，他会给你奖励」
// 一、闯塔录：用荒原东侧那块现成的残碑（r472 ruin_e，原图 1620,899）当记录碑，不另画东西，镇妖碑一点不动。
//     记什么：每层 头一回镇下的日子、最快用时（从踏进这一层到首领倒下，只算游戏开着的时间）、挑战首领次数、镇下次数。
//     计时：从荒原 / 别处进到 wyt_fN 那一刻起算，离开这一层（回荒原 / 回宗门）就作废；中途在层里换图（2 层以上分苑）不打断。
//     存在 S.flags.r511 里（跟存档走）。点碑用原来的宣纸卷轴（showPanel）列出来。
// 二、守剑长老逐层赏：镇下第 N 层以后回悬剑台找他，先给这一层的赏（一层只给一次），再照常问进不进塔。
//     赏格：灵石 + 丹药 / 淬灵材料，层数越高越厚（见 RW）。获得物品走 itemGet。
(function () {
  const F = () => (S.flags = S.flags || {});
  const CN = '一二三四五六七八九';
  const LOG = () => (F().r511 = F().r511 || {});
  const rec = n => (LOG()[n] = LOG()[n] || { first: '', best: 0, tries: 0, wins: 0 });
  const floorOf = m => { const k = /^wyt_f(\d)/.exec(m || '') || /^wyt(\d)_/.exec(m || ''); return k ? +k[1] : 0; };   // R712（12-11）：新图叫 wytN_段；原来一走进新图就当「离开这一层」，用时作废

  // ---------- 计时：只算画面在跑的时间（切后台、关屏不算），单帧最多记 0.25 秒 ----------
  let CLK = 0, last = 0;
  (function tick(t) { if (last) CLK += Math.min(.25, (t - last) / 1000); last = t; requestAnimationFrame(tick); })(0);
  document.addEventListener('visibilitychange', () => { last = 0; });
  let RUN = null;   // { n, t0 }
  goMap = (o => async function (m) { const prev = world && world.mapName, a = floorOf(prev), b = floorOf(m);
    try { if (b && b !== a) RUN = { n: b, t0: CLK }; else if (!b) RUN = null; } catch (e) {}
    return o.apply(this, arguments); })(goMap);

  const today = () => { const d = new Date(); return d.getFullYear() + '年' + (d.getMonth() + 1) + '月' + d.getDate() + '日'; };
  const fmt = s => { s = Math.round(s); const m = Math.floor(s / 60), r = s % 60; return m ? m + '分' + String(r).padStart(2, '0') + '秒' : r + '秒'; };

  // ---------- 首领战：记次数 / 用时 ----------
  // R712：五层庙祝、六层殷无赦是 r627_floor.js 现做的首领，不走 TOWER.fightBoss —— 开打 / 打赢时它直接调这两个（R511.noteTry / noteWin）
  const noteTry = n => { rec(n).tries++; };
  function noteWin(n) { const r = rec(n); r.wins++; if (!r.first) r.first = today();
    if (RUN && RUN.n === n) { const t = CLK - RUN.t0; if (t > 5 && (!r.best || t < r.best)) { const old = r.best; r.best = t; if (old) toast('第' + CN[n - 1] + '层 · 新的最快用时 ' + fmt(t), 2600); } }
    RUN = null;
    if (!(F().r511_rw || {})[n]) setTimeout(() => { try { toast('第' + CN[n - 1] + '层已镇 —— 回悬剑台见守剑长老', 3200); } catch (e) {} }, 1200); }
  const hookBoss = () => { if (!window.TOWER || TOWER.__r511) return false; TOWER.__r511 = 1;
    const o = TOWER.fightBoss;
    TOWER.fightBoss = async function (n) { noteTry(n);
      const win = await o.apply(this, arguments);
      try { if (win === true) noteWin(n); } catch (e) { console.warn('R511 boss', e); }
      return win; };
    return true; };
  if (!hookBoss()) { const iv = setInterval(() => { if (hookBoss()) clearInterval(iv); }, 500); setTimeout(() => clearInterval(iv), 20000); }

  // ---------- 闯塔录碑 ----------
  const bossName = n => { try { const B = TOWER.BOSS[n]; if (B) return (B.title ? B.title + ' · ' : '') + B.name; } catch (e) {} return ''; };
  async function readLog() {
    const L = LOG(), ns = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => L[n] && (L[n].tries || L[n].wins));
    if (!F().r511_seen) { F().r511_seen = 1; await say('', '（镇妖碑东侧，半截残碑斜插在碎石里。碑面原本空无一字——掌心一贴上去，一行行小字便自己浮了出来，记的全是你在塔里走过的路。）'); }
    if (!ns.length) { await showPanel('闯塔录', ['碑面空空，一个字也没有。', '', '踏进塔里、跟镇守一层的那位交过手，这里才会留下你的名字。']); return; }
    const out = [];
    for (const n of ns) { const r = L[n], bn = bossName(n);
      out.push('第' + CN[n - 1] + '层' + (bn ? '　' + bn : ''));
      if (r.wins) out.push('　首镇　' + (r.first || '—') + '　　最快　' + (r.best ? fmt(r.best) : '—'));
      out.push('　交手 ' + r.tries + ' 回　镇下 ' + r.wins + ' 回' + (r.wins ? '' : '　（尚未镇下）')); }
    await showPanel('闯塔录', out); }

  const addStele = () => { const M = typeof TMAPS !== 'undefined' && TMAPS.wyt_base, R = window.R472; if (!M || !R || !R.P) return false;
    if (M.npcs.some(x => x.r511)) return true;
    const [c, r] = R.P(1700, 1096);   // 残碑脚下偏南一点（碑底 y=1068），人站这儿点
    M.npcs.push({ key: 'none', c, r, name: '闯塔录', hidden: true, h: 170, wander: false, r472: 1, r511: 1, talk: () => readLog() });
    return true; };
  if (!addStele()) { const iv = setInterval(() => { if (addStele()) clearInterval(iv); }, 500); setTimeout(() => clearInterval(iv), 20000); }

  // ---------- 守剑长老逐层赏 ----------
  const RW = {
    1: { gold: 800,  items: [['p_big', 3], ['q_jing', 2]] },
    2: { gold: 1200, items: [['p_revive', 2], ['q_jing', 3], ['q_yu', 1]] },
    3: { gold: 1600, items: [['p_revive', 3], ['q_yu', 2], ['m_xingjing', 1]] },
    4: { gold: 2200, items: [['p_revive', 3], ['q_yu', 3], ['g_wx', 1]] },
    5: { gold: 2800, items: [['p_revive', 4], ['q_yu', 4], ['m_xingjing', 2]] },
    6: { gold: 3600, items: [['p_revive', 5], ['q_yu', 5], ['g_wx', 2]] },
    7: { gold: 4500, items: [['p_revive', 5], ['q_yu', 6], ['m_xingjing', 3]] },
    8: { gold: 5500, items: [['p_revive', 6], ['q_yu', 8], ['g_wx', 3]] },
    9: { gold: 8000, items: [['p_revive', 8], ['q_yu', 10], ['f_suhuiyu', 1]] } };
  const SAY = {
    1: ['第一层那株彼岸花，你镇下去了。', '老夫守在这儿，塔里亮了哪一层，剑上看得见。这些拿着——往上走，用得着。'],
    2: ['第二层也过了。', '能过两层的弟子，宗门里一年出不了几个。东西收好，别让人看见你得意的样子。'],
    3: ['三层。', '多数人止步于此。你还站着，还能笑——这份赏，是宗门记着的。'] };
  const sayOf = n => n === 1 && window.R779Limit?.()
    ? [SAY[1][0], '收好。下山的路还长，别舍不得用。']
    : SAY[n] || ['第' + CN[n - 1] + '层，你镇下去了。', '再往上，老夫能给的也越来越少了。这些拿着。'];
  const pend = () => [1, 2, 3, 4, 5, 6, 7, 8, 9].filter(n => F()['tw_clear_' + n] && !(F().r511_rw || {})[n] && RW[n]);
  async function giveRewards() { const ns = pend(); if (!ns.length) return;
    for (const n of ns) { (F().r511_rw = F().r511_rw || {})[n] = 1;
      for (const t of sayOf(n)) await say('守剑长老', t);
      const R = RW[n], items = [];
      for (const [id, k] of R.items) { if (!(typeof ITEM_DB !== 'undefined' && ITEM_DB[id])) continue; addItem(id, k); items.push({ icon: 'item:' + id, name: ITEM_DB[id].name, count: '×' + k, desc: ITEM_DB[id].desc || '' }); }
      if (R.gold) { S.hero.gold += R.gold; items.push({ icon: window.LINGSHI_ICON ? LINGSHI_ICON(R.gold) : 'gold', name: '灵石', count: '×' + R.gold, desc: '' }); }
      if (window.itemGet) await itemGet(items, '守剑长老 · 第' + CN[n - 1] + '层之赏'); } }
  // 12-23 作者：「天剑宗应该会给」→ 镇妖俸禄：镇下几层，每天（现实日）去他那儿领 层数 ×200
  const PAY = 200, payDay = () => { const x = new Date(window.GX_NOW ? GX_NOW() : Date.now()); return x.getFullYear() * 10000 + (x.getMonth() + 1) * 100 + x.getDate(); };
  const topFloor = () => { let m = 0; for (let n = 1; n <= 9; n++) if (F()['tw_clear_' + n]) m = n; return m; };
  const payDue = () => { const f = F(), n = topFloor(); return n > 0 && f.r502_met && payDay() > (f.r511_pay || 0) ? n : 0; };
  async function givePay() { const n = payDue(); if (!n) return; F().r511_pay = payDay(); const g = PAY * n; S.hero.gold += g;
    if (window.itemGet) await itemGet([{ icon: window.LINGSHI_ICON ? LINGSHI_ICON(g) : 'gold', name: '灵石', count: '×' + g, desc: '' }], '镇妖俸禄 · 已镇' + CN[n - 1] + '层'); }
  { const M0 = window.SQ_MARK; window.SQ_MARK = function (n) { try { if (n && n.r502 && (pend().length || payDue())) return ['!', '#ffd76a']; } catch (e) {} return typeof M0 === 'function' ? M0.apply(this, arguments) : null; }; }
  window.R511_DUE = () => pend().length;
  const hookElder = () => { const M = typeof TMAPS !== 'undefined' && TMAPS.tj_front; const e = M && (M.npcs || []).find(x => x.r502); if (!e) return false; if (e.__r511) return true; e.__r511 = 1;
    const o = e.talk; e.talk = async function () { try { if (F().r502_met) { await giveRewards(); await givePay(); } } catch (err) { console.warn('R511 reward', err); } return o.apply(this, arguments); };
    return true; };
  if (!hookElder()) { const iv = setInterval(() => { if (hookElder()) clearInterval(iv); }, 500); setTimeout(() => clearInterval(iv), 20000); }

  // ---------- 测试面板 ----------
  try { const add = () => { const p = document.getElementById('dbgPanel'); if (!p || p.querySelector('[data-r511]')) return;
      const h = document.createElement('h4'); h.textContent = '11-30 新加 · 闯塔录碑 / 守剑长老逐层赏'; h.setAttribute('data-r511', '1');
      const row = document.createElement('div'); row.className = 'row';
      const b1 = document.createElement('button'); b1.textContent = '看闯塔录'; b1.onclick = () => { p.hidden = true; readLog(); };
      const b2 = document.createElement('button'); b2.textContent = '清空闯塔录和长老赏记号'; b2.onclick = () => { delete F().r511; delete F().r511_rw; delete F().r511_seen; toast('已清', 1500); };
      row.appendChild(b1); row.appendChild(b2); p.appendChild(h); p.appendChild(row); };
    const watch = p => { add(); new MutationObserver(() => { if (!p.querySelector('[data-r511]')) add(); }).observe(p, { childList: true }); };
    if (document.getElementById('dbgPanel')) watch(document.getElementById('dbgPanel')); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}

  window.R511 = { LOG, readLog, giveRewards, pend, RW, noteTry, noteWin, payDue, payDay, PAY, get RUN() { return RUN; }, get CLK() { return CLK; } };
})();
