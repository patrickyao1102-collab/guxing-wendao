// ================= R612 · 树林、清幽地图的普通战斗改用 J3「清锋 · 古筝泼弦」（只进测试版）=================
// 作者 12-04 18:33：「J3 已经可以作为平时的战斗音乐了，一些树林里面啊，或者比较清幽的地方，就用这个作为战斗音乐」
// 只换普通战斗（bgm_battle）；首领战照旧走首领战曲。作者 18:57：「12 秒之前不适合做战斗音乐（适合清幽地方的背景音乐），12 秒之后设计成战斗音乐」
// → 开打直接从 12.19 秒进：11.5 秒低音和鼓先空一拍，12.21 秒全曲最重的一记鼓砸下来、古筝泼弦 + 电贝斯推进起来；之后循环 19.74 ～ 139.6 秒（两处都在拍点上、前后音色最接近），不会再回到前 12 秒
// v3（12-04 晚，按核查结果改）：① 地图名单换成游戏里真实的图名（原来一半前缀对不上任何地图，还漏了落星坡、青玄近道）② 洛尘放大招之后 J3 整场没声 ③ 逃跑 / 打输后五分钟内再遇敌不从 12.19 秒起
//   ④ 进图先把曲子备好（第一场不用等下载、起点不丢）⑤ 九曜试炼、万妖塔、开场剧情战、会被换成首领曲的战斗不换
(function () {
  const K = 'lib_forest_j3', AT = 12.19;
  try { if (window.BGM_LIB && BGM_LIB.tracks) BGM_LIB.tracks[K] = { no: '战林01', name: '清锋 · 古筝泼弦（树林战斗）', group: '戊 · 战斗', kind: 'bgm', file: 'r556/forest_j3.mp3', vol: .54, loop: [19.74, 139.6], dur: 153 }; } catch (e) {}
  // 后山崖顶 / 落星坡 / 松风林道 / 山外树林 / 青玄近道（听瀑亭）/ 幽影林两张 / 落云岭三张（不含山洞）/ 后山林间 / 女娲秘境（不含神殿）
  const FOREST = /^(tj_houshan|tj_luoxing|tj_xiashan|lin_forest|xt_road|m_yy_|yy_forest|ly_(ridge|midnorth|valley)|seal_field|m_nw_(?!temple))/;
  const here = () => { try { return (typeof world !== 'undefined' && world && world.map && world.mapName) || ''; } catch (e) { return ''; } };
  const ok = () => !!(window.BGM29 && BGM29.play && window.BGM_LIB && BGM_LIB.tracks[K] && typeof AUD !== 'undefined');
  let CFG = null, J3 = null;   // 正在开的这一场战斗的设定；J3 的播放器（大招演出停掉以后从停下的地方接回去）
  // 不换的：九曜试炼（玉佩里随处能开）、万妖塔、开场「后山夜路 · 群妖」（sunKill：全游戏第一战，演出是照原来的曲子排的）；
  //         底层马上会换成首领战曲的（带 boss 标记，或只靠标题 / 敌人认出来的首领，照抄 bgm_music.js 的判断）也不先响一下 J3
  const skip = c => !!(c && (c.trial || c.tower || c.sunKill || (!c.normalBgm && (c.boss || /赵|寨主|首领|Boss|boss|城主|魔/.test(c.title || '') || (c.enemies || []).some(e => /^b_/.test((e && e.key) || ''))))));
  function start(at, fin, fout) {
    const same = AUD.bgmName === K && AUD.bgm && AUD.bgm.a && !AUD.bgm.a.paused;   // 这首正放着：引擎自己另开播放器交叉淡化过去，不用补位置
    BGM29.play(K, at == null ? { fin, fout } : { at, fin, fout }); J3 = (AUD.bgm && AUD.bgm.a) || J3;
    if (same || at == null || AUD.bgmName !== K) return;
    // ① r227 的「五分钟内回到同一首就接着上次的位置放」只把默认战斗 / 首领 / 标题曲排除在外，会在这次调用返回后把 J3 拨回上一场（逃跑 / 打输）停下的地方 → 等这一轮跑完马上拨回来
    // ② 曲子头信息还没读到时设的起点可能被浏览器丢掉、从 0 秒放起（r481 实测过）→ 读到以后再补一次
    const fix = () => { try { const a = AUD.bgm && AUD.bgm.a; if (AUD.bgmName !== K || !a) return true; if (a.readyState < 1) { a.currentTime = at; return false; } if (Math.abs(a.currentTime - at) > 1.2) a.currentTime = at; return true; } catch (e) { return true; } };
    setTimeout(() => { if (fix()) return; let n = 0; const id = setInterval(() => { if (++n > 80 || fix()) clearInterval(id); }, 100); }, 0);
  }
  window.R612 = { FOREST, K, on: () => FOREST.test(here()) };
  if (typeof startBattle === 'function') startBattle = (o => function (cfg) { const p = CFG; CFG = cfg; try { return o.apply(this, arguments); } finally { CFG = p; } })(startBattle);
  if (typeof playBgm === 'function') playBgm = (o => function (n) {
    try {
      if (n === 'bgm_battle' && ok() && FOREST.test(here()) && !skip(CFG)) { start(AT, .05, .4); return; }
      // 洛尘的大招演出（光明 / 黑暗 / 日月轮转 / 时空错乱）先停配乐、演完 playBgm(AUD.want, true) 接回来：J3 是后登记的曲子，bgm_music 的 NEW 表里没有它，
      // 这个名字会掉到最底层的老 playBgm（只认 4 首合成曲）→ 剩下的整场战斗没声。这里自己接：从刚才停下的地方接着放
      if (n === K && ok()) { const t = J3 ? J3.currentTime : 0; start(t > AT && t < 139 ? t : null, .4, .3); return; }
    } catch (e) {}
    return o.apply(this, arguments); })(playBgm);
  // 进这些图就先把曲子（连同备用播放器）建好、开始缓冲：第一场战斗不用等下载，起点也不会因为头信息没到而丢
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (name) { const r = o.apply(this, arguments); try { if (FOREST.test(name || '') && ok() && BGM29.prep) BGM29.prep(K); } catch (e) {} return r; })(tileSetMap);
})();
