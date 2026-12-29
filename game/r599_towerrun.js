// ================= R599 · 万妖塔整条线通跑（12-04 夜，后台助手）顺手修的小毛病（只进测试版）=================
// ① 塔里刷出越级怪：一层写着「妖物 12–13 级」，却碰得到 15～18 级的。引擎「越级」档的等级是 本层上限 + 3～5，
//    叶孤星等级高的时候这一档被算成蓝火，r443 / r469 只压「红火」，压不到它。这里在塔里（def.mobs.tower）把
//    超过「本层上限 + 2」（精英档的上限）的一律压回本层的等级范围，颜色照新等级重算。
// ② 长提示别让星旋开口说：r134 把 20 字以上的提示改成「星旋说一句」，于是「接取支线：……」「支线 · 灯下的花魇 1 / 4」
//    这类系统提示都成了星旋的台词（每打死一只花魇她就开口报一次数）。作者定过「系统性的话用旁白，不用角色嘴说」——
//    这类提示改成旁白框（说话人空着），还是原来那个位置、点一下就关。
(function () {
  // ---------- ① 塔里不刷越级怪 ----------
  if (typeof spawnTileMob === 'function') spawnTileMob = (orig => function (T, def) {
    const n0 = world.mobs ? world.mobs.length : 0; const r = orig.apply(this, arguments);
    try { const M = def && def.mobs; if (M && M.tower && Array.isArray(M.lvR) && world.mobs && world.mobs.length > n0) { const a = world.mobs[world.mobs.length - 1], f = a && a.fire;
        if (f && f.tier !== 'gold') { const [lo, hi] = M.lvR; if (f.lv > hi + 2) { f.lv = lo + Math.floor(Math.random() * (hi - lo + 1)); const d = f.lv - ((S.hero && S.hero.lv) || 1); f.tier = d <= -4 ? 'green' : 'blue'; } } } } catch (e) {}
    return r; })(spawnTileMob);

  // ---------- ② 系统提示走旁白 ----------
  const SYS = /^(接取支线[：:]|支线 · |支线完成|【[^】]+】.*(\d+ ?\/ ?\d+))/;
  //   r134 是把 S.toast 的字原样交给 say('星旋', …)——这里记下最近弹过的提示，星旋要说的话正好是其中一条，就改成旁白（读取存档、已存档这类也算）。
  const RECENT = new Map();
  if (typeof toast === 'function') toast = (orig => function (t) { try { const s0 = String(t || ''); RECENT.set(s0, performance.now()); RECENT.set(s0.replace(/^自由行动：/, ''), performance.now()); if (RECENT.size > 40) RECENT.delete(RECENT.keys().next().value); } catch (e) {} return orig.apply(this, arguments); })(toast);
  if (typeof say === 'function') say = (orig => function (who, text) {
    try { const s0 = String(text || ''); if (who === '星旋' && (SYS.test(s0) || (RECENT.has(s0) && performance.now() - RECENT.get(s0) < 60000))) return orig.call(this, '', text); } catch (e) {}
    return orig.apply(this, arguments); })(say);

  // ---------- ③ 陈伯：「两位少侠 / 二位」→「几位少侠 / 几位」（队里常是三个人；主会话 12-04 定）----------
  //   陈伯的话被 r496 / r526 / r534 好几层换过，摆姿势（r525 CUE）也认原句——所以不在 say 时改，只在对话框画字之前改显示的字。
  // R780 两人同行时沿用原句和录音。其他队伍保留 R599 称谓，画字与配音用同一个判断。
  window.R599ChenText = text => typeof partyList === 'function' && partyList().length === 2
    ? text : text.replace(/两位少侠/g, '几位少侠').replace(/二位/g, '几位');
  if (typeof drawDialog === 'function') drawDialog = (orig => function () {
    try { const d = dialog; if (d && d.who === '陈伯' && /两位|二位/.test(d.text)) d.text = window.R599ChenText(d.text); } catch (e) {}
    return orig.apply(this, arguments); })(drawDialog);

  // ---------- ⑤ 「第 N 层 · 已镇：回塔下荒原 / 留在这层再看看」只在第 N 层里问 ----------
  //   r472 等「打完首领、能走动了」才问；一层打完绛蘅紧接着是通关传送阵（r555），人一路被锁着直接上了二层，
  //   结果一落到二层外关就弹「第一层 · 已镇 · 回塔下荒原」——点了就被送回荒原。人已经不在那一层了就不问。
  //   R712（12-11）：新图叫 wytN_段（二层后两段 / 蛟窟 / 三～六层），原来只认 wyt_fN → 在新图里打完首领，这句被当成「人不在这一层」直接替玩家选了「留下」，从来不弹。
  const HERE = n => new RegExp('^wyt_f' + n + '([abc])?$|^wyt' + n + '_').test((world && world.mapName) || '');
  if (typeof choose === 'function') choose = (orig => function (title, opts) {
    try { const m = /^第([一二三四五六七八九])层 · 已镇$/.exec(String(title || '')); if (m) { const n = '一二三四五六七八九'.indexOf(m[1]) + 1; const KEEP = Math.max(1, (opts || []).length - 1); if (!HERE(n)) return Promise.resolve(KEEP);
        // 打完首领到放故事之间有一小段空当，r472 会抢在故事前面问（二层实测：故事放了一句就被「回塔下荒原」打断）——等故事放完、画面静下来 2.5 秒再问
        const self = this, args = arguments; return (async () => { let idle = 0, t0 = performance.now(); while (performance.now() - t0 < 120000) { const busy = STORY_ON > 0 || dialog || (typeof battle !== 'undefined' && battle) || (typeof sysPanel !== 'undefined' && sysPanel) || (window.ITEMGET_ACTIVE && ITEMGET_ACTIVE());
            idle = busy ? 0 : idle + 200; if (idle >= 2500) break; await new Promise(r => setTimeout(r, 200)); }
          if (!HERE(n)) return KEEP; return orig.apply(self, args); })(); } } catch (e) {}
    return orig.apply(this, arguments); })(choose);
  let STORY_ON = 0; try { const T = window.TOWER_STORY; if (T && typeof T.play === 'function') { const p0 = T.play; T.play = async function () { STORY_ON++; try { return await p0.apply(this, arguments); } finally { STORY_ON--; } }; } } catch (e) {}

  // ---------- ⑥ 一层打完：还睡着的人醒了、出塔了（首领故事结尾「花海深处还睡着的人，一个个睁开了眼」）----------
  //   原来打完以后内苑 13 个入梦百姓照旧吊在梦丝上、点了还是「双目紧闭」；外苑陈伯也还在念「天干物燥」。
  //   现在：打完绛蘅，内苑的入梦百姓不画、不能点，脚下那一小块挡路放开；陈伯的支线交过了就不在外苑（支线没交的照旧在，等你交）。
  //   打完头一回进内苑，旁白 + 星旋各一句交代他们去哪了（台词新加，列在 maze_report 的改词清单里）。
  const C1 = () => { try { return !!(window.TOWER_STORY && TOWER_STORY.cleared(1)) || !!(S.flags && S.flags.tw_clear_1); } catch (e) { return false; } };
  const chenDone = () => { try { const q = S.flags.sq && S.flags.sq.r496_chen; return !!(q && q.s === 3); } catch (e) { return false; } };
  if (typeof drawBaked === 'function') drawBaked = (orig => function (o) {
    try { if (o && C1()) { if (o.id === 'r443_obj' && o.r443 && o.r443.z === 'c' && o.r443.o && o.r443.o.kind === 'puppet') return;
        if (o.id === 'r525_obj' && o.r525 && o.r525.k === 'chen' && chenDone()) return; } } catch (e) {}
    return orig.apply(this, arguments); })(drawBaked);
  if (typeof tileSetMap === 'function') tileSetMap = (orig => function (m) { const r = orig.apply(this, arguments);
    try { if (C1() && m === 'wyt_f1c') { const M = window.R473I && R473I.meta && R473I.meta(), T = world.map.T, CSZ = 40, TSZ = 240;
        const PT = new Set(((M && M.objs) || []).filter(o => o.kind === 'puppet').map(o => o.type)); world.actors = world.actors.filter(a => !(a.npc && a.npc.r554 && PT.has(a.npc.name)));   // 只撤入梦百姓的点击点（无字碑、断栏缺口那些照旧）
        if (M) for (const o of M.objs || []) { if (o.kind !== 'puppet' || !o.blocks) continue; const gc = Math.floor(o.bx / TSZ), gr = Math.floor(o.by / TSZ); if (!M.grid[gr] || M.grid[gr][gc] === '#') continue;
          const [x0, y0, x1, y1] = o.blocks; for (let rr = Math.floor(y0 / CSZ); rr <= Math.floor((y1 - 1) / CSZ); rr++) for (let cc = Math.floor(x0 / CSZ); cc <= Math.floor((x1 - 1) / CSZ); cc++) { if (Math.floor(cc * CSZ / TSZ) === gc && Math.floor(rr * CSZ / TSZ) === gr && T.block[rr]) T.block[rr][cc] = 0; } }
        const F = S.flags = S.flags || {}; if (!F.r599_f1woke) { const t0 = performance.now(); const iv = setInterval(() => { try { if (world.mapName !== 'wyt_f1c' || performance.now() - t0 > 60000) { clearInterval(iv); return; }
              if (world.locked || dialog || choice || (typeof sysPanel !== 'undefined' && sysPanel) || (typeof battle !== 'undefined' && battle) || (window.MAP_LOADING && MAP_LOADING())) return;
              clearInterval(iv); F.r599_f1woke = 1; world.locked = true;
              (async () => { try { await narrate('（花下吊着的人都不见了。断掉的梦丝落了一地，风一吹，像下了一层红雪。）'); await say('星旋', '梦一散，他们就醒了，自己顺着来路出塔去了。'); } finally { world.locked = false; } })(); } catch (e) { clearInterval(iv); } }, 300); } }
      if (C1() && m === 'wyt_f1a' && chenDone()) world.actors = world.actors.filter(a => !(a.npc && a.npc.r496 === 'a')); } catch (e) { console.warn('R599 f1 after', e); }
    return r; })(tileSetMap);

  // ---------- ⑦ 塔里的普通战（TOWER.fightMobs）打完一律回地图画面 ----------
  //   二层烽火台救陆不归（r427 lu()）打完三具冰甲残兵没把画面切回地图（别处的调用自己补了 S.scene = drawMap，这里漏了），
  //   结果救完人整屏一直是黑的（只剩小地图和头像）。在 fightMobs 本身补上，谁调都不会再黑屏。
  try { if (window.TOWER && typeof TOWER.fightMobs === 'function' && !TOWER.fightMobs._r599) { const fm = TOWER.fightMobs; TOWER.fightMobs = async function () { const w = await fm.apply(this, arguments); try { if (typeof battle === 'undefined' || !battle) S.scene = drawMap; } catch (e) {} return w; }; TOWER.fightMobs._r599 = 1; } } catch (e) {}

  // ---------- ④ 心魔打完不叫「首领」：r162 给所有 boss 战掉卷四 / 卷五时提示「首领身上掉出一卷」，温行舟梦里的心魔也走这条 ----------
  let lastFoes = '';
  if (typeof startBattle === 'function') startBattle = (orig => function (cfg) { try { lastFoes = (cfg && cfg.enemies || []).map(e => e && e.name || '').join('|'); } catch (e) {} return orig.apply(this, arguments); })(startBattle);
  if (typeof toast === 'function') toast = (orig => function (t) {
    try { if (typeof t === 'string' && /^首领身上掉出一卷：/.test(t) && /心魔/.test(lastFoes)) arguments[0] = t.replace(/^首领身上掉出一卷：/, '心魔散去，地上留下一卷：'); } catch (e) {}
    return orig.apply(this, arguments); })(toast);
})();
