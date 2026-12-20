// ================= R1230 · 剑炉开炉特效（Codex R942 手绘逐帧，作者 12-20：打造要有 1～1.5 秒特效——炉火燃烧 → 阵盘旋转收拢像机关打开 → 发光 → 出成品）=================
// 五行 / 七星 / 八卦各一套 30 帧（24fps，1.25 秒），普通 Alpha 叠在阵盘上（R942 说明：与 R929 阵盘同框，阵盘外径 1248 ↔ 游戏阵盘 DISC）。
// 第 9 帧起垫 R929「乌木素底」盖住原阵位，特效完再用 0.35 秒淡回原阵盘；成品（盘中图标 + 下方名字 / 词条）第 22 帧起才露出来。
// 打造那一下原本代码画的光爆（K.burst）不再放，交给手绘帧。
(() => {
  const K = window.R394 && R394.K, R = window.R813;
  if (!K || !R || !R.board || window.R1230FX) return;
  const UI = K.UI, FPS = 24, N = 30, SHOW = 21 / FPS * 1000, END = N / FPS * 1000, FADE = 350, V = '?v=2';
  const IM = {}; let base = null;
  const img = src => { const im = new Image(); im.src = src; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (e) {} return im; };
  const load = m => { if (IM[m]) return; IM[m] = []; for (let i = 1; i <= N; i++) IM[m].push(img('r1230fx/m' + m + '/' + String(i).padStart(2, '0') + '.webp' + V)); if (!base) base = img('r1230fx/base.webp' + V); };
  const ok = im => im && im.complete && im.naturalWidth > 0;
  let fx = null;
  const board0 = R.board;
  R.board = function (now, a) {
    const m = UI.method || 0; load(m);
    const res = UI.res;
    // 新出炉：先把成品收起来（盘中图标、下方名字都不画），第 22 帧再放回去
    if (res && !res._r1230 && performance.now() - res.t < 400) { res._r1230 = 1; fx = { t0: res.t, m, res }; UI.res = null; }
    if (fx) {
      const el = now - fx.t0;
      if (el >= SHOW && !fx.back) { fx.back = 1; if (!UI.res) { fx.res.t = fx.t0 + SHOW; UI.res = fx.res; } }
      if (el > END + FADE || (fx.back && UI.res !== fx.res)) fx = null;
    }
    const r = board0.apply(this, arguments);
    if (!fx) return r;
    const el = now - fx.t0, f = Math.floor(el / 1000 * FPS);
    const S2 = K.DISC * 1280 / 1248, x = K.CX - S2 / 2, y = K.CY - S2 / 2;
    ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    if (f >= 8 && ok(base)) { ctx.globalAlpha = el > END ? Math.max(0, 1 - (el - END) / FADE) : 1; ctx.drawImage(base, x, y, S2, S2); ctx.globalAlpha = 1; }
    if (el >= SHOW && UI.res && el <= END) { try { const k = Math.min(1, (el - SHOW) / 220), sc = 1 + (1 - k) * .5; ctx.globalAlpha = k; itemIcon(UI.res.id, K.CX, K.CY, (K.CORE_R - 7) * sc); ctx.globalAlpha = 1; } catch (e) {} }
    else if (el > END && UI.res) { try { ctx.globalAlpha = Math.max(0, 1 - (el - END) / FADE); itemIcon(UI.res.id, K.CX, K.CY, K.CORE_R - 7); ctx.globalAlpha = 1; } catch (e) {} }
    const fr = f < N && IM[fx.m][f]; if (ok(fr)) ctx.drawImage(fr, x, y, S2, S2);
    ctx.restore();
    return r;
  };
  const burst0 = K.burst;
  K.burst = function () { if ((UI.res && performance.now() - UI.res.t < 400) || (fx && !fx.back)) return; return burst0.apply(this, arguments); };   // 刚出炉的那一下不放代码光爆
  window.R1230FX = { IM, get fx() { return fx; } };
})();
