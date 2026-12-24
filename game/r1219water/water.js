// ================= R1219 · 后山瀑布 / 溪流环境声（12-19 作者：「天剑宗后山瀑布流水的声音怎么没有」）=================
// 声音：小云雀 Seed Audio 1.5 生成（不合成、不用网上素材），两条循环：
//   near.mp3 = 候选 01「近处飞瀑落入清潭」；far.mp3 = 候选 02「山间溪流潺潺、远处隐约瀑布」。首尾 2.5 秒交叉淡化做成无缝循环。
// 做法：进后山崖顶（tj_houshan）/ 星湖（tj_yj_b）就开始循环播放；每 0.15 秒按叶孤星离各瀑布的距离算音量——
//   近瀑那条：离瀑布越近越大，走远就淡下去；溪流那条：全图一直有一层很轻的底，靠近水潭 / 溪口稍大。
//   最大音量压在背景乐之下（背景乐约 -23 LUFS，水声最近处约 -27 LUFS）；对白、配音不受影响。
//   离开地图、进战斗、切到后台、静音时淡出停掉；走 AUD.sfxGain，所以跟着游戏的音效音量 / 静音走。
// 坐标：地图逻辑像素（和 r768hs / r871 的数据同一套，world.player.x / y 也是这一套）。
// 关掉：网址加 ?water1219off
(function () {
  'use strict';
  if (/[?&]water1219off\b/.test(location.search)) return;
  const DIR = 'r1219water/', V = '?v=1';
  const NEAR_MAX = .5, FAR_BASE = .16, FAR_MAX = .3;
  // 每张图：near = 瀑布点 [x, y, 满音量半径 r, 衰减距离 R, 权重 w]；far = 水潭 / 溪流点（同格式）
  const MAPS = {
    tj_houshan: {   // 后山崖顶 2462×1847：三叠溪瀑
      near: [[1340, 380, 230, 820, 1], [1320, 640, 200, 700, .85], [1110, 360, 140, 700, .85],   // 主瀑（上）、瀑下深潭、主瀑西侧那几道（挨着四象台）
        [1220, 1140, 170, 640, .8],                                    // 听泉桥下的中瀑
        [1920, 470, 120, 520, .6],                                     // 东边崖洞旁的小瀑
        [230, 1560, 190, 640, .75], [220, 910, 90, 420, .45],          // 西南下瀑、西边小瀑
        [2000, 1480, 130, 520, .55]],                                  // 东南崖下瀑
      far: [[650, 1330, 320, 900, 1], [1320, 700, 300, 900, .8], [1100, 1200, 200, 700, .7]] },
    tj_yj_b: {      // 星湖 1894×1066：松崖双瀑
      near: [[465, 90, 150, 620, 1], [80, 745, 120, 520, .8]],
      far: [[700, 500, 380, 900, 1], [480, 230, 200, 700, .8]] },
  };
  // 玄天城东边那条河（12-24 作者：「河水是流动的，要有水声」）：只放溪流那条；离水面约 500 像素开始隐约听见，越近越清楚，最响也压在配乐和人声底下；走远、进屋、开打就停
  MAPS.xt_city = { on: () => !!(window.R504 && R504.cur && R504.cur()), base: 0, max: .24, near: [], far: Array.from({ length: 30 }, (_, i) => [4862, i * 120, 190, 500, 1]) };
  const BUF = {}, PEND = {};
  const ok = () => typeof AUD !== 'undefined' && !AUD.muted && typeof AC !== 'undefined' && AC && AUD.mode === 'webaudio' && AUD.sfxGain && AC.state !== 'closed';
  function buf(f) { if (BUF[f]) return Promise.resolve(BUF[f]); if (!PEND[f]) PEND[f] = fetch(DIR + f + '.mp3' + V).then(r => r.arrayBuffer()).then(b => new Promise((res, rej) => AC.decodeAudioData(b, res, rej))).then(b => (BUF[f] = b)).catch(() => { PEND[f] = null; return null; }); return PEND[f]; }
  function start(f, vol) {
    const h = { stopped: false, src: null, g: null, want: vol };
    buf(f).then(b => { if (!b || h.stopped || !ok()) { h.stopped = true; return; }
      const s = AC.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .06; s.loopEnd = Math.max(1, b.duration - .06);   // 去掉 mp3 编码首尾空白
      const g = AC.createGain(); g.gain.setValueAtTime(0, AC.currentTime); g.gain.linearRampToValueAtTime(h.want, AC.currentTime + 1.2);
      s.connect(g); g.connect(AUD.sfxGain); s.start(0, .06 + Math.random() * 10); h.src = s; h.g = g; });
    h.stop = (fade = .8) => { h.stopped = true; try { if (h.g && h.src) { const t = AC.currentTime; h.g.gain.cancelScheduledValues(t); h.g.gain.setValueAtTime(h.g.gain.value, t); h.g.gain.linearRampToValueAtTime(0, t + fade); h.src.stop(t + fade + .05); } } catch (e) {} };
    h.vol = v => { h.want = v; try { if (h.g) h.g.gain.setTargetAtTime(v, AC.currentTime, .25); } catch (e) {} };
    return h;
  }
  const fall = (d, r, R) => d <= r ? 1 : Math.pow(Math.max(0, 1 - (d - r) / R), 1.6);
  const level = (pts, px, py) => { let m = 0, dn = 1e9; for (const [x, y, r, R, w] of pts) { const d = Math.hypot(px - x, py - y); dn = Math.min(dn, d); m = Math.max(m, w * fall(d, r, R)); } return [m, dn]; };
  let cur = null, near = null, far = null, retry = 0;
  const st = window.R1219WATER = { MAPS, map: null, near: 0, far: 0, dist: 0, px: 0, py: 0, playing: false };
  function stopAll(fade) { if (near) near.stop(fade); if (far) far.stop(fade); near = far = null; cur = null; st.playing = false; }
  function tick() {
    try {
      const m = (typeof world !== 'undefined' && world) ? world.mapName : null, def = MAPS[m];
      const inBattle = typeof battle !== 'undefined' && !!battle;
      if (!def || (def.on && !def.on()) || inBattle || document.hidden || !ok() || !world.player) { if (near || far) stopAll(inBattle ? 1.2 : .6); st.map = m; return; }
      const px = world.player.x, py = world.player.y;
      const [ln, dn] = level(def.near, px, py), [lf] = level(def.far, px, py);
      const vn = +(NEAR_MAX * ln).toFixed(3), fb = def.base == null ? FAR_BASE : def.base, fm = def.max == null ? FAR_MAX : def.max, vf = +(fb + (fm - fb) * lf).toFixed(3);
      if (def.base === 0 && vf < .003) { if (near || far) stopAll(1.2); Object.assign(st, { map: m, near: 0, far: 0, dist: Math.round(dn), px: Math.round(px), py: Math.round(py), playing: false }); return; }   // 离河还远：不下载也不放
      if (cur !== m) { stopAll(.6); cur = m; near = def.near.length ? start('near', vn) : null; far = start('far', vf); }
      if (((near && near.stopped && !near.src) || (far && far.stopped && !far.src)) && performance.now() - retry > 3000) {   // 加载失败 / 音频刚解锁：3 秒重试一次
        retry = performance.now(); if (near && near.stopped) near = start('near', vn); if (far && far.stopped) far = start('far', vf); }
      near && near.vol(vn); far && far.vol(vf);
      Object.assign(st, { map: m, near: vn, far: vf, dist: Math.round(dn), px: Math.round(px), py: Math.round(py), playing: true });
    } catch (e) {}
  }
  setInterval(tick, 150);
  window.addEventListener('pointerdown', () => setTimeout(tick, 60), { capture: true });
  try { const L = window.VOICE_LAB || (window.VOICE_LAB = []);
    L.push({ group: '后山瀑布水声 · 小云雀（12-19）', name: '近处瀑布（循环）', desc: '后山崖顶 / 星湖，靠近瀑布变大', src: DIR + 'near.mp3' + V },
      { group: '后山瀑布水声 · 小云雀（12-19）', name: '山间溪流（循环）', desc: '全图一层很轻的底，靠近水潭稍大', src: DIR + 'far.mp3' + V }); } catch (e) {}
})();
