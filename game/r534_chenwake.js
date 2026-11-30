// ================= R534 · 陈伯倒在花墙根下，叶孤星把他叫醒（Codex R526 定稿；只进测试版）=================
// 作者 11-30：「（陈伯）太板正了吧……可以在地图里设置一个倒地的打更老人，然后叶孤星把他叫醒」。
// 没接任务以前：陈伯侧躺在地上打盹（8 帧呼吸，斗笠、梆子、灯笼散在身边）。
// 一说话：打更的老人头一句 → 撑起身子坐起来（6 帧）；陈伯「吓了一跳」那句 → 扶地起身、拍土（6 帧），斗笠留在地上；
// 站起来以后交回 R525 的待机 / 吓一跳 / 侧耳 / 作揖。斗笠从此一直留在他脚边。
(function () {
  if (typeof TMAPS === 'undefined') return;
  let M = null; const IM = {};
  fetch('r526_meta.json?v=1').then(r => r.json()).then(j => { M = j; }).catch(() => {});
  const fr = (k, i) => { const n = k + '_' + String(i + 1).padStart(2, '0'); let o = IM[n]; if (!o) { o = IM[n] = new Image(); o.src = 'r526/' + n + '.webp?v=1'; } return o.complete && o.naturalWidth ? o : null; };
  const F = () => (S.flags = S.flags || {});
  const accepted = () => { const s = ((F().sq || {}).r496_chen || {}).s; return !!s; };
  const woke = () => !!F().r534_woke || accepted();
  const P = { ph: null, t0: 0 };
  say = (o => function (who, text) { try { if (M && !woke()) { const now = performance.now() / 1000;
      if (who === '打更的老人' && !P.ph) { P.ph = 'sit'; P.t0 = now; }
      else if (who === '陈伯' && P.ph !== 'stand') { P.ph = 'stand'; P.t0 = now; } } } catch (e) {} return o.apply(this, arguments); })(say);
  function blit(k, i, x, y, sc) { const A = M[k], im = fr(k, i); if (!im) return false; const w = A.disp[0] * sc, h = A.disp[1] * sc;
    ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.drawImage(im, -A.anchor[0] * sc, -A.anchor[1] * sc, w, h); ctx.restore(); return true; }
  function hat(x, y, sc) { const A = M.hat_on_ground; if (!A) return; blit('hat_on_ground', 0, x + (-A.off[0]) * sc, y + A.off[1] * sc, sc); }
  window.R534_CHEN = function (x, y, sc) { if (!M) return false;
    if (woke() && !P.ph) { hat(x, y, sc); return false; }          // 早就醒了：斗笠留在地上，人交回 R525
    const now = performance.now() / 1000, t = now - P.t0;
    if (!P.ph) { const A = M.lying; return blit('lying', Math.floor(now * A.fps) % A.n, x, y, sc); }
    if (P.ph === 'sit') { const A = M.lying_to_sit; return blit('lying_to_sit', Math.min(A.n - 1, Math.floor(t * A.fps)), x, y, sc); }
    if (P.ph === 'stand') { const A = M.sit_to_stand, i = Math.floor(t * A.fps); hat(x, y, sc);
      if (i >= A.n) { F().r534_woke = 1; P.ph = null; return false; }
      return blit('sit_to_stand', i, x, y, sc); }
    return false; };
  setTimeout(() => { if (M) for (const k in M) for (let i = 0; i < M[k].n; i++) fr(k, i); }, 4000);
  window.R534 = P;
})();

// ---- 照面台词改成「叫醒」（R211 的改写表，原文件不动）。草稿由 Claude 写；12-01 凌晨 Gemini 没响应，等它能用了再润色一遍 ----
(function () { const RW = window.R211_RW; if (!RW) return;
  RW['打更的老人|（提着灯，对着花墙念数）……三百一十二，三百一十三。怎么转来转去，又是这堵花墙。'] = [
    ['', '（花墙根下躺着一个打更的老人，灯笼歪在一边，鼾声一起一伏。）'],
    ['叶孤星', '（蹲下来，轻轻推了推他的肩）老人家？老人家，醒醒。'],
    ['打更的老人', '（迷迷糊糊撑起身子，先去摸身边的梆子）……几更了？梆子……我的梆子呢……']];
  RW['叶孤星|老人家，请留步！这里是镇压妖魔的万妖塔，寻常百姓进不来的，您怎么会在此处？'] = [['叶孤星', '梆子在您手边呢。老人家，这里是镇压妖魔的万妖塔，寻常百姓进不来的，您怎么睡在这儿？']];
  RW['陈伯|（吓了一跳，连忙举起灯笼照过来）……哎哟，是活人！小老儿姓陈，在城里打了三十年更。前夜三更天，我靠着城墙根打了个盹，梦里还在走街打更，谁知一睁眼，就走进这片红花里了。'] = [
    ['陈伯', '（吓了一跳，连忙举起灯笼照过来）……哎哟，是活人！小老儿姓陈，在城里打了三十年更。前夜三更天，我靠着城墙根打了个盹，梦里还在走街打更，谁知一睁眼，就走进这片红花里了。转来转去出不去，困得慌，就在这花墙根下躺了。']];
  RW['陈伯|许是梦里也只是走街敲梆子，没甚舍不得的，我倒没像旁人那样睡沉。出不去也就罢了，偏生怕极了那些花魇——我这灯笼一亮，它们就闻着光扑过来。两位少侠既要往里闯，可能顺手替老汉除掉几只？四只便够了。'] = [
    ['陈伯', '许是梦里也只是走街敲梆子，没甚舍不得的，我倒没像旁人那样一睡不醒——困了打个盹，醒来还是我自己。出不去也就罢了，偏生怕极了那些花魇，我这灯笼一亮，它们就闻着光扑过来。两位少侠既要往里闯，可能顺手替老汉除掉几只？四只便够了。']];
})();
