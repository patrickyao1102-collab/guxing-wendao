// 12-19 传送询问 · 底部长条 + 左侧圆形「目标地图」小图（换掉 F 套居中确认框）
// 作者 12-19 截图（后山崖顶踩阵）：「上面的图片应该是下一个地图的图片，上面的圈圈太小了，同时以前不是这样子点确定的，
//   以前是底下是长条的然后圆框在长条的左侧」。
// 做法：踩门 / 出口 / 传送阵时的「是否进入「××」？」（r1218a/portal_ask.js → F_CONFIRM.ask，以及别处 choose('是否进入「××」？') 两项的）
//   改画成屏幕底部一条长条：底板用游戏对话框那套「乌木描金」（r381/a_dlg_box，作者 12-19 说老版对话框好看、已接回），
//   长条左侧一个大圆（直径 176）——手绘铜圆框（r193j/closeup_frame，钓鱼特写那枚，不用代码画圈），圆里是「要去的那张图」：
//     ① 先用这张图自己的专属载入插画（R478 / R624 / R626，只认图名对得上的那张；屋子共用镇子插画的不算）；
//     ② 没有专属插画：取这张地图底图（能走的那片的中心）裁一块，再把已经载好的摆件按位置拼上去（屋子的底图只有地板，家具是摆件；去过一次摆件就都在了）；
//     ③ 两样都拿不到（素材还没到）：先显示地图徽章，图一到就换上。
//   长条上方挂一枚对话框同款名签「前往」，中间写「是否进入「××」？」（下一行小字写所属区域），右侧竖排两个乌木按钮「进入 / 暂不进入」（R505 confirm_yes/no）。
// 询问逻辑（踩阵先问、自动寻路不问、取消后站着不再弹……）全在 portal_ask.js，这里只换画法和点击区域。
// 开关：网址加 ?portalF（或 window.PORTAL_BAR_OFF = true）退回 F 套居中确认框。（12-19 下午起默认是「以前那版」，见文件末尾；?portalBar 看底部长条）素材没到齐时也自动退回 F 框。
(() => {
  'use strict';
  if (typeof choose !== 'function' || typeof drawChoice !== 'function' || typeof choiceRects !== 'function') return;
  if (/[?&]portalF\b/.test(location.search)) { window.PORTAL_BAR = { ver: 2, old: OLD, off: true }; return; }
  const V = '?v=1', IM = {}, RAW = [];
  const SRC = { box: 'r381/a_dlg_box.webp', tag: 'r381/a_dlg_name.webp', ring: 'r193j/closeup_frame.webp', yes: 'r505ui/confirm_yes.webp', no: 'r505ui/confirm_no.webp' };
  for (const k in SRC) { const im = new Image(); im.onload = () => { IM[k] = im; }; im.src = SRC[k]; RAW.push(im); }
  const bump = () => { if (window.IMG_GUARD && IMG_GUARD.bump) for (const im of RAW) if (!im.complete || !im.naturalWidth) try { IMG_GUARD.bump(im); } catch (e) {} };
  setTimeout(bump, 0); setTimeout(bump, 2000);
  const ready = () => { const r = !window.PORTAL_BAR_OFF && IM.box && IM.ring && IM.yes && IM.no; if (!r) bump(); return !!r; };
  const BADGE = new Image(); BADGE.src = 'r135c/mapicons.webp';
  const MK = ['temple', 'mountain', 'bamboo', 'market', 'town', 'forest', 'cave', 'realm', 'waterside', 'estate', 'inn', 'library'];

  // ---------- 目标地图的小图 ----------
  const TH = {};
  function groundSrc(g) {   // 底图的 IMG 键 → 文件（只认得这两种；其余等游戏自己载到 IMG 里）
    let m = /^cx2g_(.+)$/.exec(g); if (m) return 'cx2/g_' + m[1] + '.webp';
    m = /^r544g_(.+)$/.exec(g); if (m) return 'r544/' + m[1] + '/g.webp?v=6';
    return null; }
  function thumb(name) {
    if (!name || typeof TMAPS === 'undefined' || !TMAPS[name]) return null;
    let o = TH[name]; if (o) return o; o = TH[name] = { name, ill: null, g: null, gim: null };
    try { const k = window.R478_ART && R478_ART.artKey(name); if (k && String(k).split('/').pop() === name) o.ill = R478_ART.art(k); } catch (e) {}
    try { const B = TMAPS[name].baked; if (B && B.ground) { o.g = B.ground; o.gw = B.w; o.gh = B.h;
        try { const bl = String(B.blocked || ''), C = B.cols, Rw = B.rows; let n = 0, sx = 0, sy = 0;   // 能走的地方的中心（屋子正中常是墙或屋顶，取人能站的那片）
          if (C && Rw && bl.length >= C * Rw) { for (let i = 0; i < C * Rw; i++) if (bl[i] === '0') { n++; sx += i % C; sy += (i / C) | 0; } if (n) { o.fx = (sx / n + .5) / C; o.fy = (sy / n + .5) / Rw; } } } catch (e) {}
        if (!o.ill && !(IMG[o.g] && IMG[o.g].width)) { const s = groundSrc(o.g); if (s) { const im = new Image(); im.decoding = 'async'; im.onload = () => { o.gim = im; }; im.src = s; } } } } catch (e) {}
    return o; }
  // 拿得到的那张：{ im, sx, sy, sw, sh }（正方形裁切）
  function pic(name) {
    const o = thumb(name); if (!o) return null;
    if (o.ill && o.ill.ok && o.ill.im.naturalWidth) { const im = o.ill.im, w = im.naturalWidth, h = im.naturalHeight, s = Math.min(w, h) * .9;
      return { im, sx: Math.max(0, Math.min(w - s, w * .56 - s / 2)), sy: (h - s) / 2, sw: s, sh: s }; }   // 插画左边留给题名，取画面中间略偏右
    const g = (o.g && IMG[o.g] && IMG[o.g].width) ? IMG[o.g] : o.gim;
    if (g && g.naturalWidth !== 0) { const w = g.width, h = g.height, s = Math.min(w, h) * (Math.max(w, h) > 2400 ? .55 : .85), fx = o.fx == null ? .5 : o.fx, fy = o.fy == null ? .5 : o.fy;
      const sx = Math.max(0, Math.min(w - s, w * fx - s / 2)), sy = Math.max(0, Math.min(h - s, h * fy - s / 2));
      // 没去过：底图 + 已经载好的摆件拼一张（屋子的底图只有地板，家具是摆件）
      const now = performance.now(); if (!o.cv || (o.cvT && now - o.cvT > 600 && o.cvN < o.cvAll)) { try { compose(o, g, sx, sy, s); o.cvT = now; } catch (e) { o.cv = null; } }
      if (o.cv) return { im: o.cv, sx: 0, sy: 0, sw: o.cv.width, sh: o.cv.height };
      return { im: g, sx, sy, sw: s, sh: s }; }
    return null; }
  function compose(o, g, sx, sy, s) {
    const N = 220, c = o.cv || (o.cv = document.createElement('canvas')); c.width = c.height = N; const x = c.getContext('2d'), k = N / s, sc = (o.gw && g.width) ? g.width / o.gw : 1;   // 底图像素 / 地图坐标
    x.drawImage(g, sx, sy, s, s, 0, 0, N, N);
    const L = ((TMAPS[o.name].baked || {}).objs || []).filter(b => b && b.img && b.w && b.h).sort((a, b) => (b.flat ? 1 : 0) - (a.flat ? 1 : 0) || (a.flat ? 0 : (a.sy || 0) - (b.sy || 0)));
    let n = 0; for (const b of L) { const im = IMG[b.img]; if (!im || !im.width) continue; n++;
      const X = (b.x * sc - sx) * k, Y = (b.y * sc - sy) * k, Wd = b.w * sc * k, Ht = b.h * sc * k; if (X > N || Y > N || X + Wd < 0 || Y + Ht < 0) continue;
      if (b.flip) { x.save(); x.translate(X + Wd, Y); x.scale(-1, 1); x.drawImage(im, 0, 0, Wd, Ht); x.restore(); } else x.drawImage(im, X, Y, Wd, Ht); }
    o.cvN = n; o.cvAll = L.length; }
  // 站在一张图里时，把它出口 / 门通往的图的小图先备好（专属插画 R478 自己也在预载）
  if (typeof tileSetMap === 'function') { const ts = tileSetMap; tileSetMap = function (name) { const r = ts.apply(this, arguments);
      setTimeout(() => { try { const M = TMAPS[name]; for (const e of (M.exits || []).concat(M.doors || [])) if (e && e.to) thumb(e.to); } catch (e) {} }, 1500); return r; };
    for (const k of Object.keys(ts)) { try { tileSetMap[k] = ts[k]; } catch (e) {} } }

  // ---------- 布局（1280×720，和对话框同位置） ----------
  const BX = 36, BW = W - 72, BH = 176, BY = H - BH - 18, D = 176, CX = BX + 34 + D / 2, CY = BY + BH / 2 - 16, TX = CX + D / 2 + 34;
  const OW = 172, OH = 70, OX = BX + BW - 42 - OW, OY = [BY + (BH - OH * 2 - 10) / 2, BY + (BH - OH * 2 - 10) / 2 + OH + 10];
  const rects = () => OY.map(y => ({ x: OX - 6, y: y - 4, w: OW + 12, h: OH + 8 }));
  const RX = /^是否(?:进入|传送到)「(.+)」？$/;
  const mine = () => { if (!choice || !ready()) return false;
    if (choice._pb === undefined) { choice._pb = null;   // 别处直接 choose('是否进入「××」？', [两项]) 的也换
      const m = RX.exec(String(choice.title || '')); if (m && choice.options && choice.options.length === 2) { const name = (window.F_CONFIRM && F_CONFIRM.lastMap) || ''; choice._pb = { text: '是否进入「' + m[1] + '」？', map: name, sub: window.F_CONFIRM && F_CONFIRM.areaOf ? F_CONFIRM.areaOf(name) : '' }; choice._f = null; } }
    return !!choice._pb; };
  function nineH(im, x, y, w, h, cap) { const sw = im.width, sh = im.height, sc = cap * 2; ctx.drawImage(im, 0, 0, sc, sh, x, y, cap, h); ctx.drawImage(im, sc, 0, sw - sc * 2, sh, x + cap, y, w - cap * 2, h); ctx.drawImage(im, sw - sc, 0, sc, sh, x + w - cap, y, cap, h); }
  const fit = (txt, font, size, maxW, min = 20) => { let s = size; for (;;) { ctx.font = font.replace('#', s); if (s <= min || ctx.measureText(txt).width <= maxW) return s; s -= 1; } };
  const BR = () => typeof BRUSH !== 'undefined' ? BRUSH : FONT;
  function draw() {
    const f = choice._pb, k = Math.min(1, choice.t * 5), e = 1 - Math.pow(1 - k, 3), dy = (1 - e) * 40, now = performance.now();
    ctx.save();
    ctx.fillStyle = `rgba(4,6,12,${.28 * k})`; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = Math.min(1, k * 1.5); ctx.translate(0, dy);
    ctx.drawImage(IM.box, BX, BY, BW, BH);
    // 名签「前往」（对话框同款）
    if (IM.tag) { ctx.font = `34px ${BR()}`; const tw = ctx.measureText('前往').width, nw = Math.max(140, Math.round(tw + 64)), nx = TX - 20; nineH(IM.tag, nx, BY - 25, nw, 48, 26);
      ctx.textBaseline = 'middle'; ctx.textAlign = 'center'; ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 1; ctx.fillStyle = '#F5E7BF'; ctx.fillText('前往', nx + nw / 2, BY + 1); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; }
    // 圆形目标地图图：底下一圈淡金柔光，圆里裁图，外面盖手绘铜圆框
    const R = D / 2, ri = R * 71 / 80;
    const g = ctx.createRadialGradient(CX, CY, R * .6, CX, CY, R * 1.35); g.addColorStop(0, 'rgba(255,226,150,.30)'); g.addColorStop(1, 'rgba(255,226,150,0)');
    ctx.fillStyle = g; ctx.fillRect(CX - R * 1.4, CY - R * 1.4, R * 2.8, R * 2.8);
    ctx.save(); ctx.beginPath(); ctx.arc(CX, CY, ri + 1, 0, Math.PI * 2); ctx.clip();
    ctx.fillStyle = '#141a22'; ctx.fillRect(CX - R, CY - R, D, D);
    const p = pic(f.map);
    if (p) { ctx.drawImage(p.im, p.sx, p.sy, p.sw, p.sh, CX - ri, CY - ri, ri * 2, ri * 2); }
    else if (BADGE.complete && BADGE.naturalWidth) { let i = 5; try { i = Math.max(0, MK.indexOf(window.R135C_MAPKIND ? R135C_MAPKIND(f.map) : 'forest')); } catch (e2) {} ctx.drawImage(BADGE, (i % 4) * 128, Math.floor(i / 4) * 128, 128, 128, CX - ri, CY - ri, ri * 2, ri * 2); }
    const sh = ctx.createRadialGradient(CX, CY, ri * .62, CX, CY, ri); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.38)'); ctx.fillStyle = sh; ctx.fillRect(CX - R, CY - R, D, D);   // 圆边压一点暗角，像嵌在框里
    ctx.restore();
    ctx.drawImage(IM.ring, CX - R, CY - R, D, D);
    // 文案
    const sub = f.sub && f.text.indexOf(f.sub) < 0 ? f.sub : '', maxW = OX - 30 - TX;
    ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 1;
    fit(f.text, `600 #px ${FONT}`, 31, maxW); ctx.fillStyle = '#F4E9D3'; ctx.fillText(f.text, TX, BY + (sub ? BH / 2 - 14 : BH / 2), maxW);
    if (sub) { ctx.font = `600 22px ${FONT}`; ctx.fillStyle = '#CDB78E'; ctx.fillText(sub, TX, BY + BH / 2 + 30, maxW); }
    ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
    // 右侧两个乌木按钮
    const hx = input.x, hy = input.y - dy;
    rects().forEach((r, i) => {
      const hov = hx > r.x && hx < r.x + r.w && hy > r.y && hy < r.y + r.h, im = i === 0 ? IM.yes : IM.no, s = hov ? 1.05 : 1, cx = OX + OW / 2, cy = OY[i] + OH / 2;
      ctx.save(); ctx.translate(cx, cy + (hov && input.down ? 2 : 0)); ctx.scale(s, s); ctx.drawImage(im, -OW / 2, -OH / 2, OW, OH);
      fit(String(choice.options[i]), `600 #px ${FONT}`, 27, OW - 44, 16); ctx.textAlign = 'center'; ctx.fillStyle = i === 0 ? '#FFE9B0' : '#EFE2C6';
      ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 3; ctx.fillText(String(choice.options[i]), 0, 1);
      ctx.restore(); });
    ctx.restore(); }

  // ---------- 12-19 下午：作者看了底部长条说「好丑，以前不是这样」→ 默认回到以前那版（11-07 r134 第 7 条起一直是这个样子）：
  //   上方一枚圆形地图图 + 下面标题牌「是否进入「××」？」+ 两条乌木描金选项条「进入 / 暂不进入」（R505，和游戏里其他选项一致）。
  //   只保留今天的改进：圆更大（直径 168，原来 128），圆里是要去的那张图（插画 / 底图加家具），外面套手绘铜圆框。
  //   网址加 ?portalBar 可看底部长条版；?portalF 退回 F 居中框。
  const OLD = !/[?&]portalBar\b/.test(location.search);
  const flagOff = (fn, self, args) => { const v = window.F_CHOICE_OFF, f = choice && choice._f; window.F_CHOICE_OFF = true; if (choice) choice._f = null; try { return fn.apply(self, args); } finally { window.F_CHOICE_OFF = v; if (choice && f !== undefined) choice._f = f; } };
  function drawOld(self, args) {
    const f = choice._pb, k = Math.min(1, choice.t * 5), e = 1 - Math.pow(1 - k, 3);
    flagOff(prevD, self, args);   // 标题牌 + 两条乌木选项（R505 原样）
    const rs = flagOff(prevR, self, []), D2 = 168, R = D2 / 2, ri = R * 71 / 80, cx = W / 2, cy = Math.max(R + 14, rs[0].y - 46 - 28 - 16 - R) + (1 - e) * 10;
    ctx.save(); ctx.globalAlpha = k;
    const g = ctx.createRadialGradient(cx, cy, R * .6, cx, cy, R * 1.6); g.addColorStop(0, 'rgba(255,226,150,.34)'); g.addColorStop(1, 'rgba(255,226,150,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - R * 1.7, cy - R * 1.7, R * 3.4, R * 3.4);
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, ri + 1, 0, Math.PI * 2); ctx.clip(); ctx.fillStyle = '#141a22'; ctx.fillRect(cx - R, cy - R, D2, D2);
    const p = pic(f.map);
    if (p) ctx.drawImage(p.im, p.sx, p.sy, p.sw, p.sh, cx - ri, cy - ri, ri * 2, ri * 2);
    else if (BADGE.complete && BADGE.naturalWidth) { let i = 5; try { i = Math.max(0, MK.indexOf(window.R135C_MAPKIND ? R135C_MAPKIND(f.map) : 'forest')); } catch (e2) {} ctx.drawImage(BADGE, (i % 4) * 128, Math.floor(i / 4) * 128, 128, 128, cx - ri, cy - ri, ri * 2, ri * 2); }
    const sh = ctx.createRadialGradient(cx, cy, ri * .62, cx, cy, ri); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.32)'); ctx.fillStyle = sh; ctx.fillRect(cx - R, cy - R, D2, D2);
    ctx.restore(); ctx.drawImage(IM.ring, cx - R, cy - R, D2, D2); ctx.restore(); }
  const prevR = choiceRects;
  choiceRects = function () { return mine() ? (OLD ? flagOff(prevR, this, arguments) : rects()) : prevR.apply(this, arguments); };
  const prevD = drawChoice;
  drawChoice = function () { if (mine()) { try { if (typeof world !== 'undefined' && world.banner) world.banner = null;   /* 12-19：询问框出来时地图名牌收起（圆会压到它） */
      return OLD ? drawOld(this, arguments) : draw(); } catch (e) { console.warn('PORTAL_BAR', e); choice._pb = null; } } return prevD.apply(this, arguments); };
  // F_CONFIRM.ask（portal_ask 走这里）：换成长条
  const hook = () => { if (!window.F_CONFIRM || F_CONFIRM._pb) return !!(window.F_CONFIRM); const ask = F_CONFIRM.ask;
    F_CONFIRM.ask = function (o) { if (!ready()) return ask.apply(this, arguments); const p = choose(o.text, o.options || ['确定', '取消']);
      if (choice) { choice._f = null; choice._pb = { text: o.text, map: o.map || '', sub: o.sub || '' }; thumb(o.map); } return p; };
    F_CONFIRM._pb = 1; return true; };
  if (!hook()) setTimeout(hook, 0);
  window.PORTAL_BAR = { ver: 2, old: OLD, ready, thumb, pic: n => { const p = pic(n); return p ? (p.im.currentSrc || p.im.src || 'canvas') : null; } };
})();
