// ================= R1222 · 贪狼剑意系列起手式（Codex R915m「斜锋引诀 · 血阵流转」定稿）=================
// 作者 12-20 08:58：贪狼剑意系列（追魂 / 绝影 / 夺魄）起手都用这一式，按各招的出招点和喊招时长调蓄力，接进游戏。
// 素材（R915m 接入说明）：A 起势 12 帧 → B 蓄力循环（人物不动，只有剑上血气往剑尖游走、指尖小阵明灭）播 H 帧 → C 出手 11 帧（C005 是出手点）。
//   人物分三张图集；脚下血阵分前后两层 D_back（画在人物下）/ E_front（画在人物上），48 格 2 秒一圈，按 (T+36)%48 连续转、不重置。
//   蓄力长度 H 由各招「技能光效里的出招点」反推：出手点在第 17+H 帧，H = round(出招点秒×24) − 17。
//   计时跟技能光效的时钟走（光效顿帧它也停），所以 C005 永远落在光效出招那一刻；光效起来之前照旧站姿。
// 喊招：点招那一刻的配音先压住，光效时钟走到「出招点 − 招名两字在配音里的起音位置」再播，让「追魂 / 绝影 / 夺魄」两字咬在出手上。
// 只画了「白袍正蓝」（默认服装）；穿其他服装时照旧原来的出招。技能本体（光效、伤害、数值、音效）一律不动。
// R1004（作者 12-23「贪狼剑意起手式过渡得太仓促……可增加蓄势和衔接，让动作更清楚」）：只动起手这一段，光效、出招点、喊招、伤害、音效一点不动。
//   ① 蓄势：点了招先不进光效——脚下血阵铺开、指尖血芒聚拢、人稳稳站住蓄着（比原来多 0.35 秒）；立绘弹出那一小段也一直蓄着（原来是干站着），一共约 1.3 秒；
//   ② 不重来：光效起来以后血阵、剑指接着转，不再从头淡入一次；③ 衔接：出手前最后 5 帧身子往后收一收，再化进弓步直刺（原来是硬切）。
//   ④ 原来只有默认白袍有起手，穿孤星白衣等别的衣服时一点起手都没有（站着 → 抬手 → 就打出去了，作者看到的多半是这个）。
//      现在别的衣服也有：用那套衣服自己的施法姿势蓄势，脚下铺同一个血阵，出手前往后收一收；喊招也同样咬在出手上。
//   回退这一段：网址加 ?qspre=0。
// 回退：网址加 ?qs915off。
(() => {
  'use strict';
  if (window.R1222QS || new URLSearchParams(location.search).has('qs915off')) return;
  const FW = 433, FH = 365, DH = 260, COLS = 10, FPS = 24;
  const AX = 216.25, AY = 297, AYD = 192, UNIT = 250;
  const KEYS = /^b_yegx(_atk|_cast)?$/;
  // rel：技能光效里的出招点（ms）；word：配音里招名两字的起音（秒，按波形量的）；slot：配音槽
  const SK = {
    jueying: { seq: [0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26], rel: 1850, word: 1.45, slot: 'hero:jueying' },
    zhuihun: { seq: [0,1,2,3,16,17,18,19,20,21,22,23,24,25,26], rel: 1350, word: 1.40, slot: 'hero:tanlang' },
    duopo: { seq: [0,2,4,18,19,20,21,22,23,24,25,26], rel: 1200, word: 1.35, slot: 'hero:duopo' },
  };
  for (const k in SK) SK[k].H = Math.max(0, Math.round(SK[k].rel * FPS / 1000) - 17);   // 绝影 27 / 追魂 15 / 夺魄 12
  const A_ALPHA = [0, 0, 0, .035, .115, .26, .45, .66, .83, .94, .988, 1], C_ALPHA = [1, 1, 1, 1, 1, 1, .87, .63, .36, .13, 0];
  const outfitOk = () => { try {
    if (window.R1222QS && R1222QS.allOutfits) return true;
    const o = window.YEGX_OUTFIT ? YEGX_OUTFIT.get() : 'baipao'; if (o !== 'baipao' && o !== 'changfu') return false;
    const bp = window.YEGX_OUTFIT && (YEGX_OUTFIT.list || []).find(x => x.id === 'baipao'), want = bp && bp.img && bp.img.b_yegx, im = typeof IMG !== 'undefined' && IMG.b_yegx;
    return !want || !im || String(im.src || '').endsWith(want);
  } catch (e) { return true; } };
  const NAMES = ['A_qishi', 'B_xushi', 'C_jiexu', 'C_chushou', 'D_back', 'E_front'];
  // 作者 12-21：手机上「喊话半天之后才起手」——原来六张整图宽 4330（超过很多手机 GPU 的 4096 上限），每场战斗开打才现读、解码要好一会儿，
  //   第一下点招时图还没好：喊话照常先出，图好了才从半截插进来。改成按格切开、裁掉透明边（r1222qs/f/，meta 在 R1222QS_META），开打就预读；
  //   点招那一刻图没读完，这一招就不放起手、也不压喊话（不会再半路插进来）。
  const META = window.R1222QS_META || {}, NEED = NAMES.reduce((a, n) => a + Object.keys(META[n] || {}).length, 0);
  let IM = null, NOK = 0; const ok = () => !!IM && NEED > 0 && NOK >= NEED;
  function load() { try { for (const im of CIM) if (im.__q && window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (e) {} if (IM) return; IM = {}; NOK = 0; for (const n of NAMES) { IM[n] = {}; for (const i in (META[n] || {})) { const im = new Image(); im.onload = () => { NOK++; }; im.src = 'r1222qs/f/' + n + '/' + i + '.webp?v=5'; IM[n][i] = im; } } }
  function drop() { if (IM) { try { for (const n in IM) for (const i in IM[n]) window.R846Memory?.drop?.(IM[n][i]); } catch (e) {} } IM = null; NOK = 0; }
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
    if (OP.vo && !OP.vo.used && e < 0 && OP.el > 2600 + (OP.pre ? PRE : 0)) playHeld(OP.vo);
    if (P.pose === 'atk') OP.sawAtk = true;
    if (OP.fadeAt == null && e >= 0 && e * FPS / 1000 > END(OP) && (OP.done || (OP.sawAtk && P.pose == null))) OP.fadeAt = OP.el;
    if (OP.fadeAt != null && OP.el - OP.fadeAt > 160) { if (OP.vo) playHeld(OP.vo); OP = null; return; }
    if (!battle || !P.alive) { if (OP.vo) playHeld(OP.vo); OP = null; return; }
    rafOn = true; requestAnimationFrame(tick);
  }
  function begin(P, sk, gen) {
    if (!ok()) { if (HELD && !HELD.used) playHeld(HELD); HELD = null; return; }
    const vo = HELD && !HELD.used && HELD.sk === sk && performance.now() - HELD.at < 1500 ? HELD : null;
    OP = { P, sk, el: 0, t0: performance.now(), fx: null, sawAtk: false, fadeAt: null, done: false, vo, pre: PRE > 0, gen: !!gen, off: 0 }; if (!rafOn) kick(); else last = performance.now();
  }
  const cell = (name, n) => { const b = META[name] && META[name][n], im = IM && IM[name] && IM[name][n]; return b && im ? [im, b[0], b[1], b[2], b[3]] : null; };   // [图, 格内x, 格内y, 宽, 高]
  // 第 T 帧画什么：人物格 + 地阵格与透明度

  // 作者 12-21 备用方案「点星姿势血色版」：起手改用叶孤星原施法姿势（R944 血色星光 12 帧）+ 指尖血色六芒星（点星那套 R68 法阵，原样旋转、改成血色）+ 脚下血阵；蓄满直接接弓步直刺。
  //   默认开启；?qs=sword 或 localStorage qs_mode=sword 换回立剑引诀版。
  const CAST = (() => { try { return !(/[?&]qs=sword/.test(location.search) || localStorage.getItem('qs_mode') === 'sword'); } catch (e) { return true; } })();   // 作者 12-21 定：默认用点星姿势血色版（873）
  window.R1222QS_CAST = CAST;
  const CIM = []; let CN = 0; if (CAST) for (let i = 0; i < 12; i++) { const im = new Image(); im.onload = () => CN++; im.src = 'r1222qs/cast/' + String(i).padStart(2, '0') + '.webp?v=1'; CIM.push(im); }
  const PRE = CAST && !/[?&]qspre=0/.test(location.search) ? 350 : 0;
  let SCV = null, SBL = null, SRD = null;
  function seal(x, y, s, t, a) {
    const M = window.R68Material; if (!M || !M.array || a <= 0) return;
    // 和点星一样的屏幕尺寸（rx 34 / ry 74，不随人物缩放），同样「screen + 轻 bloom」合成；颜色用 source-atop 罩一层血红，留三成原光，亮芯保持通透
    const R = 112; if (!SCV) { SCV = document.createElement('canvas'); SCV.width = SCV.height = 2 * R; SBL = document.createElement('canvas'); SBL.width = SBL.height = R; SRD = document.createElement('canvas'); SRD.width = SRD.height = 2 * R; }
    const g = SCV.getContext('2d'); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, 2 * R, 2 * R);
    g.save(); g.translate(R, R); g.rotate(-.08); M.array(g, t * 2.2, { x: 0, y: 0, rx: 34, ry: 74, a: 1 }); g.restore();
    const r = SRD.getContext('2d'); r.globalCompositeOperation = 'source-over'; r.clearRect(0, 0, 2 * R, 2 * R); r.drawImage(SCV, 0, 0);
    r.globalCompositeOperation = 'source-atop'; r.fillStyle = 'rgba(255,16,40,.82)'; r.fillRect(0, 0, 2 * R, 2 * R); r.globalCompositeOperation = 'source-over';
    const b = SBL.getContext('2d'); b.clearRect(0, 0, R, R); b.filter = 'blur(3px)'; b.drawImage(SRD, 0, 0, R, R); b.filter = 'none';
    ctx.save(); ctx.globalCompositeOperation = 'screen'; ctx.globalAlpha *= a;
    ctx.drawImage(SRD, x - R * s, y - R * s, 2 * R * s, 2 * R * s);
    const a0 = ctx.globalAlpha; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a0 * .6; ctx.drawImage(SRD, x - R * s, y - R * s, 2 * R * s, 2 * R * s); ctx.globalAlpha = a0 * .3; ctx.drawImage(SBL, x - R * s, y - R * s, 2 * R * s, 2 * R * s); ctx.globalAlpha = a0 * .28; ctx.drawImage(SCV, x - R * s, y - R * s, 2 * R * s, 2 * R * s);
    ctx.restore();
  }
  const ease = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); };
  // 蓄势段：T 从点招那一刻算；血阵由小铺开
  const preFrame = T => { const g = (T + 36) % 48; return { cast: true, ci: Math.floor(T / 2) % 12, a: T < 12 ? A_ALPHA[T] : 1, body: 1, k: .5 + .5 * ease(T / 14), back: cell('D_back', g), front: cell('E_front', g), lean: 0, sa: ease(T / 12) }; };
  function frames(o, T) {
    const h = H(o); let man, a, qn = null, qf = null;
    if (o.pre && CN >= 12 && T < 12 + h + 5) { const q = T + o.off, g = (q + 36) % 48, m = T - (12 + h), lean = ease((T - (12 + h - 5)) / 6) * (1 - ease((m - 2) / 3));
      return { cast: true, ci: Math.floor(q / 2) % 12, a: 1, body: m < 2 ? 1 : 1 - (m - 1) / 4, k: 1, back: cell('D_back', g), front: cell('E_front', g), lean, sa: m < 2 ? 1 : 1 - (m - 1) / 4, man: m >= 2 ? cell('C_jiexu', 5 * (h % 12) + m) : null, ma: Math.min(1, (m - 1) / 3) }; }
    if (CAST && CN >= 12 && T < 12 + h + 5) { const g = (T + 36) % 48; return { cast: true, ci: Math.floor(T / 2) % 12, a: T < 12 ? A_ALPHA[T] : 1, back: cell('D_back', g), front: cell('E_front', g) }; }
    if (T < 12) { man = cell('A_qishi', T); a = A_ALPHA[T]; }
    else if (T < 12 + h) { const sq = SK[o.sk].seq; man = cell('B_xushi', sq ? sq[Math.min(sq.length - 1, T - 12)] : (T - 12) % 12); a = 1; }
    else { const j = Math.min(20, T - 12 - h); man = j < 5 ? cell('C_jiexu', 5 * (h % 12) + j) : cell('C_chushou', j); a = j > 10 ? 0 : C_ALPHA[j]; if (j >= 5 && j <= 17) { qn = cell('C_chushou', j + 16); qf = cell('C_chushou', j + 30); } }
    const g = (T + (o.pre ? o.off : 0) + 36) % 48;
    return { man, a, qn, qf, back: cell('D_back', g), front: cell('E_front', g) };
  }
  // 别的衣服：人物用那套衣服自己的站姿 / 施法 / 出手三张图，血阵和白袍那套是同一个
  function generic(o, e, sprite, A) {
    if (e < 0 && o.done) return sprite.apply(this, A);
    if (e >= 0 && !o.offSet) { o.offSet = 1; o.off = Math.floor(o.el * FPS / 1000); }
    const [, cx, by, hh] = A, k = hh / UNIT, rel = SK[o.sk].rel, T = Math.floor((e >= 0 ? e : o.el) * FPS / 1000), g = ((e >= 0 ? T + o.off : T) + 36) % 48;
    const z = e >= 0 ? 1 : .5 + .5 * ease(T / 14), al = e < 0 ? (T < 12 ? A_ALPHA[T] : 1) : e < rel ? 1 : Math.max(0, 1 - (e - rel) / 300);
    const ring = c => { if (!c || al <= 0) return; ctx.save(); ctx.globalAlpha *= al; if (z !== 1) { ctx.translate(cx, by); ctx.scale(z, z); ctx.translate(-cx, -by); } ctx.drawImage(c[0], cx - AX * k + c[1] * k, by - AYD * k + c[2] * k, c[3] * k, c[4] * k); ctx.restore(); };
    const man = (key, a, L) => { if (a <= 0) return; const q = [...A]; q[0] = key; ctx.save(); ctx.globalAlpha *= a; if (L) { ctx.translate(cx, by); ctx.transform(1, 0, -.055 * L, 1 - .018 * L, 0, 0); ctx.translate(-cx, -by); } sprite.apply(this, q); ctx.restore(); };
    ring(cell('D_back', g));
    if (e >= rel) sprite.apply(this, A);
    else { const m = e < 0 ? ease(o.el / 200) : 1, L = e < 0 ? 0 : ease((e - (rel - 230)) / 230); if (m < 1) man('b_yegx', 1 - m, 0); man('b_yegx_cast', m, L); }
    ring(cell('E_front', g));
  }
  function install() {
    const sprite = drawSprite;
    drawSprite = function (key, cx, by, hh) {
      const o = OP;
      if (o && ok() && KEYS.test(key) && battle && o.P === battle.P && Math.abs(cx - (o.P.x + (o.P.ox || 0))) < 60) {
        const e = tq(o);
        if (o.gen || (e < 0 && o.pre && CN < 12)) return generic.call(this, o, e, sprite, arguments);   // 指尖阵那十二张还没下完时，蓄势先用普通施法姿势顶着
        if (e >= 0 && o.pre && !o.offSet) { o.offSet = 1; o.off = Math.floor(o.el * FPS / 1000); }
        if (e >= 0 || (o.pre && !o.done)) {
          const T = Math.floor((e >= 0 ? e : o.el) * FPS / 1000), F = e >= 0 ? frames(o, T) : preFrame(T), k = hh / UNIT, fade = o.fadeAt != null ? Math.min(1, (o.el - o.fadeAt) / 160) : 0;
          if (fade > 0) sprite.call(this, o.P.key, cx, by, hh, false, fade);
          const put = (c, y0, h0, al, z = 1) => { if (!c || al <= 0) return; ctx.save(); ctx.globalAlpha *= al; if (z !== 1) { ctx.translate(cx, by); ctx.scale(z, z); ctx.translate(-cx, -by); } ctx.drawImage(c[0], cx - AX * k + c[1] * k, by - y0 * k + c[2] * k, c[3] * k, c[4] * k); ctx.restore(); };
          put(F.back, AYD, DH, F.a * (1 - fade), F.k || 1);
          if (F.qf || F.qn) { const putX = (c, dx) => { if (!c) return; ctx.save(); ctx.globalAlpha *= 1 - fade; ctx.drawImage(c[0], cx - AX * k - dx * k + c[1] * k, by - AY * k + c[2] * k, c[3] * k, c[4] * k); ctx.restore(); }; putX(F.qf, 2 * FW); putX(F.qn, FW); }
          if (F.cast) { const im = CIM[F.ci], w = hh * 616 / 500, x0 = cx - w / 2, y0 = by - hh, sk = hh / 500;
            const L = F.lean || 0, bd = F.body == null ? 1 : F.body;   // 出手前往后收：脚不动，上身后倾、略沉
            if (F.man) put(F.man, AY, FH, F.ma * (1 - fade));
            ctx.save(); ctx.globalAlpha *= bd * (1 - fade); if (L) { ctx.translate(cx, by); ctx.transform(1, 0, -.055 * L, 1 - .018 * L, 0, 0); ctx.translate(-cx, -by); } ctx.drawImage(im, x0, y0, w, hh); ctx.restore();
            const sa = (F.sa == null ? Math.min(1, T / 8) : F.sa) * (1 - fade), ts = o.pre ? (T + (e >= 0 ? o.off : 0)) / FPS : e / 1000;
            seal(x0 + 89 * sk - 30 + .055 * L * hh * .8, y0 + 95 * sk - 6, F.k ? .55 + .45 * F.k : 1, ts, sa);
          } else put(F.man, AY, FH, 1 - fade);
          put(F.front, AYD, DH, F.a * (1 - fade), F.k || 1);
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
        const fit = outfitOk();
        if (!ok() || !P || P.ally || (battle && P !== battle.P) || (!fit && !PRE)) return orig.apply(this, arguments);
        begin(P, name, !fit); const me = OP;
        if (me && me.pre) { try { playSnd('sfx_charge', .45); } catch (e) {} const b0 = battle; while (OP === me && battle === b0 && me.el < PRE) await new Promise(r => requestAnimationFrame(r)); }
        try { return await orig.apply(this, arguments); } finally { if (me && OP === me) me.done = true; }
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
          if (sk && ok() && P && !P.ally && (PRE || outfitOk()) && typeof CXS !== 'undefined' && CXS.on && !(sk === 'zhuihun' && b.tanlangFails > 0)) hs = { sk, slot: SK[sk].slot };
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
  // R1004：原来只等整页 load；图多的时候 load 迟迟不来，头几场战斗就没有起手。最多等 8 秒就装上
  let inst = false; const go = () => { if (inst) return; inst = true; install(); };
  if (document.readyState === 'complete') go(); else { window.addEventListener('load', go); setTimeout(go, 8000); }
})();
