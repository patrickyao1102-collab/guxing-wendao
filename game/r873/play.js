// R873 · 第一章居室「叶孤星初修九曜剑典」地图内动画（Codex 交付 R873_九曜剑典突破动画，作者 12-18 同意接入）
// 接入点：index.html roomFix 里星旋说完「盘膝坐下……」之后的 starSea(5600, onLevel)。只在这一段换画面：
//   地图 tj_room、第一章（res_ch1）、居室还没修完（!res_fixed）时，starSea 改成在地图里播 240 帧（30fps，8 秒，单次）：
//   脚点 (828,612.8)，左上角 (628,422.8)，绘制 400×280 地图单位（帧图 1200×840，3 倍图），演出期间普通行走的叶孤星不画。
//   第 129 / 151 / 177 帧（4.300 / 5.033 / 5.900 秒）弹「突破 · 练气七重 / 八重 / 九重」（同 r135_h 居室打坐那套金色书法境界字 + 放大落定），
//   放在人物和星辉框的上方，不挡人物和星辉；onLevel 照旧回调三次（境界、属性数值一行不动）。播完停在盘坐睁眼那一帧，直到离开居室。
//   帧图只在进这段剧情时才开始下载（边下边播、播过的帧随手释放）；前 30 帧 4 秒内没到齐就退回原来的 r135_h 演出。
(() => {
  'use strict';
  const N = 240, FPS = 30, LV_F = [129, 151, 177], TXT = ['突破 · 练气七重', '突破 · 练气八重', '突破 · 练气九重'];
  const X0 = 628, Y0 = 422.8, BW = 400, BH = 280, FOOT = [828, 612.8];
  const url = i => 'r873/f/R873_' + String(i).padStart(3, '0') + '.webp?v=1';
  const F = () => (S.flags = S.flags || {});
  const ctxOk = () => world.mapName === 'tj_room' && F().res_ch1 && !F().res_fixed;
  const IM = new Array(N); let next = 0, inflight = 0, started = false, loadedTo = -1;
  const done = new Array(N).fill(false);
  function pump() {
    while (inflight < 6 && next < N) {
      const i = next++; const im = new Image(); inflight++; IM[i] = im;
      const fin = ok => { inflight--; done[i] = ok ? 1 : -1; while (loadedTo + 1 < N && done[loadedTo + 1]) loadedTo++; pump(); };
      im.onload = () => fin(true); im.onerror = () => fin(false); im.src = url(i);
    }
  }
  function preload() { if (started) return; started = true; pump(); }
  const ok = i => IM[i] && done[i] === 1 && IM[i].naturalWidth > 0;
  // 进居室（第一章还没修剑典）就开始下帧图；roomFix 前面还有好几句对白，够下完一大半
  if (typeof tileSetMap === 'function') { const o = tileSetMap; tileSetMap = function (name) { const r = o.apply(this, arguments); try { if (ctxOk()) preload(); } catch (e) {} return r; }; for (const k of Object.keys(o)) try { tileSetMap[k] = o[k]; } catch (e) {} }

  let P = null;   // 正在播 / 停在最后一帧：{ f, hold, map }
  // ---------- 叶孤星本人那一格换成动画帧（按脚底排序，和别的物件前后关系照旧） ----------
  if (typeof drawActorT === 'function') {
    const od = drawActorT;
    drawActorT = function (a) {
      if (!P || a !== world.player || world.mapName !== P.map) return od.apply(this, arguments);
      const im = IM[P.f]; if (!im || !(im.naturalWidth > 0)) return;
      ctx.save();
      const z = typeof AZ === 'function' ? AZ() : 1; if (z !== 1) { ctx.translate(a.x, a.y); ctx.scale(1 / z, 1 / z); ctx.translate(-a.x, -a.y); }   // 抵掉人物反向缩放：帧图按地图单位画，随地图一起缩放
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(im, X0, Y0, BW, BH); ctx.restore();
    };
    for (const k of Object.keys(od)) try { drawActorT[k] = od[k]; } catch (e) {}
  }
  // 离开居室就收掉最后一帧
  setInterval(() => { if (P && P.hold && world.mapName !== P.map) { P = null; for (let i = 0; i < N; i++) if (IM[i]) { IM[i].src = ''; IM[i] = null; } } }, 500);

  function textLayer(st) {
    return { t: 0, draw() {
      const f = st.txt; if (!f) return;
      const k = (performance.now() - f.t0) / 1000, cam = world.cam || { x: 0, y: 0 }, z = typeof VZ === 'function' ? VZ() : 1;
      const cx = (X0 + BW / 2 - cam.x) * z, top = (Y0 - cam.y) * z, bot = (Y0 + BH - cam.y) * z;
      const y = top > 110 ? top - 34 : Math.min(H - 70, bot + 56);
      const s = k < .16 ? 1.55 - .55 * (k / .16) : 1, a = Math.min(1, k / .08) * (f.last ? Math.max(0, Math.min(1, (2.4 - k) / .5)) : 1);
      if (a <= 0) return;
      ctx.save(); ctx.globalAlpha = a; ctx.translate(cx, y); ctx.scale(s, s);
      const g = ctx.createRadialGradient(0, 0, 4, 0, 0, 230); g.addColorStop(0, 'rgba(255,214,120,.30)'); g.addColorStop(1, 'rgba(255,214,120,0)');
      ctx.fillStyle = g; ctx.fillRect(-240, -70, 480, 140);
      ctx.font = `900 50px ${typeof BRUSH !== 'undefined' ? BRUSH : FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      if (typeof textOutline === 'function') textOutline(f.text, 0, 0, '#fff1b0', '#1a0600', 6); else { ctx.fillStyle = '#fff1b0'; ctx.fillText(f.text, 0, 0); }
      ctx.restore();
    } };
  }
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const frame = () => new Promise(r => (typeof nextFrame === 'function' ? nextFrame().then(r) : requestAnimationFrame(() => r())));
  (function hook(n) {
    if (typeof starSea !== 'function' || typeof S === 'undefined' || !S.overlay) { if ((n || 0) < 120) setTimeout(() => hook((n || 0) + 1), 250); return; }
    const prev = starSea;
    const mine = async function (ms, onLevel) {
      if (!ctxOk()) return prev.apply(this, arguments);
      preload();
      const tw = performance.now(); while (loadedTo < 30 && performance.now() - tw < 4000) await wait(80);
      if (loadedTo < 30) return prev.apply(this, arguments);
      const p = world.player, hud0 = S.hud, lock0 = world.locked, ft0 = typeof floatText === 'function' ? floatText : null;
      if (p) { p.x = FOOT[0]; p.y = FOOT[1]; p.moving = false; world.path = null; }
      S.hud = false; S.toast = null; world.locked = true;
      if (ft0) floatText = function () {};   // 调用方 onLevel 里飘的境界字不画（用上面那层「突破 · 练气×重」）
      const st = { txt: null }, layer = textLayer(st); S.overlay.push(layer);
      P = { f: 0, hold: false, map: world.mapName };
      let lv = 0, t0 = performance.now(), shown = 0;
      try {
        while (shown < N - 1) {
          let want = Math.min(N - 1, Math.floor((performance.now() - t0) / 1000 * FPS));
          if (want > loadedTo) { t0 += (performance.now() - t0) - loadedTo / FPS * 1000; want = loadedTo; }   // 帧还没到：停在已到的最后一帧，时钟跟着顺延
          if (want > shown) { for (let i = shown; i < want - 1; i++) if (IM[i]) { IM[i].src = ''; IM[i] = null; } shown = want; P.f = ok(shown) ? shown : P.f; }
          while (lv < 3 && shown >= LV_F[lv]) { st.txt = { text: TXT[lv], t0: performance.now(), last: lv === 2 }; lv++; try { onLevel && onLevel(lv); } catch (e) { console.error(e); } }
          if (typeof input !== 'undefined') input.tapped = null;
          await frame();
        }
        while (lv < 3) { lv++; try { onLevel && onLevel(lv); } catch (e) {} }
        const tEnd = performance.now(); while (performance.now() - tEnd < 600) { if (typeof input !== 'undefined') input.tapped = null; await frame(); }
      } finally {
        if (ft0) floatText = ft0;
        P.hold = true; P.f = N - 1; for (let i = 0; i < N - 1; i++) if (IM[i]) { IM[i].src = ''; IM[i] = null; }
        setTimeout(() => { const i = S.overlay.indexOf(layer); if (i >= 0) S.overlay.splice(i, 1); }, 1800);
        S.hud = hud0; world.locked = lock0;
      }
    };
    mine.__r873 = 1; starSea = mine;
    // r135_h / r99 也是轮询装的：被别人后包一层就重新套到最外面
    if (!hook.kept) { hook.kept = 1; let k = 0; const keep = setInterval(() => { k++; try { if (typeof starSea === 'function' && !starSea.__r873) hook(0); } catch (e) {} if (k > 120) clearInterval(keep); }, 1000); }
  })(0);
  window.R873 = { preload, state: () => ({ started, loadedTo, playing: !!P && !P.hold, hold: !!(P && P.hold), f: P && P.f }) };
})();
