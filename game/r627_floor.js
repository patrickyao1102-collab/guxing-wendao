// ================= R627 起 · 万妖塔三~六层（Codex 新格式整层重做）通用接入：五段大地图 + 物件排序 + 40 像素遮罩 + 条件物件 / 动态碰撞 + 事件（机关、拾取、遗物、宝箱、NPC、明雷、首领、段间传送）。只进测试版 =================
// 数据：window.R627_F3（r627f_meta.js，conv.py 从 Codex交付/R627_万妖塔三层沉渊龙宫重做 转出）。四、五、六层以后同一套接（R628_F4 / R629_F5 / R630_F6）。
// 进塔走到第三层（goMap('wyt_f3')）就进新三层第一段；旧 r469 三层留着，测试面板关掉 gx_r627_off 可切回。
(function () {
  const FL = [[2, 'R622_F2X'], [2, 'R622_F2J'], [2, 'R622_F2K'], [3, 'R627_F3'], [4, 'R628_F4'], [5, 'R629_F5'], [6, 'R630_F6']].filter(([n, v]) => window[v]); if (!FL.length || typeof TMAPS !== 'object') return;
  const OFF = () => { try { return localStorage.getItem('gx_r627_off') === '1'; } catch (e) { return false; } };
  const ZM = .6;   // 作者 12-08 22:08：地图太大、人物显小、摆件（鹿）显大 → 新图统一缩到 0.6（原来跟云海大亭一样 0.75），人物大小不变
  const V = '?v=3', CS = 40, P = (x, y) => [x / 64 - .5, y / 64 - .8];
  const FS = () => { S.flags = S.flags || {}; return (S.flags.r627 = S.flags.r627 || {}); };
  const INIT = {}, gv = k => { const f = FS(); return k in f ? f[k] : INIT[k]; };
  const lit = v => { v = v.trim().replace(/^['"]|['"]$/g, ''); return v === 'true' ? true : v === 'false' ? false : v === 'null' ? null : (v !== '' && !isNaN(+v) ? +v : v); };
  const when = w => { if (!w || w === 'always') return true; return String(w).split(/&&|&/).every(t => { t = t.trim(); if (!t) return true; let m;
      if ((m = /^(.+?)\s*(==|!=|=)\s*(.+)$/.exec(t))) { const a = gv(m[1].trim()), b = lit(m[3]); const eq = typeof b === 'boolean' ? !!a === b : b === null ? a == null : a === b || (typeof b === 'number' && (a == null ? 0 : a) === b); return m[2] === '!=' ? !eq : eq; }
      return t[0] === '!' ? !gv(t.slice(1)) : !!gv(t); }); };
  const setF = o => { if (Array.isArray(o)) o.forEach(f => FS()[f] = true); else if (typeof o === 'string') FS()[o] = true; else for (const k in o || {}) FS()[k] = o[k]; applyDyn(); };
  // 图：IMG 上挂懒加载的取值器
  const IMR = {}; const lazy = (key, src) => { try { if (Object.getOwnPropertyDescriptor(IMG, key)) return; Object.defineProperty(IMG, key, { configurable: true, get() { let im = IMR[key];
    if (im && im.complete && !im.naturalWidth && performance.now() - im._t > 2000 && (im._n || 0) < 6) { const n = (im._n || 0) + 1; im = null; IMR['_n' + key] = n; }
    if (!im) { im = IMR[key] = new Image(); im._t = performance.now(); im._n = IMR['_n' + key] || 0; im.src = src + V + (im._n ? '&r=' + im._n : ''); } return im.complete && im.naturalWidth ? im : undefined; } }); } catch (e) {} };
  const SEG = {}, MN = (n, k) => 'wyt' + n + '_' + k;
  const SDLG = {};
  for (const [n, vn] of FL) { const D = window[vn];
    for (const g of D.segs) { const name = MN(n, g.k), dir = D.dir + g.k + '/'; SEG[name] = { n, g, D }; Object.assign(INIT, g.init || {}); if (g.dlg) SDLG[n] = Object.assign(SDLG[n] || {}, g.dlg);
      lazy('r627_' + n + g.k + '_base', dir + 'base.webp');
      const objs = [];
      for (const [x, y, w, h, sy, f, wh, id] of g.ov) { const key = 'r627_' + n + g.k + '_' + f; lazy(key, dir + f + '.webp');
        objs.push({ id: 'r627_ov', uid: key + '_' + id, img: key, x, y, w, h, sy: sy < 0 ? y : sy, flat: sy < 0, flip: false, noBlock: true, noPre: true, r627w: wh }); }
      const npcs = [], spot = (nm, x, y, talk, h = 110, cond) => { const [c, r] = P(x, y + 20); npcs.push({ key: 'none', c, r, name: nm, hidden: true, h, wander: false, r469: 1, talk, cond }); };
      for (const e of g.ev) if ((e.k === 'npc' || e.k === 'npcimg') && e.img) { const [c, r] = P(e.x, e.y + 20), nm = e.tgt; lazy('r627npc_' + nm, D.dir + 'npc/' + nm + '.webp');
          npcs.push({ key: 'r627npc:' + nm, c, r, name: nm, hidden: false, h: 120, wander: false, r469: 1, talk: () => e.k === 'npcimg' ? near(name, e) : fire(name, e), cond: () => when(e.when) }); }
      for (const e of g.ev) if (e.k !== 'fight' && e.k !== 'boss' && e.k !== 'npcimg' && !(e.k === 'npc' && e.img)) spot(e.k === 'go' ? (e.label || '前往') : e.k === 'story' ? (e.id || '查看') : e.k === 'rope' ? '绳索' : e.k === 'npc' ? (e.tgt || '人') : '机关', e.x, e.y, () => fire(name, e), 110, () => when(e.when));
      const rs = { x: g.rs[0], y: g.rs[1] };
      TMAPS[name] = { title: '万妖塔 · 第' + '一二三四五六'[n - 1] + '层 · ' + g.name, name, indoor: false, leaves: false, chests: [], npcs, start: P(rs.x, rs.y),
        baked: { ground: 'r627_' + n + g.k + '_base', w: g.w, h: g.h, cs: CS, cols: g.mcols, rows: Math.round(g.mask.length / g.mcols), blocked: g.mask, objs }, exits: [] };
      if (typeof MAP_ZOOM === 'object') MAP_ZOOM[name] = ZM; } }
  const cur = () => SEG[world && world.mapName];
  // 地图 NPC 静态立姿（第七夜虎卫值夜图，192 方、脚底 (96,162)）
  if (typeof drawActorT === 'function') drawActorT = (orig => function (a, now) { if (!a || typeof a.key !== 'string' || !a.key.startsWith('r627npc:')) return orig.apply(this, arguments);
    const im = IMG['r627npc_' + a.key.slice(8)]; if (!im) return; const sc = .95, br = Math.sin(performance.now() / 700 + a.x) * .8;
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 26, 8, 0, 0, 7); ctx.fill(); ctx.drawImage(im, a.x - 96 * sc, a.y - 162 * sc + br, 192 * sc, 192 * sc);
    if (a._say && performance.now() - a._say.t < 900) { ctx.font = 'bold 26px serif'; ctx.textAlign = 'center'; ctx.fillStyle = '#fff6d0'; ctx.strokeStyle = '#000'; ctx.lineWidth = 4; const yy = a.y - 230 - (performance.now() - a._say.t) / 30; ctx.strokeText(a._say.s, a.x, yy); ctx.fillText(a._say.s, a.x, yy); }
    ctx.restore(); })(drawActorT);
  // 条件物件
  if (typeof drawBaked === 'function') drawBaked = (orig => function (o) { if (o && o.r627w && !when(o.r627w)) return; return orig.apply(this, arguments); })(drawBaked);
  // 动态碰撞：when 成立 = 挡着
  function applyDyn() { try { const s = cur(); if (!s || !world.map || !world.map.T) return; const T = world.map.T;
    for (const d of s.g.dyn || []) { const v = when(d.when) ? 1 : 0; for (const [x, y, w, h] of d.rects) for (let r = Math.floor(y / CS); r < Math.ceil((y + h) / CS); r++) for (let c = Math.floor(x / CS); c < Math.ceil((x + w) / CS); c++) if (T.block[r]) T.block[r][c] = v; } } catch (e) {} }
  tileSetMap = (orig => function (m) { const r = orig.apply(this, arguments); if (SEG[m]) setTimeout(applyDyn, 0); return r; })(tileSetMap);
  // 进塔第三层 → 新三层第一段
  goMap = (orig => async function (name, c, r, face) { const m = /^wyt_f([3-6])a?$/.exec(name || ''); if (m && !OFF()) { const n = +m[1], nm = MN(n, '1'); if (TMAPS[nm]) { const s = SEG[nm].g; return orig.call(this, nm, ...P(s.rs[0], s.rs[1]), 'up'); } } return orig.apply(this, arguments); })(goMap);
  // ---------- 事件 ----------
  // R649：r622f / r628f / r629f 三层没有 dialog.json（台词都在下面的 SDLG 里），不去请求，免得每次开游戏三个 404
  let DLG = {}; for (const [n, vn] of FL) if (!/^r62[289]f\/$/.test(window[vn].dir)) fetch(window[vn].dir + 'dialog.json' + V).then(r => r.json()).then(j => { DLG[n] = Object.assign(DLG[n] || {}, j); }).catch(() => {});
  const N = t => say('', t);
  async function line(n, id) { const d = (DLG[n] || {})[id] || (SDLG[n] || {})[id]; if (!d) return; const r = (d.role || '')[0], who = d.speaker || ({ 叶: '叶孤星', 陆: '陆不归', 云: '云霆', 林: '林雪' }[r]) || (d.role || '').split('，')[0] || ''; await say(who === '系统' ? '' : who, d.text); }
  async function fight(name, e, boss) {
    if ((!e.set || !Object.keys(e.set).length) && /^![\w.]+$/.test(e.when || '')) e.set = { [e.when.slice(1)]: true };   // 没写胜后标记的明雷：把 when 的反面当标记，免得打完还在
    const s = SEG[name]; world.locked = true;
    if (boss && s.n === 2 && +s.g.k >= 6) { const sealed = !!FS().sealed;
      const c = await choose('潭灯', [sealed ? '迎战（第四链已紧，寒蛟受制）' : '直接迎战完整翻池的寒蛟', '再看看']); if (c !== 0) { world.locked = false; const p = world.player; p.y += 120; return; }
      await line(2, sealed ? 'Jiao_08' : 'Jiao_07');
      await fadeOut(240); const b = makeEnemy('tw_jiaowei', 8), mul = sealed ? 3 : 4.6; Object.assign(b, { name: '寒蛟·潜鳞' + (sealed ? '（受制）' : ''), boss: true, hp: Math.round(b.hp * mul), maxhp: Math.round(b.maxhp * mul), atk: Math.round(b.atk * (sealed ? 1.1 : 1.35)), h: (b.h || 260) * 1.25 }); if (window.R631) { b.ai = R631.jiaoAI(sealed); b._r631entry = 1; }   // 寒蛟模型（R631）到之前先用蛟卫放大顶着   // 蛟窟深潭首领：寒蛟模型接好前先用蛟卫放大顶着
      const pr = startBattle({ title: '镇链 · 深潭', bg: 'bg_tw2', boss: true, enemies: [b], exp: 600, gold: 500 }); await fadeIn(240); const win = await pr; S.scene = drawMap;
      if (win !== false) { setF(e.set); FS().jiaoOutcome = sealed ? 'seal' : 'fight'; await line(2, sealed ? 'Jiao_13' : 'Jiao_12'); toast(sealed ? '获得 第四声·虎纹铜扣' : '获得 潭底遗蜕', 2600); }
      else { partyRevive(.3); const p = world.player; p.x = 1400; p.y = 680; toast('败下阵来……养好伤再来' + (sealed ? '' : '，也可以先去东南补封'), 2600); }
      world.locked = false; return; }
    if (boss && !(TOWER.BOSS && TOWER.BOSS[s.n])) {   // 五、六层旧塔里没有首领：用 Codex 新模型现做（五层负城庙祝、六层殷无赦三形态）
      const six = s.n === 6, b = makeEnemy('tw_bingjia', 6 + s.n * 2); Object.assign(b, { name: six ? '幽冥帝君 · 殷无赦' : '负城庙祝', boss: true, hp: b.hp * (six ? 9 : 6), maxhp: b.maxhp * (six ? 9 : 6), atk: Math.round(b.atk * (six ? 1.6 : 1.35)), h: (b.h || 260) * (six ? 1.9 : 1.5) });
      if (six) b._mkP = ['yinwushe_f1', 'yinwushe_f2', 'yinwushe_f3']; else b._mk = 'tw_miaozhu';
      if (six) await say('殷无赦', '跪下。'); await fadeOut(240);
      const pr = startBattle({ title: s.g.name, bg: 'bg_tw' + s.n, enemies: [b], exp: 900 * s.n, gold: 600 * s.n }); await fadeIn(240); const win = await pr; S.scene = drawMap;
      if (win !== false) setF(e.set); else { partyRevive(.3); toast('败下阵来……养好伤再来', 2600); } world.locked = false; return; }
    if (boss) { await fadeOut(240); const win = await TOWER.fightBoss(s.n); world.locked = true; if (win) setF(e.set); else { partyRevive(.3); toast('败下阵来……养好伤再来', 2600); } S.scene = drawMap; await fadeIn(240); world.locked = false; return; }
    const byName = nm => { if (typeof MOB_DB === 'undefined') return null; for (const k in MOB_DB) if (MOB_DB[k].name === nm) return k; return null; };
    if (e.members && e.members.length) { const ks = e.members.map(m => byName(m) || ((R469.CFG[s.n] || {}).mobs || ['tw_bingjia'])[0]), lv = (s.n - 2) * 3 + 2; await fadeOut(200); const pr = startBattle({ title: '万妖塔 · ' + s.g.name, bg: 'bg_tw' + s.n, enemies: ks.map(k => { const u = makeEnemy(k, lv); u._mk = k; const nm = window.R627M && R627M.name(k); if (nm) u.name = nm; return u; }), exp: 60 * s.n, gold: 40 * s.n }); await fadeIn(200); const win = await pr; S.scene = drawMap; if (win !== false) setF(e.set); world.locked = false; return; }
    if (s.n === 2 && +s.g.k >= 6 && window.R631) { const lv = 7, mk = nm => { const u = makeEnemy('tw_jiaowei', lv); u.name = nm; return u; }; await fadeOut(200); const pr = startBattle({ title: s.g.name, bg: 'bg_tw2', enemies: [mk('霜钳'), mk('引灯魇')], exp: 160, gold: 90 }); await fadeIn(200); const win = await pr; S.scene = drawMap; if (win !== false) setF(e.set); world.locked = false; return; }   // 蛟窟明雷：霜钳 + 引灯魇（R631 模型）
    const t = typeof MOB_DB !== 'undefined' && MOB_DB[e.enemy] ? e.enemy : ((window.R469 && R469.CFG[s.n] && R469.CFG[s.n].mobs.find(k => MOB_DB[k])) || 'tw_bingjia'), mk = () => { const u = makeEnemy(t, lv); u._mk = e.enemy || t; const nm = window.R627M && R627M.name(u._mk); if (nm) u.name = nm; return u; }, lv = (s.n - 2) * 3 + 2;
    await fadeOut(200); const pr = startBattle({ title: '万妖塔 · ' + s.g.name, bg: 'bg_tw' + s.n, enemies: [mk(), mk()], exp: 60 * s.n, gold: 40 * s.n }); await fadeIn(200);
    const win = await pr; S.scene = drawMap; if (win !== false) { setF(e.set); if (e.wintext) await N(e.wintext); } else if (s.g.sub) { partyRevive(.3); const p = world.player; p.x = s.g.rs[0]; p.y = s.g.rs[1]; } world.locked = false; }
  function near(name, a) { const s = SEG[name]; let best = null, bd = 1e9; for (const e of s.g.ev) if (e.k === 'story' && when(e.when)) { const d = Math.hypot(e.x - a.x, e.y - a.y); if (d < bd && d < 260) { bd = d; best = e; } } if (best) return fire(name, best); }
  async function fire(name, e) {
    const s = SEG[name]; if (!when(e.when)) return;
    if (e.req && !when(e.req)) { await N(e.hint || '（还过不去。）'); return; }
    if (e.k === 'go') { const T = e.to || 'return';
      if (T === 'return') { if (s.g.k === '1') { if (s.n > 2 && TMAPS[MN(s.n - 1, '5')]) { const p = SEG[MN(s.n - 1, '5')].g; return goMap(MN(s.n - 1, '5'), ...P(p.w / 2, p.h - 500), 'up'); } if (window.R469) return goMap(R469.MAPN(2, 'c')); } return; }
      if (T === 'next' || T === 'boss') { return goMap('wyt_f' + (s.n + 1)); }
      let tg = null, sp = e.spawn;
      if (T.startsWith('seg:')) tg = s.D.segs.find(q => q.id === T.slice(4));
      else if (T.startsWith('stage:')) { const [, st, ent] = T.split(':');
        if (s.n === 2 && +st <= 3 && window.R469) { const sp2 = sp || [2500, 400]; return goMap(R469.MAPN(2, 'abc'[+st - 1]), ...P(sp2[0], sp2[1]), 'down'); }   // 二层前三段还在 r469
        tg = s.D.segs.find(q => q.k === st); if (!tg && s.n === 2 && +st >= 6) return goMap('wyt_f3'); if (!tg) tg = s.D.segs[+st - 1]; if (tg && !sp) sp = tg.ent[ent]; }
      if (!tg) return; sp = sp || tg.rs; return goMap(MN(s.n, tg.k), ...P(sp[0], sp[1]), 'up'); }
    if (e.k === 'rope') { if (!FS().riverCrossed) { await N('绳子还卷在对岸的桩上，得先滑过河去，从北岸把它放下来。'); return; } world.locked = true; await fadeOut(220); const pl = world.player; pl.x = e.dest[0]; pl.y = e.dest[1]; for (const f of world.followers || []) { f.x = pl.x; f.y = pl.y; } world.cam = null; setF(Object.keys(e.set || {}).length ? e.set : { riverCrossed: true }); await fadeIn(220); world.locked = false; return; }   // 蛟窟冻河：沿绳渡河
    if (e.k === 'mech') { if (e.text) await N(e.text); S.flash = .5; S.flashColor = '#ffe2b0'; try { playSnd('sfx_ult', .4); } catch (er) {} await sleep(450); setF(e.set); return; }
    if (s.n === 2 && s.g.k === '7' && /^(NW|NE|SW|SE|pin)$/.test(e.id)) return deep(e);   // 蛟窟深潭：四锚
    if (s.n === 2 && s.g.k === '8' && (e.id === '入夜' || e.id === '点名')) return night(e);   // 第七夜：值夜点名
    if (e.k === 'pick') { if (e.text) for (const t of e.text.split('\n')) await N(t); else toast('拾得 ' + ({ pearl: '镇水明珠' }[e.tgt] || e.tgt || '一物'), 2000); setF(e.set); return; }
    if (e.k === 'story') { const af = e.after_flag && gv(e.after_flag);
      if (af) { if (e.after_play) for (const id of e.after_play) await line(s.n, id); else if (e.after_text) await N(e.after_text); else if (e.text) await N(e.text); return; }
      if (e.prompt) { const c = await choose(e.prompt, ['是', '再想想']); if (c !== 0) return; }
      const done = Object.keys(e.commit || {}).length && Object.keys(e.commit).every(k => gv(k) === e.commit[k]);
      const ids = done && e.rep ? e.rep : (e.play || []); if (e.text && !ids.length) await N(e.text); else if (e.text) await N(e.text);
      for (const id of ids) await line(s.n, id);
      if (e.choices && e.choices.length && !done) { const c = await choose('', e.choices.map(x => x.label)); const ch = e.choices[c] || e.choices[0]; for (const id of ch.play || []) await line(s.n, id); setF(ch.commit); }
      setF(e.commit); return; }
    if (e.k === 'text') { await N(e.text || '（一件遗物。）'); setF(e.set); return; }
    if (e.k === 'chest') { const g = 80 * s.n; S.gold = (S.gold || 0) + g; toast('打开宝箱：灵石 ' + g, 2000); setF(e.set); return; }
    if (e.k === 'npc') { const seen = FS()['seen_' + e.id], ids = seen ? (e.repeat || []) : (e.first || []); for (const id of ids) await line(s.n, id); FS()['seen_' + e.id] = true; setF(e.set); return; }
  }
  // 走进出口带就换图（rearm：进图时人在带里不算，先走出去再走进来）
  let ARM = { m: '', ok: false };
  setInterval(() => { try { const p = world.player; if (!p || world.locked || (typeof battle !== 'undefined' && battle) || (typeof dialog !== 'undefined' && dialog)) return;
    if (ARM.m !== world.mapName) { ARM = { m: world.mapName, ok: false, t: performance.now() }; }
    const s = cur(); let hit = null;
    if (s) { for (const e of s.g.ev) if (e.k === 'go' && e.rect && when(e.when)) { const [x, y, w, h] = e.rect; if (p.x > x - 20 && p.x < x + w + 20 && p.y > y - 60 && p.y < y + h + 60) hit = e; } }
    else if (world.mapName === 'wyt_f2c' && SEG.wyt2_4 && Math.abs(p.x - 2500) < 400 && p.y < 380) hit = { k: 'go', to: 'stage:4:', spawn: [2500, 3000] };   // 二层瓮城北口「断柱梯」→ 城墙之上
    if (!hit) { if (performance.now() - ARM.t > 600) ARM.ok = true; return; }
    if (!ARM.ok) return; ARM.ok = false; fire(s ? world.mapName : 'wyt2_4', hit); } catch (er) {} }, 150);
  // ---------- 蛟窟深潭：西北 / 东北 / 西南三座锚叩链听声，西北锚室取虎纹镇钉，东南空锚补封（补封后寒蛟受第四链压制，直战则完整翻池） ----------
  async function deep(e) {
    const F = FS(), SND = { NW: '高', NE: '中', SW: '低' };
    if (SND[e.id]) { await N('（叩了叩' + { NW: '西北', NE: '东北', SW: '西南' }[e.id] + '锚室的垂链。铁链一声' + SND[e.id] + '，远远从潭底应回来。）'); F['read.' + e.id] = true;
      if (F['read.NW'] && F['read.NE'] && F['read.SW'] && !F.heard3) { F.heard3 = true; await N('（三声都听过了。东南那座，始终没有应声。）'); } return; }
    if (e.id === 'pin') { if (F.pin || F.sealed || F.bossWon) { await N('（锚室里只剩空钉座。）'); return; } F.pin = true; await N('拿到了。回东南那间。'); toast('获得 虎纹镇钉', 2000); return; }
    if (e.id === 'SE') { if (F.sealed) { await N('（第四链已经绷紧，钉眼里压着虎纹镇钉。）'); return; } if (F.bossWon) { await N('（潭底已经静了。）'); return; }
      await line(2, 'Jiao_05');
      const c = await choose('东南空锚', ['用虎纹镇钉补封', '留着断口', '再看看']);
      if (c === 0) { if (!F.pin) { await N('镇钉在西北锚室，沿中道向北再往左。'); return; }
        S.flash = .6; S.flashColor = '#cfe8ff'; S.shake = 6; try { playSnd('sfx_ult', .4); } catch (er) {} await sleep(500); F.pin = false; F.sealed = true;
        await N('（镇钉压进钉眼，第四条锁链一节节绷直，潭水里传来一声闷响。）'); await line(2, 'Jiao_06'); }
      return; } }
  // ---------- 第七夜：入夜旁白，点名台前「请点名」→ 十九名虎卫依次应名「在！」 ----------
  async function night(e) { const F = FS();
    if (e.id === '入夜') { if (F.nightIn) return; F.nightIn = true; await line(2, 'B02'); await line(2, 'B03'); return; }
    await line(2, 'B04'); const c = await choose('十九个名字', ['请点名', '再走走']); if (c !== 0) return;
    world.locked = true; await line(2, 'B05');
    const gs = world.actors.filter(a => typeof a.key === 'string' && a.key.startsWith('r627npc:虎卫')).sort((a, b) => a.key.localeCompare(b.key));
    for (const g of gs) { g._say = { s: '在！', t: performance.now() }; try { playSnd('ui_click', .25); } catch (er) {} await sleep(250); }
    await sleep(900); F.nightDone = true; await line(2, 'B06'); world.locked = false; }
  // 进第七夜自动播入夜旁白
  setInterval(() => { try { if (world.mapName === 'wyt2_8' && !world.locked && !FS().nightIn && !(typeof dialog !== 'undefined' && dialog)) { const s = cur(), e = s && s.g.ev.find(q => q.id === '入夜'); if (e) fire('wyt2_8', e); } } catch (er) {} }, 800);
  // 明雷 / 首领：走近就开打
  setInterval(() => { try { const s = cur(); if (!s || world.locked || (typeof battle !== 'undefined' && battle) || (typeof dialog !== 'undefined' && dialog)) return; const p = world.player; if (!p) return;
    for (const e of s.g.ev) if ((e.k === 'fight' || e.k === 'boss') && when(e.when) && Math.hypot(p.x - e.x, p.y - e.y) < (e.r || 85) + (s.g.sub ? 90 : 0)) { fight(world.mapName, e, e.k === 'boss' || /longnv|fenyu|xuanyue/.test(e.enemy || '')); return; } } catch (er) {} }, 200);
  try { for (const z of 'abc') if (typeof MAP_ZOOM === 'object' && TMAPS['wyt_f2' + z]) MAP_ZOOM['wyt_f2' + z] = ZM; } catch (e) {}   // 二层前三段（r469）一起缩
  // 二层关城街巷 → 第七夜（虎卫值夜）、旧院内室（梅院）
  try { const Bm = TMAPS.wyt_f2b; if (Bm) for (const [k, x, y, nm, t] of [['8', 2908, 1975, '巷口', '巷子深处还亮着一点灯火，像是有人在值夜。'], ['9', 692, 2425, '梅院', '院门虚掩着，里头那间屋子许久没人住了。']]) if (SEG['wyt2_' + k]) { const [c, r] = P(x, y + 20);
      Bm.npcs.push({ key: 'none', c, r, name: nm, hidden: true, h: 110, wander: false, r469: 1, talk: async () => { const g = SEG['wyt2_' + k].g; await say('', t); return goMap('wyt2_' + k, ...P(g.rs[0], g.rs[1]), 'up'); } }); } } catch (e) {}
  // 二层外关冰池 → 蛟窟（A1 冰窟·冻河南口）
  try { const A = TMAPS.wyt_f2a; if (A && SEG.wyt2_6) { const [c, r] = P(4342, 775 + 20); A.npcs.push({ key: 'none', c, r, name: '冰池', hidden: true, h: 110, wander: false, r469: 1, talk: async () => { const g = SEG.wyt2_6.g; await say('', '冰面下有一道裂开的洞口，寒气直往上涌。'); return goMap('wyt2_6', ...P(g.rs[0], g.rs[1]), 'up'); } }); } } catch (e) {}
  // ---------- 蛟窟冻河：滑冰（冰面.json：23×3 格、每格 120、白柱挡路；从停身点朝一个方向滑，撞到冰柱 / 岸才停） ----------
  let SL = null;
  const iceOf = () => { const s = cur(); return s && s.g.ice; };
  const iceW = (I, c) => [I.origin[0] + c[0] * I.step + I.center_offset[0], I.origin[1] + c[1] * I.step + I.center_offset[1]];
  if (typeof updateMap === 'function') updateMap = (orig => function (dt) {
    try { const I = iceOf(), p = world.player;
      if (SL) { const t = (performance.now() - SL.t0) / 1000, f = t * 24 / SL.fr, n = SL.pts.length;   // 按 Codex 给的帧数滑：fr 帧走完
        const k = Math.min(n - 1, f * (n - 1)), i = Math.floor(k), u = k - i, a = SL.pts[i], b = SL.pts[Math.min(n - 1, i + 1)];
        p.x = a[0] + (b[0] - a[0]) * u; p.y = a[1] + (b[1] - a[1]) * u; p.moving = false; for (const fl of world.followers || []) { fl.x = p.x; fl.y = p.y + 6; }
        world.cam = null; if (f >= 1) { const e = SL.end; SL = null; world.locked = false; if (e[0] === I.north[0] && e[1] === I.north[1] && !FS().riverCrossed) { FS().riverCrossed = true; line(2, 'Jiao_04'); } }
        return; }
      if (I && p && !world.locked && !(typeof dialog !== 'undefined' && dialog)) {
        const st = I.stops.find(q => Math.hypot(q.world[0] - p.x, q.world[1] - p.y) < 36);
        if (st) { let dx = 0, dy = 0; const K = input.keys || {};
          if (K.ArrowLeft || K.a) dx = -1; else if (K.ArrowRight || K.d) dx = 1; else if (K.ArrowUp || K.w) dy = -1; else if (K.ArrowDown || K.s) dy = 1;
          else if (input.joy && Math.hypot(input.joy.x, input.joy.y) > .4) { if (Math.abs(input.joy.x) > Math.abs(input.joy.y)) dx = Math.sign(input.joy.x); else dy = Math.sign(input.joy.y); }
          else if (input.tapped && !input.tapped.key) { const cm = world.cam || { x: 0, y: 0 }, wx = input.tapped.x / VZ() + cm.x, wy = input.tapped.y / VZ() + cm.y, vx = wx - p.x, vy = wy - p.y; if (Math.hypot(vx, vy) > 50) { if (Math.abs(vx) > Math.abs(vy)) dx = Math.sign(vx); else dy = Math.sign(vy); input.tapped = null; } }   // 手机：点哪边就往哪边滑
          else if (world.walkTarget) { const vx = world.walkTarget.x - p.x, vy = world.walkTarget.y - p.y; if (Math.hypot(vx, vy) > 50) { if (Math.abs(vx) > Math.abs(vy)) dx = Math.sign(vx); else dy = Math.sign(vy); } }
          const ed = (dx || dy) && I.edges.find(e => e.start[0] === st.cell[0] && e.start[1] === st.cell[1] && e.direction[0] === dx && e.direction[1] === dy);
          if (ed) { world.path = null; world.walkTarget = null; world.locked = true; p.face = dx > 0 ? 'right' : dx < 0 ? 'left' : dy < 0 ? 'up' : 'down';
            SL = { pts: [st.world].concat(ed.through.map(c => iceW(I, c))), fr: ed.frames, t0: performance.now(), end: ed.end }; try { playSnd('ui_click', .3); } catch (er) {} return; } } } } catch (er) { SL = null; }
    return orig.apply(this, arguments); })(updateMap);
  window.R627 = { SEG, FS, when, applyDyn, fire };
})();
