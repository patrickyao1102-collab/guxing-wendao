// ================= R722 · 殷无赦 P1「灵潮崩散」（A 段）+「玉玺碎裂」（B 段）接入（Codex R722，只进测试版）=================
// 只管「画」和「时序」，玩法（什么时候砸、砸多少）在 r666_ywsmech.js 里调 window.R722T：
//   R722T.crash({ pow, boost, body, onHit, line })  —— 灵潮崩散：潮水从天而降砸全场。pow 0–1 = 规模 / 亮度（按伤害比例给），boost = 额外加亮（满条用）；
//       body = 殷无赦同时放 A5「怒举玉玺」；onHit(P, i) = 每个人被砸中那一刻回调（扣血在 r666 里做）。返回 Promise（A1 播完）。
//       以后改机制（例如「从天而降大伤害」另开招）只要换调用处和 pow，不用改素材。
//   R722T.shatter()  —— 玉玺碎裂：B3 玺碎受震（第 15 帧碎）→ B4 失玺硬直循环（直到 regain），叠 B1 玉玺件 + B2 场面碎玉；
//   R722T.regain()   —— B5 回玺（叠 B6 回玺光，B5 第 11 帧起），返回 Promise（播完）；R722T.stopBody() 立刻收掉本体动作（暴怒转 P2 等）。
// 对位（Codex 审看 / 上一位同事整招预览的对法）：A5 第 1 帧 = A1 第 1 帧、A2 同步；A3 单体命中件的命中帧（第 6 帧）落在 A1 第 42 / 44 / 46 帧（三人依次）；
//   A4 地面余波件命中帧（第 4 帧）跟着同一刻；B1 / B2 与 B3 同步（第 15 帧碎裂）；B6 从 B5 第 11 帧叠上（B6 第 20 帧 = B5 第 30 帧合缝）。
// 层级（施工单）：A2 场面身后层、A4 地面余波 = 人物身后（drawFx 0）；A1、A3、B1、B2、B6 = 人物身前（drawFx 1）。全部 lighter 加色。
// 比例：场面层是战场 ×1.5 → 按战场坐标画回；A3 / A4 同场面层比例 ÷1.5；B1 / B6 = Codex 对照图的 0.2057 倍（首领 0.84 时），随首领当前缩放走；
//   人物 A5 / B3 / B4 / B5 与 R690 v4 待机同画布同比例（0.33137），在 R690 画本体那一下换图（r695 的整笔缩放照样作用），玉玺光（r690/g）在玉玺离手时淡掉。
// 素材：r722t/（tools/r722t_convert.py 从 Codex交付/R722_灵潮崩散 生成；每段用哪一版见 r722t/meta.json 的 src）。
// 版本：12-12 全部定稿（A5 第 37–40 帧 v7、B2 第 24–36 帧 v7、B3 v8，其余见 meta.json src）。以后换素材：改 tools/r722t_convert.py 的 SRC → 重跑 → 覆盖 game/r722t/ → 本文件 AV 加一（代码不用动）。
// 开关：window.R722T_OFF = true 或网址带 ?r722toff → 不画（r666 回到旧的粒子 + 抖屏效果）。
(function () {
  if (window.R722T || typeof drawUnit !== 'function' || typeof drawFx !== 'function' || typeof ctx === 'undefined') return;
  const OFF = () => { try { return !!window.R722T_OFF || /[?&]r722toff\b/.test(location.search); } catch (e) { return false; } };
  const AV = '?v=2', FPS = 24, S0 = 0.3313710302091402, A0 = [666, 1367], nowS = () => performance.now() / 1000, p3 = n => String(n).padStart(3, '0');
  const B = () => (typeof battle !== 'undefined' && battle) || null;
  const isYws = u => u && u.side === 'enemy' && (u._yws || (u._mkP && /^yinwushe_f/.test(u._mkP[0] || '')));
  let MJ = null; fetch('r722t/meta.json' + AV).then(r => r.json()).then(j => { MJ = j; }).catch(() => {});
  const IM = {}; const img = p => { let im = IM[p]; if (!im) { im = IM[p] = new Image(); im.decoding = 'async'; im.src = 'r722t/' + p + AV; } if (im.__q && window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); return im.complete && im.naturalWidth ? im : null; };
  const PRE = {}; function pre(k) { if (PRE[k] || !MJ) return; PRE[k] = 1; const c = MJ.clips[k]; for (let f = 0; f < c.n; f++) img(k + '/' + p3(f + 1) + '.webp'); }
  function preAll() { if (!MJ) return false; for (const k in MJ.clips) pre(k); return true; }
  const LAST = {}; function frame(k, f) { const im = img(k + '/' + p3(f + 1) + '.webp'); if (im) LAST[k] = im; return im || LAST[k] || null; }
  const snd = (n, v) => { try { if (typeof playSnd === 'function') playSnd(n, v); } catch (e) {} };
  const boss = () => { const b = B(), M = b && b._r666; return M && M.e && isYws(M.e) ? M.e : null; };
  const heroes = b => ((b && b.heroes) || []).filter(u => u && u.alive);

  // ---------- 本体动作（A5 / B3 / B4 / B5）----------
  // BODY = { k, t0, next, loop }；R690 在画 r690/b 那张本体图时换成这里的帧；r690/g（玉玺光）按本段淡入淡出
  let BODY = null;
  function setBody(k, next) { if (!MJ || !MJ.clips[k]) return 0; pre(k); BODY = { k, t0: nowS() + .02, next: next || null }; return MJ.clips[k].n / FPS; }
  function bodyNow() { if (!BODY || !MJ) return null; let c = MJ.clips[BODY.k], f = Math.floor((nowS() - BODY.t0) * FPS + 1e-6); if (f < 0) f = 0;
    if (f >= c.n) { if (c.loop) f %= c.n; else if (BODY.next) { BODY = { k: BODY.next, t0: BODY.t0 + c.n / FPS, next: null }; return bodyNow(); } else { BODY = null; return null; } }
    return { k: BODY.k, f, c }; }
  // 玉玺光（R690 待机位置的光）在这几段里的透明度：玉玺离开待机位置 / 碎掉时淡掉
  function glowA(q) { const f = q.f + 1; if (q.k === 'a5') return f <= 6 ? 1 - f / 6 : f >= 43 ? (f - 42) / 6 : 0; if (q.k === 'b3') return f < 12 ? 1 : f < 15 ? (15 - f) / 3 : 0;
    if (q.k === 'b4') return 0; if (q.k === 'b5') return f >= 31 ? (f - 30) / 6 : 0; return 1; }
  function sealOf(q) { const s = q.c.seal; if (!s) return null; for (let f = q.f; f >= 0; f--) if (s[f]) return s[f]; return null; }
  drawUnit = (orig => function (u) {
    if (!BODY || OFF() || !isYws(u) || !(window.R690 && R690.on(u))) return orig.apply(this, arguments);
    const q = bodyNow(); if (!q) return orig.apply(this, arguments);
    const own = Object.getOwnPropertyDescriptor(ctx, 'drawImage'), di = ctx.drawImage, fx = u.x + (u.ox || 0), fy = u.y + (u.oy || 0), ga = glowA(q);
    ctx.drawImage = function (im) { const src = im && im.src;
      if (src && /\/r690\/b\//.test(src)) { const m = frame(q.k, q.f); if (m) return di.call(this, m, fx + (q.c.box[0] - A0[0]) * S0, fy + (q.c.box[1] - A0[1]) * S0, m.naturalWidth, m.naturalHeight); return di.apply(this, arguments); }
      if (src && /\/r690\/g\//.test(src)) { if (ga <= .01) return; const a = ctx.globalAlpha; ctx.globalAlpha = a * ga; try { return di.apply(this, arguments); } finally { ctx.globalAlpha = a; } }
      return di.apply(this, arguments); };
    try { return orig.apply(this, arguments); } finally { if (own) Object.defineProperty(ctx, 'drawImage', own); else delete ctx.drawImage; } })(drawUnit);
  // 屏幕上的玉玺中心（按当前本体段的玉玺坐标；没有就用待机位置 916,500）
  function sealScreen(e, q) { const s = (q && sealOf(q)) || [916, 500], k = e._r695k || 1, fx = e.x + (e.ox || 0), fy = e.y + (e.oy || 0);
    return [fx + (s[0] - A0[0]) * S0 * k, fy + (s[1] - A0[1]) * S0 * k, k]; }

  // ---------- 光效实例 ----------
  // FX 条目：{ k, t0, rate, layer, kind: 'field' | 'piece' | 'seal', a, s, piv, at: 函数→{x,y,k} }
  const LIVE = [];
  function add(o) { pre(o.k); LIVE.push(Object.assign({ rate: 1, a: 1, s: 1 }, o)); }
  function drawOne(o) { const c = MJ.clips[o.k], f = Math.floor((nowS() - o.t0) * FPS * o.rate + 1e-6); if (f < 0) return true; if (f >= c.n) return false;
    const im = frame(o.k, f); if (!im) return true; const bx = c.box, st = c.store;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.max(0, Math.min(1, o.a));
    if (o.kind === 'field') { const k = 2 / 3, s = o.s, pv = o.piv || [0, 0];   // 场面层：画布 1920×1080 → 战场 ×2/3，再绕 piv 缩放 s
      const x = pv[0] + (bx[0] * k - pv[0]) * s, y = pv[1] + (bx[1] * k - pv[1]) * s, w = (bx[2] - bx[0]) * k * s, h = (bx[3] - bx[1]) * k * s;
      ctx.drawImage(im, x, y, w, h); if (o.extra > 0) { ctx.globalAlpha = Math.min(1, o.extra); ctx.drawImage(im, x, y, w, h); } }
    else { const p = o.at(); if (!p) { ctx.restore(); return true; }
      // r = 存图像素 → 屏幕像素：单体件 / 地面件存的就是游戏大小（1）；玉玺件存 0.4114 倍、游戏画 0.2057×(首领缩放/0.84)
      const r = (o.kind === 'seal' ? .2057 / .4114 * (p.k / .84) : 1) * o.s, an = c.anchor;
      ctx.drawImage(im, p.x + (bx[0] - an[0]) * st * r, p.y + (bx[1] - an[1]) * st * r, im.naturalWidth * r, im.naturalHeight * r); }
    ctx.restore(); return true; }
  function drawLayer(L) { if (!MJ || !LIVE.length) return; for (let i = LIVE.length - 1; i >= 0; i--) { const o = LIVE[i]; if (o.layer !== L) continue; let keep = true; try { keep = drawOne(o); } catch (e) { console.warn('R722T', e); } if (!keep) LIVE.splice(i, 1); } }
  drawFx = (orig => function (layer) { const L = layer || 0, r = orig.apply(this, arguments); try { const b = B(); if (b && b.state !== 'end' && !OFF()) drawLayer(L); else if (!b) LIVE.length = 0; } catch (e) {} return r; })(drawFx);

  // ---------- A 段：灵潮崩散 ----------
  const PIV = [1080, 600];   // 场面层缩放中心：我方三人脚下一带（浪砸下来的地方不跑位）
  const HIT_F = [42, 44, 46];   // A1 第几帧砸中第 1 / 2 / 3 人（A3 第 6 帧、A4 第 4 帧对上）
  const chest = P => ({ x: P.x + (P.ox || 0), y: P.y + (P.oy || 0) - Math.min(130, (P.h || 220) * .55), k: 1 });
  const foot = P => ({ x: P.x + (P.ox || 0), y: P.y + (P.oy || 0), k: 1 });
  function crash(o = {}) { if (OFF() || !preAll()) return null;
    const b = B(), pow = Math.max(.08, Math.min(1, o.pow == null ? 1 : o.pow)), boost = o.boost || 0, rate = o.body ? 1 : (o.rate || 1 + .35 * (1 - pow));
    const a = .38 + .62 * pow, s = .58 + .42 * pow + .08 * boost, t0 = nowS() + .02;
    add({ k: 'a2', kind: 'field', layer: 0, t0, rate, a, s, piv: PIV, extra: boost * .5 });
    add({ k: 'a1', kind: 'field', layer: 1, t0, rate, a, s, piv: PIV, extra: boost });
    if (o.body) setBody('a5');
    const T = (o.targets || heroes(b)).slice().sort((x, y) => x.x - y.x).slice(0, 3);   // 从左往右依次砸（第一个砸最近的）
    const ps = .72 + .28 * pow + .1 * boost;
    T.forEach((P, i) => { const hf = HIT_F[i] || 46;
      add({ k: 'a3', kind: 'piece', layer: 1, t0: t0 + (hf - 6) / FPS / rate, rate, a, s: ps, at: () => chest(P) });
      add({ k: 'a4', kind: 'piece', layer: 0, t0: t0 + (hf - 4) / FPS / rate, rate, a, s: ps, at: () => foot(P) });
      setTimeout(() => { try { if (B() !== b) return; if (i === 0) { S.shake = Math.round(8 + 16 * pow + 6 * boost); snd('sfx_boom', .45 + .45 * pow); try { S.flash = .04 + .1 * pow + .06 * boost; S.flashColor = '#ffe9a8'; } catch (e) {} } if (o.onHit) o.onHit(P, i); } catch (e) { console.warn('R722T hit', e); } }, ((hf - 1) / FPS / rate + .02) * 1000); });
    setTimeout(() => snd('sfx_charge', .35 + .3 * pow), 0); setTimeout(() => snd('sfx_water', .4 + .4 * pow), (24 / FPS / rate) * 1000);
    const dur = MJ.clips.a1.n / FPS / rate; return new Promise(r => setTimeout(r, (dur + .05) * 1000)); }
  // 第 n 个人（0 起）被砸中距调用多少秒（给 r666 排扣血 / 飘字的时机）
  const hitAt = (i, o = {}) => { const pow = Math.max(.08, Math.min(1, o.pow == null ? 1 : o.pow)), rate = o.body ? 1 : (o.rate || 1 + .35 * (1 - pow)); return (HIT_F[i] || 46) / FPS / rate; };

  // ---------- B 段：玉玺碎裂 / 回玺 ----------
  function shatter() { const e = boss(); if (OFF() || !e || !preAll()) return null; const t0 = nowS() + .02;
    setBody('b3', 'b4'); const q0 = { k: 'b3', f: 13, c: MJ.clips.b3 };
    add({ k: 'b1', kind: 'seal', layer: 1, t0, at: () => { const q = bodyNow(); const p = sealScreen(e, q && q.k === 'b3' && q.f < 14 ? q : q0); return { x: p[0], y: p[1], k: p[2] }; } });
    add({ k: 'b2', kind: 'field', layer: 1, t0, s: 1, piv: [0, 0], a: 1 });
    setTimeout(() => { snd('sfx_ice', .9); snd('sfx_hit_heavy', .7); try { S.shake = 12; } catch (er) {} }, (14 / FPS) * 1000);
    return 36 / FPS; }
  function regain() { const e = boss(); if (OFF() || !e || !MJ) return Promise.resolve(); const t0 = nowS() + .02; setBody('b5');
    add({ k: 'b6', kind: 'seal', layer: 1, t0: t0 + 10 / FPS, at: () => { const p = sealScreen(e, { k: 'b5', f: 35, c: MJ.clips.b5 }); return { x: p[0], y: p[1], k: p[2] }; } });
    setTimeout(() => snd('sfx_star', .7), (29 / FPS) * 1000);
    return new Promise(r => setTimeout(r, (36 / FPS + .05) * 1000)); }
  function stopBody() { BODY = null; }
  // 每帧：离开殷无赦 P1（暴怒转 P2、超时进 P3、战斗结束）就把本体动作收掉；B4 硬直循环只在 r666 还在硬直 / 暴怒待发时留着
  setInterval(() => { try { const b = B(), M = b && b._r666; if (!BODY) return; if (!M || !M.lock || M.mode !== 'tide') { BODY = null; return; } } catch (e) {} }, 200);

  // ---------- 作者 12-12：技能列表里能打断灵潮的技能（R666.BREAK_K 白名单）图标右上角加小「断」字：只在殷无赦 P1 托玺（灵潮）战里显示 ----------
  const BADGE = [125, 13];   // 相对技能行左上角（= 图标右上角）
  if (typeof drawBattleMenu === 'function') drawBattleMenu = (o => function () { const r = o.apply(this, arguments);
    try { const b = B(), M = b && b._r666, R6 = window.R666; if (!M || M.mode !== 'tide' || !M.lock || !b.menu || !b.menu.sub || !b.P || !R6 || !R6.canBreak || typeof skillRects !== 'function') return r;
      const L = skillRects(); b.menu.sub.forEach((it, i) => { const q = L[i]; if (!q || q.w < 40 || q.x < -1000 || !R6.canBreak(b.P, it.k)) return; const x = q.x + BADGE[0], y = q.y + BADGE[1];
        ctx.save(); ctx.fillStyle = '#7a1010'; ctx.strokeStyle = '#ffd86a'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(x, y, 11, 0, 7); ctx.fill(); ctx.stroke();
        ctx.font = `bold 15px ${typeof BRUSH !== 'undefined' ? BRUSH : 'serif'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#fff2c0'; ctx.fillText('断', x, y + 1); ctx.restore(); }); } catch (e) {}
    return r; })(drawBattleMenu);
  window.R722T = { crash, hitAt, shatter, regain, stopBody, preAll, ready: () => { if (!preAll()) return false; for (const p in IM) if (!(IM[p].complete && IM[p].naturalWidth)) return false; return true; },
    body: () => BODY && BODY.k, live: () => LIVE.map(o => o.k), meta: () => MJ, OFF };
})();
