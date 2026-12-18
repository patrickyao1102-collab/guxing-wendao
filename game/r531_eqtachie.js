// ================= R531 · 装备栏站姿 + 手里拿的就是身上那把剑 + 武器 / 宝石 / 药材新图标（只进测试版）=================
// 作者 11-30：「装备全身图应该换一个姿势，不然和那五个框框不搭」「带上武器之后……那个剑也替换成同图标的剑」「加五之后可以发光」
//         「四个字的成语武器，得要有好看，做工精细一点」；12-01 定了 B「反手负剑」。
// Codex R528 定稿：叶孤星、云霆站姿（身子一层 + 手指一层）；40 把剑各一张竖直原画（握柄中心 128,820）；20 张宝石 / 药材 / 丹方图标。
// 画法（照 anchors.json）：剑身那一截（原图 y<782）画在身子后面 → 身子 → 剑柄那一截画在身子前面 → 手指压在剑柄上。
//   强化到 +5（最高），剑带一圈灵光（颜色跟五行）。同一张剑图转 45° 做背包图标（r531i/）。
// 星痕剑两档的竖图 Codex 还在画；没有竖图的剑先拿寒铁剑顶着。
(function () {
  if (typeof TMAPS === 'undefined') return;
  const ON = true;
  const HAVE = new Set(["w_baihong", "w_biluo", "w_bingwen", "w_budong", "w_chitong", "w_chixiao", "w_chiyan", "w_duanjin", "w_fengchun", "w_hanguang", "w_hantie", "w_hanxing", "w_houbei", "w_jinggang", "w_kurong", "w_liuguang", "w_longquan", "w_qianjun", "w_qianzhang", "w_qingfeng", "w_qingteng", "w_qingxiao", "w_qiushui", "w_shangshan", "w_songwen", "w_tiehua", "w_wood", "w_xuanshuang", "w_xuanyan", "w_yantie", "w_yanwen", "w_yingyue", "w_youlong", "w_yujin", "w_yunlei", "w_zhaoxue", "w_zheliu", "w_zhenyue", "w_zhuzhao", "w_zidian"]);
  const V = 3, IM = {}, pic = k => { let o = IM[k]; if (!o) { o = IM[k] = new Image(); o.src = 'r531/' + k + '.webp?v=' + V; } return o.complete && o.naturalWidth ? o : null; };
  // 背包图标：各处读 rXXXi/<武器id>.webp 的地方，有新图的改读 r531i
  try { const d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src'), RX = /(^|\/)(?:r490i|r406i|r389i|r290i|r370i|r400i|r366i)\/(w_[a-z0-9_]+)\.webp(\?.*)?$/;
    if (d && d.set) Object.defineProperty(HTMLImageElement.prototype, 'src', { configurable: true, enumerable: d.enumerable, get: d.get,
      set(v) { try { if (typeof v === 'string') { const m = v.match(RX); if (m && HAVE.has(m[2])) v = 'r531i/' + m[2] + '.webp?v=' + V; } } catch (e) {} return d.set.call(this, v); } }); } catch (e) {}
  const CH = {
    hero:    { body: 'yegx_body', hand: 'yegx_hand', canvas: [963, 1436], grip: [279, 703], rot: 345, ws: .769118, dx: 0 },
    yunting: { body: 'yunting_body', hand: 'yunting_hand', canvas: [955, 1436], grip: [244, 755], rot: 6, ws: .774954, dx: 0 } };
  const WG = [128, 820], CUT = 782;
  const GLOW = { jin: '#fff1b8', mu: '#9dff9a', shui: '#8fd8ff', huo: '#ff9a5a', tu: '#ffd27a' };
  window.R531_DRAW = function (cx, foot, wid, who) { if (!ON) return false;
    const C = CH[who || 'hero']; if (!C) return false;
    const body = pic(C.body), hand = pic(C.hand); if (!body || !hand) return false;
    const key = wid && HAVE.has(wid) ? wid : 'w_hantie', sw = pic(key);
    const s = 418 / C.canvas[1], x0 = cx - C.canvas[0] * s / 2 + C.dx, y0 = foot - C.canvas[1] * s;
    let lv = 0; try { lv = window.REFINE_FX && wid ? REFINE_FX.lvOf(wid) : 0; } catch (e) {}
    const it = (wid && ITEM_DB[wid]) || {}, gc = GLOW[it.wx] || '#bfe6ff', t = performance.now() / 1000;
    const blade = (sy, sh) => { if (!sw) return; ctx.save(); ctx.translate(x0 + C.grip[0] * s, y0 + C.grip[1] * s); ctx.rotate(C.rot * Math.PI / 180); ctx.scale(s * C.ws, s * C.ws); ctx.translate(-WG[0], -WG[1]);
      if (lv >= 5) { ctx.shadowColor = gc; ctx.shadowBlur = 26 * (.8 + .2 * Math.sin(t * 2.4)); }
      ctx.drawImage(sw, 0, sy, 256, sh, 0, sy, 256, sh);
      if (lv >= 5) { ctx.shadowBlur = 0; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .3; ctx.drawImage(sw, 0, sy, 256, sh, 0, sy, 256, sh); }
      ctx.restore(); };
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    blade(0, CUT);                                                   // 剑身在身后
    ctx.drawImage(body, x0, y0, C.canvas[0] * s, C.canvas[1] * s);
    blade(CUT, 1024 - CUT);                                          // 剑柄在身前
    ctx.drawImage(hand, x0, y0, C.canvas[0] * s, C.canvas[1] * s);
    ctx.restore(); return true; };
  // ---- 宝石 / 药材 / 丹方 / 溯洄玉 / 定魄香：Codex 的新图标（宝石按种类一张，几品叠一个小数字）----
  const extra = { f_huihun: 1, k_wbg_token: 1, k_r496_zan: 1 };
  const PIC = { ...extra, g_defd: 1, f_dinghun: 1, g_atkd: 1, g_wx: 1, g_hpd: 1, f_dingpoxiang: 1, h_bahua: 1, h_wangyou: 1, g_hpb: 1, h_mengtan: 1, f_suhuiyu: 1, g_atkb: 1, g_atkc: 1, g_def: 1, g_defb: 1, g_atk: 1, h_huanhun: 1, g_defc: 1, g_hpc: 1, g_hp: 1 }, IP = {};
  const ipic = k => { let o = IP[k]; if (!o) { o = IP[k] = new Image(); o.src = 'r531it/' + k + '.webp?v=' + V; if (extra[k]) window.IMG_GUARD?.bump(o); } return o.complete && o.naturalWidth ? o : null; };
  // R809 线装册读原图，复用丹药及任务物品的缓存。
  const bookIcon = window.R370_ICON;
  if (bookIcon) window.R370_ICON = id => {
    if (extra[id]) return ipic(id);
    if (id === 'p_huihun' || id === 'p_huihun_ling' || id === 'p_cuihun' || id === 'p_shengling') return window.R178_PILL?.(id);
    return bookIcon(id);
  };
  const baseOf = id => { if (PIC[id]) return id; const m = /^(g_[a-z]+?)([2-5])$/.exec(id); return m && PIC[m[1]] ? m[1] : null; };
  if (typeof itemIcon === 'function') itemIcon = (orig => function (id, x, y, r) {
    const b = baseOf(id), im = b && ipic(b); if (!im) return orig.apply(this, arguments);
    ctx.save(); const g = ctx.createRadialGradient(x, y - r * .25, r * .1, x, y, r); g.addColorStop(0, 'rgba(70,56,40,.88)'); g.addColorStop(1, 'rgba(16,12,8,.92)');
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = Math.max(1.4, r * .08); ctx.strokeStyle = 'rgba(214,180,110,.75)'; ctx.stroke();
    const S2 = r * 1.78; ctx.drawImage(im, x - S2 / 2, y - S2 / 2, S2, S2);
    const tm = /^g_[a-z]+?([2-5])$/.exec(id), tier = tm ? +tm[1] : (/^g_(atk|hp|def)[a-d]?$/.test(id) ? 1 : 0);
    if (tier && r >= 12) { const br = Math.max(7, r * .36), bx = x + r * .72, by = y + r * .72; ctx.fillStyle = '#2a1a0c'; ctx.beginPath(); ctx.arc(bx, by, br, 0, 7); ctx.fill(); ctx.lineWidth = 1.2; ctx.strokeStyle = '#e8c27a'; ctx.stroke();
      ctx.font = 'bold ' + Math.round(br * 1.25) + 'px "GuxingWKB","Noto Serif SC",serif'; ctx.fillStyle = '#f6dfa6'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(String(tier), bx, by + 1); }
    ctx.restore(); })(itemIcon);
  setTimeout(() => { ['yegx_body', 'yegx_hand', 'yunting_body', 'yunting_hand'].forEach(pic); Object.keys(PIC).forEach(ipic); }, 3000);
})();
