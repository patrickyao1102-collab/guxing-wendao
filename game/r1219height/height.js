// R1219 · 人物身高统一（作者 12-19：「人物建模我让你对了多少次？为什么还出现这种大小不一样的」）
// 唯一来源：r1219height/std.js 的 HEIGHT_STD（标准表）+ HEIGHT_CAT（谁属于哪一类）。这里只负责量和缩。
// 做法：在所有画人物的入口最外层（drawActorT / drawBaked）包一层——
//   ① 叶孤星（站立帧）在每张图上画出来的「不透明像素包围盒高度」作基准 1.00；
//   ② 每个 NPC / 路人 / 站立的烘焙人像，前几帧照常画、同时量它真画出来的不透明高度（排除影子、名字、头顶图标），
//      算出系数 = 标准值 × 叶孤星高度 ÷ 它的高度，结果缓存在这个人身上（换图/换贴图会重量）；
//   ③ 以后每帧以「脚底」为中心按系数缩放。新增的 NPC 不用手调，自动对齐。
// 不动：叶孤星本人、地图怪、坐在桌边画进家具里的人、标「特殊」的（灵兽、石像、仙鹤…）。12-23 起队友也按同一把尺对齐（只缩放，不换帧）。
// 头顶名字 / 任务「!」跟着落到头顶上方（接管 R167_K_OF）。旧的 R167 / R550 自动缩放对 NPC 让位（它们只缩不放、只量一次，会漏）。
// 关掉：网址加 ?hgtoff（只量不缩，检查脚本用它量「改前」）。报告：HGT.report()
(() => {
  'use strict';
  if (window.HGT || typeof drawActorT !== 'function') return;
  const Q = location.search;
  const OFF = /[?&]hgtoff\b/.test(Q);
  const STD = () => window.HEIGHT_STD || { 成年: 1 };
  const CATF = () => window.HEIGHT_CAT_OF || (() => '成年');
  const TOL = 0.012;                   // 差 1.2% 以内不动（避免无谓重采样）
  const SAMPLES = 4;                   // 量 4 帧取中位数
  const LIM = [0.6, 1.45];            // 超出这个范围的系数多半是贴图问题（拿大旗 / 大片透明边），不硬拉，列进报告
  const IDS = new WeakMap(); let IDN = 0;
  const idOf = im => { let i = IDS.get(im); if (!i) { i = ++IDN; IDS.set(im, i); } return i; };
  const OPQ = new Map();
  const oc = document.createElement('canvas'), ox = oc.getContext('2d', { willReadFrequently: true });
  // 贴图（裁切框内）不透明像素的上 / 下沿（0..1）。alpha>110 才算：贴图里自带的半透明影子、光晕不算身高
  function opaque(img, sx, sy, sw, sh) {
    const k = idOf(img) + '|' + Math.round(sx) + ',' + Math.round(sy) + ',' + Math.round(sw) + ',' + Math.round(sh);
    if (OPQ.has(k)) return OPQ.get(k);
    let r = null;
    try {
      const s = Math.min(1, 200 / Math.max(sw, sh)), w = Math.max(1, Math.round(sw * s)), h = Math.max(1, Math.round(sh * s));
      oc.width = w; oc.height = h; ox.clearRect(0, 0, w, h); ox.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
      const d = ox.getImageData(0, 0, w, h).data; let t = -1, b = -1, l = w, rr = -1, n = 0;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 110) { if (t < 0) t = y; b = y; if (x < l) l = x; if (x > rr) rr = x; n++; }
      if (t >= 0) {
        // 12-23：城卫、护卫手里的长枪比头高一截，原来连枪尖一起算身高 → 人被压矮一成多。头顶 = 从上往下第一行「连着的不透明宽度够粗」的；细杆子只有高出 4% 以上才扣掉（发髻、簪子照旧算）
        // 只扣「偏在身子一侧」的细杆子（长枪、幡杆）；正头顶上的发髻、发冠照旧算身高
        const H1 = b - t + 1, need = Math.max(3, H1 * .062); let ht = t, sx1 = 0, n1 = 0;
        for (let y = t; y < b; y++) { let run = 0, m = 0; for (let x = 0; x < w; x++) { if (d[(y * w + x) * 4 + 3] > 110) { if (++run > m) m = run; } else run = 0; } if (m >= need) { ht = y; break; } for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 110) { sx1 += x; n1++; } }
        let sx2 = 0, n2 = 0; for (let y = ht; y <= b; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 110) { sx2 += x; n2++; }
        if ((ht - t) / H1 < .04 || !n1 || !n2 || Math.abs(sx1 / n1 - sx2 / n2) < H1 * .09) ht = t;
        r = { t: ht / h, t0: t / h, b: (b + 1) / h, l: l / w, r: (rr + 1) / w, fill: n / (w * h) };
      }
    } catch (e) { r = null; }
    if (OPQ.size > 6000) OPQ.clear();
    OPQ.set(k, r); return r;
  }
  const FXSRC = /(?:^|[\/_\-.])(?:aura|glow|halo|light|ring|beam|fx\d*|shadow|spark)s?(?=[\/_\-.\d]|$)/i;   // 按整个词认（12-23：原来 wandering_blade 里的 ring 也算光环，外地刀客 / 散修没被量到、一直大一圈）
  const FXC = new WeakMap();
  const isFx = im => { let v = FXC.get(im); if (v !== undefined) return v; const u = im.src || ''; v = !!u && !u.startsWith('data:') && FXSRC.test(u.replace(/^[a-z]+:\/\/[^/]*\//, '').replace(/\?.*$/, '')); if (ready(im)) FXC.set(im, v); return v; };
  const ready = im => im && (im.naturalWidth || im.width) > 1 && im.complete !== false;
  // 记录一次绘制里的贴图；同时照常画
  let TRACE = null, LIVE = null;
  function hook(fn, self, args) {
    const prev = ctx.drawImage, own = Object.hasOwn(ctx, 'drawImage'), rec = [];
    ctx.drawImage = function (im, ...p) { try { rec.push([im, p, this.getTransform()]); } catch (e) {} return prev.call(this, im, ...p); };
    let r; try { r = fn.apply(self, args); } finally { if (own) ctx.drawImage = prev; else delete ctx.drawImage; }
    return [r, rec];
  }
  // 成套动作图（扫地、扇火、劈柴、写字……一张图里站着蹲着都有）：同一个人在图里按统一比例画，按「站直时占格子多高」算，不按当前动作的高度算——蹲下就该矮
  const CFC = new WeakMap();
  const cellOf = im => { let v = CFC.get(im); if (v !== undefined) return v; v = 0; const u = im.src || ''; if (!u.startsWith('data:')) for (const [re, f] of window.HEIGHT_CELL || []) if (re.test(u)) v = f; if (ready(im)) CFC.set(im, v); return v; };
  // 把记录换算成屏幕上的不透明包围盒：{top,bottom,sig,bad}
  function box(rec, fsx) {
    const items = []; let bad = false;
    for (const [im, p, M] of rec) {
      if (!im) continue;
      if (!ready(im)) { bad = true; continue; }
      if (isFx(im)) continue;                    // 光环 / 光柱 / 法阵光：不是身体
      const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
      let sx = 0, sy = 0, sw = iw, sh = ih, dx, dy, dw, dh;
      if (p.length === 8) [sx, sy, sw, sh, dx, dy, dw, dh] = p; else if (p.length === 4) [dx, dy, dw, dh] = p; else if (p.length === 2) { [dx, dy] = p; dw = iw; dh = ih; } else continue;
      const H = Math.abs(dh * M.d); if (!(H > 0)) continue;
      const cxs = M.a * (dx + dw / 2) + M.c * (dy + dh / 2) + M.e;
      if (fsx != null && Math.abs(cxs - fsx) > Math.max(36 * dprNow(), H * 0.45)) continue;   // 不在这个人脚上方的贴图（顺手画的法阵光、别处特效）不算
      if (Math.abs(dw * M.a) > H * 2.2) continue;
      items.push({ im, sx, sy, sw, sh, dx, dy, dw, dh, M, H });
    }
    if (!items.length) return { bad, none: true };
    const maxH = Math.max(...items.map(i => i.H));
    let top = Infinity, bottom = -Infinity, sig = '', src = '';
    for (const i of items) {
      if (i.H < maxH * 0.4 || i.H < 24 * dprNow()) continue;                 // 小图标、光点、头顶标记不算
      if (Math.abs(i.dw * i.M.a) > i.H * 3.2) continue;            // 横着的光带 / 地面特效不算
      const o = opaque(i.im, i.sx, i.sy, i.sw, i.sh); if (!o) continue;
      const cx = i.dx + i.dw / 2, y1 = i.M.b * cx + i.M.d * (i.dy + i.dh * o.t) + i.M.f, y2 = i.M.b * cx + i.M.d * (i.dy + i.dh * o.b) + i.M.f;
      const cf = cellOf(i.im);
      top = Math.min(top, cf ? Math.max(y1, y2) - cf * i.H : Math.min(y1, y2)); bottom = Math.max(bottom, y1, y2);
      if (i.H === maxH) { sig = idOf(i.im) + ':' + Math.round(i.sw) + 'x' + Math.round(i.sh) + ':' + Math.round(i.sy / i.sh * 4); src = (i.im.src || '').slice(0, 200); if (src.startsWith('data:')) src = ''; }
    }
    if (TRACE) TRACE.push(items.map(i => ({ src: (i.im.src || i.im.constructor.name || '').slice(-60), s: [i.sx, i.sy, i.sw, i.sh].map(Math.round), H: Math.round(i.H), o: opaque(i.im, i.sx, i.sy, i.sw, i.sh) })));
    if (!(bottom > top)) return { bad, none: true };
    return { top, bottom, h: bottom - top, sig, src, bad };
  }
  // 12-22 作者反馈（后山守夜弟子比叶孤星高一截）：高清屏（手机、Mac）的画布比逻辑尺寸大 SCALE×dpr 倍，原来没除掉，
  //   叶孤星量出来翻倍、被「偏离 6% 不采信」挡掉，NPC 系数也超限不缩——所以真机上一直是原始大小，只有 1 倍屏测试时是对的。
  const dprNow = () => { try { return typeof cv !== 'undefined' && cv.width && typeof W === 'number' ? cv.width / W || 1 : 1; } catch (e) { return 1; } };
  const czNow = () => { try { return (typeof CZ === 'function' ? CZ() || 1 : 1) * dprNow(); } catch (e) { return 1; } };   // 屏幕上的人物倍数（叶孤星、NPC 同一帧同一个值）
  const med = a => { const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1]; };
  // ---------- 叶孤星基准 ----------
  const HERO = { h: 0, s: [], m: null, md: 1, any: 0 };   // h：站立时（入口坐标系里）的不透明高度
  const HERO_K = { tj_market: 1.2 };   // 天剑集市的人物在 r91_market.js 里另外放大 1.2 倍（12-23 查出：原来没算进来，叶孤星比集市里所有人大一圈）
  const HERO0 = 98.7;   // 叶孤星站立高度 ÷ 人物镜头倍数，12-19 各图实测都是这个值；量到偏离 6% 以上的（进图过场、传送光里放大的那几帧）不采信
  let heroGlobal = HERO0;   // 实测：叶孤星站立高度 ÷ 人物镜头倍数，各图一样（12-19 量）；本局量到新值会替换
  try { heroGlobal = +localStorage.getItem('hgt_hero4') || HERO0; } catch (e) {}
  const isParty = a => a === world.player || a.follower != null || (world.followers || []).includes(a);
  const heroMap = {}, SEED = {};   // 12-19 实测：集市镜头下叶孤星的值
  function heroRef() {
    const m = world && world.mapName; if (!m) return heroGlobal;
    if (HERO.h && HERO.m === m) return HERO.h;
    if (!(m in heroMap)) { let v = 0; try { v = +localStorage.getItem('hgt_hero4_' + m) || 0; } catch (e) {} heroMap[m] = v; }
    return heroMap[m] || heroGlobal * (HERO_K[m] || 1);                                 // 这张图上次量过的叶孤星（集市镜头特殊，和别处不一样）
  }
  // ---------- 每个人的系数 ----------
  const LOG = new Map();   // 报告：map|name|key -> 记录
  let NAMES = {};
  function nameOf(x) {
    if (x.r60 && x._hgtName == null) {   // 集市路人：贴图件没名字，取脚下那个（隐藏的）可对话 NPC 的名字
      let best = '', bd = 140; const fx = x.ax != null ? x.ax : x.x + x.w / 2, fy = x.sy != null ? x.sy : x.y + x.h;
      for (const a of world.actors || []) if (a.npc && a.hidden) { const d = Math.hypot(a.x - fx, a.y - fy); if (d < bd) { bd = d; best = a.npc.name; } }
      x._hgtName = best || x.r60;
    }
    return x._hgtName || (x.npc && x.npc.name) || x.label || x.n || x.name || x._r943 || x._r943b || x._r341 || (x.key && NAMES[x.key]) || x.id || x.key || '?';
  }
  function catOf(x, baked) { try { return CATF()(nameOf(x), world.mapName, x, baked); } catch (e) { return '成年'; } }
  // 一张贴图量出来的高度 → 系数（12-23 改：第一帧画之前就先量，不再先按原大小画 4 帧再跳；人一走动 / 转身 / 换动作图立刻换到那张图自己的系数，原来最多要等 1.5 秒）
  // 认不出 / 量不出的人：照标准处理，同时记进这张名单（window.HGT_MISS），反馈导出时带走
  const MISS = window.HGT_MISS = [], MK = {};
  function miss(x, why, src) { try { const m = world.mapName, k = m + '|' + nameOf(x) + '|' + why.slice(0, 4); if (MK[k] || MISS.length > 200) return; MK[k] = 1; MISS.push({ 图: m, 人: nameOf(x), key: x.key || x.id || '', 原因: why, 素材: (src || '').slice(-60) }); } catch (e) {} }
  function factor(st, e, x, baked) {
    const ref = heroRef(), h = med(e.s);
    let cat = st.cat; const sp = spriteCat(e.src); if (sp && !st.named) cat = sp;
    const tgt = STD()[cat]; e.ref = ref; e.raw = h / ref; e.why = ''; e.cat = cat;
    let f = 1;
    if (tgt == null) e.why = '特殊（不缩）';
    else {
      f = tgt * ref / h;
      if (Math.abs(f - 1) < TOL) f = 1;
      const pk = baked && window.HGT_VIEW && HGT_VIEW.extra ? HGT_VIEW.extra() * (HERO_K[world.mapName] || 1) : 1;   // R1219 青竹比例基准：烘焙站立人像不跟 AZ 放大，按图倍数放宽上限
      if (baked && !x.r60 && !x.r704 && (f < LIM[0] || f > LIM[1] * pk)) { miss(x, '立件系数 ' + f.toFixed(2) + ' 不像站着的人，没动', e.src); f = 1; }   // 地图立件只凭名字认，大小差太多多半是树 / 家具，绝不硬拉
      else if (f < LIM[0] || f > LIM[1] * pk) { miss(x, '系数 ' + f.toFixed(2) + ' 偏大，已按标准拉平', e.src); f = Math.max(.3, Math.min(3 * pk, f)); }   // 12-23：不再「认不出就保持原样」，一律按标准身高校正，再记进名单
    }
    e.f = f; e.ob = med(e.ob_s);
  }
  function use(st, e, x, baked) {
    st.e = e; st.f = st.fa = e.f; st.ob = e.ob; st.s = e.s; st.sig = e.sig; st.why = e.why; st.raw = e.raw; st.hloc = e.hloc; st.ref = e.ref;
    if (e.s.length === 1 || e.s.length === SAMPLES) LOG.set(world.mapName + '|' + nameOf(x) + '|' + (x.key || x.id || x.uid || ''), { map: world.mapName, name: nameOf(x), key: x.key || x.id || '', baked: !!baked, cat: e.cat, raw: +e.raw.toFixed(3), f: +e.f.toFixed(3), after: +(e.raw * e.f).toFixed(3), why: e.why || '', x: Math.round(x.x || 0), y: Math.round(x.ay || x.y || 0), sig: e.sig, src: (e.src || '').slice(-60), ref: +e.ref.toFixed(1) });
  }
  const spriteCat = src => { if (!src) return null; try { for (const [re, c] of window.HEIGHT_SPRITE || []) if (re.test(src)) return c; } catch (e) {} return null; };
  // 这个人此刻的「样子」：站 / 走、朝向、动作。样子变了才可能换贴图
  const keyOf = x => {
    let o = ''; if (x._hgx != null) { const dx = x.x - x._hgx, dy = x.y - x._hgy; if (Math.abs(dx) + Math.abs(dy) > .05) { o = Math.round(Math.atan2(dy, dx) / (Math.PI / 4)); x._hgt9 = 6; x._hgo = o; } else if (x._hgt9 > 0) { x._hgt9--; o = x._hgo; } }
    x._hgx = x.x; x._hgy = x.y;
    return (x.moving ? 'm' : 's') + o + (x.face || '') + (x.dir || '') + (x.talking ? 't' : '') + (x._act ? x._act.id || 'a' : '') + (x._a142 ? x._a142.k : '') + (x._r135cast != null ? 'c' : '') + (x._f || 0) + (x.pose ? x.pose.action || '' : '');
  };
  function probe(fn, self, args) {   // 只记录要画什么，不画出来
    const rec = [], own = Object.hasOwn(ctx, 'drawImage'), prev = ctx.drawImage;
    ctx.save(); ctx.globalAlpha = 0;
    ctx.drawImage = function (im, ...p) { try { rec.push([im, p, this.getTransform()]); } catch (e) {} };
    try { fn.apply(self, args); } catch (e) {} finally { if (own) ctx.drawImage = prev; else delete ctx.drawImage; ctx.restore(); }
    return rec;
  }
  // 每一帧都盯着「这个人这一笔到底画的是哪张贴图」（只记编号，不读像素，很便宜）：一换图立刻换到那张图自己的系数，不等下一次抽查
  let WATCH = null, LSH = false;   // LSH：载入画面还盖着
  const WD = function (im, a, b, c, d, e, f, g, h) {
    if (WATCH) { const n = arguments.length, H = n === 9 ? h : n === 5 ? d : im && im.height || 0; if (H > WATCH.H) { WATCH.H = H; WATCH.im = im; if (n === 9) { WATCH.w = c; WATCH.h = d; WATCH.y = b; } else WATCH.w = WATCH.h = WATCH.y = 0; } }
    return CanvasRenderingContext2D.prototype.drawImage.apply(this, arguments);
  };
  const quick = w => w.im ? idOf(w.im) + ':' + Math.round(w.w) + 'x' + Math.round(w.h) + ':' + (w.h ? Math.round(w.y / w.h * 4) : 0) : '';
  function take(st, rec, f, x, footX, footY, M0, baked, key) {
    const b = box(rec, M0.a * footX + M0.c * footY + M0.e); if (b.none || b.bad) return b;
    b.sig += key[0];                                                 // 站着和走着分开量（同一行里站姿格和迈步格高度会差几个百分点）
    const d0 = M0.d || 1; let e = st.by[b.sig];
    if (!e) e = st.by[b.sig] = { sig: b.sig, src: b.src, s: [], ob_s: [] };
    if (e.s.length < SAMPLES) {
      e.s.push(b.h / f / czNow());                                   // 屏幕上的高度（去掉自己这层缩放），除以人物镜头倍数，和叶孤星同一把尺
      e.ob_s.push(f === 1 ? (b.bottom - M0.f) / d0 - footY : (st.ob || 0));
      if (e.hloc == null) e.hloc = b.h / f / d0;
      factor(st, e, x, baked);
    } else if (!LSH) {   // 1223 自己纠错：集市柳娘偶尔一进图就小一圈——头几帧量到了别的东西，之后再也不复量，一直小着。现在每次抽查都对一下，连着三次都差 6% 以上、而且三次量得一致，就按新的重算（每张图最多纠 3 次，动作幅度大的不会来回变）
      const hv = b.h / f / czNow(), o = e.off || (e.off = []);
      if (Math.abs(hv / med(e.s) - 1) > .06) { o.push(hv); if (o.length >= 3) { const c = o.slice(-3); if (Math.max(...c) / Math.min(...c) < 1.03 && (e.fix = (e.fix || 0) + 1) <= 3) { e.s = c; e.ob_s = c.map(() => f === 1 ? (b.bottom - M0.f) / d0 - footY : (st.ob || 0)); e.hloc = b.h / f / d0; factor(st, e, x, baked); } e.off = []; } } else o.length = 0;
    }
    st.k[key] = e; use(st, e, x, baked); return b;
  }
  // 在入口坐标系里画（按脚底缩放）并量
  function run(fn, self, args, x, st, footX, footY, baked) {
    const M0 = ctx.getTransform(), key = keyOf(x), ref = heroRef();
    if (st.ref && Math.abs(ref / st.ref - 1) > 0.012) { for (const g in st.by) factor(st, st.by[g], x, baked); if (st.e) use(st, st.e, x, baked); st.ref = ref; }   // 叶孤星的基准量准了：用已量的样本重算
    if (key !== st.key || !st.e) {
      st.key = key; const e = st.k[key];
      if (e) { if (e !== st.e) use(st, e, x, baked); st.chk = 1; }
      else if (!(st.miss > 40 && st.miss % 30)) { const b = take(st, probe(fn, self, args), 1, x, footX, footY, M0, baked, key); if (b.none || b.bad) { st.miss = (st.miss || 0) + 1; st.key = null; } else { st.miss = 0; st.chk = SAMPLES; } }   // 图还没载到：下一帧再量
      else { st.miss++; if (st.miss === 240) miss(x, '一直没画出贴图'); }
    }
    const f = OFF ? 1 : (st.fa || 1), measuring = st.chk > 0 || LIVE;
    const go = () => {
      if (f === 1) return measuring ? hook(fn, self, args) : [fn.apply(self, args), null];
      const fy = footY + (st.ob || 0);
      ctx.save(); ctx.translate(footX, fy); ctx.scale(f, f); ctx.translate(-footX, -fy);
      try { return measuring ? hook(fn, self, args) : [fn.apply(self, args), null]; } finally { ctx.restore(); }
    };
    if (!Object.hasOwn(ctx, 'drawImage')) ctx.drawImage = WD;
    const w0 = WATCH, w = WATCH = { H: 0, im: null, w: 0, h: 0, y: 0 };
    let r, rec; try { [r, rec] = go(); } finally { WATCH = w0; }
    if (!st.noW && w.im) {
      const q = quick(w) + key[0];
      if (rec && st.chk > 0) st.q = q;
      else if (q !== st.q) { st.q = q; const e = st.qk[q]; if (e) use(st, e, x, baked); else { st.key = null; st.e = null; st.k = {}; if (++st.qn > 60) st.noW = 1; } }   // 没见过的图：下一帧画之前先量；每帧都是新画布的（极少）就不盯了
    }
    if (rec) {
      if (LIVE) { const b = box(rec, M0.a * footX + M0.c * footY + M0.e); if (!b.none) LIVE.push([nameOf(x), Math.round(M0.a * footX + M0.c * footY + M0.e), Math.round(b.top), Math.round(b.bottom), +(st.fa || 1).toFixed(3), { cat: st.e ? st.e.cat : st.cat, src: b.src }]); }
      if (st.chk > 0) { st.chk--; const b = take(st, rec, f, x, footX, footY, M0, baked, key); if (!b.none && !b.bad && st.q) st.qk[st.q] = st.e; }
    }
    return r;
  }
  const namedOf = x => { try { const n = String(nameOf(x) || '').replace(/\s/g, ''), N = window.HEIGHT_NAME || {}; return !!(N[world.mapName + '/' + n] || N[n]); } catch (e) { return false; } };
  function stOf(x, baked) {
    const m = world.mapName;
    let st = x._hgt;
    if (!st || st.m !== m) st = x._hgt = { m, s: [], f: null, fa: 1, chk: 0, cat: catOf(x, baked), named: namedOf(x), sig: '', by: {}, k: {}, qk: {}, qn: 0, key: null };
    return st;
  }
  // 每隔一会儿再核对一次贴图有没有换
  setInterval(() => { try { for (const a of world.actors || []) if (a._hgt && a._hgt.f != null) a._hgt.chk = 1; for (const o of (world.map && world.map.T && world.map.T.objs) || []) if (o._hgt && o._hgt.f != null) o._hgt.chk = 1; } catch (e) {} }, 1500);

  let depth = 0;
  // 剧情里没有名字、只有图集编号的临时演员
  const KEYNAME = { w_yunting: '云霆', b_yunting: '云霆', w_linxue: '林雪', b_linxue: '林雪', w_luochen: '洛尘', w_shenle: '神乐', w_xingxuan: '星旋', w_father: '叶擎苍', w_zhao: '赵师弟', n_linyi: '林溪', w_disciple: '弟子' };
  NAMES = KEYNAME;
  function person(a) {
    if (a.r957g || a.r964 || a.r968 || a.r965) return false;                 // 药草、可摇的树、再战的旗、塔里的魂火
    if (a._r135 === 'pud' || a._r135 === 'star' || a.r2) return false;       // 水渍、星光；黑风寨过场（自带统一倍率的动作帧）
    if (a._stgDraw && (a._stgAct || !(a.npc && a.npc.name))) return false;                  // 支线小戏里的道具、剑光
    if (a.npc && (a.npc.hot || a.npc.cub || a.npc.r142vat || a.npc.r139cat)) return false;   // 热点、幼兽、水缸、小猫
    if ((a.npc && a.npc.name) || a.label || a.name || a._r943 || a._r943b || a._r341) return true;
    if (KEYNAME[a.key]) return true;
    if (a.key && a.key !== 'none' && a.key !== 'n_cub') { miss(a, '没名字，按成年处理'); return true; }   // 只有图集编号的临时演员：默认当大人
    return false;
  }
  function wrapActor(o) {
    const fn = function (a, now) {
      if (depth || !a || a.hidden || a.mob || a.fire || battle || a.j2) return o.apply(this, arguments);   // a.j2：月下赠衣等剧情帧自带统一倍率，不再按人缩放（否则云霆被放大、比叶孤星大一圈）
      const m = world && world.mapName;
      if (a === world.player) {
        // 叶孤星：量站立（不走）时的高度作基准；画法一点不动。进图头 20 帧不量（进图过场 / 镜头还在变），之后每 15 帧取一次，最多 15 次取中位数
        if (HERO.m !== m) { HERO.m = m; HERO.s = []; HERO.h = 0; HERO.k = 0; }
        HERO.k++;
        const want = LIVE || (!a.moving && HERO.k > 20 && HERO.s.length < 15 && HERO.k % 15 === 0);
        if (!want) { depth++; try { return o.apply(this, arguments); } finally { depth--; } }
        depth++; let r, rec; try { [r, rec] = hook(o, this, arguments); } finally { depth--; }
        const M0 = ctx.getTransform(), b = box(rec, M0.a * a.x + M0.c * a.y + M0.e);
        if (LIVE && !b.none) LIVE.push(['叶孤星', Math.round(M0.a * a.x + M0.e), Math.round(b.top), Math.round(b.bottom), 1]);
        const hv = !b.none && b.h / czNow();
        if (!b.none && !b.bad && !a.moving && Math.abs(hv / (HERO0 * (HERO_K[m] || 1)) - 1) < 0.06) { HERO.s.push(hv); if (HERO.s.length >= 3) { HERO.h = med(HERO.s); heroGlobal = HERO.h / (HERO_K[m] || 1); try { localStorage.setItem('hgt_hero4', heroGlobal.toFixed(2)); localStorage.setItem('hgt_hero4_' + m, HERO.h.toFixed(2)); } catch (e) {} } }
        return r;
      }
      if (!person(a)) return o.apply(this, arguments);
      // 让旧的 R550 / R167 对这个人不再缩（统一由这里定）
      if (!OFF) { a._r550m = m; a._r550f = 1; a._r167k = 1; }
      const st = stOf(a, false);
      depth++; try { return run(o, this, arguments, a, st, a.x, a.y, false); } finally { depth--; }
    };
    fn._hgt = 1; if (o._stg) fn._stg = o._stg; return fn;
  }
  // 烘焙在地图里的站立人像（集市访客、守门弟子等）：标准表里有名字、或 R782 / R60 认得的才算人
  function bakedPerson(o) {
    if (!o || o.flat) return false;
    if (o.hgt === false) return false;
    if (o.hgt === true) return true;
    if (o.r60 && o.pose) return true;
    if (window.R782 && R782.baked && R782.baked(o)) return true;
    if (o.r704 && /^(guard\d|uncle|awake)$/.test(o.clip || '')) return true;   // 无锋谷门口守谷弟子、叔祖
    if (o._hgtP != null) return o._hgtP;
    const n = o.n || o.name || o.id; if (!n || !window.HEIGHT_BAKED_PERSON) return (o._hgtP = false);
    return (o._hgtP = !!HEIGHT_BAKED_PERSON(n, world.mapName, o));
  }
  function wrapBaked(o) {
    const fn = function (ob, now) {
      if (depth || battle || !bakedPerson(ob)) return o.apply(this, arguments);
      const st = stOf(ob, true);
      const fx = ob.ax != null ? ob.ax : ob.x + ob.w / 2, fy = ob.sy != null ? ob.sy : ob.y + ob.h;
      // 烘焙件不跟人物一起放大（AZ），比较时把叶孤星换算到同一坐标系
      depth++; try { return run(o, this, arguments, ob, st, fx, fy, true); } finally { depth--; }
    };
    fn._hgt = 1; return fn;
  }
  // 12-23：按「是不是我包的那一层」认，不看属性（有的脚本会把属性抄到自己外面那层上，害我们以为已经在最外层）
  let MA = null, MB = null;
  function install() {
    if (typeof drawActorT === 'function' && drawActorT !== MA) drawActorT = MA = wrapActor(drawActorT);
    if (typeof drawBaked === 'function' && drawBaked !== MB) drawBaked = MB = wrapBaked(drawBaked);
  }
  install();
  window.addEventListener('load', () => setTimeout(install, 0));
  setInterval(install, 700);                                      // 后来又包了一层的脚本：我们重新包在最外层（重入时内层直接放行）
  // 头顶名字 / 任务「!」：落到量出来的头顶上方
  const k0 = window.R167_K_OF;
  window.R167_K_OF = a => {
    const st = a && a._hgt;
    if (st && st.f != null && !OFF && st.s.length) { const h = (st.hloc || 0) * (st.fa || 1), ob = (st.ob || 0) * 1; const hh = a.h || 108; return Math.max(.4, Math.min(1.6, (h - ob + 4) / hh)); }
    return 1;
  };
  // ---------- 自检：同屏两个成人高度差超过 15% 就自动记下来（本机单独存，不进存档；反馈导出时一起带走）----------
  const DK = 'hgt_diff_log'; let DIFF = []; try { DIFF = JSON.parse(localStorage.getItem(DK) || '[]'); } catch (e) {}
  let ckT = 0, ckOn = 0;
  if (typeof frameInner === 'function') frameInner = (o => function () {
    try { const l = !!(window.LOADING_SHOWN && LOADING_SHOWN() > 0); if (LSH && !l) { for (const a of world.actors || []) delete a._hgt; for (const o of (world.map && world.map.T && world.map.T.objs) || []) delete o._hgt; } LSH = l; } catch (e) {}   // 1223：载入画面底下镜头、贴图还没定，那时量的都不算；画面一露出来就重新量（量完再画，看不出跳）
    install();                                                     // 支线小戏开演时会在最外面再包一层，当帧就包回来，别让人先按原大小闪一下
    const t = performance.now(); let on = false;
    try { on = t - ckT > 2500 && !battle && S.scene === drawMap && world.map && world.map.tile && !(window.LOADING_SHOWN && LOADING_SHOWN() > 0) && HERO.k > 40; } catch (e) {}
    if (!on || LIVE) return o.apply(this, arguments);
    ckT = t; LIVE = [];
    try { return o.apply(this, arguments); } finally { const L = LIVE; LIVE = null; try { check(L); } catch (e) {} }
  })(frameInner);
  function check(L) {
    const h = L.find(r => r[0] === '叶孤星'); if (!h) return; const hh = h[3] - h[2]; if (!(Math.abs(hh / czNow() / (HERO0 * (HERO_K[world.mapName] || 1)) - 1) < .06)) return;   // 骑着坐骑、打坐时不比
    ckOn++;
    for (const r of L) { if (r === h || !r[5]) continue; const cat = r[5].cat, tgt = STD()[cat]; if (tgt == null || tgt < .93) continue;
      const k = (r[3] - r[2]) / hh; if (Math.abs(k / tgt - 1) <= .15) continue;
      const id = world.mapName + '|' + r[0] + '|' + (r[5].src || ''); if (DIFF.some(d => d.id === id)) continue;
      DIFF.push({ id, 图: world.mapName, 人: r[0], 类: cat, 比叶孤星: +k.toFixed(2), 他高: Math.round((r[3] - r[2]) / dprNow()), 叶孤星高: Math.round(hh / dprNow()), 倍屏: +dprNow().toFixed(2), 素材: (r[5].src || '').slice(-60), 时: new Date().toLocaleString() });
      if (DIFF.length > 80) DIFF.shift(); try { localStorage.setItem(DK, JSON.stringify(DIFF)); } catch (e) {} }
  }
  // 反馈导出用：一段文字（没有异常就是空的）
  window.HGT_EXPORT = () => { try { return { 同屏身高差超15: DIFF, 没认出的人: MISS, 自检次数: ckOn }; } catch (e) { return null; } };
  window.HGT = {
    OFF, HERO, LOG,
    report: () => [...LOG.values()],
    reset() { LOG.clear(); for (const a of world.actors || []) delete a._hgt; for (const o of (world.map && world.map.T && world.map.T.objs) || []) delete o._hgt; },
    hero: () => heroRef(),
    // 1223：画在物件层里的人（塔里的虎卫十九、陆不归、裴昭……，生活区没名字的路人）自己缩放时用：px = 他站直时在自己那张图里有多少像素高 → 和叶孤星一样高要乘的倍数（物件层坐标，已含镜头远近和全局放大）
    sc: px => { try { return heroRef() * CZ() / VZ() / px; } catch (e) { return 0; } },
    live: on => { const r = LIVE; LIVE = on ? [] : null; return r; },
    // 调试：把某个人下一次的绘制拆开看（贴图、裁切框、屏幕高度、不透明上下沿）
    trace(a, isBaked) { TRACE = []; const st = a._hgt; const keep = st && st.f; try { if (st) st.chk = 1; if (a === world.player) { HERO.s = []; } ctx.save(); if (isBaked) drawBaked(a, performance.now() / 1000); else drawActorT(a, performance.now() / 1000); ctx.restore(); return TRACE; } finally { TRACE = null; } },
  };
})();
