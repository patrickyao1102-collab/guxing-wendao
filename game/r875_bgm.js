// R875（12-19 作者选曲）：小云雀 Seed Audio 1.5 新配乐
//  · 星湖（tj_yj_b）和四象剑坪（tj_yj_c）都用「星湖 01」（夜色星亭，箫与钢琴，后段弦乐推起）
//  · 青阳镇（qy_town）改用「四象剑坪 08」（箫笛交替配弦乐断奏）
//  · 松风林道（tj_xiashan）用「四象剑坪 07」，藏经阁一层（tj_library）用「藏经阁 07」
(function () {
  if (typeof playBgm !== 'function') return;
  const G = '地图配乐（小云雀 12-19）';
  try { if (window.BGM_LIB) { if (BGM_LIB.groups && !BGM_LIB.groups.includes(G)) BGM_LIB.groups.push(G);
    BGM_LIB.tracks.lib_r875_xh01 = { no: '星湖01', name: '夜色星亭', group: G, kind: 'bgm', file: 'r875m/xinghu01.mp3', vol: .7, desc: '小云雀 Seed Audio 1.5 · 星湖 / 四象剑坪', dur: 100 };
    BGM_LIB.tracks.lib_r875_sf07 = { no: '剑坪07', name: '古琴入鼓', group: G, kind: 'bgm', file: 'r875m/songfeng_sx07.mp3', vol: .7, desc: '小云雀 Seed Audio 1.5 · 松风林道', dur: 100 };
    BGM_LIB.tracks.lib_r875_lib07 = { no: '藏经阁07', name: '二胡钢琴', group: G, kind: 'bgm', file: 'r875m/library07.mp3', vol: .7, desc: '小云雀 Seed Audio 1.5 · 藏经阁一层', dur: 100 };
    BGM_LIB.tracks.lib_r875_qy08 = { no: '剑坪08', name: '箫笛剑舞', group: G, kind: 'bgm', file: 'r875m/qytown_sx08.mp3', vol: .7, desc: '小云雀 Seed Audio 1.5 · 青阳镇', dur: 100 }; } } catch (e) {}
  const FIGHT = n => { try { const T = (window.BGM29 && BGM29.T) || {}; return n === T.battle || n === T.boss || n === 'bgm_battle' || n === 'bgm_boss' || (typeof battle !== 'undefined' && !!battle); } catch (e) { return false; } };
  function want(m) {
    if (m === 'tj_yj_b' || m === 'tj_yj_c') return 'lib_r875_xh01';
    if (m === 'qy_town') return 'lib_r875_qy08';
    if (m === 'tj_xiashan') return 'lib_r875_sf07';   // 12-19 松风林道：四象剑坪 07
    if (m === 'tj_library') return 'lib_r875_lib07';  // 12-19 藏经阁一层：藏经阁 07
    return null;
  }
  playBgm = (o => function (n, force) {
    try {
      const m = (typeof world !== 'undefined' && world.mapName) || '', k = want(m);
      if (k && !FIGHT(n) && window.BGM_LIB && BGM_LIB.tracks[k] && /^(bgm_shanmen|bgm_sect_fenglin|lib_xyq_cy13|lib_xm2|bgm_town_xiyue|bgm_town_jiyue|bgm29_yunjianxing)$/.test(n)) {
        if (AUD.bgmName === k && AUD.bgm && !force) return;
        if (window.BGM29 && BGM29.play) { BGM29.play(k); return; }
        n = k;
      }
    } catch (e) {}
    return o.call(this, n, force);
  })(playBgm);
})();
