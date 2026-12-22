// ================= R1232 · 心魔「幻影剑」四招（只进测试版；作者 12-23 05:27：「那个心魔是用剑的幻影剑那种，每次出招带幻影，再给他出三四招，做好特效」）=================
// 素材：Codex R1042（剑光、残碑、碎影，横剑 / 重斩 / 合斩三套动作），裁边拼页；位置表 data.js。一律 24 帧每秒。
// 一、如影随形：两道剑影从身后走出，一道正面刺、一道绕到背后回刺，真身第三剑挑起。单体三剑，合计 1.0；防御一次管三剑。
// 二、分光化影：横剑一振，分出三道剑影，三个架势（举剑、腾空、横剑），前后错开扑出，每人 0.6。
// 三、慢了半寸：剑影先穿过去，是虚的，不伤人；静半拍，真身才到，一剑 1.2。没防住的「心乱」，出手推后。
// 四、断碑（蓄力大招）：蓄一回合，身后立起三道剑影和三块残碑（预告）。这一回合每次出手打中他，碎一道影（一次出手最多碎一道）；
//     下一回合剩下的剑影和真身合拢斩下，第 30 帧全体命中：三道影俱在 1.3，每碎一道轻 0.12。防御照旧减伤。斩完力竭一回合，受伤 +50%。
// 轮次：一 → 二 → 三 → 蓄力 → 断碑 → 力竭（自己数出手，不用 e.turn：力竭那一回合 e.turn 也会加一，会把第一招吃掉）。
// 出手时只把背景压暗三成（画在人物后面），收招还原。
// 回退：window.R1232XM_OFF = true 或网址带 ?xm1232off → 旧招式。
(() => {
  'use strict';
  const AI = window.R370_AI, H = window.R370_H, OLD = AI && AI.r427_xinmo, D = window.R1232XM_DATA;
  if (!OLD || !H || !D || window.R1232XM) return;
  const OFF = () => window.R1232XM_OFF || /[?&]xm1232off\b/.test(location.search);
  const FPS = 24, NOW = () => performance.now() / 1000, C = '#dfe9ff', RED = '#f0a9b6', FX = 330, FY = 590;
  const B = () => (typeof battle !== 'undefined' ? battle : null), snd = (n, v) => { try { playSnd(n, v); } catch (e) {} };
  const MUL = { sui: [.3, .3, .4], fen: .6, man: 1.2, bei: 1.3, sui1: .12 };
  const isXM = u => !!u && u._id === 'r427_xinmo';

  // ---------- 图页 ----------
  const PG = {}, BIG = ['bei', 'bei_b', 'xuli', 'xuli_b', 'xuli_in', 'xuli_in_b'];
  const page = (n, i) => { const k = n + '_' + i; let q = PG[k]; if (!q) { q = PG[k] = new Image(); q.decoding = 'async'; q.src = 'r1232xm/' + k + '.webp?v=1'; try { IMG_GUARD.bump(q); } catch (e) {} } return q; };
  const each = (names, fn) => { for (const n of names) for (let i = 0; i < (D.m[n] || { p: 0 }).p; i++) fn(n, i); };
  const load = names => each(names, page);
  const drop = names => each(names, (n, i) => { const k = n + '_' + i; if (PG[k]) { try { R846Memory.drop(PG[k]); } catch (e) {} delete PG[k]; } });
  const warm = names => each(names, (n, i) => { try { const q = page(n, i); if (q.decode) q.decode().catch(() => {}); } catch (e) {} });   // 出手前先解码，免得第一帧卡
  const SMALL = Object.keys(D.m).filter(n => !BIG.includes(n));
  let sheet = null;
  function preload() { if (!sheet) { sheet = new Image(); sheet.src = 'rig/../r427/xinmo.webp'; } load(SMALL); setTimeout(() => { if (B()) load(['xuli_in', 'xuli_in_b', 'xuli', 'xuli_b']); }, 2500); setTimeout(() => { if (B()) load(['bei', 'bei_b']); }, 6000); }
  // 画一帧：段名、第几帧（从 1 起）、原画布上哪一点对准当前原点
  function blit(n, f, ax, ay) { const m = D.m[n], r = m && m.f[f - 1]; if (!r) return; const q = page(n, r[0]); if (!q.complete || !q.naturalWidth) return; ctx.drawImage(q, r[1], r[2], r[3], r[4], r[5] - ax, r[6] - ay, r[3] / m.s, r[4] / m.s); }
  function fx1(n, f, x, y, flip) { const full = n.startsWith('bei'); ctx.save(); ctx.translate(x, y); if (flip) ctx.scale(-1, 1); blit(n, f, full ? 0 : 384, full ? 0 : 640); ctx.restore(); }

  // ---------- 人：真身和剑影 ----------
  const CELL = [0, 4, 5, 6, 7];   // 时序表里的 atlas 0～4 = 本体图集第几格
  const SC = () => { const V = (window.VSPRITES || {}).yw_r427_xinmo; return V ? V.h * ((window.VS_SCALE || {}).yw_r427_xinmo || 1) / V.meta.fh : .64; };
  function man(c, f, x, y, gh, right, a) { if (!(a > .01)) return; const s = SC(); ctx.save(); ctx.translate(x, y); ctx.scale(right ? -s : s, s); ctx.globalAlpha *= a;
    if (c === 'atlas' && !gh) { if (sheet && sheet.naturalWidth) { const k = CELL[f] || 0; ctx.drawImage(sheet, k % 3 * 551, Math.floor(k / 3) * 393, 551, 393, -342, -383, 551, 393); } }
    else blit(gh ? c + '_g' : c, c === 'atlas' ? f + 1 : f, 342, 383); ctx.restore(); }

  // ---------- 一场演出：A = { f（当前帧，带小数）, n, cast(f) → [[动作, 帧, x, y, 影, 朝右, 浓淡]…], fx(f) → [[段, 帧, x, y, 翻]…], ev: { 帧: 做什么（返回秒数 = 顿一下） } } ----------
  let A = null, CH = null, dim = 0, dimT = NOW(), LIST = [], FXN = [];
  const BR = [];   // 正在碎的影子
  function shown() { if (!A) return CH ? chargeCast(CH) : []; const f = Math.min(A.n, Math.floor(A.f)), now = A.cast(f), out = now.slice();
    for (const [k, a] of [[2, .36], [4, .18]]) if (f > k) { const p = A.cast(f - k); now.forEach((c, i) => { const q = p[p.length - now.length + i]; if (q && q[4] === c[4] && Math.hypot(q[2] - c[2], q[3] - c[3]) > 46) out.push([q[0], q[1], q[2], q[3] - .5, 1, q[5], a * Math.min(c[6], q[6])]); }); }   // 冲得快的时候身后拖两层影子
    return out; }
  function fxNow() { const o = A ? A.fx(Math.min(A.n, Math.floor(A.f))) : []; if (CH) o.push(chargeFx(CH)); for (let i = BR.length - 1; i >= 0; i--) { const q = BR[i], f = Math.floor((NOW() - q.t) * FPS) + 1; if (f > 14) BR.splice(i, 1); else o.push(['sui', f, q.x, q.y]); } return o; }
  const flush = y => { while (LIST.length && LIST[0][3] <= y) man(...LIST.shift()); };
  drawFx = (o => function (layer) { const L = layer || 0; if (!B() || (!A && !CH && !BR.length && dim < .005)) return o.apply(this, arguments);
    if (L === 0) { const t = NOW(), want = A ? .33 : CH ? .2 : 0, dt = Math.min(.1, t - dimT); dimT = t; dim += Math.max(-dt * 1.3, Math.min(dt * 1.9, want - dim));
      ctx.save(); ctx.fillStyle = `rgba(6,11,30,${dim})`; ctx.fillRect(-W, -H, W * 3, H * 3); ctx.restore();   // 只压背景：这一层在所有人后面
      FXN = fxNow(); LIST = shown().sort((p, q) => p[3] - q[3]); const r = o.apply(this, arguments); for (const q of FXN) fx1(q[0] + '_b', q[1], q[2], q[3], q[4]); if (A || CH) { const e = B().units.find(isXM); if (e && e.alive) bare(e); } return r; }
    if (L === 1) { flush(1e9); for (const q of FXN) fx1(...q); }
    return o.apply(this, arguments); })(drawFx);
  try { Object.defineProperty(IMG, '__xm_none', { configurable: true, get() { return undefined; } }); } catch (e) {}
  // 演出时：影子、血条、名字先画（垫在所有人下面，不压在人身上），人按前后次序画
  let bare = null;
  drawUnit = (o => { bare = function (u) { const k = u.key, v = u._vk; u.key = '__xm_none'; u._vk = undefined; try { o.call(this, u); } finally { u.key = k; u._vk = v; } };
    return function (u) { if (!A && !CH) return o.apply(this, arguments); flush(u.y); if (!isXM(u) || !u.alive) return o.apply(this, arguments); }; })(drawUnit);

  async function perform(e, P) { const b = B(); A = P; P.f = 1; let last = NOW(), done = 0, hold = 0;
    try { while (P.f < P.n + 1) { for (let k = done + 1; k <= Math.min(P.n, Math.floor(P.f)); k++) { done = k; if (P.ev[k]) hold = Math.max(hold, P.ev[k]() || 0); }
        const me = P.cast(Math.min(P.n, Math.floor(P.f))).filter(c => !c[4]).pop(); if (me) { e.ox = me[2] - e.x; e.oy = me[3] - e.y; }
        await nextFrame(); const t = NOW(), dt = Math.min(.1, t - last); last = t; if (hold > 0) hold -= dt; else P.f += dt * FPS; if (B() !== b || b.state === 'end') break; }
    } finally { if (A === P) A = null; e.ox = 0; e.oy = 0; e._va = null; } }

  // 站位表是按心魔 (330,590)、目标 (975,615) 画的：起点跟真实站位走，终点跟真实目标走
  const warp = (e, x0, y0, X1, Y1) => c => { const t = Math.max(0, Math.min(1, (c[2] - FX) / (x0 - FX))); return [c[0], c[1], c[2] + t * (X1 - x0) + (1 - t) * (e.x - FX), c[3] + t * (Y1 - y0) + (1 - t) * (e.y - FY), c[4], c[5], c[6]]; };
  const seq = (name, w, keep) => { const L = D.a[name].map(q => q.c.filter((c, i) => !keep || keep(c, i)).map(w)); return f => L[Math.max(1, Math.min(L.length, f)) - 1]; };
  const cut = (L, P) => L.filter(q => q[1] >= 1 && q[1] <= D.m[q[0]].f.length).map(q => [q[0], q[1], P.x, P.y]);
  function hits(e, P, list, cr) { let R = null; const sum = list.reduce((a, x) => a + x, 0) || 1; return i => { if (!P.alive) return false; if (!R) { const { d, crit } = dmgCalc(e, P, sum, cr == null ? .08 : cr); R = { d, crit, g: H.guard(P) }; }   // 一招的伤害按总倍率算一次，再分到每一剑上（分开算的话，每一剑都要被护甲扣一遍，三剑合起来还不如一剑）；一次防御管这一招的每一剑
    applyDamage(P, Math.max(1, Math.round(R.d * R.g * list[i] / sum)), R.crit && i === list.length - 1); return R.g < 1; }; }
  const begin = (e, name, col, clips) => { e._va = null; e.pose = null; warm(clips); H.big(name, col, 62); };

  async function suiXing(e, b, P) { begin(e, '如影随形', C, ['ci', 'ci_b', 'ci2', 'ci2_b', 'ci3', 'ci3_b', 'atlas_g']); const h = hits(e, P, MUL.sui);
    await perform(e, { name: 'ru', n: 38, cast: seq('ru', warp(e, 975, 615, P.x, P.y)), fx: f => cut([['ci', f - 3], ['ci2', f - 11], ['ci3', f - 19]], P),
      ev: { 1: () => snd('sfx_sword_ring', .6), 6: () => snd('sfx_swing', .7), 10: () => { h(0); snd('sfx_hit', .5); S.shake = 4; return .04; }, 14: () => snd('sfx_swing', .7), 18: () => { h(1); snd('sfx_hit', .5); S.shake = 4; return .04; }, 23: () => snd('sfx_sword_ring', .8), 27: () => { h(2); snd('sfx_crit', .7); S.shake = 11; return .09; } } }); }

  // 三道剑影三个架势，出场、列位、扑出都前后错开；和真身站在一起像四个人
  const ST = [ { c: 'zhong', in: 3, hold: [7, 8, 9], go: [9, 10, 11], hit: 12, out: [12, 13, 13, 14, 14, 15, 15, 15], L: [206, -58] },
    { c: 'he', in: 1, hold: [5, 6, 7], go: [9, 11, 12], hit: 14, out: [15, 16, 17, 18, 18, 19, 20, 20], L: [112, -10], up: 16 },
    { c: 'heng', in: 5, hold: [9, 10, 11], L: [318, 36] } ];
  async function fenGuang(e, b) { begin(e, '分光化影', C, ['qi', 'qi_b', 'fen', 'fen_b', 'heng', 'heng_g', 'zhong_g', 'he_g', 'atlas_g']);
    const hs = H.heroes(b).slice().sort((p, q) => p.y - q.y), T = [0, 1, 2].map(i => { const P = hs[i % hs.length], back = i >= hs.length || (i === 0 && hs.length > 1), d = 19 + [0, 5, 2][i];   // 站得最靠后的那个从身后来一剑；人不够三个，多出来的剑影从背后补在同一个人身上
      return { P, s: ST[i], back, a: 6 + i * 2, d, h: d + 6, X: P.x + (back ? 96 : -140), Y: P.y + (back ? 2 : 0) }; });
    const HT = new Map(hs.map(P => { const n = T.filter(t => t.P === P).length; return [P, { i: 0, f: hits(e, P, Array(n).fill(MUL.fen / Math.max(1, n)), .05) }]; }));
    const c = (n, fr, x, y, r, a) => [n, fr, x, y, 1, r, a];
    const one = (t, f) => { const s = t.s, j = f - t.a, lx = e.x + s.L[0], ly = e.y + s.L[1] - (s.up || 0); if (j < 0) return null;
      if (f < t.d) { const k = 1 - Math.pow(1 - Math.min(1, j / 8), 2); return c(s.c, j < 8 ? Math.min(s.hold[0], s.in + Math.floor(j * .7)) : s.hold[Math.min(2, Math.floor((j - 8) / 2))], e.x + (lx - e.x) * k, e.y + (ly - e.y) * k, 1, .84 * Math.min(1, (j + 1) / 5)); }
      if (f < t.h) { const k = (f - t.d + 1) / (t.h - t.d + 1), x = lx + (t.X - lx) * k, y = ly + (t.Y - ly) * k - Math.sin(k * Math.PI) * (t.back ? 96 : 34), r = t.back && k > .72 ? 0 : 1; return s.go ? c(s.c, s.go[Math.min(2, Math.floor(k * 3))], x, y, r, .88) : c('atlas', 2, x, y, r, .88); }
      const q = f - t.h, a = .88 * (1 - Math.max(0, q - 2) / 8); return a <= .01 ? null : s.go ? c(s.c, q < 2 ? s.hit : s.out[Math.min(7, q - 2)], t.X, t.Y, t.back ? 0 : 1, a) : c('atlas', q < 4 ? 3 : 4, t.X, t.Y, t.back ? 0 : 1, a); };
    const ev = {}, on = (k, fn) => { const g = ev[k]; ev[k] = () => Math.max((g && g()) || 0, fn() || 0); }, n = 50;
    on(1, () => snd('sfx_charge', .5)); T.forEach((t, i) => { on(t.a, () => snd('sfx_sword_ring', .5 + i * .05)); on(t.d, () => snd('sfx_swing', .7));
      on(t.h, () => { const q = HT.get(t.P); b._aoe = 1; try { q.f(q.i++); } finally { b._aoe = 0; } snd('sfx_hit', .6); S.shake = 8; return .035; }); });
    await perform(e, { name: 'fen', n, ev, cast: f => { const o = T.map(t => one(t, f)).filter(Boolean); o.push(['heng', f <= 12 ? f : f < n - 11 ? 12 : Math.max(1, n + 1 - f), e.x, e.y, 0, 1, 1]); return o; },
      fx: f => { const o = f <= 24 ? [['qi', f, e.x, e.y]] : []; for (const t of T) { const k = f - t.h + 9; if (k >= 1 && k <= 24) o.push(['fen', k, t.P.x, t.P.y, t.back]); } return o; } }); }

  async function manBan(e, b, P) { begin(e, '慢了半寸', RED, ['xu', 'xu_b', 'man', 'man_b', 'zhong', 'zhong_g', 'atlas_g']); const h = hits(e, P, [MUL.man]);
    await perform(e, { name: 'man', n: 43, cast: seq('man', warp(e, 975, 615, P.x, P.y)), fx: f => cut([['xu', f], ['man', f - 7]], P),
      ev: { 1: () => snd('sfx_sword_ring', .5), 5: () => snd('sfx_swing', .6), 7: () => floatText(P.x, P.y - P.h - 24, '虚', '#c9d3e6', 34), 16: () => .16 /* 静半拍 */, 20: () => snd('sfx_swing', .9),
        24: () => { if (!P.alive) return 0; const g = h(0); snd('sfx_crit', .9); S.shake = 14; if (!g && P.alive) { P.gauge = Math.min(P.gauge || 0, -40); floatText(P.x, P.y - P.h - 30, '心乱', RED, 34); } return .11; } } }); }

  // ---------- 四、断碑 ----------
  const OFS = [[-221, -59], [-88, -161], [103, -108]];   // 三道剑影立在哪（相对心魔脚底）
  const ping = (n, a, b) => { const L = b - a, k = n % (L * 2); return a + (k > L ? L * 2 - k : k); };
  function chargeCast(q) { const e = q.e, f = (NOW() - q.t) * FPS, o = []; if (!e.alive) return o;
    OFS.forEach((s, i) => { const t = f - (2 + i * 6); if (t < 0) return; const gone = q.dead[i] ? Math.max(0, 1 - ((NOW() - q.dead[i]) * FPS - 3) / 5) : 1, k = 1 - Math.pow(1 - Math.min(1, t / 9), 2);
      o.push(['heng', t < 9 ? 11 : ping(Math.floor((t + i * 9) / 5), 8, 12), e.x + s[0], e.y + s[1] + (1 - k) * 70, 1, 1, .82 * Math.min(1, t / 8) * Math.min(1, gone)]); });
    o.push(['heng', f < 12 ? Math.max(1, Math.floor(f) + 1) : ping(Math.floor(f / 5), 8, 12), e.x + (e.hurt > 0 ? Math.sin(NOW() * 80) * 8 * e.hurt : 0), e.y, 0, 1, 1]); return o; }
  function chargeFx(q) { const f = Math.floor((NOW() - q.t) * FPS) + 1; return f <= 24 ? ['xuli_in', f, q.e.x, q.e.y] : ['xuli', (f - 25) % 48 + 1, q.e.x, q.e.y]; }
  const left = () => (CH ? CH.dead.filter(x => !x).length : 0);
  async function chargeBei(e) { warm(['heng', 'heng_g', 'xuli_in', 'xuli_in_b', 'xuli', 'xuli_b']); load(['bei', 'bei_b']); CH = { e, b: B(), t: NOW(), dead: [0, 0, 0], last: 0 };
    e._charge = '剑影在他身后立起——「断碑」，防御，或抢先击碎剑影！'; e.pose = null; e._va = null; snd('sfx_charge'); S.shake = 6;
    for (let i = 0; i < 3; i++) setTimeout(() => { if (CH) snd('sfx_sword_ring', .45 + i * .15); }, 90 + i * 250); H.big('剑影凝碑', C, 50); await sleep(1300); return true; }
  function shatter(e) { const i = [2, 1, 0].find(k => !CH.dead[k]); if (i == null) return; CH.dead[i] = NOW(); BR.push({ t: NOW(), x: e.x + OFS[i][0], y: e.y + OFS[i][1] }); snd('sfx_crit', .6); const n = left(); floatText(e.x + OFS[i][0], e.y + OFS[i][1] - 250, n ? '碎影 · 余 ' + n : '剑影尽碎', '#bcd4ff', 34); }
  applyDamage = (o => function (t, d) { const r = o.apply(this, arguments); try { if (CH && isXM(t) && t._charge && d > 0 && t.alive && NOW() - CH.last > .9) { CH.last = NOW(); shatter(t); } } catch (e) {} return r; })(applyDamage);
  async function duanBei(e, b) { const live = CH ? CH.dead.map(x => !x) : [true, true, true], m = MUL.bei - MUL.sui1 * (3 - live.filter(Boolean).length), hs = H.heroes(b), all = (b.heroes || [b.P]).filter(Boolean);
    e._charge = null; e._va = null; warm(['he', 'he_g', 'bei', 'bei_b']);
    const dx = all.reduce((s, u) => s + u.x, 0) / all.length - 1090, dy = all.reduce((s, u) => s + u.y, 0) / all.length - 581.67, HT = hs.map(P => [P, hits(e, P, [m], .05)]), w0 = warp(e, 760, 590, 760 + dx, 590 + dy);   // 影子腾空别飞出画面顶上
    await perform(e, { name: 'bei', n: 72, cast: seq('bei', c => { const q = w0(c); if (q[4]) q[3] = Math.max(q[3], 272 + (q[2] - 700) * .02); return q; }, (c, i) => !c[4] || live[i]) /* 站位表里影子排在真身前面，次序就是第一、二、三道；碎掉的不出场 */, fx: f => [['bei', f, dx, dy]],
      ev: { 1: () => { CH = null; snd('sfx_sword_ring', .8); }, 6: () => snd('sfx_swing', .7), 12: () => snd('sfx_charge', .8), 19: () => .12, 25: () => snd('sfx_swing', 1),
        30: () => { H.big('断碑', '#eef6ff', 78); b._aoe = 1; try { for (const [P, h] of HT) if (P.alive) h(0); } finally { b._aoe = 0; } snd('sfx_boom', .95); snd('sfx_crit', .6); S.shake = 22; return .14; }, 40: () => snd('sfx_rock', .7) } });
    drop(BIG); await H.tired(e); return true; }

  AI.r427_xinmo = async (e, b) => { if (OFF()) return OLD(e, b);
    const hs = H.heroes(b); if (!hs.length) return true; e._xmN = (e._xmN || 0) + 1; const t = e._xmN % 5, P = hs[Math.floor(Math.random() * hs.length)];
    if (e._charge) return duanBei(e, b); CH = null; if (t === 4) return chargeBei(e);
    if (t === 2) await fenGuang(e, b); else if (t === 3) await manBan(e, b, P); else await suiXing(e, b, P);
    e.pose = null; return true; };
  const clear = () => { A = null; CH = null; BR.length = 0; LIST = []; dim = 0; };
  startBattle = (o => function (cfg) { clear(); const r = o.apply(this, arguments); try { if (!OFF() && ((cfg && cfg.enemies) || []).some(isXM)) preload(); } catch (e) {} return r; })(startBattle);
  setInterval(() => { try { const b = B(); if (!b) { if (CH || A || BR.length || dim) clear(); if (PRE && NOW() - PRE < 150) return; PRE = 0; if (Object.keys(PG).length) drop(Object.keys(D.m)); return; } PRE = 0; if (CH && (CH.b !== b || !CH.e.alive || (!CH.e._charge && !A && NOW() - CH.t > 1.6))) CH = null; } catch (e) {} }, 400);
  // 入梦那段对话一开始就在后面先下图，开打时不等
  let PRE = 0; say = (o => function (who, text) { try { if (!OFF() && String(text || '').indexOf('（眼前骤然一暗') >= 0) { PRE = NOW(); load(SMALL); } } catch (e) {} return o.apply(this, arguments); })(say);
  // 试看：控制台 await R1232XM.demo() → 开这一仗，五段依次放完（如影随形、分光化影、慢了半寸、蓄力并碎一道影、断碑），放完接着正常打。demo('fen') 只看一招（ru / fen / man / bei）
  async function demo(only) { const wait = async (f, s) => { const t = NOW(); while (!f() && NOW() - t < s) await sleep(60); };
    if (!B()) { if (!IMG.bg_r427_dream) { const q = new Image(); q.onload = () => { IMG.bg_r427_dream = q; }; q.src = 'r427/bg_dream.webp?v=1&d=1'; await wait(() => IMG.bg_r427_dream, 6); } world.locked = true; R427.fightElite('xinmo', 1).then(() => { world.locked = false; S.scene = drawMap; }); await wait(B, 6); }
    const b = B(), e = b && b.enemies.find(isXM); if (!e) return '没开成';
    b.state = 'act'; b.menu = null; load(Object.keys(D.m)); await wait(() => S.fade < .05 && !(window.LOADING_SHOWN && LOADING_SHOWN()) && Object.values(PG).every(q => q.complete && q.naturalWidth), 25);
    const heal = () => { for (const u of b.heroes) { u.alive = true; u.hp = u.maxhp; } }, hs = b.heroes, on = k => !only || only === k, gap = () => sleep(650);
    if (on('ru')) { heal(); await suiXing(e, b, hs[0]); await gap(); } if (on('fen')) { heal(); await fenGuang(e, b); await gap(); } if (on('man')) { heal(); await manBan(e, b, hs[hs.length - 1]); await gap(); }
    if (on('bei')) { heal(); await chargeBei(e); await sleep(900); applyDamage(e, 30, false); await sleep(1500); await duanBei(e, b); } heal(); b.state = 'run'; return '放完了'; }
  window.R1232XM = { MUL, demo, get A() { return A; }, get CH() { return CH; }, left, preload, clear, PG, suiXing, fenGuang, manBan, chargeBei, duanBei };
})();
