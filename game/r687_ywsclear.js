// ================= R687 · 殷无赦 P1 托玺清晰版 + 首领名牌顶到左上 + 名牌头像换首领本人（只进测试版）=================
// 作者 12-10（看旧版宣传录屏）：
//  ① 「P1 托玺那版很清楚、玉玺托在手上很好看，现在糊了」——查出来：r666 托玺玩法把首领本体换成了 R665 灵潮整段（r666/b/tide_lo / tide_mid / tide_gold，
//     还有开场 tide_start、回满 tide_full）。这几段 Codex 只交了半分辨率（243×263 之类），游戏里按 2 倍放大画（486×526）→ 糊；而且玉玺飘在头顶、不在手上。
//     原版 r651/p1 待机（321×654，显示约 213×433，缩小画）是清楚的托玺。→ 托玺架势里这几段一律不顶替本体，照旧画 r651 P1 待机；
//     灵潮高低改成手上玉玺的一圈光（紫 → 85%–95% 金色窗口变金、闪），机制不动（灵潮条、打断、反冲、回满都照旧）。
//     打断 / 硬直 / 反冲 / 暴怒 / 拔剑这些一次性动作仍播 R665 的（只有它们有这段动作）。
//  ② 名牌左头的金色兽面（「金色大门牙」）换成首领本人的圆头像（r687/av_*.webp，从 r669 立绘裁的）：P1/P2 人形、P3 蛇、P4 龙、P5 帝君。
//  ③ 名牌原来按首领头顶摆（r655），首领一放大就压在身上 → 首领战一律钉在左上角最顶上（「请选择行动」那条墨带下面），和旧版录屏一样，首领全身露出来。
//     右边不伸到我方状态卡（左缘约 488）；装了法宝时左上角是法宝钮（22,58 起 110×110），名牌让到它右边、缩小一点。
//     r666 的灵潮条挂在名牌下面（它读 R655.plateXf 算位置）→ 这里把 R655.plateXf 换成新位置。
(function () {
  if (window.R687 || typeof drawUnit !== 'function' || typeof ctx === 'undefined') return;
  const V = '?v=1', TOPBAR = 52, CARDL = 486, nowS = () => performance.now() / 1000;
  const B = () => (typeof battle !== 'undefined' && battle) || null;
  const isYws = u => u && u.side === 'enemy' && (u._yws || (u._mkP && /^yinwushe_f/.test(u._mkP[0] || '')));

  // ---------- ① 托玺架势：不让 R665 半分辨率灵潮段顶替本体 ----------
  const HIDE = /^tide_(start|full|lo|mid|gold)$/;
  // 玉玺在 r651 P1 待机帧里的位置（帧图坐标，321×654 那张；48 帧里手只微动）
  const SEAL = [266, 222];
  function sealXY(u) { try { const IX = window.R651 && R651.ix(); const F = IX && IX.forms[0]; if (!F) return null; const P = F.place, S0 = F.anim.scale, c = F.anim.clips.idle.crop;
      const rx = P.x0 + (c[0] + SEAL[0]) / S0 * P.s, ry = P.y0 + (c[1] + SEAL[1]) / S0 * P.s, K = 1.15;   // r651：屏幕 = 脚底 + (参考坐标 − (326,504)) × 1.15
      return { x: u.x + (u.ox || 0) + (rx - 326) * K, y: u.y + (u.oy || 0) + (ry - 504) * K }; } catch (e) { return null; } }
  function sealGlow(u, M) { if (window.R690 && R690.on(u)) return;   // R690：换成 Codex 交的玉玺发光层
    const s = R651.st(u); if (!s || s.form !== 0 || s.trans || !(s.clip === 'idle' || s.clip === 'hit')) return; const p = sealXY(u); if (!p) return;
    const t = nowS(), v = Math.max(0, Math.min(1, M.tide || 0)), gold = v >= .85 && v <= .95, r = 26 + v * 34 + (gold ? 6 * Math.sin(t * 10) : 2 * Math.sin(t * 2.4));
    const col = gold ? '255,214,96' : v >= .5 ? '200,150,255' : '170,130,255', a = gold ? .75 + .2 * Math.sin(t * 10) : .28 + v * .4;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, r);
    g.addColorStop(0, `rgba(${col},${a})`); g.addColorStop(.45, `rgba(${col},${a * .45})`); g.addColorStop(1, `rgba(${col},0)`); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(p.x, p.y, r, 0, 7); ctx.fill(); ctx.restore(); }
  drawUnit = (orig => function (u) { const b = B(), M = b && b._r666;
    if (!(M && u === M.e && M.mode === 'tide' && u.alive && window.R651)) return orig.apply(this, arguments);
    const body = M.body && HIDE.test(M.body.k) ? M.body : null; if (body) M.body = null; M.mode = 'tide_r687';   // r666 bodyQ 只认 mode === 'tide'：这一笔画图期间让它走原版 r651
    let r; try { r = orig.apply(this, arguments); } finally { if (M.mode === 'tide_r687') M.mode = 'tide'; if (body && !M.body) M.body = body; }
    try { if (M.lock) sealGlow(u, M); } catch (e) {} return r; })(drawUnit);

  // ---------- ② ③ 名牌：钉左上 + 首领头像 ----------
  const AV = {}; const av = k => { let im = AV[k]; if (!im) { im = AV[k] = new Image(); im.src = 'r687/av_' + k + '.webp' + V; } if (im.__q && window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); return im.complete && im.naturalWidth ? im : null; };
  // 开局阶段新建的图会被 img_guard 排队，没画过就一直不下 → av() 里每次插队
  const avKey = e => { let f = 0; try { f = R651.st(e).form; } catch (er) {} return f === 2 ? 'she' : f === 3 ? 'long' : f === 4 ? 'dijun' : 'ren'; };
  const fabaoBtn = () => { try { const h = S.hero, id = h && h.fabao && h.fabao.on; return !!(id && typeof ITEM_DB !== 'undefined' && ITEM_DB[id]); } catch (e) { return false; } };
  function place() { let x = 8, s = .66; if (fabaoBtn()) { x = 144; s = Math.min(s, (CARDL - 10 - x) / 680); } return { s, x, y: TOPBAR }; }
  const boss = () => { try { return window.R655 && R655.bossFight(); } catch (e) { return null; } };
  function hook() { if (!window.R655 || !S.overlay) return false;
    const L = S.overlay.find(l => l && l._r655 && typeof l.draw === 'function'); if (!L || L._r687) return !!L; L._r687 = 1;
    const p0 = R655.plateXf; R655.plateXf = () => boss() ? place() : p0();   // r666 灵潮条按这个挂在名牌下面
    L.draw = (o => function () { const e = boss(); if (!e) return o.apply(this, arguments);
      // r655 先 translate + scale 到它算的位置，r375 再 translate(452,148) + scale(.78) 画 680×96 名牌：把头两笔换成钉左上的
      const t = place(), m = t.s / .78, own = ['translate', 'scale', 'drawImage'].map(n => [n, Object.getOwnPropertyDescriptor(ctx, n)]);
      const tr = ctx.translate, sc = ctx.scale, di = ctx.drawImage, pl = window.R370_ART && R370_ART('boss_plate'), face = isYws(e) ? av(avKey(e)) : null; let n = 0;
      ctx.translate = function (x, y) { if (n === 0) { n = 1; return tr.call(this, t.x - 452 * m, t.y - 148 * m); } return tr.apply(this, arguments); };
      ctx.scale = function (a, b2) { if (n === 1) { n = 2; return sc.call(this, m, m); } return sc.apply(this, arguments); };
      ctx.drawImage = function (im) { if (face && pl && im === pl && arguments.length === 5) { di.call(this, pl, 244, 0, pl.width - 244, pl.height, 122, 0, 680 - 122, 96); drawFace(face, di); return; } return di.apply(this, arguments); };
      try { return o.apply(this, arguments); } finally { for (const [k, d] of own) { if (d) Object.defineProperty(ctx, k, d); else delete ctx[k]; } } })(L.draw);
    return true; }
  // 名牌本地坐标（680×96）：左头原来兽面那块画圆头像，金边双圈
  function drawFace(im, di) { const cx = 66, cy = 48, r = 44; ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 8; ctx.fillStyle = '#1a0e14'; ctx.beginPath(); ctx.arc(cx, cy, r + 3, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip(); di.call(ctx, im, cx - r, cy - r, r * 2, r * 2); ctx.restore();
    const g = ctx.createLinearGradient(0, cy - r, 0, cy + r); g.addColorStop(0, '#fff0b8'); g.addColorStop(.5, '#c9a35a'); g.addColorStop(1, '#7a5418');
    ctx.strokeStyle = g; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, r + 1, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,190,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, r - 3, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#5a3a10'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, r + 4.5, 0, 7); ctx.stroke(); ctx.restore(); }
  { let k = 0; const iv = setInterval(() => { if (hook() || ++k > 160) clearInterval(iv); }, 500); }

  window.R687 = { place, avKey, sealXY, get hooked() { try { return !!S.overlay.find(l => l && l._r687); } catch (e) { return false; } } };
})();
