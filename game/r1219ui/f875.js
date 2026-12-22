// ================= R875 · F「镂云衔珠」透明拆件接入（12-19 F接入）=================
// 作者 12-19：练气六→九重之后弹的那张框难看、对话框还没换、习得技能框也要换；那张宣纸卷轴只许「江湖传闻」用。
// 这里只用 Codex R875 的透明原件（r1219ui/f875/*.webp，2 倍图），按拆件索引的九宫格 / 三段切线拉伸，框和发光都不用代码画。
//   ① 主对话框 / 旁白：01_主对话与旁白（框、名字牌、流云翻页动标、快进签）。字从框左边同一处起（各说话人一致），铺满整框。
//   ② 等级提升：06_等级提升；跨大境界、剧情升境界：07_境界突破（levelup_panel.js / lvpanel.js / r405 / r153 的 levelPanel 全走这里）。
//   ③ 领悟技能 / 技能升级：08_领悟技能（r153_skillwin.js 的 SKWIN.learn / upgrade 走这里）。
//   ④ 剧情提示（showPanel 原来落到宣纸卷轴的那些：兑换成功、突破、各种播报）：06 面板 + 标题牌 + 确定钮拼的「F 通告框」。
//      星旋 / 玉佩提示（R208 蓝框）、江湖传闻簿不动。
//   ⑤ 居室九曜剑典「练气六重 → 九重」：星辉演出完、叶孤星开口之前，弹一张 F 境界突破（原来只有飘字）。
// 退回旧版：网址加 ?f875off（全部），或 ?f875off=dlg,lv,sk,note,room（只退其中几样）。
(function () {
  'use strict';
  if (window.F875) return;
  const Q = (/[?&]f875off(?:=([^&#]*))?/.exec(location.search) || null);
  const OFFALL = !!Q && !Q[1], OFF = new Set(Q && Q[1] ? decodeURIComponent(Q[1]).split(',') : []);
  // 作者 12-19 09:28：对话框接回老版本（老版好看）。要看 F 对话框加 ?f875dlg
  if (!/[?&]f875dlg/.test(location.search)) OFF.add('dlg');
  const on = k => !OFFALL && !OFF.has(k);
  const NAMES = ['dlg_dialog', 'dlg_name', 'dlg_ff', 'dlg_ff_down', 'dlg_ff_mark', 'dlg_next_1', 'dlg_next_2', 'dlg_next_3', 'dlg_next_4',
    'lv_panel', 'lv_title', 'lv_ok', 'lv_ok_down', 'lv_line', 'lv_divider', 'lv_swords', 'lv_arrow',
    'bt_title', 'bt_swords', 'bt_glow', 'sk_title', 'sk_ack', 'sk_ack_down', 'sk_skill_base', 'sk_skill_ring', 'sk_swords'];
  const IM = {}; let t0load = 0;
  function load() { const now = performance.now(); if (t0load && now - t0load < 8000) return; t0load = now;
    for (const n of NAMES) { if (IM[n]) continue; const im = new Image(); im.onload = () => { IM[n] = im; }; im.src = 'r1219ui/f875/' + n + '.webp?v=1'; } }
  if (!OFFALL) { load(); let c = 0; const iv = setInterval(() => { if (NAMES.every(n => IM[n]) || ++c > 40) return clearInterval(iv); load(); }, 3000); }
  const has = (...ks) => ks.every(k => IM[k]);
  const DLG = ['dlg_dialog', 'dlg_name', 'dlg_ff', 'dlg_ff_down', 'dlg_ff_mark', 'dlg_next_1', 'dlg_next_2', 'dlg_next_3', 'dlg_next_4'];
  const LV = ['lv_panel', 'lv_title', 'lv_ok', 'lv_ok_down', 'lv_line', 'lv_divider', 'lv_swords', 'lv_arrow', 'bt_title', 'bt_swords', 'bt_glow'];
  const SK = ['lv_panel', 'sk_title', 'sk_ack', 'sk_ack_down', 'lv_line', 'lv_divider', 'sk_skill_base', 'sk_skill_ring', 'sk_swords', 'lv_arrow'];
  const NOTE = ['lv_panel', 'lv_title', 'bt_title', 'bt_glow', 'lv_ok', 'lv_divider'];
  // Q 版人像沿用升级窗原来那套（lvp/portrait_*.webp）
  const QV = {}; ['hero', 'linxue', 'luochen', 'shenle', 'yunting'].forEach(k => { const im = new Image(); im.onload = () => { QV[k] = im; }; im.src = 'lvp/portrait_' + k + '.webp'; });
  const QNAME = { hero: '叶孤星', linxue: '林雪', luochen: '洛尘', shenle: '神乐', yunting: '云霆' }, QKEY = { 叶孤星: 'hero', 林雪: 'linxue', 洛尘: 'luochen', 神乐: 'shenle', 云霆: 'yunting' };

  // ---------- 拉伸工具（切线是 1 倍逻辑像素；原图是 2 倍）----------
  function nine(k, x, y, w, h, l, t, r, b) { const im = IM[k], sw = im.width, sh = im.height, s = sw / (im._w1 || sw / 2);
    const SX = [0, l * s, sw - r * s, sw], SY = [0, t * s, sh - b * s, sh], DX = [x, x + l, x + w - r, x + w], DY = [y, y + t, y + h - b, y + h];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const a = SX[i + 1] - SX[i], bb = SY[j + 1] - SY[j], c = DX[i + 1] - DX[i], d = DY[j + 1] - DY[j]; if (a > 0 && bb > 0 && c > 0 && d > 0) ctx.drawImage(im, SX[i], SY[j], a, bb, DX[i], DY[j], c, d); } }
  function three(k, x, y, w, h, l, r) { const im = IM[k], sw = im.width, sh = im.height, nh = sh / 2, z = h / nh, L = l * z, R = r * z;   // 高度按比例缩，两头不拉伸
    ctx.drawImage(im, 0, 0, l * 2, sh, x, y, L, h); ctx.drawImage(im, l * 2, 0, sw - (l + r) * 2, sh, x + L, y, Math.max(0, w - L - R), h); ctx.drawImage(im, sw - r * 2, 0, r * 2, sh, x + w - R, y, R, h); }
  function pic(k, cx, cy, w, h) { ctx.drawImage(IM[k], cx - w / 2, cy - h / 2, w, h); }
  const NUM = '"Times New Roman","Noto Serif SC",serif', TF = '"R201MS",' + BRUSH;
  function txt(v, x, y, font, color, align = 'center') { ctx.font = font; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'middle'; ctx.fillText(String(v), x, y); }
  function fitFont(s, base, size, maxW, min = 16) { let z = size; ctx.font = base.replace('#', z); while (z > min && ctx.measureText(s).width > maxW) { z -= 1; ctx.font = base.replace('#', z); } return base.replace('#', z); }
  function wrapW(s, font, maxW) { ctx.font = font; const out = []; let line = ''; for (const ch of String(s)) { if (ctx.measureText(line + ch).width > maxW && line && !/[，。、；：！？）」』》%]/.test(ch)) { out.push(line); line = ch; } else line += ch; } if (line) out.push(line); return out; }
  const C = { ink: '#3a2817', num: '#2b2118', teal: '#1d6a5b', muted: '#8b6a45', gold: '#f4e3b4', title: '#f6e7bd' };

  // ======================== ① 主对话框 ========================
  const DX = 10, DW = 1261, TX = DX + 112, TW = 962;   // 字从框内同一处起；右边让开流云
  let lastBy = 452;
  function drawDlg(d, k) {
    const now = performance.now(), all = [...String(d.text || '')], full = all.join('');
    ctx.save(); ctx.font = `600 29px ${FONT}`;
    const n = (d._f875n && d._f875t === full) ? d._f875n : (d._f875t = full, d._f875n = wrapText(full, TW).length);
    const bh = n > 2 ? 310 : 268, by = H - bh - 2 + (1 - k) * 40; lastBy = by;
    ctx.globalAlpha = Math.min(1, k * 1.5);
    nine('dlg_dialog', DX, by, DW, bh, 314, 102.5, 314, 83);
    if (d.who) { ctx.font = `34px ${BRUSH}`; const tw = ctx.measureText(d.who).width, nw = Math.max(210, Math.round(tw + 150)), nx = DX + 168, ny = by + 26;
      three('dlg_name', nx, ny, nw, 64, 82, 98.5);
      ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 1; txt(d.who, nx + 82 + (nw - 180.5) / 2 + 2, ny + 33, `34px ${BRUSH}`, '#f5e7bf'); ctx.shadowColor = 'transparent'; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; }
    ctx.font = `600 29px ${FONT}`; ctx.fillStyle = d.who ? '#f4e9d3' : '#e6d9be'; ctx.textBaseline = 'top'; ctx.textAlign = 'left';
    const shown = all.slice(0, Math.floor(d.shown)).join('');
    wrapText(shown, TW).slice(0, 3).forEach((l, i) => ctx.fillText(l, TX, by + 98 + i * 40));
    if (d.shown >= all.length) { const f = 'dlg_next_' + (1 + Math.floor(now / 160) % 4); ctx.drawImage(IM[f], DX + 1034, by + bh - 104, 40, 40); }
    ctx.restore();
  }
  function drawFF() {
    const R = window.R379_FFR, ff = !!(window.R379 && R379.ff), now = performance.now(); const y = lastBy - 54;
    if (R) { R.x = 1060; R.y = y; R.w = 196; R.h = 54; }
    ctx.save(); ctx.globalAlpha = ff ? .86 + Math.sin(now / 170) * .14 : .96;
    three(ff ? 'dlg_ff_down' : 'dlg_ff', 1060, y, 196, 54, 81.5, 98);
    const cx = 1060 + 81.5 * 54 / 59 + (196 - 179.5 * 54 / 59) / 2;
    ctx.font = `600 21px ${FONT}`; const lab = ff ? '快进中' : '快进', tw = ctx.measureText(lab).width, mw = 26, gx = cx - (tw + 6 + mw) / 2;
    txt(lab, gx, y + 28, `600 21px ${FONT}`, ff ? '#ffe9a8' : '#efe0bd', 'left');
    ctx.globalAlpha *= ff ? .6 + .4 * Math.abs(Math.sin(now / 200)) : 1; ctx.drawImage(IM.dlg_ff_mark, gx + tw + 6, y + 15, mw, mw);
    ctx.restore();
  }

  // ======================== 弹窗公共：叠层、点按 ========================
  let P = null;
  const safeDraw = () => { if (!P) return; try { P.draw(); } catch (e) { console.warn('F875', e); const r = P.res; P = null; r(true); } };
  let menuDrawn = 0;
  S.overlay.push({ draw() { if (!(S.menu && performance.now() - menuDrawn < 200)) safeDraw(); } });
  if (typeof drawMenu === 'function') drawMenu = (o => function () { const r = o.apply(this, arguments); menuDrawn = performance.now(); safeDraw(); return r; })(drawMenu);
  consumeTap = (o => function () { if (P) { const t = o(); P.pressed = !!input.down; if (t && performance.now() - P.t0 > 500) { const r = P.res; P = null; r(true); } return null; } return o(); })(consumeTap);
  (function tick() { if (P) { P.pressed = !!input.down; if (input.tapped) consumeTap(); } requestAnimationFrame(tick); })();
  const open = (o, drawFn) => new Promise(res => { const go = () => { P = Object.assign({ t0: performance.now(), res, pressed: false, draw: () => drawFn(P) }, o); };
    if (P) { const prev = P.res; P.res = v => { prev(v); setTimeout(go, 60); }; } else go(); });
  // 外框：压暗 + 浮起；fit 让六行属性时整体缩进一屏
  function stage(p, bottom, body) { const t = (performance.now() - p.t0) / 1000, e = 1 - Math.pow(1 - Math.min(1, t / .28), 3);
    ctx.save(); ctx.globalAlpha = .55 * e; ctx.fillStyle = '#05070d'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = e;
    const fit = Math.min(1, (H - 6) / bottom), z = fit * (.95 + .05 * e); ctx.translate(640, 2); ctx.scale(z, z); ctx.translate(-640, -2 + (1 - e) * 20);
    body(t, e); ctx.restore(); }
  function swords(k, w, h, t) { const ang = Math.sin(performance.now() / 1400) * 2 * Math.PI / 180; ctx.save(); ctx.translate(640, 230); ctx.rotate(ang); ctx.translate(-640, -230); pic(k, 640, 171, w, h); ctx.restore(); }
  function chibi(who) { const im = QV[who] || QV.hero; if (!im) return; const s = .8, w = im.width / 2 * s || 124, h = im.height / 2 * s || 152, bob = Math.sin(performance.now() / 700) * 2;
    const ww = Math.min(w, 170), hh = ww * im.height / im.width; ctx.drawImage(im, 640 - ww / 2, 252 - hh + bob, ww, hh); }
  function titlePlate(k, s) { ctx.drawImage(IM[k], 434.5, 7.5, 411, 89); ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 4; txt(s, 640, 50, fitFont(s, `#px ${TF}`, 46, 300, 26), C.title); ctx.restore(); }
  function button(k, kd, label, cy, pressed) { const x = 504, y = cy - 37.5; three(pressed ? kd : k, x, y, 272, 75, 106, 127.5); txt(label, 640 + 4, cy + 1 + (pressed ? 1 : 0), `600 30px ${FONT}`, C.gold); }
  function arrow(cx, cy, s = 26) { ctx.drawImage(IM.lv_arrow, cx - s / 2, cy - s / 2, s, s); }

  // ======================== ② 等级提升 / 境界突破 ========================
  const BT = o => /突破|境界/.test(String(o.title || ''));
  function drawLevel(p) {
    const rows = p.rows, ex = Math.max(0, rows.length - 5) * 39, bt = p.bt, bottom = 200 + 493 + ex;
    stage(p, bottom, (t, e) => {
      if (bt) swords('bt_swords', 618, 216); else swords('lv_swords', 553, 194);
      nine('lv_panel', 290, 200, 700, 493 + ex, 153, 135, 153, 117.5);
      if (bt) { ctx.save(); ctx.globalAlpha *= .75 + .25 * Math.sin(performance.now() / 520); pic('bt_glow', 640, 212, 500, 98); ctx.restore(); }
      chibi(p.who);
      titlePlate(bt ? 'bt_title' : 'lv_title', bt ? '境界突破' : (p.title || '等级提升'));
      const L10 = !!window.GX_LV10, rl = v => { try { return realmOf(v); } catch (er) { return ''; } };
      if (bt) {
        txt(p.name, 640, 282, `600 32px ${FONT}`, C.ink);
        const r0 = p.realm0 || rl(p.lv0), r1 = p.realm1 || rl(p.lv1);
        txt(r0, 600, 322, fitFont(r0, `500 #px ${FONT}`, 30, 200), C.muted, 'right'); arrow(640, 322, 28); txt(r1, 680, 322, fitFont(r1, `600 #px ${FONT}`, 30, 200), C.teal, 'left');
        if (L10 && typeof p.lv0 === 'number' && typeof p.lv1 === 'number' && p.lv1 !== p.lv0) { ctx.font = fitFont(r0, `500 #px ${FONT}`, 30, 200); const w0 = ctx.measureText(r0).width; ctx.font = fitFont(r1, `600 #px ${FONT}`, 30, 200); const w1 = ctx.measureText(r1).width;
          txt(p.lv0 + ' 级', 600 - w0 / 2, 351, `19px ${NUM}`, C.muted); txt(p.lv1 + ' 级', 680 + w1 / 2, 351, `19px ${NUM}`, C.teal); }
      } else {
        const nm = L10 && typeof p.lv1 === 'number' ? p.name + ' · ' + rl(p.lv1) : p.name;
        txt(nm, 640, 285, `600 32px ${FONT}`, C.ink);
        txt(L10 ? p.lv0 + ' 级' : 'Lv.' + p.lv0, 608, 334, `600 34px ${NUM}`, C.muted, 'right'); arrow(640, 334, 28); txt(L10 ? p.lv1 + ' 级' : 'Lv.' + p.lv1, 672, 334, `600 34px ${NUM}`, C.teal, 'left');
      }
      ctx.drawImage(IM.lv_divider, 525.5, 363, 229, 18);
      rows.forEach(([lab, a, b], i) => { const y = 404 + 39 * i, d = b - a, q = Math.min(1, Math.max(0, (t - .25 - i * .08) / .25)); ctx.save(); ctx.globalAlpha *= q;
        const col = d > 0 ? C.teal : d < 0 ? '#9a2a22' : C.muted;
        txt(lab, 420, y, `500 26px ${FONT}`, C.ink, 'left'); txt(a, 580, y, `bold 26px ${NUM}`, C.num, 'right'); arrow(632, y, 22); txt(b, 732, y, `bold 26px ${NUM}`, col, 'right');
        txt(d > 0 ? '+' + d : d < 0 ? String(d) : '—', 852, y, `bold 26px ${NUM}`, col, 'right');
        if (i < rows.length - 1) ctx.drawImage(IM.lv_line, 410.5, y + 18, 459, 4); ctx.restore(); });
      button('lv_ok', 'lv_ok_down', '确　定', 628 + ex, p.pressed);
    });
  }
  function level(o = {}) {
    const who = o.who || 'hero', rows = (o.rows || []).slice(0, 6);
    return open({ kind: 'lv', who, name: o.name || QNAME[who] || '叶孤星', lv0: o.lv0, lv1: o.lv1, realm0: o.realm0, realm1: o.realm1, rows, title: o.title, bt: BT(o) }, drawLevel);
  }

  // ======================== ③ 领悟技能 / 技能升级 ========================
  const CNN = ['', '一', '二', '三', '四', '五', '六', '七', '八', '九', '十'];
  function skillIcon(k, cx, cy) {
    ctx.drawImage(IM.sk_skill_base, cx - 63.5, cy - 53, 127, 106);
    if (k && window.SKILL_ICON) { try { SKILL_ICON(k, cx, cy, 34, { glow: false }); } catch (e) {} }
    ctx.drawImage(IM.sk_skill_ring, cx - 46, cy - 46, 92, 92);
  }
  function drawSkill(p) {
    stage(p, 693, (t, e) => {
      swords('sk_swords', 553, 194);
      nine('lv_panel', 290, 200, 700, 493, 153, 135, 153, 117.5);
      chibi(p.who);
      titlePlate('sk_title', p.kind === 'up' ? '技能升级' : '领悟技能');
      txt(p.whoName, 640, 280, `600 28px ${FONT}`, C.ink);
      skillIcon(p.k, 640, 352);
      txt(p.name || '', 640, 434, fitFont(p.name || '', `600 #px ${FONT}`, 34, 520, 22), C.num);
      if (p.kind === 'up') {
        const a = '第' + (CNN[p.t0r] || p.t0r) + '重', b = '第' + (CNN[p.t1r] || p.t1r) + '重';
        txt(a, 612, 474, `500 24px ${FONT}`, C.muted, 'right'); arrow(640, 474, 24); txt(b, 668, 474, `600 24px ${FONT}`, C.teal, 'left');
        ctx.drawImage(IM.lv_divider, 525.5, 494, 229, 18);
        const R = (p.rows || []).slice(0, 2);
        if (R.length) R.forEach(([lab, o, nv], i) => { const y = 532 + 30 * i; txt(lab, 430, y, `22px ${FONT}`, C.ink, 'left'); txt(o, 660, y, `bold 22px ${NUM}`, C.num, 'right'); arrow(706, y, 20); txt(nv, 850, y, `bold 22px ${NUM}`, C.teal, 'right'); });
        else if (p.desc) wrapW(p.desc, `22px ${FONT}`, 470).slice(0, 2).forEach((l, i) => txt(l, 640, 532 + 30 * i, `22px ${FONT}`, C.ink));
      } else {
        if (p.meta) txt(p.meta, 640, 474, fitFont(p.meta, `500 #px ${FONT}`, 21, 500, 15), '#8a5a2a');
        ctx.drawImage(IM.lv_divider, 525.5, 494, 229, 18);
        let fz = 23, D = wrapW(p.desc || '', `23px ${FONT}`, 470);
        if (D.length === 2) { ctx.font = `23px ${FONT}`; const tw = ctx.measureText(p.desc || '').width; D = wrapW(p.desc || '', `23px ${FONT}`, Math.min(470, Math.ceil(tw / 2) + 30)); if (D.length > 2) D = wrapW(p.desc || '', `23px ${FONT}`, 470); }   // 两行时上下均分，不留一两个字的尾巴
        if (D.length > 2) { fz = 20; D = wrapW(p.desc || '', `20px ${FONT}`, 500).slice(0, 3); }
        D.forEach((l, i) => txt(l, 640, (D.length > 2 ? 526 : 534) + i * (fz + 8), `${fz}px ${FONT}`, C.ink));
      }
      button('sk_ack', 'sk_ack_down', p.kind === 'up' ? '确　定' : '知道了', 628, p.pressed);
    });
  }
  const whoOf = note => { const m = /^(云霆|林雪|神乐|洛尘)/.exec(String(note || '')); return m ? QKEY[m[1]] : 'hero'; };
  function learn(o) { try { playSnd('sfx_sword_ring'); } catch (e) {} S.flash = .4; S.flashColor = '#cfe6ff'; const who = whoOf(o.note); return open({ kind: 'learn', who, whoName: QNAME[who], k: o.k, name: o.name, desc: o.desc, meta: o.meta }, drawSkill); }
  function upgrade(o) { try { playSnd('jingle_levelup'); } catch (e) {} S.flash = .4; S.flashColor = '#fff3c0'; const who = whoOf(o.note); return open({ kind: 'up', who, whoName: QNAME[who], k: o.k, name: o.name, t0r: o.t0, t1r: o.t1, rows: o.rows, desc: o.desc }, drawSkill); }

  // ======================== ④ 剧情提示：卷轴 → F 通告框 ========================
  const R208WANT = p => /星旋|玉佩|传音|黑玉|吞噬之力|封印/.test(String(p.title || '')) && !/领悟/.test(String(p.title || ''));
  // 12-19 进阶等级：作者「书卷 / 云纹那类框只给江湖传闻用，其余提示一律乌木描金」→ F 通告框（白底云纹）换成 R440 / R505 乌木描金：
  //   r505ui 的 panel（九宫格，叠两层免得底下地图字透出来）+ panel_title（标题签）+ divider（分隔线）+ confirm_yes（确定钮），都是 Codex 手绘透明原件（2 倍图），
  //   不用代码画框和光；字用浅米白 / 淡金。乌木件没到齐时照旧画 F 白框。
  const EB = {}; ['panel', 'panel_title', 'divider', 'confirm_yes'].forEach(k => { const im = new Image(); im.onload = () => { EB[k] = im; }; im.src = 'r505ui/' + k + '.webp?v=1'; });
  const ebReady = () => !!(EB.panel && EB.panel_title && EB.divider && EB.confirm_yes);
  function ebNine(im, x, y, w, h, L, T, R, B) { const SX = [0, L, im.width - R, im.width], SY = [0, T, im.height - B, im.height], DX = [x, x + L / 2, x + w - R / 2, x + w], DY = [y, y + T / 2, y + h - B / 2, y + h];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const sw = SX[i + 1] - SX[i], sh = SY[j + 1] - SY[j], dw = DX[i + 1] - DX[i], dh = DY[j + 1] - DY[j]; if (sw > 0 && sh > 0 && dw > 0 && dh > 0) ctx.drawImage(im, SX[i], SY[j], sw, sh, DX[i], DY[j], dw, dh); } }
  function ebThree(im, L, R, x, y, w, h) { const l = L / 2, r = R / 2; ctx.drawImage(im, 0, 0, L, im.height, x, y, l, h); ctx.drawImage(im, L, 0, im.width - L - R, im.height, x + l, y, Math.max(1, w - l - r), h); ctx.drawImage(im, im.width - R, 0, R, im.height, x + w - r, y, r, h); }
  const EBC = { title: '#F8E8BC', body: '#F5ECD9', hl: '#FFE6B0', note: '#CDBFA6', btn: '#FFE9B0' };
  function drawEbony(p, k) {
    const HEAD = '"GuxingDF",' + BRUSH, BODY = '"GuxingWKB",' + FONT;
    const lines = p.lines || [], lh = 46, n = lines.length, w = 780, h = Math.max(300, 224 + n * lh), x = (W - w) / 2, y = Math.max(56, (H - h) / 2 + 14);
    const out = (s, cx, cy, font, col) => { ctx.font = font; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; if (typeof textOutline === 'function') textOutline(s, cx, cy, col, 'rgba(0,0,0,.6)', 3); else { ctx.fillStyle = col; ctx.fillText(s, cx, cy); } };
    ctx.save(); ctx.fillStyle = `rgba(6,4,2,${.5 * k})`; ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2); const z = (.92 + .08 * k) * Math.min(1, (H - 8) / (h + 60)); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); ctx.globalAlpha = k;
    ebNine(EB.panel, x, y, w, h, 96, 82, 96, 82); ebNine(EB.panel, x, y, w, h, 96, 82, 96, 82);
    const title = String(p.title || ''); ctx.font = '32px ' + HEAD; const tw = Math.max(240, ctx.measureText(title).width + 120), th = 54;
    ebThree(EB.panel_title, 48, 48, W / 2 - tw / 2, y - th / 2 + 2, tw, th);
    out(title, W / 2, y + 3, fitFont(title, '#px ' + HEAD, 32, tw - 80, 20), EBC.title);
    const y0 = y + 84 + Math.max(0, (h - 224 - n * lh) / 2);
    lines.forEach((l, i) => { const hl = l.startsWith('!'), s = hl ? l.slice(1) : l, nt = /^[（(].*[）)]$/.test(s), cy = y0 + i * lh;
      if (hl) out(s, W / 2, cy, fitFont(s, `700 #px ${BODY}`, 30, w - 130, 16), EBC.hl);
      else if (nt) out(s, W / 2, cy, fitFont(s, `500 #px ${BODY}`, 22, w - 130, 14), EBC.note);
      else out(s, W / 2, cy, fitFont(s, `500 #px ${BODY}`, 26, w - 130, 15), EBC.body); });
    if (p.t > .3) ctx.drawImage(EB.divider, W / 2 - 160, y + h - 120, 320, 11);
    { const bw = 188, bh = 76, by = y + h - 62; ctx.drawImage(EB.confirm_yes, W / 2 - bw / 2, by - bh / 2, bw, bh); out('确　定', W / 2 + 2, by + 1, `600 28px ${BODY}`, EBC.btn); }
    ctx.restore(); return true;
  }
  const noteFor = p => !!p && !p.eqp && on('note') && (ebReady() || has(...NOTE)) && !/江湖传闻|九州见闻/.test(String(p.title || '')) && !R208WANT(p);
  function drawNote(p, k) {
    if (ebReady()) return drawEbony(p, k);
    const lines = p.lines || [], lh = 42, n = lines.length, bt = /突破|境界/.test(String(p.title || ''));
    const h = Math.max(300, 215 + n * lh), x = 290, w = 700, y = Math.max(70, (H - h) / 2 + 26);
    ctx.save(); ctx.fillStyle = `rgba(5,7,13,${.5 * k})`; ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2); const z = (.9 + .1 * k) * Math.min(1, (H - 8) / (h + 80)); ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); ctx.globalAlpha = k;
    nine('lv_panel', x, y, w, h, 153, 135, 153, 117.5);
    if (bt) { ctx.save(); ctx.globalAlpha *= .75 + .25 * Math.sin(performance.now() / 520); pic('bt_glow', 640, y + 6, 500, 98); ctx.restore(); }
    const tk = bt ? 'bt_title' : 'lv_title', ty = y - 48; ctx.drawImage(IM[tk], 434.5, ty, 411, 89);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 4; txt(p.title || '', 640, ty + 43, fitFont(String(p.title || ''), `#px ${TF}`, 42, 300, 22), C.title); ctx.restore();
    const y0 = y + 92 + Math.max(0, (h - 200 - n * lh) / 2);
    lines.forEach((l, i) => { const hl = l.startsWith('!'), s = hl ? l.slice(1) : l, nt = /^[（(].*[）)]$/.test(s), cy = y0 + i * lh;
      if (hl) txt(s, 640, cy, fitFont(s, `700 #px ${FONT}`, 29, 630, 16), C.teal);
      else if (nt) txt(s, 640, cy, fitFont(s, `#px ${FONT}`, 22, 630, 14), C.muted);
      else txt(s, 640, cy, fitFont(s, `500 #px ${FONT}`, 26, 630, 15), C.ink); });
    if (p.t > .4) ctx.drawImage(IM.lv_divider, 525.5, y + h - 124, 229, 18);
    { const by = y + h - 64; three('lv_ok', 504, by - 37.5, 272, 75, 106, 127.5); txt('确　定', 644, by + 1, `600 30px ${FONT}`, C.gold); }
    ctx.restore(); return true;
  }
  (function hookPanel(n) {
    if (typeof window.R169_DRAWPANEL !== 'function') { if ((n || 0) < 40) setTimeout(() => hookPanel((n || 0) + 1), 250); return; }
    const prev = window.R169_DRAWPANEL, pw = window.R169_PANEL_WRAPW;
    window.R169_DRAWPANEL = function (p, k) { if (noteFor(p)) { try { return drawNote(p, k); } catch (e) { console.warn('F875 note', e); } } return prev.apply(this, arguments); };
    window.R169_PANEL_WRAPW = p => noteFor(p) ? 620 : (pw ? pw(p) : 0);
  })(0);

  // ======================== ⑤ 居室：练气六重 → 九重 ========================
  if (typeof say === 'function') say = (o => function (who, text) {
    try { const f = S.flags || (S.flags = {});
      if (on('room') && /从练气六重冲到了九重/.test(String(text || '')) && !f.f875_room && has(...LV)) { f.f875_room = 1; const h = S.hero, self = this, args = arguments;
        const rows = [['气血', h.maxhp - 90, h.maxhp], ['灵力', h.maxmp - 45, h.maxmp], ['攻击', h.atk - 9, h.atk], ['防御', h.def, h.def], ['身法', h.spd, h.spd]].map(r => [r[0], Math.round(r[1]), Math.round(r[2])]);
        let lv0 = 6, lv1 = 9; try { lv0 = lvOfRealm('练气六重') || 6; lv1 = lvOfRealm('练气九重') || 9; } catch (e) {}
        try { playSnd('jingle_levelup'); } catch (e) {} S.flash = .5; S.flashColor = '#fff3c0';
        return level({ who: 'hero', title: '境界突破', realm0: '练气六重', realm1: '练气九重', lv0, lv1, rows }).then(() => o.apply(self, args)); } } catch (e) { console.warn('F875 room', e); }
    return o.apply(this, arguments); })(say);

  // r160_popups.js 已经把 SKWIN.learn / upgrade 换成黑金窗；这里再包一层（最外层），F 件到齐就走 F，否则照旧
  if (window.SKWIN) { const L0 = SKWIN.learn, U0 = SKWIN.upgrade, KO = SKWIN.keyOf || (() => null);
    SKWIN.learn = function (o = {}) { if (on('sk') && has(...SK)) return learn(Object.assign({}, o, { k: o.k || KO(o.name) })); return L0.apply(this, arguments); };
    SKWIN.upgrade = function (o = {}) { if (on('sk') && has(...SK)) return upgrade(Object.assign({}, o, { k: o.k || KO(o.name) })); return U0.apply(this, arguments); }; }
  window.F875 = {
    dlgOn: () => on('dlg') && has(...DLG), drawDlg, drawFF,
    lvOn: () => on('lv') && has(...LV), level,
    skOn: () => on('sk') && has(...SK), learn, upgrade,
    open: () => !!P, ready: () => NAMES.every(n => IM[n]),
    test: async () => { await level({ lv0: 6, lv1: 7, rows: [['气血', 380, 410], ['灵力', 120, 128], ['攻击', 40, 43], ['防御', 22, 24], ['身法', 12, 12]] });
      await level({ title: '境界突破', lv0: 10, lv1: 11, rows: [['气血', 520, 600], ['灵力', 160, 190], ['攻击', 52, 60], ['防御', 28, 31], ['身法', 13, 14]] });
      await learn({ k: 'xingluo', name: '破军剑阵·星罗', desc: '星罗星力凝成金色巨剑，从天而降镇压全体敌人。', meta: '星罗星 / 消耗灵力 36' }); },
  };
})();
