// ================= R505 · 选项框换成 Codex R440「乌木描金」（只进测试版）=================
// 作者 11-30 05:38：接任务 / 做任务 / 选项那个「纸皮的、黄橘色的」框（R192 方案2「朱押笺」）不喜欢；
//   「用乌金框还有深色框可以，我甚至觉得乌金框要更好一点」→ 所有选项（一般剧情 + 支线 / 悬赏 / 委托接取）统一换成 R440 乌木描金：
//   选项标题牌 choice_title、选项条 choice_btn、按下 / 鼠标停留 choice_btn_on。存档列表仍走原来的两行玉牌；部件没载完退回 R192 深色框。
//   宣纸卷轴（showPanel 的「万妖塔 · 第一层已镇」这类提示）作者说保留，不动。
// 切法照 Codex 交付的 切法说明.md：源图 2 倍，游戏里显示一半；选项条 460×70，左右固定 67.5，文字内边距 75；标题牌 360×56，左右固定 65。
(function () {
  const IM = {}, RAW = {}; const KEYS = ['choice_title', 'choice_btn', 'choice_btn_on'];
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
  const BH = 70, GAP = 10, BL = 67.5, PAD = 75, TL = 65;
  function optW(o) { ctx.save(); ctx.font = '600 24px ' + BODY; const tw = ctx.measureText(String(o)).width; ctx.restore(); return Math.min(W - 80, Math.max(300, tw + PAD * 2 + 8)); }
  const prevRects = choiceRects;
  choiceRects = function () {
    const opts = choice && choice.options; if (!opts || !ready() || opts.some(isSave)) return prevRects.apply(this, arguments);
    const k = opts.length;
    if (k > 6) { const rows = Math.ceil(k / 2), cw = 520, cg = 18, y0 = H / 2 - (rows * (BH + GAP)) / 2 + 44; return opts.map((o, i) => ({ x: W / 2 + (i % 2 ? cg / 2 : -cg / 2 - cw), y: y0 + Math.floor(i / 2) * (BH + GAP), w: cw, h: BH })); }
    const y0 = Math.max(150, H / 2 - (k * (BH + GAP) - GAP) / 2 + 60);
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
    if (choice.title) {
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
      let px = 24; ctx.font = '600 ' + px + 'px ' + BODY; while (px > 15 && ctx.measureText(o).width > inner) { px--; ctx.font = '600 ' + px + 'px ' + BODY; }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      textOutline(o, cx, yy + r.h / 2 + 1 + (down ? 1 : 0), off ? '#B9AE9E' : (hov || down) ? '#FFF1D0' : '#F5E9D6', 'rgba(0,0,0,.55)', 3);
    });
    ctx.restore(); return true;
  };
  window.R505 = { IM, ready };
})();
