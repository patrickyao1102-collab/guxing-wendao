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
  try {
    const L = window.VOICE_LAB || (window.VOICE_LAB = []);
    for (const [n, d, f] of LX) L.push({ group: '林雪·雪落回春 喊招候选（小云雀 12-10）', name: n, desc: '“雪落，回春。” ' + d, src: D + f + '.mp3' });
    L.push({ group: '神乐·寂灭仙曲 统一音色补录（小云雀 12-10）', name: '现用（即梦旧版）', desc: '游戏里现在用的 lib_n_jm0，对比用', src: (window.BGM29 && BGM29.src) ? BGM29.src('lib_n_jm0') : 'lib29/n_jm0.mp4' });
    for (const [n, d, f] of SL) L.push({ group: '神乐·寂灭仙曲 统一音色补录（小云雀 12-10）', name: n, desc: '“九音录，寂灭仙曲！” ' + d, src: D + f + '.mp3' });
  } catch (e) {}
  window.R678_VO = { linxue_xueluohuichun: LX.map(x => D + x[2] + '.mp3'), shenle_ult: SL.map(x => D + x[2] + '.mp3') };
})();
