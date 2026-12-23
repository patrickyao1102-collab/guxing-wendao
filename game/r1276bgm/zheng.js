// ================= R1276 · 「少年战歌」（唢呐 + 电吉他，小云雀 12-24 第 1436 号）=================
// 作者 12-24：「一四三六不适合青龙，但是适合一些战斗，把它添入一些战斗里面。前面最开始那几秒不要，放高潮就好。」
//   「什么场景可以用了：那种必胜的、为正义而战的，又或者说少年意气风发的战斗。」「以后留着，有一些 BOSS 的 P2 二阶段可以用它。」
// 作者 12-24 10:05 改主意：「那个不剪了吧，我觉得一四三六不剪也挺好的。」→ 用整首原曲，从头放到尾，一秒没删。
// 原曲 148 拍/分，98.18 秒；最后一记重音的余响落尽正好是第 60 小节，回到开头也踩在拍子上（一圈 97.30 秒）；文件尾巴多接 4 小节，靠 bgm_music.js 的无缝循环（seam）接回开头。
// 青龙、赵师弟、各首领照旧用 BOSS 战音乐（剑风疾·对决）。加战斗：把标题写进 WHERE；首领二阶段要用：R1276.play()。
(function () {
  if (window.R1276 || new URLSearchParams(location.search).has('r1276off')) return;
  const K = 'lib_zheng1436', L = 97.2973;
  try { BGM_LIB.tracks[K] = { no: '战正01', name: '少年战歌（唢呐 · 电吉他）', group: '戊 · 战斗', kind: 'bgm', file: 'r1276bgm/zheng_full.mp3', vol: .62, seam: [L, 6.4], dur: 103.8 }; } catch (e) { return; }
  const WHERE = {
    '山外树林': '救林溪',            // 路上随机遇到的妖兽标题也叫这个，那些带 flee，不算
    '黑风寨': '寨门前救村民',
    '周虎 · 方烈': '直取聚义厅',
    '石桥下 · 切磋': '和云霆比剑',
    '演武广场 · 切磋': '云霆和林雪比剑（洛尘那场必败战不算）',
    '地下密室 · 一层': '救被关的散修',
    '镇外 · 半步引魂': '守青阳镇',
  };
  const hit = c => !!(c && WHERE[c.title] && !c.flee && !c.trial && !c.tower && !(c.enemies || []).some(e => /洛尘/.test((e && e.name) || '')));
  const ok = () => !!(window.BGM29 && BGM29.play && typeof AUD !== 'undefined');
  let CFG = null, el = null;
  const play = (at, fin, fout) => { BGM29.play(K, { at: at || 0, fin: fin == null ? .05 : fin, fout: fout == null ? .4 : fout }); el = (AUD.bgm && AUD.bgm.a) || el;
    // 曲子头信息还没读到、或者五分钟内又回到同一首，别的模块会把它拨到上次停的地方：开打一律从头起
    if (at) return; const a = el; setTimeout(() => { try { if (AUD.bgmName === K && AUD.bgm && AUD.bgm.a === a && a.currentTime > 1.5) a.currentTime = 0; } catch (e) {} }, 0); };
  if (typeof startBattle === 'function') startBattle = (o => function (cfg) { const p = CFG; CFG = cfg; try { return o.apply(this, arguments); } finally { CFG = p; } })(startBattle);
  if (typeof playBgm === 'function') playBgm = (o => function (n) {
    try {
      if ((n === 'bgm_battle' || n === 'bgm_boss') && CFG && ok() && hit(CFG)) { play(0); return; }
      if (n === K && ok()) { play(el ? el.currentTime % L : 0, .4, .3); return; }   // 大招演出停掉配乐以后接回来
    } catch (e) {}
    return o.apply(this, arguments); })(playBgm);
  // 进这几张图先把曲子缓冲好，第一场不用等下载
  const PRE = /^(lin_forest|hf_|qingzhu_|tj_front|m_xx_b1|qy_(defense|outer))/;
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (name) { const r = o.apply(this, arguments); try { if (PRE.test(name || '') && ok() && BGM29.prep) BGM29.prep(K); } catch (e) {} return r; })(tileSetMap);
  window.R1276 = { K, WHERE, hit, play: () => ok() && play(0) };
})();
