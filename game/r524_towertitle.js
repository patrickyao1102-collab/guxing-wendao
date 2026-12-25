// ================= R524 · 万妖塔里的进图地名牌分两行（只进测试版）=================
// 作者 11-30 17:34：「万妖塔里面的地图内苑中苑外苑，每一层都应该加上地图的名字，例如『万妖塔 第一层』，然后换行『彼岸花海-外苑』这样子。」
// 进图那块小木匾（r169）在塔里各层的图上改成两行：上一行小字「万妖塔 · 第X层」，下一行「彼岸花海 - 外苑」。塔下荒原、塔外的图照旧一行。
(function () {
  const CN = '一二三四五六七八九';
  // R712（12-11）：新图叫 wytN_段（二层后两段 / 蛟窟 / 三～六层），原来只认 wyt_fN → 新图还是一行「万妖塔 · 第三层 · 珊瑚津」。
  //   下一行里开头重复的「第X层」也去掉：「万妖塔 · 第三层」/「沉渊龙宫 - 珊瑚津」。
  const lines = () => { try { const m = (world && world.mapName) || '', mm = /^wyt_f(\d)/.exec(m) || /^wyt(\d)_/.exec(m); if (!mm) return null; const t = (TMAPS[m] && TMAPS[m].title) || '';
      return ['万妖塔 · 第' + CN[+mm[1] - 1] + '层', t.replace(/^万妖塔\s*[·・]\s*/, '').replace(/^第[一二三四五六七八九]层\s*[·・]\s*/, '').replace(/\s*[·・]\s*/g, ' - ')]; } catch (e) { return null; } };
  const install = () => { const O = window.R169_DRAWBANNER; if (!O || O._r524) return !!O;
    const N = window.R169_DRAWBANNER = function (bn, a, by) { const L = lines(); if (!L || !bn) return O.apply(this, arguments);
      const HEAD = '"GuxingDF",' + (typeof BRUSH !== 'undefined' ? BRUSH : 'serif');
      ctx.save(); ctx.font = '26px ' + HEAD; const wide = Math.max(ctx.measureText(L[1]).width, ctx.measureText(L[0]).width * .7); ctx.font = '32px ' + HEAD; const sp = '　'.repeat(Math.ceil(wide / ctx.measureText('　').width)); ctx.restore();
      if (!O.call(this, Object.assign({}, bn, { text: sp }), a, by)) return false;
      ctx.save(); ctx.globalAlpha = a; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '15px ' + HEAD; ctx.fillStyle = '#d2b07a'; ctx.fillText(L[0], W / 2, by + 15);   // 12-25：匾面看得见的只有五十来像素高（底下是流苏），原来第二行掉在匾外头
      ctx.font = '24px ' + HEAD; ctx.fillStyle = '#efd6a6'; ctx.fillText(L[1], W / 2, by + 36); ctx.restore(); return true; };
    N._r524 = 1; return true; };
  if (!install()) { const iv = setInterval(() => { if (install()) clearInterval(iv); }, 300); setTimeout(() => clearInterval(iv), 20000); }
})();
