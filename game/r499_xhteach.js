// ================= R499 · 星痕剑「完美武器」教学（只进测试版）=================
// 作者 11-29 07:01～07:03 定的：万妖塔一层镇住、回到塔下荒原，由一位铸剑的长辈手把手带一回「打造 → 合成 → 撤回重来 → 合满」。
//   1. 先打造：长辈给一炉的料，玩家自己在「打造」页开炉。头一回打造结果固定成中等（紫装、中档词条），之后照常随机（flags.r499_cfix）。
//   2. 再合成：给三把「星痕剑胚」（同部位的副装备，五属一窍 / 五属二窍）+ 两枚溯洄玉，主装备是星痕剑。玩家自己看着合，不多讲；
//      头一回合完那句「不满意的话，可以撤回重来」用 r467 原有的那句（flags.r498_utip），这里不另说。
//   3. 结果按脚本走：头一回三属二窍 → 撤回 → 第二回四属二窍 → 第三回五属三窍、词条全满（满 = 这一档 VAL2 的「极品」那一格）。
//      只要主装备是星痕剑、副装备里有剑胚，不管撤没撤回都按「第几回」走；哪一回合完行囊里一把剑胚都不剩了，那一回直接合满（料不会不够）。
//   4. 合满以后：长辈把三个窍镶好（五行灵珠 + 两颗赤砂石五级，见 GEMS），剑「认主」叶孤星——不能给别人穿、不能卖、不能当副装备合掉、
//      窍里的珠子取不下来、不能再拿它当主装备合 / 剥离、合满那一炉不能撤回 / 回炉。拦的地方都给一句话。
//   5. 满的只是这一品阶的上限；以后升阶是后话，这回不做（台词里一句带过）。
// 改了 r467_gearfuse.js 两处小挂钩（fuse / redo 里摇完结果后问一声 window.R499_FUSE，注释写着 r499）；其余都在这个文件里包一层。
// 测试面板：「星痕剑教学：从头走一遍」「重置教学」。
(function () {
  const GF = window.GEARFUSE, CR = window.CRAFT, R = window.R394;
  if (!GF || !CR || !R || !R.K || typeof ITEM_DB === 'undefined' || typeof S === 'undefined' || !TMAPS) return;
  const K = R.K, KIT = window.R386_KIT || {}, inR = KIT.inR || ((t, r) => t.x >= r.x && t.x <= r.x + r.w && t.y >= r.y && t.y <= r.y + r.h);

  // ---------- 作者以后可能换人换地点：都在这里 ----------
  const WHO = '铸剑师';                                 // 谁来教（台词里的名字、剑炉里说话的人）
  const NPC = { key: 'c_a2', cx: 'spirit_swordsmith' }; // 他的人物图（就是云海后庭那位铸剑师的造型，r143 / r394）
  const MAP = 'wyt_base';                               // 在哪儿教：万妖塔 · 塔下荒原
  const AT = [1470, 1590];                              // 站在哪儿（荒原原图坐标；法坛在 1316,1566，人落在法坛中间）
  const READY = () => !!F().tw_clear_1 && (F().tw_wl_lit || 0) >= 1;   // 什么时候开始：一层首领绛蘅镇住（r421 tw_clear_1），回荒原那一层亮完
  const SWORD = 'w_xinghen';                            // 主装备：叶孤星的星痕剑（下品；中品 w_xinghen2 以后再说）
  const TEACH = 'w_r499_pei';                           // 副装备的原型「星痕剑胚」
  const FORGE_MATS = ['m_duanren', 'm_yugu', 'm_yaomu', 'm_fang', 'm_shougu'];   // 一炉的料：金水木火土，按相生顺序摆一圈正好
  const WANT = ['atkP', 'crit', 'cd', 'pj', 'atkF'];   // 星痕剑满配的五条（偏攻，不要治疗、吸血；和 r489 满配兵器一样）
  const GEMS = ['wx', 'atk5', 'atk5'];                  // 三个窍镶什么：五行灵珠 + 两颗赤砂石（五级）。星痕剑一手一换五行，固定攻击不会吃不到
  const UNDO_N = 2, TEACH_N = 3;

  const F = () => (S.flags = S.flags || {}), H = () => S.hero;
  const ST = () => (F().r499 = F().r499 || { st: 0 });  // st：0 没开始 / 1 打造那一步 / 2 合成那一步 / 3 教完了；fn 合了几回；full 合满了
  const bound = id => !!id && F().r499_bound === id;
  const locked = id => !!id && (bound(id) || (ST().full && ST().sword === id));   // 合满那一刻起就算锁住（镶珠、认主在剑炉关了以后）
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const lines = async L => { for (const [w, t] of L) await say(w, t); };
  const here = () => !!(world && world.mapName === MAP);
  const isTeach = id => typeof id === 'string' && (id === TEACH || id.startsWith(TEACH + '~'));
  const teachLeft = () => Object.keys((H() && H().bag) || {}).filter(id => isTeach(id) && H().bag[id] > 0).reduce((a, id) => a + H().bag[id], 0);
  const hasSword = () => { const h = H(); return !!h && ((h.equip || {}).weapon === SWORD || (h.bag || {})[SWORD] > 0 || !!GF.wearerOf(SWORD)); };
  const ig = (items, title) => window.itemGet ? itemGet(items, title) : Promise.resolve();
  const itm = (id, n, desc) => ({ icon: 'item:' + id, name: ITEM_DB[id].name, count: '×' + n, desc: desc || ITEM_DB[id].desc || '' });

  // ---------- 星痕剑胚 ----------
  ITEM_DB[TEACH] = ITEM_DB[TEACH] || { name: '星痕剑胚', slot: 'weapon', atk: 6, price: 0, sell: 0, lvReq: 6, r499: 1,
    desc: '铸剑师照着星痕剑的剑脉，用同一路星铁打的剑胚。剑身上五道灵纹，开着灵窍，本来就是拿来合进星痕剑的。' };
  // 图标：借星痕剑的图，褪成灰铁色（底下的品级框、灵窍照 r467 画）
  const XIM = new Image(); let ximOk = false; XIM.onload = () => { ximOk = true; }; XIM.src = 'r490i/w_xinghen.webp?v=2';
  if (typeof itemIcon === 'function') itemIcon = (orig => function (id, x, y, r) { const res = orig.apply(this, arguments);
    try { if (isTeach(id) && ximOk && r > 6) { ctx.save(); ctx.beginPath(); ctx.arc(x, y, r * .9, 0, 7); ctx.clip(); const g = ctx.createRadialGradient(x, y - r * .2, r * .1, x, y, r); g.addColorStop(0, 'rgba(58,56,60,.96)'); g.addColorStop(1, 'rgba(16,15,18,.98)'); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2);
        try { ctx.filter = 'grayscale(.75) brightness(.9)'; } catch (e) {} const s = r * 2.05; ctx.imageSmoothingEnabled = true; ctx.drawImage(XIM, x - s / 2, y - s / 2, s, s); ctx.restore();
        const k = GF.socksOf(id); if (k && r >= 16) { const dr = Math.max(3.6, r * .17); ctx.save(); for (let i = 0; i < k; i++) { const sx = x + (i - (k - 1) / 2) * dr * 2.3, sy = y + r * .98; ctx.beginPath(); ctx.arc(sx, sy, dr, 0, 7); ctx.fillStyle = 'rgba(8,12,16,.92)'; ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = 'rgba(214,196,140,.8)'; ctx.stroke(); } ctx.restore(); } } } catch (e) { try { ctx.restore(); } catch (e2) {} }
    return res; })(itemIcon);
  function makeTeach(k) { const t = 1; const lines = WANT.map((key, i) => { const a = GF.valOf(key, t); return [key, a[0] + ((i + k) % 2)]; }); return GF.newInst(TEACH, lines, k, null); }

  // ---------- 人：塔下荒原多站一位铸剑师（教学开始后才在） ----------
  const npcDef = (() => { const [c, r] = R472P(AT[0], AT[1]); return Object.assign({ c, r, name: WHO, wander: false, face: 'left', r499: 1, cond: () => ST().st >= 1, talk: () => run() }, NPC); })();
  function R472P(x, y) { try { if (window.R472 && R472.P) return R472.P(x, y); } catch (e) {} return [x / 64 - .5, (y + 1240) / 64 - .8]; }
  try { const M = TMAPS[MAP]; if (M) { M.npcs = M.npcs || []; if (!M.npcs.some(n => n.r499)) M.npcs.push(npcDef); } } catch (e) {}
  const actor = () => (world.actors || []).find(a => a.npc === npcDef);
  async function spawn() { if (!here() || actor()) return actor(); const a = addActor(npcDef.key, (npcDef.c + .5) * 64, (npcDef.r + .8) * 64, WHO, '#c9a86a'); a.npc = npcDef; a.h = 108; a.face = 'left'; a.dir = -1;
    a.alpha = 0; for (let i = 1; i <= 12; i++) { a.alpha = i / 12; await sleep(40); } a.alpha = 1; return a; }

  // ---------- 一、头一回打造：结果固定成中等 ----------
  //   打造页（r467 tapSynth）开炉调的是 CRAFT.craft：在外面包一层，教学那一步、头一回，把出来的东西改成三属二窍（或两属三窍）的紫装、数值落在中段、不出极品
  const craft0 = CR.craft;
  CR.craft = function (slots) { const r = craft0.apply(this, arguments);
    try { const st = ST(); if (r && !r.err && st.st === 1 && !F().r499_cfix && ITEM_DB[r.id] && ITEM_DB[r.id].slot) { F().r499_cfix = 1; st.forged = 2;   /* 2 = 刚出炉：打造页那句话换成长辈的，换完记 1 */
        const h = H(), G6 = window.GEAR6; let base = r.base || (ITEM_DB[r.id].base || r.id);
        // 摇到了四字顶尖件（「这一路料里最好的一件」）：换成同一炉候选里的一件普通货——中等就是中等
        try { if (G6.rankOf(base) >= 3) { const c = ((r.a && r.a.cands) || []).map(x => x[0]).filter(id => ITEM_DB[id] && G6.rankOf(id) != null && G6.rankOf(id) < 3).sort((x, y) => Math.abs(G6.rankOf(x) - 1.5) - Math.abs(G6.rankOf(y) - 1.5));
            if (c.length) { const was = r.id; if (h.fg && h.fg[was]) { delete h.fg[was]; } h.bag[was] = (h.bag[was] || 0) - 1; if (h.bag[was] <= 0) delete h.bag[was]; base = c[0]; r.id = base; h.bag[base] = (h.bag[base] || 0) + 1; r.base = base; r.rank = G6.rankOf(base); } } } catch (e) {}
        const t = GF.tierOfId(base), keys = GF.routeOf(base).keys, n = Math.min(3, keys.length), ls = GF.rollLines(base, n, [], t, 0, [.35, .7]), k = Math.min(3, Math.max(2, 5 - ls.length));
        let id = r.id;
        if (GF.isInst ? GF.isInst(id) : (h.fg && h.fg[id])) { const rec = h.fg[id]; rec.s = ls.map(l => l[0] + ':' + l[1]); rec.k = k; CR.reg(id, true); }
        else { h.bag[id] = (h.bag[id] || 0) - 1; if (h.bag[id] <= 0) delete h.bag[id]; id = GF.newInst(base, ls, k, null); h.bag[id] = (h.bag[id] || 0) + 1; }
        r.id = id; r.lines = ls; r.k = k; r.grade = GF.gradeOf(id); } } catch (e) { console.warn('R499 craft', e); }
    return r; };
  { const i0 = K.TABS.indexOf('打造'), o = K.TAP[i0]; if (i0 >= 0) K.TAP[i0] = function () { const res = o.apply(this, arguments);
      try { if (ST().forged === 2) { ST().forged = 1; const id = R.UI.res && R.UI.res.id, n = id ? GF.linesOf(id).length : 0, k = id ? GF.socksOf(id) : 0; K.speak('成了。' + n + '条灵纹、' + k + '个窍——紫的，不好不坏。'); } } catch (e) {}
      return res; }; }

  // ---------- 二、合成按脚本走（r467 fuse / redo 摇完问这里）----------
  const mid = a => a[0] + Math.floor((a[1] - a[0]) / 2);
  function scripted(step, tier) { const V = k => GF.valOf(k, tier);
    if (step === 1) return { s: ['atkP', 'crit', 'cd'].map(k => k + ':' + mid(V(k))), k: 2 };
    if (step === 2) return { s: [['atkP', V('atkP')[1]], ['crit', V('crit')[1]], ['cd', V('cd')[2]], ['pj', mid(V('pj'))]].map(x => x[0] + ':' + x[1]), k: 2 };
    return { s: WANT.map(k => k + ':' + V(k)[2]), k: 3 }; }
  window.R499_FUSE = function (o) { const st = ST(); if (!o || o.id !== SWORD || st.st !== 2 || st.full) return null;
    if (!(o.subs || []).some(isTeach)) return null;
    st.fn = (st.fn || 0) + 1; let step = Math.min(3, st.fn); if (teachLeft() <= 0) step = 3;   // 剑胚用光了：这一回就合满，不让人卡住
    const tier = Math.max(o.tier || 1, GF.tierOfId(o.id) || 1), sc = scripted(step, tier), b = o.before || { s: [], k: 0 }, ms = (b.s || []).slice();
    const key = l => String(l).split(':')[0];
    const left = sc.s.slice(), lost = ms.filter(l => { const i = left.findIndex(x => key(x) === key(l)); if (i < 0) return true; left.splice(i, 1); return false; });
    const old = ms.slice(), gained = sc.s.filter(x => { const i = old.findIndex(l => key(l) === key(x)); if (i < 0) return true; old.splice(i, 1); return false; });
    if (step === 3) { st.full = 1; st.sword = o.id; }
    st.last = step; return { fail: false, s: sc.s, k: sc.k, ly: b.ly || null, lost, gained, lostK: Math.max(0, (b.k || 0) - sc.k), newLy: false }; };

  // ---------- 三、认主以后的几处拦截 ----------
  const TIP_GIVE = '星痕剑已认了叶孤星为主，旁人握不住它。';
  // 给别人穿：r101 的 ALLY_EQ_OK / equipAlly（行囊、装备详情框、r389 面板都走这两样）
  { const o = window.ALLY_EQ_OK; if (typeof o === 'function') window.ALLY_EQ_OK = id => locked(id) ? false : o(id); }
  { const o = window.equipAlly; if (typeof o === 'function') window.equipAlly = function (k, id) { if (locked(id) && k !== 'hero') { try { toast(TIP_GIVE, 2200); } catch (e) {} return false; } return o.apply(this, arguments); }; }
  // 卖：几处卖东西都只列 sell > 0 的（r402 另外还挡专属）。认主以后卖价读成 0
  // 说明：后面多一句「已认主」
  function wrapSword() { const it = ITEM_DB[SWORD]; if (!it || it._r499) return; it._r499 = 1;
    let sv = it.sell; Object.defineProperty(it, 'sell', { configurable: true, enumerable: true, get: () => locked(SWORD) ? 0 : sv, set(v) { sv = v; } });
    const BT = () => locked(SWORD) ? '　已认主叶孤星：不能给旁人、不能卖、不能合掉；窍里三颗珠子已和剑身长在一起，取不下来。' : '';
    for (const p of ['desc', 'lore467']) { const d = Object.getOwnPropertyDescriptor(it, p); if (!d) continue;
      Object.defineProperty(it, p, { configurable: true, enumerable: d.enumerable, get: () => String((d.get ? d.get.call(it) : d.value) || '') + BT(), set(v) { if (d.set) d.set.call(it, v); } }); } }
  wrapSword();
  // 剑炉：合成页（拿它当主装备再合 / 剥离 / 撤回、回炉合满那一炉），镶嵌页（取下、换掉窍里的珠子）
  const speak = s => { try { K.speak(s); K.snd && K.snd('ui_cancel'); } catch (e) {} };
  const iFuse = K.TABS.indexOf('合成'), iInlay = K.TABS.indexOf('镶嵌'), FUI = GF.FUSE_UI;
  if (iFuse >= 0 && FUI) { const o = K.TAP[iFuse]; K.TAP[iFuse] = function (tp) { try { const f = FUI.FU(), m = f.main && f.main.id;
        if (m && locked(m) && f.pick == null && !f.strip) {
          if (f.res && (inR(tp, FUI.B_UNDO) || inR(tp, FUI.B_REDO))) { speak('这一炉成了，用不着撤。'); return; }
          if (inR(tp, FUI.B_FUSE)) { speak('这把剑在这一品里已经到头了，再往里合，只会糟蹋它。'); K.UI.arm = null; return; }
          if (GF.B_STRIP && inR(tp, GF.B_STRIP)) { speak('五道灵纹一道都不能少，别动它。'); return; } } } catch (e) {}
      return o.apply(this, arguments); }; }
  if (iInlay >= 0) { const o = K.TAP[iInlay]; K.TAP[iInlay] = function (tp) { try { const sel = K.UI.gsel, GD = K.GD;
        if (sel && locked(sel)) { const OFF = { x: GD.x + 470, y: GD.y + 182, w: 210, h: 50 }, SET = { x: GD.x + GD.w - 244, y: GD.y + GD.h - 66, w: 224, h: 52 };   // 同 r467 镶嵌页的「取下」「镶上 / 换上」
          const g = GF.gemsOf(sel)[K.UI.sock || 0]; if ((g && inR(tp, OFF)) || inR(tp, SET)) { speak(bound(sel) ? '窍里的珠子已经和剑身长在一起了，取不下来。' : '这三个窍，等我亲手来镶。'); return; } } } catch (e) {}
      return o.apply(this, arguments); }; }

  // ---------- 四、教学流程 ----------
  let BUSY = false;
  const wearer = () => GF.wearerOf(SWORD);
  function topGold(need, items) { const h = H(); if ((h.gold || 0) >= need) return; const d = need - (h.gold || 0); h.gold = need; items.push({ icon: 'gold', name: '灵石', count: '×' + d, desc: '炭火钱。' }); }
  async function openForge(tab, sayFirst) { const p = R.open(0, WHO); if (tab === 1) R.UI.tab = 1;   // r467 把 open(1) 挪成了强化页：开打造页再切到合成页
    if (tab === 1) { try { const f = FUI.FU(); f.main = { id: SWORD, who: wearer() }; f.subs = [null, null, null]; } catch (e) {} }
    if (sayFirst) K.speak(sayFirst); await p; }

  async function intro() { const st = ST(); const a = await spawn(); const p = world.player;
    if (a && p) { p.face = a.x > p.x ? 'right' : 'left'; p.dir = a.x > p.x ? 1 : -1; }
    await lines([
      ['', '（法坛上的光还没散尽，又有一道人影从光里走了出来——是铸剑师。他袖口挽着，手上还带着炉灰。）'],
      [WHO, '一层镇住了。塔上那道光，我在潭边都看见了。'],
      [WHO, '剑拿来。'],
      ['', '（他把星痕剑横在掌心，指腹顺着剑脊慢慢走了一遍，眉头一点点皱起来。）'],
      [WHO, '好剑。可惜是个空壳——剑里的脉络只通了一半。往上几层的东西，你拿它砍不动。'],
      ['叶孤星', '前辈的意思是……'],
      [WHO, '剑是养出来的。我把炉子带下来了。'],
      [WHO, '星痕剑先不急着动。你自己打一把，摸摸炉火的脾气。']]);
    const items = FORGE_MATS.filter(id => ITEM_DB[id]).map(id => { addItem(id, 1); return itm(id, 1); });
    topGold((CR.FEE && CR.FEE[1]) || 120, items);
    st.st = 1; await ig(items, WHO + ' · 一炉的料'); }

  async function forgeStage(again) { const st = ST();
    if (again) await say(WHO, '炉火还没凉。料在你手上，开一炉看看。');
    const miss = FORGE_MATS.filter(id => ITEM_DB[id] && !((H().bag || {})[id] > 0));
    if (miss.length >= 3) { const items = miss.map(id => { addItem(id, 1); return itm(id, 1); }); topGold((CR.FEE && CR.FEE[1]) || 120, items); await say(WHO, '料不够了？拿着。'); await ig(items, WHO + ' · 补料'); }
    await openForge(0, '五样料围成一圈。相生的，挨着摆。');
    return !!st.forged; }

  async function fuseIntro() { const st = ST();
    await lines([
      [WHO, '紫的。不好不坏——炉子里打出来的，多半就是这个样子。'],
      [WHO, '记着：炉子打不出好剑。好剑，是一把一把合出来的。'],
      ['', '（他从背后的布囊里抽出三把剑胚，剑身上隐隐也是星痕剑那样的纹路。）'],
      [WHO, '照你那把剑的剑脉打的。合进去。']]);
    const items = []; const k = [1, 2, 1]; for (let i = 0; i < TEACH_N; i++) { const id = makeTeach(k[i % 3]); H().bag[id] = (H().bag[id] || 0) + 1; }
    items.push({ icon: 'item:' + TEACH, name: ITEM_DB[TEACH].name, count: '×' + TEACH_N, desc: '五道灵纹，开着一两个灵窍。同部位的副装备，合进星痕剑用。' });
    const U = GF.FUSE.UNDO; addItem(U, UNDO_N); items.push(itm(U, UNDO_N));
    const tier = Math.max(1, (window.GEAR6 && GEAR6.tierOf(SWORD)) || 1); topGold(GF.FUSE.FEE[Math.min(2, tier)] * 4, items);
    delete F().r498_utip;   // 头一回合完让 r467 那句「不满意的话，可以撤回重来」说出来（只说这一句，这里不另讲）
    { const r = GF.recOf(SWORD); st.orig = r ? { s: (r.s || []).slice(), k: r.k || 0, ly: r.ly || null } : null; }
    st.st = 2; await ig(items, WHO + ' · 星痕剑胚'); }

  async function fuseStage(again) { const st = ST();
    if (again && !st.full) { if (teachLeft() <= 0) { const items = []; for (let i = 0; i < TEACH_N; i++) { const id = makeTeach(1 + (i % 2)); H().bag[id] = (H().bag[id] || 0) + 1; }
        items.push({ icon: 'item:' + TEACH, name: ITEM_DB[TEACH].name, count: '×' + TEACH_N, desc: ITEM_DB[TEACH].desc }); await say(WHO, '剑胚没了？……拿着，再来。'); await ig(items, WHO + ' · 星痕剑胚'); }
      else await say(WHO, '还没合满。接着来。'); }
    if (!hasSword()) { await say(WHO, '星痕剑呢？带在身上再来找我。'); return false; }
    await openForge(1, '');
    return !!st.full; }

  async function finale() { const st = ST(), id = st.sword || SWORD, h = H();
    await lines([
      ['', '（铸剑师接过剑，对着天光看了很久，久到星旋都没出声。）'],
      [WHO, '五道灵纹，三个窍，一处不缺。'],
      [WHO, '这把剑在它这一品里，到头了。'],
      [WHO, '窍不能空着。'],
      ['', '（他从怀里摸出三颗珠子，一颗一颗按进剑身。珠子没入的地方，星纹亮了一下，又暗下去。）']]);
    try { const w = GF.wearerOf(id); if (w && w !== 'hero') { const e = (S.allyEq || {})[w]; if (e && e.weapon === id) { e.weapon = null; h.bag[id] = (h.bag[id] || 0) + 1; } } } catch (e) {}
    for (let i = 0; i < 3; i++) { try { GF.setTok(id, i, GEMS[i]); } catch (e) { console.warn('R499 gem', e); } }
    F().r499_bound = id; st.st = 3; st.gems = 1; try { GF.heroSync(); } catch (e) {}
    const gn = GEMS.map(t => { try { return GF.tokInfo(t, id).name; } catch (e) { return t; } });
    await ig([{ icon: 'item:' + id, id, name: '星痕剑 · 认主', desc: '五属三窍，词条全满。窍里镶着' + gn[0] + '、' + gn[1] + '、' + gn[2] + '，已和剑身相融。从此只认叶孤星：不能给旁人、不能卖、不能合掉。' }], '星痕剑 · 认主');
    await lines([
      [WHO, '镶死了，取不下来，也不必取。从今往后它只认你一个——旁人拿去，就是一块凉铁。'],
      [WHO, '我这辈子打过的剑，没有一把配得上这座塔。你手里这一把，配得上。'],
      [WHO, '再往上，剑得换一副骨头。那是后话，先把塔爬上去。'],
      ['叶孤星', '……多谢前辈。'],
      [WHO, '谢什么。剑出了炉，是要见血的。去吧。']]); }

  async function run() { if (BUSY) return true; BUSY = true; const lock0 = world.locked; world.locked = true;
    try { const st = ST();
      if (st.st === 0) { await intro(); if (!await forgeStage(false)) { await say(WHO, '不急。想好了再来找我，我就在法坛边上。'); return true; } await fuseIntro(); if (!await fuseStage(false)) { await say(WHO, '合到一半撂下了？我在这儿等着。'); return true; } await finale(); return true; }
      if (st.st === 1) { if (!st.forged && !await forgeStage(true)) return true; await fuseIntro(); if (!await fuseStage(false)) return true; await finale(); return true; }
      if (st.st === 2) { if (!st.full && !await fuseStage(true)) return true; await finale(); return true; }
      const i = await choose(WHO, ['开炉（打造 · 合成 · 强化 · 镶嵌）', '告辞']); if (i === 0) await R.open(0, WHO);
      return true;
    } catch (e) { console.warn('R499 run', e); return true; }
    finally { world.locked = false; BUSY = false; } }

  // 回到荒原、闲下来一秒：开始
  let idleT = 0;
  if (typeof updateMap === 'function') updateMap = (orig => function (dt) { const r = orig.apply(this, arguments);
    try { if (!here() || BUSY || ST().st !== 0 || !READY() || !hasSword()) { idleT = 0; return r; }
      const idle = S.started && S.scene === drawMap && !world.locked && !dialog && !choice && !sysPanel && !(typeof battle !== 'undefined' && battle) && !(window.IG_OPEN && IG_OPEN()) && !(typeof MAP_LOADING === 'function' && MAP_LOADING()) && !R.isOpen();
      if (!idle) { idleT = 0; return r; } idleT += dt; if (idleT < 1) return r; idleT = 0; run();
    } catch (e) {} return r; })(updateMap);

  // ---------- 测试面板 ----------
  function reset() { const h = H(), st = ST(), f = F();
    if (st.gems || f.r499_bound) { const G = (h.gems = h.gems || {}); delete G[f.r499_bound || SWORD]; }
    if (st.orig) { const r = GF.recOf(SWORD); if (r) { r.s = st.orig.s.slice(); r.k = st.orig.k; r.ly = st.orig.ly; } }
    for (const id of Object.keys(h.bag || {})) if (isTeach(id)) { delete h.bag[id]; if (h.fg) delete h.fg[id]; if (h.gems) delete h.gems[id]; }
    delete f.r499; delete f.r499_bound; delete f.r499_cfix; try { GF.heroSync(); } catch (e) {}
    const a = here() && actor(); if (a) { const i = world.actors.indexOf(a); if (i >= 0) world.actors.splice(i, 1); } }
  function ensureSword() { const h = H(); if (hasSword()) { if (h.equip.weapon !== SWORD && h.bag[SWORD] > 0) { const o0 = h.equip.weapon; if (o0 && ITEM_DB[o0]) { try { applyItemStats(o0, -1); } catch (e) {} h.bag[o0] = (h.bag[o0] || 0) + 1; } h.bag[SWORD]--; if (h.bag[SWORD] <= 0) delete h.bag[SWORD]; h.equip.weapon = SWORD; try { applyItemStats(SWORD, 1); } catch (e) {} } return; }   // 不走 equipItem（它会响一声）
    const o = (f => f.wx || (f.wx = { own: { jin: 1 }, cur: 'jin' }))(F()); o.pick = 1; o.own = o.own || { jin: 1 }; o.own.huo = 1; o.cur = o.cur || 'huo';   // 凭空给剑：跳过「点亮头一道星纹」那段
    const old = h.equip.weapon; if (old && ITEM_DB[old]) { try { applyItemStats(old, -1); } catch (e) {} h.bag[old] = (h.bag[old] || 0) + 1; } h.equip.weapon = SWORD; try { applyItemStats(SWORD, 1); } catch (e) {} F().r134_xh = 1; }
  async function testRun() { reset(); ensureSword(); const f = F(); f.tw_clear_1 = 1; f.tw_prize_1 = 1; f.tw_wl_seen = 1; f.tw_wl_lit = Math.max(1, f.tw_wl_lit || 0); f.tw_stele = 1;
    try { if (window.R472 && R472.SNAP) { R472.SNAP.set.add(1); } } catch (e) {}
    if (here()) { idleT = 0; return; } if (window.R472 && R472.goWasteland) await R472.goWasteland(); }
  try { const add = () => { const p = document.getElementById('dbgPanel'); if (!p || p.querySelector('[data-r499]')) return;
      const h = document.createElement('h4'); h.textContent = '11-29 新加 · 星痕剑「完美武器」教学（r499：塔下荒原，铸剑师带一回打造、合成、撤回、合满）'; h.setAttribute('data-r499', '1');
      const row = document.createElement('div'); row.className = 'row'; const hide = () => { try { p.hidden = true; } catch (e) {} };
      const b = document.createElement('button'); b.textContent = '星痕剑教学：从头走一遍'; b.title = '清掉教学记号，设好「一层已镇」，送到塔下荒原，闲下来一秒就开始'; b.onclick = () => { hide(); testRun(); }; row.appendChild(b);
      const b2 = document.createElement('button'); b2.textContent = '重置教学'; b2.title = '清掉教学记号和认主，星痕剑回到教学前的副属性、窍里的珠子撤掉，剑胚收回'; b2.onclick = () => { reset(); toast('星痕剑教学已重置', 1800); }; row.appendChild(b2);
      p.appendChild(h); p.appendChild(row); };
    const watch = p => { add(); new MutationObserver(() => { if (!p.querySelector('[data-r499]')) add(); }).observe(p, { childList: true }); };
    if (document.getElementById('dbgPanel')) watch(document.getElementById('dbgPanel')); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}

  window.R499 = { WHO, MAP, AT, SWORD, TEACH, GEMS, WANT, ST, run, reset, testRun, locked, bound, teachLeft, scripted, npcDef, actor };
})();
