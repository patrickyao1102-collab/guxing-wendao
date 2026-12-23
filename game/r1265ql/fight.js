// ================= R1265 · 开场第一战：四象剑坪 · 青龙 =================
// 作者 12-23：开场就打青龙；P1、P2；要出招、有特效、喊话；青龙之魂掉一颗。台词 Gemini 定稿（一字不改），配音 r1265ql/vo/。
//   龙怎么动 = ql.js；雷 = Codex R1058 手绘帧（fx.js）；声音 = r1251open/sfx（小云雀）。
//   一段（四象剑坪）：龙从天外飞进来盘好 → 龙角引雷 / 龙口雷柱轮着来
//   二段（一半血，云海之上）：它冲天而去，云漫上来，再睁眼已经在云海顶上；它在云里一段一段钻进钻出，出手时才整个探出来 → 雷柱贯海 / 万雷砸落 / 龙扫云海
//   收尾：斩散，整条龙化成一道光，收成一颗青龙之魂。
// 作者 12-23 14:01：「这就是普通的战斗」→ 这一场只有青龙说话，出场、每招、起身、散去各一句；星旋和叶孤星不出声。
// 开打：await QLFIGHT.run()。不改旧战斗，旧战斗也碰不到这里。
(function () {
  'use strict';
  if (window.QLFIGHT || !window.QL || !window.QLFX || typeof startBattle !== 'function' || typeof addFx !== 'function') return;
  const V = '?v=1', BG = 'ql_night', FACE = 'ql_face', SOULIM = new Image(), clamp = (v, a, b) => v < a ? a : v > b ? b : v, sm = QL.sm;
  const now = () => performance.now() / 1000, B = () => typeof battle !== 'undefined' ? battle : null;
  // ---------- 声音 ----------
  const mute = () => { try { return document.hidden || typeof AUD === 'undefined' || AUD.muted || !AUD.mode; } catch (e) { return true; } };
  // 雷：小云雀 12-23 抽的雷声和龙吟叠出来的（作者：雷声不够）。响的时候曲子压下去一点，别的打击声让开
  let thOn = 0; const LOUD = new Set();   // 正在响的音效：青龙一开口就压下去
  // 曲子一直要听得见（作者 12-23 16:55：战斗背景音乐没有了 —— 以前这里压到两成，一句接一句压着，等于没放）：k = 让到几成
  const DK = { until: 0, base: 0, talk: 0 };   // talk = 青龙说到什么时候：这段里曲子一直压着，别的声音不许把它抬起来
  function duck(d = 1.2, k = .6) { try { if (mute() || !AUD.musicGain) return; const g = AUD.musicGain.gain, t = AC.currentTime; if (t < DK.talk && k > .3) return; if (t >= DK.until || !DK.base) DK.base = g.value; const v = DK.base; DK.until = Math.max(DK.until, t + d + .8); g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(v * k, t + .08); g.setValueAtTime(v * k, t + d); g.linearRampToValueAtTime(v, t + d + .7); } catch (e) {} }
  // 雷：比说话声低一截；它还在说话的时候雷再让一半
  const TH = .8, talking = () => !!(cur && !cur.paused && !cur.ended && now() < talkEnd);
  function thunder(n, d = 1.8, v = 1) { thOn = now() + d; farAt = now() + d + 5; duck(Math.min(d, 1), .8); snd(n, v * TH * (talking() ? .5 : 1)); }
  // 等它这句话说完（最多等 ms），再落雷
  async function said(ms = 3200) { const t0 = now(); while (talking() && (now() - t0) * 1000 < ms) await sleep(30); }
  // 天边一直有闷雷在滚，隔几秒一阵；进了云里更近更响
  let farAt = 0, farN = 0;
  function far() { const b = B(); if (!b || !b.cfg || !b.cfg.ql || SEA.off || b.state === 'end') return; const t = now(); if (!farAt) { farAt = t + 6; return; } if (t < farAt) return; if (talking()) { farAt = t + 1.5; return; } farAt = t + 8 + Math.random() * 4; snd(farN++ % 2 ? 'th_far2' : 'th_far1', SEA.on ? .7 : .5); }
  function snd(n, v = .8) { if (mute()) return; if (talking() && !/^th_/.test(n)) v *= .4;   /* 它在说话，龙吟、云声都让开（作者 12-23 17:58：听不清讲什么） */ try { const a = new Audio('r1251open/sfx/' + n + '.mp3' + V); a.volume = Math.min(1, v); LOUD.add(a); a.onended = () => LOUD.delete(a); a.play().catch(() => {}); } catch (e) {} }
  const LINE = { q_in: '睡得太久，山海都换过了……就你？', q_horn1: '听听，万年前的天声。', q_horn2: '这一落，曾把山劈成两半。', q_beam1: '沧海，就是这么蒸干的。', q_beam2: '眼前的一切，该空了。', q_sky1: '脚下的路，不归你了。', q_sky2: '踏哪一步，都是绝地。', q_sweep1: '满地的尘，一并吹干净。', q_sweep2: '草木皆伏，何况是你。', q_who: '你就是这一代，被九曜剑典选中的人？', q_first: '上一个是长青剑仙。让我试试，你比他差多少。', q_up: '竟还站着。抬头，看看当年的天。', q_end: '好剑。你过了我这一关，青龙之魂，拿去吧。' };
  const DUR = { q_in: 7.0, q_horn1: 3.85, q_horn2: 3.85, q_beam1: 3.95, q_beam2: 3.85, q_sky1: 3.85, q_sky2: 3.5, q_sweep1: 3.6, q_sweep2: 3.6, q_who: 5.1, q_first: 6.7, q_up: 4.9, q_end: 7.35 };   // 12-24 作者选定 1432 那版（更沙哑、慢一点），每句长一点
  let cur = null, SUB = null, talkEnd = 0;   // talkEnd = 这句话说到什么时候（后面的余音不算）
  const MUTEQ = new Set();   // 还没配音的句子放这里
  function shout(id) {   // 出声 + 底下一行字，不拖出手
    SUB = { id, t0: now(), s: LINE[id], d: DUR[id] };
    try { if (cur) cur.pause(); } catch (e) {} cur = null; if (mute() || MUTEQ.has(id)) return DUR[id]; try { if (localStorage.getItem('r227_vo_off') === '1') return DUR[id]; } catch (e) {}
    try { const a = cur = new Audio('r1265ql/vo/' + id + '.mp3?v=2'); a.volume = .85; talkEnd = now() + DUR[id] - .25; duck(DUR[id], .28); try { DK.talk = AC.currentTime + DUR[id]; } catch (e) {} for (const q of LOUD) if (!q.ended && !q.paused) q.volume *= .4; a.play().catch(() => {}); } catch (e) {} return DUR[id]; }
  // 青龙的对话立绘（Codex R1076，作者 12-23 18:59「青龙对话立绘你没有设置……也要有表情」）：正经说话进对话框、带表情；出招时喊的那句还是底下一行字
  const PT = { wei: '威严', kan: '打量', shi: '试探', nu: '发怒', ren: '认可' }, FACEOF = { q_in: 'wei', q_who: 'kan', q_first: 'shi', q_up: 'nu', q_end: 'ren' };
  function faces(on = 1) { if (typeof IMG === 'undefined' || typeof SPEAKERS === 'undefined') return; for (const k in PT) { const key = 'p_ql_' + k; if (!on) { delete IMG[key]; continue; } SPEAKERS['青龙·' + PT[k]] = { p: key, name: '青龙', color: '#9ff0d8' }; if (IMG[key]) continue; const im = new Image(); im.onload = () => { IMG[key] = im; }; im.src = 'r1265ql/pt/' + k + '.webp' + V; } SPEAKERS['青龙'] = SPEAKERS['青龙'] || { p: 'p_ql_wei', color: '#9ff0d8' }; }
  // 龙头比人大：整幅 480×720 贴着左边画满，对话框照旧盖在下面（按 Codex 说明的摆法），不走给人用的那个小框
  if (typeof drawDialog === 'function') drawDialog = (o => function () { const d = dialog; if (d && d.p && /^p_ql_/.test(d.p)) { d._ql = d.p; d.p = null; }
    if (d && d._ql) { const im = IMG[d._ql]; if (im && im.width) { const k = ease(d.slide); ctx.save(); ctx.globalAlpha *= k; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, lerp(-480, 0, k), 0, 480, 720); ctx.restore(); } }
    return o.apply(this, arguments); })(drawDialog);
  // 立绘出来时，场景里那条龙让开，不然两个龙头挤在一处；说完再回来
  let dimV = 1, dimT = 1; const dim = () => { dimV += (dimT - dimV) * .2; return dimV < .02 ? 0 : dimV > .98 ? 1 : dimV; }, dimmed = f => { const a = dimV < .02 ? 0 : dimV; if (!a) return false; ctx.save(); ctx.globalAlpha *= a; try { f(); } finally { ctx.restore(); } return true; };
  async function speak(id) { faces(); const b = B(), h = b && b._cineHide; if (b) b._cineHide = 1; shout(id); SUB = null; dimT = 0; try { await say('青龙·' + PT[FACEOF[id] || 'wei'], LINE[id]); } finally { dimT = 1; if (b) b._cineHide = h; } try { if (cur) cur.pause(); } catch (e) {} cur = null; talkEnd = 0; }
  function drawSub() {
    if (!SUB) return; const t = now() - SUB.t0, a = Math.min(1, t * 6) * Math.min(1, (SUB.d + .5 - t) * 3); if (a <= 0) { SUB = null; return; }
    ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `46px ${typeof BRUSH !== 'undefined' ? BRUSH : FONT}`; textOutline(SUB.s, 640, B() && !B()._cineHide && B().state !== 'end' ? 622 : 668, '#d9fff2', '#04101a', 10); ctx.restore(); }

  // ---------- 这一战的东西 ----------
  let L = null, U = null, P2 = false, FXON = [], hold = 0, HERE = false;
  const solo = b => b.main || b.P, feet = P => [P.x + (P.ox || 0) * .4, P.y], chest = P => [P.x + (P.ox || 0) * .4 - 6, P.y - (P.h || 250) * .47];
  let XOP = null;
  function back(late) {   // 画在所有人身后：压暗 → 地光 → 龙；二段整张换成云海
    const X = window.R1271XL && R1271XL.op; if (X !== XOP) { XOP = X; if (X) { const b = B(); for (const w of SEA.W) w.leave(); addFx({ life: 60, layer: 0, draw(f) { if (B() !== b || XOP !== X) { f.life = 0; return; } back(1); } }); } }
    if (X && !late) return; SEA.thin += ((X ? .3 : 1) - SEA.thin) * .06;
    far(); pace(); hint(); dim();
    if (!L) return; if (SEA.on) return SEA.back(ctx); const d = clamp((L.pw - .12) * .28, 0, .26); if (d > .004) { ctx.save(); ctx.fillStyle = `rgba(2,6,18,${d})`; ctx.fillRect(-40, -40, 1360, 800); ctx.restore(); }
    if (L.gone || !dimmed(() => L.drawBack(ctx))) L.step(); }
  function front() {
    if (!L) return; for (const o of FXON.slice()) { const x = now() - o.t0; if (x > o.d) { FXON.splice(FXON.indexOf(o), 1); if (o.end) o.end(); continue; } try { o.draw(x); } catch (e) { console.warn('R1265 fx', e); } }
    if (!L.gone && !SEA.on) dimmed(() => L.drawFront(ctx));
    drawSub(); }
  // ---------- 二段：特效云（sea/，Codex R1072；满屏大招 R1069）----------
  // 作者 12-23 14:36：「不是把背景变成云海……是特效云，整个身体在云中穿来穿去，神龙见首不见尾，一条无比庞大的巨龙」；14:39：「被打的时候还在乱跑就不对了，应该停下来」。
  //   背景还是四象剑坪。云从三面涌进来，一团一团各自翻卷；龙身从云和云之间过：远处那截（0 层）→ 上 / 右上 / 右下的云 → 中间那截（1 层）→ 左边的云 → 近处那截和探出来的头（2 层）→ 左下的云 → 地雾 → 人
  //   L = 探出来的头和前半截（停着、出招、挨剑都是它）；W = 在云里穿的身子，没有头也没有尾的时候就是远处一直在动的那截
  const SM = window.R1265SEA || {}, D2R = Math.PI / 180;
  const CLOUD = [{ n: 'ca', x: 661, y: 43, s: .545, r: 3, f: 3, z: 0 }, { n: 'cb', x: 1072, y: 173, s: .527, r: 8, f: 15, z: 0 }, { n: 'ca', x: 1254, y: 424, s: .46, m: 1, r: -13, f: 10, z: 0 }, { n: 'cc', x: 668, y: 296, s: .34, r: -6, f: 5, z: 0, late: 1 }, { n: 'cb', x: 180, y: 283, s: .579, m: 1, r: 12, f: 0, z: 1 }, { n: 'cb', x: 31, y: 549, s: .38, r: 19, f: 17, z: 2 }, { n: 'cc', x: 236, y: 668, s: .62, r: 5, f: 12, z: 2, late: 1 }];
  const PATH = {
    near: { L: 2, k: 1.75, dir: 1, p: [[-420, 400], [-90, 200], [230, 132], [500, 270], [560, 520], [470, 780], [410, 1120]] },
    near2: { L: 2, k: 1.75, dir: -1, p: [[90, 1130], [140, 800], [330, 560], [560, 440], [690, 250], [700, 0], [660, -330]] },
    up: { L: 1, k: 1.25, dir: -1, p: [[150, 285], [330, 418], [560, 430], [742, 322], [790, 110], [760, -230]], h: [120, 0] },
    down: { L: 1, k: 1.25, dir: 1, p: [[500, -250], [610, 60], [690, 250], [600, 404], [400, 424], [150, 290]], h: [0, 130] },
    farA: { L: 0, k: .82, dir: 1, p: [[1230, 430], [1090, 352], [910, 296], [776, 214], [690, 50]], h: [80, 50] },
farE: { L: 0, k: .8, dir: -1, p: [[640, 40], [716, 226], [846, 330], [1010, 340], [1240, 430]], h: [60, 90] } };
  const ROUTE = [['farE', 'down', 'near', 'up', 'farA'], ['near', 'farE'], ['near2', 'farA'], ['down', 'near', 'farE'], ['near2', 'farE'], ['near', 'farA']];
  const SEA = { thin: 1, on: 0, t0: 0, bs: [], im: {}, reel: {}, now: null, W: [], turn: 0, off: 0, use(l) { L = l; }, reset() { SEA.thin = 1; SEA.on = 0; SEA.bs = []; SEA.W = []; SEA.turn = 0; SEA.off = 0; SEA.now = null; },
    img(n) { let i = SEA.im[n]; if (!i) { i = SEA.im[n] = new Image(); i.decoding = 'async'; i.src = 'r1265ql/sea/' + n + '.webp' + V; try { window.IMG_GUARD && IMG_GUARD.bump(i); } catch (e) {} } return i; }, ok(n) { const i = SEA.img(n); return i.complete && i.naturalWidth ? i : null; },
    load() { for (const n in SM.film || {}) SEA.want(n); for (const n of Object.keys(SM.at || {}).concat(Object.keys(SM.fx || {}), ['kong', 'yuan', 'zhong', 'jin', 'jiao'])) SEA.img(n); }, drop() { for (const n in SEA.reel) SEA.end(n); SEA.reel = {}; SEA.im = {}; SEA.cv = null; SEA.reset(); },
    ready: () => Object.keys(SM.at || {}).every(n => SEA.ok(n)),
    // 一团翻卷的云：t 秒 → 第几格，前后两格过渡
    puff(c, o, t, a, k = 1) { const i = SEA.ok(o.n), q = SM.at[o.n]; if (!i || a <= .01) return; const n = q.f.length, p = ((t * 12 + o.f / 2) % n + n) % n, j = Math.floor(p), m = p - j; c.save(); c.translate(o.x + (o.dx || 0), o.y + (o.dy || 0)); c.rotate(o.r * D2R); c.scale((o.m ? -1 : 1) * o.s * k, o.s * k); c.translate(-q.w / 2, -q.h / 2); const a0 = c.globalAlpha * a; for (const [u, w] of [[j, 1], [(j + 1) % n, m]]) { const z = q.f[u]; if (w > .02) { c.globalAlpha = a0 * w; c.drawImage(i, z[0], z[1], z[2], z[3], z[4], z[5], z[6], z[7]); } } c.restore(); },
    burst(x, y, k, l) { SEA.bs.push({ x, y, k, l, t0: now(), n: ['ba', 'bb', 'bc'][(Math.random() * 3) | 0] }); },
    bursts(c, l) { for (const o of SEA.bs.slice()) { const f = (now() - o.t0) * F24; if (f > 17) { SEA.bs.splice(SEA.bs.indexOf(o), 1); continue; } if (o.l === l) SEA.cell(c, o.n, 1 + f, o.x, o.y, o.k); } },
    cell(c, n, f, x, y, k = 1, a = 1) { const i = SEA.ok(n), q = (SM.fx || {})[n]; if (!i || !q || a <= 0) return; const j = Math.floor(f), m = f - j, a0 = c.globalAlpha * a; c.save(); c.translate(x, y); c.scale(k * q.s, k * q.s); c.translate(-q.ax, -q.ay); for (const [u, w] of [[j, 1], [j + 1, m]]) { const z = q.f[u - 1]; if (z && w > .02) { c.globalAlpha = a0 * w; c.drawImage(i, z[0], z[1], z[2], z[3], z[4], z[5], z[6], z[7]); } } c.restore(); },
    // 胶片：满屏大招一帧一张 webp 接成一个文件，边播边解码，手里只留前后几张
    want(n) { if (SEA.reel[n] || !(SM.film || {})[n]) return; const R = SEA.reel[n] = { ok: 0, m: new Map() }; fetch('r1265ql/sea/' + n + '.bin' + V).then(q => q.ok ? q.arrayBuffer() : Promise.reject(q.status)).then(b => { R.b = b; R.ok = 1; }).catch(e => { R.bad = 1; console.warn('R1265 film', n, e); }); },
    has: n => !!(SEA.reel[n] && SEA.reel[n].ok), cue(n, i, k = 7) { const R = SEA.reel[n], T = SM.film[n]; if (!R || !R.ok) return; for (const [j, v] of R.m) if (j < i - 3 || j > i + k + 2) { if (v && v.close) v.close(); R.m.delete(j); } for (let j = Math.max(0, i); j <= i + k && j < T.length; j++) if (T[j] && !R.m.has(j)) { R.m.set(j, 0); createImageBitmap(new Blob([new Uint8Array(R.b, T[j][0], T[j][1])], { type: 'image/webp' })).then(b => { if (R.m.has(j) && SEA.reel[n] === R) R.m.set(j, b); else b.close(); }).catch(() => {}); } },
    film(c, n, f, dx, dy) { const R = SEA.reel[n], T = SM.film[n], i = Math.floor(f) - 1; if (!R || !R.ok || i < 0 || i >= T.length) return; SEA.cue(n, i); let j = i; while (j >= 0 && j > i - 4 && !R.m.get(j)) j--; const b = j >= 0 && R.m.get(j), q = b && T[j]; if (!b) return; if (dx < 4) { c.drawImage(b, q[2] + dx, q[3] + dy, q[4], q[5]); return; }
      const k = SEA.cv || (SEA.cv = Object.assign(document.createElement('canvas'), { width: 1280, height: 720 })), g = k.getContext('2d'); g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, 1280, 720); g.drawImage(b, q[2] + dx, q[3] + dy, q[4], q[5]);   // 整张跟着龙嘴右移时，左边那条边化开
      const m = g.createLinearGradient(dx, 0, dx + 170, 0); m.addColorStop(0, 'rgba(0,0,0,0)'); m.addColorStop(1, '#000'); g.globalCompositeOperation = 'destination-in'; g.fillStyle = m; g.fillRect(0, 0, 1280, 720); c.drawImage(k, 0, 0); },
    end(n) { const R = SEA.reel[n]; if (SEA.now && SEA.now.n === n) SEA.now = null; if (R) { for (const v of R.m.values()) if (v && v.close) v.close(); R.m.clear(); } },
    // 龙一头扎进云里穿一趟；头从最远那团云里不见以后，远处那截身子还一直在动
    fly() { for (const w of SEA.W) w.leave(); const w = QL.make(); w.fly(ROUTE[SEA.turn++ % ROUTE.length].map(n => PATH[n])); w.pw0 = .3; SEA.W.push(w); return w; },
    back(c) {
      const t = now(), e = t - SEA.t0, rush = e < 1.5 && SEA.has('rush'), out = SEA.off ? 1 - sm((t - SEA.off) / 1.4) : 1, k = sm(e / 1.2) * out;
      c.save(); c.fillStyle = `rgba(3,8,26,${.3 * k * SEA.thin * SEA.thin * (rush ? 1 : 0)})`; c.fillRect(-40, -40, 1360, 800); c.restore(); L.step(); for (const w of SEA.W) w.step(); SEA.W = SEA.W.filter((w, i) => i === SEA.W.length - 1 || !w.flyDone());
      const act = B() && B().active && B().active !== U; for (const w of SEA.W) if (w.wv && w.wv.loop && w.flyAt() > 1 + w.wv.S.length - 1) w.wv.want = act ? .12 : 1;   // 叶孤星出手的时候，连远处那截也停下来
      const a = (rush ? 0 : (SEA.has('rush') ? 1 : sm((e - .2) / 1)) * out) * SEA.thin, body = l => dimmed(() => { c.save(); c.globalAlpha *= out; for (const w of SEA.W) w.drawLayer(c, l); c.restore(); if (l === 2 && !L.gone) L.drawLayer(c, 0); });
      // 作者 12-23 17:01：「直接换战斗背景，换到空中去，然后再自己做云」→ 云涌进来盖住的那一下换成云海（R1069）：远云 → 龙 → 中云 → 龙头 → 近云 → 剑坪残角 → 人
      const sky = sm((e - (rush ? .55 : 0)) / .3) * out, lay = (n, y, v) => { const i = SEA.ok(n); if (!i || sky <= .01) return; const x = (t * v) % 2560; c.save(); c.globalAlpha *= sky; c.drawImage(i, -x, y); c.drawImage(i, 2560 - x, y); c.restore(); };
      if (sky > .01) { const i = SEA.ok('kong'); if (i) { c.save(); c.globalAlpha *= sky; c.drawImage(i, -32, -18, 1344, 756); c.restore(); } lay('yuan', 315, 12); }
      const jiao = () => { const i = SEA.ok('jiao'), P = B() && solo(B()); if (!i || !P || sky <= .01) return; const s = Math.max(1, (1296 - P.x) / 217); c.save(); c.globalAlpha *= sky; c.translate(P.x, P.y + 4); c.scale(s, Math.min(s, 1.12)); c.drawImage(i, -1063, 499 - 556); c.restore(); };
      const veil = z => { for (const o of CLOUD) if (o.z === z) SEA.puff(c, o, t, o.late ? sm((e - 1.3) / 1) * out * SEA.thin : a, 1 + (1 - out) * .2); for (const w of SEA.W) { const h = w.nose; if (h && h.L === z && h.in && w.flyAt() < w.wv.S.length) SEA.light(c, h.x, h.y, h.k, t); const e2 = w.rump; if (e2 && e2.L === z) { SEA.puff(c, { n: 'cc', x: e2.x, y: e2.y, s: e2.k * .42, r: 20 * Math.sin(t * 3), f: 0 }, t, .95); SEA.puff(c, { n: 'cc', x: e2.x + 40 * e2.k, y: e2.y + 26 * e2.k, s: e2.k * .34, m: 1, r: -30, f: 9 }, t, .9); } } SEA.bursts(c, z); };
      if (rush) SEA.film(c, 'rush', 1 + e * F24, 0, 0); else if (SEA.reel.rush && SEA.reel.rush.m.size) SEA.end('rush');
      body(0); veil(0); lay('zhong', 437, 24); body(1); veil(1); body(2); veil(2);
      const F = SEA.now; if (F) SEA.film(c, F.n, F.f, F.x, F.y); lay('jin', 604, 51); jiao(); SEA.puff(c, { n: 'mist', x: 640 + 30 * Math.sin(t * .23), y: 628, s: .74, r: 0, f: 0 }, t * .7, .85 * sm((e - .6) / 1.2) * out * (1 - sky)); },
    light(c, x, y, k, t) { const i = SEA.ok('und'), q = SM.at.und; if (!i) return; const z = q.f[Math.floor(t * F24) % q.f.length]; c.save(); c.globalCompositeOperation = 'screen'; c.translate(x, y); c.scale(k * .5, k * .5); c.translate(-q.w / 2, -q.h / 2); c.drawImage(i, z[0], z[1], z[2], z[3], z[4], z[5], z[6], z[7]); c.restore(); } };
  const put = (d, draw) => FXON.push({ t0: now(), d, draw });
  const F24 = 24;
  // 打一下：真伤害、挨雷的样子（周身电流是手绘帧）、画面亮一下、抖一下
  function strike(P, mult, big) {
    const b = B(); if (!b || !P || !P.alive) return; if (STEP < 2) { const n = Math.round(P.maxhp * (8 + Math.random())); P.hp = 0; P.alive = false; P.hurt = 1; floatText(P.x, P.y - (P.h || 250) * .75, String(n), '#ff4a2a', 72); S.shake = 26; S.flash = .5; S.flashColor = '#dff'; if (now() > thOn) snd('strike', 1); return; }   // 一下就打死
    applyDamage(P, Math.round((90 + Math.random() * 90) * mult), false);   // 借来无上境以后，它的招只能擦破点皮
    S.shake = big ? 18 : 12; S.flash = big ? .32 : .2; S.flashColor = '#8ff5df'; if (now() > thOn) snd('strike', big ? 1 : .8); const s = (P.h || 250) / 435;
    put(12 / F24 + .02, x => QLFX.pin(ctx, 'hit', 1 + x * F24, feet(P), 200, 472, s)); }
  // 播一招：ev = {第几秒: 做什么}
  function play(name, ev, draw, cut) { return new Promise(res => { const b = B(), d = Math.min(L.act(name), cut || 99), t0 = now(), keys = Object.keys(ev || {}).map(Number).sort((a, c) => a - c); let i = 0; const o = { t0, d: d + 9, end: res, draw(x) {   // end：切到后台再回来，一下子过了头，也要往下走，不能卡住
      while (i < keys.length && x >= keys[i]) { const f = ev[keys[i++]]; try { f(); } catch (e) { console.warn('R1265 ev', e); } } draw && draw(x); if (x >= d || B() !== b) { FXON.splice(FXON.indexOf(o), 1); res(); } } }; FXON.push(o); }); }
  const wait = s => sleep(s * 1000);

  // ---------- 招式 ----------
  const name = (t, s = 66) => { try { window.R370_H ? R370_H.big(t, '#bff7e6', s) : toast(t); } catch (e) {} };
  function horns(x, a, b0) { if (x < a || x > b0) return; const [p, q] = L.horns, w = Math.hypot(q[0] - p[0], q[1] - p[1]), f = x - a < .5 ? 1 + (x - a) * F24 : 13 + ((x - a - .5) * F24) % 12; ctx.save(); ctx.translate(p[0], p[1]); ctx.rotate(Math.atan2(q[1] - p[1], q[0] - p[0])); ctx.scale(w / 416, w / 416); ctx.translate(-112, -254); QLFX.at(ctx, 'horn', f, sm((x - a) / .2) * sm((b0 - x) / .2)); ctx.restore(); }
  // 雷从天上落到一点：single 第 4 格出手、第 8 格打中（脚底 440,820）
  const bolt = (x, t, p, s = .84) => { const f = 8 + (x - t) * F24; if (f < 1 || f > 25) return; QLFX.pin(ctx, 'single', f, p, 440, 820, s); QLFX.pin(ctx, 'blast', f, p, 440, 820, s); };
  async function hornBolt(e, b) { const P = solo(b); name('龙角引雷'); snd('charge', .7); const at = feet(P); await play('horn', { .8: () => snd('press', .9), .94: () => { thunder('th_one', 2.4); strike(P, 1); } }, x => { horns(x, .05, .95); bolt(x, .94, at); }); }
  async function beam(e, b, q) { const P = solo(b); if (!q) name('龙口雷柱', 72); snd('charge', .9); await play('beam', { .6: () => snd('breath', .7), .72: () => thunder('th_beam', 3), .87: () => strike(P, 1.5, 1), 1.2: () => { if (P.alive) strike(P, .5); } }, x => { const f = (x - .7) * F24 + 10; if (f < 1 || f > 36) return; for (const n of ['charge', 'beam', 'roll']) QLFX.ray(ctx, n, f, L.mouth, chest(P)); }); }
  async function sky(e, b, q) { const P = solo(b), c = feet(P), at = [[c[0] - 214, c[1] - 58], [c[0] + 6, c[1]], [c[0] + 170, c[1] - 96]]; if (!q) name('三雷镇地', 72); snd('charge', 1);
    await play('sky', { .9: () => { S.shake = 9; snd('press', .8); }, 1.0: () => { thunder('th_three', 3); strike(P, 1.35, 1); }, 1.1: () => { S.shake = 9; } }, x => { horns(x, .1, 1.2); const f = 14 + (x - 1.0) * F24; if (f < 1 || f > 36) return; for (const [i, n] of [[2, 'C'], [0, 'A'], [1, 'B']]) { const s = [.7, .8, .64][i]; QLFX.pin(ctx, 'bolt' + n, f, at[i], 300, 920, s); QLFX.pin(ctx, 'land' + n, f, at[i], 300, 920, s); } }); }
  // 横扫：原画是 1920×800 摆在 (0,216)，嘴画死在 (842,100)；把嘴这头挪到龙嘴上，落地那头不动
  const SW = [[6, 900, 640], [8, 1000, 682], [10, 1120, 692], [12, 1250, 668], [13, 1329, 618], [14, 1414, 568], [15, 1496, 540], [16, 1573, 569], [17, 1650, 644], [18, 1724, 716], [20, 1818, 708], [22, 1855, 679], [24, 1867, 659], [36, 1867, 659]];
  const gnd = f => { for (let i = 1; i < SW.length; i++) if (f <= SW[i][0]) { const a = SW[i - 1], c = SW[i], u = clamp((f - a[0]) / (c[0] - a[0]), 0, 1); return [a[1] + (c[1] - a[1]) * u, a[2] + (c[2] - a[2]) * u]; } return [1867, 659]; };
  async function sweep(e, b, q) { const P = solo(b); if (!q) name('雷息横扫', 72); snd('charge', .9);
    await play('sweep', { .28: () => thunder('th_sweep', 2.4), 1.0: () => strike(P, 1.6, 1) }, x => { const f = 6 + (x - .55) * F24 * .82; if (f < 1 || f > 36) return; const g = gnd(f), G = [g[0] * 2 / 3, g[1] * 2 / 3 + 144], M = L.mouth, a0 = Math.atan2(g[1] - 100, g[0] - 842), l0 = Math.hypot(g[0] - 842, g[1] - 100), s = Math.hypot(G[0] - M[0], G[1] - M[1]) / l0;
      ctx.save(); ctx.translate(0, 144); ctx.scale(2 / 3, 2 / 3); QLFX.at(ctx, 'trail', f, 1); ctx.restore(); ctx.save(); ctx.translate(M[0], M[1]); ctx.rotate(Math.atan2(G[1] - M[1], G[0] - M[0]) - a0); ctx.scale(s, s); ctx.translate(-842, -100); QLFX.at(ctx, 'sweep', f, 1); QLFX.at(ctx, 'mouth', f, 1); ctx.restore(); }); }
  // 变真身：冲天而去 → 云从三面涌进来 → 它在云里穿一趟 → 头从左边云里猛地探出来
  const POSE = () => { L.way = null; L.mv = null; L.wv = null; L.scale = 1.45; L.dx = -390; L.dy = 577; L.tailOff = 23; };
  async function out(w, at) { await until(() => w.flyAt() > at, 5200); POSE(); L.gone = 0; snd('out', 1); L.go('surge'); SEA.burst(250, 640, 1.5, 2); S.shake = 12; await wait(1.3); }
  const until = async (ok, ms) => { const t0 = now(), b = B(); while (!ok() && (now() - t0) * 1000 < ms && B() === b) await sleep(30); };
  async function rise(e, b) { P2 = true; hold = 1; SEA.load(); await speak('q_up'); snd('up', 1); await play('roar', { .5: () => { S.shake = 12; } }, null, 1.7); L.go('up'); S.shake = 10; await wait(.75); await until(() => SEA.ready() && SEA.has('rush'), 4000); SEA.on = 1; SEA.t0 = now(); snd('th_roll', .8); farAt = now() + 11; await wait(.55); L.gone = 1; L.way = null; await wait(.5); const w = SEA.fly(); snd('out', .7); await wait(1.1); S.shake = 8; snd('up', .6); await out(w, w.wv.S.length - .1); L.act('roar'); thunder('roar_up', 3.2); S.shake = 16; await wait(1.7); hold = 0; e.h = 430; e._u = 0; }
  // 轮到它：往上一窜钻进云里 → 穿一趟 → 从左边探出来 → 出招；出完招就停在那儿，不躲
  async function emerge() { hold = 1; SEA.burst(560, 90, 1, 2); L.go('up'); snd('up', .7); S.shake = 8; await wait(.62); const w = SEA.fly(); await wait(.35); L.gone = 1; L.way = null; snd('out', .6); await out(w, w.wv.S.length - .1); }
  async function sink() { hold = 0; }
  // 大招从哪张嘴出来：图上的龙口在 SM.mouth，挪到这条龙的嘴上（跟着头走，但不跟着抖）
  const shot = (n, f, k = 1) => { const O = SM.mouth, m = L.mouth, S0 = SEA.now && SEA.now.n === n ? SEA.now : null, x = (m[0] - O[0]) * k, y = (m[1] - O[1]) * k, q = S0 ? .18 : 1; SEA.now = { n, f, x: Math.max(0, S0 ? S0.x + (x - S0.x) * q : x), y: S0 ? S0.y + (y - S0.y) * q : y }; };
  async function big(n, mv, ev, draw, hornsOn) { await play(mv, ev, x => { if (hornsOn) horns(x, .1, 1.2); draw(x); }, 2.2); SEA.end(n); }
  async function seaBeam(e, b) { const P = solo(b); name('雷柱横空', 78); SEA.cue('beam', 0); await emerge(); await said(); snd('charge', .8); if (!SEA.has('beam')) { await beam(e, b, 1); return sink(); }
    await big('beam', 'beam', { .6: () => snd('breath', .7), .74: () => { S.shake = 22; thunder('th_beam2', 3.6); }, .89: () => strike(P, 1.6, 1), 1.2: () => { S.shake = 16; if (P.alive) strike(P, .55); } }, x => shot('beam', 1 + (x - .35) * F24)); await sink(); }
  async function seaSky(e, b) { const P = solo(b), at = feet(P); name('万雷砸落', 78); SEA.cue('sky', 0); await emerge(); await said(); snd('charge', .8); if (!SEA.has('sky')) { await sky(e, b, 1); return sink(); }
    await big('sky', 'sky', { .78: () => { S.shake = 12; thunder('th_many', 4.6); }, .98: () => { S.shake = 24; strike(P, 1.4, 1); }, 1.2: () => { S.shake = 16; }, 1.46: () => { S.shake = 20; if (P.alive) strike(P, .6); }, 1.7: () => { S.shake = 10; } }, x => { SEA.now = { n: 'sky', f: 1 + (x - .5) * F24, x: 0, y: 0 }; bolt(x, .98, at, 1.05); }, 1); await sink(); }
  async function seaSweep(e, b) { const P = solo(b); name('龙扫云海', 78); SEA.cue('sweep', 0); await emerge(); await said(); snd('charge', .8); if (!SEA.has('sweep')) { await sweep(e, b, 1); return sink(); }
    await big('sweep', 'sweep', { .46: () => { thunder('th_sweep2', 3.4); S.shake = 14; }, .9: () => { S.shake = 12; }, 1.18: () => { S.shake = 24; strike(P, 1.7, 1); } }, x => shot('sweep', 8 + (x - .5) * 24.5, .7)); await sink(); }
  const say2 = (e, k, a, b1) => { e['_n' + k] = (e['_n' + k] || 0) + 1; shout(e['_n' + k] % 2 ? a : b1); };
  // ---------- 这一战怎么走（作者 12-23 17:01 定）----------
  // 0 叶孤星先手放初级星落，它一滴血不掉 → 1 它一招把人打死，星旋救活、一口气提到 99 级无上境 → 2 它连放四招（叶孤星这时出手慢）→ 星落·无上境，打出二段
  // → 3 冲上云海换到空中 → 4 它把二段三招放完 → 第二次星落·无上境，打死
  let STEP = 0, N = 0, NEED = 1, K = 0, KEEP = null, SAY = async () => {};
  const P1 = [hornBolt, beam, sky, sweep], P1L = [['q_horn1', 'q_horn2'], ['q_beam1', 'q_beam2'], ['q_sky1'], ['q_horn2']];
  // 行动条：它走完几圈，叶孤星才走完一圈
  function pace() { const b = B(); if (!b || !b.cfg || !b.cfg.ql || b.state !== 'run' || !U || !b.P.alive) return; if (STEP !== 2 && STEP !== 4) return; const P = b.P;
    if (N < NEED) P.gauge = 100 * (N + clamp(U.gauge, 0, 100) / 100) / NEED * .97; else { P.gauge = Math.max(P.gauge, 97); U.gauge = Math.min(U.gauge, 20); } }
  const lend = b => { b.cfg.xlLend = true; b.P.mp = b.P.maxmp; };
  let HINT = 0; function hint() { const b = B(); if (!b || b.state !== 'menu' || b.active === U || HINT === STEP + 1) return; HINT = STEP + 1; if (STEP === 0) toast('点「仙术」，放「星落」', 2600); else if (b.cfg.xlLend) toast('点「仙术」，放「星落·无上境」', 2600); }
  // 境界一重一重往上翻：题字是 Codex R1075 手写的（作者 12-23 18:03「不要用代码去做，让 Codex 生成个字」），越往后越大；定在无上境时字后面炸开一层金色星光
  const TZ = { jing: new Image(), ji: new Image(), jxing: new Image() }, TZL = () => { for (const k in TZ) if (!TZ[k].src) TZ[k].src = 'r1265ql/' + k + '.webp' + V; };
  const JM = [[0, 0, 416], [639, 0, 438], [0, 208, 423], [639, 208, 468], [0, 416, 401], [639, 416, 431], [0, 624, 423], [639, 624, 416], [0, 832, 639]];   // 练气 凝丹 引魂 归元 灵台 洞虚 法相 万劫 无上境，都是 208 高
  const JD = [[0, 67], [71, 52], [127, 77], [208, 72], [284, 66], [354, 72], [430, 61], [495, 62], [561, 69], [634, 66], [704, 103]];   // 0-9、级，88 高
  const JS = [.85, .85, .8, .68, .61, .68];
  function climb(P, d) { let last = -1, t1 = 0; put(d + 1.7, x => { if (!TZ.jing.naturalWidth || !TZ.ji.naturalWidth) return;
      const u = clamp(x / d, 0, 1), lv = Math.round(6 + 93 * Math.pow(u, 1.5)), hit = x >= d, r = hit ? 8 : Math.min(7, Math.floor((lv - 1) / 11)); if (r !== last) { last = r; t1 = x; }
      const q = x - t1, k = hit ? 1 + .34 * Math.exp(-q * 9) : 1 + .22 * Math.exp(-q * 16), a = Math.min(1, x * 5) * Math.min(1, (d + 1.7 - x) * 3), h = hit ? 146 : 80 + r * 5, ly = P.y - (P.h || 250) - 54, cx = clamp(P.x, 300, 980), cy = ly - 14 - h * .5;
      ctx.save(); ctx.globalAlpha = a; ctx.imageSmoothingQuality = 'high';
      if (hit && TZ.jxing.naturalWidth) { const f = Math.floor((x - d) * 24); if (f < 22) { ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha = a * (JS[f] || .85); ctx.drawImage(TZ.jxing, f % 6 * 416, Math.floor(f / 6) * 192, 416, 192, cx - 364, cy - 168, 728, 336); ctx.restore(); } }
      const m = JM[r], w = h * k * m[2] / 208; ctx.drawImage(TZ.jing, m[0], m[1], m[2], 208, cx - w / 2, cy - h * k / 2, w, h * k);
      const n = [...String(lv)].map(Number).concat(10), z = (hit ? 38 : 32) / 88, W = n.reduce((o, i) => o + JD[i][1] * z + (i === 10 ? 5 : 0), 0); let X = cx - W / 2; for (const i of n) { if (i === 10) X += 5; ctx.drawImage(TZ.ji, JD[i][0], 0, JD[i][1], 88, X, ly - 44 * z, JD[i][1] * z, 88 * z); X += JD[i][1] * z; }
      ctx.restore(); }); }
  async function raise(e, b) {
    const P = b.P, X = window.R1271XL; hold = 1; b._cineHide = 1; await wait(1.5); duck(1.2, .7); await SAY(1, b);
    // 星光从天上落进他身体里：脚下亮起一座星阵（星落·无上境那座阵缩小了铺在地上）
    let go = null; if (X && X.run) { try { for (let i = 0; i < 400 && !X.full('ws'); i++) { X.load(4, 'ws'); await sleep(50); } for (let i = 0; i < 200 && !X.full('xl'); i++) { X.load(4, 'xl'); await sleep(50); } X.IMGS.forEach(X.open); for (let i = 0; i < 100 && !X.has(); i++) await sleep(40);
        const L = [], CO = ['bai', 'lan', 'jin', 'qing', 'zi', 'hong']; for (let i = 0; i < 46; i++) { const a = i * 2.4, tf = .55 + i * .05; L.push({ far: 1, c: CO[i % 6], S: [P.x + Math.cos(a) * 520 * (.4 + (i % 7) / 10), -60 - (i % 5) * 30], T: [P.x + Math.cos(a) * 16, P.y - (P.h || 250) * (.25 + (i % 5) * .1)], t0: tf - .01, tf, d: .46, s0: .14, s1: .2, h: .1, ph: i * .37 }); }
        if (X.has()) go = X.run({ dur: 3.7, dark: .5, stars: L, ember: 1.6, many: false, zh: { n: 'zhen', x: P.x, y: P.y + 4, s: .3, sy: .2, ax: 960, ay: 300, t0: .1, fd: 1, t1: 3.1 }, ev: [[.05, () => { try { playSnd('sfx_star', .8); } catch (er) {} }], [.9, () => { try { playSnd('sfx_wind', .6); } catch (er) {} }], [2.7, () => { try { playSnd('sfx_sword_ring', .9); playSnd('sfx_boom', .6); } catch (er) {} }]] }); } catch (er) { console.warn('R1265 raise', er); } }
    climb(P, 2.5); await wait(1.2); KEEP = { maxhp: P.maxhp, maxmp: P.maxmp, atk: P.atk, def: P.def }; P.alive = true; P.pose = 'cast'; P.maxhp = 9999; P.maxmp = 999; P.mp = 999; P.hp = 1; const t0 = now(); while (now() - t0 < 1.3) { P.hp = Math.round(9999 * sm((now() - t0) / 1.25)); await sleep(30); } P.hp = 9999;
    S.flash = .12; S.flashColor = '#ffe9b0'; S.shake = 14; if (go) await go; else await wait(1.5); P.pose = null; await SAY(2, b);
    STEP = 2; N = 0; NEED = 4; lend(b); b._cineHide = 0; hold = 0; U.gauge = 88; P.gauge = 0; }
  async function ai(e, b) {
    if (STEP < 2) { STEP = 1; shout('q_sweep2'); await wait(.4); await said(); await beam(e, b); await raise(e, b); return true; }
    if (STEP === 3) { await rise(e, b); STEP = 4; N = 0; NEED = 3; lend(b); U.gauge = 70; b.P.gauge = 0; return true; }
    if (STEP === 2) { const m = N++ % 4; shout(P1L[m][0]); await wait(.4); await said(); await P1[m](e, b); return true; }
    const m = N++ % 3; if (m === 0) { shout('q_beam2'); await seaBeam(e, b); } else if (m === 1) { shout('q_sky2'); await seaSky(e, b); } else { shout('q_sweep1'); await seaSweep(e, b); } return true; }
  // 打赢了：它低下头把话说完 → 长吟一声冲进云里，整条身子最后在云里走一趟 → 云散，天静下来。珠子不在场上飘，打完「青龙认主」那个框里给（作者：最后那个小青龙是败笔）
  async function fall(b) { hold = 1; for (const w of SEA.W) w.leave(); L.mv = null; L.act('hurt'); snd('hurt', .9); await wait(.9); L.act('horn'); await speak('q_end'); snd('roar_bye', .7); L.act('roar'); await wait(1.1); SEA.burst(560, 90, 1, 2); L.go('up'); S.shake = 10; await wait(.62);
    if (SEA.on) { const w = SEA.fly(); await wait(.35); L.gone = 1; L.way = null; await until(() => w.flyAt() > w.wv.S.length - .25, 5200); w.leave(); await wait(.5); SEA.off = now(); await wait(2.4); } else { await wait(.35); L.gone = 1; await wait(1.4); } }

  // ---------- 接到战斗上 ----------
  const mine = u => !!(u && u._ql);
  drawUnit = (o => function (u) { if (mine(u)) return; return o.apply(this, arguments); })(drawUnit);
  // 它掉多少血按进程走：初级星落 0；第一次无上境星落打到四成五；第二次打死。别的招只能擦破一点
  applyDamage = (o => function (t, d) { const b = B(); if (!(mine(t) && b && b.cfg.ql)) return o.apply(this, arguments); if (!t.alive) return;
    const ws = !!window.XL_WUSHANG, M = t.maxhp; if (STEP < 2) { floatText(t.x + 90 + Math.random() * 120, t.y - 250 - Math.random() * 90, '0', '#cfd8dc', 44); try { playSnd('sfx_hit', .3); } catch (e) {} return; }
    if (ws && (STEP === 2 || STEP === 4)) { K++; if (STEP === 2 && K > 4) return; const last = K >= 4; d = STEP === 2 ? (last ? Math.max(1, Math.round(t.hp - M * .45)) : Math.round(M * (.07 + Math.random() * .02))) : last ? Math.ceil(t.hp) : Math.round(M * (.06 + Math.random() * .02)); if (STEP === 2 && last) setTimeout(() => { STEP = 3; K = 0; U.gauge = 99; }, 0); }
    else if (STEP === 3) return; else d = Math.min(d, Math.max(0, Math.round(t.hp - M * (STEP === 2 ? .46 : .1))));
    const a = Array.from(arguments); a[1] = d; const r = o.apply(this, a); if (L && t.alive && d > 0 && !hold && (!L.mv || L.mv.name === 'hurt')) { L.act('hurt'); for (const w of SEA.W) w.jolt(); snd('hurt', .6); } return r; })(applyDamage);
  endBattle = (o => async function (win) { const b = B(); if (win && b && b.cfg.ql && L && !b._qlEnd) { b._qlEnd = 1; b._cineHide = 1; try { await fall(b); if (HERE) await fadeOut(420); /* 从剧情里打的：先暗下去再回地图，不硬切 */ } catch (e) { console.warn('R1265 end', e); } b.state = 'end'; S.hero.hp = S.hero.maxhp; S.hero.mp = S.hero.maxmp; const r = b.res; battle = null; try { R846Memory.finish(); } catch (e) {} r(win); return; } return o.apply(this, arguments); })(endBattle);
  function load() { TZL(); faces(); QL.load(); QLFX.want(Object.keys(QLFX.M)); if (!SOULIM.src) SOULIM.src = 'r1265ql/soul.webp' + V; if (typeof IMG !== 'undefined' && !IMG[BG]) { const im = IMG[BG] = new Image(); im.src = 'r1265ql/bg.webp' + V; }
    if (typeof IMG !== 'undefined' && !IMG[FACE]) { const im = IMG[FACE] = new Image(); im.src = 'r1265ql/face.webp' + V; if (typeof MEDAL_FACE !== 'undefined') MEDAL_FACE[FACE] = { span: .5, fx: .5, fy: .27 }; } }
  let quietT = -99;
  setTimeout(() => { if (typeof FXW_BLOCKING === 'function') window.FXW_BLOCKING = (g => function () { const b = B(); if (b && b.cfg && b.cfg.ql && b.__warm && now() - quietT < 5) return false; return g.apply(this, arguments); })(window.FXW_BLOCKING); }, 0);
  async function run(o = {}) {
    load(); for (let i = 0; i < 200 && !(QL.ready() && QLFX.ready(['floor', 'dust', 'horn', 'single', 'blast', 'charge', 'beam', 'roll', 'hit']) && IMG[BG].complete); i++) await sleep(50);
    L = QL.make(); HERE = !!o.here; P2 = false; STEP = 0; N = 0; K = 0; HINT = 0; KEEP = null; SAY = o.say || (async () => {}); farAt = 0; SEA.reset(); FXON = []; hold = 1; SUB = null; L.gone = o.here ? 0 : 1;   // here：龙在地图上已经出来了，进战斗接着盘在那儿
    const h = S.hero;
    const hp = 99999, foe = { name: '青龙', key: FACE, hp, maxhp: hp, atk: Math.max(14, Math.round((h.maxhp || 200) * .15 + (h.def || 0) * .6)), def: 4, spd: 13, h: 430, color: '#1f8f7a', slot: [318, 612], ai };
    const pr = startBattle(Object.assign({ title: '四象剑坪 · 青龙', bg: BG, enemies: [foe], allowUlt: false, cannotLose: true, solo: true, rage: 0, sunKill: true, noWx: true, exp: 0, gold: 0, ql: 1, onEvent: ev }, o.cfg || {})); const b = B();
    if (window.BGM29) { const bg = o.bgm || BGM29.T.boss; const iv = setInterval(() => { try { if (B() !== b || b.state === 'end') return clearInterval(iv); if (AUD.mode && AUD.bgmName !== bg) BGM29.play(bg, { fin: .5 }); } catch (e) {} }, 250); }   // 首领曲：别的模块开打时会再点一次普通战斗曲，整场盯着
    U = b.enemies[0]; Object.assign(U, { _ql: 1, _noBar: 1 }); U.gauge = -400; b.P.gauge = -400; b.state = 'cine'; b._cineHide = 1;
    addFx({ life: 1e9, layer: 0, draw(f) { if (B() !== b) { f.life = 0; return; } back(); } }); addFx({ life: 1e9, layer: 1, draw(f) { if (B() !== b) { f.life = 0; return; } front(); } });
    if (o.here) { quietT = now(); while (b.__warm && B() === b && now() - quietT < 26) await sleep(30); }   // 从剧情里直接打：备战那一两秒画面黑着，不插整屏的载入图
    // 主页面开打 0.15 秒后自己就把黑幕收了，转场的圆圈一打开画面已经亮着；这里再从全黑淡入一遍就成了「亮一下又黑一下」。只在还黑着的时候才淡入
    if (o.fade !== 0) { if (S.fade > .98) await fadeIn(500); else { for (let i = 0; i < 20 && S.fade > .02; i++) await sleep(30); await wait(.45); } }
    // 出场：青龙剑先亮，龙从剑里抽身出来
    if (o.here) { await wait(.3); } else { snd('wake', .9); await wait(.35); L.gone = 0; const d = L.go('enter'); snd('out', .7); snd('roar_in', .6); await wait(1.2); S.shake = 8; await wait(d - 1.2 + .3); } L.act('roar'); snd('roar_in', .5); S.shake = 14; await wait(1.7); hold = 0; b._cineHide = 0; b.state = 'run'; b.P.gauge = 96; U.gauge = 20;
    const r = await pr; free(); return r; }
  function ev() {}
  function free() { SEA.drop(); try { L && (L.gone = 1); QL.free(); QLFX.drop(); } catch (e) {} L = null; U = null; FXON = []; }
  // 名牌：全游戏同一块首领木牌（r370 boss_plate），挂在最顶上、行动提示和状态卡中间，不压龙头；开场和收尾不挂。
  // 不写 boss: true —— 写了会被 r684 加上「连击 / 重击」那套通用出招，把这条龙自己的招式打散
  const PLATE = { t: 0, a: 0, draw() { const b = B(); if (!b || !b.cfg || !b.cfg.ql || !U) return; const on = !b._cineHide && L && !L.gone && !hold && b.state !== 'end' && U.hp > 0 && (!L.mv || L.mv.name === 'hurt'); /* 龙仰头出招时让开 */ PLATE.a += ((on ? 1 : 0) - PLATE.a) * .12; if (PLATE.a < .02) return;
    const pl = window.R370_ART && R370_ART('boss_plate'), f = window.R370_ART && R370_ART('boss_bar_fill'), k = clamp(U.hp / U.maxhp, 0, 1), fc = IMG[FACE]; if (!pl) return; U._hs = U._hs == null ? k : U._hs + (k - U._hs) * .1;
    ctx.save(); ctx.globalAlpha *= PLATE.a; ctx.translate(444, 2); ctx.scale(.78, .78); ctx.fillStyle = 'rgba(20,6,4,.78)'; ctx.fillRect(124, 60, 520, 22); ctx.fillStyle = 'rgba(255,230,160,.55)'; ctx.fillRect(124, 60, 520 * Math.max(k, U._hs), 22);
    if (f) ctx.drawImage(f, 0, 0, f.width * k, f.height, 124, 60, 520 * k, 22); else { ctx.fillStyle = '#c8281e'; ctx.fillRect(124, 60, 520 * k, 22); }
    ctx.drawImage(pl, 244, 0, pl.width - 244, pl.height, 122, 0, 558, 96); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `700 25px ${FONT}`; textOutline('青龙', 383, 28, '#ffe9c0', '#2a0a00', 5); ctx.textAlign = 'right'; ctx.font = `600 16px ${FONT}`; textOutline('守剑之灵', 615, 29, '#ffd9a0', '#2a0a00', 4);
    const cx = 66, cy = 48, rr = 44; ctx.fillStyle = '#0c1c22'; ctx.beginPath(); ctx.arc(cx, cy, rr + 3, 0, 7); ctx.fill(); if (fc && fc.complete && fc.naturalWidth) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, rr, 0, 7); ctx.clip(); ctx.drawImage(fc, 100, 8, 200, 200, cx - rr, cy - rr, rr * 2, rr * 2); ctx.restore(); }
    const g = ctx.createLinearGradient(0, cy - rr, 0, cy + rr); g.addColorStop(0, '#fff0b8'); g.addColorStop(.5, '#c9a35a'); g.addColorStop(1, '#7a5418'); ctx.strokeStyle = g; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, rr + 1, 0, 7); ctx.stroke(); ctx.restore(); } };
  S.overlay.push(PLATE);
  if (typeof portraitPop === 'function') portraitPop = (o => function (u) { return mine(u) ? Promise.resolve() : o.apply(this, arguments); })(portraitPop);
  window.QLFIGHT = { run, load, free, speak, faces, dim, dimmed, get L() { return L; }, get U() { return U; }, shout, talking, drawSub, SEA, moves: { hornBolt, beam, sky, sweep, rise, fall, seaBeam, seaSky, seaSweep, emerge, sink } };
})();
