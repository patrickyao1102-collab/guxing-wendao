// ================= R892 · 右下角功能按钮统一（作者 12-20 07:41 选 A「星盘圆框」）=================
// 玉佩 / 问道录 / 回小院 三个钮换成 Codex R892 A 同一套手绘乌木星盘圆框（256 两倍图，显示 96×96，按下换按下态）。
// 排法照 Codex 使用说明：一排，从左到右 玉佩、问道录、回小院，间距 5，整组离右边 18、离底边 18；哪个此刻不出现，其余的靠右收拢。
// 玉佩有事迹可交时右上角挂 R892 朱漆角标（1–9、9+）。三处原来的画法（index 问道录漆印、r386 玉佩钮、r138 回小院符钮）在本件载好后不再画，
// 点按判定也都改读这里的位置。回退：网址加 ?hud892off。
(function () {
  'use strict';
  if (new URLSearchParams(location.search).has('hud892off')) return;
  const D = 'r1227hud/', V = '?v=1', IM = {};
  const ld = n => { const im = new Image(); im.onload = () => { im.ok = true; }; im.src = D + n + '.webp' + V; IM[n] = im; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (e) {} return im; };
  ['jade', 'jade_on', 'book', 'book_on', 'pokong', 'pokong_on'].forEach(ld);
  const BADGE = {}; const badge = n => { const k = n > 9 ? '9p' : String(n); return BADGE[k] || (BADGE[k] = ld('b' + k)); };
  const S_ = 96, GAP = 5, RM = 18, BM = 18;
  const ok = () => IM.jade.ok && IM.book.ok && IM.pokong.ok;
  const vis = {
    jade: () => { try { return !!(window.R386 && R386.hudOn && R386.hudOn()); } catch (e) { return false; } },
    book: () => true,
    pokong: () => { try { return !!(window.R138_SHOW && R138_SHOW()); } catch (e) { return false; } },
  };
  function layout() {
    const ks = ['jade', 'book', 'pokong'].filter(k => vis[k]()), out = {};
    let x = W - RM - S_; for (let i = ks.length - 1; i >= 0; i--) { out[ks[i]] = { x, y: H - BM - S_, w: S_, h: S_ }; x -= S_ + GAP; }
    return out;
  }
  // 没出现时也给一个位置（问道录固定在最右一格之前的算法里算出来的位置）
  const rect = k => layout()[k] || null;
  let press = null, pressT = 0;
  const inR = (p, r) => r && p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  try { cv.addEventListener('pointerdown', e => { if (!ok()) return; try { const p = toLogical(e), L = layout(); for (const k in L) if (inR(p, L[k])) { press = k; pressT = performance.now(); } } catch (er) {} }, true); } catch (e) {}
  function one(k, r) {
    const on = press === k && performance.now() - pressT < 180, im = (on && IM[k + '_on'].ok) ? IM[k + '_on'] : IM[k];
    ctx.drawImage(im, r.x, r.y, r.w, r.h);
    if (k === 'jade') { let n = 0; try { n = R386.claimable(); } catch (e) {} if (n > 0) { const b = badge(n); if (b.ok) ctx.drawImage(b, r.x + 66, r.y + 3, 25, 25); } }
  }
  // 问道录那一格由 index 的 HUD 调（和原来漆印同一时机）；玉佩、回小院随各自的出现条件一起画
  function drawAll() {
    if (!ok()) return false;
    const L = layout(); ctx.save(); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    for (const k of ['jade', 'book', 'pokong']) if (L[k]) one(k, L[k]);
    ctx.restore(); return true;
  }
  window.HUD892 = { ok, rect, layout, drawAll, inBook: p => ok() && inR(p, rect('book')) };
})();
