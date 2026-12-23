// ================= R1274 · 问道设定（原来想叫「系统」，作者 12-24 08:50 嫌难听改的名）：角色声音开关 + 音量 =================
// 作者原话：「给剧情对话框设置一个关闭声音跟开启声音……因为有的角色可能玩家不太喜欢听他的声音」
//          「系统设置里放一个角色声音总开关，那个只放五个主角的好吗？配角的就不放」「系统这个地方应该在哪里？你自己想想看」
// 三样东西：
//   ① 对话框右上角（快进左边）一枚小铃铛：点一下，正在说话的这个人以后都不出声；再点一下恢复。记在这台设备上。
//   ② 「系统」：地图右上角任务卷轴旁边、标题画面右上角。角色声音总开关 + 五位主角各自的开关 + 音乐 / 音效 / 人声三条音量。
//   ③ 所有配音都在「播放」这一步统一判定（<audio> 的 play）。哪个配音模块放的都管得住，以后新加的也不用再接。
//      关掉的人照常「放」，只是没有声音——等这句念完才往下走的地方不会卡。
(function () {
  'use strict';
  if (window.GXSYS) return;
  const FIVE = ['叶孤星', '云霆', '林雪', '洛尘', '神乐'], EN = { hero: '叶孤星', yunting: '云霆', linxue: '林雪', luochen: '洛尘', shenle: '神乐' };
  const AV = { 叶孤星: 'av_yegx', 云霆: 'av_yunting', 林雪: 'av_linxue', 洛尘: 'av_luochen', 神乐: 'av_shenle' };
  const KEY = 'gx_sys', cl = v => Math.max(0, Math.min(1, v)), now = () => performance.now();
  const st = { voice: 1, off: {}, vb: 1, vs: 1, vv: 1 };
  try { const o = JSON.parse(localStorage.getItem(KEY) || 'null'); if (o) { for (const k of ['voice', 'vb', 'vs', 'vv']) if (typeof o[k] === 'number' && o[k] >= 0 && o[k] <= 1) st[k] = o[k]; if (o.off) for (const k in o.off) if (o.off[k]) st.off[k] = 1; } } catch (e) {}
  // 以前测试面板里关过「剧情配音」的设备：并到这里的总开关来，免得两处开关互相打架
  try { if (localStorage.getItem('r227_vo_off') === '1') { st.voice = 0; localStorage.setItem('r227_vo_off', '0'); } } catch (e) {}
  const save = () => { try { const off = {}; for (const k in st.off) if (!/^[？?]+$/.test(k)) off[k] = 1; localStorage.setItem(KEY, JSON.stringify({ voice: st.voice, off, vb: +st.vb.toFixed(2), vs: +st.vs.toFixed(2), vv: +st.vv.toFixed(2) })); } catch (e) {} };
  const base = w => String(w || '').split('·')[0].replace(/[（(].*$/, '').trim();

  // ---------- 一、这段声音是谁的、算哪一类 ----------
  const P = HTMLMediaElement.prototype, play0 = P.play;
  const dV = Object.getOwnPropertyDescriptor(P, 'volume'), dM = Object.getOwnPropertyDescriptor(P, 'muted');
  const isA = el => typeof HTMLAudioElement !== 'undefined' && el instanceof HTMLAudioElement;
  const urlOf = el => { try { return String(el.src || el.currentSrc || ''); } catch (e) { return ''; } };
  const RV = /(?:^|\/)(?:vo\d*|r\d+vo(?:_yt)?)\/|(?:^|\/)r510\/sj_|(?:^|\/)r189\/(?:ym_|mozu)|(?:^|\/)r698\/a\/|(?:^|\/)r785\/audio\/vo_|(?:^|\/)r763\/zhouye-vo/;
  const RM = /(?:^|\/)(?:bgm29|bgm)\/|(?:^|\/)audio\/bgm_|(?:^|\/)_blob\//;
  let LIB = null, LIBN = 0;
  const path = u => { try { return decodeURIComponent(new URL(u, location.href).pathname); } catch (e) { return u; } };
  function lib(u) {   // 配乐库：文件 → 曲子 / 哪位主角的喊招
    try { const T = window.BGM_LIB && BGM_LIB.tracks, src = window.BGM29 && BGM29.src; if (!T || !src) return null; const n = Object.keys(T).length;
      if (!LIB || n !== LIBN) { LIB = new Map(); LIBN = n; for (const id in T) { const t = T[id]; try { LIB.set(path(src(id)), { k: t.kind, w: t.slot ? EN[String(t.slot).split(':')[0]] || '' : '' }); } catch (e) {} } }
      return LIB.get(path(u)) || null; } catch (e) { return null; } }
  let force = null;   // playVoice 这类没有地址可认的（整段塞在代码里）：谁在喊，由外面告诉
  function cat(el) {
    const u = urlOf(el); if (el.__gxu === u && el.__gxc) return el.__gxc; if (!u) return 'sfx'; el.__gxu = u; el.__gxh = '';
    if (/^data:/.test(u)) { el.__gxh = force || ''; return el.__gxc = force ? 'voice' : 'sfx'; }
    const p = path(u); let m;
    if (/suanpan|\/r1235shout\/vo\/lw_|\/(?:bird|waterfall|amb_)/.test(p)) return el.__gxc = 'sfx';   // 算盘声、狼吼、鸟叫：不是人声
    if (/r785\/audio\/vo_/.test(p)) { el.__gxh = /zhenyue/.test(p) ? '叶孤星' : /dichen/.test(p) ? '神乐' : '洛尘'; return el.__gxc = 'voice'; }
    if (/r763\/zhouye-vo/.test(p)) { el.__gxh = '洛尘'; return el.__gxc = 'voice'; }
    if ((m = p.match(/(?:^|[_\/])(hero|yunting|linxue|shenle|luochen)_/)) && /lib29|r678vo/.test(p)) { el.__gxh = EN[m[1]]; return el.__gxc = 'voice'; }
    const L = lib(u); if (L) { if (L.k === 'voice') { el.__gxh = L.w; return el.__gxc = 'voice'; } if (L.k === 'bgm' || !L.k) return el.__gxc = 'music'; return el.__gxc = 'sfx'; }
    if (RV.test(p)) return el.__gxc = 'voice';
    if (RM.test(p)) return el.__gxc = 'music';
    return el.__gxc = 'sfx';
  }
  const webMusic = () => { try { return AUD.mode === 'webaudio' && !!AUD.musicGain; } catch (e) { return false; } };
  const fac = el => { const c = cat(el); return c === 'voice' ? st.vv : c === 'music' ? (webMusic() ? 1 : st.vb) : st.vs; };
  // 音量：模块自己设多大照记，真正给播放器的再乘上玩家调的那一档。三条都拉满时和原来一模一样
  if (dV && dV.set) Object.defineProperty(P, 'volume', { configurable: true, enumerable: true,
    get() { return isA(this) && this.__gxv != null ? this.__gxv : dV.get.call(this); },
    set(v) { if (!isA(this) || !(v >= 0 && v <= 1)) return dV.set.call(this, v); this.__gxv = +v; let f = 1; try { f = fac(this); } catch (e) {} dV.set.call(this, f === 1 ? v : cl(v * f)); } });
  const mutedWho = w => !st.voice || !!(w && st.off[w]);
  function refresh(el) {
    try { const f = fac(el), v = el.__gxv != null ? el.__gxv : dV.get.call(el); if (el.__gxv == null) el.__gxv = v; dV.set.call(el, cl(v * f)); } catch (e) {}
    if (el.__gxc !== 'voice') return;
    const m = mutedWho(el.__gxw); if (m && !el.__gxm) { el.__gxm = 1; dM.set.call(el, true); } else if (!m && el.__gxm) { el.__gxm = 0; dM.set.call(el, false); }
  }
  const LIVE = new Set(), VOICED = new Set(FIVE);
  let sayW = '', sayT = -1e9;
  const allowed = u => { try { return !window.VO_WHITE || VO_WHITE.judge(u).keep; } catch (e) { return true; } };
  P.play = function () {
    if (isA(this)) try { const el = this, c = cat(el), t = now(); el.__gxt = t; LIVE.add(el);
      if (c === 'voice') { el.__gxd = 0; el.__gxw = el.__gxh || ''; if (!el.__gxh && allowed(urlOf(el))) { el.__gxd = 1; const d = dlg(); el.__gxw = t - sayT < 60 ? sayW : d ? base(d.who) : ''; } }
      refresh(el); } catch (e) {}
    return play0.apply(this, arguments);
  };
  const dlg = () => { try { return typeof dialog !== 'undefined' ? dialog : null; } catch (e) { return null; } };
  // 说话人：很多配音是在 say() 里、对话框出来之前就开始放的，所以先在最外面记下是谁
  if (typeof say === 'function') say = (o => function (who) { try { let s = SPEAKERS[who] || {}; sayW = base(s.name || who); sayT = now(); } catch (e) {} return o.apply(this, arguments); })(say);
  if (typeof playVoice === 'function') playVoice = (o => function (n) { const f0 = force; force = /^yt_/.test(n) ? '云霆' : null; try { return o.apply(this, arguments); } finally { force = f0; } })(playVoice);
  let seen = null, seenT = 0;
  function tick() {
    const d = dlg(), t = now(); if (d !== seen) { seen = d; seenT = t; }
    for (const el of LIVE) {
      if (el.__gxd && d && d.who && t - el.__gxt < 500 && Math.abs(seenT - el.__gxt) < 500) { const w = base(d.who); el.__gxd = 0; if (w) { VOICED.add(w); if (w !== el.__gxw) { el.__gxw = w; refresh(el); } } }
      if ((el.paused || el.ended) && !el.__pend && t - el.__gxt > 3000) LIVE.delete(el);
    }
    nodes();
  }
  setInterval(tick, 50);
  // 有配音的人名单：先从几份台词表里认一遍（没认到的，等他第一次开口自动加进来）
  setTimeout(() => { try {
    for (const k of ['R1003_LINES', 'FBVO_LINES', 'KFVO_LINES', 'SXVO_LINES', 'YTVO_LINES']) if (Array.isArray(window[k])) for (const l of window[k]) VOICED.add(base(l[0]));
    for (const k of ['R227VO', 'R359VO']) if (window[k] && window[k].V) for (const l of window[k].V) VOICED.add(base(l[0]));
    if (window.STORY_VO && STORY_VO.map) for (const k in STORY_VO.map) VOICED.add(base(k.split('|')[0])); VOICED.delete(''); } catch (e) {} }, 2500);
  // 背景音乐、网页合成混音那一路的音效：在总线上各串一个玩家音量
  const N = {};
  function nodes() { try { if (typeof AUD === 'undefined' || AUD.mode !== 'webaudio' || !AUD.master || typeof AC === 'undefined' || !AC) return;
    for (const [k, g, v] of [['m', 'musicGain', 'vb'], ['s', 'sfxGain', 'vs']]) if (!N[k] && AUD[g]) { const n = AC.createGain(); n.gain.value = st[v]; AUD[g].disconnect(); AUD[g].connect(n); n.connect(AUD.master); N[k] = n; } } catch (e) {} }
  function apply() { for (const el of LIVE) refresh(el); try { if (N.m) N.m.gain.setTargetAtTime(st.vb, AC.currentTime, .03); if (N.s) N.s.gain.setTargetAtTime(st.vs, AC.currentTime, .03); } catch (e) {} save(); }
  const click = () => { try { playSnd('ui_click', .6); } catch (e) {} };

  // ---------- 二、画面 ----------
  const D = window.GXSYS_DIR || 'r1274sys/', V = '?v=1', IM = {};
  const ld = n => { if (IM[n]) return IM[n]; const im = new Image(); if (window.GXSYS_DIR) im.crossOrigin = 'anonymous'; im.onload = () => { im.ok = true; }; im.src = D + n + '.webp' + V; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (e) {} return (IM[n] = im); };
  const ok = (...a) => a.every(n => ld(n).ok);
  ['vo_on', 'vo_off', 'vo_dn', 'sys', 'sys_dn'].forEach(ld);
  const PAN = ['panel', 'close', 'sw_on', 'sw_off', 'bar', 'bar_full', 'knob', 'ring_on', 'ring_off'];
  const inR = (p, r, g = 0) => !!r && p.x >= r.x - g && p.x <= r.x + r.w + g && p.y >= r.y - g && p.y <= r.y + r.h + g;
  const hold = { k: '', t: 0 }, held = k => hold.k === k && now() - hold.t < 170;
  const busyTop = () => { try { return !!choice || !!sysPanel; } catch (e) { return false; } };

  // ① 对话框上的小铃铛
  function bellR() { let x = 1056, y = 474, h = 46; try { if (window.F875 && F875.dlgOn && F875.dlgOn() && window.R379_FFR) { x = R379_FFR.x; y = R379_FFR.y; h = R379_FFR.h; } } catch (e) {} return { x: x - 66, y: y + h / 2 - 28, w: 56, h: 56 }; }
  const bellWho = () => { const d = dlg(); if (!d || !d.who || busyTop() || OPEN) return ''; const w = base(d.who); return w && VOICED.has(w) ? w : ''; };
  let bell = null, bellT = 0;
  function drawBell() { const w = bellWho(); if (!w || !ok('vo_on', 'vo_off')) return; const d = dlg(), r = bellR(), k = Math.min(1, d.slide == null ? 1 : d.slide);
    ctx.save(); ctx.globalAlpha = k * .96; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(held('bell') && IM.vo_dn.ok ? IM.vo_dn : mutedWho(w) ? IM.vo_off : IM.vo_on, r.x, r.y + (1 - k) * 30, r.w, r.h); ctx.restore(); bell = { r, w }; bellT = now(); }
  // 回忆、插画这些时候对话框虽然挂着、但没画出来：看这一帧有没有排过台词的字，没画框就不画铃铛
  if (typeof drawDialog === 'function' && typeof wrapText === 'function') drawDialog = (o => function () { let drew = false; const w0 = wrapText; wrapText = function () { drew = true; return w0.apply(this, arguments); };
      try { return o.apply(this, arguments); } finally { wrapText = w0; try { if (drew || (window.F875 && F875.dlgOn && F875.dlgOn())) drawBell(); } catch (e) {} } })(drawDialog);
  function tapBell(w) { hold.k = 'bell'; hold.t = now(); click();
    if (!st.voice) { open(); return; }   // 总开关关着：直接把设定页打开给他看
    if (st.off[w]) delete st.off[w]; else st.off[w] = 1; apply(); try { toast(st.off[w] ? w + '的声音关掉了' : w + '的声音打开了', 1300); } catch (e) {} }

  // ② 地图上的「系统」钮：贴着任务栏 / 任务卷轴的左边
  let mapR = null, mapT = 0;
  const mapOK = () => { try { return !!(world.map && S.hud !== false && !S.menu && !dialog && !choice && !world.locked && !sysPanel && !battle && !OPEN); } catch (e) { return false; } };
  if (typeof drawMapHud === 'function') drawMapHud = (o => function () { if (OPEN) return; const r = o.apply(this, arguments); try { if (mapOK() && ok('sys')) {
      const H9 = window.R287 && R287.HUD && R287.HUD.rect, x1 = H9 ? H9[0] : W - 72, s = 52, x = x1 - s - 8, y = 14; mapR = { x, y, w: s, h: s }; mapT = now();
      ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(held('sys') && IM.sys_dn.ok ? IM.sys_dn : IM.sys, x, y, s, s); ctx.restore(); } } catch (e) {} return r; })(drawMapHud);

  // ③ 标题画面右上角
  let titleT = -1e9;
  if (window.R176_TITLE && R176_TITLE.draw) R176_TITLE.draw = (o => function () { titleT = now(); return o.apply(this, arguments); })(R176_TITLE.draw);
  const titleOn = () => { try { return now() - titleT < 600 && !choice && !sysPanel && !OPEN && !dialog && S.fade < .5 && !window.GX_TITLE_WHEEL; } catch (e) { return false; } };
  const titleR = { x: 1206, y: 20, w: 56, h: 56 };

  // ④ 「系统」面板
  let OPEN = 0, drag = '', T0 = 0;
  const B = { x: 120, y: 60, w: 1040, h: 600 };
  // 摆法照 Codex R1084 的效果图
  const LAY = { close: { x: 1018, y: 90, w: 56, h: 56 }, all: { x: 448, y: 209, w: 126, h: 54 }, heads: FIVE.map((n, i) => ({ n, cx: [249, 388, 527, 318, 458][i], cy: [362, 362, 362, 517, 517][i], r: 52 })),
    bars: [['vb', '音乐', 293], ['vs', '音效', 429], ['vv', '人声', 565]].map(([k, t, y]) => ({ k, t, x: 694, y, w: 398, h: 34 })) };
  function open() { if (OPEN) return; PAN.forEach(ld); OPEN = 1; T0 = now(); drag = ''; try { input.tapped = null; input.down = false; } catch (e) {} }
  function close() { OPEN = 0; drag = ''; try { input.tapped = null; input.down = false; } catch (e) {} }
  const txt = (t, x, y, size, col, al = 'left', w = 600) => { ctx.font = `${w} ${size}px ${FONT}`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillStyle = col; ctx.fillText(t, x, y); };
  function nine(im, x, y, w, h, c, d) { const W0 = im.width, H0 = im.height; for (const [sx, sw, dx, dw] of [[0, c, x, d], [c, W0 - 2 * c, x + d, w - 2 * d], [W0 - c, c, x + w - d, d]]) for (const [sy, sh, dy, dh] of [[0, c, y, d], [c, H0 - 2 * c, y + d, h - 2 * d], [H0 - c, c, y + h - d, d]]) ctx.drawImage(im, sx, sy, sw, sh, dx, dy, dw, dh); }
  function drawPanel9() {
    const k = Math.min(1, (now() - T0) / 180), e = 1 - Math.pow(1 - k, 3);
    ctx.save(); ctx.globalAlpha = e; ctx.fillStyle = 'rgba(4,6,10,.66)'; ctx.fillRect(0, 0, W, H);
    if (!ok(...PAN)) { txt('……', W / 2, H / 2, 26, '#e8dcc0', 'center'); ctx.restore(); return; }
    ctx.imageSmoothingQuality = 'high'; ctx.translate(W / 2, H / 2); ctx.scale(.96 + .04 * e, .96 + .04 * e); ctx.translate(-W / 2, -H / 2);
    ctx.drawImage(IM.panel, B.x, B.y, B.w, B.h);
    const LN = (x0, y0, x1, y1) => { const g = ctx.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, 'rgba(201,162,92,0)'); g.addColorStop(.08, 'rgba(201,162,92,.75)'); g.addColorStop(.92, 'rgba(201,162,92,.75)'); g.addColorStop(1, 'rgba(201,162,92,0)'); ctx.strokeStyle = g; ctx.lineWidth = 1.4; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); };
        ctx.font = `46px ${BRUSH}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#f5e7bf'; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 4; [...'问道设定'].forEach((c, i) => ctx.fillText(c, 640 + (i - 1.5) * 58, 119)); ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
    { const c = LAY.close; ctx.save(); ctx.globalAlpha *= held('close') ? .65 : 1; ctx.drawImage(IM.close, c.x, c.y, c.w, c.h); ctx.restore(); }
    LN(640, 200, 640, 594); LN(196, 281, 580, 281);
    // 左：角色声音
    const A = LAY.all; txt('角色声音', 204, A.y + A.h / 2, 31, '#f4e9d3', 'left', 700); ctx.drawImage(st.voice ? IM.sw_on : IM.sw_off, A.x, A.y, A.w, A.h);
    for (const h of LAY.heads) { const on = st.voice && !st.off[h.n], im = IMG[AV[h.n]], R = h.r;
      ctx.save(); ctx.beginPath(); ctx.arc(h.cx, h.cy, R - 3, 0, 7); ctx.clip(); ctx.fillStyle = '#1a1713'; ctx.fillRect(h.cx - R, h.cy - R, R * 2, R * 2); if (im) ctx.drawImage(im, h.cx - R, h.cy - R, R * 2, R * 2); if (!on) { ctx.fillStyle = 'rgba(12,12,16,.62)'; ctx.fillRect(h.cx - R, h.cy - R, R * 2, R * 2); } ctx.restore();
      const s = 116; ctx.drawImage(on ? IM.ring_on : IM.ring_off, h.cx - s / 2, h.cy - s / 2, s, s);
      ctx.drawImage(on ? IM.vo_on : IM.vo_off, h.cx + 22, h.cy + 17, 38, 38);
      txt(h.n, h.cx, h.cy + 76, 21, on ? '#f4e9d3' : '#8f8778', 'center'); }
    // 右：三条音量
    for (const b of LAY.bars) { const v = st[b.k], y = b.y - b.h / 2, q = 10; txt(b.t, 697, b.y - 59, 30, '#f4e9d3', 'left', 700); txt(Math.round(v * 100) + '%', 1090, b.y - 59, 22, '#e6d9be', 'right');
      ctx.drawImage(IM.bar, b.x, y, b.w, b.h); const x1 = b.x + q + (b.w - 2 * q) * v; if (v > .004) { const f = IM.bar_full, w = x1 - b.x; ctx.drawImage(f, 0, 0, f.width * w / b.w, f.height, b.x, y, w, b.h); }
      const s = 50; ctx.drawImage(IM.knob, x1 - s / 2, b.y - s / 2, s, s); }
    ctx.restore();
  }
  function setBar(p) { const b = LAY.bars.find(b => b.k === drag); if (!b) return; let v = cl((p.x - b.x - 10) / (b.w - 20)); if (v < .03) v = 0; if (v > .97) v = 1; st[b.k] = v; apply(); }
  function tapPanel(p) {
    if (now() - T0 < 120 || !ok(...PAN)) { if (!ok(...PAN) && now() - T0 > 3000) close(); return; }
    if (inR(p, LAY.close, 10)) { hold.k = 'close'; hold.t = now(); click(); setTimeout(close, 90); return; }
    if (inR(p, { x: 200, y: LAY.all.y, w: LAY.all.x + LAY.all.w - 200, h: LAY.all.h }, 8)) { st.voice = st.voice ? 0 : 1; click(); apply(); return; }
    for (const h of LAY.heads) if (Math.hypot(p.x - h.cx, p.y - h.cy) < h.r + 14 || inR(p, { x: h.cx - 56, y: h.cy + h.r, w: 112, h: 42 })) { if (!st.voice) { st.voice = 1; for (const n of FIVE) st.off[n] = 1; delete st.off[h.n]; } else if (st.off[h.n]) delete st.off[h.n]; else st.off[h.n] = 1; click(); apply(); return; }
    for (const b of LAY.bars) if (inR(p, { x: b.x, y: b.y - 17, w: b.w, h: b.h }, 28)) { drag = b.k; setBar(p); return; }
    if (!inR(p, B, 0)) { click(); close(); }
  }
  // 画在最上面（提示条之后、黑幕之前）
  if (typeof drawToast === 'function') drawToast = (o => function () { const r = o.apply(this, arguments); try {
      if (titleOn() && ok('sys')) { const q = titleR; ctx.save(); ctx.globalAlpha = .95; ctx.drawImage(held('sys') && IM.sys_dn.ok ? IM.sys_dn : IM.sys, q.x, q.y, q.w, q.h); ctx.restore(); }
      if (OPEN) drawPanel9(); } catch (e) { console.warn('R1274', e); OPEN = 0; } return r; })(drawToast);
  // 面板开着：地图、对话都先停一停
  if (typeof updateMap === 'function') updateMap = (o => function () { if (OPEN) return; return o.apply(this, arguments); })(updateMap);
  if (typeof updateDialog === 'function') updateDialog = (o => function () { if (OPEN) return; return o.apply(this, arguments); })(updateDialog);

  // ---------- 三、点按：在窗口最外层先接，点中了就不再往下传（不会顺手翻页、走路）----------
  const cvs = () => (typeof cv !== 'undefined' ? cv : null);
  const eat = e => { try { e.stopImmediatePropagation(); e.preventDefault(); input.tapped = null; input.down = false; } catch (er) {} };
  let swallow = false;
  window.addEventListener('pointerdown', e => { const c = cvs(); if (!c || e.target !== c) return; let p; try { p = toLogical(e); } catch (er) { return; }
    if (OPEN) { swallow = true; eat(e); tapPanel(p); return; }
    const t = now();
    if (bell && t - bellT < 600 && bellWho() === bell.w && inR(p, bell.r, 7)) { swallow = true; eat(e); tapBell(bell.w); return; }
    if (mapR && t - mapT < 600 && mapOK() && inR(p, mapR, 5)) { swallow = true; eat(e); hold.k = 'sys'; hold.t = t; click(); setTimeout(open, 90); return; }
    if (titleOn() && inR(p, titleR, 8)) { swallow = true; eat(e); hold.k = 'sys'; hold.t = t; click(); setTimeout(open, 90); } }, true);
  window.addEventListener('pointermove', e => { if (!OPEN) return; if (drag) { try { setBar(toLogical(e)); } catch (er) {} } if (swallow) try { e.stopImmediatePropagation(); } catch (er) {} }, true);
  for (const n of ['pointerup', 'pointercancel']) window.addEventListener(n, () => { drag = ''; swallow = false; }, true);
  for (const n of ['click', 'touchstart', 'touchend', 'mousedown', 'mouseup']) window.addEventListener(n, e => { if ((OPEN || swallow) && e.target === cvs()) { try { e.stopImmediatePropagation(); } catch (er) {} } }, true);
  window.addEventListener('keydown', e => { if (!OPEN) return; e.stopImmediatePropagation(); if (e.key === 'Escape') close(); }, true);
  window.GXSYS = { st, open, close, get isOpen() { return !!OPEN; }, set(k, v) { st[k] = v; apply(); }, mute(w, on = true) { if (on) st.off[w] = 1; else delete st.off[w]; apply(); }, mutedWho, cat, LIVE, VOICED, LAY, nodes: N, bellR, get bell() { return bell; }, get mapR() { return mapR; }, titleR, titleOn };
})();
