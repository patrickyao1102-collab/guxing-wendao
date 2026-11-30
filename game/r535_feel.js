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

// ---------- 点下去有回应：落点泛一圈、点中的人/物轻轻一弹；对话按标点停一停、换句时框一沉 ----------
(function () {
  if (typeof updateMap !== 'function' || typeof updateDialog !== 'function' || typeof drawActorT !== 'function') return;
  const on = () => !!(window.R535 && R535.on), now = () => performance.now();
  const RIP = window.__R535RIP = [];   // 世界坐标的落点波纹
  // 每帧看一眼：目的地 / 要去说话的人变了，就是刚点了一下（地图有两套移动代码，这样两套都能接住）
  let wt0 = null, pd0 = null;
  const watch = () => { try { const wt = world.walkTarget, pd = world.pending; if (on()) { if (wt && wt !== wt0) RIP.push({ x: wt.x, y: wt.y, t0: now() }); if (pd && pd !== pd0 && pd.type === 'npc' && pd.a) pd.a._r535sq = now(); } wt0 = wt; pd0 = pd; } catch (e) {} };
  // 直接点在身边的人身上（不用走过去）也要弹一下
  if (typeof doInteract === 'function') doInteract = (o => function (h) { try { if (on() && h && h.type === 'npc' && h.a) h.a._r535sq = now(); } catch (e) {} return o.apply(this, arguments); })(doInteract);
  const drawRip = () => { try { watch(); if (!on() || !RIP.length || S.scene !== drawMap || !world.map) return; const cam = world.cam || { x: 0, y: 0 }, z = typeof VZ === 'function' ? VZ() : 1, t = now();
      for (let i = RIP.length - 1; i >= 0; i--) { const q = RIP[i], k = (t - q.t0) / 380; if (k >= 1) { RIP.splice(i, 1); continue; }
        const x = (q.x - cam.x) * z, y = (q.y - cam.y) * z, e = 1 - (1 - k) * (1 - k);
        ctx.save(); ctx.globalAlpha = Math.min(1, (1 - k) * 1.2); ctx.strokeStyle = '#fff6d6'; ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 3; ctx.lineWidth = 3.4 * (1 - k) + .8; ctx.beginPath(); ctx.ellipse(x, y, (8 + 22 * e) * z, (3.5 + 9 * e) * z, 0, 0, 7); ctx.stroke();
        ctx.globalAlpha = (1 - k) * .35; ctx.fillStyle = '#fff2c4'; ctx.beginPath(); ctx.ellipse(x, y, 6 * z * (1 - k * .5), 2.6 * z * (1 - k * .5), 0, 0, 7); ctx.fill(); ctx.restore(); }
    } catch (e) {} };
  // 画在地图 HUD 这一层的最前面（盖在地图上、压在按钮下）——放进 S.overlay 会被后面几层整屏的东西盖住
  if (typeof drawMapHud === 'function') drawMapHud = (o => function () { drawRip(); return o.apply(this, arguments); })(drawMapHud);
  // 被点中的人：脚底不动，往下一压再弹回（0.22 秒）
  drawActorT = (o => function (a, t) { try { if (on() && a && a._r535sq) { const k = (now() - a._r535sq) / 220; if (k < 1) { const s = 1 - .07 * Math.sin(k * Math.PI) * (1 - k * .4), w = 1 + .045 * Math.sin(k * Math.PI);
        ctx.save(); ctx.translate(a.x, a.y); ctx.scale(w, s); ctx.translate(-a.x, -a.y); try { return o.apply(this, arguments); } finally { ctx.restore(); } } else a._r535sq = 0; } } catch (e) {} return o.apply(this, arguments); })(drawActorT);

  // 对话：句号、问号、叹号、省略号后停一下，逗号后停一小下；字没出完时点一下只补全字；换句后 0.12 秒内的点击不算（防连点直接飞过去）
  const LONG = new Set(['。', '！', '？', '…', '」']), SHORT = new Set(['，', '、', '；', '：', '—']);
  let hold = 0, holdAt = -1, cur = null, born = 0, doneAt = 0, sink = 0;
  updateDialog = (o => function (dt) {
    if (!on() || !dialog) return o.apply(this, arguments);
    const d = dialog, t = now(); if (d !== cur) { cur = d; born = t; hold = 0; holdAt = -1; doneAt = 0; }
    const chars = [...d.text], total = chars.length, i = Math.floor(d.shown);
    // 连点保护
    if (input.tapped && (t - born < 120 || (doneAt && t - doneAt < 110))) { input.tapped = null; }
    if (d.shown < total && i > 0 && i !== holdAt) { const c = chars[i - 1]; if (LONG.has(c) && !LONG.has(chars[i] || '')) { hold = t + 120; holdAt = i; } else if (SHORT.has(c) && !SHORT.has(chars[i] || '')) { hold = t + 40; holdAt = i; } }
    const wasDone = d.shown >= total, r = o.call(this, t < hold && !input.tapped ? 0 : dt);
    if (dialog === d && !wasDone && d.shown >= total) doneAt = t;
    if (dialog !== d) sink = t;   // 这一下换句 / 关掉了
    return r; })(updateDialog);
  if (typeof drawDialog === 'function') drawDialog = (o => function () { try { if (on() && dialog && sink) { const k = (now() - sink) / 140; if (k < 1) { ctx.save(); ctx.translate(0, 3 * Math.sin(k * Math.PI)); try { return o.apply(this, arguments); } finally { ctx.restore(); } } } } catch (e) {} return o.apply(this, arguments); })(drawDialog);
})();

// ---------- 测试面板：手感开关 ----------
try { const add = () => { const p = document.getElementById('dbgPanel'); if (!p || p.querySelector('[data-r535]')) return; const h = document.createElement('h4'); h.textContent = '12-01 · 手感（R535）'; h.setAttribute('data-r535', '1');
    const row = document.createElement('div'); row.className = 'row'; const b = document.createElement('button'); const lab = () => { b.textContent = '手感改进：' + (R535.on ? '开（点一下关掉对比）' : '关（点一下打开）'); }; lab(); b.onclick = () => { R535.set(!R535.on); lab(); }; row.appendChild(b); p.appendChild(h); p.appendChild(row); };
  if (document.getElementById('dbgPanel')) add(); else { const mo = new MutationObserver(() => { if (document.getElementById('dbgPanel')) { add(); mo.disconnect(); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}
