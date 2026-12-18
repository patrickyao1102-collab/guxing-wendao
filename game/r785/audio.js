// R785 · 五招喊招与音效（小云雀生成）。霜甲、音障不挂新喊招，沿用原有喊招。
(() => {
  'use strict';
  if (!window.R785) return;
  const base = 'r785/audio/';
  const play = (f, vol) => {
    try {
      if (typeof AUD !== 'undefined' && AUD.muted) return;
      const a = new Audio(base + f); a.volume = vol; a.play().catch(() => {});
    } catch (e) {}
  };
  const A = window.R785.audio;
  const set = (k, vo, sfx) => {
    if (!A[k]) return;
    if (vo) A[k].voice = () => play(vo, .95);
    if (sfx) A[k].sfx = () => play(sfx, .75);
  };
  set('zhenyue785', 'vo_zhenyue.mp3', 'sfx_zhenyue.mp3');
  set('liuguang785', 'vo_liuguang.mp3', 'sfx_liuguang.mp3');
  set('dichen785', 'vo_dichen.mp3', 'sfx_dichen.mp3');
  set('shuangjia', null, 'sfx_shuangjia.mp3');
  set('yinzhang', null, 'sfx_yinzhang.mp3');
})();
