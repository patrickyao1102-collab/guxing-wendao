// ================= R1226 · 武器图标换 Codex R928 精细版（端游级细长仙侠剑形）=================
// 作者 12-20：武器图标太丑，让 Codex 出精细版。R928 交 72 把（r1226wi/<id>.webp，192 见方）。
// 做法同 R490：① 各层读 r490i/r406i/r389i/r290i/r370i/r400i/r366i 的 <id>.webp 时，只要这把在新图里，改读 r1226wi/<id>.webp，画法（圆底、外圈、品级、五行徽）全照原样；
//             ② 原来根本没有单张图、只显示字的那些（g7 七剑、g831 五行剑、set847 套装兵器、宝库新剑等），在最外层按 R400 画法（深色圆底 + 素铜圈）画新图。
(function () {
  if (typeof itemIcon !== 'function') return;
  const IDS = new Set('g7_chengtian g7_di_1 g7_di_2 g7_di_3 g7_di_4 g7_di_5 g7_jian_1 g7_jian_2 g7_jian_3 g7_jian_4 g7_jian_5 g7_jian_6 g831_weapon_huo g831_weapon_jin g831_weapon_mu g831_weapon_shui g831_weapon_tu set847_hero_weapon set847_linxue_weapon set847_shenle_weapon set847_yunting_weapon w_831_shui w_baihong w_biluo w_bingwen w_budong w_cangqiong w_chitong w_chixiao w_chiyan w_duanjin w_fengchun w_hanguang w_hantie w_hanxing w_hanyue w_houbei w_jinggang w_jinglei w_kurong w_liuguang w_longquan w_ningshuang w_qianjun w_qianzhang w_qingfeng w_qingteng w_qingxiao w_qiushui w_shangshan w_songwen w_tianshuang w_tiehua w_wood w_xinghen w_xinghen2 w_xuanshuang w_xuanyan w_yanhuo w_yantie w_yanwen w_yingyue w_youlong w_yujin w_yunlei w_zhaoxue w_zheliu w_zhenyue w_zhouye818 w_zhuzhao w_zidian w_zidianqs'.split(' ')), V = '928b';
  const RX = /(^|\/)(r490i|r406i|r389i|r290i|r370i|r400i|r366i)\/([A-Za-z0-9_]+)\.webp(\?.*)?$/;
  try {
    const d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    if (d && d.set) Object.defineProperty(HTMLImageElement.prototype, 'src', { configurable: true, enumerable: d.enumerable, get: d.get,
      set(v) { try { if (typeof v === 'string') { const m = v.match(RX); if (m && IDS.has(m[3])) v = 'r1226wi/' + m[3] + '.webp?v=' + V; } } catch (e) {} return d.set.call(this, v); } });
  } catch (e) {}
  const HAD = new Set(); try { if (window.R490) { for (const k of R490.ids) HAD.add(k); for (const k of R490.atlas) HAD.add(k); } } catch (e) {}
  const IM = {}, get = id => { let o = IM[id]; if (!o) { o = IM[id] = { ok: false, im: new Image() }; o.im.onload = () => { o.ok = true; }; o.im.src = 'r1226wi/' + id + '.webp?v=' + V; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(o.im); } catch (e) {} } return o.ok ? o.im : null; };
  itemIcon = (orig => function (id, x, y, r) {
    const im = typeof id === 'string' && IDS.has(id) && (!HAD.has(id) || (window.R490 && R490.atlas.has(id))) && get(id); if (!im) return orig.apply(this, arguments);
    ctx.save(); const g = ctx.createRadialGradient(x, y - r * .2, r * .1, x, y, r); g.addColorStop(0, 'rgba(70,52,34,.9)'); g.addColorStop(1, 'rgba(18,12,8,.92)');
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = Math.max(1.5, r * .09); ctx.strokeStyle = '#8a7a5a'; ctx.stroke();
    const s = r * 2.15; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, x - s / 2, y - s / 2, s, s); ctx.restore();
    try { const gg = WX5 && WX5.GEAR && WX5.GEAR[id]; if (gg && r >= 13) WX5.emblem(gg, x + r * .72, y + r * .72, Math.max(7, r * .36), 1); } catch (e) {}
  })(itemIcon);
  window.R1226WI = { ids: IDS };
})();
