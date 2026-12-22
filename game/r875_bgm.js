// R875（12-19 作者选曲）：小云雀 Seed Audio 1.5 新配乐
//  · 星湖（tj_yj_b）和四象剑坪（tj_yj_c）都用「星湖 01」（夜色星亭，箫与钢琴，后段弦乐推起）
//  · 青阳镇（qy_town）改用「四象剑坪 08」（箫笛交替配弦乐断奏）
//  · 松风林道（tj_xiashan）用「藏经阁 07」（二胡配钢琴）；藏经阁一层不动
(function () {
  if (typeof playBgm !== 'function') return;
  const G = '地图配乐（小云雀 12-19）';
  try { if (window.BGM_LIB) { if (BGM_LIB.groups && !BGM_LIB.groups.includes(G)) BGM_LIB.groups.push(G);
    BGM_LIB.tracks.lib_r875_xh01 = { no: '星湖01', name: '夜色星亭', group: G, kind: 'bgm', file: 'r875m/xinghu01.mp3', vol: .7, desc: '小云雀 Seed Audio 1.5 · 星湖 / 四象剑坪', dur: 100 };
    BGM_LIB.tracks.lib_r875_lib07 = { no: '藏经阁07', name: '二胡钢琴', group: G, kind: 'bgm', file: 'r875m/library07.mp3', vol: .7, desc: '小云雀 Seed Audio 1.5 · 松风林道', dur: 100 };
    BGM_LIB.tracks.lib_r1228_cjg = { no: '藏经阁', name: '结案·轻松（藏经阁）', group: G, kind: 'bgm', file: 'r227/case_jiean.mp3', vol: .68, desc: '作者 12-20：藏经阁除第一夜外都放这首（同 r227 结案·轻松，单独登记免得被支线配乐收回）', dur: 61 };
    BGM_LIB.tracks.lib_r875_qy08 = { no: '剑坪08', name: '箫笛剑舞', group: G, kind: 'bgm', file: 'r875m/qytown_sx08.mp3', vol: .7, desc: '小云雀 Seed Audio 1.5 · 青阳镇', dur: 100 }; } } catch (e) {}
  const FIGHT = n => { try { const T = (window.BGM29 && BGM29.T) || {}; return n === T.battle || n === T.boss || n === 'bgm_battle' || n === 'bgm_boss' || (typeof battle !== 'undefined' && !!battle); } catch (e) { return false; } };
  function want(m) {
    // 作者 12-20 07:59：星湖、四象剑坪、新做的外门弟子院（生活区各图）都用星湖这首「夜色星亭」（居家感）
    if (m === 'tj_yj_b' || m === 'tj_yj_c' || /^tj_life_/.test(m)) return 'lib_r875_xh01';
    // 作者 12-23 04:26：藏经阁不换新曲子了，用回以前那首（12-20 换成的「结案·轻松」撤下；走到叶擎苍那边会突然响起来）
    if (m === 'qy_town') return 'lib_r875_qy08';
    if (m === 'tj_xiashan') return 'lib_r875_lib07';   // 12-19 作者：松风林道用「藏经阁 07」；藏经阁一层保持原来的曲子
    return null;
  }
  // 12-23：换图时选曲子是在地图名换掉之前叫的，按旧图名挑会把旧图的专属曲子在新图开头放出来 → 换图途中按要去的那张图挑
  let NEXT = '';
  const going = f => function (name) { const was = NEXT; NEXT = typeof name === 'string' ? name : was; try { return f.apply(this, arguments); } finally { NEXT = was; } };
  if (typeof setMap === 'function') setMap = going(setMap);
  if (typeof tileSetMap === 'function') { const o = tileSetMap; tileSetMap = going(o); for (const k of Object.keys(o)) try { tileSetMap[k] = o[k]; } catch (e) {} }
  playBgm = (o => function (n, force) {
    try {
      const m = NEXT || (typeof world !== 'undefined' && world.mapName) || '', k = want(m);
      if (k && !FIGHT(n) && window.BGM_LIB && BGM_LIB.tracks[k] && /^(bgm_shanmen|bgm_sect_fenglin|lib_xyq_cy13|lib_xm2|bgm_town_xiyue|bgm_town_jiyue|bgm29_yunjianxing)$/.test(n)) {
        if (AUD.bgmName === k && AUD.bgm && !force) return;
        if (window.BGM29 && BGM29.play) { BGM29.play(k); return; }
        n = k;
      }
    } catch (e) {}
    return o.call(this, n, force);
  })(playBgm);
})();
