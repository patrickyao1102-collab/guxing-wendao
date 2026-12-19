// ================= R505 · 选项框换成 Codex R440「乌木描金」（只进测试版）=================
// 作者 11-30 05:38：接任务 / 做任务 / 选项那个「纸皮的、黄橘色的」框（R192 方案2「朱押笺」）不喜欢；
//   「用乌金框还有深色框可以，我甚至觉得乌金框要更好一点」→ 所有选项（一般剧情 + 支线 / 悬赏 / 委托接取）统一换成 R440 乌木描金：
//   选项标题牌 choice_title、选项条 choice_btn、按下 / 鼠标停留 choice_btn_on。存档列表仍走原来的两行玉牌；部件没载完退回 R192 深色框。
//   宣纸卷轴（showPanel 的「万妖塔 · 第一层已镇」这类提示）作者说保留，不动。
// 切法照 Codex 交付的 切法说明.md：源图 2 倍，游戏里显示一半；选项条 460×70，左右固定 67.5，文字内边距 75；标题牌 360×56，左右固定 65。
(function () {
  const IM = {}, RAW = {}; const KEYS = ['choice_title', 'choice_btn', 'choice_btn_on'];
  // R914（作者 12-20 选 B「执剑问心」）：主问题框换成 Codex R914 B 的九切底框（左侧立剑，1280×416 两倍图，显示高 208）。只换主问题框，选项条照旧 R505 乌木描金。
  //   切线 X 208 / 1144、Y 184 / 276（源图像素）；文字左留 114、右留 62，中心右偏 26，单行东方大楷 46–50、双行 42 行高 54；字距框顶 96。没载到 / 上方放不下时退回原来的标题牌。
  const QB = new Image(); let QBok = false; QB.onload = () => { QBok = true; };   // 作者 12-20 07:34：选项上面的大问题框放大了看着头晕 → 改回老版标题牌，R914 B 不再加载
  // QB.src = 'r914/qbox_b.webp?v=1';
  const QH = 208, QX0 = 208, QX1 = 1144, QY0 = 184, QY1 = 276;
  function qnine(x, y, w, h) { const sw = QB.width, sh = QB.height, L = QX0 / 2, R = (sw - QX1) / 2, T = QY0 / 2, B = (sh - QY1) / 2, xs = [0, QX0, QX1, sw], ys = [0, QY0, QY1, sh], dx = [x, x + L, x + w - R, x + w], dy = [y, y + T, y + h - B, y + h];
    for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { const ww = dx[c + 1] - dx[c], hh = dy[r + 1] - dy[r]; if (ww > 0 && hh > 0) ctx.drawImage(QB, xs[c], ys[r], xs[c + 1] - xs[c], ys[r + 1] - ys[r], dx[c], dy[r], ww, hh); } }
  function qlines(t, maxW) { ctx.font = '48px ' + HEAD; if (ctx.measureText(t).width <= maxW) return { px: 48, ls: [t] };
    ctx.font = '42px ' + HEAD; const cs = [...t], P = /[，。？！、；：,.?!)）」』—…]/; let best = null;
    for (let i = 1; i < cs.length; i++) { if (P.test(cs[i])) continue;   // 第二行不以标点开头；断在标点后面的优先（宽度不超过最匀分法的 1.2 倍）
      const a = cs.slice(0, i).join(''), b = cs.slice(i).join(''), m = Math.max(ctx.measureText(a).width, ctx.measureText(b).width), sc = m * (P.test(cs[i - 1]) ? .83 : 1); if (!best || sc < best.sc) best = { m, sc, ls: [a, b] }; }
    let px = 42; while (px > 26 && best && best.m * px / 42 > maxW) px--; return { px, ls: best ? best.ls : [t] }; }
  for (const k of KEYS) { const im = RAW[k] = new Image(); im.onload = () => { IM[k] = im; }; im.src = 'r505ui/' + k + '.webp?v=1'; }
  // 作者 12-01：手机上选项框「颜色浅了好多」——乌金框的图还在开局排队里没下完，先顶上的是旧的浅色框。现在：这三张开局马上下（img_guard 里列为急件），万一还没到，一用到就插队。
  const ready = () => { const ok = KEYS.every(k => IM[k]); if (!ok && window.IMG_GUARD) for (const k of KEYS) if (!IM[k]) try { IMG_GUARD.bump(RAW[k]); } catch (e) {} return ok; };
  const HEAD = '"GuxingDF",' + BRUSH, BODY = '"GuxingWKB",' + FONT;
  const isSave = o => /^(自动存档|存档 \d)/.test(String(o));
  // 三段切（左头 / 中段拉伸 / 右头），L、R 为显示像素
  function three(im, L, R, x, y, w, h) { const s = im.width / (im.width / 2); const sl = L * 2, sr = R * 2;
    ctx.drawImage(im, 0, 0, sl, im.height, x, y, L, h);
    ctx.drawImage(im, sl, 0, im.width - sl - sr, im.height, x + L, y, Math.max(1, w - L - R), h);
    ctx.drawImage(im, im.width - sr, 0, sr, im.height, x + w - R, y, R, h); }
  const BH = 80, GAP = 10, BL = 67.5, PAD = 75, TL = 65;
  function optW(o) { ctx.save(); ctx.font = '600 28px ' + BODY; const tw = ctx.measureText(String(o)).width; ctx.restore(); return Math.min(W - 80, Math.max(300, tw + PAD * 2 + 8)); }
  const prevRects = choiceRects;
  choiceRects = function () {
    const opts = choice && choice.options; if (!opts || !ready() || opts.some(isSave)) return prevRects.apply(this, arguments);
    const k = opts.length;
    if (k > 6) { const rows = Math.ceil(k / 2), cw = 520, cg = 18, y0 = H / 2 - (rows * (BH + GAP)) / 2 + 44; return opts.map((o, i) => ({ x: W / 2 + (i % 2 ? cg / 2 : -cg / 2 - cw), y: y0 + Math.floor(i / 2) * (BH + GAP), w: cw, h: BH })); }
    const y0 = Math.max(choice.title && QBok && k <= 5 ? QH - 2 : 150, H / 2 - (k * (BH + GAP) - GAP) / 2 + 60);   // R914：有主问题框时上方留出框高
    return opts.map((o, i) => { const w = optW(o); return { x: W / 2 - w / 2, y: y0 + i * (BH + GAP), w, h: BH }; });
  };
  let downI = -1;
  window.addEventListener('pointerdown', () => { downI = -1; try { if (!choice) return; choiceRects().forEach((r, i) => { if (input.x > r.x && input.x < r.x + r.w && input.y > r.y && input.y < r.y + r.h) downI = i; }); } catch (e) {} }, true);
  window.addEventListener('pointerup', () => { setTimeout(() => { downI = -1; }, 120); }, true);
  const prevDraw = window.R169_DRAWCHOICE;
  window.R169_DRAWCHOICE = function () {
    if (!choice) return false; const opts = choice.options;
    if (!ready() || opts.some(isSave)) return prevDraw ? prevDraw.apply(this, arguments) : false;
    const rs = choiceRects(), t = choice.t, k = Math.min(1, t * 5);
    ctx.save(); ctx.fillStyle = `rgba(8,6,4,${.34 * k})`; ctx.fillRect(0, 0, W, H);
    if (choice.title && QBok && rs[0].y >= QH - 4 && opts.length <= 6) {
      ctx.globalAlpha = k; const L0 = qlines(String(choice.title), W - 80 - 176);
      ctx.font = L0.px + 'px ' + HEAD; const tw = Math.max(...L0.ls.map(l => ctx.measureText(l).width));
      const fw = Math.min(W - 80, Math.max(640, tw + 114 + 62 + 56)), fx = W / 2 - fw / 2, fy = rs[0].y - QH + 6 - (1 - k) * 10;
      qnine(fx, fy, fw, QH);
      const cx = fx + 114 + (fw - 114 - 62) / 2, cy = fy + 96;
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (L0.ls.length === 1) textOutline(L0.ls[0], cx, cy + 1, '#F9E3B0', 'rgba(0,0,0,.6)', 3);
      else L0.ls.forEach((l, i) => textOutline(l, cx, cy + 1 + (i - .5) * 54, '#F9E3B0', 'rgba(0,0,0,.6)', 3));
    } else if (choice.title) {
      ctx.globalAlpha = k; const ty = rs[0].y - 46;
      let px = 29; ctx.font = px + 'px ' + HEAD; while (px > 20 && ctx.measureText(choice.title).width > 820) { px--; ctx.font = px + 'px ' + HEAD; }
      const tw = Math.min(W - 100, Math.max(300, ctx.measureText(choice.title).width + 2 * 72 + 16));
      three(IM.choice_title, TL, TL, W / 2 - tw / 2, ty - 28, tw, 56);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; textOutline(choice.title, W / 2, ty + 1, '#F9E8C8', 'rgba(0,0,0,.55)', 3);
    }
    const hx = input.x, hy = input.y;
    rs.forEach((r, i) => {
      const u = Math.max(0, Math.min(1, (t - .04 - i * .05) * 6)), e = 1 - (1 - u) ** 3; if (u <= 0) return;
      const o = String(opts[i]), off = /^[（(].*不可|^🔒/.test(o);
      const hov = hx > r.x && hx < r.x + r.w && hy > r.y && hy < r.y + r.h, down = downI === i && input.down;
      ctx.globalAlpha = e * (off ? .6 : 1); const x = r.x, yy = r.y + (1 - e) * 14;
      three((hov || down) && !off ? IM.choice_btn_on : IM.choice_btn, BL, BL, x, yy, r.w, r.h);
      const inner = r.w - PAD * 2, cx = x + r.w / 2;
      let px = 28; ctx.font = '600 ' + px + 'px ' + BODY; while (px > 15 && ctx.measureText(o).width > inner) { px--; ctx.font = '600 ' + px + 'px ' + BODY; }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      textOutline(o, cx, yy + r.h / 2 + 1 + (down ? 1 : 0), off ? '#B9AE9E' : (hov || down) ? '#FFF1D0' : '#F5E9D6', 'rgba(0,0,0,.55)', 3);
    });
    ctx.restore(); return true;
  };
  window.R505 = { IM, ready };
})();
