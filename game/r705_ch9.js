// ================= R705 · 第九章「万宝谷」（原著第 64–71 章）（只进测试版）=================
// 接第八章末「一个月后 · 宗门大比」。分镜照《第一卷后段策划_1211》第三部分 9-1 ～ 9-11，系统照《技能书秘传升级系统_1211》：
//   9-1 青竹小院：林雪传话，剑尘长老叫三人去大殿（洛尘留在小院）
//   9-2 天剑大殿：剑尘长老核贡献（「历练记功」卷轴）+ 魔族一事另记 300 悬赏点 → 去万宝谷
//   9-3 万宝谷 · 谷口：石碑剑意、守谷弟子验令牌、守门长老睁眼开石门（Codex 开门帧）
//   9-4 万宝谷 · 宝库：叔祖叶擎宇、兑换清单、剧情固定兑换（云雷衣 / 天霜剑 / 玄魂丹送林雪）、云雷护腕和靴子一并给（新编）→ 宝库兑换常开（悬赏点）
//   9-5 青竹小院：云霆炼化云雷衣，领悟云雷踏影（剧情领悟、永久会）；林雪炼化天霜剑冻碎石柱
//   9-6 青竹小院：借天鹏灵力 + 玄魂丹，林雪突破引魂；云霆一句点拨，林雪一剑冻碎老树
//   9-7 洛尘出房 → 去演武广场
//   9-8 演武广场：玩家操作云霆打林雪（教学战：紫云护罩只护正面 → 云雷踏影绕后；可跳过）
//   9-9 演武广场：叶孤星打洛尘（必败战：剑气凝滞散掉、左眼一点金光、时空停滞、吞噬之力护主、一掌拍飞；洛尘这一招不弹招名）
//   9-10 赵师弟（赵鸿轩）嘲讽，云霆一道雷霆剑气劈在他脚前，吓瘫
//   9-11 回去路上洛尘宽慰 → 夜，居室，星旋先损后劝 →「第九章 · 万宝谷 完」→ 任务栏「第十章 · 青云问茶：回青竹小院见洛尘」
// 进度 S.flags.c9：0 未开始 1 去大殿 2 去万宝谷 3 进宝库 4 回小院 5 去演武广场 6 夜（居室） 7 本章完
// 地图（万宝谷两张）在 r704_wbg.js。台词初稿另导出《第九章台词_待润色_1211.md》（之后 Gemini 润色）。配音这一章先不做。
(function () {
  if (typeof TMAPS === 'undefined' || !window.R704 || !TMAPS.qingzhu_court || !TMAPS.tj_hall || !TMAPS.tj_front || !TMAPS.tj_room || window.R705) return;
  const K = window.FZ_KIT || {};
  const F = () => (S.flags || (S.flags = {}));
  const c9 = () => F().c9 || 0;
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const L = async lines => { for (const l of lines) { world.locked = true; for (let k = 0; k < 400 && (dialog || (window.IG_OPEN && IG_OPEN())); k++) await wait(50); const i = l.indexOf('：'); if (i > 0 && i < 7) await say(l.slice(0, i), l.slice(i + 1)); else await narrate(l); } };
  const snd = (n, v) => { try { playSnd(n, v == null ? 1 : v); } catch (e) {} };
  const give = (id, n = 1) => { try { addItem(id, n); } catch (e) {} };
  const take = id => { try { const b = S.hero.bag; if (b[id]) { b[id]--; if (!b[id]) delete b[id]; } } catch (e) {} };
  const goMapPx = async (id, x, y, face = 'up') => { const lk = world.locked; tileSetMap(id, x / 64 - .5, y / 64 - .8, face); S.scene = drawMap; S.hud = !busy.v; if (lk) world.locked = true; };   // 戏里换图：换图会解锁，解锁那一下别的系统（星旋送礼、引导）会插进来说话 → 原来锁着就接着锁
  const quest = q => { S.quest = q; };
  const save = () => { try { if (typeof saveGame === 'function') saveGame(); } catch (e) {} };

  // ---------------- 立绘：叔祖叶擎宇、守门长老（Codex R704 v2）----------------
  const loadP = (key, src) => { const im = new Image(); im.onload = () => { IMG[key] = im; }; im.src = src; };
  loadP('p_r704_uncle', 'r704/p_uncle.webp?v=1'); loadP('p_r704_elder', 'r704/p_elder.webp?v=1');
  SPEAKERS['叶擎宇'] = { p: 'p_r704_uncle', color: '#e8d7b0' };
  SPEAKERS['黑袍长老'] = { p: 'p_r704_uncle', color: '#e8d7b0' };
  SPEAKERS['守门长老'] = { p: 'p_r704_elder', color: '#e8d7b0' };
  try { if (typeof MEDAL_FACE !== 'undefined') { MEDAL_FACE.p_r704_uncle = { fx: .5, fy: .2, span: .36 }; MEDAL_FACE.p_r704_elder = { fx: .5, fy: .2, span: .36 }; } } catch (e) {}

  // ---------------- 洛尘：说明文字不点破真身（主会话 12-11 裁决：去掉「烛龙天赋」；双眼按原著「左眼金、右眼暗」）----------------
  const fixText = s => typeof s !== 'string' ? s : s.replace(/烛龙天赋[：:]\s*/g, '').replace(/烛龙血脉/g, '上古血脉').replace(/本体化龙，/g, '').replace(/右眼金芒/g, '左眼金芒').replace(/左眼黑月、右眼金日轮转/g, '左眼金日、右眼黑月轮转');
  function sweep() { try { const A = (typeof ALLY2_SKILLS !== 'undefined') && ALLY2_SKILLS.luochen; if (A) for (const k in A) if (A[k] && A[k].desc) A[k].desc = fixText(A[k].desc);
      const T = window.SKILL_TREE; if (T) { const walk = (o, d) => { if (!o || d > 6 || typeof o !== 'object') return; for (const k in o) { if (typeof o[k] === 'string' && /烛龙|右眼金芒/.test(o[k])) o[k] = fixText(o[k]); else if (typeof o[k] === 'object') walk(o[k], d + 1); } }; walk(T.luochen || T, 0); } } catch (e) {} }
  setTimeout(sweep, 0); setTimeout(sweep, 2500); setTimeout(sweep, 8000);
  try { const of = ctx.fillText; ctx.fillText = function (t) { if (typeof t === 'string' && t.indexOf('烛龙') >= 0) arguments[0] = fixText(t); return of.apply(this, arguments); }; } catch (e) {}

  // ---------------- 物品：万宝谷宝库兑换清单（悬赏点；系统策划 5.1 / 6.3）----------------
  const GEAR = [
    // id, 名, 部位, 五行, 需要等级, 属性, 说明
    ['w_hanyue', '寒月剑', 'weapon', 'shui', 16, { atk: 25, maxmp: 15 }, '极品灵器。剑身窄薄，出鞘时带一股寒意。宗门宝库里最便宜的一柄剑，胜在趁手。'],
    ['w_tianshuang', '天霜剑', 'weapon', 'shui', 21, { atk: 36, maxmp: 30, spd: 2 }, '下品玄器。通体冰蓝，刃上雕着一朵冰莲。剑中寒气能顺着经脉淬炼肉身——林雪在万宝谷换来的那一柄。凝霜套的兵器位，换上它套装不断。'],
    ['w_yanhuo', '焱火剑', 'weapon', 'huo', 21, { atk: 38, maxhp: 40 }, '下品玄器。剑身暗红，挥动时剑脊上流过一线火光。'],
    ['w_jinglei', '惊雷剑', 'weapon', 'huo', 21, { atk: 37, spd: 4 }, '下品玄器。剑格嵌一枚雷纹铜扣，出剑时隐隐有雷声。'],
    ['a_yunlei_wb', '云雷衣（宗门库藏）', 'armor', 'huo', 21, { def: 26, maxhp: 220, atk: 4 }, '下品玄器。深蓝衣身遍布雷电符文，和云霆那件同一个炉子出来，只是没有和云雷剑合过——给别人穿的那一件。'],
    ['w_zidianqs', '紫电青霜剑', 'weapon', 'shui', 24, { atk: 48, maxmp: 30, spd: 3 }, '中品玄器。一侧刃口凝霜，一侧缠着细细的紫电，寒雷双属。'],
    ['a_xuanwu', '玄武天罡甲', 'armor', 'tu', 25, { def: 44, maxhp: 360 }, '中品玄器。用西荒大陆的玄武石铸成，沉得像一座小山，挡在身前便是一堵墙。'],
    ['w_cangqiong', '苍穹裂星剑', 'weapon', null, 28, { atk: 62, spd: 4, maxmp: 40 }, '中品玄器。剑身里熔进了罕见的裂空石，剑意能撕开一线空间。宝库里最贵的一柄剑。'],
  ];
  const PILLS = {
    p_huihun_ling: { name: '回魂丹', cat: '丹药', price: 0, xs: 8, use: 'heal', hp: 0, mp: 9999, desc: '回满灵力。行囊里随时可服；战斗中点「道具」，出手的人灵力不到三成时先服这一颗。（不是救命的回魂续命丹）' },
    p_cuihun: { name: '淬魂丹', cat: '丹药', use: 'exp', price: 0, xs: 30, desc: '每颗增加当级修为的15%，塔六首通前限服3颗，受历练上限限制。' },
    p_shengling: { name: '生灵造化丹', cat: '丹药', price: 0, xs: 50, use: 'heal', hp: 99999, mp: 0, desc: '气血回满。行囊里随时可服；战斗中点「道具」，出手的人气血不到三成时先服这一颗。引魂境里再重的伤，一颗便好。' },
  };
  const PRICE = { q_yu: 8, w_hanyue: 10, w_tianshuang: 55, w_yanhuo: 55, w_jinglei: 60, a_yunlei_wb: 70, w_zidianqs: 230, a_xuanwu: 400, w_cangqiong: 1000 };
  function regItems() {
    if (typeof ITEM_DB === 'undefined') return;
    for (const [id, name, slot, wx, lv, st, desc] of GEAR) { if (ITEM_DB[id] && !ITEM_DB[id].r705) continue;
      ITEM_DB[id] = Object.assign({ name, slot, price: 0, xs: PRICE[id], sell: 200 + lv * 20, lvReq: lv, wx, r389: 1, r705: 1, _lv10: 1, desc: desc + '（需要 ' + lv + ' 级）' }, st);   // _lv10：这里写的已经是新等级表（一境十级）上的数字，r405 不用再换算
      if (id==='w_tianshuang') ITEM_DB[id].set389='ningshuang';
      try { if (wx && window.WX5 && WX5.GEAR) WX5.GEAR[id] = wx; } catch (e) {} }
    for (const id in PILLS) if (!ITEM_DB[id]) ITEM_DB[id] = Object.assign({ sell: 0, r705: 1 }, PILLS[id]);
  }
  regItems();
  // 秘传书（林雪、神乐的）在宝库也有：只收 100 悬赏点，不要灵石（和典籍阁二选一）
  const VAULT_BOOKS = () => { try { return Object.keys(ITEM_DB).filter(id => /^bk_(linxue|shenle)_/.test(id) && ITEM_DB[id].cat === '秘传'); } catch (e) { return []; } };
  const VAULT_IDS = () => ['q_yu', 'p_huihun_ling', 'p_cuihun', 'p_shengling', 'w_hanyue', 'w_tianshuang', 'w_yanhuo', 'w_jinglei', 'a_yunlei_wb', 'w_zidianqs', 'a_xuanwu', 'w_cangqiong', ...VAULT_BOOKS()].filter(id => ITEM_DB[id]);
  // 淬魂丹：行囊里点「使用」→ 涨一截经验
  try { if (typeof useItemOn === 'function') useItemOn = (o => function (id) { if (id !== 'p_cuihun') return o.apply(this, arguments);
      if (typeof battle !== 'undefined' && battle) { toast('战斗中不能服用', 1400); return; } const n=R854.pill();if(!n)return;take('p_cuihun');
      try { gainExp(n); } catch (e) {} snd('jingle_levelup', .8); toast('淬魂丹化开：修为 +' + n, 2200); })(useItemOn); } catch (e) {}
  // 战斗里点「道具」：出手的人气血不到三成先服生灵造化丹，灵力不到三成先服回魂丹（其余照旧：回春丹 / 大还丹 / 有人倒下时回魂续命丹）
  try { if (typeof useBattleItem === 'function') useBattleItem = (o => async function (P) { const b = battle, h = S.hero;
      const down = b && (b.heroes || []).some(u => !u.alive) && itemCount('p_huihun') > 0;
      const id = down || !P ? null : (P.hp < P.maxhp * .3 && itemCount('p_shengling') > 0) ? 'p_shengling' : (P.maxmp && P.mp < P.maxmp * .3 && P.hp >= P.maxhp * .4 && itemCount('p_huihun_ling') > 0) ? 'p_huihun_ling' : null;
      if (!id) return o.apply(this, arguments);
      take(id); const it = ITEM_DB[id];
      if (id === 'p_shengling') { const n = P.maxhp - P.hp; P.hp = P.maxhp; floatText(P.x, P.y - P.h * .7, '+' + n, '#7dff8a', 50); try { fx('fx3_burst_green', { x: P.x, y: P.y - P.h * .5, scale: 1.1 }); } catch (e) {} }
      else { const n = P.maxmp - P.mp; P.mp = P.maxmp; floatText(P.x, P.y - P.h * .7, '灵力 +' + n, '#9fd3ff', 46); try { fx('fx3_burst_light', { x: P.x, y: P.y - P.h * .5, scale: .9 }); } catch (e) {} }
      floatText(P.x, P.y - P.h - 30, it.name, '#ffe9a8', 36); snd('sfx_heal'); await sleep(700); })(useBattleItem); } catch (e) {}
  try { if (typeof useBtn === 'function') useBtn = (o => function (Lo) { const id = S.menu && S.menu.sel; if (id === 'p_cuihun' && itemCount(id)) return { x: Lo.body.x + Lo.body.w - 170, y: Lo.body.y + Lo.body.h - 92, w: 150, h: 56 }; return o.apply(this, arguments); })(useBtn); } catch (e) {}

  // 宝库兑换：用游戏现有商店（R402，行囊 / 剑炉一家）；只收悬赏点——开着时价钱临时按宝库的来（R402 里：灵石价 0、只标悬赏点的货，单价和合计直接写悬赏点）
  let VAULT_ON = false;
  async function openVault() {
    regItems(); const ids = VAULT_IDS(), bak = {};
    for (const id of ids) { const it = ITEM_DB[id]; bak[id] = [it.price, it.xs]; it.price = 0; it.xs = it.xs || (PRICE[id] || (/^bk_/.test(id) ? 100 : 0)); if (/^bk_/.test(id)) it.xs = 100; }
    VAULT_ON = true;
    try { window.__r336ShopOk = 1; await openShop(ids, '万宝谷 · 宝库'); } finally { window.__r336ShopOk = 0; VAULT_ON = false; for (const id in bak) { ITEM_DB[id].price = bak[id][0]; ITEM_DB[id].xs = bak[id][1]; } }
  }

  // ---------------- 云雷踏影：剧情领悟、永久会（系统策划 4.2）；穿齐云雷套另多一段雷影 ----------------
  if (typeof window.SET_SKILL === 'function') window.SET_SKILL = (o => function (who, id) { if (who === 'yunting' && id === 'yunlei' && F().c9_yunlei) return true; return o.apply(this, arguments); })(window.SET_SKILL);
  try { if (typeof doHeroAction === 'function') doHeroAction = (o => async function (k) { const b = battle, P = b && b.P;
      const r = await o.apply(this, arguments);
      try { if (k === 'yunlei' && P && P.ally === 'yunting' && F().c9_yunlei && window.GEAR5 && b && battle === b) { const s = GEAR5.SETS.find(x => x.id === 'yunlei'); const t = (b.enemies || []).filter(e => e.alive)[0];
          if (s && GEAR5.setState('yunting', s).on && t && !b._c9noExtra) { floatText(t.x, t.y - t.h - 50, '雷影', '#d8ccff', 34); R854.thunder(P,t); } } } catch (e) {}
      return r; })(doHeroAction); } catch (e) {}

  // ---------------- 地图上的演出：吞噬光流、冰爆、落雷、光柱、裂痕 ----------------
  const MFX = []; let STREAM = null, DARK = 0;
  tileAmbientHigh = (orig => function (T, cam, now) { orig(T, cam, now);
    if (DARK > 0) { ctx.save(); ctx.fillStyle = `rgba(10,12,30,${DARK})`; ctx.fillRect(cam.x - 50, cam.y - 50, W / VZ() + 100, H / VZ() + 100); ctx.restore(); }
    try { cloudDraw(cam, now); } catch (e) {}
    if (STREAM) { const [ax, ay] = STREAM.from(), [bx, by] = STREAM.to(); ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (let i = 0; i < 26; i++) { const k = (now * .8 + i / 26) % 1, x = ax + (bx - ax) * k + Math.sin(k * 9 + i) * 26 * (1 - k), y = ay + (by - ay) * k - Math.sin(k * Math.PI) * 70, r = 14 * (1 - k * .5);
        const g = ctx.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(${STREAM.col},.95)`); g.addColorStop(1, `rgba(${STREAM.col},0)`); ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); }
      const g2 = ctx.createRadialGradient(bx, by, 0, bx, by, 90); g2.addColorStop(0, `rgba(${STREAM.col},.5)`); g2.addColorStop(1, `rgba(${STREAM.col},0)`); ctx.fillStyle = g2; ctx.fillRect(bx - 90, by - 90, 180, 180); ctx.restore(); }
    for (let i = MFX.length - 1; i >= 0; i--) { const f = MFX[i], k = (now - f.t0) / f.dur; if (k >= 1 && !f.hold) { MFX.splice(i, 1); continue; } try { f.draw(Math.min(1, k), now); } catch (e) { MFX.splice(i, 1); } }
  })(tileAmbientHigh);
  const nowS = () => performance.now() / 1000;
  function iceBurst(x, y, R = 120) { const t0 = nowS(), shards = Array.from({ length: 22 }, (_, i) => [Math.random() * Math.PI * 2, 60 + Math.random() * R * 1.4, 4 + Math.random() * 7]);
    MFX.push({ t0, dur: 1.4, draw(k) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const a = 1 - k;
      const g = ctx.createRadialGradient(x, y - 60, 0, x, y - 60, R * (0.6 + k)); g.addColorStop(0, `rgba(220,245,255,${.85 * a})`); g.addColorStop(1, 'rgba(160,220,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - R * 2, y - 60 - R * 2, R * 4, R * 4);
      for (const [ang, d, s] of shards) { const px = x + Math.cos(ang) * d * k, py = y - 60 + Math.sin(ang) * d * k * .6 + k * k * 60; ctx.fillStyle = `rgba(230,250,255,${a})`; ctx.beginPath(); ctx.moveTo(px, py - s); ctx.lineTo(px + s * .6, py); ctx.lineTo(px, py + s); ctx.lineTo(px - s * .6, py); ctx.fill(); }
      ctx.restore(); } }); }
  // 冰封：把那件东西自己的轮廓染成冰（不是一团光），冻住片刻再碎
  const ICE = new Map();
  function iceOf(o) { try { const im = IMG[o.img]; if (!im) return null; let c = ICE.get(o.img); if (c) return c; c = document.createElement('canvas'); c.width = im.naturalWidth || im.width; c.height = im.naturalHeight || im.height; const x = c.getContext('2d'); x.drawImage(im, 0, 0); x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(0, 0, 0, c.height); g.addColorStop(0, 'rgba(240,252,255,.94)'); g.addColorStop(.6, 'rgba(176,226,255,.88)'); g.addColorStop(1, 'rgba(140,205,250,.9)'); x.fillStyle = g; x.fillRect(0, 0, c.width, c.height); ICE.set(o.img, c); return c; } catch (e) { return null; } }
  async function freeze(o, x, y, R, hold = 800) { const ic = o && iceOf(o), t0 = nowS(); snd('sfx_ice', .9);
    const fxo = { t0, dur: .5, hold: true, draw(k) { if (!ic) return; const a = Math.min(1, k * 1.3); ctx.save(); if (o.flip) { ctx.translate(o.x + o.w / 2, 0); ctx.scale(-1, 1); ctx.translate(-(o.x + o.w / 2), 0); } ctx.globalAlpha = a; ctx.drawImage(ic, o.x, o.y, o.w, o.h); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a * (.22 + .12 * Math.sin(nowS() * 10)); ctx.drawImage(ic, o.x, o.y, o.w, o.h); ctx.restore();
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y - 10, 0, x, y - 10, R * 1.1); g.addColorStop(0, `rgba(200,240,255,${.35 * a})`); g.addColorStop(1, 'rgba(200,240,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y - 6, R * 1.1, R * .4, 0, 0, 7); ctx.fill(); ctx.restore(); } };
    MFX.push(fxo); await wait(hold); const i = MFX.indexOf(fxo); if (i >= 0) MFX.splice(i, 1);
    if (o) o.alpha = 0; iceBurst(x, y, R); S.shake = 12; S.flash = .35; S.flashColor = '#e8fbff'; snd('sfx_boom', .5); }
  // 雷：宽晕、亮芯、白芯三层 + 分叉 + 落点一片光（不是一根细线）
  function bolt(x, y, col = '200,185,255', big = 1) { const t0 = nowS(), mk = (x0, y0, x1, y1, n, j) => { const pts = [[x0, y0]]; for (let i = 1; i < n; i++) { const k = i / n; pts.push([x0 + (x1 - x0) * k + (Math.random() - .5) * j, y0 + (y1 - y0) * k + (Math.random() - .5) * j * .3]); } pts.push([x1, y1]); return pts; };
    const main = mk(x + (Math.random() - .5) * 180, y - 780, x, y, 12, 70), br = []; for (let i = 3; i < 10; i += 3) { const [bx, by] = main[i]; br.push(mk(bx, by, bx + (Math.random() - .5) * 240, by + 110 + Math.random() * 90, 5, 40)); }
    MFX.push({ t0, dur: .55, draw(k) { const a = k < .18 ? 1 : 1 - (k - .18) / .82; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      const path = pts => { ctx.beginPath(); pts.forEach(([a1, b1], i) => i ? ctx.lineTo(a1, b1) : ctx.moveTo(a1, b1)); ctx.stroke(); };
      for (const [w, al, c] of [[30 * big, .14, col], [14 * big, .36, col], [6 * big, .9, col], [2.4 * big, 1, '255,255,255']]) { ctx.strokeStyle = `rgba(${c},${al * a})`; ctx.lineWidth = w; path(main); if (w < 20) { ctx.lineWidth = w * .5; for (const b of br) path(b); } }
      const g = ctx.createRadialGradient(x, y, 0, x, y, 160 * big); g.addColorStop(0, `rgba(255,255,255,${.85 * a})`); g.addColorStop(.3, `rgba(${col},${.5 * a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, 160 * big, 62 * big, 0, 0, 7); ctx.fill(); ctx.restore(); } }); }
  // 雷云：院子上空一片压下来的暗紫云，云里走电
  let CLOUD = 0;
  function cloudDraw(cam, now) { if (CLOUD <= 0) return; ctx.save(); const vw = W / VZ(), x0 = cam.x, y0 = cam.y;
    for (let i = 0; i < 7; i++) { const cx = x0 + vw * (i + .5) / 7 + Math.sin(now * .35 + i * 1.7) * 40, cy = y0 + 30 + Math.sin(now * .5 + i) * 14 + (i % 2) * 34, r = 230 + (i % 3) * 50; const g = ctx.createRadialGradient(cx, cy, 20, cx, cy, r); g.addColorStop(0, `rgba(38,30,66,${.78 * CLOUD})`); g.addColorStop(.6, `rgba(52,44,88,${.5 * CLOUD})`); g.addColorStop(1, 'rgba(52,44,88,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, cy, r, r * .42, 0, 0, 7); ctx.fill(); }
    ctx.globalCompositeOperation = 'lighter'; const fl = Math.max(0, Math.sin(now * 7.3) * Math.sin(now * 2.1)); if (fl > .55) { const cx = x0 + vw * (.2 + .6 * ((Math.floor(now * 2.1) * .37) % 1)), g = ctx.createRadialGradient(cx, y0 + 50, 0, cx, y0 + 50, 300); g.addColorStop(0, `rgba(210,195,255,${.55 * CLOUD * fl})`); g.addColorStop(1, 'rgba(210,195,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(cx, y0 + 50, 300, 110, 0, 0, 7); ctx.fill(); } ctx.restore(); }
  function pillar(x, y, col = '170,225,255', dur = 2.6) { const t0 = nowS(); MFX.push({ t0, dur, draw(k, now) { const a = Math.sin(Math.min(1, k) * Math.PI), w = 90 + 30 * Math.sin(now * 6); ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createLinearGradient(x - w, 0, x + w, 0); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(.5, `rgba(${col},${.75 * a})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.fillRect(x - w, y - 1400, w * 2, 1400);
      const r = ctx.createRadialGradient(x, y, 0, x, y, 200); r.addColorStop(0, `rgba(${col},${.6 * a})`); r.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = r; ctx.fillRect(x - 200, y - 200, 400, 400); ctx.restore(); } }); }
  function vortex(x, y, col = '150,90,220', dur = 1.6) { const t0 = nowS(); MFX.push({ t0, dur, draw(k, now) { const a = Math.sin(k * Math.PI); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(x, y); ctx.scale(1, .45);
      for (let i = 0; i < 3; i++) { ctx.strokeStyle = `rgba(${col},${.7 * a})`; ctx.lineWidth = 5; ctx.beginPath(); for (let t = 0; t < 1; t += .02) { const ang = t * 9 + now * 5 + i * 2.1, rr = t * 90; t ? ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr) : ctx.moveTo(0, 0); } ctx.stroke(); } ctx.restore(); } }); }
  let CRACK = null;
  function crack(x, y) { const segs = []; for (let i = 0; i < 7; i++) { let px = x, py = y; const ang = Math.PI * (i / 7) + Math.random() * .3 - Math.PI; const pts = [[px, py]]; for (let j = 0; j < 4; j++) { px += Math.cos(ang + (Math.random() - .5) * .8) * 26; py += Math.sin(ang + (Math.random() - .5) * .8) * 12 + 6; pts.push([px, py]); } segs.push(pts); }
    CRACK = { t0: nowS(), dur: 1, hold: true, draw() { ctx.save(); ctx.strokeStyle = 'rgba(30,20,20,.8)'; ctx.lineWidth = 3; for (const s of segs) { ctx.beginPath(); s.forEach(([a1, b1], i) => i ? ctx.lineTo(a1, b1) : ctx.moveTo(a1, b1)); ctx.stroke(); }
      const g = ctx.createRadialGradient(x, y, 0, x, y, 60); g.addColorStop(0, 'rgba(20,10,10,.55)'); g.addColorStop(1, 'rgba(20,10,10,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, 60, 22, 0, 0, 7); ctx.fill(); ctx.restore(); } }; MFX.push(CRACK); }
  const clearFx = () => { MFX.length = 0; STREAM = null; DARK = 0; CLOUD = 0; CRACK = null; };

  // ---------------- 演员：把跟随的同伴暂时换成可以走位的「演员」，演完换回去 ----------------
  const NAME = { yunting: '云霆', linxue: '林雪', luochen: '洛尘' };
  function act(key, x, y, face = 'down') { const a = addActor(key, x, y, '', '#ddd'); a.h = 108; a.face = face; return a; }
  const cast = {};
  function castOut(map) { for (const f of world.followers || []) f.hidden = true; for (const k in map) { const [x, y, face] = map[k]; cast[k] = act(PARTY_DB[k] ? PARTY_DB[k].walk : k, x, y, face); } return cast; }
  function castIn() { for (const k in cast) { world.actors = world.actors.filter(a => a !== cast[k]); delete cast[k]; }
    const p = world.player, fc = p.face || 'down', bx = fc === 'left' ? 1 : fc === 'right' ? -1 : 0, by = fc === 'up' ? 1 : fc === 'down' ? -1 : 0, T = world.map.T; world.trail = [];   // 同伴排回主角身后（和进图时一个排法），不叠在主角身上
    for (let k = 60; k >= 0; k--) { let x = p.x + bx * k * 6, y = p.y + by * k * 6; try { if (!canStand(T, x, y)) { x = p.x; y = p.y; } } catch (e) { x = p.x; y = p.y; } world.trail.push([x, y, fc]); } world.trail.reverse();
    for (const f of world.followers || []) { f.hidden = false; const q = world.trail[Math.min(world.trail.length - 1, (f.follower || 1) * 11)]; f.x = q[0]; f.y = q[1]; f.face = fc; } }
  const drop = (...as) => { world.actors = world.actors.filter(a => !as.includes(a)); };
  const mv = (a, x, y, spd = 220) => moveActor(a, x, y, spd);
  const face = (a, f) => { a.face = f; if (f === 'left') a.dir = -1; if (f === 'right') a.dir = 1; };
  async function afterimages(a, x0, y0, x1, y1, n = 12) { const ghosts = []; for (let i = 0; i < n; i++) { const k = i / (n - 1), g = act(a.key, x0 + (x1 - x0) * k + (Math.random() - .5) * 40, y0 + (y1 - y0) * k + (Math.random() - .5) * 30, a.face); g.alpha = .45; ghosts.push(g); }
    a.x = x1; a.y = y1; bolt(x0, y0 - 40); bolt(x1, y1 - 40); snd('sfx_thunder', .7); S.shake = 8;
    for (let t = 0; t < 30; t++) { for (const g of ghosts) g.alpha = Math.max(0, .45 * (1 - t / 30)); await wait(45); } drop(...ghosts); }
  async function devour(from, to, col, ms) { STREAM = { from, to, col }; snd('sfx_charge', .8); S.shake = 4; await wait(ms); STREAM = null; S.flash = .5; S.flashColor = '#f1e4ff'; }
  const top = a => () => [a.x, a.y - 60];
  const focus = (x, y) => { world.camFocus = x == null ? null : (() => [x, y + 70]); };

  // ---------------- 进图触发 ----------------
  const busy = { v: false };
  // 进图触发的戏：等过图插画收了再开演（不然标题、头几句话会被插画盖住）；镜头先对到人身上（进图第一帧镜头还没算，不对一下会停在地图左上角）
  const loadingOn = () => { try { return (window.LOADING_SHOWN && LOADING_SHOWN() > 0) || (window.MAP_LOADING && MAP_LOADING()); } catch (e) { return false; } };
  const loaded = async () => { for (let i = 0; i < 200; i++) { if (!loadingOn()) { await wait(160); if (!loadingOn()) break; } await wait(100); } };
  setTimeout(() => { try { if ((F().zm || 0) >= 6 && c9() < 7 && K.imgs) K.imgs(); } catch (e) {} }, 4000);   // 剑尘长老的地图小人（第七章那张人物图）提前下好，免得大殿那场戏开演时又弹一次载入
  const camSnap = () => { try { const T = world.map.T, p = world.player, vw = W / VZ(), vh = H / VZ(); world.cam = { x: T.mw <= vw ? (T.mw - vw) / 2 : Math.max(T.x0 || 0, Math.min(T.mw - vw, p.x - vw / 2)), y: T.mh <= vh ? (T.mh - vh) / 2 : Math.max(0, Math.min(T.mh - vh, p.y - vh * .55)) }; } catch (e) {} };
  // 进图前后常有别的系统排队说话（新档引导「左上角头像」、五行镜提示等，走 SAY_LATER）：先立刻锁住地图，让排队的不再开口；已经在说的，等它说完、安静 0.4 秒再开演——不然两段对话互相顶掉（12-11 查的「对话中断」）
  const quietNow = () => { try { return !dialog && !(typeof choice !== 'undefined' && choice) && !(typeof sysPanel !== 'undefined' && sysPanel) && !(window.IG_OPEN && IG_OPEN()) && !(window.ITEMGET_ACTIVE && ITEMGET_ACTIVE()); } catch (e) { return true; } };
  const quiet = async () => { let ok = 0; for (let i = 0; i < 600 && ok < 8; i++) { ok = quietNow() ? ok + 1 : 0; await wait(50); } };
  let lockIv = 0;
  const run = (fn, d = 450) => { if (busy.v) return; busy.v = true; world.locked = true; setTimeout(async () => { try { world.locked = true; await loaded(); await quiet(); world.locked = true; lockIv = setInterval(() => { if (busy.v && !battle) world.locked = true; }, 100); /* 别的系统（SAY_LATER 收尾）会把地图解锁：演出期间一直按住 */ S.hud = false; /* 演出时收起小地图、任务栏、队伍头像 */ if (!world.cam) camSnap(); if (world.banner) world.banner.t = 99; await fn(); } catch (e) { console.error('R705', e); } finally { clearInterval(lockIv); S.hud = true; world.locked = false; busy.v = false; if (typeof world.camFocus === 'function') world.camFocus = null; } }, d); };
  tileSetMap = (orig => function (name) { const r = orig.apply(this, arguments);
    try { if (name === 'qingzhu_court' && F().c9_wreck && c9() < 7) { const T = world.map.T; for (const o of T.objs || []) if (o.bk && ((o.id === 'route_lamp_low' && Math.abs(o.x + o.w / 2 - 617) < 6 && Math.abs(o.sy - 1160) < 6) || (o.id === 'route_bamboo_arch' && Math.abs(o.x + o.w / 2 - 1330) < 6 && Math.abs(o.sy - 780) < 6))) o.alpha = 0; }   // 石灯柱和那丛竹子被林雪拆了，本章完之前都没修好
      if (busy.skip) return r; const z = F().zm || 0;
      if (name === 'qingzhu_court' && z >= 6 && c9() === 0 && (F().fz || 0) >= 10) run(s91, 700);
      else if (name === 'tj_hall' && c9() === 1) run(s92);
      else if (name === 'wbg_gate' && c9() === 2 && !F().c9_stele) run(s93a);
      else if (name === 'wbg_vault' && c9() === 3) run(s94);
      else if (name === 'qingzhu_court' && c9() === 4) run(s95);
      else if (name === 'tj_front' && c9() === 5) run(s98);
    } catch (e) {} return r; })(tileSetMap);
  // 旧存档：第八章看完、任务还停在「制作中」的，下一次回小院就开第九章；任务栏先指过去
  setTimeout(() => { try { if ((F().zm || 0) >= 6 && !c9() && /宗门大比（后续剧情制作中）/.test(S.quest || '')) quest('第九章 · 万宝谷：回青竹小院'); } catch (e) {} }, 1800);

  // ---------------- 剧情 ----------------
  // 9-1 青竹小院：剑尘长老传话
  async function s91() {
    await wait(300); await bigTitle('第九章 · 万宝谷', '', 2200);
    const p = world.player; p.face = 'down';
    focus(p.x + 60, p.y + 20); const C = castOut({ linxue: [p.x - 90, p.y + 60, 'up'], yunting: [p.x + 90, p.y + 50, 'up'], luochen: [p.x + 200, p.y - 20, 'left'] });
    await L(['林雪：孤星，云霆。方才剑尘长老传话，叫我们三个去天剑大殿一趟。',
      '叶孤星：这个时候？',
      '林雪：这趟下山历练做过的宗门任务，长老要一件件核对记功。宗门大比之前，账总要算清楚。',
      '云霆：走吧。',
      '洛尘：你们天剑宗的事，我就不跟去凑热闹了。我在院里等你们。',
      '叶孤星：也好。客舍里的茶是新换的，自己泡。',
      '洛尘：好。']);
    await mv(C.luochen, 1700, 640, 240);
    castIn(); focus(); F().c9 = 1; F().c9_party = 1;
    S.party = ['yunting', 'linxue'].filter(k => PARTY_DB[k]); tileSetMap('qingzhu_court', p.x / 64 - .5, p.y / 64 - .8, 'down'); S.scene = drawMap; busy.v = true; setTimeout(() => { busy.v = false; }, 50);
    quest('万宝谷：随林雪、云霆去天剑大殿见剑尘长老'); save();
  }
  // 9-2 天剑大殿：剑尘长老核贡献
  async function s92() {
    const jc = K.actor ? K.actor('ly_jianchen', 845, 930, '剑尘') : act('none', 845, 930);
    const p = world.player; focus(845, 960); await mv(p, 845, 1075, 200); p.face = 'up';
    castOut({ yunting: [752, 1112, 'up'], linxue: [938, 1112, 'up'] });   // 三人站在蓝毯上、剑尘面前；殿里常驻的待命弟子 / 内门师姐在他们身后两侧
    await L(['剑尘：来了。（目光在云霆身上停了一停）云霆，你已入引魂境了？',
      '云霆：是。',
      '剑尘：伤才养好，人倒先入了引魂。这一步迈得不小。',
      '云霆：叶师弟把宗主给的玄魂丹给了我。',
      '剑尘：（笑）宗主大人还真是疼这个宝贝儿子，玄魂丹都能随手拿出来。你倒好，转手就送了人。',
      '叶孤星：云霆早一日入引魂，宗门大比便多一分把握。东西用在该用的地方，我爹不会怪我。',
      '剑尘：嗯。有担当，也分得清轻重。',
      '星旋：这老头真会说话。',
      '叶孤星：（你少插嘴。）',
      '剑尘：说正事。你们这趟下山做的宗门任务，我一件件核过了。']);
    snd('ui_open', .8);
    await showPanel('历练记功', ['叶孤星、云霆', '剿灭黑风寨 20　查出魔族踪迹 10', '调查落云谷兽乱 25　协助清剿苍月城 15', '!各记 70 悬赏点', '林雪', '清剿苍月城邪修 30　调查落云谷兽乱 25', '!记 55 悬赏点']);
    S.hero.xs = (S.hero.xs || 0) + 70;
    await L(['剑尘：魔族一事干系重大，宗主另有吩咐——再给孤星记一笔。']);
    S.hero.xs = (S.hero.xs || 0) + 300; snd('jingle_levelup', .7);
    await showPanel('宗门记功', ['魔族一事 · 另记一功', '!悬赏点 +300', '!叶孤星名下悬赏点：' + S.hero.xs, '悬赏点：宗门里换技能书、宝物用的点数。']);
    await L(['剑尘：宗门大比在即，这段日子你们就别再下山了。手上有了悬赏点，去万宝谷挑几件趁手的东西。',
      '林雪：万宝谷……弟子还从没进去过。',
      '剑尘：从演武广场西边碑台旁的山道上去。谷口有人守着，这块令牌拿去，他们自会放行。']);
    give('k_wbg_token'); await itemGet([{ icon: 'item:k_wbg_token', name: '万宝谷令牌', count: '×1', desc: ITEM_DB.k_wbg_token.desc }]);
    drop(jc); castIn(); focus(); F().c9 = 2; R854.story("merit",1700); quest('万宝谷：从后山四象剑坪东边的谷口进万宝谷'); save();
    try { R704.ensure('wbg_gate'); } catch (e) {}
  }
  try { const n = (TMAPS.tj_hall.npcs || []).find(n => /叶擎苍/.test(n.name || '')); if (n) n.cond = (o => () => c9() !== 1 && (!o || o()))(n.cond); } catch (e) {}   // 剑尘核账那一场宗主不在殿里
  if (typeof ITEM_DB !== 'undefined') ITEM_DB.k_wbg_token = { name: '万宝谷令牌', key: true, desc: '剑尘长老给的令牌，青玉为底，刻着一柄小剑。凭它进出万宝谷宗门宝库。（剧情物品）' };
  // 9-3 谷口：石碑剑意
  async function s93a() {
    F().c9_stele = 1; await wait(200); focus(760, 1480);   // 镜头带上谷口西边那块石碑（和人一起）
    await L(['山道尽头是一座幽静的深谷。谷口立着一块青石碑，「万宝谷」三个大字铁画银钩。',
      '林雪：这三个字……看久了，眉心都发紧。',
      '星旋：留下这几个字的人，剑道修为比你那个爹还要高出一截。天剑宗的老底子，比我想的厚。',
      '叶孤星：（连你都这么说。）']);
    focus(); quest('万宝谷：向守门长老出示令牌');
  }
  R704.MARK.elder = () => c9() === 2;
  R704.MARK.uncle = () => c9() === 3;
  R704.hook.stele = async () => { if (c9() < 2) return false; await L(['一块丈余高的青石碑，「万宝谷」三个大字铁画银钩。', '星旋：别盯太久。这上头的剑意，你现在还受不住。']); return true; };
  R704.hook.guard = async i => { if (c9() !== 2 || F().c9_guard) return false; await guardCheck(); return true; };
  async function guardCheck() { F().c9_guard = 1; await L(['守谷弟子：宝库重地，请出示令牌。', '叶孤星取出剑尘长老给的令牌。守谷弟子仔细看过，退开一步。', '守谷弟子：少宗主，两位师弟师妹，请。']); }
  R704.hook.elder = async () => { if (c9() !== 2) return false;
    S.hud = false; focus(1200, 690); if (world.banner) world.banner.t = 99; const pp = world.player; if (Math.hypot(pp.x - 1200, pp.y - 780) > 60) await mv(pp, 1200, 790, 200); face(pp, 'up');
    castOut({ yunting: [1110, 830, 'up'], linxue: [1290, 830, 'up'] });
    if (!F().c9_guard) await guardCheck();
    await L(['石门前，白袍老者闭目盘坐，周身气息与整座山谷融成一片。',
      '叶孤星：弟子叶孤星，奉剑尘长老之命，前来宝库兑换宝物。']);
    R704.ST.elderAwake = true; await wait(500);
    await L(['守门长老：你们就是这一次去宗门大比的十人里，最年轻的三个小家伙？',
      '林雪：是。',
      '守门长老：令牌。',
      '白袍老者接过令牌看了一眼，又递了回来。',
      '星旋：谷口刚验过一遍，到这儿又验一遍，真够麻烦的。',
      '白袍老者抬手掐了一道法诀——']);
    await R704.openGate();
    await L(['石门上的剑纹一道道亮起，中缝裂开一线灵光，向两侧缓缓推开。', '守门长老：进去吧。']);
    castIn(); focus(); S.hud = true; F().c9 = 3; quest('万宝谷：进石门，入宝库'); save(); return true; };
  // 9-4 宝库：叔祖
  async function s94() {
    const p = world.player; await wait(200);
    await L(['石门之后是一座宽敞的石殿。一排排青玉石架高低错落，架上的宝物外面都罩着一层若隐若现的灵光。',
      '林雪：好浓的灵气……']);
    focus(1036, 380); await mv(p, 1036, 452, 200); p.face = 'up';   // 12-12 宝库换 Codex v7：书案北移到 (1036,365)，人物 65px 高，站位跟着收拢
    castOut({ yunting: [966, 478, 'up'], linxue: [1106, 478, 'up'] });
    await L(['长案后，一位黑袍白发的老者放下手里的旧账，抬起头来。',
      '黑袍长老：令牌我看看。……（目光落在叶孤星脸上）你是——孤星吧？',
      '叶孤星：前辈认得我？',
      '叶擎宇：我叫叶擎宇，是你父亲的叔叔。按辈分，你该叫我一声叔祖。']);
    F().wbg_met = 1;
    await L(['叶孤星：叔祖。孤星不知叔祖守在这里，失礼了。',
      '叶擎宇：守了几十年了，外面没几个人还记得。只有你父亲，隔些日子就来坐坐，说不上三句，话头就绕到你身上。',
      '叶擎宇：从前是替你发愁。如今十八岁，引魂一重——（笑）他那眉头，总算松开了。',
      '叶擎宇：云霆、林雪，你们两个我也听说过。都是好苗子。',
      '叶擎宇：按你们记下的功，能换的都在这儿了。']);
    snd('ui_open', .8); S.flash = .4; S.flashColor = '#e8fbff';
    await showPanel('万宝谷 · 兑换清单', ['兵器　寒月剑 10　天霜剑 55　焱火剑 55', '　　　惊雷剑 60　紫电青霜剑 230', '　　　苍穹裂星剑 1000', '护甲　云雷衣 70　玄武天罡甲 400', '丹药　玄魂丹 70　生灵造化丹 50', '　　　淬魂丹 30　回魂丹 8', '（单位：悬赏点）']);
    await L(['林雪：凝霜剑当初在拍卖会上花了八千五百灵石……宗门这里，天霜剑只要五十五点。',
      '叶擎宇：宗门的东西，本就是给宗门弟子用的。',
      '云霆：护甲比兵器贵。',
      '叶擎宇：兵器坏了能换，命丢了可换不回来。护身的玄器也难炼得多，一炉能成两三件就算好的。',
      '云霆：……云雷衣。',
      '叶擎宇：好眼力。受击时引雷反击，和你背上那柄云雷剑是同一路的东西。',
      '林雪：弟子想换天霜剑。',
      '叶擎宇：寒气入剑，中剑的人灵力迟缓——配你的天剑诀正合适。孤星，你呢？',
      '叶孤星：我手里有星痕剑，身上有流云仙衣，兵器护甲都用不着。',
      '叶擎宇：（一愣）流云仙衣？你父亲连流云仙衣都给了你？（摇头笑）这孩子，嘴上一句不说，心里比谁都疼你。',
      '叶孤星：叔祖，丹药那一栏——玄魂丹，七十点？',
      '叶擎宇：不错。',
      '叶孤星：那就换一颗玄魂丹。（转身）师姐，这个给你。',
      '林雪：孤星，这太贵重了，我不能——',
      '叶孤星：你离引魂只差这一步。宗门大比，三个人都在引魂境，才有得打。',
      '林雪：……谢谢你，孤星。',
      '叶擎宇：好！够爽快，不愧是我叶家的好男儿。',
      '星旋：一个送丹，一个夸人。你们叶家人，全是冤大头。',
      '叶擎宇：对了——云雷衣原本是一炉三件，衣、护腕、靴子。拆开放了这么多年，也可惜。一并拿去吧。',
      '叶擎宇抬手一挥，库深处那道暗门里飞出三道灵光，稳稳落在三人面前。']);
    await vaultLights();
    await giveLoot();
    await L(['叶擎宇：剩下那三百点，是宗门另给孤星记的。往后想换什么，随时来找我。',
      '叶擎宇：还有——回去见了你父亲，让他有空多来看看我。我在这宝库里，着实有些寂寞。',
      '叶孤星：孤星一定把话带到。']);
    castIn(); focus(); F().c9 = 4; R854.story("vault",2000); quest('万宝谷：回青竹小院（叔祖处可随时兑换宝物）'); save();
    const k = await choose('叔祖：要不要现在就挑一样？', ['看看宝库清单（悬赏点兑换）', '先回去']);
    if (k === 0) await openVault();
  }
  // 三道灵光从库深处飞出（剧情光效）
  async function vaultLights() { const [ox, oy] = R704.VAULT_DOOR, p = world.player, tg = [[p.x - 120, p.y - 40], [p.x, p.y - 70], [p.x + 120, p.y - 40]]; snd('sfx_charge', .8);
    const t0 = nowS(); MFX.push({ t0, dur: 1.6, draw(k, now) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; tg.forEach(([tx, ty], i) => { const kk = Math.min(1, Math.max(0, k * 1.3 - i * .12)), x = ox + (tx - ox) * kk, y = oy - 60 + (ty - oy + 60) * kk - Math.sin(kk * Math.PI) * 120, r = 26 + 10 * Math.sin(now * 9 + i);
      const g = ctx.createRadialGradient(x, y, 0, x, y, r * 2.2); g.addColorStop(0, 'rgba(255,255,240,.95)'); g.addColorStop(.4, ['rgba(160,180,255,.7)', 'rgba(170,230,255,.7)', 'rgba(255,220,150,.7)'][i]); g.addColorStop(1, 'rgba(160,200,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - r * 2.2, y - r * 2.2, r * 4.4, r * 4.4); }); ctx.restore(); } });
    await wait(1700); snd('sfx_sword_ring', .7); S.flash = .5; S.flashColor = '#ffffff'; }
  // 发东西：云霆云雷衣 + 护腕 + 靴（凑齐云雷套）；林雪天霜剑；玄魂丹（转送林雪，剧情物品）
  async function giveLoot() {
    regItems(); const eq = window.allyEqOf ? allyEqOf('yunting') : null, have = id => !!(itemCount(id) || (eq && Object.values(eq).includes(id)));
    const rows = []; const alt = [];
    for (const id of ['a_yunlei', 'r_yunlei', 's_yunlei']) { if (!ITEM_DB[id]) continue; if (have(id)) { alt.push(id); continue; } if (eq) { const sl = ITEM_DB[id].slot, old = eq[sl]; if (old && old !== id) give(old); eq[sl] = id; } else give(id); rows.push({ icon: 'item:' + id, name: ITEM_DB[id].name, count: '云霆', desc: ITEM_DB[id].desc }); }
    if (alt.length) { const m = ITEM_DB.q_jing ? 'q_jing' : 'p_cuihun'; give(m, 3); rows.push({ icon: 'item:' + m, name: ITEM_DB[m].name, count: '×3', desc: '云雷套这一件云霆早就有了——叔祖改给了这个。' }); }
    try { const le = window.allyEqOf ? allyEqOf('linxue') : null; if (le) { const old = le.weapon; if (old && old !== 'w_tianshuang') give(old); le.weapon = 'w_tianshuang'; } else give('w_tianshuang'); } catch (e) { give('w_tianshuang'); }
    rows.push({ icon: 'item:w_tianshuang', name: '天霜剑', count: '林雪', desc: ITEM_DB.w_tianshuang.desc });
    give('k_xuanhun'); rows.push({ icon: 'item:k_xuanhun', name: '玄魂丹', count: '送林雪', desc: '叶孤星用七十悬赏点换来，转手送给了林雪。（剧情物品）' });
    snd('jingle_levelup', .7); await itemGet(rows, '万宝谷 · 兑换');
    S.hero.xs = Math.max(0, (S.hero.xs || 0) - 70);
    await showPanel('万宝谷 · 兑换', ['叶孤星 70 → 玄魂丹（送林雪）', '云霆 70 → 云雷衣（护腕、靴子叔祖一并给）', '林雪 55 → 天霜剑', '!叶孤星名下还剩悬赏点：' + S.hero.xs, '万宝谷宝库：以后找叔祖叶擎宇，随时用悬赏点兑换。']);
  }
  // 宝库常驻：叔祖、石架
  R704.hook.uncle = async () => { if (!F().wbg_met) return false;
    const k = await choose('叶擎宇：来了？想换点什么？', ['兑换宝物（悬赏点）', '聊几句', '告辞']);
    if (k === 0) { await openVault(); return true; }
    if (k === 1) { const T = [['叶擎宇：你父亲小时候，最爱来这宝库里转悠。每样东西都要摸一遍，摸完了还要问价钱。', '叶擎宇：（笑）问完了又换不起，就蹲在那边石架底下生闷气。'],
        ['叶擎宇：宝库里的东西，有一半是天剑宗历代弟子斩妖除魔换回来的。你们换走一件，就记得替宗门再换回一件。'],
        ['叶擎宇：悬赏点不够？去宗门接几件任务。做完了，点数自然就有了。']];
      await L(T[(F().wbg_chat = ((F().wbg_chat || 0) + 1)) % T.length]); return true; }
    return true; };
  const SHELF = {
    剑架: ['叶孤星：这几柄剑的灵光，颜色都不一样。', '叶擎宇：寒月偏冷，焱火偏烈，惊雷剑出手带麻——剑和人一样，各有各的脾气。'],
    甲架: ['叶孤星：叔祖，护身的玄器，为什么偏偏比兵器贵？', '叶擎宇：兵器炼坏了，回炉再来；护甲要扛得住引魂修士全力一击，差一丝就是一条命。炉火、材料、手艺，样样都要多一倍。'],
    丹架: ['叶孤星：玄魂丹、淬魂丹、生灵造化丹……', '叶擎宇：玄魂丹破境，淬魂丹长修为，生灵造化丹是救命的。回魂丹最便宜——斗法打到一半灵力见底时，你就知道它有多贵了。'],
    矿架: ['叶孤星：这些矿石，好些我连名字都叫不出来。', '叶擎宇：大多是西荒大陆来的。那边矿多，人也乱，高阶玄器的材料，十有八九出在那里。'],
    简书架: ['叶孤星：这些竹简和古卷……', '叶擎宇：天剑宗历代斩妖收回来的妖族古卷。有些字连我也认不全，你那位姓洛的朋友，说不定看得懂。'],
    法器架: ['叶孤星：星盘，宝镜……这些也能换？', '叶擎宇：能。只是这一架的东西，得等你们修为再高些才用得上。'],
    苍穹裂星剑: ['叶孤星：这一柄，独独罩着一层星光。', '叶擎宇：苍穹裂星剑。剑里熔了一块裂空石，配上天剑诀的点星、杀星，剑意能跨过一小段空间直接落在人身上。', '叶擎宇：所以它值一千悬赏点。（笑）放在这儿，就是给你们这些小家伙看着眼馋的。', '星旋：东西是好东西，就是你换不起。'],
  };
  R704.hook.shelf = async n => { const t = SHELF[n]; if (!t) return false; if (!F().wbg_met) { await L(['青玉石架上的宝物外面罩着一层若隐若现的灵光。']); return true; } await L(t); return true; };

  // 9-5 / 9-6 / 9-7 青竹小院
  const objAt = (id, x, y) => { try { return (world.map.T.objs || []).find(o => o.bk && o.id === id && Math.abs(o.x + o.w / 2 - x) < 6 && Math.abs(o.sy - y) < 6); } catch (e) { return null; } };
  // 12-11 重排站位：原来四个人挤在院子最南边栏杆前，人在对话框上沿、石灯柱和老竹都在镜头外，冻碎时看不到 →
  //   挪到小池西边那片草坪：云霆盘坐正中，叶孤星在他南边、林雪在他西边（离石灯柱一个身位）；冻石灯柱、冻老竹前镜头先转过去，
  //   林雪出剑时有一道冰蓝剑气从她剑上飞到目标；云雷剑出鞘悬在云霆头顶（剑形光 + 电弧），合鸣时剑落回鞘。
  // 12-12：云霆原来站在 (900,1060)——落在小池那张图（脚底线 1156）的范围里，被池子盖住、整场看不见人只见剑 → 挪到池西边石径 (800,1055)，林雪跟着往西让一个身位
  const YT0 = [800, 1055], P0 = [905, 1190], LX0 = [705, 1080], YT_DASH = [1235, 868], ROC_TOP = [1560, 1215];
  async function s95() {
    try { await R704.fxLoad('sword'); } catch (e) {}   // 云雷剑光图集先下好
    await wait(200); SET_TOD('');
    busy.skip = true; await goMapPx('qingzhu_court', P0[0], P0[1], 'up'); busy.skip = false; S.hud = false; if (world.banner) world.banner.t = 99; await wait(100);
    const p = world.player;   // 换过图，主角是新的对象：这之后才取
    camSnap(); focus(900, 1010); const C = castOut({ yunting: [YT0[0], YT0[1], 'down'], linxue: [LX0[0], LX0[1], 'right'] });
    face(p, 'up');
    await L(['回到青竹小院，云霆二话不说，在院中盘膝坐下，开始炼化云雷衣。']);
    const y = C.yunting;
    for (let i = 0; i <= 20; i++) { DARK = i / 20 * .42; CLOUD = i / 20; await wait(40); }
    const sw = floatSword(y); bolt(y.x, y.y); snd('sfx_thunder', .8); S.shake = 8;
    await L(['深蓝衣身上的雷纹一道道亮起。他背后的云雷剑忽然自行出鞘，悬在半空，与衣上的雷光遥相呼应——院子上空，聚起一片雷云。']);
    for (let i = 0; i < 4; i++) { bolt(y.x + (Math.random() - .5) * 70, y.y, undefined, .8 + i * .12); snd('sfx_thunder', .6); S.shake = 6; S.flash = .25; S.flashColor = '#e6dcff'; await wait(420); }
    await L(['星旋：同一炉火里出来的东西。剑和衣本是一套，合在一起，威力顶得上一件中品玄器。',
      '叶孤星：（难怪叔祖非要把护腕和靴子一并塞给他。）']);
    sw.drop = nowS(); bolt(y.x, y.y, undefined, 1.5); S.flash = 1; S.flashColor = '#ece4ff'; snd('sfx_boom', .8); S.shake = 16;
    for (let i = 20; i >= 0; i--) { DARK = i / 20 * .42; CLOUD = i / 20; await wait(30); } sw.kill = 1;
    F().c9_yunlei = 1; await bigTitle('云雷套装 · 合鸣', '领悟 · 云雷踏影', 2200);
    focus(1060, 960); face(y, 'right'); await wait(500);
    await afterimages(y, YT0[0], YT0[1], YT_DASH[0], YT_DASH[1], 13);   // 一闪到池子北岸
    face(y, 'down');
    await L(['云霆的身影一闪，下一刻已站在院子另一头。原地留下十几道雷光残影，过了好一会儿才散。',
      '叶孤星：你这……比天鹏还快？',
      '云霆：试过。快一点。',
      '银翼天鹏把脑袋往翅膀底下埋了埋。']);
    await afterimages(y, YT_DASH[0], YT_DASH[1], YT0[0] + 120, YT0[1] + 20, 9); face(y, 'left');
    const lx = C.linxue; focus(760, 1030); face(lx, 'left');
    await L(['林雪也拔出天霜剑。剑身通体冰蓝，刃上雕着一朵冰莲。她以灵力缓缓炼化，随手一剑挥出——']);
    const pil = objAt('route_lamp_low', 617, 1160);
    await iceBeam([lx.x - 30, lx.y - 60], [617, 1100], 380);
    S.flash = .4; S.flashColor = '#dff6ff'; await freeze(pil, 617, 1160, 90, 900); F().c9_wreck = 1;
    face(lx, 'right'); focus(880, 1040);
    await L(['院边那根石灯柱眨眼间裹上一层白霜，「咔」的一声，碎成了一地冰屑。',
      '叶孤星：师姐，你刚拿到剑就拆我家？',
      '林雪：（脸一红）……手滑了。',
      '林雪：天霜剑的寒气顺着经脉走了一圈，肉身像被淬过一遍。……好像，到了引魂一重。',
      '叶孤星：肉身先到了，修为还卡在凝丹九重。（看了云霆一眼）',
      '云霆：嗯。',
      '叶孤星吹响天鹏骨哨。院角的银翼天鹏抖了抖翅膀，抬起头来。']);
    focus(1180, 1040);
    await L(['银翼天鹏：你们两个……又要吞我？',
      '叶孤星：给我师姐提一提修为，吞不干你。',
      '银翼天鹏：……算了。认命了。']);
    await devour(() => ROC_TOP, top(p), '200,170,255', 1500);
    STREAM = { from: () => ROC_TOP, to: top(y), col: '255,230,150' }; await wait(1200);
    focus(880, 1040);
    STREAM = { from: top(p), to: top(lx), col: '170,220,255' }; await wait(1000); STREAM = { from: top(y), to: top(lx), col: '170,220,255' }; await wait(1000); STREAM = null;
    S.flash = .8; S.flashColor = '#dff3ff'; S.shake = 10; snd('sfx_ice', .8);
    await L(['两人掌心各起一道吞噬漩涡，从天鹏身上抽出灵力，炼化之后缓缓渡入林雪体内——凝丹九重中期、后期……巅峰。',
      '叶孤星：师姐，玄魂丹。']);
    take('k_xuanhun');
    await L(['林雪服下玄魂丹，盘膝运转天剑诀。识海深处，一道冰蓝色的剑魂之影缓缓凝成——']);
    pillar(lx.x, lx.y, '170,225,255', 2.8); S.flash = 1; S.flashColor = '#dff6ff'; S.shake = 22; snd('sfx_thunder', .8); await wait(600); snd('sfx_sword_ring', 1);
    await bigTitle('引魂境', '林雪 · 剑魂之影', 1800);
    F().c9_linxue_yh = 1;
    await L(['林雪：……引魂境。',
      '林雪趁热打铁，想把刚凝成的剑魂融进杀星。剑意凝到剑尖，却在最后一刻散了；再试一次，又散了。',
      '林雪：每到最后一下，剑意就收不住。',
      '云霆：别往剑尖堆灵力。让剑意跟着杀星落下的那一下走。',
      '林雪：……跟着落下的那一下。']);
    focus(1060, 900); face(lx, 'right'); await wait(900);
    await narrate('她闭上眼，收剑，再出——');
    const bam = objAt('route_bamboo_arch', 1330, 780);
    await iceBeam([lx.x + 30, lx.y - 70], [1330, 720], 520, 1.4);
    S.flash = .9; S.flashColor = '#e8fbff'; pillar(1330, 770, '190,235,255', 1.1); S.shake = 14; await freeze(bam, 1330, 770, 170, 1100); S.shake = 18;
    await L(['冰蓝剑芒如杀星坠落。池对岸那丛老竹瞬间冻成一座冰雕，随即「哗啦」一声，碎了满地。', '林雪：……成了。']);
    focus(880, 1040); face(lx, 'right');
    await L(['星旋：当初让她吞邪修的灵力，她死活不肯；现在倒好，天鹏都快被你们吸成小鸡崽了。',
      '叶孤星：（少说两句。）',
      '叶孤星：师姐，院子快被你拆光了，记得赔。',
      '林雪：（红了脸）下次……一定注意。']);
    // 9-7 洛尘出房（东边客舍）
    focus(1100, 1040);
    const lc = act(PARTY_DB.luochen ? PARTY_DB.luochen.walk : 'w_luochen', 1716, 1140, 'left'); await mv(lc, 1100, 1190, 220); face(lc, 'left');
    await L(['洛尘：这一剑，引魂五重也未必接得下。',
      '叶孤星：再夸她，她要把我整个院子都拆了。',
      '洛尘：你们天剑宗的弟子，平日都在哪里切磋？',
      '林雪：演武广场。中间那片青石地四周有护阵，打得再狠也伤不到外头。',
      '云霆：师姐，去试试？',
      '林雪：（一怔，随即点头）好。']);
    drop(lc); clearFx(); focus(); S.party = ['yunting', 'linxue', 'luochen'].filter(k => PARTY_DB[k]); for (const k of S.party) joinParty(k);
    for (const k in cast) delete cast[k];
    busy.skip = true; tileSetMap('qingzhu_court', p.x / 64 - .5, p.y / 64 - .8, 'down'); busy.skip = false; S.scene = drawMap;
    F().c9 = 5; quest('万宝谷：去演武广场 · 看云霆和林雪切磋'); save();
  }
  // 云雷剑出鞘悬空：一柄剑形的光（剑身、剑格、剑柄）在云霆头顶上下浮动，剑身上走电弧；合鸣那一下落回鞘里
  // 12-12：换成 Codex R704 v6 云雷剑光（36 帧出鞘 → 末帧悬停；剑鞘固定，鞘口在原格 (160,306)）。图集没下到时退回原来的代码剑形光
  const SW_W = 120;   // 画出来的宽度（原格 320 宽 → 连鞘全长约 170，人物 108 高）
  function floatSword(a) { const o = { t0: nowS(), hold: true, drop: 0, kill: 0, dur: 1 }; try { R704.fxLoad('sword'); } catch (e) {}
    o.draw = (k, now) => { if (o.kill) { const i = MFX.indexOf(o); if (i >= 0) MFX.splice(i, 1); return; }
      const dn = o.drop ? Math.min(1, (now - o.drop) / .35) : 0, al = 1 - dn; if (al <= 0) return;
      const n = Math.min(35, Math.floor((now - o.t0) * 24)), bob = n >= 35 ? Math.sin((now - o.t0) * 2.2) * 3 : 0;
      const x = a.x + 46, y = a.y - 96 + bob;   // 鞘口：云霆身后右上方，剑鞘下端在他肩头高度
      if (window.R704 && R704.fxDraw && R704.fxDraw('sword', n, x, y, SW_W, .5, 306 / 492, al, .9)) {
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, y - 50, 0, x, y - 50, 90); g.addColorStop(0, `rgba(170,190,255,${.22 * al * Math.min(1, n / 12)})`); g.addColorStop(1, 'rgba(170,190,255,0)'); ctx.fillStyle = g; ctx.fillRect(x - 90, y - 140, 180, 180); ctx.restore(); return; }
      const up = Math.min(1, (now - o.t0) / .6), x0 = a.x, y0 = a.y - 120 - 40 * up * (1 - dn) + Math.sin(now * 2.2) * 6, L2 = 118, al2 = up * al;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      for (const [w, c, aa] of [[16, '170,150,255', .25], [7, '210,200,255', .6], [3, '255,255,255', .95]]) { ctx.strokeStyle = `rgba(${c},${aa * al2})`; ctx.lineWidth = w; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x0, y0 - L2 * .62); ctx.lineTo(x0, y0 + L2 * .38); ctx.stroke(); }
      ctx.restore(); };
    MFX.push(o); return o; }
  // 冰蓝剑气：从林雪剑上飞向目标（亮芯 + 拖尾 + 沿途冰屑）
  async function iceBeam(from, to, ms = 400, big = 1) { const t0 = nowS(), dur = ms / 1000; snd('sfx_sword_ring', .8);
    MFX.push({ t0, dur: dur + .35, draw(k, now) { const kk = Math.min(1, (now - t0) / dur), fade = kk < 1 ? 1 : Math.max(0, 1 - (now - t0 - dur) / .35);
      const hx = from[0] + (to[0] - from[0]) * kk, hy = from[1] + (to[1] - from[1]) * kk, tk = Math.max(0, kk - .35), tx = from[0] + (to[0] - from[0]) * tk, ty = from[1] + (to[1] - from[1]) * tk;
      ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.lineCap = 'round';
      for (const [w, c, a] of [[34 * big, '150,210,255', .22], [14 * big, '190,235,255', .55], [5 * big, '255,255,255', .95]]) { const g = ctx.createLinearGradient(tx, ty, hx, hy); g.addColorStop(0, `rgba(${c},0)`); g.addColorStop(1, `rgba(${c},${a * fade})`); ctx.strokeStyle = g; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(tx, ty); ctx.lineTo(hx, hy); ctx.stroke(); }
      const r = 40 * big, g2 = ctx.createRadialGradient(hx, hy, 0, hx, hy, r); g2.addColorStop(0, `rgba(255,255,255,${fade})`); g2.addColorStop(.4, `rgba(170,225,255,${.6 * fade})`); g2.addColorStop(1, 'rgba(170,225,255,0)'); ctx.fillStyle = g2; ctx.fillRect(hx - r, hy - r, r * 2, r * 2);
      for (let i = 0; i < 10; i++) { const q = Math.max(0, kk - i * .05), sx = from[0] + (to[0] - from[0]) * q + Math.sin(i * 7.3) * 14, sy = from[1] + (to[1] - from[1]) * q + Math.cos(i * 5.1) * 12 + i * 2; ctx.fillStyle = `rgba(230,250,255,${.7 * fade * (1 - i / 10)})`; ctx.fillRect(sx - 2, sy - 2, 4, 4); }
      ctx.restore(); } });
    await wait(ms); }
  // 9-8 ～ 9-11 演武广场
  // 场地：祖师像和青铜鼎南边、山门牌楼屋脊北边那一片白玉地（y 1530～1670；再往南就被牌楼的屋顶盖住了，正中 x 1700～1880 是屋脊的剑徽）
  const CROWD = [['c_d1', 1392, 1575, '外门弟子'], ['c_a3', 1445, 1655, '内门弟子'], ['c_d3', 1512, 1668, '女弟子'], ['c_b3', 1376, 1640, '杂役'],
    ['c_d4', 2120, 1575, '女弟子'], ['c_a2', 2078, 1652, '胖师兄'], ['c_d6', 2012, 1668, '外门弟子'], ['c_a5', 2160, 1632, '持剑女弟子']];
  let crowd = [];
  function crowdIn() { crowd = CROWD.map(([k, x, y, n]) => { const a = act(k, x, y, x < 1790 ? 'right' : 'left'); a.dir = x < 1790 ? 1 : -1; a.name = n; try { if (typeof CROWD_H !== 'undefined' && CROWD_H[k]) a.h = 108 * CROWD_H[k]; } catch (e) {} return a; }); }
  const bub = async (i, t, ms = 1500) => { const a = crowd[i]; if (!a) return; try { if (window.BUB) await BUB.say(a, t, { ms, h: 116 }); else toast(t, ms); } catch (e) {} };
  const mapBgm = () => { setTimeout(() => { try { if (!battle && world.map) playBgm('bgm_shanmen', true); } catch (e) {} }, 300); };
  const A1 = [1650, 1605], A2 = [1930, 1605];   // 两个对手的站位
  async function s98() {
    await fadeOut(300); await goMapPx('tj_front', 1568, 1532, 'right'); if (world.banner) world.banner.t = 99; const p = world.player; camSnap(); crowdIn();
    const C = castOut({ linxue: [A1[0], A1[1], 'right'], yunting: [A2[0], A2[1], 'left'], luochen: [2026, 1532, 'left'] });
    focus(1790, 1470); await wait(60); await fadeIn(400);   // 镜头往北抬一点：南边山门牌楼的大屋顶别占半个画面
    await L(['听说云霆师兄和林师姐要在演武广场切磋，不到一盏茶的工夫，四周就围满了弟子。']);
    bub(0, '两个引魂境！这可是头一回！', 1400); await wait(500); bub(5, '我押云霆师兄。', 1400); await wait(500); await bub(2, '我押林师姐！', 1400); await bub(6, '让一让，让一让，我看不见了！', 1300);
    await L(['林雪：云霆，请赐教。', '云霆：师姐请。']);
    const k = await choose('这一场由你来操作云霆。', ['亲自上阵（教学：云雷踏影）', '跳过，直接看结果']);
    if (k === 0) { await sparLin(); S.scene = drawMap; mapBgm(); await wait(200); }
    else { await L(['两人先硬拼了两记杀星、一记群星，林雪身上的紫云天罗甲泛起紫光，把余劲尽数挡下。', '云霆忽然化作一道雷光残影——再出现时，已在林雪身后。']); face(C.yunting, 'left'); await afterimages(C.yunting, A2[0], A2[1], A1[0] - 90, A1[1], 10); face(C.yunting, 'right'); S.flash = .7; S.flashColor = '#e6deff'; snd('sfx_hit', 1); await wait(500); face(C.yunting, 'right'); await afterimages(C.yunting, A1[0] - 90, A1[1], A2[0], A2[1], 6); }
    face(C.yunting, 'left'); face(C.linxue, 'right');
    await L(['林雪：我输了。你这速度，也太吓人了。', '云霆：若只拼剑招，师姐不弱于我。', '林雪：胜就是胜。（收剑行礼）']);
    bub(1, '那是什么身法？人影都看不清！', 1500); await bub(4, '云霆师兄这是要拿大比头名啊。', 1500);
    // 9-9
    await Promise.all([mv(C.linxue, 1575, 1650, 200), mv(C.yunting, 2000, 1640, 200)]); face(C.linxue, 'right'); face(C.yunting, 'left');
    await Promise.all([mv(p, A1[0], A1[1], 200), mv(C.luochen, A2[0], A2[1], 200)]); face(p, 'right'); face(C.luochen, 'left');
    await L(['叶孤星：看得我手痒。洛尘，过两招？', '洛尘：你都开口了，我再推辞，岂不是不给面子。']);
    bub(7, '少宗主和那位洛公子？', 1300); await bub(3, '……那人是谁？', 1200);
    await sparLuo();
    S.scene = drawMap; mapBgm(); await wait(100);
    // 一掌拍飞：地图上补一下落地
    p.x = 1556; p.y = 1612; face(p, 'right'); S.shake = 22; snd('sfx_boom', .9); dust(p.x, p.y);
    await L(['叶孤星倒飞出去数丈，重重摔在青石地上，一口血喷了出来。']);
    await say('林雪·惊', '孤星！');
    await Promise.all([mv(C.linxue, 1500, 1600, 320), mv(C.yunting, 1620, 1655, 320)]); face(C.linxue, 'right'); face(C.yunting, 'left');
    C.luochen.alpha = 0; await wait(200); C.luochen.x = 1660; C.luochen.y = 1600; C.luochen.alpha = 1; face(C.luochen, 'left'); snd('sfx_wind', .6);
    await L(['洛尘：下手没控制好。你没事吧？',
      '叶孤星·伤：（擦掉嘴角的血）……没事。',
      '林雪：洛尘公子，刚才那是什么神通？孤星的剑气停在你身前，像是……陷进了泥里。',
      '洛尘：前些年偶然领悟了一点时空之力，算不得什么神通。',
      '星旋：……这不是悟出来的。这是某种上古妖族与生俱来的天赋神通。',
      '叶孤星：（上古妖族……）']);
    // 9-10 赵师弟
    const zh = act('w_zhao', 2090, 1600, 'left'); zh.name = '赵师弟'; zh.dir = -1;
    await L(['人群里挤出一个圆滚滚的身影。']);
    await mv(zh, 1940, 1632, 160); face(zh, 'left');
    await L(['赵师弟：哟，堂堂天才少宗主，也有被人一掌拍飞的时候？',
      '赵师弟：前些日子测灵碑前不是威风得很吗？我看这回宗门大比啊——']);
    await say('林雪·怒', '赵鸿轩，你说话注意点！');
    await say('赵师弟', '怎么，我说错了？大家伙可都看见了——');
    face(C.yunting, 'right'); bolt(zh.x - 46, zh.y + 8, '215,200,255', 1.1); crack(zh.x - 46, zh.y + 14); S.flash = 1; S.flashColor = '#efe8ff'; S.shake = 26; snd('sfx_thunder', 1); await wait(200); snd('sfx_boom', .8);
    await L(['一道雷霆剑气擦着赵鸿轩的鞋尖劈下，青石板炸开一道焦黑的裂口。']);
    await say('云霆·怒', '再废话一句，我就废了你。');
    zh.h = 82; zh.y += 8; S.shake = 6;
    await L(['赵鸿轩两腿一软，一屁股瘫坐在地上，脸色煞白。',
      '赵师弟：我、我错了……云霆师兄，我嘴贱，我这就走、这就走！']);
    zh.h = 108; zh.y -= 8; face(zh, 'right'); zh.dir = 1; await mv(zh, 2190, 1590, 400); drop(zh);
    bub(2, '哈哈哈哈！', 1100); bub(5, '活该！', 1100); await bub(1, '仗着家里有人就到处嚼舌根，早该有人治治他。', 1600);
    await L(['云霆：别理这种人。', '叶孤星：我还不至于跟他计较。']);
    await fadeOut(600); drop(...crowd); crowd = []; castIn(); clearFx(); focus();
    // 9-11 回去的路上 → 夜
    await L(['回去的路上——',
      '洛尘：你不会真往心里去了吧？',
      '叶孤星：介意倒说不上。只是在想，修了这么久，连你一招都接不住。',
      '洛尘：（拍了拍他的肩）论年纪，我比你大了不少，多修了多少年头，自己都数不清。你这个岁数走到这一步，已经够快了。',
      '叶孤星：……拿年纪压人，这我可没法还嘴。',
      '洛尘：（笑）那就别还。回去歇着吧。']);
    F().c9 = 6; S.party = ['yunting', 'linxue', 'luochen'].filter(k => PARTY_DB[k]);
    await s911();
  }
  // 落地扬尘（白玉地上一圈灰白的气浪）
  function dust(x, y) { const t0 = nowS(); MFX.push({ t0, dur: .9, draw(k) { const a = 1 - k; ctx.save(); for (let i = 0; i < 9; i++) { const ang = i / 9 * Math.PI * 2, r = 20 + k * 90, px = x + Math.cos(ang) * r, py = y + Math.sin(ang) * r * .35 - k * 10; const g = ctx.createRadialGradient(px, py, 0, px, py, 30 + k * 26); g.addColorStop(0, `rgba(235,232,222,${.5 * a})`); g.addColorStop(1, 'rgba(235,232,222,0)'); ctx.fillStyle = g; ctx.fillRect(px - 60, py - 60, 120, 120); } ctx.restore(); } }); }
  async function s911() {
    SET_TOD('night'); busy.skip = true; await goMapPx('tj_room', 560, 600, 'down'); busy.skip = false; if (world.banner) world.banner.t = 99;
    for (const f of world.followers || []) f.hidden = true;
    const xx = act('w_xingxuan', 760, 470, 'left'); xx.alpha = .92; focus(640, 480);
    await fadeIn(700);
    await L(['夜深了。叶孤星躺在床上，翻来覆去，怎么也睡不着。',
      '星旋：怎么，被人一掌拍飞，脸还疼呢？',
      '叶孤星：……你就不能说点好听的？',
      '星旋：好听的也有。那个洛尘，修为是引魂四重巅峰，可今天用的不是功法，是上古妖族血脉里带出来的天赋神通。你挡不住，不丢人。',
      '星旋：再说了，这家伙看着年轻，其实就是个老货。你跟一个不知道活了多少年的老家伙比，比什么？',
      '叶孤星：……',
      '星旋：输一次是好事。省得你一路突破得太顺，真以为自己天下无敌了。',
      '叶孤星：这点挫折，还压不垮我。',
      '叶孤星翻身坐起，盘膝运转九曜剑典。识海之中，三颗星曜静静流转，比白日更亮了几分。']);
    drop(xx); focus(); await fadeOut(700);
    await bigTitle('第九章 · 万宝谷', '完', 2400);
    F().c9 = 7; R854.story("c9",3000); quest('第十章 · 青云问茶：回青竹小院见洛尘'); SET_TOD('');
    busy.skip = true; await goMapPx('qingzhu_court', 1088, 700, 'down'); busy.skip = false; await fadeIn(500); save();
  }

  // ---------------- 9-8 教学战：玩家操作云霆 vs 林雪 ----------------
  function mirror(src, key) { try { const im = IMG[src]; if (!im || !(im.naturalWidth || im.width)) return null; if (IMG[key] && IMG[key]._src === im) return key; const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.translate(w, 0); x.scale(-1, 1); x.drawImage(im, 0, 0); c._src = im; c.complete = true; c.naturalWidth = w; c.naturalHeight = h; IMG[key] = c; return key; } catch (e) { return null; } }
  let SPAR = null;   // 当前这场切磋的状态
  // 切磋的收场：不走结算链（不弹「战斗胜利」、不发经验灵石）。不能在行动收尾（afterAct）里直接收——它后面还要查敌人
  function sparEnd(b) { setTimeout(async () => { try { if (!b || b._c9done || battle !== b) return; b._c9done = 1; b.state = 'end'; await sleep(450); if (battle === b) { battle = null; try { b.res('spar'); } catch (e) {} } } catch (e) { console.error('R705 sparEnd', e); } }, 0); }
  const ZY = { draw(b) { const e = SPAR && SPAR.foe; if (!e || !e.alive || !SPAR.zy) return; const now = performance.now() / 1000; ctx.save(); ctx.globalCompositeOperation = 'lighter';
      const x = e.x + 64, y = e.y - e.h * .5, rx = 78, ry = e.h * .66, a = .5 + .14 * Math.sin(now * 3), hit = Math.max(0, 1 - (now - (SPAR.zyHit || -9)) * 2.2);
      const g = ctx.createRadialGradient(x + 20, y, 6, x - 10, y, ry); g.addColorStop(0, `rgba(215,170,255,${.06 + hit * .3})`); g.addColorStop(.72, `rgba(180,120,255,${a * .34 + hit * .3})`); g.addColorStop(1, 'rgba(160,100,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, -Math.PI / 2, Math.PI / 2); ctx.fill();
      for (const [w, al] of [[16, .16], [7, .42], [2.6, .95]]) { ctx.strokeStyle = `rgba(${w < 4 ? '250,235,255' : '200,150,255'},${Math.min(1, al * (a + .5 + hit))})`; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, -Math.PI / 2, Math.PI / 2); ctx.stroke(); }
      for (let i = 0; i < 5; i++) { const t = ((now * .35 + i / 5) % 1), ang = -Math.PI / 2 + t * Math.PI, px = x + Math.cos(ang) * rx, py = y + Math.sin(ang) * ry, r = 16; const g2 = ctx.createRadialGradient(px, py, 0, px, py, r); g2.addColorStop(0, 'rgba(255,240,255,.9)'); g2.addColorStop(1, 'rgba(210,160,255,0)'); ctx.fillStyle = g2; ctx.fillRect(px - r, py - r, r * 2, r * 2); }
      ctx.restore(); } };
  drawBattle = (o => function () { o.apply(this, arguments); try { if (SPAR && battle && SPAR.b === battle) { if (SPAR.kind === 'lin') ZY.draw(battle); if (SPAR.overlay) SPAR.overlay(); } } catch (e) {} })(drawBattle);
  applyDamage = (o => function (t, d, crit, opts) { const S2 = SPAR, b = battle;
    if (S2 && b && S2.b === b && t) {
      if (S2.kind === 'lin') {
        if (t === S2.foe) { const behind = S2.behind > 0; if (S2.zy && !behind) { d = Math.max(1, Math.round(d * .2)); crit = false; S2.zyHit = performance.now() / 1000; floatText(t.x + 60, t.y - t.h - 30, '紫云护罩', '#d8b4ff', 34); }
          else if (behind && !S2.hitThisAct) { S2.hitThisAct = 1; S2.back++; floatText(t.x, t.y - t.h - 70, '身后出剑', '#e8e0ff', 36); } }
        if (t.side === 'hero') { const floor = Math.round(t.maxhp * .3); if (t.hp - d < floor) d = Math.max(0, t.hp - floor); if (d <= 0) { floatText(t.x, t.y - t.h * .7, '闪', '#cfe0ff', 34); return; } }
      }
      if (S2.kind === 'luo') {
        if (t === S2.foe) { S2.stopped = (S2.stopped || 0) + 1; floatText(t.x + rand(-20, 20), t.y - t.h * .7, '凝滞', '#c9c4d8', 40); S.shake = 0; return; }
      }
    }
    return o.apply(this, arguments); })(applyDamage);
  doHeroAction = (o => async function (k) { const S2 = SPAR, b = battle;
    if (S2 && b && S2.b === b) { S2.hitThisAct = 0; if (S2.kind === 'lin' && k === 'yunlei') S2.behind = 2; S2.lastK = k; }
    return o.apply(this, arguments); })(doHeroAction);
  async function sparLin() {
    regItems(); F().c9_yunlei = 1;
    const st = allyStats('yunting'), a0 = allyState('yunting'); a0.hp = st.maxhp; a0.mp = st.maxmp;
    const key = mirror('b_linxue', 'e_linxue_spar') || 'b_linxue';
    const foe = { name: '林雪', key, hp: Math.round(st.atk * 11), maxhp: Math.round(st.atk * 11), atk: Math.round(st.def + st.maxhp * .1), def: Math.round(st.atk * .35), spd: Math.max(8, st.spd - 2), h: 236, color: '#cfefff', fxColor: '#cfefff', slot: [330, 600], wx: 'shui' };
    let turn = 0;
    foe.ai = async (e, b) => { turn++; const t = b.heroes.find(u => u.alive); if (!t) return true;
      if (turn % 2 === 1 && !SPAR.zy) { SPAR.zy = 1; floatText(e.x + 40, e.y - e.h - 40, '紫云护罩', '#d8b4ff', 44); snd('sfx_charge', .6); await sleep(500); }
      const big = turn % 2 === 1; floatText(W / 2, 220, big ? '天剑三式·杀星' : '天剑二式·群星', '#cfeeff', 60, 1.1, typeof BRUSH !== 'undefined' ? BRUSH : FONT); snd(big ? 'sfx_ice' : 'sfx_sword_ring', .9); await sleep(550);
      try { fx(big ? 'fx4_ring_ice' : 'fx3_slash_gold', { x: t.x, y: t.y - t.h * .5, scale: big ? .7 : 1.1, alpha: 1.3 }); } catch (x) {}
      const d = Math.round(t.maxhp * (big ? .16 : .1)); b.active = e; applyDamage(t, d, false); S.shake = big ? 12 : 6; await sleep(650); return true; };
    const pr = startBattle({ title: '演武广场 · 切磋', bg: 'bg_plaza', enemies: [foe], party: ['yunting'], exp: 0, gold: 0, normalBgm: true, cannotLose: true, noWx: true });   // noWx：云霆单人切磋，不出叶孤星星痕剑那个「换星纹」
    const b = battle; const yt = (b.heroes || []).find(u => u.ally === 'yunting');
    SPAR = { kind: 'lin', b, foe: b.enemies[0], zy: 1, behind: 0, back: 0, ytTurn: 0 };
    if (yt) { b.heroes = [yt]; b.units = [yt, ...b.enemies]; yt.x = 1010; yt.y = 590; yt.h = 236; yt.gauge = 60; b.enemies[0].gauge = 0; b.P = yt; }
    b._c9noExtra = 0; b._r404 = 1;
    b.onEvent = async (ev, bb) => { if (ev !== 'after' || !SPAR || SPAR.b !== bb) return;
      if (bb.active && bb.active.side === 'hero') { if (SPAR.behind > 0) SPAR.behind--; }
      const e = SPAR.foe; if (SPAR.done) return;
      if (e.hp <= e.maxhp * .3 || SPAR.back >= 2 || SPAR.ytTurn >= 9) { SPAR.done = 1; await sleep(300); floatText(e.x, e.y - e.h - 60, '认输', '#ffe7b0', 56, 1.4, typeof BRUSH !== 'undefined' ? BRUSH : FONT); snd('sfx_sword_ring', .8); await sleep(1100); sparEnd(bb); } };
    let tip = 0;
    const tick = setInterval(() => { try { const bb = battle; if (!bb || bb !== b || !SPAR) return; const inMenu = bb.state === 'menu' && bb.active === yt;
        if (!inMenu) { SPAR.inMenu = 0; return; } if (SPAR.inMenu || dialog) return; SPAR.inMenu = 1; SPAR.ytTurn++;   // 只在「轮到云霆」的那一下记一回合
        if (SPAR.ytTurn === 1 && !tip) { tip = 1; narrate('【小贴士】林雪身上的紫云天罗甲会结出一层紫色护罩，正面来的剑招先打在护罩上，伤不到她。'); }
        else if (SPAR.ytTurn >= 2 && tip < 2 && !SPAR.back) { tip = 2; narrate('【小贴士】紫云天罗甲只护正面。云霆刚领悟的秘传「云雷踏影」能化作雷光闪到她身后出剑——在「秘传」里。'); } } catch (e) {} }, 100);
    try { await pr; } finally { clearInterval(tick); SPAR = null; }
    partyRest && (() => { try { const a = allyState('yunting'), s2 = allyStats('yunting'); a.hp = s2.maxhp; a.mp = s2.maxmp; } catch (e) {} })();
  }

  // ---------------- 9-9 必败战：叶孤星 vs 洛尘（时空扭曲，不弹招名）----------------
  async function sparLuo() {
    const key = mirror('b_luochen', 'e_luochen_spar') || 'b_luochen';
    const h = S.hero, hp0 = h.hp, mp0 = h.mp; h.hp = h.maxhp; h.mp = h.maxmp;
    const foe = { name: '洛尘', key, hp: 3000, maxhp: 3000, atk: 1, def: 999, spd: 1, h: 236 * 1.2, color: '#f0d49a', fxColor: '#f0d49a', slot: [330, 600], noHpBar: true };
    let heroActs = 0;
    foe.ai = async (e, b) => { floatText(e.x, e.y - e.h - 30, '……', '#f0d49a', 40); await sleep(700); return true; };
    const pr = startBattle({ title: '演武广场 · 切磋', bg: 'bg_plaza', enemies: [foe], solo: true, exp: 0, gold: 0, normalBgm: true, cannotLose: true });
    const b = battle, P = b.main || b.P; P.gauge = 80; b.enemies[0].gauge = 0; b._r404 = 1;
    SPAR = { kind: 'luo', b, foe: b.enemies[0], stopped: 0, gray: 0, eyes: 0, ghost: 0 };
    const E = SPAR.foe;
    // 画面层：灰（时空停滞）、身后虚影（轮廓 + 一只闭着的竖瞳）、眼部特写（左眼金、右眼暗）
    SPAR.overlay = () => { const now = performance.now() / 1000;
      if (SPAR.ghost > 0) { ctx.save(); ctx.globalAlpha = SPAR.ghost * .55; ctx.globalCompositeOperation = 'lighter'; const gx = E.x - 40, gy = E.y - E.h * .75;
        const g = ctx.createRadialGradient(gx, gy, 20, gx, gy, 360); g.addColorStop(0, 'rgba(255,215,140,.25)'); g.addColorStop(1, 'rgba(255,215,140,0)'); ctx.fillStyle = g; ctx.fillRect(gx - 380, gy - 380, 760, 760);
        ctx.strokeStyle = 'rgba(255,220,160,.5)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(gx - 300, gy + 260); ctx.bezierCurveTo(gx - 260, gy - 200, gx + 60, gy - 360, gx + 220, gy - 120); ctx.bezierCurveTo(gx + 300, gy + 20, gx + 160, gy + 200, gx + 40, gy + 300); ctx.stroke();
        ctx.strokeStyle = 'rgba(255,230,170,.7)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(gx + 30, gy - 160, 10, 46, 0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.moveTo(gx + 30, gy - 200); ctx.lineTo(gx + 30, gy - 120); ctx.stroke(); ctx.restore(); }
      if (SPAR.gray > 0) { ctx.save(); ctx.globalCompositeOperation = 'saturation'; ctx.globalAlpha = SPAR.gray; ctx.fillStyle = 'hsl(0,0%,50%)'; ctx.fillRect(0, 0, W, H); ctx.restore();
        ctx.save(); ctx.globalAlpha = SPAR.gray * .5; ctx.globalCompositeOperation = 'lighter'; for (let i = 0; i < 3; i++) { const r = ((now * 60 + i * 80) % 240) + 40; ctx.strokeStyle = 'rgba(230,220,200,.5)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(E.x + 60, E.y - E.h * .5, r * 1.1, r * .8, 0, 0, 7); ctx.stroke(); } ctx.restore(); }
      if (SPAR.eyes > 0) { const im = IMG.p_luochen; ctx.save(); ctx.globalAlpha = Math.min(1, SPAR.eyes); ctx.fillStyle = 'rgba(0,0,0,.85)'; ctx.fillRect(0, 0, W, H);
        if (im) { const sx = 200, sy = 118, sw = 150, sh = 66, dh = 300, dw = dh * sw / sh, dx = (W - dw) / 2, dy = (H - dh) / 2; ctx.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh);
          const k = Math.max(0, Math.min(1, SPAR.eyes - 1)); if (k > 0) { const ex = dx + (285 - sx) / sw * dw, ey = dy + (150 - sy) / sh * dh, fx2 = dx + (242 - sx) / sw * dw, fy2 = dy + (160 - sy) / sh * dh;
            ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(ex, ey, 0, ex, ey, 140 * k); g.addColorStop(0, `rgba(255,236,160,${k})`); g.addColorStop(.25, `rgba(255,190,70,${.7 * k})`); g.addColorStop(1, 'rgba(255,170,40,0)'); ctx.fillStyle = g; ctx.fillRect(ex - 160, ey - 160, 320, 320);
            ctx.globalCompositeOperation = 'source-over'; const g2 = ctx.createRadialGradient(fx2, fy2, 0, fx2, fy2, 90 * k); g2.addColorStop(0, `rgba(10,0,25,${.85 * k})`); g2.addColorStop(1, 'rgba(10,0,25,0)'); ctx.fillStyle = g2; ctx.fillRect(fx2 - 100, fy2 - 100, 200, 200); } }
        const bar = 90; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, bar); ctx.fillRect(0, H - bar, W, bar); ctx.restore(); } };
    const tw = async (ms, f) => { const t0 = performance.now(); for (;;) { const k = Math.min(1, (performance.now() - t0) / ms); f(k); if (k >= 1) break; await sleep(16); } };
    b.onEvent = async (ev, bb) => { if (ev !== 'after' || !SPAR || SPAR.b !== bb || SPAR.done) return; if (!bb.active || bb.active.side !== 'hero') return; heroActs++;
      if (heroActs === 1) { SPAR.ghost = .4; await sleep(200); await narrate('漫天剑芒在洛尘身前数丈处齐齐停住，像陷进了泥沼里。他抬手轻轻一推，剑芒溃散成点点星光。'); SPAR.ghost = 0;
        await narrate('【小贴士】试试最强的那一招——贪狼剑意·绝影。'); return; }
      SPAR.done = 1; await finale(bb); };
    async function finale(bb) {
      bb._cineHide = 1; SPAR.ghost = .7; await sleep(300);
      await tw(500, k => SPAR.eyes = k); await sleep(500); snd('sfx_charge', .9); await tw(700, k => SPAR.eyes = 1 + k); await sleep(700);
      await tw(300, k => SPAR.eyes = 2 * (1 - k)); SPAR.eyes = 0;
      SPAR.gray = 0; await tw(600, k => { SPAR.gray = k; SPAR.ghost = .7 + .3 * k; });
      await say('星旋·惊', '时空扭曲？！');
      await narrate('场中的一切都慢了下来——剑气、风、围观弟子张开的嘴。绝影的剑气在洛尘身前一寸寸地凝住，散开。');
      // 一闪到跟前，一掌
      const P0 = bb.main || bb.P; E.alpha = 0; snd('sfx_wind', .8); await sleep(350); const ex0 = E.x; E.x = P0.x - 150; E.alpha = 1; await sleep(250);
      S.flash = 1; S.flashColor = '#ffffff'; S.shake = 30; snd('sfx_boom', 1); try { fx('fx3_burst_light', { x: P0.x, y: P0.y - P0.h * .5, scale: 1.2, alpha: 1.4 }); } catch (e) {}
      floatText(P0.x, P0.y - P0.h - 40, '流云仙衣 · 光幕碎裂', '#bfe8ff', 34); await sleep(400);
      // 吞噬之力护主
      SPAR.gray = .5; const t0 = performance.now(); addFx({ life: 1.6, layer: 1, draw(f) { const k = f.t / f.life, a = Math.sin(k * Math.PI); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(P0.x, P0.y - P0.h * .5);
        for (let i = 0; i < 4; i++) { ctx.strokeStyle = `rgba(150,80,230,${.8 * a})`; ctx.lineWidth = 6; ctx.beginPath(); for (let t = 0; t < 1; t += .02) { const ang = t * 10 + f.t * 8 + i * 1.6, rr = t * 160; t ? ctx.lineTo(Math.cos(ang) * rr, Math.sin(ang) * rr * .7) : ctx.moveTo(0, 0); } ctx.stroke(); } ctx.restore();
        ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(E.x, E.y - E.h * .5, 20, E.x, E.y - E.h * .5, 200); g.addColorStop(0, `rgba(255,220,130,${.5 * a})`); g.addColorStop(1, 'rgba(255,220,130,0)'); ctx.fillStyle = g; ctx.fillRect(E.x - 220, E.y - E.h * .5 - 220, 440, 440); ctx.restore(); } });
      snd('sfx_charge', 1); S.shake = 14; await sleep(900);
      await say('洛尘·怒', '……纳月灵力！');
      await say('洛尘', '（还好……不是纳月灵脉催动的。）');
      S.flash = 1; S.flashColor = '#fff1c8'; S.shake = 34; snd('sfx_boom', 1); snd('sfx_crit', 1);
      P0.hp = 1; floatText(P0.x + 20, P0.y - P0.h * .7, String(Math.max(1, P0.maxhp - 1)), '#ff4a2a', 64);
      await tw(500, k => { P0.ox = 260 * Math.sin(k * Math.PI / 2); P0.alpha = 1 - k * .2; }); S.shake = 18; snd('sfx_hit', 1); await sleep(600);
      await tw(500, k => SPAR.gray = .5 * (1 - k)); SPAR.gray = 0; SPAR.ghost = 0; E.x = ex0;
      sparEnd(bb); }
    try { await pr; } finally { SPAR = null; h.hp = Math.max(1, Math.round(h.maxhp * .3)); h.mp = mp0; }
  }

  // ---------------- 任务栏寻路 ----------------
  try { const R = window.QUEST_ROUTE && QUEST_ROUTE.RULES; if (R) {
    R.unshift([/万宝谷：.*(天剑大殿|剑尘长老)/, () => ({ map: 'tj_hall' })]);
    R.unshift([/万宝谷：从(演武广场西侧|后山四象剑坪)/, () => ({ map: 'wbg_gate' })]);
    R.unshift([/万宝谷：向守门长老/, () => ({ map: 'wbg_gate', pick: '守门长老' })]);
    R.unshift([/万宝谷：进石门/, () => ({ map: 'wbg_vault' })]);
    R.unshift([/万宝谷：回青竹小院|第九章 · 万宝谷：回青竹小院/, () => ({ map: 'qingzhu_court' })]);
    R.unshift([/万宝谷：去演武广场/, () => ({ map: 'tj_front' })]);
    R.unshift([/第十章 · 青云问茶/, () => ({ map: 'qingzhu_court' })]);   // 第十章从小院接续
  } } catch (e) {}

  // ---------------- 测试面板：第九章各节点 ----------------
  const setup = () => { const h = S.hero; try { h.realm = '引魂一重'; } catch (e) {} h.maxhp = Math.max(h.maxhp, 900); h.maxmp = Math.max(h.maxmp, 260); h.atk = Math.max(h.atk, 90); h.def = Math.max(h.def, 34); h.hp = h.maxhp; h.mp = h.maxmp; h.sword = true;
    h.skills = Array.from(new Set([...(h.skills || []), 'pojun', 'tanlang', 'tianshu', 'xingluo', 'jueying', 'xingyun'])); h.points = Math.max(h.points || 0, 1000);
    try { if (h.lv < 21 && typeof gainExp === 'function') { window.R395_SKIP = 1; let g = 0; while (h.lv < 21 && g++ < 400) gainExp(expNeed(h.lv)); h.learnQ = []; window.R395_SKIP = 0; } } catch (e) {}
    Object.assign(F(), { fz: 10, ly: 9, auc: 3, zm: 6, zm_roc: 1, roc_mount: 1, ly_gear: 1, auc_sword: 1, q406_gift: 1 });   // q406_gift：跳章节测试不弹老存档的「星旋相赠」 if (!itemCount('k_roc_whistle')) give('k_roc_whistle'); try { h.equip = h.equip || {}; if (h.equip.weapon !== 'w_xinghen2' && !itemCount('w_xinghen2')) h.equip.weapon = 'w_xinghen2'; } catch (e) {}   // 直接佩上（不走「装备」那一下，免得落地先弹一张属性变化）
    try { const wx = F().wx || (F().wx = { own: { jin: 1 }, cur: 'jin' }); if (!wx.pick) { wx.pick = 1; wx.own = wx.own || { jin: 1 }; wx.own.shui = 1; } } catch (e) {}   // 跳转测试：星痕剑的星纹当作早就挑过了（不然一落地就弹「点亮哪一道星纹」）
    ['yunting', 'linxue', 'luochen'].forEach(joinParty); S.started = true; S.hud = true; try { K.imgs && K.imgs(); } catch (e) {} };
  const JUMP = {
    ch9: async () => { F().c9 = 0; S.party = ['yunting', 'linxue', 'luochen']; quest('第九章 · 万宝谷：回青竹小院'); await goMapPx('qingzhu_court', 1088, 700, 'down'); },
    ch9hall: async () => { F().c9 = 1; S.party = ['yunting', 'linxue']; quest('万宝谷：随林雪、云霆去天剑大殿见剑尘长老'); await goMapPx('tj_front', 1792, 1440, 'up'); },
    ch9gate: async () => { F().c9 = 2; S.party = ['yunting', 'linxue']; give('k_wbg_token'); if (!S.hero.xs || S.hero.xs < 300) S.hero.xs = 300; quest('万宝谷：从后山四象剑坪东边的谷口进万宝谷'); await goMapPx('tj_yj_c', 2380, 560, 'up'); },
    ch9vault: async () => { Object.assign(F(), { c9: 3, c9_stele: 1, c9_guard: 1, wbg_gate: 1 }); S.party = ['yunting', 'linxue']; if (!S.hero.xs || S.hero.xs < 300) S.hero.xs = 300; quest('万宝谷：进石门，入宝库'); await goMapPx('wbg_gate', 1200, 860, 'up'); },
    ch9court: async () => { Object.assign(F(), { c9: 4, c9_stele: 1, c9_guard: 1, wbg_gate: 1, wbg_met: 1 }); S.party = ['yunting', 'linxue']; regItems(); give('k_xuanhun'); try { const e = allyEqOf('yunting'); e.armor = 'a_yunlei'; e.wrist = 'r_yunlei'; e.shoe = 's_yunlei'; const l = allyEqOf('linxue'); l.weapon = 'w_tianshuang'; } catch (e) {} quest('万宝谷：回青竹小院（叔祖处可随时兑换宝物）'); await goMapPx('wbg_vault', 1000, 1250, 'down'); },
    ch9spar: async () => { Object.assign(F(), { c9: 5, c9_yunlei: 1, wbg_gate: 1, wbg_met: 1 }); S.party = ['yunting', 'linxue', 'luochen']; regItems(); try { const e = allyEqOf('yunting'); e.armor = 'a_yunlei'; e.wrist = 'r_yunlei'; e.shoe = 's_yunlei'; allyEqOf('linxue').weapon = 'w_tianshuang'; } catch (e) {} quest('万宝谷：去演武广场 · 看云霆和林雪切磋'); await goMapPx('tj_front', 1790, 1300, 'down'); },
    ch9linspar: async () => { Object.assign(F(), { c9: 6, c9_yunlei: 1 }); S.party = ['yunting', 'linxue', 'luochen']; await goMapPx('tj_front', 1568, 1532, 'right'); await fadeIn(200); await sparLin(); S.scene = drawMap; mapBgm(); },
    ch9luospar: async () => { Object.assign(F(), { c9: 6, c9_yunlei: 1 }); S.party = ['yunting', 'linxue', 'luochen']; await goMapPx('tj_front', 1568, 1532, 'right'); await fadeIn(200); await sparLuo(); S.scene = drawMap; mapBgm(); },
    ch9night: async () => { Object.assign(F(), { c9: 6, c9_yunlei: 1, wbg_met: 1 }); S.party = ['yunting', 'linxue', 'luochen']; await s911(); },
  };
  const LIST = [['ch9', '万宝谷开篇·剑尘传话'], ['ch9hall', '天剑大殿·历练记功'], ['ch9gate', '去万宝谷（四象剑坪谷口）'], ['ch9vault', '谷口石门已开·进宝库'], ['ch9court', '宝库兑换完·回小院（云雷踏影/林雪突破）'], ['ch9spar', '演武广场·两场切磋'], ['ch9linspar', '只打：云霆战林雪（教学）'], ['ch9luospar', '只打：叶孤星战洛尘（必败）'], ['ch9night', '夜·星旋开导→本章完']];
  const jump = async q => { setup(); S.fade = 1; try { await JUMP[q](); } catch (e) { console.error('R705 jump', e); } world.locked = false; if (S.fade) await fadeIn(300); };
  (() => { const q = new URLSearchParams(location.search).get('part'); if (!q || !JUMP[q]) return; setTimeout(() => jump(q), 200); })();
  (function addRow(n) { const pan = document.getElementById('dbgPanel'); if (!pan) { if ((n || 0) < 80) setTimeout(() => addRow((n || 0) + 1), 500); return; }
    const put = () => { if (pan.querySelector('[data-r705]')) return; const rows = [...pan.querySelectorAll('.row')]; const ch8 = rows.find(r => /第八章/.test(r.textContent || ''));
      const row = document.createElement('div'); row.className = 'row'; row.style.marginBottom = '6px'; row.setAttribute('data-r705', '1');
      row.innerHTML = '<span class="tag" style="margin:0 4px 0 0;align-self:center">第九章</span>' + LIST.map(([p, t]) => `<button data-part="${p}">${t}</button>`).join('');
      if (ch8 && ch8.parentNode) ch8.parentNode.insertBefore(row, ch8.nextSibling); else pan.appendChild(row); };
    put(); new MutationObserver(put).observe(pan, { childList: true, subtree: false }); })();
  window.R705 = { busy, jump, s91, s92, s95, s98, s911, sparLin, sparLuo, openVault, VAULT_IDS };
})();
