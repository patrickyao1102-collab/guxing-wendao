// ================= R1219tw · 万妖塔遇敌恢复正常 + 一层首进「花海迎客」精英战 =================
// 作者 12-19：「进入万妖塔一直遇到小怪，都没走路就遇到小怪……打不过就打不过，打得过就打得过。」
// 作者 10:28 定：第一次刚进一层，遇到一次精英「梦傀首领 + 梦仆首领」（用游戏里现成的这两只、现成数值），
//   开战前他们以「欢迎客人」的口吻迎上来；打输了不算全灭，提示修为不够、先出塔整备，送回悬剑台，接原有下山剧情；
//   打赢了正常继续，云霆说一句。只触发这一次。之后正常遇敌：进图 / 战后有保护期，站着不动绝不遇敌。
// 原来（R855）：首进一层强制连开两场（单只花魇 → 花魇 + 两只血蝶围攻），打完不管输赢都送出塔——就是「没走路就遇到小怪」。
// 开关：网址加 ?tw1219off 回到原来的样子。
(() => {
  if (/[?&]tw1219off/.test(location.search)) return;
  if (!window.R855 || typeof tileMobs !== 'function' || typeof mobFight !== 'function') return;

  // ---------- 一、首进一层：花海迎客（替换 R855.trial 的连开两场）----------
  // 台词：游戏里没有梦傀首领 / 梦仆首领的现成迎客台词 → 下面是占位，待 Gemini 定稿；这段不配音。
  const WELCOME = [
    ['梦仆首领', '哟——塔里好些年没来过活人了。贵客远道而来，怎好让你们空着手走？'],
    ['梦傀首领', '入了花海，便是我们的客人。留下来吧……做一场醒不过来的好梦。'],
    ['云霆', '……来者不善。拔剑！']
  ];
  const WON = [['云霆', '……竟真撑下来了。往里走，别松劲。']];   // 占位，待 Gemini 定稿
  const LOST_TIP = '以现在的修为闯不过去，先出塔整备';
  const lines = async A => { for (const [w, t] of A) if (t && t.trim()) await say(w, t); };
  const speak = async k => { const L = (R855.lines || {})[k]; if (L) for (const [, w, t] of L) if (t && t.trim()) await say(w, t); };

  // 12-23 作者 06:02：「梦傀首领、梦仆首领太菜了，属性是不是没改」——确实没改：R855 把一层小怪重算过（攻 158～211），
  //   这两只还是照最早的梦傀（血 620、攻 42）乘出来的，攻只有 74 / 78。这一场单独定数，只管「花海迎客」这一次；
  //   绛蘅召的首领、内苑的精英梦傀首走别处，不受影响。
  //   big = 蓄力那一招（千丝坠 / 万丝牵魂）比平常一下重几倍：以前蓄半天和平砍一样重，防不防都无所谓，现在不防就要吃大亏。
  const TWIN = Object.assign({ meng_kui_shou: { hp: 2350, atk: 72, def: 18, spd: 11, big: 5.3 }, meng_pu_shou: { hp: 2250, atk: 76, def: 16, spd: 12, big: 5 } }, window.R1219TW_TUNE || {});
  if (typeof dmgCalc === 'function') dmgCalc = (o => function (a, t, m = 1, ...z) { try { if (a && a._tw1big && typeof battle !== 'undefined' && battle && battle._aoe) { m *= a._tw1big; z[0] = 0; } } catch (e) {} return o.call(this, a, t, m, ...z); })(dmgCalc);   // 大招不出会心，免得一下打死人
  const foes = () => ['meng_kui_shou', 'meng_pu_shou'].map(k => { const e = R474NY.make(k), t = TWIN[k]; e.hp = e.maxhp = t.hp; e.atk = t.atk; e.def = t.def; e.spd = t.spd; e._tw1big = t.big; e._nyN = k === 'meng_kui_shou' ? 0 : 1; return e; });   // _nyN：梦傀首一上来就蓄，梦仆首晚两手再蓄——两招错开落，防一次挡一次
  // 摆好防御等大招时，另一只的平常一下不把防御打掉（只在这一场）：不然两只一起上，防了也白防
  try { const H = window.R370_H, g0 = H && H.guard; if (g0) H.guard = function (P) { const b = typeof battle !== 'undefined' ? battle : null, held = !!(b && !b._aoe && P && P.buffs && P.buffs.def && (b.enemies || []).some(e => e.alive && e._tw1big && e._charge)); const r = g0.apply(this, arguments); if (held) P.buffs.def = 1; return r; }; } catch (e) {}
  const EXP = 1200, GOLD = 300;
  // 输了不丢东西：这一场吃掉的药、丹药次数都还回来
  const keep = () => ({ p: S.hero.potions, bag: { ...(S.hero.bag || {}) }, buf: S.flags.al957 && S.flags.al957.buf ? { ...S.flags.al957.buf } : null });
  const giveBack = q => { const h = S.hero; h.potions = Math.max(h.potions || 0, q.p || 0); h.bag = h.bag || {}; for (const k in q.bag) if ((h.bag[k] || 0) < q.bag[k]) h.bag[k] = q.bag[k]; if (q.buf && S.flags.al957) S.flags.al957.buf = { ...q.buf }; };
  const rest = () => { partyRest(); for (const k of S.party || []) try { allyState(k).rage = 0; } catch (e) {} };

  R855.trial = async function () {
    const f = S.flags; f.r536_f1intel = 1; f.tw1219_welcome = 1;
    await R855.intel();
    await sleep(500);
    world.locked = true; world.path = world.walkTarget = null; if (world.player) world.player.moving = false;
    await lines(WELCOME);
    let won = false;
    try { playSnd('sfx_claw', .6); } catch (e) {} S.flash = .4; S.flashColor = '#ff3a4a'; await sleep(160); await fadeOut(200);
    if (window.R474NY && R474NY.make) {
      for (const k of ['meng_kui_shou', 'meng_pu_shou']) try { R474NY.load(k); } catch (e) {}
      for (;;) {
        const had = keep();
        const pr = startBattle({ title: '彼岸花海 · 外苑 · 花海迎客', bg: 'bg_tw1', enemies: foes(), exp: EXP, gold: GOLD, tower: 1, ny: 1, flee: false });
        await fadeIn(240); won = (await pr) === true;
        if (won) break;
        // 输了：药还回来，可以当场再打（回满）；不打就照原来的安排送出塔
        giveBack(had); S.scene = drawMap; world.locked = true; await fadeIn(240);
        if (await choose('没能打过', ['再战一次', '先出塔整备']) !== 0) break;
        rest(); await fadeOut(200);
      }
    }
    S.scene = drawMap; world.locked = true;
    f.r855Trial = won ? 'won' : 'lost';
    if (won) { await fadeIn(240); R855.resume(); await lines(WON); world.locked = false; return; }
    // 输了：不算全灭，送回悬剑台（守剑长老身边），接原有下山剧情
    partyRevive(.5);
    toast(LOST_TIP, 3600);
    const [map, c, r] = R502.HOME;
    await goMap(map, c, r, 'up');
    world.locked = true;
    R855.resume();
    await speak('lost');
    if (!f.ch2_depart) await speak('leave');
    world.locked = false;
    toast(LOST_TIP, 4200);
  };

  // ---------- 二、塔里遇敌保护：进图 / 战后先走一段路才会被追；站着不动绝不遇敌 ----------
  const ENTER_GRACE = 640, AFTER_GRACE = 480;   // 像素（一格 40）：进图约走 16 格、战后约走 12 格
  const G = { map: null, need: 0, lx: 0, ly: 0, mvT: 0, inB: false };
  const inTower = () => { try { const d = world.map && world.map.def; return !!(d && d.mobs && (d.mobs.tower || /^wyt_/.test(world.mapName || ''))); } catch (e) { return false; } };
  const calm = (R) => { const p = world.player; if (!p) return; for (const m of world.mobs || []) if (m.home && Math.hypot(m.x - p.x, m.y - p.y) < R) { m.x = m.home[0]; m.y = m.home[1]; m.tx = m.ty = null; m.moving = false; m.wait = 1.5 + Math.random() * 2; } };
  const track = (dt) => { const p = world.player; if (!p) return;
    if (G.map !== world.mapName) { G.map = world.mapName; G.need = ENTER_GRACE; G.lx = p.x; G.ly = p.y; G.mvT = 0; return; }
    const d = Math.hypot(p.x - G.lx, p.y - G.ly); G.lx = p.x; G.ly = p.y;
    if (d > .5 && d < 40) { G.mvT = .25; if (G.need > 0) G.need = Math.max(0, G.need - d); } else G.mvT = Math.max(0, G.mvT - (dt || 0)); };
  const safe = () => G.need > 0 || G.mvT <= 0;
  tileMobs = (orig => function (dt, T, free) {
    try { if (inTower()) {
      const b = typeof battle !== 'undefined' && battle;
      if (b) G.inB = true; else if (G.inB) { G.inB = false; G.need = AFTER_GRACE; calm(520); }
      track(dt);
      if (free && safe()) return orig.call(this, dt, T, false);
    } } catch (e) {}
    return orig.apply(this, arguments); })(tileMobs);
  // 开战就记下（战斗中地图不更新，tileMobs 里看不到 battle）：回到地图第一帧起算战后保护期
  if (typeof startBattle === 'function') startBattle = (orig => function () { try { if (inTower()) G.inB = true; } catch (e) {} return orig.apply(this, arguments); })(startBattle);
  // 兜底：保护期里 / 站着时就算被碰到也不开打，把它送回原处
  mobFight = (orig => function (a) {
    try { if (inTower() && safe() && a && a.home) { a.x = a.home[0]; a.y = a.home[1]; a.tx = a.ty = null; a.wait = 2; return Promise.resolve(); } } catch (e) {}
    return orig.apply(this, arguments); })(mobFight);
  // 新刷出来的怪不贴脸：离主角 420 以内的不要，等下一轮再刷
  if (typeof spawnTileMob === 'function') spawnTileMob = (orig => function (T, def) { const n = world.mobs ? world.mobs.length : 0; const r = orig.apply(this, arguments);
    try { const p = world.player, a = world.mobs[world.mobs.length - 1]; if (inTower() && p && world.mobs.length > n && a && Math.hypot(a.x - p.x, a.y - p.y) < 420) { world.mobs.pop(); a.hidden = true; world.actors = world.actors.filter(x => x !== a); world.mobT = .8; } } catch (e) {}
    return r; })(spawnTileMob);

  window.R1219TW = { G, WELCOME, WON, safe, inTower, TWIN, foes };
})();
