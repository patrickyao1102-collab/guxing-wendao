// ================= R1326 · 支线旁白：画面上已经演了的，不出字框、不用点 =================
// 作者 12-25：「然后一堆旁白，看得我要吐了。旁白只是适当的说……你知道什么是台词对话吗？」
// 做法：原句一个字没删，还在原来的地方；list.js 是一张名单（句子开头十来个字 → 怎么放）。播到名单里的句子：
//   q 不出字：动作照演，演完停一小拍，接着往下，不用点；
//   d 短句：只留时间、地点，自己消失（想快点也能点掉）；
//   z 字条：信、字条、碑上的字，摊开一张小纸看，点一下收起；
//   w 本来就是人说的话（原句里带引号的），由那个人自己说。
// 名单里没有的旁白照旧。想改回来：一句——删掉 list.js 里那一行；一条支线——把编号写进 list.js 最上面的 R1326_OFF；整个关掉——网址带 ?pb1326=0（或 R1326.set(false)）。
// 有的句子画面本来没动作，名单里写了 act（或 scene），这里用现成的人物、动作帧补上；补的动作出错、太慢都不会卡住剧情。
(function () {
  if (window.R1326 || typeof sayNow !== 'function' || !window.R1326_LIST) return;
  let on = true; try { on = !/[?&]pb1326=0/.test(location.search) && localStorage.getItem('r1326') !== 'off'; } catch (e) {}
  const now = () => performance.now(), nap = ms => new Promise(r => setTimeout(r, ms));
  const strip = t => String(t == null ? '' : t).replace(/^[（(]/, '');
  // ---------------- 名单 ----------------
  // 名单里 '#编号 名字' 这样的一行是分段：哪条支线想整条退回原样，把编号写进 list.js 最上面的 R1326_OFF
  const OFF = new Set(window.R1326_OFF || []); let grp = '';
  // 第二批（list2.js、pb2.js）：段名写成「编号+2」。退回：R1326_OFF 里写「编号」= 两批一起退，写「编号+2」= 只退第二批；整批退：list2.js 最上面 R1326_NO2 = true，或网址带 ?pb2=0
  let two = !!window.R1326_LIST2 && !window.R1326_NO2; try { if (/[?&]pb2=0/.test(location.search)) two = false; } catch (e) {} const off = g => OFF.has(g) || OFF.has(g.split('+')[0]);
  const LIST = []; for (const r of (two ? window.R1326_LIST2 : []).concat(window.R1326_LIST)) { if (typeof r === 'string') { grp = r.replace(/^#/, '').split(' ')[0]; continue; } if (off(grp)) continue; const [k, m, o] = r, e = Object.assign({ ks: [].concat(k), m, q: grp }, o || {}); if (e.pic && (window.R1326_PIC || {})[e.pic]) { e.m = 'z'; e.img = 'r1326pb/' + e.pic + '.webp'; e.h = e.ph || 430; } LIST.push(e); }
  const HEAD = new Map(); for (const e of LIST) for (const k of e.ks) { const h = strip(k).slice(0, 4); if (!HEAD.has(h)) HEAD.set(h, []); HEAD.get(h).push([strip(k), e]); }
  function hit(text) {
    if (!on || typeof text !== 'string') return null;
    const t = strip(text), L = HEAD.get(t.slice(0, 4)); if (!L) return null;
    for (const [k, e] of L) if (t.startsWith(k)) { if (e.need && !(window.R1326B && R1326B.need && R1326B.need(e.need))) continue; return e.cue && !(window.R374 && R374.both) ? null : e; }   // cue：靠过场图演的那几句，过场没修好（R374.both 没有）就照旧出字
    return null;
  }
  const silent = t => { const e = hit(t); return !!e && e.m === 'q'; };

  // ---------------- 停一小拍 ----------------
  const calm = () => { try { input.tapped = null; } catch (e) {} };
  const ff = () => { try { return two && !!(window.R379 && R379.ff); } catch (e) { return false; } };   // 点了「快进」：动作不等它演完，换地方演的整段跳过
  async function rest(ms) { if (ff()) ms = Math.min(ms, 120); const t0 = now(), h = S.hero; for (;;) { const d = now() - t0; if (d >= ms) break; try { if (input.tapped) { calm(); if (d > 260) break; } } catch (e) {} await nextFrame(); if (S.hero !== h) return new Promise(() => {}); } calm(); }   // 点一下就不等了；中间读了档，旧戏作废
  const limit = (p, ms) => Promise.race([p, nap(ms)]);
  const LOG = [];   // 走查用：哪一句、怎么放、动作演了多久
  async function run(e) { const f = e.act && ACT[e.act]; if (!f) return; const t0 = now(); try { if (ff() && e.lim) return; await limit(Promise.resolve().then(() => f(e)), ff() ? 420 : e.lim || 9000); } catch (x) { console.warn('R1326', e.act, x); LOG.push({ m: '错', act: e.act, k: String(x && x.message || x) }); } e.took = Math.round(now() - t0); }
  const HD = { n: 0, hud: true, lk: false };   // 演之前任务栏开没开、锁没锁（借别的地方演的时候要照这个还回去）
  async function hold(fn) { if (two && window.R221 && R221.quiet) { if (!HD.n++) { HD.hud = S.hud; HD.lk = !!world.locked; } try { return await R221.quiet(fn); } finally { HD.n--; } } const lk = world.locked, hd = S.hud; world.locked = true; S.hud = false; try { await fn(); } finally { if (!lk) world.locked = false; if (hd && S.hud === false) S.hud = hd; } }   // 不出字的这一会儿：不能走动，也别闪一下小地图、任务栏

  // ---------------- 四种放法 ----------------
  let base = null;
  function open(who, text, more) { const p = base(who, text), d = dialog; if (d && more) Object.assign(d, more); return [p, d]; }
  async function play(e, text) {
    const L = { m: e.m, k: e.ks[0], act: e.act || e.scene || '', t0: Math.round(now()) }; LOG.push(L); if (LOG.length > 400) LOG.splice(0, 200);
    try { const r = await show(e, text); if (e.post) await hold(() => run({ act: e.post, ks: e.ks })); return r; } finally { L.t1 = Math.round(now()); }
  }
  const STAGED = new Set(['duRoom', 'dyeMarch', 'endEast', 'endSit', 'liuEscort', 'vipLater', 'horseMan']);
  async function show(e, text) {
    if (e.m === 'q') return hold(async () => { await run(e); await rest(e.ms == null ? 380 : e.ms); });
    if (e.m === 'd') { if (two && e.act && !e._h) return hold(() => show(Object.assign({}, e, { _h: 1 }), text));   // 边走边出短句：字先没了、动作还在演的时候，任务栏别闪出来
      // 要换地方演的：等那张图载好、画面亮了再出字（12-25 22:20：原来字压在载入画上）
      let a0 = null; if (two && STAGED.has(e.act) && !ff()) { const m0 = world.mapName, t1 = now(), busy = () => (window.LOADING_SHOWN && LOADING_SHOWN()) || (typeof MAP_LOADING === 'function' && MAP_LOADING()) || S.fade > .35; let fin = false; a0 = run(e).finally(() => { fin = true; }); while (!fin && now() - t1 < 1200 && world.mapName === m0) await nextFrame(); while (now() - t1 < 12000 && busy()) await nextFrame(); }
      const [p, d] = open('', e.s, { _pb: 1 }); const ms = e.ms || 900 + 130 * [...e.s].length, t0 = now(), a = a0 || run(e);
      (async () => { while (dialog === d && d) { if (now() - t0 > ms) { dialog = null; d.res(); return; } await nextFrame(); } })();
      await p; return a; }
    if (e.m === 'z') { await hold(() => run(e)); const z = [].concat(e.z || text); return open('', z.join('\n'), { _pbz: { z, t: e.t || '', img: e.img || '', c: e.c || '', h: e.h || 0, t0: now() }, shown: 1e4 })[0]; }
    if (e.m === 'w') { await hold(() => run(e)); return say(e.who, e.say || strip(text).slice(e.cut.length)); }   // cut：原句里去掉开头这几个字，剩下的就是他说的话
  }
  let cur = null;   // 说之前认一次原句（有的句子到这里已经换过字）
  const LINE = [];   // 某人说到哪一句之前，先把人走到位：[谁, 句子开头, 动作]
  say = (o => function (who, text) { cur = who ? null : hit(text);
    if (who && on) { try { WHO[who] && WHO[who](); } catch (e) {} const t = String(text || ''), f = LINE.find(l => l[0] === who && t.startsWith(l[1])); if (f) return (async () => { try { await limit(Promise.resolve().then(f[2]), 6000); } catch (e) { console.warn('R1326', e); } return o.apply(this, arguments); })(); }
    return o.apply(this, arguments); })(say);
  base = sayNow;
  // 括号里的动作不显示（作者 12-25 16:32「括号里的动作不显示、改成真的演」）：名单 R1326_KUO 里的句子，框里只留说出口的话；能演的当场演（GEST），演不了的（脸色、眼神）就只是不写
  const KS = new Set(), KR = []; for (const k of (window.R1326_KUO || []).concat(two ? window.R1326_KUO2 || [] : [])) typeof k === 'string' ? KS.add(k) : KR.push(k);
  const kuo = t => KS.has(t.slice(0, 12)) || KR.some(r => r.test(t)), bare = t => t.replace(/（[^（）]{1,60}）/g, '').trim();
  const GEST = [];
  function speak(who, text) { const p = base(who, text), d = dialog; try { const t = String(text || ''), f = (window.R526_FIX && R526_FIX[t]) || t; if (on && d && (kuo(t) || kuo(f))) { const b = bare(f); if (b) { d.text = b; const m = t.match(/（[^（）]{1,60}）/g) || [], g = GEST.find(([re]) => m.some(x => re.test(x))); if (g) Promise.resolve().then(() => g[1](who, t)).catch(e => console.warn('R1326 演', e)); } } } catch (e) {} return p; }
  sayNow = function (who, text) { if (who) { cur = null; return speak(who, text); } const e = hit(text) || cur; cur = null; return e ? play(e, text) : base.apply(this, arguments); };

  // 外门那几条：台词表里「边念边演」的动作，念的那句不出字了 → 先把动作演完再往下，免得前后两句台词挤在一起
  const R = window.R943S;
  if (R && R.lines) {
    R.lines = (o => L => { const out = []; for (const l of L) { if (Array.isArray(l) && l[0] === '' && silent(l[1]) && typeof out[out.length - 1] === 'function') out[out.length - 1] = [out[out.length - 1]]; out.push(l); } return o(out); })(R.lines);
    R.cut = (o => async function (text, shi, sc) { const e = hit(text); if (e && !sc && e.scene && SCENE[e.scene]) try { sc = await SCENE[e.scene](); } catch (x) { console.warn('R1326', e.scene, x); LOG.push({ m: '错', act: e.scene, k: String(x && x.message || x) }); }
      const r = await o.call(this, text, shi, sc); if (e && e.m !== 'z') await nap(220); return r; })(R.cut);
  }

  // ---------------- 摊开一张小纸 ----------------
  const IM = {}; const pic = f => { let m = IM[f]; if (!m) { m = IM[f] = new Image(); m.src = f; } return m.complete && m.naturalWidth ? m : null; };
  setTimeout(() => pic('r193f/ui_scroll.webp'), 4000);
  function paper(d) {
    const P = d._pbz, k = Math.min(1, (now() - P.t0) / 240), im = pic(P.img || 'r193f/ui_scroll.webp'), BF = typeof BRUSH !== 'undefined' ? BRUSH : 'serif', FF = typeof FONT !== 'undefined' ? FONT : 'serif';
    ctx.save(); ctx.globalAlpha = (P.img && two ? .62 : .4) * k; ctx.fillStyle = '#06090b'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = k; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (P.img) { const h = P.h || 400, w = im ? h * im.naturalWidth / im.naturalHeight : 400; if (im) ctx.drawImage(im, W / 2 - w / 2, H / 2 - h / 2 - 24 + 14 * (1 - k), w, h); if (P.c) band(P.c, H - 148); }
    else {
      const w = 660, h = w * 580 / 920, x = W / 2 - w / 2, y = H / 2 - h / 2 - 30 + 14 * (1 - k); if (im) ctx.drawImage(im, x, y, w, h); else { ctx.fillStyle = '#efe4c8'; ctx.fillRect(x + 40, y + 40, w - 80, h - 80); }
      const n = P.z.join('').length, fs = n > 60 ? 27 : n > 30 ? 31 : 36, lh = fs * 1.5; ctx.font = fs + 'px ' + BF; const rows = []; for (const s of P.z) rows.push(...wrapText(s, w - 190));
      let yy = y + h / 2 - (rows.length - 1) * lh / 2 + (P.t ? 14 : 0);
      if (P.t) { ctx.font = '600 19px ' + FF; ctx.fillStyle = 'rgba(96,74,44,.78)'; ctx.fillText(P.t, W / 2, y + 78); ctx.font = fs + 'px ' + BF; }
      ctx.fillStyle = '#33261a'; for (const r of rows) { ctx.fillText(r, W / 2, yy); yy += lh; }
    }
    if (now() - P.t0 > 700) { ctx.globalAlpha = k * (.55 + .2 * Math.sin(now() / 300)); ctx.font = '600 19px ' + FF; ctx.fillStyle = '#f0e6cf'; ctx.fillText('点一下收起', W / 2, H - 92); }
    ctx.restore();
  }
  // 短句：不用对话框（作者 12-25：「对话框里只留人说话」），画面下边一行小字，自己消失
  function band(t, y) { const FF = typeof FONT !== 'undefined' ? FONT : 'serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = '600 30px ' + FF; const w = ctx.measureText(t).width + 150, x = W / 2 - w / 2, g = ctx.createLinearGradient(x, 0, x + w, 0);
    g.addColorStop(0, 'rgba(8,10,12,0)'); g.addColorStop(.22, 'rgba(8,10,12,.74)'); g.addColorStop(.78, 'rgba(8,10,12,.74)'); g.addColorStop(1, 'rgba(8,10,12,0)'); ctx.fillStyle = g; ctx.fillRect(x, y - 28, w, 56); ctx.fillStyle = '#f5ead0'; ctx.fillText(t, W / 2, y + 1); }
  function sub(d) { ctx.save(); ctx.globalAlpha = Math.min(1, (now() - d.t0) / 260); band(d.text, H - 104); ctx.restore(); }
  if (typeof drawDialog === 'function') drawDialog = (o => function () { if (two && typeof dialog !== 'undefined' && dialog && dialog._pb) { try { sub(dialog); } catch (e) {} return; } if (typeof dialog !== 'undefined' && dialog && dialog._pbz) { try { paper(dialog); } catch (e) {} return; } return o.apply(this, arguments); })(drawDialog);

  // =====================================================================================
  // 补动作用的小工具：全是现成的人、现成的动作帧、现成的声音
  // =====================================================================================
  const Y = '叶孤星';
  const snd = (n, v = .5) => { try { playSnd(n, v); } catch (e) {} };
  const who = a => (a.npc && a.npc.name) || a.name || a.label || '';
  const far = a => { const p = world.player; return Math.hypot(a.x - p.x, a.y - p.y); };
  const a_ = n => typeof n !== 'string' ? n : n === Y ? world.player : (R && R.on() ? R.find(n) : null) || (world.actors || []).filter(a => !a.hidden && (a.alpha == null || a.alpha > .05) && who(a) === n).sort((a, b) => far(a) - far(b))[0] || null;   // 同名的取离得最近的
  const like = re => (world.actors || []).filter(a => body(a) && re.test(who(a))).sort((a, b) => far(a) - far(b))[0] || null;
  const body = a => a.npc && !a.hidden && (a.npc.cx || a.npc.w9 || a.npc.pose295 || (a.npc.key && a.npc.key !== 'none'));
  const near = r => { const p = world.player; return (world.actors || []).filter(a => a !== p && body(a) && Math.hypot(a.x - p.x, a.y - p.y) < r); };
  function face(n, to) { const a = a_(n); if (!a) return; if (typeof to === 'string' && /^(up|down|left|right)$/.test(to)) { a.face = a.face8 = to; if (a.npc) a.npc.face = to; if (to === 'left') a.dir = -1; if (to === 'right') a.dir = 1; if (a._r295) a._r295.dir = to; return; }
    const b = Array.isArray(to) ? { x: to[0], y: to[1] } : a_(to); if (!b) return; const dx = b.x - a.x, dy = b.y - a.y; if (Math.abs(dx) + Math.abs(dy) < 2) return; face(a, Math.abs(dx) > Math.abs(dy) * .8 ? (dx > 0 ? 'right' : 'left') : dy > 0 ? 'down' : 'up'); }
  const ok = (x, y) => { try { return canStand(world.map.T, x, y); } catch (e) { return true; } };
  function spot(x, y) { if (ok(x, y)) return [x, y]; for (let r = 14; r < 260; r += 14) for (let k = 0; k < 16; k++) { const px = x + Math.cos(k * Math.PI / 8) * r, py = y + Math.sin(k * Math.PI / 8) * r; if (ok(px, py)) return [px, py]; } return [x, y]; }
  // 走过去：认路、绕开挡路的；太远就走一段、淡掉
  async function go(n, x, y, spd = 150) { const a = a_(n); if (!a) return; let pts = null;
    try { const T = world.map.T, [c0, r0] = cellOf(a.x, a.y), [c1, r1] = cellOf(x, y), p = findPath(T, c0, r0, c1, r1); if (p && p.length > 1) { pts = smoothPath(T, a.x, a.y, p.slice(1)); pts[pts.length - 1] = [x, y]; } } catch (e) {}
    a.home = null; a.wait = 1e9; for (const [px, py] of pts || [[x, y]]) { if (!world.actors.includes(a) && a !== world.player) return; await moveActor(a, px, py, spd); } }
  const fade = (n, v, ms = 350) => { const a = a_(n); if (!a) return; const v0 = a.alpha ?? 1; return tween(ms, t => { a.alpha = v0 + (v - v0) * t; }); };
  const rm = a => { world.actors = world.actors.filter(b => b !== a); };
  // 请一个人上台：照这张图、别的图里同名的人的样子来
  let IDX = null; function look(n) { if (!IDX) { IDX = new Map(); for (const T of Object.values(TMAPS)) for (const q of (T && T.npcs) || []) if (q && q.name && !q.hidden && ((q.key && q.key !== 'none') || q.cx || q.w9 || q.pose295) && !IDX.has(q.name)) IDX.set(q.name, q); } return IDX.get(n); }
  function put(n, x, y, f = 'down', o = {}) { const q = o.look ? (typeof o.look === 'string' ? look(o.look) : o.look) : look(n); if (!q) return null; const a = addActor(q.key || 'none', x, y, '', q.color || '#c9a86a');
    a.npc = Object.assign({}, q, { name: n, talk: async () => {}, cond: null, wander: false, hidden: false, mark: () => false, noLabel: true, _sq: null, scripted: true, face: f }, o.npc || {}); a.h = q.h || 116; a.alpha = o.alpha == null ? 1 : o.alpha; a._pb = 1; face(a, f); return a; }
  const wipe = () => { world.actors = (world.actors || []).filter(a => !a._pb); };
  const hook = () => { if (hook.on || !R) return; hook.on = 1; const t = R.thing(-9999, -9999, () => {}); rm(t); };   // 欠身、歪身子要用外门那套画法
  async function bow(n) { const a = a_(n); if (!a || !R) return; hook(); await R.bow(a); }
  async function sway(n, amp = .07, ms = 420) { const a = a_(n); if (!a) return; hook(); await tween(ms, t => { a._tilt = Math.sin(t * Math.PI * 5) * amp * (1 - t); }); a._tilt = 0; }
  const obj = id => { try { return (world.map.T.objs || []).find(o => o.id === id || o.uid === id) || null; } catch (e) { return null; } };
  const thugs = () => (world.actors || []).filter(a => !a.hidden && who(a) === '长乐坊打手').sort((a, b) => a.x - b.x);
  // 骰盅在桌上晃两下（现成的骰盅图第一格：扣着的、没有星光）
  async function cup(ms) { const t = obj('dice_table'), M = (window.R221_M || {}).dice_magic; if (!t || !M || !R) return; const f = 'r221/dice_magic.webp'; pic(f); const y0 = t.y + 62, sc = .44; face('庄家', 'down');
    const a = R.thing(t.x + t.w / 2, (t.sy || t.y + t.h) + 3, b => { const im = pic(f); if (!im) return; const k = b._k || 0; ctx.translate(b.x + Math.sin(k * Math.PI * 8) * 7 * (1 - k), y0 - Math.abs(Math.sin(k * Math.PI * 8)) * 6 * (1 - k)); ctx.rotate(Math.sin(k * Math.PI * 8 + .6) * .09 * (1 - k)); ctx.drawImage(im, 0, 0, M.w, M.h, -M.ax * sc, -M.ay * sc, M.w * sc, M.h * sc); });
    snd('ui_click', .5); setTimeout(() => snd('ui_click', .7), ms * .45); await tween(ms, k => { a._k = k; }); a._k = 1; await nap(160); setTimeout(() => rm(a), 900); }
  // 一样小东西从一个人手里到另一个人手里（或某处）
  async function pass(img, from, to, h = 22, ms = 760) { if (!R) return; const A = a_(from), B = Array.isArray(to) ? { x: to[0], y: to[1], _u: to[2] || 40 } : a_(to); if (!A || !B) return; face(A, B); if (!Array.isArray(to)) face(B, A);
    const s = B.x > A.x ? 1 : -1, p = R.prop(img, A.x + s * 20, A.y + 2, h, { sh: 0, up: 42 }); p.alpha = 0; await tween(160, t => { p.alpha = t; }); const x0 = p.x, y0 = p.y, x1 = B.x - (Array.isArray(to) ? 0 : s * 20), u1 = B._u || 42; await tween(ms, t => { const e = t * t * (3 - 2 * t); p.x = x0 + (x1 - x0) * e; p.y = y0 + (B.y + 2 - y0) * e; p._z = 42 + (u1 - 42) * e + Math.sin(t * Math.PI) * 12; });
    await nap(260); await tween(200, t => { p.alpha = 1 - t; }); rm(p); }
  const door = () => { const T = world.map && world.map.T, d = world.map && world.map.def; const s = d && d.start; const e = T && T.exits && T.exits[0]; if (s) return [(s[0] + .5) * 64, (s[1] + .8) * 64]; const p = world.player; return [p.x, p.y + 220]; };   // 这张图进门的地方
  async function leave(n, xy, spd = 150) { const a = a_(n); if (!a) return; const d = xy || door(); await limit(go(a, d[0], d[1], spd), 4200); await fade(a, 0, 260); a.hidden = true; if (a._pb) rm(a); }
  const cam = (x, y) => { world.camFocus = x == null ? null : [x, y]; };
  // 从门口走进来，站到叶孤星旁边
  async function enter(n, dx = 84, dy = 10, o = {}) { let a = a_(n); const p = world.player; if (!a) { const d = door(); a = put(n, d[0], d[1], 'up', Object.assign({ alpha: 0 }, o)); if (!a) return null; fade(a, 1, 260); } await limit(go(a, ...spot(p.x + dx, p.y + dy), 150), 3600); face(a, Y); return a; }
  // 补上来的人：戏演完、手里没事了，自己淡掉
  let idle = 0; setInterval(() => { try { const L = (world.actors || []).filter(a => a._pb && !a._pbout); if (!L.length || dialog || choice || (typeof battle !== 'undefined' && battle) || world.locked || (R && R.on())) { idle = now(); return; } if (now() - idle < 2200) return; for (const a of L) { a._pbout = 1; fade(a, 0, 500).then(() => rm(a)); } } catch (e) {} }, 300);

  // =====================================================================================
  // 补的动作（名单里的 act）
  // =====================================================================================
  const ACT = {}, SCENE = {}, WHO = {};
  Object.assign(ACT, {
    // —— 外门 ——
    async shadeBook() { snd('ui_click', .7); await nap(260); await pass('r1220ic/k_qy_liushui.webp', { x: 1135, y: 1338 }, Y, 30, 1000); },
    async lampGift() { await pass('r1326pb/steamer.webp', '周照', Y, 26); }   /* 一屉热点心（从膳堂那排蒸笼里剪出来的一只） */,
    async ribbonGive() { await pass('r1220ic/k_life_ribbon.webp', Y, '江沅', 26); },
    async chessTap() { snd('ui_click', .9); await nap(260); },
    // 纪霜伸手倒茶：弯一下腰，茶盏从桌上到手里
    async jsTea() { const a = a_('纪霜'); if (!a || !R) return; hook(); const d = a.face === 'left' ? -1 : 1, x = a.x + d * 98, y = a.y + 3; await R.bow(a); await pass('r1326pb/cup.webp', { x: x - d * 20, y: y - 2, npc: 0 }, a, 12, 520); },
    async zhouShake() { await sway('周砚', .1, 520); },
    async radish() { if (!R) return; const a = R.find('许大勺'); if (!a) return; await R.bow(a); await nap(120); await R.bow(a); const b = R.prop('r324/cloth_bundle.webp', a.x - 34, a.y - 6, 20, { sh: 0, up: 34 }); await tween(420, t => { b._z = 34 * (1 - t); }); snd('ui_click', .35); await nap(420); },
    async swordHum() { snd('sfx_sword_ring', .45); await nap(700); },
    async zhenCarve() { if (!R) return; const a = R.find('陆沉舟'); if (!a) return; const g = R.glint(a.x + 14, a.y + 2, { up: 44, s: .09, ms: 1300 }); snd('sfx_star', .35); await nap(1500); R.drop(g); },
    // —— 屋里的人一起转头 ——
    async allLook() { for (const a of near(1100)) face(a, Y); await nap(420); },
    async lookQian() { for (const a of near(1100)) if (who(a) !== '钱满仓') face(a, '钱满仓'); face(Y, '钱满仓'); await nap(500); },
    // —— 玄天城 ——
    async swordRing() { snd('sfx_sword_ring', .35); await nap(420); },
    async bowlKnock() { snd('ui_click', .9); await nap(200); },
    async toWall() { await limit(go(Y, 564, 440, 150), 3000); face(Y, 'up'); await nap(200); },
    async qinBow() { for (const a of near(1100)) if (who(a) !== '秦老') face(a, '秦老'); face(Y, '秦老'); await nap(420); face('秦老', 'right'); await bow('秦老'); },
    async vipGather() { const p = world.player, L = [['万宝楼掌柜', 150, -34], ['韩公子', 210, 26], ['小伍', 96, 74], ['贵客的管事', 262, -18]]; for (const [n, dx, dy] of L) { if (a_(n)) continue; const [x, y] = spot(p.x + dx, p.y + dy), a = put(n, x, y, 'left', { alpha: 0, look: look(n) ? n : { 韩公子: '等鉴定的客人', 贵客的管事: '行商', 小伍: '小伍' }[n] }); if (a) fade(a, 1, 420); } await nap(600); },
    async shunTaken() { const n = '云来客栈伙计', a = a_(n), p = world.player, d = a ? [a.x, a.y] : [p.x + 60, p.y]; const s = a || put(n, ...spot(d[0], d[1]), 'left'), g = put('城卫', ...spot(d[0] + 56, d[1] + 8), 'left', { look: '守楼梯的城卫' }); if (!s) return; if (g) go(g, d[0] - 260, d[1] + 40, 110); await go(s, d[0] - 130, d[1] + 24, 105); face(s, Y); await nap(620); await limit(go(s, d[0] - 330, d[1] + 40, 110), 2600); if (g) fade(g, 0, 300); await fade(s, 0, 300); s.hidden = true; if (g) rm(g); },
    async shunBack() { if (a_('云来客栈伙计')) return; const d = door(), [x, y] = spot(d[0] + 60, d[1] - 30), a = put('云来客栈伙计', d[0], d[1], 'up', { alpha: 0 }); if (!a) return; fade(a, 1, 300); await limit(go(a, x, y, 120), 1800); face(a, Y); },
    async leiLeave() { const a = like(/雷大勇/); if (!a) return; const d = door(); await limit(go(a, d[0], d[1], 160), 3800); face(a, Y); await nap(1000); await fade(a, 0, 260); a.hidden = true; setTimeout(() => { a.hidden = false; a.alpha = 1; }, 20000); },
    async pagePass() { const a = like(/雷大勇/); if (a) await pass('r1220ic/k_xt_zhangye.webp', Y, a, 24); },
    async dyeQueue() { const p = world.player, g = a_('旧染坊') || (world.actors || []).find(a => a.npc && a.npc.name === '旧染坊'), c = g ? [g.x, g.y] : [p.x, p.y - 90]; if (!a_('沈霜')) { const [x, y] = spot(c[0] - 6, c[1] + 34), a = put('沈霜', x, y, 'up', { alpha: 0 }); if (a) await fade(a, 1, 420); } },
    async dyeDoor() { const g = (world.actors || []).find(a => a.npc && a.npc.name === '旧染坊'); if (g) await limit(go('沈霜', g.x, g.y + 12, 90), 1600); face('沈霜', 'up'); },
    async dyeLook() { for (const n of ['等着入场的散修', '抱着刀的散修']) face(n, '沈霜'); await nap(420); },
    // —— 长乐坊 ——
    async diceCall() { await cup(620); },                       // 庄家摇两下盅，接着报点数
    async diceLift() { await cup(420); face('庄家', Y); },
    // 第三把：两个打手各走到桌子一头，放下一样的银子，再走回原处
    async diceBets() { const t = obj('dice_table'), G = thugs(); if (!t || !G.length) return; const cx = t.x + t.w / 2, by = t.sy || t.y + t.h; face('庄家', G[0]); await nap(260);
      await Promise.all(G.slice(0, 2).map(async a => { const L = a.x < cx, x0 = a.x, y0 = a.y, f0 = a.face, q = spot(L ? t.x - 26 : t.x + t.w + 26, by - 14); if (Math.hypot(q[0] - x0, q[1] - y0) > 40) await limit(go(a, q[0], q[1], 150), 2400); face(a, L ? 'right' : 'left'); if (R) R.bow(a); await nap(260); if (R) { const g = R.glint(L ? t.x + 40 : t.x + t.w - 40, by + 3, { up: t.h * .62, s: .07, ms: 900 }); nap(900).then(() => rm(g)); } snd('ui_click', .6); await nap(620); if (Math.hypot(a.x - x0, a.y - y0) > 40) await limit(go(a, x0, y0, 150), 2400); face(a, f0 || (L ? 'right' : 'left')); })); face('庄家', Y); },
    // 输满三把：两个打手一左一右，把人带到门口
    async diceOut() { const p = world.player, G = thugs(), d = door(); if (!G.length) return; const home = G.map(a => [a.x, a.y, a.face]);
      await Promise.all(G.slice(0, 2).map((a, i) => limit(go(a, ...spot(p.x + (i ? 58 : -58), p.y + 4), 210), 2200))); G.slice(0, 2).forEach(a => face(a, Y)); await nap(320);
      const e = spot(d[0], d[1] - 40); await Promise.all([limit(go(Y, e[0], e[1], 120), 4200), ...G.slice(0, 2).map((a, i) => limit(go(a, ...spot(e[0] + (i ? 58 : -58), e[1] - 6), 120), 4200))]); G.slice(0, 2).forEach((a, i) => limit(go(a, home[i][0], home[i][1], 130), 5000).then(() => face(a, home[i][2] || 'down'))); await nap(300); },
    // 打赢以后：庄家、打手往楼梯口跑（账房后窗那句话接得上），赌客围到钱柜跟前
    async diceFlee() { const T = world.map.T, st = (T.doors || []).concat(T.exits || []).find(e => e.to === 'qy_changle_2f' && !e.rect), cs = T.cs || 16, to = st ? [(st.x + (st.w || 1) / 2) * cs, (st.y + (st.h || 1) / 2) * cs] : door(), a = a_('庄家'), G = thugs().concat(a_('守楼梯的打手') || []), c = obj('chip_counter') || obj('dice_table');
      const run = (b, i) => b && nap(i * 170).then(() => limit(go(b, ...spot(to[0], to[1]), 250), 3600)).then(() => fade(b, 0, 240)).then(() => { b.hidden = true; });
      const crowd = ['老赌客', '输红眼的汉子', '看热闹的赌客'].map(a_).filter(Boolean); const flee = Promise.all([a, ...G].map(run)); await nap(700);
      if (c) crowd.forEach((b, i) => limit(go(b, ...spot(c.x + c.w * (.22 + .28 * i), (c.sy || c.y + c.h) + 30), 170), 4200).then(() => face(b, 'up'))); await limit(flee, 4600); await nap(500); },
    // —— 青阳镇 ——
    // 苏晚坐回去，把那支曲子弹完：屋里本来就放着这支琴曲，把别的声音让开，镜头停在她身上听一会儿
    async lastSong() { const a = a_('苏晚'); if (!a) return; face(a, 'down'); face(Y, a); const p = world.player; cam((a.x + p.x) / 2, (a.y + p.y) / 2 - 30); await nap(4200); cam(null); },
    async knifeLeave() { await leave('外地刀客'); },
    async gateLeave() { const a = a_('林府门房'); if (!a) return; const x = a.x, y = a.y, q = put('林府门房', x, y, 'down', { look: a.npc }); a.alpha = 0; await go(q, ...spot(x - 40, y + 110), 90); face(q, 'up'); await nap(520); await go(q, ...spot(x - 90, y + 230), 90); face(q, 'up'); await nap(420); await fade(q, 0, 320); rm(q); setTimeout(() => { a.alpha = 1; }, 15000); },
    async letterGive() { await pass('r1220ic/k_shenxin.webp', Y, '苏晚', 24); },
    async heroBow() { await bow(Y); await nap(160); },
    async boxGive() { await pass('r1220ic/k_xt_tiezi.webp', '丹霞堂掌柜', Y, 22); },
    async wangLeave() { await leave('王婶'); },
    async guiGive() { const a = like(/小荷|卖花姑娘/); if (a) await pass('r1220ic/k_dx_gui.webp', a, Y, 28); },
  });
  // 括号里写的动作 → 当场演的。人名后面带「·羞」这类表情的，只认前半截
  const nm = w => String(w).split('·')[0], got = (img, h) => w => pass(img, nm(w), nm(w) === Y ? near(300)[0] || Y : Y, h, 620);
  GEST.push(
    [/扔过来一块乌木牌/, w => pass('r1220ic/k_ml_ling.webp', nm(w), Y, 24, 420)],
    [/提笔写了几行/, async w => { await bow(nm(w)); await got('r1220ic/k_ml_letter.webp', 22)(w); }],
    [/从柜里取出一张折好的纸/, got('r1220ic/k_xt_zhangye.webp', 22)],
    [/巴掌大的小册子滑了出来/, got('r290i/k_minglu_book.webp', 24)],
    [/亮出牙牌/, w => pass('r1220ic/k_xt_yaopai.webp', nm(w), near(300)[0] || Y, 22, 620)],
    [/灵石扫进钱箱|又扫走/, (w, t) => { const n = (t.match(/\d+/) || [])[0]; if (n && +n) toast('灵石 -' + n, 1500); }],
    [/转过身/, w => face(nm(w), Y)], [/望着林子深处/, async w => { face(nm(w), 'up'); await nap(1500); face(nm(w), Y); }],
    [/朝门外一招手|盖上白布|用小镊子/, w => bow(nm(w))],
    [/抱拳|深深一礼|一揖|行了个礼|行了一礼|拱手|一福|双手接过/, w => bow(nm(w))]);
  // —— 名录：清晨的云来客栈门口（原来这一幕图上一个人都没有，黑屏报完时间就直接念）——
  const INN = {};
  async function innSet() {   // 趁黑摆好：门口两个捕快、苏绫，外头一圈看热闹的
    const D = window.R292_DOOR_YL || [1120, 2160], X = D[0], Z = D[1]; wipe(); INN.x = X; INN.y = Z;
    const p = world.player, [px, py] = spot(X - 128, Z + 176); p.x = px; p.y = py; p.moving = false; face(p, [X, Z + 60]); (world.followers || []).forEach((f, i) => { f.x = px - 58 - i * 46; f.y = py + 20 + i * 8; face(f, [X, Z + 60]); }); world.trail = [];
    const S9 = (n, w9, x, y) => { const q = spot(X + x, Z + y), a = put(n, q[0], q[1], 'up', { look: { key: 'none', cx: 'villager_m', w9, h: 116 } }); if (a) face(a, [X, Z + 40]); return a; };
    INN.crowd = [S9('围观的人', 'xiucai', 128, 126), S9('看热闹的', 'yanzhi', 176, 92), S9('看热闹的', 'paotang', 190, 158), S9('看热闹的', 'xiufang', 84, 196), S9('看热闹的', 'jiaofu', 236, 126), S9('看热闹的', 'bingfan', 18, 226)];
    const cop = { look: '守门的捕快' }, C = look('守门的捕快') ? cop : { look: { key: 'none', cx: 'town_guard', h: 118 } };
    INN.c1 = put('捕快', X - 40, Z + 6, 'down', Object.assign({ alpha: 0 }, C)); INN.c2 = put('捕快', X + 40, Z + 6, 'down', Object.assign({ alpha: 0 }, C));
    INN.su = put('苏绫', X, Z + 10, 'down', { alpha: 0 }); if (INN.su) { const s = INN.su; s.npc.pose295 = () => s.moving || s._run ? null : 'suling_bound'; }
    cam(X + 20, Z + 96);
  }
  if (typeof caption === 'function') caption = (o => async function (t) { const r = await o.apply(this, arguments); if (on && !OFF.has('ml_case') && t === '清晨 · 云来客栈门口') try { await innSet(); } catch (e) { console.warn('R1326 inn', e); } return r; })(caption);
  Object.assign(ACT, {
    async innOut() { const { su, c1, c2, x, y } = INN; if (!su) return; await nap(350); for (const a of [su, c1, c2]) fade(a, 1, 300); await Promise.all([moveActor(su, x, y + 104, 74), c1 && moveActor(c1, x - 44, y + 92, 74), c2 && moveActor(c2, x + 44, y + 92, 74)]); await nap(250); },
    async innSee() { const { su, x, y } = INN; if (!su) return; su._run = 1; await moveActor(su, x - 26, y + 128, 190); su._run = 0; await sway(su, .06, 300); face(su, Y); face(Y, su); await nap(500); },
    async innGu() { const p = world.player, a = put('顾长庚', ...spot(INN.x + 150, INN.y + 176), 'left', { alpha: 0 }); if (!a) return; INN.gu = a; fade(a, 1, 260); await limit(go(a, ...spot(p.x + 74, p.y - 6), 130), 3200); face(a, Y); face(Y, a); await nap(260); },
    async innAway() { const { su, c1, c2, gu, x, y } = INN; if (!su) return; su._run = 1; const w = (a, dx, dy) => a && moveActor(a, a.x + dx, a.y + dy, 96);
      await Promise.all([w(su, -150, 34), w(c1, -150, 34), w(c2, -150, 34)]); su._run = 0; face(su, Y); await nap(900); su._run = 1;
      if (gu) go(gu, ...spot(x - 420, y + 190), 120); await limit(Promise.all([w(su, -300, 40), w(c1, -300, 40), w(c2, -300, 40)]), 3600); await Promise.all([su, c1, c2, gu].map(a => a && fade(a, 0, 320))); wipeInn(); },
    async wenCome() { const a = a_('温既白'); if (!a) return; const p = world.player, [x, y] = spot(p.x + 84, p.y + 8); await limit(go(a, x, y, 120), 2600); face(a, Y); },
    async alleyWatch() { const p = world.player, q = spot(p.x + 90, p.y - 30), a = put('放哨的人', q[0], q[1], 'left', { look: { key: 'none', cx: 'villager_m', h: 116 } }); if (!a) return; face(a, Y); await nap(420); snd('ui_open', .4); await limit(go(a, ...spot(p.x + 330, p.y - 70), 260), 1500); await fade(a, 0, 200); rm(a); },
    async alleyDrop() { const p = world.player, L = [[-120, -46], [118, -52], [10, 104]].map(([dx, dy], i) => { const q = spot(p.x + dx, p.y + dy), a = put('黑袍人', q[0], q[1], 'down', { alpha: 0, look: { key: 'none', cx: 'villager_m', w9: 'heipao', h: 118 } }); if (a) { a._z = 150; hook(); face(a, Y); } return a; }).filter(Boolean); snd('sfx_wind', .5); await Promise.all(L.map((a, i) => nap(i * 130).then(() => tween(300, t => { a.alpha = t; a._z = 150 * (1 - t * t); })))); S.shake = 5; await nap(420); setTimeout(() => L.forEach(rm), 2600); },
    async copsIn() { const d = door(), p = world.player, L = [0, 1, 2].map(i => put('捕快', d[0] + (i - 1) * 40, d[1], 'up', { alpha: 0, look: look('守门的捕快') ? '守门的捕快' : { key: 'none', cx: 'town_guard', h: 118 } })).filter(Boolean); await Promise.all(L.map(async (a, i) => { await nap(i * 120); fade(a, 1, 200); await limit(go(a, ...spot(p.x + (i - 1) * 64, p.y + 92), 240), 2400); face(a, Y); })); face(Y, 'down'); },
    async wenBreak() { S.shake = 16; snd('sfx_boom', .6); const a = a_('温既白'); if (a) { await limit(go(a, ...spot(a.x + 160, a.y - 40), 340), 900); await fade(a, 0, 180); a.hidden = true; } await nap(200); },
    async freed() { await Promise.all([enter('苏绫', 86, 6), nap(500).then(() => enter('顾长庚', 134, 58))]); },
    async bookPass() { if (!a_('苏绫')) await enter('苏绫', 86, 6); await pass('r290i/k_minglu_book.webp', Y, '苏绫', 26); },
  });
  const wipeInn = () => { const G = [INN.su, INN.c1, INN.c2, INN.gu]; for (const a of G) if (a) rm(a); (INN.crowd || []).forEach((a, i) => { if (a) nap(500 + i * 260).then(async () => { try { await limit(go(a, ...spot(a.x + (i % 2 ? 260 : -220), a.y + 90), 90), 3600); await fade(a, 0, 400); } catch (e) {} rm(a); }); }); INN.su = INN.gu = null; cam(null); };

  // —— 槐柳双魂：人影原来是画死在树上的，打完还挂着。树换成没有人的一张，人影单独一层：打之前从枝上浮起来，打完往上散掉 ——
  const TREE = { M: { re: /槐枝伏魂/, flag: 'yyq_m', k: 'huai', w: '灰衣男魂' }, F: { re: /绛柳倚魂/, flag: 'yyq_f', k: 'liu', w: '紫衣女魂' } };
  for (const t of Object.values(TREE)) for (const s of ['empty', 'soul']) { const im = new Image(); im.onload = () => { IMG['r1326_' + t.k + '_' + s] = im; }; t[s] = im; t.src = t.src || {}; t.src[s] = 'r1326pb/' + t.k + '_' + s + '.webp'; }
  const treeOf = t => ((world.map && world.map.T && world.map.T.objs) || []).find(o => o._pb1326 === t.k || t.re.test(o.img || ''));
  function trees() { if (!world || world.mapName !== 'm_yy_tiger') return; for (const t of Object.values(TREE)) { for (const s of ['empty', 'soul']) if (!t[s].src) t[s].src = t.src[s]; const o = treeOf(t); if (!o) continue; if (!o._pb1326) { o._pb1326 = t.k; o._pbimg = o.img; }
    const gone = on && !OFF.has('yy_ghost') && (((S.flags || {})[t.flag]) || t.up); o.img = gone && IMG['r1326_' + t.k + '_empty'] ? 'r1326_' + t.k + '_empty' : o._pbimg; } }
  setInterval(() => { try { trees(); } catch (e) {} }, 300);
  function soul(t) { const o = treeOf(t); if (!o || !R) return null; if (t.a && world.actors.includes(t.a)) return t.a; const a = R.thing(o.x + o.w / 2, (o.sy || o.y + o.h) + 2, b => { const im = t.soul; if (!im || !im.naturalWidth) return; ctx.translate(b.x, b.y - (b._z || 0) + Math.sin(now() / 620) * 3); ctx.rotate(Math.sin(now() / 900) * .012); if (o.flip) ctx.scale(-1, 1); ctx.drawImage(im, -o.w / 2, o.y - b.y, o.w, o.h); }); a._z = 0; t.a = a; t.up = 1; trees(); return a; }
  async function wake(t) { const a = soul(t); if (!a) return; snd('sfx_wind', .35); await tween(1200, k => { a._z = 26 * k * k * (3 - 2 * k); }); setTimeout(() => { if (!((S.flags || {})[t.flag])) { t.up = 0; if (t.a) rm(t.a); t.a = null; } }, 600000); }
  async function gone(t) { const a = soul(t); if (!a) return; a._z = 26; if (R) { R.burst(a.x, a.y - 40, { s: .5, ms: 1200, up: 150, sort: 60 }); } snd('sfx_star', .4); await tween(1700, k => { a._z = 26 + 120 * k * k; a.alpha = 1 - k; }); rm(a); t.a = null; t.up = 0; S.flags[t.flag] = 1; trees(); }
  ACT.soulWakeM = () => wake(TREE.M); ACT.soulWakeF = () => wake(TREE.F); ACT.soulGoM = () => gone(TREE.M); ACT.soulGoF = () => gone(TREE.F);
  if (!OFF.has('yy_ghost')) for (const t of Object.values(TREE)) WHO[t.w] = () => { const a = soul(t); if (a) a._z = 26; };   // 打完它还要说一句话：先让它在

  // =====================================================================================
  // 原来黑着屏念的几段：把戏台摆出来（外门那套换场，台词没动）
  // =====================================================================================
  const C = 'tj_life_court', here = () => { const p = world.player; return [p.x, p.y]; };
  const doorTo = (m, to) => { const L = ((world.mapName === m && world.map.T && world.map.T.doors) || []).concat((TMAPS[m] && TMAPS[m].doors) || []); const d = L.find(q => q && q.to === to); if (!d) return null; return d.rect ? [(d.rect[0] + d.rect[2]) / 2, d.rect[3]] : [d.x + (d.rw || 40) / 2, d.y + (d.rh || 16)]; };
  const slashAt = (a, dir) => { R.slash(a.x + dir * 62, a.y - 20, { s: .17, up: 46, ms: 380, sort: 0, flip: dir < 0 }); snd('sfx_swing', .35); };
  // 一下一下练基本功：抬手、劈下、收回
  async function drill(a, n = 3, dir = -1) { hook(); for (let i = 0; i < n; i++) { await tween(300, t => { a._tilt = .13 * dir * -1 * Math.sin(t * Math.PI / 2); }); slashAt(a, dir); await tween(130, t => { a._tilt = dir * (-.13 + .3 * t); }); await tween(320, t => { a._tilt = dir * .17 * (1 - t); }); await nap(260); } a._tilt = 0; }
  Object.assign(SCENE, {
    // 怪人的半张阵图
    zhenDoor: () => ({ map: C, zoom: 1.15, cam: [3700, 650], at: [3860, 780, 'left'], cast: { 陆沉舟: [3662, 612, 'down', 0] }, prep() { R.prop(R.F.WOOD, 3622, 646, 30); }, play: async () => { await R.walk(Y, 3712, 690, { spd: 95, face: 'left' }); await R.bow(Y); await pass('r1219life/props/new_box.webp', { x: 3672, y: 676, npc: 0 }, Y, 14, 460); } }),
    zhenRoom: () => ({ map: 'tj_life_e1', at: [440, 640, 'right'], cast: { 陆沉舟: [620, 566, 'down'] }, play: async () => { await nap(500); R.turn('陆沉舟', 'left'); } }),
    zhenLamp: () => ({ map: 'tj_life_e1', at: [470, 634, 'right'], cast: { 陆沉舟: [620, 566, 'down'] }, play: async () => { await nap(300); await R.bow('陆沉舟'); } }),
    zhenNight: () => { const d = doorTo(C, 'tj_life_w1') || [540, 640]; return { map: C, zoom: 1.15, cam: [d[0] + 40, d[1] + 60], at: [d[0] + 330, d[1] + 190, 'left'], cast: { 陆沉舟: [d[0] + 250, d[1] + 70, 'left', 0] }, prep() { R.prop(R.F.BOWL, d[0] + 26, d[1] + 14, 9); },
      play: async () => { const a = R.find('陆沉舟'); if (!a) return; R.fade(a, 1, 400); await R.walk(a, d[0] + 34, d[1] + 26, { straight: true, spd: 100, face: 'up' }); await R.bow(a); const g = R.glint(d[0] + 26, d[1] + 15, { up: 8, s: .07, ms: 1500 }); await nap(900); await R.walk(a, d[0] + 260, d[1] + 74, { straight: true, spd: 100 }); await R.fade(a, 0, 400); await nap(200); R.drop(g); } }; },
    zhenElder: () => { const [x, y] = here(), q = spot(x + 96, y - 12); return { at: [x, y, 'right'], cast: { 张长老: [q[0] + 60, q[1], 'left'] }, play: async () => { const a = R.find('张长老'); if (a) { await moveActor(a, q[0], q[1], 46); R.turn(a, 'left'); } } }; },
    zhenStele: () => { const [x, y] = here(); return { at: [x, y, 'up'], zoom: 1.15, play: async () => { await R.bow(Y); const g = R.glint(x, y - 34, { up: 44, s: .08, ms: 1500 }); await nap(1400); R.drop(g); } }; },
    // 西院夜半哭声
    ghostYard: () => { const [x, y] = here(), q = spot(x + 78, y + 26); return { only: false, at: [x, y, 'up'], cast: { 江映月: [q[0] + 120, q[1] + 30, 'left'] }, play: async () => { const a = R.find('江映月'); if (a) { await moveActor(a, q[0], q[1], 110); R.turn(a, 'up'); await R.bow(a); } } }; },
    ghostCliff: () => { const [x, y] = here(), q = spot(x + 128, y - 40); return { at: [x, y, 'right'], cast: { 江映月: [q[0], q[1], 'right'] }, cam: [x + 60, y - 40], play: () => nap(900) }; },
    // 赵师弟的体面
    zhaoFight: () => { const [x, y] = here(), q = spot(x + 210, y - 4); return { at: [x, y, 'right'], cast: { 赵鸿轩: [q[0], q[1], 'left'] }, cam: [x + 90, y - 50], play: async () => { const a = R.find('赵鸿轩'); if (!a) return; hook(); for (let i = 0; i < 2; i++) { slashAt(a, -1); await tween(170, t => { a._z = 10 * Math.sin(t * Math.PI); }); await nap(110); }
      R.walk(a, x + 88, y, { straight: true, spd: 230, face: 'left' }); await nap(200); slashAt(a, -1); await nap(260); await tween(330, t => { a._z = 46 * Math.sin(t * Math.PI); }); a._z = 0; slashAt(a, -1); snd('sfx_rock', .3); await tween(300, t => { a._tilt = -.42 * t; a.x -= .5; }); await nap(420); await tween(360, t => { a._tilt = -.42 * (1 - t); }); a._tilt = 0; } }; },
    zhaoDawn: () => { const [x, y] = here(), q = spot(x + 150, y - 30), w = spot(x + 270, y + 24); return { at: [x, y, 'right'], cast: { 赵鸿轩: [q[0], q[1], 'left'], 路过弟子: [w[0], w[1], 'left'] }, cam: [x + 100, y - 50], play: async () => { const a = R.find('赵鸿轩'); if (a) await drill(a, 3, -1); } }; },
  });
  LINE.push(['陆沉舟', '（推门出来', async () => { const a = R && R.on() && R.find('陆沉舟'); if (!a || (a.alpha ?? 1) > .5) return; await R.fade(a, 1, 300); await R.walk(a, 3662, 668, { straight: true, spd: 80, face: 'right' }); }]);

  window.R1326 = { get on() { return on; }, set(v) { on = !!v; try { localStorage.setItem('r1326', on ? 'on' : 'off'); } catch (e) {} }, hit, LIST, ACT, SCENE, LOG, LINE, WHO, GEST, OFF: off, two, HD, K: { put, go, face, pass, bow, sway, leave, spot, fade, a: a_, wipe, look, near, like, obj, door, enter, cam, rm, hook, limit, nap, snd, who, pic, hold, C, got, nm } };
})();
