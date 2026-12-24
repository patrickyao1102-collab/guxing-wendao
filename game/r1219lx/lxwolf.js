// ================= 12-19 狼王主线引导 · 主线分支「落星坡火狼」=================
// 作者 12-19：落星坡后面的头目「衔星 · 赤焰狼王」（r388_wolf.js）太难找，要一个主线钩子把玩家引过去。
// 放在哪：三日自由期（S.flags.ch1_free，测灵碑之前）。这时叶孤星练气九重（Lv9），手里已有寒星剑，狼王 Lv7、火性，水克火——打得过又不白给；
//         主线本来就是「宗门内到处转一转」，多一条去后山的分支最顺，不挡主线（不改 S.quest，不算进「任意完成 2 个支线」）。
// ① 自由期里第一次走进青竹小院（小厮阿福来报）或后山崖顶（守夜弟子来报）→ 接下主线分支「落星坡火狼」（问道录里是红「主」）。
// ② 问道录任务页 / 右上任务栏：目标「去后山落星坡陨星坑，击退赤焰狼王」，地点后山落星坡；点一下自动寻路，到了落星坡直接走到狼王跟前；小地图上狼王处画圈。
// ③ 打赢狼王（S.flags.yw_xingwolf）→ 分支完成、发报酬。接的时候狼王已经被打过了 → 当场完成。
// ④ 输了照旧（狼王不追，回来再打），主线不受影响。
(function () {
  if (typeof TMAPS === 'undefined' || !window.SQ_DEFS || !window.R388 || !TMAPS.tj_luoxing) return;
  const ID = 'lx_wolf', F = () => S.flags || (S.flags = {});
  const st = () => ((F().sq = F().sq || {})[ID] = F().sq[ID] || { s: 0, n: 0 });
  const beat = () => !!F().yw_xingwolf;
  const freeNow = () => typeof battle !== 'undefined' && !battle && world && world.map && world.player && S.scene === drawMap && !world.locked && !dialog && !choice && !S.menu && !(typeof sysPanel !== 'undefined' && sysPanel) && S.fade === 0 && (!window.LOADING_SHOWN || LOADING_SHOWN() === 0);
  // R910（12-19 23:43）：落星坡在悬赏开放（取得流云仙衣）之前不开放 → 这条分支改成开放以后才来报（开放后第一次回青竹小院 / 到后山崖顶），不再在三日自由期触发
  // 12-23 作者（反馈 0107 第 5 条）：延后到林雪入队以后才来报（条件见 fb1223/wolf.js）
  const late = () => !window.WOLF1223 || WOLF1223.open();
  const phase = () => !!(window.LX_OPEN && LX_OPEN()) && late();
  const wolfPos = () => { try { return R388.y.pos.slice(); } catch (e) { return [1400, 760]; } };
  const REWARD = { exp: 200, gold: 150, points: 30, items: [['p_big', 2]] };

  const Q = { id: ID, name: '落星坡火狼', main: true, giver: ['qingzhu_court', '小厮阿福'], where: '天剑宗 · 后山落星坡 · 陨星坑', cond: () => false,
    desc: '后山守夜的师兄在落星坡被一头浑身是火的狼燎伤了。流星砸下的那个坑里，它守着星核碎片，见人就扑。',
    type: 'kill', kill: { maps: ['tj_luoxing'], mobs: ['__lx_wolf__'] }, n: 1, reward: REWARD };
  Object.defineProperty(Q, 'goal', { enumerable: true, get() { return '去后山落星坡陨星坑，击退赤焰狼王'; } });
  SQ_DEFS.push(Q);
  window.LX_WOLF_ACTIVE = () => st().s === 1 && late();
  // 接了这条分支，狼王就一定在坑里（原来要「手里拿着真剑」才露面——自由期把寒星剑收进行囊的玩家，被带到坑边却看不见狼）
  try { const y = R388.y, c0 = y.cond; y.cond = () => st().s === 1 || (!c0 || c0()); } catch (e) {}

  // ---------- 寻路：没到落星坡 → 一路走过去；到了 → 直接走到狼王跟前（走近会问「打不打」）----------
  function goal() {
    if (st().s !== 1) return { side: true, msg: '这件事已经办完了' };
    if (world.mapName !== 'tj_luoxing') return { side: true, map: 'tj_luoxing', msg: null };
    if (beat()) return { side: true, map: 'tj_luoxing', msg: '狼王已经倒了' };
    return { side: false, map: 'tj_luoxing', pt: wolfPos(), msg: '陨星坑里的赤焰狼王' };
  }
  const install = () => { const R = window.R140Q; if (!R || !R.GO) return false; Object.defineProperty(R.GO, ID, { configurable: true, enumerable: true, get() { return goal(); } }); return true; };
  if (!install()) { const iv = setInterval(() => { if (install()) clearInterval(iv); }, 500); setTimeout(() => clearInterval(iv), 60000); }
  // 问道录「地点」+ 小地图画圈（借 R284 的登记表：area = [图, x, y, 半径, 说明]）
  try { if (window.R284S && R284S.T) R284S.T[ID] = () => { const [x, y] = wolfPos(); return { area: ['tj_luoxing', x, y, 150, '陨星坑里的赤焰狼王'] }; }; } catch (e) {}

  // ---------- 接下分支 ----------
  let busy = false;
  async function start(who) {
    if (busy) return; busy = true; world.locked = true; world.path = null; world.walkTarget = null; if (world.player) world.player.moving = false;
    try {
      const f = F(); f.lx_wolf_told = 1;
      // 12-23：延后到林雪入队以后，台词换成 Gemini 稿（fb1223/lines.js 的 wolf.news）；在小院里时，守夜弟子从外头跑进来报
      const N = !beat() && window.L1223 && L1223.wolf && L1223.wolf.news, here = w => /叶孤星|守夜弟子/.test(w) || !/云霆|林雪/.test(w) || (S.party || []).some(k => (w === '云霆' ? /yunting/ : /linxue/).test(k));
      if (N && N.length) {
        let run = null; const p = world.player, T = world.map.T, old = (world.actors || []).find(a => a.npc && a.npc.name === '守夜弟子' && !a.hidden), near = old && Math.hypot(old.x - p.x, old.y - p.y) < 420;
        if (!near) { const d = [[1, 0], [-1, 0], [.7, .7], [-.7, .7], [0, 1]].find(([a, b]) => [80, 140, 200, 260].every(r => canStand(T, p.x + a * r, p.y + b * r))) || [1, 0];
          run = addActor('none', p.x + d[0] * 300, p.y + d[1] * 300, '守夜弟子', '#cfd8ff'); run.npc = { key: 'none', cx: 'disciple_m', name: '守夜弟子', h: 118, wander: false, mark: () => false, talk: async () => {} }; run.h = 118; run.talking = true; await moveActor(run, p.x + d[0] * 92, p.y + d[1] * 92, 260); run.face = d[0] > 0 ? 'left' : 'right'; run.dir = d[0] > 0 ? -1 : 1; p.face = Math.abs(d[0]) > .5 ? (d[0] > 0 ? 'right' : 'left') : 'down'; }
        for (const [w, t] of N) if (here(w)) await say(w, t);
        if (run) { tween(420, t => { run.alpha = 1 - t; }).then(() => { world.actors = world.actors.filter(a => a !== run); }); }
        st().s = 1; try { playSnd('ui_confirm'); } catch (e) {} toast('主线分支：落星坡火狼', 2600); return;
      }
      if (who === 'afu') {
        await say('小厮阿福', '少爷！后山守夜的师兄刚被扶下来，半边袖子都燎焦了。');   // 台词待 Gemini 定稿
        await say('小厮阿福', '他说落星坡那个坑里蹲着一头狼，浑身是火，见人就扑。');   // 台词待 Gemini 定稿
      } else {
        await say('守夜弟子', '少宗主留步——东边落星坡去不得。昨夜我在坡口撞见一头火狼，袖子都给燎了。');   // 台词待 Gemini 定稿
        await say('守夜弟子', '它守着坑底那块星核，谁靠近就扑谁。');   // 台词待 Gemini 定稿
      }
      if (beat()) {
        await say('叶孤星', '那头狼？已经收拾了。坑里如今只剩一块凉了半截的星核。');   // 台词待 Gemini 定稿
        st().s = 1; await finish(true); return;
      }
      await say('叶孤星', '落星坡……那颗流星砸下来的地方。');   // 台词待 Gemini 定稿
      await say('星旋', '星核碎片喂大的畜生。由着它长下去，后山往后就没人敢上了。');   // 台词待 Gemini 定稿
      await say('叶孤星', '我去会会它。');   // 台词待 Gemini 定稿
      st().s = 1; try { playSnd('ui_confirm'); } catch (e) {}
      toast('主线分支：落星坡火狼', 2600);
    } finally { world.locked = false; busy = false; }
  }
  async function finish(already) {
    const s = st(); if (s.s === 3) return; s.s = 3; s.n = 1;
    const h = S.hero, lv0 = h.lv;
    h.gold += REWARD.gold; h.points = (h.points || 0) + REWARD.points;
    for (const [id, n] of REWARD.items) addItem(id, n);
    const items = REWARD.items.map(([id, n]) => ((ITEM_DB[id] && ITEM_DB[id].name) || id) + ' ×' + n).join('　');
    // 乌木「F 通告框」：行里不带「!获得」，不会落到浅色的获得物品框
    const out = [already ? '落星坡的火狼早已伏诛' : '落星坡的火狼伏诛', '修为 +' + REWARD.exp + '　灵石 +' + REWARD.gold + '　星辰点 +' + REWARD.points, items];
    const ups = gainExp(REWARD.exp);
    try { playSnd('jingle_win'); } catch (e) {}
    await showPanel('主线分支完成 · 落星坡火狼', out);
    if (ups && typeof levelUpShow === 'function') await levelUpShow(lv0);
    const W = window.L1223 && L1223.wolf && L1223.wolf.won;
    if (!already && W && W.length) { for (const [w, t] of W) if (w === '叶孤星' || (S.party || []).some(k => (w === '云霆' ? /yunting/ : /linxue/).test(k))) await say(w, t); }
    else if (!already) await say('叶孤星', '回头跟守夜的师兄说一声，后山又能走人了。');   // 台词待 Gemini 定稿
  }

  // ---------- 触发：自由期进青竹小院 / 后山崖顶；打赢狼王收尾 ----------
  let acc = 0;   // 12-25：第八章里云霆还在云海大亭养伤，等他伤好归队（zm 到 6）再来报；这几句有云霆、林雪的词，也免得和「安顿洛尘」那场抢对话框、把主线卡住。第九章进院就开演的那几步（c9 0、4～6）也让开
  updateMap = (orig => function (dt) { orig.apply(this, arguments); acc += dt || 0; if (acc < .5 || busy) return; acc = 0;
    try {
      const s = st();
      if (s.s === 1 && beat() && freeNow()) { busy = true; world.locked = true; (async () => { try { await finish(false); } catch (e) { console.warn('lxwolf', e); } finally { world.locked = false; busy = false; } })(); return; }
      if (s.s === 0 && phase() && freeNow() && !((F().fz || 0) >= 10 && ((F().zm || 0) < 6 || [0, 4, 5, 6].includes(F().c9 || 0)))) { const m = world.mapName; if (m === 'qingzhu_court') start('afu'); else if (m === 'tj_houshan') start('watch'); }
    } catch (e) { console.warn('lxwolf', e); } })(updateMap);
  window.LX_WOLF = { st, start, finish, goal, Q };
})();
