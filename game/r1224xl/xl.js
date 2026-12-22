// ================= R1224xl · 叶孤星「星落」（初学版）与「星落·无上境」新特效（作者 12-23 定稿，Codex R1036 / R1037 手绘逐帧）=================
// 只换画面和声音：数值、耗蓝、学会条件、喊招都不动。伤害仍走 R854.star（总倍率 XL_MULT 不变，只是按新的命中点分份）。
// 图：r1224xl/xl/（10 页 9.8 MB）、r1224xl/ws/（32 页 21.7 MB）。原来的全画幅 PNG 按帧裁掉透明边、拼成 ≤2048 的图页；每页只装连续十几帧，
//   播到哪一段才解码哪一段、播过就释放，手机上同时解开的最多三段。夜色层没有存图，直接把底图乘暗（每帧的深浅照原来那层的数值）。
// 星落（115 帧 / 4.8 秒）：每个敌人脚下各落两轮剑（甲乙丙三种落势轮着用），第 85 帧主剑落在敌阵中间，剑浪推过全场。一敌 / 三敌 / 五敌都按场上真实站位放。
// 无上境（180 帧 / 7.5 秒）：四次命中 62 / 78 / 94 / 136 帧，敌人夹在人后浪和人前浪中间。
// 叶孤星的身体用 Codex 画的逐帧（白袍正蓝），身高、脚底对到游戏里的站位；穿别的衣服时身体用那套衣服自己的施法姿势，特效照放。
// 退回旧版：网址加 ?xl=old，或 localStorage.setItem('xl_ver','old')；全部退回就删掉 index.html 里这一行。
// 试招（控制台）：R1224XL.test('xl', 3) 星落打三敌；R1224XL.test('ws', 3) 无上境打三敌；第二个数是敌人数 1～5。
(() => {
  'use strict';
  let ver = null; try { ver = new URLSearchParams(location.search).get('xl') || localStorage.getItem('xl_ver'); } catch (e) {}
  if (window.R1224XL || ver === 'old' || typeof skXingluo !== 'function' || typeof addFx !== 'function' || typeof drawSprite !== 'function') return;
  const DIR = 'r1224xl/', V = '?v=1', FPS = 24;
  const cl = x => Math.max(0, Math.min(1, x)), ez = x => { x = cl(x); return x * x * (3 - 2 * x); }, mix = (a, b, q) => a + (b - a) * q;
  const snd = (n, v) => { try { playSnd(n, v); } catch (e) {} };

  // ---------- 图包：先把压缩文件拉到内存，放的时候一段一段解码 ----------
  function Pack(key) {
    const P = { key, meta: null, src: [], bmp: [], job: [], got: 0, err: 0, busy: null };
    const get = async f => { const r = await fetch(DIR + key + '/' + f + V); if (!r.ok) throw Error(r.status + ' ' + f); return r; };
    const pull = async i => { const f = P.meta.pages[i][0];
      for (let k = 0; k < 4; k++) { try { P.src[i] = await (await get(f)).blob(); P.got++; return; } catch (e) { if (k === 3) { P.err++; console.warn('R1224xl', key, f, e); } else await new Promise(r => setTimeout(r, 500 * (k + 1))); } } };
    let q = [], hands = 0;
    P.load = (n = 3) => { if (P.full()) return; if (!P.meta) { if (P.busy) { P.n = Math.max(P.n || 0, n); return; } P.busy = 1; P.n = n; get('meta.json').then(r => r.json()).then(m => { P.meta = m; P.busy = null; P.load(P.n); }, () => { setTimeout(() => { P.busy = null; }, 1500); }); return; }
      if (!hands) { P.err = 0; q = P.meta.pages.map((p, i) => i).filter(i => !P.src[i]); }
      while (hands < n && q.length) { hands++; P.busy = 1; (async () => { while (q.length) await pull(q.shift()); if (!--hands) P.busy = null; })(); } };   // 地图上闲着时一条线慢慢拉，开打了加到四条
    P.full = () => !!P.meta && P.got >= P.meta.pages.length;
    const viaImg = b => new Promise((ok, no) => { const im = new Image(), u = URL.createObjectURL(b); im.onload = () => { (im.decode ? im.decode() : Promise.resolve()).catch(() => {}).then(() => { im.close = () => { im.onload = null; URL.revokeObjectURL(u); im.removeAttribute('src'); }; ok(im); }); }; im.onerror = () => { URL.revokeObjectURL(u); no(Error('decode')); }; im.src = u; });
    const open = i => { if (P.bmp[i] || P.job[i] || !P.src[i]) return P.job[i]; const tk = P.job[i] = (typeof createImageBitmap === 'function' ? createImageBitmap(P.src[i]).catch(() => viaImg(P.src[i])) : viaImg(P.src[i]))
      .then(b => { if (P.job[i] !== tk) { try { b.close(); } catch (e) {} return; } P.bmp[i] = b; P.job[i] = null; }, e => { if (P.job[i] === tk) P.job[i] = null; console.warn('R1224xl', key, i, e); }); return tk; };
    const each = (c, fn) => P.meta.pages.forEach((p, i) => { if (p[1] === c) fn(i); });
    P.open = c => { const L = []; each(c, i => { const j = open(i); if (j) L.push(j); }); return Promise.all(L); };
    P.has = c => { let ok = true; each(c, i => { if (!P.bmp[i]) ok = false; }); return ok; };
    P.shut = c => each(c, i => { P.job[i] = null; if (P.bmp[i]) { try { P.bmp[i].close(); } catch (e) {} P.bmp[i] = null; } });
    P.shutAll = () => { if (P.meta) P.meta.pages.forEach((p, i) => { P.job[i] = null; if (P.bmp[i]) { try { P.bmp[i].close(); } catch (e) {} P.bmp[i] = null; } }); };
    P.drop = () => { P.shutAll(); if (!P.busy) { P.src = []; P.got = 0; } };
    // 画第 f 帧的一层：画布坐标 (x,y) → 画面 (ox + x·kx, oy + y·ky)；hold：隔帧存的层，奇数帧沿用上一张
    P.draw = (n, f, ox, oy, kx, ky, a = 1, hold) => { const L = P.meta.L[n], v = L && (L.fr[f] || (hold ? L.fr[f - 1] : null)); if (!v || !v.length || a <= .004) return;
      const s = 1 / L.s; ctx.save(); ctx.globalAlpha *= a; ctx.globalCompositeOperation = 'source-over'; ctx.transform(kx, 0, 0, ky, ox, oy);
      for (let i = 0; i < v.length; i += 7) { const b = P.bmp[v[i]]; if (b) ctx.drawImage(b, v[i + 1], v[i + 2], v[i + 3], v[i + 4], v[i + 5] * s, v[i + 6] * s, v[i + 3] * s, v[i + 4] * s); }
      ctx.restore(); };
    return P;
  }
  const XL = Pack('xl'), WS = Pack('ws');

  // ---------- 叶孤星的身体 ----------
  const KEYS = /^b_yegx(_atk|_cast)?$/; let OP = null;
  const white = () => { try { return !window.YEGX_OUTFIT || YEGX_OUTFIT.get() === 'baipao'; } catch (e) { return true; } };
  // 每一招开头、结尾那一帧和游戏待机图比对出来的：[身高, 锚点x, 锚点y]（锚点 = 待机图的底边正中）
  const BODY = { xl: { a: [246, 956.5, 518], b: [242, 953, 518], f0: 90, f1: 114 }, ws: { a: [204, 953, 521], b: [219, 949, 524.5], f0: 150, f1: 178 } };
  function body(o) { const B = BODY[o.P.key], q = ez((o.f - B.f0) / (B.f1 - B.f0)), h = mix(B.a[0], B.b[0], q), k = o.u.h / h, x = o.u.x + (o.u.ox || 0), y = o.u.y + (o.u.oy || 0); return [x - mix(B.a[1], B.b[1], q) * k, y - mix(B.a[2], B.b[2], q) * k, k]; }
  { const sprite = drawSprite;
    drawSprite = function (key, cx) {
      const o = OP; if (!o || !KEYS.test(key) || battle !== o.b || Math.abs(cx - (o.u.x + (o.u.ox || 0))) > 60) return sprite.apply(this, arguments);
      if (!o.white) { const q = [...arguments]; q[0] = o.out > 0 || o.f >= o.P.meta.n - 6 ? 'b_yegx' : 'b_yegx_cast'; return sprite.apply(this, q); }
      const [ox, oy, k] = body(o), end = o.out > 0, q = end ? cl(o.out / .2) : 0;
      if (!end || q < 1) o.P.draw('ren', o.f, ox, oy, k, k, q < .6 ? 1 : 1 - (q - .6) / .4);
      if (end) { const A = [...arguments]; A[0] = 'b_yegx'; ctx.save(); ctx.globalAlpha *= ez(q / .6); sprite.apply(this, A); ctx.restore(); }   // 收招：待机图先盖上来，再撤掉最后一帧
    }; }

  // ---------- 播放：自己走帧；下一段还没解开就停在这一帧等，不跳不闪 ----------
  function run(P, u, ev, back, front, night) {
    const b = battle, n = P.meta.n, cln = P.meta.cl, last = Math.ceil(n / cln) - 1; ev = ev.slice().sort((x, y) => x[0] - y[0]);
    const o = OP = { P, u, b, f: 0, t: 0, out: 0, white: white(), wait: 0 }; let seg = 0, i = 0, pt = 0, done = false;
    P.open(0); P.open(1);
    return new Promise(res => {
      const fin = () => { if (!done) { done = true; res(); } };
      const close = () => { if (OP === o) OP = null; P.shutAll(); fin(); };
      const dark = a => { if (a <= .003) return; ctx.save(); ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = 'rgba(1,10,40,' + a.toFixed(3) + ')'; ctx.fillRect(-900, -700, 3080, 2120); ctx.restore(); };
      const bk = addFx({ life: 60, layer: 0, draw() { if (OP !== o || b !== battle) return; dark(night(o.f + (o.t * FPS - o.f)) * (o.out > 0 ? 1 - cl(o.out / .2) : 1)); if (!o.out) back(o.f); } });
      addFx({ life: 60, layer: 1,
        update(f) {
          if (b !== battle || OP !== o) { f.t = f.life; bk.t = bk.life; return; }
          const d = Math.min(.25, Math.max(0, f.t - pt)); pt = f.t; if (b.freeze) return;
          if (o.out > 0 || o.f >= n - 1 && o.t * FPS >= n) { o.out += d + 1e-6; fin(); if (o.out >= .2) { f.t = f.life; bk.t = bk.life; } return; }
          const nt = o.t + d, nf = Math.min(n - 1, Math.floor(nt * FPS)), c = Math.floor(nf / cln);
          if (!P.has(c) && (o.wait += d) < 4) { P.open(c); return; }   // 最多等 4 秒，再不行就往下走
          o.wait = 0; o.t = nt; o.f = nf;
          if (c !== seg) { for (let s = seg; s < c; s++) P.shut(s); seg = c; }
          if (c < last) P.open(c + 1); if (nf % cln > cln * .5 && c + 1 < last && cln < 16) P.open(c + 2);
          while (i < ev.length && ev[i][0] <= nf) { try { ev[i][1](); } catch (e) { console.warn('R1224xl', e); } i++; } },
        draw() { if (OP === o && b === battle && !o.out) front(o.f); }, onEnd: close });
    });
  }

  // ---------- 星落（初学版）----------
  const NX = '41,41,41,41,41,42,42,42,42,43,44,44,44,45,46,46,47,47,48,48,49,49,50,51,51,51,52,52,52,52,53,53,53,53,53,53,53,53,53,54,54,54,54,54,55,55,55,55,55,55,56,56,56,56,56,56,57,57,57,57,57,57,58,58,58,58,58,58,58,58,59,60,62,64,67,69,72,74,76,78,80,81,81,81,81,72,57,49,49,50,51,53,55,56,58,58,58,57,56,56,55,53,52,50,49,47,46,44,43,42,40,39,38,38,38'.split(',').map(v => v / 100);   // 原夜色层每一帧的不透明度
  const nightX = f => { const i = Math.max(0, Math.min(NX.length - 1, f)), a = Math.floor(i), v = mix(NX[a], NX[Math.min(NX.length - 1, a + 1)], i - a); return v * ez((f + 1) / 11) * (1 - ez((f - 101) / 14)); };
  // 每把小剑：[落地帧, 第几个敌人, 横向错开, 落势 甲0 乙1 丙2]
  function swords(n) {
    if (n === 1) return [[45, 0, -32, 0], [47, 0, 0, 1], [49, 0, 32, 2], [58, 0, -32, 1], [60, 0, 0, 0], [62, 0, 32, 2]];
    if (n === 2) return [[45, 0, -14, 0], [47, 1, 0, 1], [49, 0, 24, 2], [58, 1, -20, 1], [60, 0, 0, 0], [62, 1, 22, 2]];
    const L = [], g = n <= 5 ? 2 : 10 / (n - 1); for (let i = 0; i < n; i++) L.push([Math.round(45 + i * g), i, 0, i % 3]);
    for (let i = 0; i < n; i++) { const j = n === 3 ? [1, 0, 2][i] : (i + 1) % n; L.push([Math.round(58 + i * g), j, i % 2 ? -12 : 13, j % 3]); }
    return L;
  }
  function playXL(u, ts, hit) {
    const L = swords(ts.length).map(s => ({ h: s[0], i: s[1], v: s[3], x: ts[s[1]].x + s[2], y: ts[s[1]].y - 2 }));
    const tx = ts.reduce((s, e) => s + e.x, 0) / ts.length, ty = Math.min(600, ts.reduce((s, e) => s + e.y, 0) / ts.length + 8);   // 主剑：敌阵中间
    const kx = Math.max(1, tx / 327, (1280 - tx) / 953), ev = [];   // 剑浪横贯全场：横向按主剑位置拉到两边都出画
    for (const s of L) ev.push([s.h, () => { snd('sfx_hit', .42); snd('sfx_ice', .22); S.shake = Math.max(S.shake || 0, 4); hit(ts[s.i], false); }]);
    ev.push([3, () => snd('sfx_wind', .4)], [15, () => snd('sfx_sword_ring', .5)], [30, () => snd('sfx_star', .4)], [43, () => snd('sfx_star', .3)], [70, () => snd('sfx_star', .45)], [79, () => snd('sfx_swing', .85)],
      [85, () => { snd('sfx_boom', .95); snd('sfx_crit', .55); S.shake = Math.max(S.shake || 0, 14); for (const e of ts) hit(e, true); }], [88, () => snd('sfx_wind', .65)], [93, () => snd('sfx_star', .3)]);
    const P = XL, hero = () => body(OP);
    return run(P, u, ev,
      f => { const [ox, oy, k] = hero(); P.draw('yun', f, ox, oy, k, k);
        for (const s of L) { const j = f - s.h + 10; if (j >= 0 && j < 24) P.draw('di' + s.v, j, s.x - 384, s.y - 122, 1, 1); }
        P.draw('ying', f, tx - 327, ty - 473, 1, 1); P.draw('sao1', f, tx - 327 * kx, ty - 473, kx, 1); },
      f => { const [ox, oy, k] = hero(); P.draw('yin', f, ox, oy, k, k);
        for (const s of L) { const j = f - s.h + 15; if (j >= 0 && j < 19) P.draw('jian' + s.v, j, s.x - 284, s.y - 664, 1, 1); }
        for (const s of L) { const j = f - s.h; if (j >= 0 && j < 12) P.draw('qi' + s.v, j, s.x - 320, s.y - 394, 1, 1); }
        P.draw('zhu', f, tx - 327, ty - 473, 1, 1); P.draw('sao2', f, tx - 327 * kx, ty - 473, kx, 1); P.draw('wei', f, tx - 327, ty - 473, 1, 1); }, nightX);
  }

  // ---------- 星落·无上境 ----------
  let hush = null;   // 水势停住那一瞬：声音一起收住，再放开
  function quiet(on) { try { const G = [AUD.sfxGain, AUD.musicGain].filter(Boolean), t = AC.currentTime;
    if (on && !hush) { hush = G.map(g => [g, g.gain.value]); for (const [g, v] of hush) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(v, t); g.gain.linearRampToValueAtTime(v * .12, t + .09); } }
    else if (!on && hush) { for (const [g, v] of hush) { g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(v, t + .35); } hush = null; } } catch (e) { hush = null; } }
  const nightW = f => { const D = WS.meta.dim, i = Math.max(0, Math.min(D.length - 1, f)), a = Math.floor(i); return mix(D[a], D[Math.min(D.length - 1, a + 1)], i - a); };
  function playWS(u, ts, hit) {
    const P = WS, k = u.h / 204, X = u.x + (u.ox || 0) - 953 * k, Y = u.y + (u.oy || 0) - 521 * k, ky = Math.max(k, u.y / 521), Yk = u.y - 521 * ky;   // 整个水面跟着叶孤星的脚走；天上那层竖向多拉一点，顶边贴到画面上沿
    const wave = (v, sh, last) => () => { snd('sfx_boom', v); snd('sfx_wind', Math.min(1, v + .1)); S.shake = Math.max(S.shake || 0, sh); for (const e of ts) hit(e, last); };
    const ev = [[2, () => snd('sfx_wind', .35)], [10, () => snd('sfx_sword_ring', .5)], [16, () => snd('sfx_wind', .5)], ...[29, 35, 42, 49].map((f, i) => [f, () => snd('sfx_star', .22 + i * .05)]),
      [54, () => snd('sfx_swing', .35)], [62, wave(.4, 5)], [72, () => snd('sfx_swing', .5)], [78, wave(.62, 8)], [88, () => snd('sfx_swing', .65)], [94, wave(.95, 13)],
      [101, () => quiet(true)], [108, () => quiet(false)], [131, () => snd('sfx_swing', .95)], [136, () => { snd('sfx_beam', .85); snd('sfx_crit', .7); S.shake = Math.max(S.shake || 0, 16); for (const e of ts) hit(e, true); }],
      [141, () => snd('sfx_star', .4)], [150, () => snd('sfx_star', .3)], [160, () => snd('sfx_star', .22)]];
    return run(P, u, ev,
      f => { P.draw('tian', f, X, Yk, k, ky); P.draw('tian2', f, X, Yk, k, ky, 1, 1); P.draw('di', f, X, Y, k, k, 1, 1); P.draw('lang1', f, X, Y, k, k); },
      f => { for (const l of ['lang2', 'xing', 'hen', 'yu']) P.draw(l, f, X, Y, k, k); }, nightW).finally(() => quiet(false));
  }

  // ---------- 接进出招 ----------
  const until = async (ok, ms) => { const t0 = performance.now(), b = battle; while (!ok() && performance.now() - t0 < ms && battle === b) await new Promise(r => setTimeout(r, 30)); return ok() && battle === b; };
  const prev = skXingluo; let boot = false;
  skXingluo = async function (u) {
    const ws = !!window.XL_WUSHANG, P = ws ? WS : XL, ts = u && !u.ally && battle ? aliveEnemies() : [];
    if (!ts.length || OP) return prev.apply(this, arguments);
    const b0 = battle; boot = true; try {
    if (!P.full()) { P.load(4); if (!await until(P.full, ws ? 9000 : 5000)) return battle === b0 ? prev.apply(this, arguments) : undefined; }   // 网太慢、图没到齐：照放旧版，不半路卡住
    u.pose = null; P.open(0); if (!ws) P.open('t'); P.open(1);   // 第一帧就是待机的样子，先别切施法图
    if (!await until(() => P.has(0) && (ws || P.has('t')), 4000)) { P.shutAll(); return battle === b0 ? prev.apply(this, arguments) : undefined; }
    } finally { boot = false; }
    const mult = window.XL_MULT || 2, cnt = new Map(), MAIN = 3, small = ws ? null : swords(ts.length);
    ts.forEach((e, i) => cnt.set(e, (ws ? 3 : small.filter(s => s[1] === i).length) + MAIN));   // 总伤害不变：小剑 / 前三浪每下一份，主剑 / 横斩三份
    const hit = (e, main) => { if (!e.alive) return; let d = 0, crit = false; for (let i = 0; i < (main ? MAIN : 1); i++) { const r = R854.star(u, e, cnt.get(e), mult); d += r.d; crit = r.crit; }
      if (!main && battle.cfg && battle.cfg.sunKill) d = Math.min(d, Math.max(0, Math.ceil(e.hp) - 1));   // 借力那一战：最后一下之前别打死
      if (d > 0) applyDamage(e, d, main ? crit : false); };
    u.pose = 'cast'; try { await (ws ? playWS : playXL)(u, ts, hit); } finally { u.pose = null; }
  };

  // ---------- 预载：开打先拉；在地图上闲着时也提前悄悄拉 ----------
  const knows = () => { try { const s = (S.hero && S.hero.skills) || []; return s.includes('xingluo2') || s.includes('pojun'); } catch (e) { return false; } };
  const soonWS = () => { try { return !(S.flags && S.flags.xlw_seen) && (S.hero.lv || 1) < 10; } catch (e) { return false; } };
  if (typeof startBattle === 'function') startBattle = (o => function (cfg) { const r = o.apply(this, arguments); try { if (knows()) XL.load(4); if (cfg && (cfg.sunKill || cfg.xlLend)) WS.load(4); } catch (e) {} return r; })(startBattle);
  setInterval(() => { try { const b = typeof battle !== 'undefined' && battle;
    if (b) { if (OP || boot) return; if (!b.P || b.P.ally || b.state !== 'menu') { XL.shutAll(); WS.shutAll(); return; }   // 点开仙术栏：把头一段先解开，点下去就能放
      if (b.menu && b.menu.sub) { if (b.cfg && b.cfg.xlLend) { if (WS.full()) WS.open(0); } else if (XL.full() && knows()) { XL.open(0); XL.open('t'); } } return; }
    if (!S.started || !world.map || (window.MAP_LOADING && MAP_LOADING()) || (window.IMG_GUARD && IMG_GUARD.pending > 6)) return;
    if (knows() && !XL.full()) XL.load(1); else if (soonWS() && !WS.full() && !XL.busy) WS.load(1); } catch (e) {} }, 700);
  try { R846Memory.onBattleEnd(() => { OP = null; quiet(false); XL.shutAll(); WS.shutAll(); if (S.flags && S.flags.xlw_seen) WS.drop(); }); } catch (e) {}

  // ---------- 试招 ----------
  async function test(k = 'xl', n = 3, bg = 'bg_night') {
    const wait = async (ok, ms) => { const t0 = performance.now(); while (!ok() && performance.now() - t0 < ms) await new Promise(r => setTimeout(r, 100)); return ok(); };
    const T = [['狼妖', 'm_wolf', 200], ['山魈', 'm_monkey', 230], ['树妖精', 'm_tree', 210], ['狼妖', 'm_wolf', 200], ['树妖精', 'm_tree', 210]];
    if (!battle) { try { dialog = null; world.locked = false; } catch (e) {} if (!S.hero.skills.includes('xingluo2')) S.hero.skills.push('xingluo2');
      startBattle({ title: '星落试招', bg, solo: true, cannotLose: true, exp: 0, gold: 0, enemies: T.slice(0, Math.max(1, Math.min(5, n))).map(([name, key, h]) => ({ name, key, hp: 9e6, maxhp: 9e6, atk: 1, def: 4, spd: 5, h, color: '#5a6a7a' })) }); }
    const P = k === 'ws' ? WS : XL; P.load(4);
    if (!await wait(() => battle && battle.state === 'menu' && !battle.P.ally && !battle.__warm && P.full(), 90000)) return '没等到出手（图 ' + P.got + '/' + (P.meta ? P.meta.pages.length : '?') + '）';
    battle.P.mp = Math.max(battle.P.mp, 60); if (k === 'ws') battle.cfg.xlLend = true; doHeroAction(k === 'ws' ? 'xl_wushang' : 'xingluo2'); return '放了';
  }
  window.R1224XL = { test, XL, WS, swords, get op() { return OP; } };
})();
