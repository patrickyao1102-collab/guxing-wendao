// ================= R499 · 星痕剑「完美武器」教学（只进测试版）=================
// 作者 11-29 07:01～07:03 定的，11-29 又改：一层绛蘅镇住以后，回云海后庭淬剑潭边找铸剑师（r394 原来那位，身边就是剑炉；头上亮蓝色「!」），
//   点他先走这段教学（教完恢复他原来的「开炉 / 告辞」；r502 起万妖塔改从演武广场守剑长老那里进，铸剑师这里不再有「进万妖塔」）。台词整段在第四节 L 表里，交代前因后果。
//   1. 先打造：铸剑师给一炉的料，玩家自己在「打造」页开炉。头一回打造结果固定成中等（紫装、中档词条），之后照常随机（flags.r499_cfix）。
//   2. 再合成：铸剑师给三把普通的剑（游戏里现成的兵器，青锋剑 / 寒铁剑 / 精钢剑这类，用 newInst 带 3～5 条副属性、1～2 孔）+ 两枚溯洄玉，主装备是星痕剑。
//      玩家自己看着合，不多讲；头一回合完那句「若是不合心意，用溯洄玉撤回重来便是」用 r467 原有的那句（flags.r498_utip），这里不另说。
//   3. 结果按脚本走：头一回三属二孔 → 撤回 → 第二回四属二孔 → 第三回五属三孔、词条全满（满 = 这一档 VAL2 的「极品」那一格）。
//      识别：主装备是星痕剑、教学在合成那一步（作者 11-29：不靠专门的料）。不管撤没撤回都按「第几回」走；给的那三把都用光了，那一回直接合满。
//      没用完的剑就是普通的剑，不锁。（第一版的「星痕剑胚」已删掉；老存档里有的，换成一把普通的剑，副属性、孔照留。）
//   4. 合满以后：铸剑师把三个孔镶好（五行灵珠 + 两颗赤砂石五级，见 GEMS）；星痕剑说明里加一行「仅叶孤星可佩戴」，给别人穿时拦住。
//      另外几处（不能卖、不能再拿它当主装备合 / 剥离、合满那一炉不能撤回 / 回炉、孔里的珠子取不下）照拦，只在点到时提一句，台词里不强调。
//   5. 满的只是这一品阶的上限；以后升阶是后话，这回不做（台词里一句带过）。
// 改了 r467_gearfuse.js 两处小挂钩（fuse / redo 里摇完结果后问一声 window.R499_FUSE，注释写着 r499）；其余都在这个文件里包一层。
// 测试面板：「星痕剑教学：从头走一遍」「重置教学」。
(function () {
  const GF = window.GEARFUSE, CR = window.CRAFT, R = window.R394;
  if (!GF || !CR || !R || !R.K || typeof ITEM_DB === 'undefined' || typeof S === 'undefined' || !TMAPS) return;
  const K = R.K, KIT = window.R386_KIT || {}, inR = KIT.inR || ((t, r) => t.x >= r.x && t.x <= r.x + r.w && t.y >= r.y && t.y <= r.y + r.h);

  // ---------- 作者以后可能换人换地点：都在这里 ----------
  const WHO = '铸剑师';                                 // 谁来教（台词里的名字、剑炉里说话的人）
  const MAP = 'qingzhu_upper_pavilion';                // 在哪儿教：云海后庭淬剑潭边。人就是 r394 那位铸剑师（npc.forge），身边就是剑炉，不另加人
  const STAND = [-200, 700];                            // 测试按钮把人送到哪儿：铸剑师（r394 NPC_AT = -200,548）正前方（r502：塔里出来不再落这儿，回演武广场悬剑台前）
  const READY = () => !!F().tw_clear_1;                 // 什么时候开始：一层首领绛蘅镇住（r421 tw_clear_1）以后，点他先走教学
  const SWORD = 'w_xinghen';                            // 主装备：叶孤星的星痕剑（下品；中品 w_xinghen2 以后再说）
  const OLD_PEI = 'w_r499_pei';                         // 第一版的「星痕剑胚」（已删，老存档换成普通的剑）
  const GIVE = [['w_qingfeng', 4, 1], ['w_hantie', 3, 2], ['w_jinggang', 5, 1]];   // 给的三把：[原型, 几条副属性, 几孔]；原型没有就换下一样普通兵器
  const FORGE_MATS = ['m_duanren', 'm_yugu', 'm_yaomu', 'm_fang', 'm_shougu'];   // 一炉的料：金水木火土，按相生顺序摆一圈正好
  const WANT = ['atkP', 'crit', 'cd', 'pj', 'atkF'];   // 星痕剑满配的五条（偏攻，不要治疗、吸血；和 r489 满配兵器一样）
  const GEMS = ['wx', 'atk5', 'atk5'];                  // 三个孔镶什么：五行灵珠 + 两颗赤砂石（五级）。星痕剑一手一换五行，固定攻击不会吃不到
  const UNDO_N = 2;

  const F = () => (S.flags = S.flags || {}), H = () => S.hero;
  const ST = () => (F().r499 = F().r499 || { st: 0 });  // st：0 没开始 / 1 打造那一步 / 2 合成那一步 / 3 教完了；fn 合了几回；full 合满了
  const bound = id => !!id && F().r499_bound === id;
  const locked = id => !!id && (bound(id) || (ST().full && ST().sword === id));   // 合满那一刻起就算锁住（镶珠、认主在剑炉关了以后）
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const lines = async L => { for (const [w, t] of L) await say(w, t); };
  const teachLeft = () => (ST().given || []).filter(id => ((H() && H().bag) || {})[id] > 0).length;   // 给的那几把还剩几把在行囊里
  const hasSword = () => { const h = H(); return !!h && ((h.equip || {}).weapon === SWORD || (h.bag || {})[SWORD] > 0 || !!GF.wearerOf(SWORD)); };
  const ig = (items, title) => window.itemGet ? itemGet(items, title) : Promise.resolve();
  const itm = (id, n, desc) => ({ icon: 'item:' + id, name: ITEM_DB[id].name, count: '×' + n, desc: desc || ITEM_DB[id].desc || '' });

  // ---------- 给的那几把普通的剑 ----------
  function makeSwords() { const out = [], pool = WANT.concat(['crit', 'cd']);
    const bases = GIVE.map(g => g[0]).filter(id => ITEM_DB[id] && ITEM_DB[id].slot === 'weapon'); const fb = ['w_qingfeng', 'w_hantie', 'w_jinggang', 'w_chixiao', 'w_hanxing'].filter(id => ITEM_DB[id] && ITEM_DB[id].slot === 'weapon');
    GIVE.forEach(([b0, n, k], i) => { const base = ITEM_DB[b0] ? b0 : fb[i % fb.length]; const t = GF.tierOfId(base) || 1, keys = [...new Set(pool.slice(i).concat(pool))].slice(0, n);
      const id = GF.newInst(base, keys.map(key => { const a = GF.valOf(key, t); return [key, a[0] + Math.floor((a[1] - a[0]) * (.3 + .2 * (i % 2)))]; }), k, null); H().bag[id] = (H().bag[id] || 0) + 1; out.push(id); });
    return out; }
  // 老存档：第一版给的「星痕剑胚」换成一把青锋剑（副属性、孔照留）
  setInterval(() => { try { const h = H(); if (!h || !h.fg) return; for (const id of Object.keys(h.fg)) { const e = h.fg[id]; if (!e || e.b !== OLD_PEI) continue; e.b = ITEM_DB.w_qingfeng ? 'w_qingfeng' : 'w_hantie'; try { CR.reg(id, true); } catch (er) {} } } catch (e) {} }, 1500);

  // ---------- 一、头一回打造：结果固定成中等 ----------
  //   打造页（r467 tapSynth）开炉调的是 CRAFT.craft：在外面包一层，教学那一步、头一回，把出来的东西改成三属二窍（或两属三窍）的紫装、数值落在中段、不出极品
  const craft0 = CR.craft;
  CR.craft = function (slots) { const r = craft0.apply(this, arguments);
    try { const st = ST(); if (r && !r.err && st.st === 1 && !F().r499_cfix && ITEM_DB[r.id] && ITEM_DB[r.id].slot) { F().r499_cfix = 1; st.forged = 2;   /* 2 = 刚出炉：打造页那句话换成铸剑师的，换完记 1 */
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
      try { if (ST().forged === 2) { ST().forged = 1; const id = R.UI.res && R.UI.res.id, n = id ? GF.linesOf(id).length : 0, k = id ? GF.socksOf(id) : 0; K.speak(L.forgedSay); } } catch (e) {}
      return res; }; }

  // ---------- 二、合成按脚本走（r467 fuse / redo 摇完问这里）----------
  const mid = a => a[0] + Math.floor((a[1] - a[0]) / 2);
  function scripted(step, tier) { const V = k => GF.valOf(k, tier);
    if (step === 1) return { s: ['atkP', 'crit', 'cd'].map(k => k + ':' + mid(V(k))), k: 2 };
    if (step === 2) return { s: [['atkP', V('atkP')[1]], ['crit', V('crit')[1]], ['cd', V('cd')[2]], ['pj', mid(V('pj'))]].map(x => x[0] + ':' + x[1]), k: 2 };
    return { s: WANT.map(k => k + ':' + V(k)[2]), k: 3 }; }
  window.R499_FUSE = function (o) { const st = ST(); if (!o || o.id !== SWORD || st.st !== 2 || st.full) return null;
    st.fn = (st.fn || 0) + 1; let step = Math.min(3, st.fn); if ((st.given || []).length && teachLeft() <= 0) step = 3;   // 给的那几把用光了：这一回就合满，不让人卡住
    const tier = Math.max(o.tier || 1, GF.tierOfId(o.id) || 1), sc = scripted(step, tier), b = o.before || { s: [], k: 0 }, ms = (b.s || []).slice();
    const key = l => String(l).split(':')[0];
    const left = sc.s.slice(), lost = ms.filter(l => { const i = left.findIndex(x => key(x) === key(l)); if (i < 0) return true; left.splice(i, 1); return false; });
    const old = ms.slice(), gained = sc.s.filter(x => { const i = old.findIndex(l => key(l) === key(x)); if (i < 0) return true; old.splice(i, 1); return false; });
    if (step === 3) { st.full = 1; st.sword = o.id; }
    st.last = step; return { fail: false, s: sc.s, k: sc.k, ly: b.ly || null, lost, gained, lostK: Math.max(0, (b.k || 0) - sc.k), newLy: false }; };

  // ---------- 三、认主以后的几处拦截 ----------
  const TIP_GIVE = '星痕剑仅叶孤星可佩戴。';
  // 给别人穿：r101 的 ALLY_EQ_OK / equipAlly（行囊、装备详情框、r389 面板都走这两样）
  { const o = window.ALLY_EQ_OK; if (typeof o === 'function') window.ALLY_EQ_OK = id => locked(id) ? false : o(id); }
  { const o = window.equipAlly; if (typeof o === 'function') window.equipAlly = function (k, id) { if (locked(id) && k !== 'hero') { try { toast(TIP_GIVE, 2200); } catch (e) {} return false; } return o.apply(this, arguments); }; }
  // 卖：几处卖东西都只列 sell > 0 的（r402 另外还挡专属）。认主以后卖价读成 0
  // 说明：后面多一句「仅叶孤星可佩戴」
  function wrapSword() { const it = ITEM_DB[SWORD]; if (!it || it._r499) return; it._r499 = 1;
    let sv = it.sell; Object.defineProperty(it, 'sell', { configurable: true, enumerable: true, get: () => locked(SWORD) ? 0 : sv, set(v) { sv = v; } });
    const BT = () => locked(SWORD) ? '　仅叶孤星可佩戴。' : '';
    for (const p of ['desc', 'lore467']) { const d = Object.getOwnPropertyDescriptor(it, p); if (!d) continue;
      Object.defineProperty(it, p, { configurable: true, enumerable: d.enumerable, get: () => String((d.get ? d.get.call(it) : d.value) || '') + BT(), set(v) { if (d.set) d.set.call(it, v); } }); } }
  wrapSword();
  // 剑炉：合成页（拿它当主装备再合 / 剥离 / 撤回、回炉合满那一炉），镶嵌页（取下、换掉孔里的珠子）
  const speak = s => { try { K.speak(s); K.snd && K.snd('ui_cancel'); } catch (e) {} };
  const iFuse = K.TABS.indexOf('合成'), iInlay = K.TABS.indexOf('镶嵌'), FUI = GF.FUSE_UI;
  if (iFuse >= 0 && FUI) { const o = K.TAP[iFuse]; K.TAP[iFuse] = function (tp) { try { const f = FUI.FU(), m = f.main && f.main.id;
        if (m && locked(m) && f.pick == null && !f.strip) {
          if (f.res && (inR(tp, FUI.B_UNDO) || inR(tp, FUI.B_REDO))) { speak('这一炉成了，用不着撤。'); return; }
          if (inR(tp, FUI.B_FUSE)) { speak('这把剑在这一品里已经到头了，再往里合，只会糟蹋它。'); K.UI.arm = null; return; }
          if (GF.B_STRIP && inR(tp, GF.B_STRIP)) { speak('五条词条一条都不能少，别动它。'); return; } } } catch (e) {}
      return o.apply(this, arguments); }; }
  if (iInlay >= 0) { const o = K.TAP[iInlay]; K.TAP[iInlay] = function (tp) { try { const sel = K.UI.gsel, GD = K.GD;
        if (sel && locked(sel)) { const OFF = { x: GD.x + 470, y: GD.y + 182, w: 210, h: 50 }, SET = { x: GD.x + GD.w - 244, y: GD.y + GD.h - 66, w: 224, h: 52 };   // 同 r467 镶嵌页的「取下」「镶上 / 换上」
          const g = GF.gemsOf(sel)[K.UI.sock || 0]; if ((g && inR(tp, OFF)) || inR(tp, SET)) { speak(bound(sel) ? '这几颗珠子镶得正好，别动它。' : '这三个孔，等我亲手来镶。'); return; } } } catch (e) {}
      return o.apply(this, arguments); }; }

  // ---------- 四、台词（作者 11-29：前因后果要交代清楚、有来有往；整段在这一张表里，改词只改这里）----------
  const ME = '叶孤星';
  const L = {
    intro: [
      ['', '（淬剑潭边，炉火正旺。铸剑师蹲在潭沿上磨一把旧剑，听见脚步声，手上没停。）'],
      [WHO, '回来了。人都齐全？'],
      [ME, '齐全，前辈放心。一层那只花妖……已经镇住了。'],
      // r502（作者 11-29）：万妖塔改在演武广场悬剑底下，不在潭底——这两句跟着改，其余不动
      [WHO, '我知道。昨夜后半夜，演武广场那柄悬剑鸣了一声，剑身透出一阵红光，满宗上下都看见了。'],
      [WHO, '守剑长老一早差人来说，是塔里第一层镇住了。那柄剑悬在那儿这许多年，老夫还是头一回听说它透出光亮。'],
      [ME, '能亮，说明封印松动了？还是好事？'],
      [WHO, '是好事，说明塔里的邪祟少了一分。……可你眉宇间却不像打了胜仗的样子。'],
      [ME, '赢是赢了，只是赢得极不痛快。星痕剑斩在她身上，总像差了一口气，剑意使不到尽头。'],
      [WHO, '剑拿来我看看。'],
      ['', '（他接过星痕剑，并起两指在剑脊上一弹，侧耳听着，又顺着剑身一寸一寸摸下去。）'],
      [WHO, '听见没有？这一声走到剑身一半就闷住了。剑里的灵脉，只通了一半。'],
      [ME, '是我催动灵力的方法不对？'],
      [WHO, '不怪你。这剑底子极好，只是还没真正「养成」。'],
      [ME, '兵器……竟也要养？'],
      [WHO, '神兵皆有灵，自然要养。得把别的兵器里的灵纹一道道合进去，它的灵脉才会长全。往后几层镇着的妖魔，比那花妖难缠得多，它如今这副模样，撑不住。'],
      [ME, '还请前辈指点。'],
      [WHO, '先别急着动它。合剑之前，你得先摸清这炉火的脾气——去，亲手打一把出来。'],
      ['', '（他从炉边的料筐里挑出五样材料，塞到叶孤星手里。）']],
    introAfter: [
      [WHO, '五样材料围成一圈，按五行相生的顺序挨着摆。炉子就在边上，去吧。'],
      [ME, '是，晚辈这就试试。']],
    forgeSay: '记住，相生的挨着摆，别乱了次序。',
    forgedSay: '火候到了，出炉了。关了炉子，拿来我瞧瞧。',
    forgeLater: [[WHO, '不急，心静才能控火。想好了再来，炉火老夫给你留着。']],
    forgeAgain: [[ME, '前辈，方才那一炉晚辈还没开。'], [WHO, '材料都在你手上，炉火也没凉，随时都能开炉。']],
    forgeRefill: [[WHO, '材料不够用了？料筐里还有余下的，自己拿去便是。']],
    fuseIntro: [
      [WHO, '我看看。……成色尚可，是件紫装。'],
      [ME, '忙活了半天，竟只是寻常成色？'],
      [WHO, '不好不坏，单靠炉火直接打出来的，多半就是这个样子。真正的利器不是一炉打出来的，是一层一层拿灵纹「合」出来的。'],
      ['', '（他从剑架底下抽出三把剑，往叶孤星手边一放。剑身都旧了，有一把刃口还缺了一块。）'],
      [ME, '前辈，这几把旧剑是……'],
      [WHO, '我炉边攒下的。有的是同门拿来回炉的，有的是用坏了丢在这儿的。剑身虽不值钱，里头温养的灵纹倒还完好。'],
      [WHO, '把星痕剑放中间，这几把垫在下面，将它们的灵纹合进去。就算合偏了也无妨，我这儿还有两枚溯洄玉，可助你还原。']],
    fuseIntroAfter: [[ME, '……晚辈明白了，这就动手。']],
    fuseLater: [[WHO, '合到一半怎么撂下了？剑和材料都在你手上，想好了再来。']],
    fuseAgain: [[ME, '前辈，这几把剑还没合完。'], [WHO, '那就接着合。星痕剑放中间，旧剑放下面，莫放错了。']],
    fuseRefill: [[ME, '前辈，这几把剑都用尽了，灵脉却还没合满。'], [WHO, '剑架底下还攒着几把，拿去接着合吧。']],
    noSword: [[WHO, '星痕剑呢？你连剑都没佩在身上，拿什么合？']],
    finale: [
      [ME, '前辈，灵纹都已合满，请您过目。'],
      [WHO, '拿来。'],
      ['', '（他接过剑，又在剑脊上弹了一下。这一回，余音清越，一路走到剑尖，过了好一会儿才散。）'],
      [WHO, '灵脉全通了。五条灵纹，三个孔，一处不缺。'],
      [ME, '如此……星痕剑便算养成了？'],
      [WHO, '在它眼下这一品阶里，算是到头了。日后若想再往上走，就得替它重塑剑骨，那是后话了。'],
      [WHO, '剑上的孔可不能空着。'],
      ['', '（他从怀里摸出三颗珠子，一颗一颗按进剑上的孔里。珠子没入的地方，星纹亮了一下，又暗下去。）']],
    finaleAfter: [
      [WHO, '珠子入了剑身，从今往后，这把剑便只认你一人为主。'],
      [ME, '这三颗珠子……前辈珍藏了许久吧。'],
      [WHO, '老夫留着，本就是等一把配得上它的剑。去吧，塔里往上几层，可不比一层好对付。'],
      [ME, '多谢前辈成全。']] };

  // ---------- 五、教学流程 ----------
  let BUSY = false;
  const wearer = () => GF.wearerOf(SWORD);
  function topGold(need, items) { const h = H(); if ((h.gold || 0) >= need) return; const d = need - (h.gold || 0); h.gold = need; items.push({ icon: 'gold', name: '灵石', count: '×' + d, desc: '炭火钱。' }); }
  async function openForge(tab, sayFirst) { const p = R.open(0, WHO); if (tab === 1) R.UI.tab = 1;   // r467 把 open(1) 挪成了强化页：开打造页再切到合成页
    if (tab === 1) { try { const f = FUI.FU(); f.main = { id: SWORD, who: wearer() }; f.subs = [null, null, null]; } catch (e) {} }
    if (sayFirst) K.speak(sayFirst); await p; }
  const giveMats = async () => { const items = FORGE_MATS.filter(id => ITEM_DB[id]).map(id => { addItem(id, 1); return itm(id, 1); }); topGold((CR.FEE && CR.FEE[1]) || 120, items); await ig(items, WHO + ' · 一炉的料'); };

  async function intro() { await lines(L.intro); await giveMats(); ST().st = 1; await lines(L.introAfter); }
  async function forgeStage(again) { const st = ST();
    if (again) { await lines(L.forgeAgain); const miss = FORGE_MATS.filter(id => ITEM_DB[id] && !((H().bag || {})[id] > 0)); if (miss.length >= 3) { await lines(L.forgeRefill); await giveMats(); } }
    await openForge(0, L.forgeSay); return !!st.forged; }
  async function fuseIntro() { const st = ST();
    await lines(L.fuseIntro);
    const given = makeSwords(); st.given = given.slice(); st.fn = 0;
    const items = given.map(id => ({ icon: 'item:' + id, id, name: ITEM_DB[id].name, count: '×1', desc: '' }));
    const items2 = []; const U = GF.FUSE.UNDO; addItem(U, UNDO_N); items2.push(itm(U, UNDO_N));
    const tier = Math.max(1, (window.GEAR6 && GEAR6.tierOf(SWORD)) || 1); topGold(GF.FUSE.FEE[Math.min(2, tier)] * 4, items2);
    delete F().r498_utip;   // 头一回合完让 r467 那句「若是不合心意，用溯洄玉撤回重来便是」说出来（只说这一句，这里不另讲）
    { const r = GF.recOf(SWORD); st.orig = r ? { s: (r.s || []).slice(), k: r.k || 0, ly: r.ly || null } : null; }
    st.st = 2; await ig(items.concat(items2), WHO + ' · 炉边的剑'); await lines(L.fuseIntroAfter); }
  async function fuseStage(again) { const st = ST();
    if (!hasSword()) { await lines(L.noSword); return false; }
    if (again && !st.full) { if (teachLeft() <= 0) { await lines(L.fuseRefill); const given = makeSwords(); st.given = given.slice();
        await ig(given.map(id => ({ icon: 'item:' + id, id, name: ITEM_DB[id].name, count: '×1', desc: '' })), WHO + ' · 炉边的剑'); }
      else await lines(L.fuseAgain); }
    await openForge(1, ''); return !!st.full; }
  async function finale() { const st = ST(), id = st.sword || SWORD, h = H();
    await lines(L.finale);
    try { const w = GF.wearerOf(id); if (w && w !== 'hero') { const e = (S.allyEq || {})[w]; if (e && e.weapon === id) { e.weapon = null; h.bag[id] = (h.bag[id] || 0) + 1; } } } catch (e) {}
    for (let i = 0; i < 3; i++) { try { GF.setTok(id, i, GEMS[i]); } catch (e) { console.warn('R499 gem', e); } }
    F().r499_bound = id; st.st = 3; st.gems = 1; try { GF.heroSync(); } catch (e) {}
    { const T = window.GEAR_TIP, b0 = T && T.brief; if (T) T.brief = x => x === id ? '仅叶孤星可佩戴。' : b0(x);   // 获得框里装备那一行本来写简介：这一回只写这一句
      try { await ig([{ icon: 'item:' + id, id, name: ITEM_DB[id].name, desc: '仅叶孤星可佩戴。' }], '星痕剑 · 五属三孔'); } finally { if (T) T.brief = b0; } }
    await lines(L.finaleAfter); }

  async function run() { if (BUSY) return; BUSY = true; world.locked = true;
    try { const st = ST();
      if (st.st === 0) { await intro(); if (!await forgeStage(false)) { await lines(L.forgeLater); return; } await fuseIntro(); if (!await fuseStage(false)) { await lines(L.fuseLater); return; } await finale(); return; }
      if (st.st === 1) { if (!st.forged && !await forgeStage(true)) { await lines(L.forgeLater); return; } await fuseIntro(); if (!await fuseStage(false)) { await lines(L.fuseLater); return; } await finale(); return; }
      if (st.st === 2) { if (!st.full && !await fuseStage(true)) { await lines(L.fuseLater); return; } await finale(); return; }
    } catch (e) { console.warn('R499 run', e); }
    finally { world.locked = false; BUSY = false; } }

  // ---------- 六、触发：一层镇住以后，在云海后庭点铸剑师（r394 那位，身边就是剑炉）先走教学；教完恢复他原来的选项 ----------
  const pending = () => READY() && ST().st < 3 && hasSword();
  if (typeof doInteract === 'function') doInteract = (orig => async function (h) {
    try { if (h && h.type === 'npc' && h.a && h.a.npc && h.a.npc.forge && pending()) { const p = world.player, a = h.a; world.locked = true; if (p) { p.moving = false; world.path = null; p.face = faceOf(a.x - p.x, a.y - p.y); }
        try { await run(); } finally { world.locked = false; } return; } } catch (e) { console.warn('R499 talk', e); }
    return orig.apply(this, arguments); })(doInteract);
  // 头上的蓝色「!」：照 r317 支线的画法；小地图上照 SQ_MARK 那一套亮蓝点
  if (typeof tileAmbientHigh === 'function') tileAmbientHigh = (orig => function (TT, cam, now) { const r = orig.apply(this, arguments);
    try { if (pending() && world.mapName === MAP) for (const a of world.actors || []) { const n = a.npc; if (!n || !n.forge || a.hidden) continue;
        const b = Math.sin(now * 4) * 5, my = a.y - (a.h || 108) - 64 + b; ctx.save();
        const g = ctx.createRadialGradient(a.x, my, 2, a.x, my, 46); g.addColorStop(0, 'rgba(95,184,255,.45)'); g.addColorStop(1, 'rgba(95,184,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(a.x, my, 46, 0, 7); ctx.fill();
        ctx.font = `900 68px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; textOutline('!', a.x, my, '#5fb8ff', '#0a2a4a', 9); ctx.restore(); } } catch (e) { try { ctx.restore(); } catch (e2) {} }
    return r; })(tileAmbientHigh);
  { const M0 = window.SQ_MARK; window.SQ_MARK = function (n) { try { if (n && n.forge && pending()) return ['!', '#5fb8ff']; } catch (e) {} return typeof M0 === 'function' ? M0.apply(this, arguments) : null; }; }

  // ---------- 测试面板 ----------
  function reset() { const h = H(), st = ST(), f = F();
    if (st.gems || f.r499_bound) { const G = (h.gems = h.gems || {}); delete G[f.r499_bound || SWORD]; }
    if (st.orig) { const r = GF.recOf(SWORD); if (r) { r.s = st.orig.s.slice(); r.k = st.orig.k; r.ly = st.orig.ly; } }
    for (const id of st.given || []) if ((h.bag || {})[id] > 0) { delete h.bag[id]; if (h.fg) delete h.fg[id]; if (h.gems) delete h.gems[id]; }   // 只收回教学给的、还没用掉的那几把
    delete f.r499; delete f.r499_bound; delete f.r499_cfix; try { GF.heroSync(); } catch (e) {} }
  function ensureSword() { const h = H(); if (hasSword()) { if (h.equip.weapon !== SWORD && h.bag[SWORD] > 0) { const o0 = h.equip.weapon; if (o0 && ITEM_DB[o0]) { try { applyItemStats(o0, -1); } catch (e) {} h.bag[o0] = (h.bag[o0] || 0) + 1; } h.bag[SWORD]--; if (h.bag[SWORD] <= 0) delete h.bag[SWORD]; h.equip.weapon = SWORD; try { applyItemStats(SWORD, 1); } catch (e) {} } return; }   // 不走 equipItem（它会响一声）
    const o = (f => f.wx || (f.wx = { own: { jin: 1 }, cur: 'jin' }))(F()); o.pick = 1; o.own = o.own || { jin: 1 }; o.own.huo = 1; o.cur = o.cur || 'huo';   // 凭空给剑：跳过「点亮头一道星纹」那段
    const old = h.equip.weapon; if (old && ITEM_DB[old]) { try { applyItemStats(old, -1); } catch (e) {} h.bag[old] = (h.bag[old] || 0) + 1; } h.equip.weapon = SWORD; try { applyItemStats(SWORD, 1); } catch (e) {} F().r134_xh = 1; }
  // 从头走一遍：清记号、设好「一层已镇」、送到云海后庭铸剑师身边（他头上亮「!」，点他开始）
  async function testRun() { reset(); ensureSword(); const f = F(); f.tw_clear_1 = 1; f.tw_prize_1 = 1; f.tw_told = 1; f.forge_met = f.forge_pond = f.forge2_met = f.forge3_met = f.gf467_met = 1;
    await goMap(MAP, STAND[0] / 64 - .5, STAND[1] / 64 - .8, 'up'); }
  try { const add = () => { const p = document.getElementById('dbgPanel'); if (!p || p.querySelector('[data-r499]')) return;
      const h = document.createElement('h4'); h.textContent = '11-29 新加 · 星痕剑「完美武器」教学（r499：一层镇住后，云海后庭找铸剑师，带一回打造、合成、撤回、合满）'; h.setAttribute('data-r499', '1');
      const row = document.createElement('div'); row.className = 'row'; const hide = () => { try { p.hidden = true; } catch (e) {} };
      const b = document.createElement('button'); b.textContent = '星痕剑教学：从头走一遍'; b.title = '清掉教学记号，设好「一层已镇」，送到云海后庭铸剑师身边；点他开始'; b.onclick = () => { hide(); testRun(); }; row.appendChild(b);
      const b2 = document.createElement('button'); b2.textContent = '重置教学'; b2.title = '清掉教学记号和认主，星痕剑回到教学前的副属性、孔里的珠子撤掉，教学给的剑收回'; b2.onclick = () => { reset(); toast('星痕剑教学已重置', 1800); }; row.appendChild(b2);
      p.appendChild(h); p.appendChild(row); };
    const watch = p => { add(); new MutationObserver(() => { if (!p.querySelector('[data-r499]')) add(); }).observe(p, { childList: true }); };
    if (document.getElementById('dbgPanel')) watch(document.getElementById('dbgPanel')); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}

  window.R499 = { WHO, MAP, SWORD, GIVE, GEMS, WANT, L, ST, run, reset, testRun, pending, locked, bound, teachLeft, scripted };
})();
