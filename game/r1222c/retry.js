// ================= R1222C · 主线战输了不再往下演（作者 12-19：「打不过就打不过，打得过就打得过」；12-22 定稿）=================
// 原来周虎、魔族、铁鳞魔虎、炼魂谷头目、苍月城几场都不看输赢：输了照样演成打赢。现在：
//   输了 → 一句旁白 → 选「再战一次」/「先去准备准备」。
//   再战：气血、灵力回满，怒气清零，同一场重新打。
//   准备：回到开打前最后一次能自由走动的位置，任务、物品都是那一刻的样子，走过去再打。没有任何惩罚。
// 数值、台词、奖励一律不动。苍月城东街那场前面没有能自由走动的地方，r197_ch4.js 在开打前替它记了一个落脚点（mark）。
(function () {
  if (window.R1222C || typeof startBattle !== 'function' || typeof choose !== 'function') return;
  const LIST = new Set(['周虎 · 方烈', '神秘高手', '铁鳞魔虎', '古樟下 · 炼魂谷邪修', '炼魂谷头目', '苍月城 · 东街', '地下密室 · 一层', '邪修弟子', '血阵 · 炼魂谷长老']);
  const ELDER = '血阵 · 炼魂谷长老';
  const MAPS = new Set(['hf_camp', 'm_yy_verge', 'm_cy_gate', 'm_cy_north', 'm_xx_b1']);   // 只在这几张图上记落脚点
  const API = () => window.GX_SNAP;   // r145_save.js 交出来的：snapshot / autoSafe / applyLoad
  let LAST = null, hold = false;
  setInterval(() => { try { const A = API(); if (!A || hold || !MAPS.has(world.mapName) || !A.autoSafe()) return; LAST = A.snapshot(); } catch (e) {} }, 500);
  const mark = () => { try { const A = API(); if (A) LAST = A.snapshot(); } catch (e) {} };

  function heal() {   // 再战：全队回满，怒气清零
    const h = S.hero; h.hp = h.maxhp; h.mp = h.maxmp;
    for (const k of S.party || []) { try { const a = allyState(k), st = allyStats(k); a.hp = st.maxhp; a.mp = st.maxmp; a.rage = 0; } catch (e) {} }
  }
  function back() {   // 准备：回到开打前
    const d = LAST, A = API(); hold = true;
    setTimeout(async () => {
      try {
        world.camFocus = null; world.scripted = false;
        try { window.QUEST_NAV && QUEST_NAV.stop(); window.QNAV_GOAL = null; } catch (e) {}   // 自动寻路先停下，不然退回来立刻又被带进去
        A.applyLoad(JSON.parse(JSON.stringify(d))); world.camFocus = null; S.fade = 1;
        try { S.toast = null; } catch (e) {}
        await fadeIn(350); try { world.r779PickUntil = performance.now() + 1500; } catch (e) {} toast('退回来了。准备好了再过去', 2600);
      } catch (e) { console.warn('R1222C back', e); S.fade = 0; world.locked = false; world.hold = false; S.hud = true; }
      finally { hold = false; }
    }, 200);
    const e = new Error('R1222C：没打过，回到开打之前'); e.r1222c = 1; throw e;   // 让这一段剧情停在这里（各段的收尾照常执行）
  }

  startBattle = (orig => function (cfg) {
    if (!cfg || !LIST.has(cfg.title) || (cfg.cannotLose && cfg.title !== ELDER)) return orig.apply(this, arguments);
    const elder = cfg.title === ELDER, E0 = (cfg.enemies || []).map(e => ({ ...e })), C0 = { ...cfg };
    // 长老那场前半段（血阵、阵眼）是真打，原来锁了不会输；「一炷香」以后是剧情安排，照旧不会倒
    const rule = c => { if (elder) Object.defineProperty(c, 'cannotLose', { configurable: true, enumerable: true, get: () => !!(battle && battle.phase >= 2), set() {} }); return c; };
    const pr = orig.call(this, rule(cfg)); let setup = null;
    queueMicrotask(() => { try { if (battle) setup = { phase: battle.phase, blood: battle.blood }; } catch (e) {} });   // 开打那一下剧情往 battle 上记的东西，再战时照样补上
    return (async () => {
      let win = await pr;
      while (win === false) {
        world.locked = true; world.path = null; S.scene = drawMap; await fadeIn(250);
        await narrate('这一战，没能打过。');
        const i = await choose('没能打过', LAST && API() ? ['再战一次', '先去准备准备'] : ['再战一次']);
        await fadeOut(250);
        if (i === 1) back();
        heal();
        const p = orig.call(window, rule({ ...C0, enemies: E0.map(e => ({ ...e })) }));
        if (setup && battle) { if (setup.phase != null) battle.phase = setup.phase; if (setup.blood) { battle.blood = true; try { bloodArrayFx(true); } catch (e) {} } }
        await fadeIn(250); win = await p;
      }
      return win;
    })();
  })(startBattle);
  window.R1222C = { mark, LIST, get last() { return LAST; } };
})();
