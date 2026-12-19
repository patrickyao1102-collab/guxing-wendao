// ================= R1219 · 「玉佩浮现」换成乌木描金（Codex R440 / R505 那套）=================
// 作者 12-19：书卷 / 云纹那类框只给「江湖传闻」用，其余提示、选项一律乌木描金。
// 原来：黑风寨收尾的「玉佩浮现」走 R208 灵雾横框（蓝色云纹 + 星盘），而且按 470 宽逐字折行，
//   「【任务完成】击败神秘高手　星辰点 +500」被拆成「……星辰」/「点 +500」，第二页开头只剩「点 +500」，看不出加的是什么。
// 现在：只接管标题为「玉佩浮现」的面板，用 r505ui 的 panel（提示大框）+ panel_title（标题签）+ divider（分隔线），
//   都是 Codex 手绘的透明原件（2 倍图，显示一半），九宫格 / 三段切拉伸，不用代码画框和光。
//   每行拆成「事项」（左）+「奖励」（右，星辰点 +N 整块不拆），一页放完，不再分页。内容和调用都没动（r210_hfcine.js 原样）。
(function () {
  'use strict';
  if (window.R1219_YP) return;
  const KEYS = ['panel', 'panel_title', 'divider'], IM = {}, RAW = {};
  for (const k of KEYS) { const im = RAW[k] = new Image(); im.onload = () => { IM[k] = im; }; im.src = 'r505ui/' + k + '.webp?v=1'; }
  const ready = () => KEYS.every(k => IM[k]);
  const WANT = p => !!p && !p.eqp && /^玉佩浮现$/.test(String(p.title || ''));
  const HEAD = '"GuxingDF",' + BRUSH, BODY = '"GuxingWKB",' + FONT;
  const C = { title: '#F8E8BC', body: '#F5ECD9', task: '#F3E6CD', tag: '#E9C77E', reward: '#FFE6B0', hint: '#CDBFA6' };
  // 九宫格：源图 2 倍，L/T/R/B 为源图像素
  function nine(im, x, y, w, h, L, T, R, B) {
    const SX = [0, L, im.width - R, im.width], SY = [0, T, im.height - B, im.height], l = L / 2, t = T / 2, r = R / 2, b = B / 2;
    const DX = [x, x + l, x + w - r, x + w], DY = [y, y + t, y + h - b, y + h];
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const sw = SX[i + 1] - SX[i], sh = SY[j + 1] - SY[j], dw = DX[i + 1] - DX[i], dh = DY[j + 1] - DY[j];
      if (sw > 0 && sh > 0 && dw > 0 && dh > 0) ctx.drawImage(im, SX[i], SY[j], sw, sh, DX[i], DY[j], dw, dh); }
  }
  function three(im, L, R, x, y, w, h) { const l = L / 2, r = R / 2;
    ctx.drawImage(im, 0, 0, L, im.height, x, y, l, h);
    ctx.drawImage(im, L, 0, im.width - L - R, im.height, x + l, y, Math.max(1, w - l - r), h);
    ctx.drawImage(im, im.width - R, 0, R, im.height, x + w - r, y, r, h); }
  const fit = (s, f, px, maxW, min) => { ctx.font = f.replace('#', px); while (px > min && ctx.measureText(s).width > maxW) { px--; ctx.font = f.replace('#', px); } return px; };
  // 一行 → { tag:【任务完成】, task, reward:星辰点 +N, hl }
  function split(l) { const hl = String(l).startsWith('!'); let s = hl ? String(l).slice(1) : String(l), tag = '', reward = '';
    const m = /^(【[^】]{1,6}】)\s*(.*)$/.exec(s); if (m) { tag = m[1]; s = m[2]; }
    const r = /^(.*?)[\s　]+([^\s　]{1,6}\s*[+＋-]\s*\d[\d,]*)\s*$/.exec(s); if (r) { s = r[1]; reward = r[2].replace(/\s*([+＋])\s*/, ' +'); }
    return { tag, task: s, reward, hl }; }
  function draw(p, k) {
    const raw = p._ypRaw || p.lines || [], rows = raw.map(split), n = rows.length, LH = 50;
    const hasDiv = rows.some(r => r.hl) && rows.some(r => !r.hl);
    const w = 900, h = 76 + n * LH + (hasDiv ? 18 : 0) + 70, x = (W - w) / 2, y = Math.max(40, (H - h) / 2 + 12);
    ctx.save(); ctx.fillStyle = `rgba(6,4,2,${.5 * k})`; ctx.fillRect(0, 0, W, H);
    ctx.translate(W / 2, H / 2); const z = .92 + .08 * k; ctx.scale(z, z); ctx.translate(-W / 2, -H / 2); ctx.globalAlpha = k;
    nine(IM.panel, x, y, w, h, 96, 82, 96, 82); nine(IM.panel, x, y, w, h, 96, 82, 96, 82);   // 叠两层：中心木底原本 228/255 半透，叠一层后底下的地图字不再透出来
    // 标题签：中心压在上边线上
    const title = String(p.title || ''); ctx.font = '30px ' + HEAD; const tw = Math.max(220, ctx.measureText(title).width + 110), th = 50;
    three(IM.panel_title, 48, 48, W / 2 - tw / 2, y - th / 2 + 4, tw, th);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; textOutline(title, W / 2, y + 5, C.title, 'rgba(0,0,0,.6)', 3);
    const L = x + 64, R = x + w - 64; let cy = y + 76;
    rows.forEach((r, i) => {
      if (hasDiv && i > 0 && rows[i - 1].hl && !r.hl) { ctx.drawImage(IM.divider, W / 2 - 160, cy - LH / 2 + 2, 320, 11); cy += 18; }
      ctx.textBaseline = 'middle'; let xx = L;
      if (r.tag) { ctx.textAlign = 'left'; ctx.font = '600 22px ' + BODY; textOutline(r.tag, xx, cy + 1, C.tag, 'rgba(0,0,0,.55)', 3); xx += ctx.measureText(r.tag).width + 6; }
      let rw = 0; if (r.reward) { ctx.font = '700 27px ' + BODY; rw = ctx.measureText(r.reward).width; }
      ctx.textAlign = 'left'; fit(r.task, (r.hl ? '600' : '500') + ' #px ' + BODY, 27, R - xx - rw - 24, 16);
      textOutline(r.task, xx, cy, r.hl ? C.task : C.body, 'rgba(0,0,0,.55)', 3);
      if (r.reward) { ctx.textAlign = 'right'; ctx.font = '700 27px ' + BODY; textOutline(r.reward, R, cy, C.reward, 'rgba(0,0,0,.6)', 3); }
      cy += LH; });
    if (p.t > .4) { ctx.globalAlpha = k * (.6 + .3 * Math.sin(performance.now() / 300)); ctx.textAlign = 'center'; ctx.font = '20px ' + BODY; ctx.fillStyle = C.hint; ctx.fillText('点按继续', W / 2, y + h - 40); }
    ctx.restore(); return true;
  }
  // 记下原始行（drawPanel 会先按宽度折行），并让 R208 的分页只算一页
  if (typeof showPanel === 'function') showPanel = (o => function (title, lines) {
    const pr = o.apply(this, arguments);
    try { if (sysPanel && WANT(sysPanel)) { sysPanel._ypRaw = (lines || []).slice(); sysPanel._g208 = []; } } catch (e) {}
    return pr; })(showPanel);
  const prevD = window.R169_DRAWPANEL, prevW = window.R169_PANEL_WRAPW;
  window.R169_DRAWPANEL = function (p, k) { if (WANT(p) && ready()) { try { return draw(p, k); } catch (e) { console.warn('R1219 玉佩浮现', e); } } return prevD ? prevD.apply(this, arguments) : false; };
  window.R169_PANEL_WRAPW = p => (WANT(p) && ready()) ? 99999 : (prevW ? prevW(p) : 0);
  window.R1219_YP = { IM, ready, split };
})();
