// R640 测试版专用：页面最下方「首领测试」按钮 —— 点开选层，直接进战看万妖塔首领；战斗里可一键换下一形态、我方不掉血、一键结束
// 作者 12-09：「测试版本看不见 boss，做一个专门测试万妖塔 boss 的按钮，点开就直接在 boss 面前进战，可以看见 boss 各个形态」「做在页面最下方」
(function () {
  if (window.R640) return;
  let GOD = false;
  const inBattle = () => typeof battle !== 'undefined' && battle && battle.enemies;
  const bossOf = () => { try { const es = battle.enemies.filter(u => u.alive !== false); return es.find(u => u.boss || u._tw || u._mkP) || es[0]; } catch (e) { return null; } };

  // 我方不掉血（只在开了测试时）
  try { if (typeof applyDamage === 'function') applyDamage = (o => function (t, d, crit, opts) { try { if (GOD && t && t.side !== 'enemy') d = 0; } catch (e) {} return o.call(this, t, d, crit, opts); })(applyDamage); } catch (e) {}

  async function waitBattle() { for (let i = 0; i < 120 && !inBattle(); i++) await sleep(100); }
  function buffHeroes() { try { for (const h of (battle.units || []).filter(u => u && u.side !== 'enemy')) { if (!h) continue; h.hp = h.maxhp; if (h.maxmp) h.mp = h.maxmp; } } catch (e) {} }

  // 12-10 查bug：首领测试打赢会发真经验、灵石、掉落，还会记塔层进度、放镇压剧情 →
  // 测试战斗结束时绕开整条结算链（不弹结算、不发奖励、不掉落），战斗结果回给塔层的是 'r640'（不算通关，不放剧情），
  // 另外开打前把存档相关的状态（主角 / 旗标 / 队伍 / 技能 / 队友装备 / 任务）整份记下，打完原样还原，保证测试不改存档进度。
  const clone = o => { try { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); } catch (e) { return undefined; } };
  function snapState() { let lv; try { lv = S.hero.lv; } catch (e) {}
    return { hero: clone(S.hero), lv, flags: clone(S.flags || {}), party: clone(S.party || []), sk4: clone(S.sk4), skillLv: clone(S.skillLv), allyEq: clone(S.allyEq), quest: S.quest }; }
  const fillObj = (cur, src) => { if (!cur || typeof cur !== 'object' || !src) return src; for (const k of Object.keys(cur)) if (!(k in src)) { try { delete cur[k]; } catch (e) {} } for (const k of Object.keys(src)) { try { cur[k] = src[k]; } catch (e) {} } return cur; };
  function restoreState(sn) { if (!sn) return;
    try { const h = S.hero; if (h && sn.hero) { for (const k of Object.keys(h)) if (!(k in sn.hero) && k !== 'lv' && k !== 'realm') { try { delete h[k]; } catch (e) {} }
        for (const k of Object.keys(sn.hero)) if (k !== 'lv' && k !== 'realm') { try { h[k] = sn.hero[k]; } catch (e) {} }
        if (sn.lv != null && h.lv !== sn.lv) { try { h.lv = sn.lv; } catch (e) {} } } } catch (e) { console.warn('R640 restore hero', e); }
    try { S.flags = fillObj(S.flags, sn.flags) || {}; } catch (e) {}
    try { if (Array.isArray(S.party) && sn.party) S.party.splice(0, S.party.length, ...sn.party); else S.party = sn.party; } catch (e) {}
    for (const k of ['sk4', 'skillLv', 'allyEq']) { try { if (sn[k] === undefined) continue; S[k] = fillObj(S[k], sn[k]); } catch (e) {} }
    try { S.quest = sn.quest; } catch (e) {} }
  // 12-10 录屏问题：测试战斗绕开结算链时，也把各首领 endBattle 包装里「等死亡动作 / 临终台词」那几层一并绕过了 → 首领一倒立刻黑屏。
  //   这里补回来（只等、不发奖励不放剧情）：殷无赦（r651）/ 庙祝（r654）死亡动作播完、塔层首领（r474）消散完、r657 死亡配音念完、塔层首领 r473 临终台词说完。最多等 16 秒。
  async function deathOut(b) { const T0 = performance.now(), now = () => performance.now() / 1000, cap = () => performance.now() - T0 > 16000;
    const busy = () => { const n = now();
      for (const u of b.enemies || []) { if (!u || u.side !== 'enemy') continue; const s = u._r651 || u._r654s;
        if (s && (u._mkP || u._r654) && !u.alive && (!s.dead || n < s.deathEnd)) return true; }
      try { if (window.R474POSE && R474POSE.left(b) > 0 && performance.now() - T0 < 2600 + 500) return true; } catch (e) {}
      try { const A = window.R657; if (A && (A.busy() || (A.SUB.text && n < A.SUB.t0 + A.SUB.dur))) return true; } catch (e) {}
      return false; };
    await sleep(300);   // 让 r651 / r657 的每帧挂点先认出「首领倒了」（开始播死亡动作、念死亡台词）
    while (!cap() && busy()) await sleep(100);
    try { const R = window.R473, e = (b.enemies || []).find(u => u && u._tw), L = R && R.DEFEAT && b.cfg && R.DEFEAT[b.cfg.tower];
      if (e && L && !b._r473d && typeof say === 'function') { b._r473d = 1; e._defeat = 1; for (const [w, t] of L) await say(w, t); } } catch (e) {}
    await sleep(400); }
  // 测试战斗的收场：不走结算链
  function hookEnd() { if (typeof endBattle !== 'function' || endBattle.__r640) return;
    const o = endBattle; endBattle = async function (win) { const b = typeof battle !== 'undefined' ? battle : null;
      if (!(b && b._r640)) return o.apply(this, arguments);
      if (b._r640done) return; b._r640done = 1; b.state = 'end';
      await sleep(500);
      if (win) { try { await deathOut(b); } catch (e) { console.warn('R640 deathOut', e); } }
      try { S.hero.hp = Math.max(1, b.P.hp); S.hero.mp = b.P.mp; } catch (e) {}
      battle = null; R846Memory.finish(); try { b.res(win ? 'r640' : false); } catch (e) {}
      try { toast(win ? '首领测试结束（测试战斗不发奖励、不记进度）' : '首领测试结束', 2200); } catch (e) {} };
    endBattle.__r640 = 1; }
  async function goFloor(k) {
    if (inBattle()) { toast('先打完当前这场'); return; }
    hookEnd(); const SNAP = snapState();
    closePanel(); GOD = true; try { world.locked = true; } catch (e) {}
    let pr;
    try {
      if (k === 'jiao') {
        const b = makeEnemy('tw_jiaowei', 8); Object.assign(b, { name: '寒蛟·潜鳞', boss: true, hp: Math.round(b.hp * 4.6), maxhp: Math.round(b.maxhp * 4.6), atk: Math.round(b.atk * 1.35), h: (b.h || 260) * 1.25 });
        if (window.R631) { b.ai = R631.jiaoAI(false); b._r631entry = 1; }
        await fadeOut(200); pr = startBattle({ title: '首领测试 · 寒蛟', bg: 'bg_tw2', boss: true, enemies: [b], exp: 0, gold: 0 }); await fadeIn(200);
      } else if (k === 5 || k === 6) {
        const six = k === 6, b = makeEnemy('tw_bingjia', 6 + k * 2);
        Object.assign(b, { name: six ? '幽冥帝君 · 殷无赦' : '负城庙祝', boss: true, hp: b.hp * (six ? 9 : 6), maxhp: b.maxhp * (six ? 9 : 6), atk: Math.round(b.atk * (six ? 1.6 : 1.35)), h: (b.h || 260) * (six ? 1.9 : 1.5) });
        if (six) b._mkP = ['yinwushe_f1', 'yinwushe_f2', 'yinwushe_f3']; else b._mk = 'tw_miaozhu';
        await fadeOut(200); pr = startBattle({ title: '首领测试 · ' + b.name, bg: 'bg_tw' + k, boss: true, enemies: [b], exp: 0, gold: 0 }); await fadeIn(200);
      } else {
        if (!(window.TOWER && TOWER.BOSS && TOWER.BOSS[k])) { toast('这一层首领还没接进来'); GOD = false; world.locked = false; return; }
        await fadeOut(200); pr = TOWER.fightBoss(k);
      }
    } catch (e) { console.warn('R640', e); toast('开打失败：' + e.message); GOD = false; try { world.locked = false; } catch (er) {} restoreState(SNAP); return; }
    await waitBattle(); try { if (inBattle()) battle._r640 = 1; } catch (e) {} buffHeroes(); showBar(true);
    try { await pr; } catch (e) {}
    showBar(false); GOD = false;
    restoreState(SNAP);
    try { if (typeof partyRevive === 'function') partyRevive(1); S.scene = drawMap; world.locked = false; } catch (e) {}
    try { if (typeof playBgm === 'function') playBgm('bgm_shanmen', true); } catch (e) {}
  }

  // 下一形态：按各首领自己的换形规则把血压到门槛
  function nextForm() {
    if (!inBattle()) return; const e = bossOf(); if (!e) return;
    try {
      if (e._mkP) { const L = e._mkP.length, cur = Math.min(L - 1, Math.floor((1 - Math.max(0, e.hp) / e.maxhp) * L));
        if (cur >= L - 1) { toast('已经是最后一个形态'); return; } e.hp = Math.max(1, Math.floor(e.maxhp * (1 - (cur + 1) / L)) - 1); toast('第 ' + (cur + 2) + ' / ' + L + ' 形态', 1600); }
      else if (e._tw) { if (e._ph2) { toast('已经是第二形态'); return; } e.hp = Math.round(e.maxhp * .5); e._turnNow = 1; e.gauge = 999; toast('轮到它出手时换第二形态', 1800); }
      else { e.hp = Math.max(1, Math.round(e.hp - e.maxhp / 3)); toast('首领掉了三分之一血', 1600); }
    } catch (er) {}
    buffHeroes();
  }
  function winNow() { if (!inBattle()) return; try { for (const u of battle.enemies) { u.hp = 0; u.alive = false; } if (!battle._r640end) { battle._r640end = 1; endBattle(true); } } catch (e) { console.warn('R640 win', e); } }

  // ---------- 页面最下方的按钮和选层面板 ----------
  const css = document.createElement('style');
  css.textContent = '#r640b{position:fixed;left:50%;bottom:4px;transform:translateX(-50%);z-index:10000;padding:5px 14px;border-radius:14px;border:1px solid #c9a35a;background:rgba(40,26,10,.88);color:#ffd98a;font:13px sans-serif;cursor:pointer}' +
    '#r640p{position:fixed;left:50%;bottom:40px;transform:translateX(-50%);z-index:10001;background:rgba(22,15,8,.96);border:1px solid #c9a35a;border-radius:10px;padding:10px;display:flex;flex-wrap:wrap;gap:6px;max-width:min(560px,94vw);justify-content:center}' +
    '#r640p[hidden],#r640bar[hidden]{display:none}#r640p button,#r640bar button{padding:6px 10px;border-radius:6px;border:1px solid #7a5a2a;background:#3a2812;color:#f5e6c4;font:13px sans-serif;cursor:pointer}' +
    '#r640bar{position:fixed;right:8px;bottom:4px;z-index:10000;display:flex;gap:6px}';
  document.head.appendChild(css);
  const btn = document.createElement('button'); btn.id = 'r640b'; btn.textContent = '首领测试';
  const pan = document.createElement('div'); pan.id = 'r640p'; pan.hidden = true;
  const bar = document.createElement('div'); bar.id = 'r640bar'; bar.hidden = true;
  const LIST = [[1, '一层 · 绛蘅'], [2, '二层 · 玄锋'], ['jiao', '二层 · 寒蛟'], [3, '三层 · 霁月'], [4, '四层 · 焚羽'], [5, '五层 · 负城庙祝'], [6, '六层 · 殷无赦']];
  for (const [k, t] of LIST) { const b = document.createElement('button'); b.textContent = t; b.onclick = () => goFloor(k); pan.appendChild(b); }
  for (const [t, f] of [['下一形态', nextForm], ['直接结束', winNow]]) { const b = document.createElement('button'); b.textContent = t; b.onclick = f; bar.appendChild(b); }
  function closePanel() { pan.hidden = true; }
  function showBar(on) { bar.hidden = !on; btn.hidden = !!on; }
  btn.onclick = () => { pan.hidden = !pan.hidden; };
  const mount = () => { document.body.appendChild(btn); document.body.appendChild(pan); document.body.appendChild(bar); };
  if (document.body) mount(); else addEventListener('DOMContentLoaded', mount);
  window.R640 = { goFloor, nextForm, winNow };
})();
