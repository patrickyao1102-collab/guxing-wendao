// R643 测试版专用：补地图配乐（12-09 全图巡检发现）
// 1) 万妖塔二～六层每层专属配乐（小云雀 Seed Audio 1.5，12-09 生成：北关雪城 / 沉渊龙宫 / 焚羽丹房 / 山神古城 / 阴兵宫城，r643m/f2～f6.mp3）
//    原来二～六层全用同一首「云间行」，新地图（wyt2_* ～ wyt6_*、子场景）更是掉到默认「枫林」。
// 2) 后山云径、宗主书房、魂灯殿、六座大户、巡城司暗室没指定配乐，也掉到了「枫林」（作者说过枫林难听）——按地方补上已有的曲子。
(function () {
  if (typeof playBgm !== 'function') return;
  const FALL = 'bgm_sect_fenglin';
  const NAMES = { 2: '北关雪城', 3: '沉渊龙宫', 4: '焚羽丹房', 5: '山神古城', 6: '阴兵宫城' };
  try { if (window.BGM_LIB) { const G = '万妖塔配乐（小云雀 12-09）'; if (BGM_LIB.groups && !BGM_LIB.groups.includes(G)) BGM_LIB.groups.push(G);
    for (const n in NAMES) BGM_LIB.tracks['lib_r643_f' + n] = { no: '塔' + n + '层', name: NAMES[n], group: G, kind: 'bgm', file: 'r643m/f' + n + '.mp3', vol: .7, desc: '小云雀 Seed Audio 1.5 · 万妖塔第' + '一二三四五六'[n - 1] + '层专属', dur: 118 }; } } catch (e) {}
  function towerFloor(m) { const x = /^wyt([2-6])_/.exec(m) || /^wyt_f([2-6])[abc]?$/.exec(m); return x ? +x[1] : 0; }
  function pick(m) {
    if (/^wyt1_/.test(m)) return 'lib_r428_linhai';
    if (/^tj_yj_/.test(m)) return 'lib_xyq_cy13';          // 后山云径：和后山崖顶同一首
    if (m === 'r634_study') return 'lib_jp1';               // 宗主书房（夜）：和叶孤星居室同一首安静的
    if (m === 'r635_hall') return 'lib_xyq_cellar2';        // 魂灯殿：阴森，用炼魂密室那首
    if (/^dh_/.test(m)) return 'lib_xp1';                   // 大户人家正厅 / 内室：和林府一样的雅致曲
    if (m === 'ml_secret') return 'lib_r359_yamen_1';       // 巡城司文书房暗室：跟着巡城司
    return null;
  }
  const isFight = n => { try { const T = (window.BGM29 && BGM29.T) || {}; return n === T.battle || n === T.boss || n === 'bgm_battle' || n === 'bgm_boss' || (typeof battle !== 'undefined' && !!battle); } catch (e) { return false; } };
  playBgm = (o => function (n, force) {
    try {
      const m = (typeof world !== 'undefined' && world.mapName) || '';
      const f = towerFloor(m);
      if (f && !isFight(n) && window.BGM29 && window.BGM_LIB && BGM_LIB.tracks['lib_r643_f' + f]) { const k = 'lib_r643_f' + f; if (AUD.bgmName === k && AUD.bgm && !force) return; BGM29.play(k); return; }
      if (n === FALL || n === 'bgm_shanmen') { const k = pick(m); if (k && (/^bgm29_/.test(k) || (window.BGM_LIB && BGM_LIB.tracks[k]))) n = k; }
    } catch (e) {}
    return o.call(this, n, force);
  })(playBgm);
})();
