// ================= R525 · 万妖塔一层：彼岸花灯、地面点缀、新陈伯（Codex R515；只进测试版）=================
// 作者 11-30 09:35：「可以把一些宫灯啊替换成一种有标志性的彼岸花灯之类的……但是一定要贴合」；09:37 打更人要重新设计（呆板、像被困在梦里）；
//   17:32：「我看到那个宫灯还有打更老人，还是原来的样子」——这里接上：
//   ① 外苑 / 中苑八盏宫廷石灯（r494 的立件）→ 彼岸花石灯（缠花石柱 + 倒垂彼岸花灯室，花心一明一暗、花瓣慢慢落，8 帧）；
//   ② 外苑入口长廊檐下四盏红宫灯：前景图里抹掉（tools/r525_build.py），挂上彼岸花挂灯（轻轻摆，8 帧）；
//   ③ 外苑 / 中苑空地补几处地面点缀：砖缝彼岸花、映红光的积水（6 帧水光）、落瓣、横在地上的梦丝、被花茎缠住的旧灯笼 / 旧伞 / 半截梆子；
//   ④ 打更的老人陈伯：换成 R515 新画（16 帧梦游似的敲梆子），对话有新立绘；照面那句吓一跳、提请求时侧耳听、交任务时作揖。
// 内苑的黑铁照魂灯（剧情要点）照旧不动。
(function () {
  const M = window.R525_META; if (!M || typeof TMAPS === 'undefined' || typeof drawBaked !== 'function') return;
  const IM = {}; const pic = rel => { let o = IM[rel]; if (!o) { o = IM[rel] = new Image(); o.src = 'r525/' + rel + '.webp?v=1'; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(o); } catch (e) {} } return o.complete && o.naturalWidth ? o : null; };
  const sm = k => k * k * (3 - 2 * k);
  // 动画：相邻两帧淡入淡出（不跳不闪）
  function anim(grp, k, t, x, y, w, h, ph = 0) { const A = M[grp][k]; if (!A) return false; if (A.n <= 1) { const im = pic(grp + '/' + k); if (im) ctx.drawImage(im, x, y, w, h); return !!im; }
    const f = (t + ph) * A.fps, i = Math.floor(f) % A.n, u = sm(f - Math.floor(f)), a0 = pic(grp + '/' + k + '_' + String(i + 1).padStart(2, '0')), a1 = pic(grp + '/' + k + '_' + String((i + 1) % A.n + 1).padStart(2, '0'));
    if (!a0) return false; ctx.drawImage(a0, x, y, w, h); if (a1 && u > .02) { const g = ctx.globalAlpha; ctx.globalAlpha = g * u; ctx.drawImage(a1, x, y, w, h); ctx.globalAlpha = g; } return true; }
  const zoneOf = m => { const mm = /^wyt_f1([abc])$/.exec(m || ''); return mm ? mm[1] : null; };

  // ---------- ① 彼岸花石灯（顶替 r494 的宫廷石灯）----------
  const SK = 1.2;   // 原来的宫廷石灯 86×184，新灯 70×150，放大一点跟原来一样高
  window.R525_PROP = (d, now) => { if (!d || d.a !== 'lantern') return false; const A = M.lamp.stand_glow, w = A.w * SK, h = A.h * SK, x = d.fx - A.ax * SK, y = d.fy - A.ay * SK;
    // 脚下一圈淡影 + 花心暖光
    ctx.save(); ctx.globalAlpha *= .42; ctx.fillStyle = 'rgba(16,6,8,1)'; ctx.beginPath(); ctx.ellipse(d.fx + 4, d.fy - 2, 30, 9, 0, 0, 7); ctx.fill(); ctx.restore();
    const ok = anim('lamp', 'stand_glow', now, x, y, w, h, d.ph || 0) || anim('lamp', 'stand_on', now, x, y, w, h);
    if (ok) { const cx = x + w * .73, cy = y + h * .3, k = .75 + .25 * Math.sin(now * 1.4 + d.fx * .01), r = 70; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(cx, cy, 2, cx, cy, r); g.addColorStop(0, `rgba(255,140,110,${.32 * k})`); g.addColorStop(1, 'rgba(255,60,60,0)'); ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); ctx.restore(); }
    return ok; };

  // ---------- ②③ 外苑长廊挂灯、地面点缀、④ 陈伯：放进地图物件 ----------
  const DECO = {
    a: [['puddle_02', 840, 400], ['old_lantern_01', 3260, 890], ['lily_02', 2300, 1336], ['dream_silk_02', 3960, 2290], ['old_umbrella_01', 1330, 2790], ['broken_clapper_01', 2880, 3318], ['lily_03', 610, 3310], ['puddle_03', 4200, 3312], ['petals_02', 1560, 3330], ['lily_01', 2040, 890]],
    b: [['dream_silk_01', 860, 390], ['petals_01', 3000, 392], ['lily_01', 3480, 870], ['puddle_01', 2760, 1830], ['old_umbrella_02', 4200, 2310], ['broken_clapper_02', 1080, 2310], ['old_lantern_02', 850, 2790], ['lily_02', 4200, 2790], ['dream_silk_03', 3720, 3310], ['puddle_02', 2520, 3310]] };
  const CHEN = [2790, 3240];   // r496 陈伯站的地方（外苑入口东边死胡同）
  function build(m) { const z = zoneOf(m), def = TMAPS[m]; if (!z || z === 'c' || !def || !def.baked) return; const B = def.baked;
    B.objs = (B.objs || []).filter(o => o.id !== 'r525_obj');
    const ob = (k, x, y, w, h, sy, flat, extra) => B.objs.push(Object.assign({ id: 'r525_obj', uid: 'r525_' + z + '_' + k + '_' + Math.round(x) + '_' + Math.round(y), img: B.ground, r525: Object.assign({ k }, extra || {}), x, y, w, h, sy, flat: !!flat, flip: false, noBlock: true, noPre: true }));
    for (const [k, fx, fy] of DECO[z] || []) { const A = M.deco[k]; if (!A) continue; ob('deco', fx - A.ax, fy - A.ay, A.w, A.h, fy - 200, true, { d: k, fx, fy, ph: (fx * 3 + fy) % 97 / 10 }); }
    if (z === 'a') {
      ob('chen', CHEN[0] - 60, CHEN[1] - 150, 120, 160, CHEN[1] + 2, false); } }
  tileSetMap = (orig => function (m) { try { build(m); } catch (e) { console.warn('R525', e); } return orig.apply(this, arguments); })(tileSetMap);

  // 陈伯：姿势跟着台词走（照面吓一跳 → 呆呆站着；提请求时侧耳听；交任务作揖）
  const CH = { pose: 'idle', t0: 0 };
  const setPose = p => { CH.pose = p; CH.t0 = performance.now(); };
  const CUE = [['吓了一跳', 'startle'], ['可能顺手替老汉除掉几只', 'listen'], ['花魇那事，二位若是得空', 'listen'], ['这本破册子是老汉在花根底下捡的', 'bow'], ['……也是，二位有要事在身', 'idle']];
  say = (orig => function (who, text) { try { if (who === '陈伯' || who === '打更的老人') { const s = String(text || ''); const c = CUE.find(([k]) => s.indexOf(k) >= 0); if (c) setPose(c[1]); } } catch (e) {} return orig.apply(this, arguments); })(say);
  setInterval(() => { try { if (CH.pose !== 'idle' && !dialog && !choice && performance.now() - CH.t0 > 1500) setPose('idle'); } catch (e) {} }, 400);
  for (const k of ['陈伯', '打更的老人']) { try { const key = 'r525_p_chen'; if (!Object.getOwnPropertyDescriptor(IMG, key)) { let v = null; Object.defineProperty(IMG, key, { configurable: true, enumerable: true, set(x) { v = x; }, get() { return v || pic('chen/portrait') || undefined; } }); }
      SPEAKERS[k] = Object.assign({}, SPEAKERS[k] || {}, { p: key, color: '#e8d6a8' }); } catch (e) {} }

  // 挂灯紧跟在长廊那两块前景后面画（前景行另有一趟，按 sy 排不到它前面）
  function drawHang(x0, t) { const A = M.lamp.hang_glow, HK = 1.7; for (const [hx, hy] of M.hang || []) { if (hx < x0 || hx >= x0 + 1260) continue; const ph = (hx % 17) / 5, x = hx - A.ax * HK, y = hy - A.ay * HK, sw = Math.sin(t * 1.1 + ph) * .05;   // 挂灯放大到原来红宫灯那么大（连吊绳）
      ctx.save(); ctx.translate(hx, hy); ctx.rotate(sw); ctx.translate(-hx, -hy); if (!anim('lamp', 'hang_glow', t, x, y, A.w * HK, A.h * HK, ph)) anim('lamp', 'hang_on', t, x, y, A.w * HK, A.h * HK);
      { const op = ctx.globalCompositeOperation, ga = ctx.globalAlpha; ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = ga * (.55 + .2 * Math.sin(t * 1.6 + ph)); anim('lamp', 'hang_glow', t, x, y, A.w * HK, A.h * HK, ph); ctx.globalAlpha = ga; ctx.globalCompositeOperation = op; }   // 红墙前红灯看不清：再叠一层「变亮」，像原来宫灯那样亮着
      ctx.restore();
      const cx = hx, cy = hy + 40, k = .7 + .3 * Math.sin(t * 1.6 + ph), r = 34; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, r); g.addColorStop(0, `rgba(255,150,110,${.22 * k})`); g.addColorStop(1, 'rgba(255,60,60,0)'); ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); ctx.restore(); } }
  drawBaked = (orig => function (o, now) { if (o && o.id === 'r443_ov' && /_a_ov_14_[12]$/.test(o.uid || '') && zoneOf(world && world.mapName) === 'a') { const r = orig.apply(this, arguments); try { drawHang(o.x, performance.now() / 1000); } catch (e) {} return r; }
    if (!o || o.id !== 'r525_obj') return orig.apply(this, arguments);
    try { const d = o.r525, t = performance.now() / 1000;
      if (d.k === 'deco') { anim('deco', d.d, t, o.x, o.y, o.w, o.h, d.ph); return; }
      if (d.k === 'hang') { const sw = Math.sin(t * 1.1 + d.ph) * .05; ctx.save(); ctx.translate(d.hx, d.hy); ctx.rotate(sw); ctx.translate(-d.hx, -d.hy);
        if (!anim('lamp', 'hang_glow', t, o.x, o.y, o.w, o.h, d.ph)) anim('lamp', 'hang_on', t, o.x, o.y, o.w, o.h); ctx.restore();
        const cx = d.hx, cy = d.hy + 26, k = .7 + .3 * Math.sin(t * 1.6 + d.ph), r = 40; ctx.save(); ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(cx, cy, 1, cx, cy, r); g.addColorStop(0, `rgba(255,130,100,${.35 * k})`); g.addColorStop(1, 'rgba(255,60,60,0)'); ctx.fillStyle = g; ctx.fillRect(cx - r, cy - r, r * 2, r * 2); ctx.restore(); return; }
      if (d.k === 'chen') { const A = M.chen[CH.pose] || M.chen.idle, sc = .6, w = A.w * sc, h = A.h * sc, x = CHEN[0], y = CHEN[1] + 4;
        if (window.R534_CHEN && R534_CHEN(x, y, sc, t)) return;   // R534：倒地叫醒那一段由 r534 画
        let im; if (CH.pose === 'idle') { const f = t * 8, i = Math.floor(f) % A.n, u = sm(f - Math.floor(f)); im = pic('chen/idle_' + String(i + 1).padStart(2, '0'));
          const im2 = pic('chen/idle_' + String((i + 1) % A.n + 1).padStart(2, '0'));
          ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.26)'; ctx.beginPath(); ctx.ellipse(x, y - 3, 26, 7, 0, 0, 7); ctx.fill(); ctx.restore();
          if (im) { ctx.save(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -h, w, h); if (im2 && u > .02) { ctx.globalAlpha *= u; ctx.drawImage(im2, -w / 2, -h, w, h); } ctx.restore(); return; } }
        im = pic('chen/' + CH.pose + '_01'); if (!im) im = pic('chen/idle_01'); if (!im) return;
        ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.26)'; ctx.beginPath(); ctx.ellipse(x, y - 3, 26, 7, 0, 0, 7); ctx.fill(); ctx.translate(x, y); ctx.scale(-1, 1); ctx.drawImage(im, -w / 2, -h, w, h); ctx.restore(); return; }
    } catch (e) {} })(drawBaked);
  window.R525 = { M, DECO, CH, setPose, build };
})();
