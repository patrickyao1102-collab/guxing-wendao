// ================= R554 · 万妖塔一层内苑小修（作者 12-02 试玩反馈，只进测试版）=================
// ① 「路上牵着线的人还是不能对话」：内苑 13 个入梦百姓（R473 的 x_puppet_*，被梦丝吊着）都能点开，最多一句——星旋或旁白。
// ② 「仙府是可以直接穿过去的」：R521 仙府是画上去的（r522 的 ob 带 noBlock），这里把府墙连同后面那片竹林挡掉，只能站在院前石坪上。
//    梦散之后（同心剑穗做完，r522 的 s3）仙府散了，不挡。
// ③ 「仙府里的人支线我也对话不了，不知道如何开启」：支线要先在外苑断剑旁和散修裴昭说话接下。
//    没接时点沈知微，原来只有一句「别过去」，这里在后面补一句星旋的提示，告诉玩家去找谁。
(function () {
  if (typeof TMAPS === 'undefined' || typeof tileSetMap !== 'function') return;
  const P = (x, y) => [x / 64 - .5, y / 64 - .8];
  const inner = () => { try { return !!(window.R473I && R473I.on()); } catch (e) { return false; } };

  // ---------- ① 入梦百姓：一人一句 ----------
  const LINE = {
    '青衫书生': ['', '书生双目紧闭，嘴角含笑，悬在半空的手指还在一笔一画地写着什么。'],
    '茶衣妇人': ['星旋', '她在梦里煮茶等人……梦丝缠得太深，现在硬扯断，她就再也醒不过来了。'],
    '布衣老翁': ['', '老翁被梦丝吊着，脚尖堪堪点地，胸口起伏极慢，像一盏快要燃尽的灯。'],
    '双髻孩童': ['星旋', '这么小的孩子也……梦丝都是从花树那边牵过来的，源头不除，谁也救不下来。'],
    '银发老妇': ['', '梦丝的另一头没入花海深处，丝上一点暗红的光，一明一暗地往花树那边流去。'],
    '挑夫': ['', '挑夫肩上还压着扁担，两头的货早被花根缠成了两团花苞。'],
    '蓝衣少女': ['星旋', '别碰梦丝！它在抽她的精气，顺着丝也会抽你的。'],
    '药铺学徒': ['', '学徒腰间的药囊散了一地，干透的药草上竟开出了细小的彼岸花。'] };
  function puppets(def) {
    def.npcs = (def.npcs || []).filter(n => !n.r554);
    if (!inner()) return;
    let M; try { M = R473I.meta(); } catch (e) { return; }
    for (const o of M.objs || []) { if (o.kind !== 'puppet') continue; const L = LINE[o.type]; if (!L) continue;
      const [c, r] = P(o.bx, o.by + 6);
      def.npcs.push({ key: 'none', c, r, name: o.type, hidden: true, h: Math.max(160, (o.h || 200) * .9), wander: false, r554: 1,
        talk: async () => { await say(L[0], L[1]); return true; } }); } }

  // ---------- ② 仙府挡路 ----------
  const ABODE = [1840, 1800, 2760, 2366];   // 世界像素：府墙两端、墙脚（底图 r521_abode 画在 1690,1776 起 1188×693，墙脚在图内 y≈590）
  const dreamOver = () => { try { return !!(window.R522 && R522.R && R522.R().s3); } catch (e) { return false; } };
  function blockAbode() {
    if (!inner() || dreamOver()) return;
    try { const T = world.map.T, CS = 40; const [x0, y0, x1, y1] = ABODE;
      for (let r = Math.floor(y0 / CS); r <= Math.floor(y1 / CS); r++) for (let c = Math.floor(x0 / CS); c <= Math.floor(x1 / CS); c++) if (T.block[r]) T.block[r][c] = 1; } catch (e) {} }

  tileSetMap = (orig => function (m) {
    if (m === 'wyt_f1c' && TMAPS.wyt_f1c) { try { puppets(TMAPS.wyt_f1c); } catch (e) {} }
    const res = orig.apply(this, arguments);
    if (m === 'wyt_f1c') blockAbode();
    return res; })(tileSetMap);

  // ---------- ③ 没接支线时的提示 ----------
  const hint = () => { try { const T = window.R522 && R522.TX; if (!T || !T.s2solo || T.s2solo._r554) return;
      T.s2solo.push(['星旋', '外苑那柄断剑旁边守着个散修，嘴里一直念着「知微」——多半就是在等她。回去问问他吧。']); T.s2solo._r554 = 1; } catch (e) {} };
  hint(); window.addEventListener('load', hint);
})();
