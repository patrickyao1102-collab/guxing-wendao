// ================= R678 · 新技能喊招候选（12-10 小云雀 Seed Audio 1.5，只进测试版）=================
// 林雪新秘传「雪落回春」：「雪落，回春。」温婉、轻、清冷。拿她现有定稿喊招（杀星 B + 群星 / 点星 / 冰心 / 大雪纷飞，都是杀星 1 号那一路音色）
//   拼成参考音频，小云雀一条录音里连念三遍（末尾多念一个「好。」防吞字，切掉），三条录音共 9 段，按音色和现有喊招接近程度挑了 6 条。
// 神乐「寂灭仙曲」：游戏里现在用的是 11 月即梦那条（lib_n_jm0），和她另外五招「统一音色版」（同一条小云雀视频切出）不是同一个声音。
//   用统一音色版五招拼参考音频补录「九音录，寂灭仙曲！」，两条录音 6 段，挑 4 条。
// 处理：去首尾空白；响度对齐各自现有喊招（林雪 -18.5 LUFS，神乐统一音色版约 -13 LUFS，峰值不过 -0.5 dB）。
// 现在只放进测试面板「声音测试」里试听，没接进战斗：作者挑好哪条后再接（雪落回春技能接好后按 slot 'linxue:<招式键>' 进 VOICE29；寂灭仙曲进 slot 'shenle:ult'）。
(function () {
  const D = 'r678vo/';
  const LX = [
    ['候选1', '轻声温婉（第一条录音·第1遍）· 音色最接近现有喊招', 'linxue_xueluohuichun_1'],
    ['候选2', '清冷，轻柔而坚定（第一条录音·第2遍）', 'linxue_xueluohuichun_2'],
    ['候选3', '温柔安抚（第一条录音·第3遍）', 'linxue_xueluohuichun_3'],
    ['候选4', '清冷而温柔（第三条录音·第2遍）', 'linxue_xueluohuichun_4'],
    ['候选5', '温婉轻柔，尾音微扬（第三条录音·第1遍，最短 1.6 秒）', 'linxue_xueluohuichun_5'],
    ['候选6', '清冷平静，一字一顿（第二条录音·第1遍）', 'linxue_xueluohuichun_6'],
  ];
  const SL = [
    ['候选1', '蓄力后清亮地喊出 · 音色最接近统一音色版五招', 'shenle_jimie_1'],
    ['候选2', '沉稳蓄力，后半句坚定有力', 'shenle_jimie_2'],
    ['候选3', '空灵而有气势', 'shenle_jimie_3'],
    ['候选4', '清亮，充满仙气（另一条录音）', 'shenle_jimie_4'],
  ];
  // 12-10 追加：神乐三个新技能，同样用统一音色版五招拼的参考音频，每招一条录音连念四遍（末尾「好。」切掉）
  // 12-10 再追加：作者定名「天籁」→「万籁归元」、「疾音」→「风弦」，按新名重录；另加「回魂引」（复活倒地队友）。旧名两组留着对比
  const NEW2 = [
    ['神乐·万籁归元 喊招候选（治疗大招）', '“九音录，万籁归元！”', [
      ['候选1', '庄重圣洁，温柔有力（照天籁候选1的情绪）', 'shenle_wanlai_1'],
      ['候选2', '庄重圣洁，后半句更舒展', 'shenle_wanlai_2'],
      ['候选3', '温柔而坚定，像在守护同伴', 'shenle_wanlai_3'],
      ['候选4', '庄重圣洁，气势恢宏', 'shenle_wanlai_4']]],
    ['神乐·风弦 喊招候选（加速辅助）', '“九音录，风弦！”', [
      ['候选1', '轻盈灵动，略带笑意（照疾音候选1的情绪）', 'shenle_fengxian_1'],
      ['候选2', '轻盈利落', 'shenle_fengxian_2'],
      ['候选3', '轻盈灵动，干脆有精神', 'shenle_fengxian_3'],
      ['候选4', '轻快，略带笑意', 'shenle_fengxian_4']]],
    ['神乐·回魂引 喊招候选（复活倒地队友）', '“九音录，回魂引！”', [
      ['候选1', '温柔而坚定，带一点急切 · 音色最接近统一音色版', 'shenle_huihun_1'],
      ['候选2', '急切地呼唤同伴', 'shenle_huihun_2'],
      ['候选3', '温柔坚定，像在安抚', 'shenle_huihun_3'],
      ['候选4', '坚定有力，带着呼唤', 'shenle_huihun_4']]],
  ];
  const NEW = [
    ['神乐·天籁（旧名，已改为万籁归元）', '“九音录，天籁！”', [
      ['候选1', '庄重圣洁，温柔有力 · 音色最接近统一音色版', 'shenle_tianlai_1'],
      ['候选2', '宏大舒展，充满仙气', 'shenle_tianlai_2'],
      ['候选3', '温柔而坚定，像在守护同伴', 'shenle_tianlai_3'],
      ['候选4', '明亮有力，气势恢宏', 'shenle_tianlai_4']]],
    ['神乐·疾音（旧名，已改为风弦）', '“九音录，疾音！”', [
      ['候选1', '轻盈灵动，略带笑意 · 音色最接近统一音色版', 'shenle_jiyin_1'],
      ['候选2', '轻快利落', 'shenle_jiyin_2'],
      ['候选3', '短促果断', 'shenle_jiyin_3'],
      ['候选4', '干脆有精神', 'shenle_jiyin_4']]],
    ['神乐·心弦替命 喊招候选（替队友挡致死一击）', '“心弦，替命！”', [
      ['候选1', '坚定，带一点决绝', 'shenle_timing_1'],
      ['候选2', '决然有力', 'shenle_timing_2'],
      ['候选3', '平静而决绝，像早已下定决心', 'shenle_timing_3'],
      ['候选4', '压低声音，毫不犹豫', 'shenle_timing_4']]],
  ];
  // 12-10 再追加：殷无赦两句新台词（r666 的 ywsm_hint7 / ywsm_precap），参考音频 ref_yinwushe（人形帝王声线），每句一条录音连念四遍（末尾「好。」切掉）。
  //   文件在 r657/vo/<台词id>_c1..c4.mp3；游戏里默认用候选 1（复制成 r657/vo/<台词id>.mp3，登记在 r657_bossaudio.js DATA）。响度：七剑暗示约 -18.5 LUFS（同 yws_* 平均），超时跪下约 -16.5（同 ywsm_rage 那几句怒吼）。
  const YWS2 = [
    ['殷无赦·七剑暗示 配音候选', '“七剑，皆是朕所赐。你们镇得住几把，到头来，便要还朕几分。”', 'ywsm_hint7', [
      ['候选1（游戏默认）', '缓慢，意味深长，后半句带一丝讥诮'],
      ['候选2', '平静傲然，一字一顿，末尾轻轻落下带嘲弄'],
      ['候选3', '低沉缓慢，居高临下地提点'],
      ['候选4', '慢条斯理，玩味讥诮，语调起伏最大']]],
    ['殷无赦·超时跪下 配音候选', '“朕没工夫陪你们耗。这朝——不审了，都给朕跪下！”', 'ywsm_precap', [
      ['候选1（游戏默认）', '前半句冷淡不耐烦，后半句怒吼（收着，怒意最轻）'],
      ['候选2', '先厌倦冷笑，越说越怒，最后咆哮'],
      ['候选3', '压着火气，最后暴喝（爆发最猛）'],
      ['候选4', '冷冷开口，突然翻脸暴怒（前冷后爆，反差最大）']]],
  ];
  try { const L = window.VOICE_LAB || (window.VOICE_LAB = []);
    for (const [g, line, id, arr] of YWS2) arr.forEach(([n, d], i) => L.push({ group: g + '（小云雀 12-10）', name: n, desc: line + ' ' + d, src: 'r657/vo/' + id + '_c' + (i + 1) + '.mp3' })); } catch (e) {}
  try {
    const L = window.VOICE_LAB || (window.VOICE_LAB = []);
    for (const [g, line, arr] of NEW2.concat(NEW)) for (const [n, d, f] of arr) L.push({ group: g + '（小云雀 12-10）', name: n, desc: line + ' ' + d, src: D + f + '.mp3' });
    for (const [n, d, f] of LX) L.push({ group: '林雪·雪落回春 喊招候选（小云雀 12-10）', name: n, desc: '“雪落，回春。” ' + d, src: D + f + '.mp3' });
    L.push({ group: '神乐·寂灭仙曲 统一音色补录（小云雀 12-10）', name: '现用（即梦旧版）', desc: '游戏里现在用的 lib_n_jm0，对比用', src: (window.BGM29 && BGM29.src) ? BGM29.src('lib_n_jm0') : 'lib29/n_jm0.mp4' });
    for (const [n, d, f] of SL) L.push({ group: '神乐·寂灭仙曲 统一音色补录（小云雀 12-10）', name: n, desc: '“九音录，寂灭仙曲！” ' + d, src: D + f + '.mp3' });
  } catch (e) {}
  window.R678_VO = { linxue_xueluohuichun: LX.map(x => D + x[2] + '.mp3'), shenle_ult: SL.map(x => D + x[2] + '.mp3'),
    shenle_tianlai: NEW[0][2].map(x => D + x[2] + '.mp3'), shenle_jiyin: NEW[1][2].map(x => D + x[2] + '.mp3'), shenle_timing: NEW[2][2].map(x => D + x[2] + '.mp3'),
    shenle_wanlai: NEW2[0][2].map(x => D + x[2] + '.mp3'), shenle_fengxian: NEW2[1][2].map(x => D + x[2] + '.mp3'), shenle_huihun: NEW2[2][2].map(x => D + x[2] + '.mp3'),
    ywsm_hint7: [1, 2, 3, 4].map(i => 'r657/vo/ywsm_hint7_c' + i + '.mp3'), ywsm_precap: [1, 2, 3, 4].map(i => 'r657/vo/ywsm_precap_c' + i + '.mp3') };
})();
