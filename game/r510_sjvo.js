// ================= R510 · 守剑长老配音（只进测试版）=================
// 作者 11-30：「你剪辑一下就好了」——小云雀一口气念完的十句（配乐_小云雀/r503_开阵/shoujian_vo_all.mp3），
// 按停顿剪成十段，每段前后留 0.1 秒、头尾 30 毫秒淡入淡出，逐句用离线识别核对过。
// 挂法照 r481：守剑长老 say() 的那句和下面哪句整句对得上就放哪段；下一句话开口时上一段停掉。
// 静音 / 关配音（r227_vo_off）时不放。
// 12-23 作者：「长青剑仙」念成了「掌青」——sj_01、sj_03 用同一参考音重录（文案写「常青」，字幕不变），地址版本 v=2。
(function () {
  const WHO = '守剑长老', V = '?v=2';
  const T = [
    '不错。这柄悬剑，是开派祖师长青剑仙留下的。万年来剑意不散，悬于阵上，从未落地——它底下镇着的，就是万妖塔。',
    '传说这剑还在等一个人。……你小子，别打它主意。',
    '这柄悬剑，是开派祖师长青剑仙留下的。万年来剑意不散，悬于阵上，从未落地。老夫守着它，是因为它底下镇着万妖塔。',
    '塔不在人间。悬剑台这一圈阵纹便是门，这柄剑是门上的锁。老夫守剑，就是守这道门。',
    '塔是祖师飞升之前亲手立的，九层，世间凶戾之物都镇在里头。天剑宗弟子历来以闯塔为试炼，多数人止步前三层；宗门有记载以来，走得最远的，到过第六层。',
    '再往上三层，所镇皆是通天之物，非无上境，进去了就回不来。',
    '能。塔下有座法坛，撑不住就站上去，能回到这里。去不去，你自己定。',
    '站到阵纹里来。进哪一层，塔下的碑自有分晓。',
    '也好。想清楚了再来，老夫一直在这儿。',
    '去吧。撑不住就退回法坛。'];
  const N = s => String(s || '').replace(/（[^）]*）/g, '').replace(/[^一-鿿]/g, '');
  const MAP = new Map(T.map((t, i) => [N(t), 'r510/sj_' + String(i + 1).padStart(2, '0') + '.mp3']));
  const off = () => { try { if (typeof AUD !== 'undefined' && (AUD.muted || !AUD.mode)) return true; if (localStorage.getItem('r227_vo_off') === '1') return true; } catch (e) {} return false; };
  let A = null;
  const stop = () => { if (A) { try { A.pause(); } catch (e) {} A = null; } };
  if (typeof say === 'function') say = (o => function (who, text) {
    try { stop(); if (who === WHO && !off()) { const f = MAP.get(N(text)); if (f) { A = new Audio(f + V); A.volume = .95; A.play().catch(() => {}); } } } catch (e) {}
    return o.apply(this, arguments); })(say);
  window.R510 = { MAP, stop };
})();
