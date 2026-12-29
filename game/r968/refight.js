// ================= R968 · 塔首领归来（作者 12-22：赢过还能再打，现实时间四小时刷新一次）=================
// 打赢后记时间，四小时（现实时间，关掉游戏也照算）到了，首领的地图立绘重新站在原位；走近给选择，直接开战，不重放登场长剧情。
// 奖励：该层核心料 1 份 + 该层普通料 3 份 + 少量灵石。首通奖励、故事、经验都不重复给。
// 「已镇」（tw_clear_n）一律不动，时间另存在 S.flags.r968.t[n]，上楼、支线、塔灯都不受影响。
(function () {
  if (typeof S === 'undefined' || typeof world === 'undefined' || !window.TOWER || !window.R854 || window.R968) return;
  const F = () => (S.flags = S.flags || {}), ST = () => { const r = F().r968 || (F().r968 = {}); r.t = r.t || {}; return r; };
  const CN = '一二三四五六', GAP = 4 * 3600 * 1000;

  // ---------- 时钟：手机时间往回调不算数 ----------
  // 记下见过的最晚时间；手机时间比它早时，只按游戏开着的时间往前走（所以误调过一次未来日期也不会卡死）。
  const LK = 'gx_clock_seen'; let seen = 0, pt = performance.now(), saved = 0;
  try { seen = +localStorage.getItem(LK) || 0; } catch (e) {}
  function now() {
    const d = Date.now(), p = performance.now(), dt = Math.max(0, Math.min(60000, p - pt)); pt = p;
    seen = d >= seen ? d : seen + dt;
    if (seen - saved > 10000) { saved = seen; try { localStorage.setItem(LK, String(Math.round(seen))); } catch (e) {} }
    return seen;
  }
  window.GX_NOW = now; now(); setInterval(now, 5000);

  // ---------- 六层首领 ----------
  const B = {
    1: { map: 'wyt_f1c', name: '绛蘅', foot: () => (window.R473 && R473.APPEAR.foot && R473.APPEAR.foot()) || (window.R473I && R473I.HOLE_C) || [2520, 700], r: 190 },
    2: { map: 'wyt2_5', name: '玄锋', ghost: '玄锋的残影' /* 他已经散进风雪了：再来的是残影 */, foot: () => (window.R1020 && R1020.SITE.xf.at) || [2500, 350] /* R1020：城楼换了新图，站位用到时再取 */, ov: /^r627_25_o054_/, r: 190 },
    3: { map: 'wyt3_5', name: '霁月', at: [2500, 900], ov: /^r627_35_o000_/, r: 170 },
    4: { map: 'wyt4_5', name: '焚羽', at: [2500, 1396], ov: /^r627_45_o02[45]_/, r: 210 },
    5: { map: 'wyt5_5', name: '负城庙祝', at: [2500, 1499], ov: /^r627_55_o01[67]_/, r: 190 },
    6: { map: 'wyt6_5', name: '殷无赦', at: [2500, 741], ov: /^r627_65_o001_/, r: 270 } };
  const byMap = {}; for (const n in B) byMap[B[n].map] = +n;
  const pos = n => B[n].at || B[n].foot();
  const evOf = n => { try { return R627.SEG[B[n].map].g.ev.find(e => e.k === 'boss' || /fenyu/.test(e.enemy || '')); } catch (e) { return null; } };
  const won = n => { if (!F()['tw_clear_' + n]) return false; if (n === 1) return true; const e = evOf(n); return !!e && !R627.when(e.when, R627.SEG[B[n].map].ns); };   // 本层首领确实打掉了（原来那只还在就不插手）
  const left = n => Math.max(0, Math.min(GAP, (ST().t[n] || 0) + GAP - now()));
  const back = n => won(n) && left(n) <= 0;
  const leftText = n => { const m = Math.ceil(left(n) / 60000), h = Math.floor(m / 60); if (B[n].ghost) return '残影还有 ' + (h ? Math.round(m / 60) + ' 小时' : m + ' 分') + '凝聚'; return '还有 ' + (h ? h + ' 小时 ' : '') + (m % 60) + ' 分归来'; };
  // 二层：剧情刚打完那一次不显示倒计时，离开再回来才有
  let QUIET = 0; const label = n => B[n].ghost ? B[n].ghost + '，' + leftText(n).replace('残影', '') : B[n].name + ' · ' + leftText(n);
  const backText = n => B[n].ghost ? B[n].ghost + '凝聚了，可以再战' : B[n].name + '归来了，可以再战';

  // ---------- 立绘回到原位 ----------
  if (typeof drawBaked === 'function') drawBaked = (orig => function (o, t) {
    const n = byMap[world.mapName];
    if (n && o && o.uid && B[n].ov && o.r627w && B[n].ov.test(o.uid) && back(n)) { const w = o.r627w; o.r627w = ''; try { return orig.apply(this, arguments); } finally { o.r627w = w; } }
    const r = orig.apply(this, arguments);
    if (n === 1 && o && o.id === 'r443_obj' && o.r443 && o.r443.z === 'c' && o.r443.o.id === 'boss_pic' && back(1)) { try { R473.APPEAR.standee(ctx, performance.now() / 1000); } catch (e) {} }
    return r; })(drawBaked);

  // ---------- 点位：没到时间走近看得见倒计时，到了走近给选择 ----------
  let BUSY = false, ARM = true;
  tileSetMap = (orig => function (name) { const r = orig.apply(this, arguments);
    try { const n = byMap[name]; ARM = true; QUIET = 0; if (n) { const [x, y] = pos(n), a = addActor('none', x, y + 6, '', '#c9a86a'); a.r968 = n; a.h = 120; a.hidden = false;
        a.npc = { key: 'none', name: B[n].name, noLabel: true, h: 120, wander: false, talk: async () => { if (back(n)) await ask(n); else if (won(n) && QUIET !== n) toast(label(n), 2200); return true; } }; } } catch (e) { console.warn('R968 map', e); }
    return r; })(tileSetMap);
  if (typeof drawActorT === 'function') drawActorT = (orig => function (a) { if (!a || !a.r968) return orig.apply(this, arguments);
    const n = a.r968, p = world.player; if (!p || !won(n) || back(n) || QUIET === n) return; const d = Math.hypot(p.x - a.x, p.y - a.y), R = B[n].r + 170; if (d > R) return;
    const z = typeof VZ === 'function' ? VZ() : 1; ctx.save(); ctx.globalAlpha = Math.min(1, (R - d) / 80); ctx.translate(a.x, a.y - 70); ctx.scale(1 / z, 1 / z); ctx.font = `600 17px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    textOutline(label(n), 0, 0, '#f0dcae', '#1a0f08', 4); ctx.restore(); })(drawActorT);
  const free = () => S.started && S.scene === drawMap && !world.locked && !world.hold && !S.menu && !((S.fade || 0) > .05) && !(typeof battle !== 'undefined' && battle) && !(typeof dialog !== 'undefined' && dialog) && !(typeof choice !== 'undefined' && choice) && !(typeof sysPanel !== 'undefined' && sysPanel) && !(window.MAP_LOADING && MAP_LOADING());
  setInterval(() => { try { const n = byMap[world.mapName], p = world.player; if (!n || !p || BUSY || !free() || !back(n)) return;
      const [x, y] = pos(n), d = Math.hypot(p.x - x, p.y - y); if (d > B[n].r + 90) ARM = true; else if (ARM && d < B[n].r) { ARM = false; ask(n); } } catch (e) {} }, 200);

  async function ask(n) { if (BUSY) return; BUSY = true; ARM = false; world.locked = true; world.path = null; world.walkTarget = null; if (world.player) world.player.moving = false;
    try { const c = await choose('第' + CN[n - 1] + '层 · ' + (B[n].ghost || B[n].name), ['再战一场（灵石 ' + 400 * n + '）', '先不打']); if (c === 0) await go(n); }
    catch (e) { console.warn('R968', e); } finally { RE = 0; world.locked = false; BUSY = false; } }

  // ---------- 再战 ----------
  let RE = 0, WIN = false;
  async function go(n) { RE = n; WIN = false; const p = world.player, at = [p.x, p.y];
    if (n >= 5) { try { R627.FS(R627.SEG[B[n].map].ns)._postSeen = 1; } catch (e) {} await R627.fight(B[n].map, evOf(n), true); }   // 庙祝、殷无赦由 r627 现做
    else { await fadeOut(240); const win = await TOWER.fightBoss(n); WIN = WIN || win === true; S.scene = drawMap; world.locked = true;
      if (!WIN) { partyRevive(.3); p.x = at[0]; p.y = at[1]; world.cam = null; }
      await fadeIn(240); if (!WIN) toast('败下阵来……养好伤、备足丹药再来', 3000); }
    RE = 0; world.locked = true; if (!WIN) return; ST().t[n] = now(); await prize(n); }
  async function prize(n) { const got = {}, add = (id, c) => { if (!ITEM_DB[id]) return; addItem(id, c); got[id] = (got[id] || 0) + c; }, pick = l => l[Math.floor(Math.random() * l.length)];
    const F1 = '万妖塔' + CN[n - 1] + '层', cores = (R847.CORE || []).filter(c => (c[3] || '').includes(F1)).map(c => c[0]); if (cores.length) add(pick(cores), 1);
    const ms = ((window.R956 && R956.L) || []).filter(m => m[5] === 'plain' && (m[8] || '').includes(F1)).map(m => m[0]); for (let i = 0; i < 3 && ms.length; i++) add(pick(ms), 1);
    const show = Object.entries(got).map(([id, c]) => ({ icon: 'item:' + id, id, name: ITEM_DB[id].name, count: '×' + c, desc: ITEM_DB[id].desc || '' }));
    if (window.itemGet && show.length) await itemGet(show, B[n].name + ' · 再战所得'); }

  // 再战时：不算首通（清层、核心料、故事都不走），灵石少给，按层首领另给的装备坯、灵晶也不再给
  function hook() { if (!R854.clear.r847) return false;
    const c0 = R854.clear; R854.clear = function (n) { if (RE) { WIN = true; return; } const r = c0.apply(this, arguments); try { ST().t[n] = now(); if (B[n] && B[n].ghost) QUIET = n; } catch (e) {} return r; }; R854.clear.r847 = 1;
    if (window.TOWER_STORY) TOWER_STORY.play = (o => async function () { if (RE) return; return o.apply(this, arguments); })(TOWER_STORY.play);
    return true; }
  if (!hook()) { const iv = setInterval(() => { if (hook()) clearInterval(iv); }, 300); }
  startBattle = (orig => function (cfg) { if (RE && cfg && cfg.tower === RE) { cfg.gold = 400 * RE; cfg.exp = 0; }
    const r = orig.apply(this, arguments); try { if (RE && battle) { battle._r491g = 1; battle.r852done = 1; } } catch (e) {} return r; })(startBattle);
  // 一层：树下点一下也认
  try { if (window.R473) R473.bossStage = (o => async function () { if (back(1)) return ask(1); return o.apply(this, arguments); })(R473.bossStage); } catch (e) {}

  // ---------- 测试面板 ----------
  function returnAll() { for (const n in B) ST().t[n] = 0; ARM = true; toast('六层首领都回来了（打赢过的那几层）', 2200); }
  try { const add = () => { const p = document.getElementById('dbgPanel'); if (!p || p.querySelector('[data-r968]')) return; const h = document.createElement('h4'); h.textContent = '12-22 新加 · 塔首领再战（四小时刷新）'; h.setAttribute('data-r968', '1'); p.appendChild(h);
      const row = document.createElement('div'); row.className = 'row'; const b = document.createElement('button'); b.textContent = '首领立刻归来'; b.onclick = () => { returnAll(); try { p.hidden = true; } catch (e) {} }; row.appendChild(b); p.appendChild(row); };
    const watch = p => { add(); new MutationObserver(() => { if (!p.querySelector('[data-r968]')) add(); }).observe(p, { childList: true }); };
    if (document.getElementById('dbgPanel')) watch(document.getElementById('dbgPanel')); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}
  window.R968 = { B, now, won, back, left, leftText, backText, ask, go, pos, returnAll, GAP };
})();
