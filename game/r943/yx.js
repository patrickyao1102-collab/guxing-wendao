// ================= R943 · 隐藏支线《星湖月下》（12-23：台词 Gemini 写，一字不改；接在《星湖边的折纸鹤》后面，过两天的夜里走到星湖边触发）=================
// 作者 12-23 定：全在星湖大地图上演，两人和叶孤星一样大，镜头就是平时走路的镜头，只轻推一点；动作让画面自己走，不出字。
// 画面：Codex R1014（便服走路图、七段两人合画的动作）、R1012（流萤、月光碎波、半身像）。湖水、月影、星点是星湖地图自己的夜层。
// 声音：r1003vo/xhyx/ —— 配音 xhyx_001～021 由 r1003vo/vo.js 按台词自动放；配乐 bgm_10、湖水 amb_lake 在这里起落，不是电子合成音。
(function () {
  if (window.GX_RELEASE || !window.R943S || !window.R943Q || typeof tileSetMap !== 'function') return;
  const R = R943S, ID = 'r943_yuexia', MAP = 'tj_yj_b', F = () => (S.flags = S.flags || {}), now = () => performance.now(), nap = R.nap;
  const V = '叶孤星', X = '星旋', Z = '周砚·紧张', Z2 = '周砚·温柔', L = '柳青青·害羞', L2 = '柳青青·含泪';
  const READY = !new URLSearchParams(location.search).has('yxoff');   // 单独关掉：网址加 ?yxoff
  // ---- 图 ----
  Object.assign(R.ANI, { yx_look: [16, 7, 264, 250], yx_turn: [10, 7, 264, 250], yx_face: [16, 7, 264, 250], yx_give: [20, 7, 264, 250], yx_pin: [24, 7, 264, 250], yx_hand: [20, 7, 264, 250], yx_lean: [28, 7, 264, 250], yx_fly: [24, 6, 456, 322], yx_glit: [24, 4, 480, 168] });
  const DUO = { s: .418, ax: 120, ay: 245 };   // 两人合画的画布：脚底中点、缩放（和走路图一样高）
  const NEED = ['yx_look', 'yx_turn', 'yx_face', 'yx_give', 'yx_pin', 'yx_hand', 'yx_lean', 'yx_fly', 'yx_glit'];
  try { for (const [n, id] of [[Z, 'zhouyan_yx1'], [Z2, 'zhouyan_yx2'], [L, 'liuqingqing_yx1'], [L2, 'liuqingqing_yx2']]) { const key = 'p_' + id, im = {}; Object.defineProperty(IMG, key, { configurable: true, get() { if (!im.o) { im.o = new Image(); im.o.onload = () => { im.ok = 1; }; im.o.src = 'r943/p/' + id + '.webp?v=1'; } return im.ok ? im.o : undefined; } }); SPEAKERS[n] = { p: key, name: n.split('·')[0] }; } } catch (e) { console.warn('yx', e); }
  // 这一场月影和两人都在画面左边：说话的人立绘放到右边，不挡着他们
  let on = false;
  drawDialog = (o => function () {
    const d = dialog; if (!on || !d || !d.p) return o.apply(this, arguments);
    const p = d.p, im = IMG[p], k = ease(d.slide);
    if (im && im.width) { const ph = 500, pw = ph * im.width / im.height; ctx.save(); ctx.globalAlpha = k; ctx.translate(lerp(W + pw, W + 6, k), H - ph + 6); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, pw, ph); ctx.restore(); }
    d.p = null; try { return o.apply(this, arguments); } finally { d.p = p; }
  })(drawDialog);
  // ---- 声音 ----
  const BG = 'lib_xhyx', DIR = 'r1003vo/xhyx/'; let g0 = null, amb = null; const alog = (k, v, s) => { try { window.__AL && __AL.push(['mix', k, v, s]); } catch (e) {} };
  try { if (window.BGM_LIB) BGM_LIB.tracks[BG] = { no: '星湖', name: '星湖月下', group: (BGM_LIB.groups || [])[0], kind: 'bgm', file: DIR + 'bgm_10.mp3', vol: .8, desc: '小云雀 Seed Audio 1.5 · 支线《星湖月下》专属', dur: 115 }; } catch (e) {}
  const mute = () => { try { return AUD.muted || !AUD.mode; } catch (e) { return true; } };
  function music(level, sec) { alog('bgm', level, sec); try { const g = AUD.musicGain; if (!g) return; if (g0 == null) g0 = g.gain.value; const t = AC.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(g0 * level, t + sec); } catch (e) {} }
  function sound(start) {
    try {
      if (start) { alog('start', 1, 3); if (mute()) return; BGM29.play(BG, { at: 0, fin: 3, fout: 2 }); music(1, 3);
        const a = amb = new Audio(DIR + 'amb_lake.mp3?v=1'); a.loop = true; a.volume = 0; a.play().catch(() => {}); const t0 = now(), id = setInterval(() => { const k = Math.min(1, (now() - t0) / 3000); a.volume = .6 * k; if (k >= 1 || amb !== a) clearInterval(id); }, 50); }
      else { alog('end', 0, 2.5); if (g0 != null) { const v = g0; g0 = null; const g = AUD.musicGain, t = AC.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(g.gain.value, t); g.gain.linearRampToValueAtTime(v, t + 2); } if (window.BGM29) BGM29.resume();
        const a = amb; amb = null; if (a) { const v0 = a.volume, t0 = now(), id = setInterval(() => { const k = Math.min(1, (now() - t0) / 1800); a.volume = v0 * (1 - k); if (k >= 1) { clearInterval(id); a.pause(); a.removeAttribute('src'); } }, 50); } }
    } catch (e) { console.warn('yx', e); }
  }
  // ---- 夜色与光：画在星湖自己的夜层之后（世界坐标）----
  //  夜再深一点（只有月影、灯下、两人身边亮着）→ 月光碎波从月影往岸边铺 → 流萤
  const AT = [428, 790];   // 湖边石栏旁，月影正下方
  const pic = k => R.pic('r943/a/' + k + '.webp?v=1');
  function cell(k, f, x, y, w, h) { const im = pic(k); if (!im) return false; const [n, c, cw, ch] = R.ANI[k]; f = ((f % n) + n) % n; ctx.drawImage(im, (f % c) * cw, Math.floor(f / c) * ch, cw, ch, x, y, w, h); return true; }
  let LM = null;
  function lightMap() {
    if (LM) return LM; const K = 4, c = LM = document.createElement('canvas'); c.width = Math.ceil(1894 / K); c.height = Math.ceil(1066 / K); const x = c.getContext('2d'); x.scale(1 / K, 1 / K);
    const B = [112, 127, 184]; x.fillStyle = `rgb(${B})`; x.fillRect(0, 0, 1894, 1066); x.globalCompositeOperation = 'lighten';
    const hole = (cx, cy, r, col, sy = 1) => { x.save(); x.translate(cx, cy); x.scale(1, sy); const g = x.createRadialGradient(0, 0, 0, 0, 0, r); for (let i = 0; i <= 6; i++) { const u = i / 6, e = u * u * (3 - 2 * u); g.addColorStop(u, `rgb(${col.map((v, q) => Math.round(v + (B[q] - v) * e))})`); } x.fillStyle = g; x.fillRect(-r, -r, r * 2, r * 2); x.restore(); };
    hole(398, 320, 330, [255, 255, 255], .9); hole(398, 520, 270, [208, 220, 250], 1.1); hole(AT[0], AT[1] - 55, 250, [246, 246, 255], .8);
    for (const [lx, ly] of [[154, 735], [718, 975], [779, 625], [1202, 820], [1328, 225], [1409, 80], [1845, 130]]) hole(lx, ly, 190, [255, 232, 190], .95);
    return c;
  }
  // 叶孤星走过时，身上也落一点月光，不然远远看只剩一团黑
  let L2M = null;
  function lightNow() {
    const m = lightMap(), p = world.player; if (!p || p.hidden) return m;
    const c = L2M || (L2M = document.createElement('canvas')); if (c.width !== m.width) { c.width = m.width; c.height = m.height; } const x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.drawImage(m, 0, 0); x.globalCompositeOperation = 'lighten'; x.setTransform(.25, 0, 0, .25, p.x / 4, (p.y - 62) / 4);
    const g = x.createRadialGradient(0, 0, 0, 0, 0, 150); g.addColorStop(0, 'rgb(250,250,255)'); g.addColorStop(.45, 'rgb(212,218,242)'); g.addColorStop(1, 'rgb(112,127,184)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 150, 0, 7); x.fill(); return c;
  }
  const buf = document.createElement('canvas'); buf.width = 480; buf.height = 168;
  const GLIT = [[400, 392, 128, .9, 0], [402, 446, 150, .85, 9], [400, 508, 168, .78, 15], [396, 574, 196, .68, 4], [394, 640, 220, .55, 19]];   // 中心 x、y、宽、浓淡、错开几格
  function glitter(t) {
    const x0 = buf.getContext('2d'), im = pic('yx_glit'); if (!im) return; const [n, c, cw, ch] = R.ANI.yx_glit;
    for (const [x, y, w, al, ph] of GLIT) { const f = (Math.floor(t * 8) + ph) % n, h = w * .7;
      x0.setTransform(1, 0, 0, 1, 0, 0); x0.globalCompositeOperation = 'source-over'; x0.clearRect(0, 0, 480, 168); x0.drawImage(im, (f % c + .25) * cw, Math.floor(f / c) * ch, cw * .5, ch, 0, 0, 480, 168);
      x0.globalCompositeOperation = 'destination-in'; x0.setTransform(240, 0, 0, 84, 240, 84); const g = x0.createRadialGradient(0, 0, .2, 0, 0, 1); g.addColorStop(0, '#fff'); g.addColorStop(1, 'rgba(255,255,255,0)'); x0.fillStyle = g; x0.fillRect(-1, -1, 2, 2);
      ctx.globalAlpha = al * (.85 + .15 * Math.sin(t * .9 + ph)); ctx.globalCompositeOperation = 'screen'; ctx.drawImage(buf, x - w / 2, y - h / 2, w, h); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(buf, x - w / 2, y - h / 2, w, h); }
  }
  const FLY = [[720, 738, 500, 0, 1, 1], [165, 800, 400, 11, .9, -1], [1130, 610, 560, 5, .85, 1], [960, 1010, 460, 17, .7, -1]];   // 草丛、芦苇、石缝里的流萤：x、脚下 y、宽、错开、浓淡、左右翻
  let ONE = null;
  function flies(t) {
    for (const [x, y, w, ph, al, fl] of FLY) { const h = w * 322 / 456, f = Math.floor(t * 7) + ph, a = al * (.85 + .15 * Math.sin(t * 1.3 + ph)); ctx.save(); ctx.translate(x, y); if (fl < 0) ctx.scale(-1, 1);
      ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a; cell('yx_fly', f, -w / 2, -h, w, h); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; cell('yx_fly', f, -w / 2, -h, w, h); ctx.restore(); }
    if (ONE && ONE.a > 0) { const im = pic('yx_one'), r = 21, g = ONE.a * (.72 + .28 * Math.sin(t * 4.8)); if (im) for (const op of ['source-over', 'lighter']) { ctx.globalCompositeOperation = op; ctx.globalAlpha = g; ctx.drawImage(im, ONE.x - r, ONE.y - r, r * 2, r * 2); } }
  }
  function hookNight() { if (!window.R779Maps || !R779Maps.high || R779Maps.high._yx) return; R779Maps.high = (o => function () { const r = o.apply(this, arguments); if (on && world.mapName === MAP) { ctx.save(); try { const t = now() / 1000; ctx.imageSmoothingEnabled = true; ctx.globalCompositeOperation = 'multiply'; ctx.globalAlpha = 1; ctx.drawImage(lightNow(), 0, 0, 1894, 1066); glitter(t); flies(t); } catch (e) { console.warn('yx', e); } ctx.restore(); } return r; })(R779Maps.high); R779Maps.high._yx = 1; }   // R779 比这里晚载入：开演时再接上
  // ---- 两人 ----
  const CALM = [12, 13, 14, 15, 0, 1, 0, 15, 14, 13];   // 风停的时候：衣角只轻轻动
  function duo(k, o) { const a = R.kit; if (!a) return; Object.assign(a, { k, t0: now(), seq: null, loop: true, fps: 7 }, o); }
  const once = async (k, fps, from = 0, to) => { const n = R.ANI[k][0], e = to == null ? n - 1 : to, q = []; for (let i = from; i <= e; i++) q.push(i); duo(k, { seq: q, fps, loop: false }); await nap(q.length / fps * 1000); };
  async function scene() {
    const P = () => world.player;
    hookNight(); on = true;
    try {
      sound(true);
      await R.go({ shi: '子', map: MAP, zoom: 1, cam: [947, 533], at: [1362, 588, 'left'], need: NEED, prep() {
        P().hidden = true;
        for (const [n, x, y, sk] of [['周砚', 770, 766, 'a/yx_zhou_walk'], ['柳青青', 834, 757, 'a/yx_liu_walk']]) { const a = R.make(n, x, y, 'left'); a._skin = sk; a._slow = 1.7; }
      } });
      // 两人从东边沿着湖慢慢走来，在石栏旁停下看湖
      R.pan(700, 640, 1.08, 11000);
      const go = (n, pts) => (async () => { for (const [x, y] of pts) await R.walk(n, x, y, { straight: true, spd: 42 }); })();
      await Promise.all([go('周砚', [[640, 780], [AT[0] - 27, AT[1]]]), go('柳青青', [[704, 774], [AT[0] + 27, AT[1]]])]);
      R.turn('周砚', 'up'); await nap(500); R.turn('柳青青', 'up'); await nap(500);
      R.kit = R.clip('yx_look', AT[0], AT[1], Object.assign({ seq: CALM, fps: 4, sh: 0 }, DUO)); R.thing(AT[0], AT[1] - 1, a => { ctx.fillStyle = 'rgba(0,0,0,.26)'; for (const d of [-20, 19]) { ctx.beginPath(); ctx.ellipse(a.x + d, a.y, 19, 5.5, 0, 0, 7); ctx.fill(); } }); R.drop('周砚'); R.drop('柳青青');
      R.pan(560, 720, 1.15, 12000); await nap(2600);   // 谁也没先开口，只有水声
      music(.5, 1.5);
      await R.lines([
        [Z, '柳师妹，夜里露水重，你冷不冷？'],
        [L, '不冷，今夜没起风。'],
        [async () => { await once('yx_turn', 8); duo('yx_face', { fps: 6 }); await nap(700); }],   // 转过来，面对面
        [Z, '你今晚这身浅青裙子，很好看。'],
        [L, '周师兄平时眼里不只有剑吗，这也看得出？'],
        [Z, '你的事我都记得。你吃包子爱挑葱花，下雨总忘带伞，晒药总爱蹲东边。'],
        [L, '连这些都记着，周师兄哪有自己说的那么笨。'],
        [async () => { await nap(500); await once('yx_give', 7, 0, 9); await nap(300); }],   // 低头从怀里摸出一个小布包
        [Z, '这个给你。我借了打铁师叔的炉子，自己敲了十来天。'],
        async () => { await once('yx_give', 7, 10); duo('yx_give', { seq: [18, 19], fps: 1.4 }); },
        ['', '布包展开，里头是一支小小银簪，簪头磨着一朵青莲。'],
        [L, '真巧……就是这簪身怎么打得笔直，像柄小剑似的？'],
        [Z, '打顺手了，总觉得不直不结实……要是不好看，我明天重打。'],
        [L, '好看的，我喜欢。周师兄，能替我戴上吗？'],
        [async () => { await nap(400); await once('yx_pin', 6, 0, 6); duo('yx_pin', { seq: [6, 7], fps: 2.2 }); }],   // 她侧过身，把耳边碎发拢到脑后
        ['', '周砚屏住气，捏着银簪的手有些发抖，比头一回握剑还紧张。'],
        [async () => { music(1, 2.5); await once('yx_pin', 6, 8, 12); await nap(900); await once('yx_pin', 6, 13); await nap(900); }],   // 簪子慢慢插进发髻，两人都顿住了；配乐自然起来
        [async () => { duo('yx_face', { fps: 6 }); const x0 = 545, x1 = 652, y0 = AT[1] - 70; ONE = { x: x0, y: y0, a: 0 }; await tween(5600, t => { const e = t < .5 ? t / .5 : 1, d = t < .5 ? 0 : (t - .5) / .5, q = d * d * (3 - 2 * d); ONE.a = Math.min(1, t * 8, (1 - t) * 6); ONE.x = d ? lerp(AT[0], x1, q) : lerp(x0, AT[0], e * e * (3 - 2 * e)); ONE.y = lerp(y0 - 8, 690, q) + Math.sin(t * 13) * 7 - Math.sin(q * Math.PI) * 34; }); ONE = null; music(.5, 2); await nap(600); }],   // 一只萤火虫从两人中间飞过，落进芦苇
        [Z, '柳师妹……不，青青，外门大比快到了。'],
        [L, '嗯，我看你这阵子每晚都练到很晚。'],
        [Z, '我资质平平，比不过那些师兄弟。万一这次还是赢不了，进不了内门……'],
        [Z, '我怕我配不上你。'],
        [async () => { await nap(900); }],
        [L2, '周砚，你看着我。'],
        [async () => { await nap(1000); }],
        [L2, '我从没指望你去赢什么大比，也不稀罕你多风光。'],
        [L2, '下雨时有人悄悄放伞，夜里有人陪我看月亮，就很好了。'],
        [Z2, '……我嘴笨，不会说好听的。但我以后一定护着你，不让你受委屈。'],
        [async () => { await nap(300); await once('yx_hand', 6); duo('yx_hand', { seq: [18, 19], fps: 1.2 }); await nap(1500); }],   // 她碰碰他的手，他愣一下，慢慢握住
        [async () => { music(1, 3); await once('yx_lean', 7, 0, 13); duo('yx_lean', { seq: [14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27], fps: 6 }); await nap(4600); }],   // 一起转向湖面，她把头靠到他肩上；两人静静看着水里的月亮
        [async () => {   // 镜头慢慢拉远：远处树影里，叶孤星停了一下
          const p = P(); p.x = 1655; p.y = 66; p.alpha = 1; p.hidden = false; R.pan(947, 533, 1, 9000); await nap(1500); for (const [x, y] of [[1560, 260], [1452, 452], [1372, 566]]) await R.walk(p, x, y, { straight: true, spd: 74 }); R.turn(p, 'left'); await nap(2600); await R.walk(p, 1398, 540, { straight: true, spd: 40, face: 'left' }); await nap(700); music(.5, 2); }],
        [X, '……挺好的。'],
        [V, '稀奇啊，你今天居然没瞎起哄？'],
        [X, '这么安静的月亮，吵什么。走吧小子，把湖边留给他们。'],
        [async () => { const p = P(); music(.9, 3); await nap(500); for (const [x, y] of [[1452, 452], [1560, 260], [1665, 50]]) await R.walk(p, x, y, { straight: true, spd: 70 }); p.hidden = true; await nap(3600); alog('bgm', 0, 3); await fadeOut(2600); }],   // 转身沿石阶走远，湖边只剩满地月光和流水声
      ]);
      return true;
    } finally { on = false; ONE = null; LM = L2M = null; sound(false); world.player.alpha = 1; world.player.hidden = false; }
  }
  // ---- 触发：折纸鹤做完、又过了两天，夜里走到星湖边 ----
  const due = () => { const f = F(); return (f.sq && (f.sq.r943_crane || {}).s >= 3) && !((f.sq[ID] || {}).s >= 3) && (f.qz_day || 1) >= (f.r943_cday || -9) + 2 && (f.sq.r943_jishuang || {}).s !== 1; };
  const night = () => F().qz_shi === '戌' || F().qz_shi === '子';
  let busy = false, tm = 0;
  async function play() { if (busy) return; busy = true; let ok = false; try { ok = await R943T.run(scene); } catch (e) { console.warn('yx', e); } finally { busy = false; } if (ok) await R943Q.finish(ID); }
  const enter = tileSetMap;
  tileSetMap = function () {
    const r = enter.apply(this, arguments);
    // 星湖不在「天剑宗五时辰」那份名单里，进来一律变白天：时钟走到戌、子时来，这一趟就让湖边也是夜里
    try { const f = F(), C = f.clk; if (READY && world.mapName === MAP && due() && !f.qz_shi && C && (C.shi === '戌' || C.shi === '子')) { f.qz_shi = C.shi; f.res_tod = 'night'; } } catch (e) {}
    try { clearInterval(tm); if ((READY || window.R943YX_TEST) && world.mapName === MAP && due() && !busy) { const t0 = now();
      tm = setInterval(() => { try { if (world.mapName !== MAP || !due()) return clearInterval(tm); const p = world.player;
        if (now() - t0 < 1500 || !night() || busy || dialog || choice || battle || world.locked || R.on() || S.menu || (window.LOADING_SHOWN && LOADING_SHOWN() > 0)) return;
        if (p.x > 1330 || p.y < 540) return;   // 走到湖边这一片才触发
        clearInterval(tm); void play(); } catch (e) { clearInterval(tm); } }, 300); } } catch (e) { console.warn('yx', e); }
    return r;
  };
  window.R943YX = { play, scene, due };
})();
