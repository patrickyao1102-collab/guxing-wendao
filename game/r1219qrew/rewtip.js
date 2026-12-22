// ================= R1219 · 任务报酬点开看详情（12-19 作者：「任务获得的奖励 点一下可以看到这个物品的详情啊」）=================
// 问道录 · 任务页右侧「报酬」那排格子（灵石、修为、悬赏点、秘籍、物品），独立任务簿、悬赏榜的奖励行，点一下弹详情。
// 弹层就是 R477 GEAR_TIP（行囊 / 装备里点装备弹的那一个，R882 乌木 tip_9 底），不新做样式：
//   装备 → 照旧整套属性；非装备（丹药 / 秘籍 / 材料 / 灵珠 / 任务物品）→ 名字、类别、用途、说明；
//   秘籍写学会谁的哪一招、几级参悟、学没学会；灵石 / 修为 / 悬赏点 → 一句简单说明 + 现有多少。
// 点「关闭」或点框外空白收起，回到任务页。
(() => {
  'use strict';
  if (!window.GEAR_TIP || typeof ITEM_DB === 'undefined') return;
  const pic = src => { const im = new Image(); im.src = src; return im; };
  const STONE = pic('r155/spirit_stone.webp'), XS = pic('r366i/k_xs.webp');
  const drawPic = im => (x, y, r) => { if (im.complete && im.naturalWidth) ctx.drawImage(im, x - r, y - r, r * 2, r * 2); };
  const drawWord = (w, col) => (x, y, r) => { ctx.save(); ctx.font = Math.round(r * 1.25) + 'px ' + (typeof BRUSH !== 'undefined' ? BRUSH : FONT); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(w, x, y + 1); ctx.restore(); };
  const H = () => S.hero || {};
  const PSEUDO = {
    $gold: { name: '灵石', cat: '货币', col: '#ffd75a', icon: drawPic(STONE), desc: '修士之间通用的灵石。买丹药、兵器、秘籍，打造、强化装备都要用它。', have: () => '现有灵石　' + (H().gold || 0).toLocaleString() },
    $exp: { name: '修为', cat: '修为', col: '#e8c98a', icon: drawWord('修', '#e8c98a'), desc: '修炼积攒下的修为，攒满一层就能突破到下一重境界。', have: () => { try { return '当前境界　' + realmOf(H().lv || 1); } catch (e) { return ''; } } },
    $star: { name: '星辰点', cat: '玉佩', col: '#b9a6ff', icon: (x, y, r) => itemIcon('ui_star', x, y, r), desc: '玉佩里攒下的星辰之力。在玉佩「星辰宝库」里换功法、秘籍和炼器料。', have: () => '现有星辰点　' + (H().points || 0).toLocaleString() },
    $xs: { name: '悬赏点', cat: '功劳', col: '#9fd4c0', icon: drawPic(XS), desc: '办成悬赏、委托记下的功劳点数。', have: () => '现有悬赏点　' + (H().xs || 0).toLocaleString() },
  };
  const WN = { hero: '叶孤星', yunting: '云霆', linxue: '林雪', shenle: '神乐', luochen: '洛尘' };
  const GLV = '一二三四五六七八九';
  function kindOf(id, it) {
    if (it.sk4) return ['秘籍', it.cat || '', it.cat === '秘传' ? '#d2b2ff' : '#9fd0ff'];
    if (it.book || /^juan/.test(id)) return ['秘籍', it.cat || '卷册', '#ffd75a'];
    if (it.gem) return ['灵珠', it.glv ? GLV[it.glv - 1] + '品' : '', '#9fd0ff'];
    if (it.use || /^p_/.test(id)) return ['丹药', '', '#a8e08f'];
    if (it.quest || it.task || it.keyItem || /^k_/.test(id) || it.cat === '任务') return ['任务物品', '', '#e9d9a8'];
    return ['材料', '', '#e9d9a8'];
  }
  // 给 R477 用的非装备「模型」：字段和装备的一样（没有的区留空），多一个 extra（用途几行）和 iconFn
  window.GEAR_TIP_ITEM = function (id, o) {
    const P = PSEUDO[id], base = { id, lv: 0, cmp: null, cmpName: '', cmpWho: '', main: [], subs: [], note: '', socks: [], req: 0, reqOk: true, extra: [] };
    if (P) return Object.assign(base, { iconFn: P.icon, head: { name: P.name, col: P.col, slot: P.cat, tier: o.amount ? '本次 +' + o.amount : '' }, lore: P.desc, extra: [{ t: P.have(), col: '#e9d9a8' }] });
    const it = ITEM_DB[id]; if (!it) return null;
    const [cat, sub, col] = kindOf(id, it), ex = base.extra;
    if (it.sk4 && window.SK4 && SK4.X) { const { who, id: sid } = it.sk4, d = (SK4.X[who] || {})[sid];
      if (d) { ex.push({ t: '学会：' + (WN[who] || who) + ' ·「' + d.name + '」' + (d.kind === 'mi' ? '（秘传）' : d.kind === 'aux' ? '（辅助）' : ''), col: '#ffd75a', big: true });
        let need = d.lv; try { if (window.R854 && R854.level) need = R854.level(who, sid) || need; } catch (e) {}
        if (need) ex.push({ t: '到 ' + need + ' 级后在「技能」页参悟', col: '#a6aea6' });
        let ok = false; try { ok = SK4.learned(who, sid); } catch (e) {} if (ok) ex.push({ t: '已经学会', col: '#8fe08a' }); } }
    else if (it.eff) ex.push({ t: '用途：' + it.eff, col: '#ffd75a' });
    if (!it.sk4 && !it.eff) {
      if (cat === '丹药') ex.push({ t: '用途：在乾坤袋「丹药」页点「使用」服用', col: '#a8e08f' });
      else if (cat === '灵珠') ex.push({ t: '用途：镶进装备的孔里', col: '#9fd0ff' });
      else if (cat === '任务物品') ex.push({ t: '任务物品，办事要用，不能卖', col: '#a6aea6' });
      else if (it.sell) ex.push({ t: '用途：可以卖给商铺，每件 ' + it.sell + ' 灵石', col: '#a6aea6' });
    }
    let n = 0; try { n = itemCount(id); } catch (e) {} if (n) ex.push({ t: '乾坤袋里现有 ' + n, col: '#a6aea6' });
    const lore = String(it.desc || '').replaceAll('行囊', '乾坤袋');
    return Object.assign(base, { head: { name: it.name || id, col, slot: cat, tier: [sub, o.amount > 1 ? '×' + o.amount : ''].filter(Boolean).join(' · '), gw: '', wx: '', el: null, only: false }, lore });
  };
  let lastClose = 0;
  window.REWTIP = {
    // id：ITEM_DB 的 id，或 $gold / $exp / $xs；r：格子的位置（弹层贴在旁边）
    open(id, r, amount) { if (!id) return false; const o = { anchor: r || null, btns: [{ label: '关　闭' }], onClose: () => { lastClose = performance.now(); } };
      if (!(ITEM_DB[id] && ITEM_DB[id].slot)) { o.item = true; o.amount = amount || 0; } else o.cmp = 'auto';
      return GEAR_TIP.open(id, o); },
    busy: () => GEAR_TIP.isOpen() || performance.now() - lastClose < 450,   // 刚点框外关掉的那一下抬手，不再算成点任务簿
  };
})();
