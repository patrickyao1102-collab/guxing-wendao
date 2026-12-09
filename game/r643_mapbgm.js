// R643 测试版专用：补地图配乐（12-09 全图巡检发现）
// 万妖塔二～六层新地图（wyt2_* ～ wyt6_* 及子场景）、后山云径星湖 / 四象剑坪、宗主书房（r634）、魂灯殿（r635）、
// 玄天城六座大户（dh_*）和巡城司暗室都没指定配乐，掉到了默认的「枫林」（作者说过枫林难听）。这里按地方补上已有的曲子；
// 万妖塔二～六层的专属配乐另用小云雀生成，到货后改这里。
(function () {
  if (typeof playBgm !== 'function') return;
  const FALL = 'bgm_sect_fenglin';
  function pick(m) {
    if (/^wyt1_|^wyt_f1/.test(m)) return 'lib_r428_linhai';
    if (/^wyt[2-6]_/.test(m)) return (window.R643_TOWER && R643_TOWER[m[3]]) || 'bgm29_yunjianxing';
    if (/^tj_yj_/.test(m)) return 'lib_xyq_cy13';          // 后山云径：和后山崖顶同一首
    if (m === 'r634_study') return 'lib_jp1';               // 宗主书房（夜）：和叶孤星居室同一首安静的
    if (m === 'r635_hall') return 'lib_xyq_cellar2';        // 魂灯殿：阴森，用炼魂密室那首
    if (/^dh_/.test(m)) return 'lib_xp1';                   // 大户人家正厅 / 内室：和林府一样的雅致曲
    if (m === 'ml_secret') return 'lib_r359_yamen_1';       // 巡城司文书房暗室：跟着巡城司
    return null;
  }
  playBgm = (o => function (n, force) {
    try { if ((n === FALL || n === 'bgm_shanmen') && typeof world !== 'undefined' && world.mapName) { const k = pick(world.mapName); if (k && (/^bgm29_/.test(k) || (window.BGM_LIB && BGM_LIB.tracks[k]))) n = k; } } catch (e) {}
    return o.call(this, n, force);
  })(playBgm);
})();
