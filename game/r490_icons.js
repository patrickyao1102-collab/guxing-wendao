// ================= R490 · 装备图标全部换成 Codex 重画的那一套（只进测试版）=================
// 作者 11-29 05:05：「剑那么细不像剑……让 Codex 重新生成所有装备的图标」。Codex R490 交来 235 件（r490i/<id>.webp，192 见方）。
// 老图标散在六七个地方（r406i / r389i / r290i / r370i / r400i / r366i 各自按 id 读图，最老的 24 件在 R59 图集里）。
// 做法：①各层读「rXXXi/<id>.webp」时，只要这件在新图里，就改读 r490i/<id>.webp——画法（圆底、外圈、大小）全照原样不动；
//       ②图集里那 24 件（布衣、青锋剑、寒铁剑……）没有单张图可换，就在最外面按 R290 的画法（深色圆底 + 素铜圈）画新图。
// 正式版不带这个文件，老图标照旧。
(function () {
  if (typeof itemIcon !== 'function') return;
  const IDS = new Set('a_baihong a_biluo a_chiyan a_cloth a_cuiwei a_hanjiang a_hanxing a_houde a_huohuan a_iron a_jiangsha a_leather a_liangyin a_lianhuan a_liuguang a_liuyun a_mingguang a_nichang a_qingluo a_qingteng a_qz_chen a_qz_jinzhuang a_qz_zhuying a_shanwen a_shuiyun a_songhe a_tiancan a_tielin a_tingxue a_tjdizi a_tongxin a_wolf a_xiaguang a_xinghenyi a_xipi a_xuanlin a_xuanshuang a_xuanyan a_yanbo a_yanwen a_yaowang a_yulin a_yunjin a_yunlei a_zhaohui a_zhengchen a_zhenyue a_zhuqi a_zhusi a_zidian a_ziyun acc_qz_jiusui acc_qz_pingan acc_qz_sachet acc_qz_suisui acc_qz_taohua acc_zhaodan c_baihua c_bichen c_binghuo c_bishui c_budiao c_canghai c_chenlu c_chideng c_foxtail c_gengjin c_guihua c_guishui c_huangyu c_huopo c_huoqi c_jade c_jianjing c_jiansui c_jiezi c_jincuo c_jingniao c_jinling c_jinsi c_lianming c_linglong c_lingshu c_mingdi c_ningshen c_ningshuang c_pingan c_puti c_qz_huwan c_qz_xiudai c_shanhe c_shanhu c_shigandang c_suishi c_taomu c_tayun c_tianzi c_token c_tongling c_tusk c_wutu c_wx_huo c_wx_jin c_wx_mu c_wx_shui c_wx_tu c_xinghen c_xinghuo c_xingmu c_yimu c_yinchan c_yuhua c_yunlei c_yunxing c_zhishui r_baihong r_biluo r_bingwen r_cangsong r_chanzhi r_chilian r_chitong r_chiyan r_danfeng r_duanyue r_fenfeng r_fushan r_hantie r_hanxing r_jinghai r_liuguang r_mabu r_ningshuang r_niupi r_panshi r_qieyu r_qingluan r_qingteng r_shuangwen r_shuyu r_tengjia r_tingchao r_tongding r_wengang r_wujin r_xinghen r_xuanshuang r_xuanyan r_yantie r_yanwen r_yinhan r_yunlei r_zhenyue r_zidian s_baihong s_baiju s_baodi s_biluo s_bingwen s_buyun s_chiji s_chipi s_chiyan s_chuanlin s_cuge s_dengshan s_fenghuo s_hanxing s_jinghong s_langhao s_lingbo s_liuguang s_lueying s_qingteng s_qingyun s_sheshui s_suodi s_talang s_taqing s_tashan s_tashuang s_taxue s_tayan s_tiezhang s_xuanshuang s_xuanyan s_yanwen s_yingbu s_yunlei s_zhenyue s_zhuifeng s_zhuiri s_zidian w_baihong w_biluo w_bingwen w_budong w_chitong w_chixiao w_chiyan w_duanjin w_fengchun w_hanguang w_hantie w_hanxing w_houbei w_jinggang w_kurong w_liuguang w_longquan w_qianjun w_qianzhang w_qingfeng w_qingteng w_qingxiao w_qiushui w_shangshan w_songwen w_tiehua w_wood w_xinghen w_xinghen2 w_xuanshuang w_xuanyan w_yantie w_yanwen w_yingyue w_youlong w_yujin w_yunlei w_zhaoxue w_zheliu w_zhenyue w_zhuzhao w_zidian'.split(' ').filter(k => !/^w_xinghen/.test(k)));   // 11-29：兵器换 Codex 第二版（剑身细、没有大剑穗）；星痕剑两阶照旧用作者喜欢的老图   // 兵器 11-29 06:40 作者嫌剑穗土、剑身太粗，Codex 在重做，先用老图
  if (!IDS.size) return;
  const V = 2, RX = /(^|\/)(r406i|r389i|r290i|r370i|r400i|r366i)\/([A-Za-z0-9_]+)\.webp(\?.*)?$/;
  try {
    const d = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    if (d && d.set) Object.defineProperty(HTMLImageElement.prototype, 'src', { configurable: true, enumerable: d.enumerable, get: d.get,
      set(v) { try { if (typeof v === 'string') { const m = v.match(RX); if (m && IDS.has(m[3])) v = 'r490i/' + m[3] + '.webp?v=' + V; } } catch (e) {} return d.set.call(this, v); } });
  } catch (e) {}
  // 图集里的老 24 件，加上 r107 小图集里的雪狐尾坠、紫云衣
  const ATLAS = new Set('a_ziyun c_foxtail a_cloth a_iron a_leather a_liuyun a_nichang a_tjdizi a_tongxin a_wolf a_xinghenyi c_jade c_tayun c_token c_tusk r_shuangwen w_chixiao w_hantie w_hanxing w_qingfeng w_qingxiao w_wood w_xinghen w_xinghen2 w_yunlei w_zhaoxue'.split(' ').filter(k => IDS.has(k)));
  const IM = {}, get = id => { let o = IM[id]; if (!o) { o = IM[id] = { ok: false, im: new Image() }; o.im.onload = () => { o.ok = true; }; o.im.src = 'r490i/' + id + '.webp?v=' + V; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(o.im); } catch (e) {} } return o.ok ? o.im : null; };
  itemIcon = (orig => function (id, x, y, r) {
    const im = ATLAS.has(id) && get(id); if (!im) return orig.apply(this, arguments);
    ctx.save(); const g = ctx.createRadialGradient(x, y - r * .2, r * .1, x, y, r); g.addColorStop(0, 'rgba(70,52,34,.9)'); g.addColorStop(1, 'rgba(18,12,8,.92)');
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = Math.max(1.5, r * .09); ctx.strokeStyle = '#8a7a5a'; ctx.stroke();
    const s = r * 2.15; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, x - s / 2, y - s / 2, s, s); ctx.restore();
  })(itemIcon);
  window.R490 = { ids: IDS, atlas: ATLAS };
})();
