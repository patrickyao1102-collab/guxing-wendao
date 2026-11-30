// ================= R535 · 手感与提示音（只进测试版）=================
// 作者 12-01 07:14：「完成任务那个音效好长好长……我点玉佩，咯楞咯楞一直响……搞一个声音就好了」
// 作者 12-01 07:19：「这个游戏很滑……走路的时候以及点东西的时候，没有按压感、质感」——不加脚步声（试过，难听）。
// 这个文件管两件事：
//   1) 提示音截短：jingle_levelup / jingle_win 现在实际放的是 bgm29 里 8～9 秒的长曲（bgm_music.js 换过去的）。
//      领奖、买东西、强化、交任务这些时刻只要「叮」一声：两段都截到开头 1.3～1.5 秒，最后 0.4 秒淡出。
//   2) 手感（测试面板「手感」开关，默认开）：镜头跟紧、起步停步过渡、点地落点波纹、点中人物/物件轻弹、对话按标点停顿、换句时框一沉。
(function () {
  if (typeof playSnd !== 'function' || typeof AUD === 'undefined') return;
  const KEY = 'r535_feel'; let ON = true; try { if (localStorage.getItem(KEY) === '0') ON = false; } catch (e) {}
  // 直接把解码好的那两段声音换成截短、带淡出的版本——不管哪个文件、哪层包装去放，听到的都是短的
  const CUT = { jingle_levelup: 1.3, jingle_win: 1.5 }, FADE = .4, done = {};
  function trim(n) { try { const b = AUD.buf && AUD.buf[n]; if (!b || done[n] === b) return; const len = Math.min(b.length, Math.round(CUT[n] * b.sampleRate)), fl = Math.round(FADE * b.sampleRate);
      const nb = AC.createBuffer(b.numberOfChannels, len, b.sampleRate);
      for (let c = 0; c < b.numberOfChannels; c++) { const src = b.getChannelData(c), dst = nb.getChannelData(c); for (let i = 0; i < len; i++) { const k = i > len - fl ? (len - i) / fl : 1; dst[i] = src[i] * k * k; } }
      AUD.buf[n] = nb; done[n] = nb; } catch (e) {} }
  setInterval(() => { if (typeof AC !== 'undefined' && AC) for (const n in CUT) trim(n); }, 1000);
  window.R535_XLQ = true;   // 星落流光贴图循环复用（index.html 里 R68 材质看这个标记）
  window.R535 = { get on() { return ON; }, set(v) { ON = !!v; try { localStorage.setItem(KEY, ON ? '1' : '0'); } catch (e) {} } };
})();

// ---------- 手机摇杆：推一半慢走（步频跟着慢）、镜头跟紧 ----------
(function () {
  if (typeof updateMap !== 'function' || typeof input === 'undefined') return;
  const on = () => !!(window.R535 && R535.on);
  // WALK_MUL 由 feel.js 每帧写（起步加速），这里在它外面再乘摇杆的推力档位
  let base = window.WALK_MUL || 1;
  try { Object.defineProperty(window, 'WALK_MUL', { configurable: true, get() { const j = on() && input.joy; return base * (j && j.m ? j.m : 1); }, set(v) { base = v; } }); } catch (e) {}
  updateMap = (o => function (dt) {
    try { const j = on() && input.joy; window.R535_PH = j && j.m ? (j.m < 1 ? .62 : 1) : 1; window.R535_CAM = on() && window.JOY ? 13 : 8; } catch (e) {}
    return o.apply(this, arguments);
  })(updateMap);
})();

// ---------- 初级星落：流光贴图在开战后空闲时先算好（出招那一刻不再现算）----------
// 作者 12-01：「初级版星落……真的很卡」。查到 R68 材质每颗流星、每颗星珠都按时间现算 512×160 / 192×192 逐像素贴图。
// index.html 里看到 R535_XLQ 就：贴图 10 张一循环、3 套种子（算过就复用）、「滤色」叠加换成显卡直做的「加亮」叠加、环上流光段数减到三分之一。
// 这里再在进战斗后趁空把那 60 来张贴图分批算好。
(function () {
  if (typeof startBattle !== 'function') return;
  let warmed = false;
  function warm() { const M = window.R68Material; if (warmed || !M || !M.blade || !(M.inspect && M.inspect().ready)) return; warmed = true;
    const c = document.createElement('canvas').getContext('2d'), jobs = [];
    for (let s = 0; s < 3; s++) for (let i = 0; i < 10; i++) { const t = i / 12; jobs.push(() => { M.blade(c, t, 0, 0, 40, 8, 0, 1, s); M.meteor(c, t, 0, 0, 40, 8, 0, 1, s); try { M.orb && M.orb(c, t, 0, 0, 6, 1, s); } catch (e) {} }); }
    const step = () => { const t0 = performance.now(); while (jobs.length && performance.now() - t0 < 6) { try { jobs.shift()(); } catch (e) {} } if (jobs.length) setTimeout(step, 30); }; setTimeout(step, 600); }
  startBattle = (o => function () { const r = o.apply(this, arguments); try { if (window.R535_XLQ) { if (window.R68Material && R68Material.preload) Promise.resolve(R68Material.preload()).then(warm).catch(() => {}); else warm(); } } catch (e) {} return r; })(startBattle);
})();
