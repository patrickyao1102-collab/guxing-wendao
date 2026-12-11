// ================= R716 · 霁月首领战重做 · 第一批美术接入（Codex R716 第一批 v4 通过版）（只进测试版）=================
// 依据：《霁月首领战重做方案_1211.md》《R716_霁月首领战美术_一期.txt》。第一批是样张，只有：
//   A1 人形「举珠」蓄势 24 帧循环、D1 蓝条三个段位（1 号身前、3 号侧面、6 号身后）+ D2「凝成一条」、E1 水面光线 48 帧循环、F2「汲潮」场面层 48 帧 + 单体件 24 帧。
// 整场新机制（四阶段 / 手数 / 三道结算 / 十分钟没顶 / 泪水灵带蓝）是另一个程序活（方案第七节的 JY 脚本），还没做；这里先把这批图接进现在的霁月战，能看见、能打：
//   ① 举珠：人形蓄力（潮汐前那一手）和放汲潮时，用「举珠」代替待机（r627_mobs 的 R627X 口子）。
//   ② 汲潮：人形每四手里有一手（原来是一记月刃）换成汲潮——头顶光帘垂下，我方每人被抽走当前灵力的四成化成光流飞进她的珠里，附带一次很轻的全体伤害（0.4 倍）。
//   ③ 蓝条：汲潮吸走的灵力按方案折算（每 15 个百分点的全队灵潮凝成一条，最多十条），绕在她腰间；凝成那一下播 D2。
//      第一批只有 1、3、6 三个段位的图，其余七个段位第二批才到——条数到了但没图的段位先不画（所以现在最多只看得见三段）。
//      蓝条在第四阶段才有用（加攻击、甩溃潮），一期机制没做之前只是攒着看。
//   ④ 水位：从她第一次出手起，每满一分钟水涨一档（方案 2.4 的十档高度）；只画水面光线（E1），水下淡色层 E3、涨一档 E4、没顶 E5 都在后面几批。
//      没顶失败、停表规则属于机制，没做——现在最多涨到第 9 档就停着，不会淹死人。
// 开关：window.R716_ON = false（或网址 ?nojy1）整批关掉，回到原来的霁月；R716_JICHAO / R716_WATER / R716_BARS = false 单独关。
// 首领测试面板打霁月时，右下多几颗按钮：汲潮（她下一手放）、蓝条 +1 / 10 条 / 清零、水位 5 档 / 8 档 / 自动。
(function () {
  if (typeof drawUnit !== 'function' || typeof drawFx !== 'function') return;
  if (/[?&]nojy1\b/.test(location.search)) window.R716_ON = false;
  const V = '?v=1', D = 'r716/', FPS = 24;
  const on = k => window.R716_ON !== false && (!k || window[k] !== false);
  const IM = {}; const img = p => { let im = IM[p]; if (!im) { im = IM[p] = new Image(); im.decoding = 'async'; im.src = D + p + V; } return im.complete && im.naturalWidth ? im : null; };
  const pad = i => String(i).padStart(3, '0'), now = () => performance.now() / 1000;
  const B = () => (typeof battle !== 'undefined' && battle) || null;
  const isJy = u => !!(u && u.side === 'enemy' && u._tw && u._tw.id === 'tw_longnv');
  const jyOf = b => b && (b.enemies || []).find(isJy);

  // ---------- ① 举珠（A1）：r627_mobs 的额外循环动作 ----------
  const R627X = window.R627X = window.R627X || {};
  Object.defineProperty(R627X, 'longnv_f1', { configurable: true, enumerable: true, get() { return on() ? { hold: { src: D + 'a1_hold.webp' + V, n: 24, w: 384, h: 384, ax: 192, ay: 322.5 } } : undefined; } });

  // ---------- 每场状态 ----------
  const ST = b => b._r716 || (b._r716 = { pct: 0, bars: 0, t0: null, run: 0, last: null, lvl: null, born: [], fx: [] });
  const LEVELS = [706, 690, 672, 654, 630, 600, 560, 510, 440];   // 第 1～9 档水面（战场纵坐标）；第 10 档是没顶，一期机制没做
  function level(b) { const s = ST(b); if (s.lvl != null) return s.lvl; if (s.t0 == null) return 0; return Math.min(9, Math.floor(s.run / 60)); }
  function tick(b) { const s = ST(b), t = now(); if (s.last == null) { s.last = t; return; } const dt = Math.min(.1, Math.max(0, t - s.last)); s.last = t;
    if (s.t0 != null && b.state !== 'end' && !(typeof dialog !== 'undefined' && dialog) && !document.hidden) s.run += dt; }   // 对话、切后台不走表（完整的停表规则归机制脚本）

  // ---------- ③ 蓝条：段位 ----------
  // 画布 1024×1024、中心 = 她的腰；按 Codex 合成图量出来：中心在脚底上方 0.563 个身高，整张画布显示成 2.84 个身高见方（素材已缩到 512）
  const SEG = { 1: { f: 1, dir: 'd1_01', c: [480, 624] }, 3: { f: 1, dir: 'd1_03', c: [192, 466] }, 6: { f: 0, dir: 'd1_06', c: [544, 398] } };   // f：1 = 画在她身前，0 = 身后
  const ringGeo = (u, x, y) => { const h = u.h || 270, S = h * 2.84; return { cx: x, cy: y - h * .563, S, k: S / 1024 }; };
  function drawSegs(u, x, y, front) { const b = B(); if (!b || !on('R716_BARS') || !isJy(u) || !u.alive) return; const s = ST(b); if (!s.bars) return;
    const g = ringGeo(u, x, y), fi = Math.floor(now() * FPS) % 24;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let n = 1; n <= s.bars; n++) { const G = SEG[n]; if (!G || !!G.f !== front) continue; const born = s.born[n]; let a = 1; if (born != null) { const k = (now() - born) * FPS; if (k < 10) a = 0; else if (k < 14) a = (k - 10) / 4; }
      const im = img(G.dir + '/' + pad(fi + 1) + '.webp'); if (!im || a <= 0) continue; ctx.globalAlpha = a; ctx.drawImage(im, g.cx - g.S / 2, g.cy - g.S / 2, g.S, g.S); }
    // D2 凝成一条：256 画布、中心 = 段位中心
    if (front) for (let n = 1; n <= s.bars; n++) { const G = SEG[n], born = s.born[n]; if (!G || born == null) continue; const f = Math.floor((now() - born) * FPS); if (f < 0 || f >= 18) continue;
      const im = img('d2/' + pad(f + 1) + '.webp'); if (!im) continue; const w = 256 * g.k; ctx.globalAlpha = 1; ctx.drawImage(im, g.cx + (G.c[0] - 512) * g.k - w / 2, g.cy + (G.c[1] - 512) * g.k - w / 2, w, w); }
    ctx.restore(); }
  function addPct(b, p) { const s = ST(b); s.pct += p; const nb = Math.min(10, Math.floor(s.pct / 15 + 1e-9)); while (s.bars < nb) { s.bars++; s.born[s.bars] = now(); } }
  function setBars(b, n) { const s = ST(b); n = Math.max(0, Math.min(10, n)); if (n > s.bars) { for (let i = s.bars + 1; i <= n; i++) s.born[i] = now() + (i - s.bars - 1) * .25; } else s.born.length = n + 1; s.bars = n; s.pct = n * 15; }
  if (window.R712R) { R712R.EXTRA_BACK.push((u, x, y) => drawSegs(u, x, y, false)); R712R.EXTRA_FRONT.push((u, x, y) => drawSegs(u, x, y, true)); }

  // ---------- ② 汲潮（F2）----------
  // 场面层 1920×1080（按我方三人标准站位画好的光流），第 20 帧起效；单体件按胸口放，三人依次在第 11、13、15 帧起播，显示宽 122、亮度 0.68（Codex 播放.json）
  const chest = P => [P.x, P.y - (P.h || 240) * .58];
  async function jichao(e, b) {
    const s = ST(b), hs = (b.heroes || []).filter(u => u.alive); e._r716hold = 1; e._charge = null; e.pose = null;
    try { const m = e._r627; if (m && m.clip === 'attack') m.clip = 'idle'; } catch (er) {}   // 轮到她时引擎先自动起了出手动作：掐掉，直接举珠
    try { floatText(W / 2, 300, '汲潮', '#9fe8ff', 70, 1.5, BRUSH); } catch (er) {} try { playSnd('sfx_charge'); } catch (er) {}
    const t0 = now() + .35; s.fx.push({ k: 'f2', t0 }); hs.forEach((P, i) => s.fx.push({ k: 'f2s', t0: t0 + (10 + 2 * Math.min(i, 2)) / FPS, P }));
    for (let i = 1; i <= 48; i += 4) { img('f2/' + pad(i) + '.webp'); }
    await sleep((t0 - now()) * 1000 + 8 / FPS * 1000); try { playSnd('sfx_water', .8); } catch (er) {}
    await sleep(Math.max(0, (t0 + 19 / FPS - now()) * 1000));
    // 起效：每人失去当前灵力的四成 → 蓝条；很轻的全体伤害
    let took = 0, cap = 0; b._aoe = 1;
    try { for (const P of hs) { if (!P.alive) continue; cap += P.maxmp || 0; const m = Math.floor((P.mp || 0) * .4); if (m > 0) { P.mp -= m; took += m; floatText(P.x + 34, P.y - (P.h || 240) - 4, '灵力 −' + m, '#7fd4ff', 34); }
        try { let { d, crit } = dmgCalc(e, P, .4, .05); const g = R370_H.guard(P); applyDamage(P, Math.round(d * g), crit); } catch (er) {} } } finally { b._aoe = 0; }
    try { playSnd('sfx_star', .7); } catch (er) {} S.shake = 6;
    if (cap > 0 && on('R716_BARS')) addPct(b, took / cap * 100);
    await sleep(Math.max(0, (t0 + 46 / FPS - now()) * 1000)); e._r716hold = 0; await sleep(250); return true; }
  function drawJx(L) { const b = B(); if (!b) return; const s = ST(b); if (!s.fx.length) return; const t = now();
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = s.fx.length - 1; i >= 0; i--) { const q = s.fx[i], f = Math.floor((t - q.t0) * FPS + 1e-6), n = q.k === 'f2' ? 48 : 24; if (f >= n) { if (L === 1) s.fx.splice(i, 1); continue; } if (f < 0 || L !== 1) continue;
      const im = img(q.k + '/' + pad(f + 1) + '.webp'); if (!im) continue;
      if (q.k === 'f2') { ctx.globalAlpha = 1; ctx.drawImage(im, 0, 0, W, H); }
      else { const [cx, cy] = chest(q.P), w = 122; ctx.globalAlpha = .68; ctx.drawImage(im, cx - w / 2, cy - w / 2, w, w); } }
    ctx.restore(); }

  // ---------- ④ 水位（E1）：背景之上、人物之下 ----------
  function drawWater() { const b = B(); if (!b || !on('R716_WATER') || !jyOf(b)) return; tick(b); const lv = level(b); if (!lv) return;
    const y = LEVELS[lv - 1], f = Math.floor(now() * FPS) % 48, im = img('e1/' + pad(f + 1) + '.webp'); if (!im) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, 0, y - 107 / 2, W, 107); ctx.restore(); }
  drawFx = (orig => function (layer) { const L = layer || 0; try { if (L === 0 && on()) drawWater(); } catch (e) {} const r = orig.apply(this, arguments); try { if (L === 1 && on()) drawJx(1); } catch (e) {} return r; })(drawFx);

  // ---------- 出招：接在原来的霁月出招前面 ----------
  function hookAI() { const AI = window.R370_AI; if (!AI || !AI.tw_longnv || AI.tw_longnv.__r716) return !!(AI && AI.tw_longnv); const o = AI.tw_longnv;
    const w = async function (e, b) { if (!on()) return o.apply(this, arguments); const s = ST(b); if (s.t0 == null) s.t0 = now();   // 十分钟从她第一次出手算起
      const force = e._r716force; if (force) e._r716force = 0;
      if (!e._ph2 && !e._turnNow && !e._charge && on('R716_JICHAO') && (force || e.turn % 4 === 1)) return jichao(e, b);
      return o.apply(this, arguments); };
    w.__r716 = 1; AI.tw_longnv = w; return true; }
  if (!hookAI()) { let n = 0; const iv = setInterval(() => { if (hookAI() || ++n > 60) clearInterval(iv); }, 500); }

  // ---------- 首领测试面板：霁月专用按钮 ----------
  let bar2 = null;
  function testBar() { const b = B(), e = jyOf(b), host = document.getElementById('r640bar'); const want = !!(e && b._r640 && host && !host.hidden && on());
    if (!want) { if (bar2) { bar2.remove(); bar2 = null; } return; } if (bar2) return;
    bar2 = document.createElement('div'); bar2.id = 'r716bar'; bar2.style.cssText = 'position:fixed;right:8px;bottom:40px;z-index:10000;display:flex;gap:6px;flex-wrap:wrap;max-width:560px;justify-content:flex-end';
    const btn = (t, f) => { const x = document.createElement('button'); x.textContent = t; x.style.cssText = 'padding:6px 10px;border-radius:6px;border:1px solid #2a6a8a;background:#10303e;color:#cdeeff;font:13px sans-serif;cursor:pointer'; x.onclick = () => { try { f(); } catch (er) { console.warn(er); } }; bar2.appendChild(x); };
    btn('汲潮', () => { const e2 = jyOf(B()); if (e2) { e2._r716force = 1; e2.gauge = Math.max(e2.gauge || 0, 99); toast('霁月下一手放汲潮', 1400); } });
    btn('蓝条 +1', () => setBars(B(), ST(B()).bars + 1)); btn('蓝条 10', () => setBars(B(), 10)); btn('蓝条清零', () => setBars(B(), 0));
    btn('水位 5 档', () => { ST(B()).lvl = 5; }); btn('水位 8 档', () => { ST(B()).lvl = 8; }); btn('水位自动', () => { ST(B()).lvl = null; });
    document.body.appendChild(bar2); }
  // 霁月一开打就把这一批的帧都拉下来（约 3.8MB）
  const ALL = () => { const L = ['a1_hold.webp']; const add = (d, n) => { for (let i = 1; i <= n; i++) L.push(d + '/' + pad(i) + '.webp'); }; add('f2', 48); add('f2s', 24); add('e1', 48); add('d1_01', 24); add('d1_03', 24); add('d1_06', 24); add('d2', 18); return L; };
  function preload() { for (const p of ALL()) img(p); }
  const ready = () => ALL().every(p => !!img(p));
  setInterval(() => { try { const b = B(); if (b && !b._r716pre && on() && jyOf(b)) { b._r716pre = 1; preload(); } testBar(); } catch (e) {} }, 400);
  window.R716 = { ST, setBars, addPct, jichao, level, LEVELS, preload, ready };
})();
