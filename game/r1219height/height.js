// R1219 · 人物身高统一（作者 12-19：「人物建模我让你对了多少次？为什么还出现这种大小不一样的」）
// 唯一来源：r1219height/std.js 的 HEIGHT_STD（标准表）+ HEIGHT_CAT（谁属于哪一类）。这里只负责量和缩。
// 做法：在所有画人物的入口最外层（drawActorT / drawBaked）包一层——
//   ① 叶孤星（站立帧）在每张图上画出来的「不透明像素包围盒高度」作基准 1.00；
//   ② 每个 NPC / 路人 / 站立的烘焙人像，前几帧照常画、同时量它真画出来的不透明高度（排除影子、名字、头顶图标），
//      算出系数 = 标准值 × 叶孤星高度 ÷ 它的高度，结果缓存在这个人身上（换图/换贴图会重量）；
//   ③ 以后每帧以「脚底」为中心按系数缩放。新增的 NPC 不用手调，自动对齐。
// 不动：叶孤星本人、队友（不缩不换帧）、地图怪、坐在桌边画进家具里的人、标「特殊」的（灵兽、石像、仙鹤…）。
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
      if (t >= 0) r = { t: t / h, b: (b + 1) / h, l: l / w, r: (rr + 1) / w, fill: n / (w * h) };
    } catch (e) { r = null; }
    if (OPQ.size > 6000) OPQ.clear();
    OPQ.set(k, r); return r;
  }
  const FXSRC = /(aura|glow|halo|light|ring|beam|_fx|fx_|shadow|spark)/i;
  const ready = im => im && (im.naturalWidth || im.width) > 1 && im.complete !== false;
  // 记录一次绘制里的贴图；同时照常画
  let TRACE = null, LIVE = null;
  function hook(fn, self, args) {
    const prev = ctx.drawImage, own = Object.hasOwn(ctx, 'drawImage'), rec = [];
    ctx.drawImage = function (im, ...p) { try { rec.push([im, p, this.getTransform()]); } catch (e) {} return prev.call(this, im, ...p); };
    let r; try { r = fn.apply(self, args); } finally { if (own) ctx.drawImage = prev; else delete ctx.drawImage; }
    return [r, rec];
  }
  // 把记录换算成屏幕上的不透明包围盒：{top,bottom,sig,bad}
  function box(rec, fsx) {
    const items = []; let bad = false;
    for (const [im, p, M] of rec) {
      if (!im) continue;
      if (!ready(im)) { bad = true; continue; }
      if (FXSRC.test(im.src || '')) continue;                    // 光环 / 光柱 / 法阵光：不是身体
      const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
      let sx = 0, sy = 0, sw = iw, sh = ih, dx, dy, dw, dh;
      if (p.length === 8) [sx, sy, sw, sh, dx, dy, dw, dh] = p; else if (p.length === 4) [dx, dy, dw, dh] = p; else if (p.length === 2) { [dx, dy] = p; dw = iw; dh = ih; } else continue;
      const H = Math.abs(dh * M.d); if (!(H > 0)) continue;
      const cxs = M.a * (dx + dw / 2) + M.c * (dy + dh / 2) + M.e;
      if (fsx != null && Math.abs(cxs - fsx) > Math.max(36, H * 0.45)) continue;   // 不在这个人脚上方的贴图（顺手画的法阵光、别处特效）不算
      if (Math.abs(dw * M.a) > H * 2.2) continue;
      items.push({ im, sx, sy, sw, sh, dx, dy, dw, dh, M, H });
    }
    if (!items.length) return { bad, none: true };
    const maxH = Math.max(...items.map(i => i.H));
    let top = Infinity, bottom = -Infinity, sig = '';
    for (const i of items) {
      if (i.H < maxH * 0.4 || i.H < 24) continue;                 // 小图标、光点、头顶标记不算
      if (Math.abs(i.dw * i.M.a) > i.H * 3.2) continue;            // 横着的光带 / 地面特效不算
      const o = opaque(i.im, i.sx, i.sy, i.sw, i.sh); if (!o) continue;
      const cx = i.dx + i.dw / 2, y1 = i.M.b * cx + i.M.d * (i.dy + i.dh * o.t) + i.M.f, y2 = i.M.b * cx + i.M.d * (i.dy + i.dh * o.b) + i.M.f;
      top = Math.min(top, y1, y2); bottom = Math.max(bottom, y1, y2);
      if (i.H === maxH) sig = idOf(i.im) + ':' + Math.round(i.sw) + 'x' + Math.round(i.sh);
    }
    if (TRACE) TRACE.push(items.map(i => ({ src: (i.im.src || i.im.constructor.name || '').slice(-60), s: [i.sx, i.sy, i.sw, i.sh].map(Math.round), H: Math.round(i.H), o: opaque(i.im, i.sx, i.sy, i.sw, i.sh) })));
    if (!(bottom > top)) return { bad, none: true };
    return { top, bottom, h: bottom - top, sig, bad };
  }
  const czNow = () => { try { return typeof CZ === 'function' ? CZ() || 1 : 1; } catch (e) { return 1; } };   // 屏幕上的人物倍数（叶孤星、NPC 同一帧同一个值）
  const med = a => { const s = a.slice().sort((x, y) => x - y); return s[s.length >> 1]; };
  // ---------- 叶孤星基准 ----------
  const HERO = { h: 0, s: [], m: null, md: 1, any: 0 };   // h：站立时（入口坐标系里）的不透明高度
  const HERO0 = 98.7;   // 叶孤星站立高度 ÷ 人物镜头倍数，12-19 各图实测都是这个值；量到偏离 6% 以上的（进图过场、传送光里放大的那几帧）不采信
  let heroGlobal = HERO0;   // 实测：叶孤星站立高度 ÷ 人物镜头倍数，各图一样（12-19 量）；本局量到新值会替换
  try { heroGlobal = +localStorage.getItem('hgt_hero2') || 0; } catch (e) {}
  const isParty = a => a === world.player || a.follower != null || (world.followers || []).includes(a);
  const heroMap = {}, SEED = {};   // 12-19 实测：集市镜头下叶孤星的值
  function heroRef() {
    if (HERO.h) return HERO.h;
    const m = world && world.mapName; if (!m) return heroGlobal;
    if (!(m in heroMap)) { let v = 0; try { v = +localStorage.getItem('hgt_hero2_' + m) || 0; } catch (e) {} heroMap[m] = v; }
    return heroMap[m] || SEED[m] || heroGlobal;                                 // 这张图上次量过的叶孤星（集市镜头特殊，和别处不一样）
  }
  // ---------- 每个人的系数 ----------
  const LOG = new Map();   // 报告：map|name|key -> 记录
  function nameOf(x) {
    if (x.r60 && x._hgtName == null) {   // 集市路人：贴图件没名字，取脚下那个（隐藏的）可对话 NPC 的名字
      let best = '', bd = 140; const fx = x.ax != null ? x.ax : x.x + x.w / 2, fy = x.sy != null ? x.sy : x.y + x.h;
      for (const a of world.actors || []) if (a.npc && a.hidden) { const d = Math.hypot(a.x - fx, a.y - fy); if (d < bd) { bd = d; best = a.npc.name; } }
      x._hgtName = best || x.r60;
    }
    return x._hgtName || (x.npc && x.npc.name) || x.label || x.n || x.name || x.id || x.key || '?';
  }
  function catOf(x, baked) { try { return CATF()(nameOf(x), world.mapName, x, baked); } catch (e) { return '成年'; } }
  function decide(st, x, baked) {
    const ref = heroRef(); if (!ref || st.s.length < SAMPLES) return;
    const h = med(st.s), cat = st.cat, tgt = STD()[cat];
    st.ref = ref;
    st.raw = h / ref;
    if (tgt == null) { st.f = 1; st.why = '特殊（不缩）'; }
    else {
      let f = tgt * ref / h;
      if (Math.abs(f - 1) < TOL) f = 1;
      const pk = baked && window.HGT_VIEW && HGT_VIEW.extra ? HGT_VIEW.extra() : 1;   // R1219 青竹比例基准：烘焙站立人像不跟 AZ 放大，按图倍数放宽上限
      if (f < LIM[0] || f > LIM[1] * pk) { st.why = '系数超限 ' + f.toFixed(2) + '，未缩（贴图要查）'; f = 1; }
      st.f = f;
    }
    st.ob = med(st.ob_s);
    const key = world.mapName + '|' + nameOf(x) + '|' + (x.key || x.id || x.uid || '');
    LOG.set(key, { map: world.mapName, name: nameOf(x), key: x.key || x.id || '', baked: !!baked, cat, raw: +st.raw.toFixed(3), f: +st.f.toFixed(3), after: +(st.raw * st.f).toFixed(3), why: st.why || '', x: Math.round(x.x || 0), y: Math.round(x.ay || x.y || 0), scr: st.scr, sig: st.sig, hpx: +(h).toFixed(1), ref: +ref.toFixed(1) });
  }
  // 在入口坐标系里画（按脚底缩放）并量。系数按贴图签名缓存：换贴图时先沿用旧系数，量好新的再换，不闪。
  function run(fn, self, args, x, st, footX, footY, baked) {
    if (st.f != null && st.ref && heroRef() && Math.abs(heroRef() / st.ref - 1) > 0.02) { st.f = null; decide(st, x, baked); if (st.f != null) { st.fa = st.f; st.by = {}; st.by[st.sig] = { f: st.f, ob: st.ob, s: st.s.slice() }; } }   // 叶孤星的基准量准了：用已量的样本重算
    const M0 = ctx.getTransform(), d0 = M0.d || 1, f = OFF ? 1 : (st.fa || 1);
    const measuring = st.f == null || st.chk > 0 || LIVE;
    const go = () => {
      if (f === 1) return measuring ? hook(fn, self, args) : [fn.apply(self, args), null];
      const fy = footY + (st.ob || 0);
      ctx.save(); ctx.translate(footX, fy); ctx.scale(f, f); ctx.translate(-footX, -fy);
      try { return measuring ? hook(fn, self, args) : [fn.apply(self, args), null]; } finally { ctx.restore(); }
    };
    const [r, rec] = go();
    if (rec) {
      const b = box(rec, M0.a * footX + M0.c * footY + M0.e);
      if (LIVE && !b.none) LIVE.push([nameOf(x), Math.round(M0.a * footX + M0.c * footY + M0.e), Math.round(b.top), Math.round(b.bottom), +(st.fa || 1).toFixed(3)]);
      if (!b.none && !b.bad) {
        if (st.f != null) {
          st.chk--;
          if (b.sig !== st.sig) {
            const c = st.by[b.sig];
            if (c) { st.sig = b.sig; st.f = c.f; st.fa = c.f; st.ob = c.ob; st.s = c.s; }
            else { st.f = null; st.s = []; st.ob_s = []; st.why = ''; st.sig = b.sig; }
          }
        }
        if (st.f == null) {
          const hl = b.h / f / czNow();                            // 屏幕上的高度（去掉自己这层缩放），除以人物镜头倍数，和叶孤星同一把尺
          const botLocal = (b.bottom - M0.f) / d0;
          if (st.sig && b.sig !== st.sig) { st.s = []; st.ob_s = []; }
          st.scr = [Math.round(M0.a * footX + M0.e), Math.round(b.top), Math.round(b.bottom)];
          st.hloc = b.h / f / d0;
          st.sig = b.sig; st.s.push(hl); st.ob_s.push(f === 1 ? botLocal - footY : (st.ob || 0));
          decide(st, x, baked);
          if (st.f != null) { st.fa = st.f; st.by[st.sig] = { f: st.f, ob: st.ob, s: st.s.slice() }; }
        }
      }
    }
    return r;
  }
  function stOf(x, baked) {
    const m = world.mapName;
    let st = x._hgt;
    if (!st || st.m !== m) st = x._hgt = { m, s: [], ob_s: [], f: null, fa: 1, chk: 0, cat: catOf(x, baked), sig: '', by: {} };
    return st;
  }
  // 每隔一会儿再核对一次贴图有没有换
  setInterval(() => { try { for (const a of world.actors || []) if (a._hgt && a._hgt.f != null) a._hgt.chk = 1; for (const o of (world.map && world.map.T && world.map.T.objs) || []) if (o._hgt && o._hgt.f != null) o._hgt.chk = 1; } catch (e) {} }, 1500);

  let depth = 0;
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
        if (!b.none && !b.bad && !a.moving && Math.abs(hv / HERO0 - 1) < 0.06) { HERO.s.push(hv); if (HERO.s.length >= 3) { HERO.h = med(HERO.s); heroGlobal = HERO.h; try { localStorage.setItem('hgt_hero2', HERO.h.toFixed(2)); localStorage.setItem('hgt_hero2_' + m, HERO.h.toFixed(2)); } catch (e) {} } }
        return r;
      }
      if (!a.npc && !a.label && !a.key) return o.apply(this, arguments);
      // 让旧的 R550 / R167 对这个人不再缩（统一由这里定）
      if (!OFF) { a._r550m = m; a._r550f = 1; a._r167k = 1; }
      const party = isParty(a);
      if (party) return o.apply(this, arguments);                   // 队友：不缩不换帧
      const st = stOf(a, false);
      depth++; try { return run(o, this, arguments, a, st, a.x, a.y, false); } finally { depth--; }
    };
    fn._hgt = 1; return fn;
  }
  // 烘焙在地图里的站立人像（集市访客、守门弟子等）：标准表里有名字、或 R782 / R60 认得的才算人
  function bakedPerson(o) {
    if (!o || o.flat) return false;
    if (o.hgt === false) return false;
    if (o.hgt === true) return true;
    if (o.r60 && o.pose) return true;
    if (window.R782 && R782.baked && R782.baked(o)) return true;
    const n = o.n || o.name; if (!n) return false;
    return !!(window.HEIGHT_BAKED_PERSON && HEIGHT_BAKED_PERSON(n, world.mapName, o));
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
  function install() {
    if (typeof drawActorT === 'function' && !drawActorT._hgt) drawActorT = wrapActor(drawActorT);
    if (typeof drawBaked === 'function' && !drawBaked._hgt) drawBaked = wrapBaked(drawBaked);
  }
  install();
  window.addEventListener('load', () => setTimeout(install, 0));
  setInterval(install, 2000);                                      // 后来又包了一层的脚本：我们重新包在最外层（重入时内层直接放行）
  // 头顶名字 / 任务「!」：落到量出来的头顶上方
  const k0 = window.R167_K_OF;
  window.R167_K_OF = a => {
    const st = a && a._hgt;
    if (st && st.f != null && !OFF && st.s.length) { const h = (st.hloc || 0) * (st.fa || 1), ob = (st.ob || 0) * 1; const hh = a.h || 108; return Math.max(.4, Math.min(1.6, (h - ob + 4) / hh)); }
    return 1;
  };
  window.HGT = {
    OFF, HERO, LOG,
    report: () => [...LOG.values()],
    reset() { LOG.clear(); for (const a of world.actors || []) delete a._hgt; for (const o of (world.map && world.map.T && world.map.T.objs) || []) delete o._hgt; },
    hero: () => heroRef(),
    live: on => { const r = LIVE; LIVE = on ? [] : null; return r; },
    // 调试：把某个人下一次的绘制拆开看（贴图、裁切框、屏幕高度、不透明上下沿）
    trace(a, isBaked) { TRACE = []; const st = a._hgt; const keep = st && st.f; try { if (st) st.chk = 1; if (a === world.player) { HERO.s = []; HERO.m = world.mapName; } ctx.save(); if (isBaked) drawBaked(a, performance.now() / 1000); else drawActorT(a, performance.now() / 1000); ctx.restore(); return TRACE; } finally { TRACE = null; } },
  };
})();
