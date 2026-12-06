// ================= R493 · 万妖塔一层故事：故事画换成小云雀动画短片（只进测试版）=================
// 作者 11-29 06:02：打完首领放的故事画「人难看」，改成小云雀生成视频，「就像阿燕、阿车那样去做」；先只做一层（绛蘅）。
// 片子：小云雀 Seedance 2.0 Fast VIP，720P、16:9、每段 5 秒，每段出两版挑一版；转成 H.264 1280×720、CRF 26、无音轨，放在 r493/f1_k.mp4（k = 故事画第几张，1～7）。
// 做法：不动 R422 的放映流程。R422 每句旁白先 show(画) 再 say(话)——这里把 say 包一层：认出是一层故事里的哪一句，
//       那一句配的画 k 有片子，就在 R422 那一层上面再盖一层，把片子画上去（静音放，放完停在最后一帧）。
//       片子还没下好（readyState 不够）时不画，底下照旧是那张故事画；下好了 0.7 秒交叉淡入。
//       卷轴画像那几句（'s'）片子淡出，露出 R422 自己画的卷轴；null（不换画）那几句片子停着不动。
//       旁白字幕照旧在最下面（对话框在 S.overlay 之后画），点屏幕照旧下一句。没有片子的画照旧用画。
(function () {
  if (typeof S === 'undefined' || typeof ctx === 'undefined' || !window.TOWER_STORY || typeof say !== 'function') return;
  const FLOOR = 1, NV = 7;                       // 目前只有一层；以后别的层有了片子，把这里改成表
  const SRC = k => 'r493/f1_' + k + '.mp4?v=1';
  const VID = {};                                // k → <video>
  function vid(k) {
    let v = VID[k]; if (v) return v;
    v = VID[k] = document.createElement('video');
    v.muted = true; v.defaultMuted = true; v.setAttribute('muted', ''); v.playsInline = true; v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', '');
    v.preload = 'auto'; v.loop = false; v.src = SRC(k);
    v.addEventListener('error', () => { v._bad = true; });   // 片子拉不下来就当没有，照旧用画
    try { v.load(); } catch (e) {}
    return v;
  }
  const preload = () => { for (let k = 1; k <= NV; k++) vid(k); };
  // ---------- 认句子：这一句配的是第几张画 ----------
  function lineK(who, text) {
    const L = TOWER_STORY.STORY && TOWER_STORY.STORY[FLOOR]; if (!L) return undefined;
    for (let i = 0; i < L.length; i++) if (L[i][2] === text && (L[i][1] || '') === (who || '')) return L[i][0];   // 数字 / 's' / null
    return undefined;   // 不是一层故事里的话
  }
  // ---------- 放映层 ----------
  const ST = { on: false, cur: null, prev: null, host: null };   // cur/prev = { v, t0 }；host = R422 的放映层（它被拿掉了，说明故事放完）
  const findHost = () => S.overlay.find(o => o && o !== layer && o.draw && /V\.prev/.test(String(o.draw)));
  function ready(v) { return v && !v._bad && v.readyState >= 2 && v.videoWidth > 0; }
  function alphaOf(s, now) { if (!s) return 0; if (!s.tIn && ready(s.v)) s.tIn = now; return s.tIn ? Math.min(1, (now - s.tIn) / 700) : 0; }
  function draw1(v, a) { if (a <= 0) return; ctx.save(); ctx.globalAlpha = a; try { ctx.drawImage(v, 0, 0, 1280, 720); } catch (e) {} ctx.restore(); }
  const layer = { draw() {
    if (!ST.on) return;
    if (!ST.host || !S.overlay.includes(ST.host)) { stop(); return; }   // R422 收场了，跟着收
    const now = performance.now();
    const aC = alphaOf(ST.cur, now);
    if (ST.prev) {   // 上一段片子：0.7 秒淡出
      const pa = 1 - Math.min(1, (now - ST.prev.out) / 700);
      if (pa <= 0) { try { ST.prev.v.pause(); } catch (e) {} ST.prev = null; }
      else draw1(ST.prev.v, pa * (ST.prev.a || 1));
    }
    if (ST.cur) { if (ST.cur.tIn && !ST.cur.started) { ST.cur.started = true; try { ST.cur.v.currentTime = 0; const p = ST.cur.v.play(); if (p && p.catch) p.catch(() => {}); } catch (e) {} }
      ST.cur.a = aC; draw1(ST.cur.v, aC); }
    if ((ST.cur && aC > 0) || ST.prev) {   // 跟 R422 一样，底下压一道暗，字幕看得清
      const g = ctx.createLinearGradient(0, 480, 0, 720); g.addColorStop(0, 'rgba(5,6,8,0)'); g.addColorStop(1, 'rgba(5,6,8,.85)');
      ctx.save(); ctx.globalAlpha = Math.max(aC, ST.prev ? (ST.prev.a || 1) : 0); ctx.fillStyle = g; ctx.fillRect(0, 480, 1280, 240); ctx.restore(); }
  } };
  function start() {
    preload(); ST.on = true; ST.cur = null; ST.prev = null; ST.host = findHost();
    if (!S.overlay.includes(layer)) S.overlay.push(layer);   // 推在 R422 那一层后面 → 画在它上面、对话框下面
  }
  function stop() {
    ST.on = false; for (const s of [ST.cur, ST.prev]) if (s) try { s.v.pause(); } catch (e) {}
    ST.cur = null; ST.prev = null; ST.host = null;
    const i = S.overlay.indexOf(layer); if (i >= 0) S.overlay.splice(i, 1);
  }
  function onLine(k) {
    if (!ST.on || !ST.host || !S.overlay.includes(ST.host)) start();
    if (k === null) return;                                    // 不换画：片子停在原处
    const v = typeof k === 'number' && k >= 1 && k <= NV && !(window.R599_NOVID && R599_NOVID(k)) ? vid(k) : null;   // r599b（12-04）：第 3、4 句的短片还是妇人绣鞋，字和画已改成女修断剑——先不放这两段片子，露出新画
    if (ST.cur && ST.cur.v === v) return;
    if (ST.cur) { if (ST.prev) try { ST.prev.v.pause(); } catch (e) {}
      ST.prev = ST.cur; ST.prev.out = performance.now(); }   // 旧片子 0.7 秒淡出，露出 R422 换上的那张画（新片子好了再盖上来；早就下好的话两边同时交叉）
    if (v && !v._bad) { try { v.pause(); if (v.currentTime > 0) v.currentTime = 0; } catch (e) {} }   // 图卷里重看：从头放
    ST.cur = v && !v._bad ? { v, t0: performance.now() } : null;
  }
  // ---------- 挂钩 ----------
  say = (orig => function (who, text) { try { const k = lineK(who, text); if (k !== undefined) onLine(k); } catch (e) {} return orig.apply(this, arguments); })(say);
  // 打完首领从 R421 调 TOWER_STORY.play(1, …)：先把片子要来（黑场淡出那一下就开始下），图卷里重看走的是 R422 自己的 play，第一句时再要
  try { const T = window.TOWER_STORY; T.play = (orig => function (n) { try { if (n === FLOOR) preload(); } catch (e) {} return orig.apply(this, arguments); })(T.play); } catch (e) {}
  window.R493 = { preload, stop, VID };
})();
