// ================= R1222 · 贪狼剑意系列起手式（Codex R915m「斜锋引诀 · 血阵流转」定稿）=================
// 作者 12-20 08:58：贪狼剑意系列（追魂 / 绝影 / 夺魄）起手都用这一式，按各招的出招点和喊招时长调蓄力，接进游戏。
// 素材（R915m 接入说明）：A 起势 12 帧 → B 蓄力循环（人物不动，只有剑上血气往剑尖游走、指尖小阵明灭）播 H 帧 → C 出手 11 帧（C005 是出手点）。
//   人物分三张图集；脚下血阵分前后两层 D_back（画在人物下）/ E_front（画在人物上），48 格 2 秒一圈，按 (T+36)%48 连续转、不重置。
//   蓄力长度 H 由各招「技能光效里的出招点」反推：出手点在第 17+H 帧，H = round(出招点秒×24) − 17。
//   计时跟技能光效的时钟走（光效顿帧它也停），所以 C005 永远落在光效出招那一刻；光效起来之前照旧站姿。
// 喊招：点招那一刻的配音先压住，光效时钟走到「出招点 − 招名两字在配音里的起音位置」再播，让「追魂 / 绝影 / 夺魄」两字咬在出手上。
// 只画了「白袍正蓝」（默认服装）；穿其他服装时照旧原来的出招。技能本体（光效、伤害、数值、音效）一律不动。
// 回退：网址加 ?qs915off。
(() => {
  'use strict';
  if (window.R1222QS || new URLSearchParams(location.search).has('qs915off')) return;
  const FW = 433, FH = 365, DH = 260, COLS = 10, FPS = 24;
  const AX = 216.25, AY = 297, AYD = 192, UNIT = 250;
  const KEYS = /^b_yegx(_atk|_cast)?$/;
  // rel：技能光效里的出招点（ms）；word：配音里招名两字的起音（秒，按波形量的）；slot：配音槽
  const SK = {
    jueying: { rel: 1850, word: 1.45, slot: 'hero:jueying' },
    zhuihun: { rel: 1350, word: 1.40, slot: 'hero:tanlang' },
    duopo: { rel: 1200, word: 1.35, slot: 'hero:duopo' },
  };
  for (const k in SK) SK[k].H = Math.max(0, Math.round(SK[k].rel * FPS / 1000) - 17);   // 绝影 27 / 追魂 15 / 夺魄 12
  const A_ALPHA = [0, 0, 0, .035, .115, .26, .45, .66, .83, .94, .988, 1], C_ALPHA = [1, 1, 1, 1, 1, 1, .87, .63, .36, .13, 0];
  const outfitOk = () => { try {
    if (window.R1222QS && R1222QS.allOutfits) return true;
    const o = window.YEGX_OUTFIT ? YEGX_OUTFIT.get() : 'baipao'; if (o !== 'baipao') return false;
    const bp = window.YEGX_OUTFIT && (YEGX_OUTFIT.list || []).find(x => x.id === 'baipao'), want = bp && bp.img && bp.img.b_yegx, im = typeof IMG !== 'undefined' && IMG.b_yegx;
    return !want || !im || String(im.src || '').endsWith(want);
  } catch (e) { return true; } };
  const NAMES = ['A_qishi', 'B_xushi', 'C_jiexu', 'C_chushou', 'D_back', 'E_front'];
  let IM = null; const ok = () => !!IM && NAMES.every(n => IM[n] && IM[n].ok);
  function load() { if (IM) return; IM = {}; for (const n of NAMES) { const im = new Image(); im.onload = () => { im.ok = true; }; im.src = 'r1222qs/r915m/' + n + '.webp?v=14'; IM[n] = im; } }
  function drop() { if (IM) { try { for (const n in IM) window.R846Memory?.drop?.(IM[n]); } catch (e) {} } IM = null; }
  try { window.R846Memory?.onBattleEnd?.(drop); } catch (e) {}
  const want = () => { try { const sk = (S.hero && S.hero.skills) || []; return sk.includes('tanlang') || sk.includes('jueying') || sk.includes('duopo'); } catch (e) { return false; } };
  if (typeof startBattle === 'function') startBattle = (o => function () { const r = o.apply(this, arguments); try { if (want()) load(); } catch (e) {} return r; })(startBattle);

  let HELD = null, holdSlot = null, OP = null, last = 0, rafOn = false;
  function kick() { if (rafOn) return; rafOn = true; last = performance.now(); requestAnimationFrame(tick); }
  function playHeld(h) { if (!h || h.used) return; h.used = true; try { h.a.currentTime = 0; h.a.play().catch(() => {}); } catch (e) {} }
  // 起手里的时刻（ms）：光效时钟；夺魄的光效在 r83p 里，用它记下的起点 __R83T0
  function tq(o) {
    if (o.fx) return o.fx.t;
    if (o.sk === 'duopo' && window.__R83ID === 'duopo15' && window.__R83T0 >= o.t0) { const t0 = window.__R83T0; o.fx = { get t() { return performance.now() - t0; } }; return o.fx.t; }
    return -1;
  }
  const H = o => SK[o.sk].H, END = o => 33 + H(o);   // R915u：播到 C020
  function tick(now) {
    rafOn = false;
    if (HELD && !HELD.used && (!OP || OP.vo !== HELD) && now - HELD.at > 1200) { playHeld(HELD); HELD = null; }
    if (!OP) { if (HELD && !HELD.used) { rafOn = true; requestAnimationFrame(tick); } last = now; return; }
    const dt = Math.min(100, now - last); last = now;
    if (!(battle && battle.freeze)) OP.el += dt;
    const P = OP.P, e = tq(OP), sk = SK[OP.sk];
    if (OP.vo && !OP.vo.used && e >= 0 && e >= sk.rel - sk.word * 1000 - 40) playHeld(OP.vo);
    if (OP.vo && !OP.vo.used && e < 0 && OP.el > 2600) playHeld(OP.vo);
    if (P.pose === 'atk') OP.sawAtk = true;
    if (OP.fadeAt == null && e >= 0 && e * FPS / 1000 > END(OP) && (OP.done || (OP.sawAtk && P.pose == null))) OP.fadeAt = OP.el;
    if (OP.fadeAt != null && OP.el - OP.fadeAt > 160) { if (OP.vo) playHeld(OP.vo); OP = null; return; }
    if (!battle || !P.alive) { if (OP.vo) playHeld(OP.vo); OP = null; return; }
    rafOn = true; requestAnimationFrame(tick);
  }
  function begin(P, sk) {
    const vo = HELD && !HELD.used && HELD.sk === sk && performance.now() - HELD.at < 1500 ? HELD : null;
    OP = { P, sk, el: 0, t0: performance.now(), fx: null, sawAtk: false, fadeAt: null, done: false, vo }; if (!rafOn) kick(); else last = performance.now();
  }
  const cell = (im, n, w, h) => [im, (n % COLS) * w, Math.floor(n / COLS) * h, w, h];
  // 第 T 帧画什么：人物格 + 地阵格与透明度
  function frames(o, T) {
    const h = H(o); let man, a, qn = null, qf = null;
    if (T < 12) { man = cell(IM.A_qishi, T, FW, FH); a = A_ALPHA[T]; }
    else if (T < 12 + h) { man = cell(IM.B_xushi, (T - 12) % 12, FW, FH); a = 1; }
    else { const j = Math.min(20, T - 12 - h); man = j < 5 ? cell(IM.C_jiexu, 5 * (h % 12) + j, FW, FH) : cell(IM.C_chushou, j, FW, FH); a = j > 10 ? 0 : C_ALPHA[j]; if (j >= 5 && j <= 17) { qn = cell(IM.C_chushou, j + 16, FW, FH); qf = cell(IM.C_chushou, j + 30, FW, FH); } }
    const g = (T + 36) % 48;
    return { man, a, qn, qf, back: cell(IM.D_back, g, FW, DH), front: cell(IM.E_front, g, FW, DH) };
  }
  function install() {
    const sprite = drawSprite;
    drawSprite = function (key, cx, by, hh) {
      const o = OP;
      if (o && ok() && KEYS.test(key) && battle && o.P === battle.P && Math.abs(cx - (o.P.x + (o.P.ox || 0))) < 60) {
        const e = tq(o);
        if (e >= 0) {
          const T = Math.floor(e * FPS / 1000), F = frames(o, T), k = hh / UNIT, fade = o.fadeAt != null ? Math.min(1, (o.el - o.fadeAt) / 160) : 0;
          if (fade > 0) sprite.call(this, o.P.key, cx, by, hh, false, fade);
          const put = (c, y0, h0, al) => { if (al <= 0) return; ctx.save(); ctx.globalAlpha *= al; ctx.drawImage(c[0], c[1], c[2], c[3], c[4], cx - AX * k, by - y0 * k, FW * k, h0 * k); ctx.restore(); };
          put(F.back, AYD, DH, F.a * (1 - fade));
          if (F.qf || F.qn) { const putX = (c, dx) => { if (!c) return; ctx.save(); ctx.globalAlpha *= 1 - fade; ctx.drawImage(c[0], c[1], c[2], c[3], c[4], cx - AX * k - dx * k, by - AY * k, FW * k, FH * k); ctx.restore(); }; putX(F.qf, 2 * FW); putX(F.qn, FW); }
          put(F.man, AY, FH, 1 - fade);
          put(F.front, AYD, DH, F.a * (1 - fade));
          return;
        }
        if (key !== o.P.key) return sprite.call(this, o.P.key, ...[].slice.call(arguments, 1));   // 光效起来之前照旧站姿
      }
      return sprite.apply(this, arguments);
    };
    if (typeof ygPlay === 'function') ygPlay = (orig => async function (P, id) {
      const fx = await orig.apply(this, arguments);
      try { if (OP && OP.P === P && OP.sk === id && fx) OP.fx = fx; } catch (e) {}
      return fx;
    })(ygPlay);
    const wrapIn = (obj, name) => {
      if (!obj || typeof obj[name] !== 'function') return;
      obj[name] = (orig => async function (P, t) {
        if (!ok() || !P || P.ally || (battle && P !== battle.P) || !outfitOk()) return orig.apply(this, arguments);
        begin(P, name); const me = OP;
        try { return await orig.apply(this, arguments); } finally { if (OP === me) me.done = true; }
      })(obj[name]);
    };
    if (typeof YGX !== 'undefined') { wrapIn(YGX, 'zhuihun'); wrapIn(YGX, 'jueying'); }
    const mp = HTMLMediaElement.prototype, op = mp.play;
    mp.play = function () {
      if (holdSlot && !HELD) { try { const V = window.VOICE29, id = V && V.chosen(holdSlot.slot), src = id && BGM29.src(id);
        if (src && (this.src === src || this.currentSrc === src || String(this.src).endsWith(String(src).replace(/^\.?\//, '')))) { HELD = { a: this, at: performance.now(), used: false, sk: holdSlot.sk }; kick(); return Promise.resolve(); } } catch (e) {} }
      return op.apply(this, arguments);
    };
    const KEY2SK = { jueying: 'jueying', tanlang: 'zhuihun', duopo: 'duopo' };
    const wrapAct = () => {
      if (typeof doHeroAction !== 'function') return;
      doHeroAction = (orig => function (k) {
        let hs = null;
        try { const b = battle, P = b && b.P, sk = KEY2SK[k];
          if (sk && ok() && P && !P.ally && outfitOk() && typeof CXS !== 'undefined' && CXS.on && !(sk === 'zhuihun' && b.tanlangFails > 0)) hs = { sk, slot: SK[sk].slot };
          // 夺魄：招式表没包上就不压喊招（免得吞掉）
          if (hs && sk === 'duopo' && !R1222QS.duopoWrapped) hs = null;
        } catch (e) {}
        if (hs) { if (HELD && !HELD.used) playHeld(HELD); HELD = null; holdSlot = hs; }
        try { return orig.apply(this, arguments); } finally { holdSlot = null; }
      })(doHeroAction);
    };
    setTimeout(wrapAct, 0);
    window.R1222QS = { allOutfits: false, load, drop, SK, get op() { return OP; }, get held() { return HELD; }, get ready() { return ok(); }, wrapIn, duopoWrapped: false };
    // 夺魄的招式表：r83p 把 A.duopo 挂在哪张表上就包哪张（找不到就不接，夺魄照旧原样出招）
    const findDuopo = () => { try { for (const c of [window.SK4 && SK4.ACT]) if (c && typeof c.duopo === 'function' && !c.duopo.__qs) { wrapIn(c, 'duopo'); c.duopo.__qs = 1; R1222QS.duopoWrapped = true; return true; } } catch (e) {} return false; };
    if (!findDuopo()) setTimeout(findDuopo, 1500);
  }
  if (document.readyState === 'complete') install(); else window.addEventListener('load', install);
})();
