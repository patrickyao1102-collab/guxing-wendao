// ================= R528 · 支线交付保底：任务做完了，跟接任务的人说话一定先交差 =================
// 11-30 全支线体检发现：王铁匠（狼牙）、万宝楼掌柜（蛛丝）、客栈掌柜（匪患）等人，后来又被别的模块
// 套上了自己的对话（铁匠铺菜单 / 赝品案 / 桂花酿案），支线的「交差」那一层被压在下面，
// 狼牙攒够了去找王铁匠，只弹「看看兵器」，任务永远交不掉。
// 这里在最外层再包一层：只要这个人身上有一条「已经做完、等着交」的普通支线，先交差，再说别的。
// 只管下面这些「打怪 / 收东西 / 传话」的普通支线；案件类支线有自己的流程，不碰。只进测试版。
(function () {
  if (typeof TMAPS === 'undefined' || !window.SQ_DEFS) return;
  const IDS = ['tj_book', 'tj_copy', 'tj_beast', 'kite', 'hide', 'fang', 'bandit', 'horn', 'gold', 'spider', 'elite', 'r375_qin', 'r375_yun', 'r375_yan'];
  const F = () => (S.flags = S.flags || {});
  const st = id => ((F().sq = F().sq || {})[id] = F().sq[id] || { s: 0, n: 0 });
  const prog = q => q.type === 'item' ? Math.min(q.n, itemCount(q.item)) : q.type === 'kill' ? Math.min(q.n, st(q.id).n) : (st(q.id).s >= 2 ? 1 : 0);
  const need = q => q.type === 'talk' ? 1 : q.n;
  const ready = q => (st(q.id).s === 1 && prog(q) >= need(q)) || st(q.id).s === 2;
  async function turnIn(q) {
    if (q.type === 'item') { const h = S.hero; h.bag[q.item] -= q.n; if (h.bag[q.item] <= 0) delete h.bag[q.item]; }
    for (const [w, t] of q.done || []) await say(w, t);
    st(q.id).s = 3;
    const r = q.reward || {}, h = S.hero, out = [], lv0 = h.lv;
    if (r.gold) { h.gold += r.gold; out.push('灵石 +' + r.gold); }
    if (r.points) { h.points = (h.points || 0) + r.points; out.push('星辰点 +' + r.points); }
    for (const [id, n] of r.items || []) { addItem(id, n); out.push('!获得：' + ITEM_DB[id].name + (n > 1 ? ' ×' + n : '')); }
    const ups = r.exp ? gainExp(r.exp) : 0; if (r.exp) out.unshift('经验 +' + r.exp);
    try { playSnd('jingle_win'); } catch (e) {}
    await showPanel('支线完成 · ' + q.name, out);
    if (ups && typeof levelUpShow === 'function') await levelUpShow(lv0);
    if (window.SQ_AFTER) { try { await SQ_AFTER(q); } catch (e) {} }
  }
  const wrapAll = () => {
    for (const id of IDS) { const q = SQ_DEFS.find(x => x.id === id); if (!q) continue;
      const n = ((TMAPS[q.giver[0]] || {}).npcs || []).find(n => n.name === q.giver[1] && !n.hidden); if (!n || (n.talk && n.talk._r528)) continue;
      const inner = n.talk;
      const W = async function (a) {
        if (!(typeof n.mark === 'function' && n.mark())) for (const id2 of IDS) { const q2 = SQ_DEFS.find(x => x.id === id2);
          if (q2 && q2.giver[1] === n.name && q2.giver[0] === q.giver[0] && ready(q2)) {
            await turnIn(q2); if (n.shop) { const sh = n.shop; n.shop = null; setTimeout(() => n.shop = sh, 0); } return true; } }
        if (typeof inner === 'function') return inner.apply(this, arguments);
        const L = Array.isArray(inner) ? inner : [inner || '……'], pick = n.random ? [L[Math.floor(Math.random() * L.length)]] : L; for (const l of pick) await say(n.name, l);
      };
      W._r528 = 1; n.talk = W; } };
  setTimeout(wrapAll, 0); setInterval(wrapAll, 1500);
})();

// ---- 顺手：作者的规矩「不要『后生』」——老人家喊叶孤星一律改「少侠」，旁人嘴里的「天剑宗后生」改「天剑宗弟子」 ----
(function () {
  const RX = s => String(s).replace(/后生可畏，后生可畏/g, '少年人好眼力，好眼力').replace(/天剑宗后生/g, '天剑宗弟子').replace(/年轻后生/g, '年轻人')
    .replace(/是你啊，?后生/g, '是你啊，少侠').replace(/后生/g, '少侠');
  const fixDesc = () => { try { for (const k in ITEM_DB) { const it = ITEM_DB[k]; if (it && typeof it.desc === 'string' && it.desc.indexOf('后生') >= 0) it.desc = RX(it.desc); } } catch (e) {} };
  setTimeout(fixDesc, 0); setTimeout(fixDesc, 3000);
  setInterval(() => { try { if (dialog && typeof dialog.text === 'string' && dialog.text.indexOf('后生') >= 0) dialog.text = RX(dialog.text);
    if (choice && Array.isArray(choice.options)) choice.options = choice.options.map(o => typeof o === 'string' && o.indexOf('后生') >= 0 ? RX(o) : o); } catch (e) {} }, 30);
})();
