// ================= R492 · 万妖塔一层（彼岸花海 外苑 / 中苑 / 内苑）细修（只进测试版）=================
// 作者 11-29 05:13：「检查一下彼岸花海这一层的所有地图，细化每一个细节……有的角落拼得不流畅、古古怪怪的；有一些素材放上去有点违和，
//                   比如这个灯本来不应该在那儿，或者灯就直接在栏杆上了……着重检查三个地图中的每一处地方，然后细化，让人一看就很想玩。」
// Claude 把三苑按网格逐块截了一遍（报告 /tmp/claude-0/n4/r492_report.md），这里修能用代码 + 现有素材修的：
//   ① 宝箱：R425「被盖住就挪」把塔里的箱子挪歪了（三苑的前景行是整条透明大图，箱子几乎都算「被盖住」）——
//      有的挪到了栏杆拐角上、法阵边上、法阵正中。这里按设计格子摆回去，脚底离南边栏杆留出一截；开没开过照旧认得。
//   ② 法阵：几座阵的下沿压到了栏杆底下（外苑花纹阵、两座月纹阵，内苑回中苑的花纹阵）——往北挪 24 像素，成对的落点一起挪。
//   ③ 地上灵光点（R379）别刷在法阵上：每座阵记一个看不见的「人」，灵光点按 NPC 的规矩绕开它。
//   ④ 外苑 (5～10, 10) 那条花圃里，底图残留了一截旧版金色栏杆，压在新朱栏后面露出一道金边 → 用同一条花圃上方的花补掉（软边）。
//   ⑤ 内苑：东北、西北两盏照魂灯的灯顶压在北墙栏杆上（作者说的「灯直接在栏杆上」）→ 往南挪到地砖上；
//      褐色短袄搭在栏杆顶上 → 挪到地上。
//   ⑥ 中苑忘川泉：泉池南沿的水面能走进去（随行的人站在水里）→ 挡路框往南补到水边。
//   ⑦ 动画：梦丝、贴地雾、落英、泉眼波光、祭柱呼吸原来是一帧一帧硬切（150～210 毫秒一帧，看着一跳一跳）→ 相邻两帧淡入淡出。
//   ⑧ 点缀（都是现有素材）：
//      外苑 / 中苑：玉翅魂蝶在走道上慢慢飞（原来整个外苑只有一只、还钉在原地扇翅膀）；空旷的庭院补几处彼岸落英、贴地薄雾；
//                   走道边上散着几件前人掉下的东西（发簪、木梳、破纱灯——Codex R473 的散落小物），一层「有人在这里迷过路」的味道。
//      内苑：Codex R473 交了大中小三款人茧（8 帧摇晃）一直没用上 → 挂进路边几处花圃里，轻轻晃。
// 都只在 wyt_f1a / b / c 生效；测试面板里有「一层细修」开关（记在本机，默认开），关掉就是原样。
(function () {
  if (!window.R443 || !R443.PADS || !window.TOWER || typeof TMAPS === 'undefined') return;
  const LSG = (k, d) => { try { const v = localStorage.getItem(k); return v == null ? d : v; } catch (e) { return d; } };
  let ON = LSG('gx_r492', '1') !== '0';
  const zoneOf = m => { const mm = /^wyt_f1([abc])$/.exec(m || ''); return mm ? mm[1] : null; };
  const curZ = () => zoneOf(typeof world !== 'undefined' && world && world.mapName);
  const sm = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  const IMGS = {}; const pic = src => { let o = IMGS[src]; if (!o) { o = IMGS[src] = new Image(); o.src = src; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(o); } catch (e) {} } return o.complete && o.naturalWidth ? o : null; };

  // ---------- ① 宝箱摆回设计位置（世界坐标，脚底）----------
  //   顺序和 R443 / R473 的 CHEST 表一致：外苑 [7,13] [19,1] [19,13] [3,9]；中苑 [19,1] [19,13] [13,5] [1,11]；内苑（R473 新画）[19,6] [16,11] [1,13] [3,3]
  const CHEST_AT = {
    a: [[1800, 3250], [4680, 420], [4680, 3250], [840, 2330]],
    b: [[4680, 420], [4680, 3250], [3240, 1285], [360, 2700]],
    c: [[4680, 1580], [3960, 2830], [360, 3255], [840, 890]] };
  const ckey = (m, c, r) => 'chest_' + m + '_' + c + '_' + r;
  function fixChests(m) { const z = zoneOf(m); if (!z || !world.chests) return; if (z === 'c' && !(window.R473I && R473I.on())) return;
    const F = S.flags = S.flags || {}, L = CHEST_AT[z];
    world.chests.forEach((ch, i) => { const at = L[i]; if (!at) return;
      const from = ch._from || [ch.c, ch.r], opened = !!(ch.opened || F[ckey(m, from[0], from[1])] || F[ckey(m, ch.c, ch.r)]);
      ch._from = from; ch.c = at[0] / 64 - .5; ch.r = at[1] / 64 - 1;
      if (opened) { ch.opened = true; F[ckey(m, ch.c, ch.r)] = 1; } else if (F[ckey(m, ch.c, ch.r)]) ch.opened = true; }); }

  // ---------- ② 法阵往北挪一点（格子坐标写成小数，R443 的 ctr() 照算）----------
  const PAD_DY = { a: { '13,1': -.1, '17,3': -.1, '13,13': -.1 }, c: { '9,12': -.12 } };
  function shiftPads() { const moved = {};
    for (const z of ['a', 'b', 'c']) { const D = PAD_DY[z]; if (!D) continue; for (const p of R443.PADS[z] || []) { if (p._r492) continue; const k = p.c[0] + ',' + p.c[1]; if (D[k] == null) continue; p._r492 = p.c.slice(); p.c = [p.c[0], p.c[1] + D[k]]; moved[z + k] = p.c; } }
    for (const z of ['a', 'b', 'c']) for (const p of R443.PADS[z] || []) { if (!p.to || p._r492to) continue; const k = p.to[0] + p.to[1][0] + ',' + p.to[1][1]; if (moved[k]) { p._r492to = p.to[1]; p.to = [p.to[0], moved[k]]; } } }
  function unshiftPads() { for (const z of ['a', 'b', 'c']) for (const p of R443.PADS[z] || []) { if (p._r492) { p.c = p._r492; delete p._r492; } if (p._r492to) { p.to = [p.to[0], p._r492to]; delete p._r492to; } } }

  // ---------- ③ 灵光点绕开法阵：每座阵一个看不见的「人」（cond 恒假，不会真的生成）----------
  function padNpcs(m) { const z = zoneOf(m), def = TMAPS[m]; if (!z || !def) return; def.npcs = (def.npcs || []).filter(n => !n.r492);
    if (!ON) return; for (const p of R443.PADS[z] || []) { const x = (p.c[0] + .5) * 240, y = (p.c[1] + .5) * 240 - 8; def.npcs.push({ key: 'none', c: x / 64 - .5, r: y / 64 - .8, name: '', hidden: true, r492: 1, cond: () => false }); } }

  // ---------- ⑤ 内苑物件挪位（改 R473 的物件表，R443 重建碰撞 / 交互点）----------
  const INNER_MOVE = { lamp_19_2: [0, 80], lamp_3_3: [0, 55], x_robe_2_17_10: [0, -62] };
  function moveInner(on) { try { if (!window.R473I) return; const M = R473I.meta(); let ch = false;
      for (const o of M.objs) { const d = INNER_MOVE[o.id]; if (!d) continue; const cur = o._r492 || [0, 0], want = on ? d : [0, 0], dx = want[0] - cur[0], dy = want[1] - cur[1]; if (!dx && !dy) continue;
        o.x += dx; o.bx += dx; o.y += dy; o.by += dy; if (o.blocks) o.blocks = [o.blocks[0] + dx, o.blocks[1] + dy, o.blocks[2] + dx, o.blocks[3] + dy]; o._r492 = want; ch = true; }
      return ch; } catch (e) { return false; } }

  // ---------- ⑥ 中苑忘川泉：南沿水面挡上 ----------
  function pondBlock(m) { if (m !== 'wyt_f1b' || !ON) return; try { const T = world.map.T, o = R443.Z('b').objs.find(q => q.id === 'wangchuan_pond'); if (!o) return;
      const x0 = o.x + o.w * .2, x1 = o.x + o.w * .8, y0 = o.y + o.h * .86, y1 = o.y + o.h * .95, cs = T.cs || 40;
      for (let r = Math.floor(y0 / cs); r <= Math.floor((y1 - 1) / cs); r++) for (let c = Math.floor(x0 / cs); c <= Math.floor((x1 - 1) / cs); c++) if (T.block[r]) T.block[r][c] = 1; } catch (e) {} }

  // ---------- ⑧ 点缀：外苑 / 中苑落英、薄雾（R443 现成的帧，挂进物件表）----------
  const META_ADD = {
    a: [['petal_fall', 2040, 2290, 400, 160, 3], ['petal_fall', 1080, 1690, 400, 160, 7], ['petal_fall', 4200, 2930, 400, 160, 9], ['ground_mist', 1320, 2350, 496, 112, 4], ['ground_mist', 3480, 650, 496, 112, 9]],
    b: [['petal_fall', 1320, 1010, 400, 160, 2], ['petal_fall', 2520, 2060, 400, 160, 8], ['petal_fall', 1080, 2290, 400, 160, 5], ['ground_mist', 1100, 2050, 496, 112, 3], ['ground_mist', 2640, 3260, 496, 112, 8]] };
  function addMeta() { const V = R443.ver && R443.ver(); if (V !== 'b' || !window.R443_META || !R443_META.b) return;
    for (const z of ['a', 'b']) { const M = R443_META.b[z]; if (!M || M._r492) continue; M._r492 = 1;
      for (const [kind, bx, by, w, h, sh] of META_ADD[z]) { const n = 12, fr = []; for (let i = 0; i < n; i++) fr.push(kind + '_' + String((i + sh) % n + 1).padStart(2, '0'));
        M.objs.push({ id: kind + '_r492_' + bx + '_' + by, type: kind === 'petal_fall' ? '彼岸落英' : '贴地薄雾', x: bx - w / 2, y: by - h, w, h, bx, by, cell: [Math.floor(bx / 240), Math.floor(by / 240)], frames: fr, ms: kind === 'petal_fall' ? 180 : 210, r492: 1 }); } } }
  function delMeta() { if (!window.R443_META || !R443_META.b) return; for (const z of ['a', 'b']) { const M = R443_META.b[z]; if (!M || !M._r492) continue; M.objs = M.objs.filter(o => !o.r492); delete M._r492; } }

  // ---------- ⑧ 点缀：散落小物、人茧（自己画的物件，插进当前地图的物件表，按脚底排序）----------
  const X = 'r473/inner/x/', XV = '?v=2';
  const PROPS = {
    a: [['hairpin_1', 1370, 905, 48, 46], ['comb_2', 3560, 2235, 54, 30], ['lantern_scrap_1', 4620, 1730, 79, 72]],
    b: [['comb_1', 640, 800, 54, 44], ['hairpin_2', 4230, 2240, 48, 43], ['lantern_scrap_2', 1290, 3215, 79, 71], ['hairpin_1', 2100, 560, 48, 46]] };
  // 人茧：放在内苑路边的花圃里（挡路格子里，不碰碰撞），脚底世界坐标；s 大小、相位错开
  const COCOON = { l: [84, 261], m: [75, 261], s: [53, 261] };
  const COCOONS = [['l', 1500, 1610, .78], ['m', 930, 1640, .7], ['s', 1880, 2330, .72], ['m', 3010, 1830, .8], ['l', 3700, 2060, .74], ['s', 4230, 2700, .7], ['m', 4380, 1250, .72]];
  function inject(m) { const z = zoneOf(m); if (!z || !ON) return; try { const T = world.map.T; T.objs = T.objs.filter(o => !o.r492);
      if (PROPS[z]) for (const [n, x, y, w, h] of PROPS[z]) T.objs.push({ bk: true, id: 'r492_obj', r492: { k: 'prop', src: X + n + '_static_01.webp' + XV }, img: 'r492_none', x: x - w / 2, y: y - h, w, h, sy: y, flat: false, noBlock: true, noPre: true });
      if (z === 'c' && window.R473I && R473I.on()) COCOONS.forEach(([k, x, y, s], i) => { const [w, h] = COCOON[k]; T.objs.push({ bk: true, id: 'r492_obj', r492: { k: 'cocoon', src: 'r492/cocoon_' + k + '.webp?v=1', fw: w, fh: h, ph: i * 1.37 }, img: 'r492_none', x: x - w * s / 2, y: y - h * s, w: w * s, h: h * s, sy: y, flat: false, noBlock: true, noPre: true }); });
      if (z === 'a' && R443.ver && R443.ver() === 'b') T.objs.push({ bk: true, id: 'r492_obj', r492: { k: 'patch' }, img: 'r492_none', x: 1240, y: 2520, w: 1220, h: 110, sy: -5e5, flat: true, noBlock: true, noPre: true });
    } catch (e) { console.warn('R492 inject', e); } }

  // ④ 外苑金边：从同一条花圃往上 75 像素取一条花，软边盖上（底图第一次画到时裁一次，存成小画布）
  let PATCH = null;
  function patch() { if (PATCH) return PATCH; try { const im = IMG[R443.K('a', 'base')]; if (!im || !im.naturalWidth) return null;
      const W0 = 1220, H0 = 110, sx = 1240, sy = 2445, k = im.naturalWidth / 5040, c = document.createElement('canvas'); c.width = W0; c.height = H0; const g = c.getContext('2d');
      g.drawImage(im, sx * k, sy * k, W0 * k, H0 * k, 0, 0, W0, H0);
      // 软边：上下左右各渐隐（上沿 30、下沿 18、两头 40），盖上去看不出方块
      g.globalCompositeOperation = 'destination-in';
      const gv = g.createLinearGradient(0, 0, 0, H0); gv.addColorStop(0, 'rgba(0,0,0,0)'); gv.addColorStop(30 / H0, 'rgba(0,0,0,1)'); gv.addColorStop(1 - 18 / H0, 'rgba(0,0,0,1)'); gv.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gv; g.fillRect(0, 0, W0, H0);
      const gh = g.createLinearGradient(0, 0, W0, 0); gh.addColorStop(0, 'rgba(0,0,0,0)'); gh.addColorStop(40 / W0, 'rgba(0,0,0,1)'); gh.addColorStop(1 - 40 / W0, 'rgba(0,0,0,1)'); gh.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gh; g.fillRect(0, 0, W0, H0);
      return PATCH = c; } catch (e) { return null; } }

  // ---------- 画 ----------
  const XF = /^(dream_silk|ground_mist|petal_fall|pond_shimmer|x_totem)/;   // 这些帧动画改成相邻两帧淡入淡出
  drawBaked = (orig => function (o, now) {
    if (o && o.id === 'r492_obj') { try { const d = o.r492;
        if (d.k === 'patch') { const c = patch(); if (c) ctx.drawImage(c, o.x, o.y, o.w, o.h); return; }
        const im = pic(d.src); if (!im) return;
        if (d.k === 'prop') { ctx.save(); ctx.globalAlpha = .55; ctx.fillStyle = 'rgba(10,4,4,.5)'; ctx.beginPath(); ctx.ellipse(o.x + o.w / 2, o.sy - 2, o.w * .42, 5, 0, 0, 7); ctx.fill(); ctx.restore(); ctx.drawImage(im, o.x, o.y, o.w, o.h); return; }
        if (d.k === 'cocoon') { const n = 8, f = now * 1000 / 150 + d.ph * 3, i = Math.floor(f) % n, k = sm(f - Math.floor(f)), j = (i + 1) % n;
          ctx.drawImage(im, i * d.fw, 0, d.fw, d.fh, o.x, o.y, o.w, o.h); if (k > .02) { ctx.save(); ctx.globalAlpha = k; ctx.drawImage(im, j * d.fw, 0, d.fw, d.fh, o.x, o.y, o.w, o.h); ctx.restore(); } return; }
      } catch (e) {} return; }
    if (ON && o && o.id === 'r443_obj' && o.r443 && o.r443.o && o.r443.o.frames && XF.test(o.r443.o.id)) { try { const { z, o: d } = o.r443, n = d.frames.length, f = now * 1000 / (d.ms || 180) + d.x * .013, i = Math.floor(f) % n, k = sm(f - Math.floor(f));
        const a = IMG[R443.K(z, d.frames[i])], b = IMG[R443.K(z, d.frames[(i + 1) % n])];
        if (a) ctx.drawImage(a, o.x, o.y, o.w, o.h); if (b && k > .02) { ctx.save(); ctx.globalAlpha = k; ctx.drawImage(b, o.x, o.y, o.w, o.h); ctx.restore(); } if (a || b) return; } catch (e) {} }
    return orig.apply(this, arguments); })(drawBaked);

  // ⑧ 玉翅魂蝶：外苑六只、中苑四只，在走道上空慢慢绕（扇翅 6 帧、155 毫秒一帧），画在物件上面
  const FLY = { a: [[2280, 3060], [1320, 560], [3720, 1740], [840, 1950], [2880, 2780], [4440, 400]], b: [[1320, 1640], [600, 650], [3000, 2300], [4180, 3220]] };
  const BF = []; for (let i = 0; i < 6; i++) BF.push('r443/b/a/butterfly_' + (i + 1) + '.webp?v=2');
  if (typeof tileAmbientHigh === 'function') tileAmbientHigh = (orig => function (T, cam, now) { orig.apply(this, arguments);
    const z = curZ(); if (!ON || !z || !FLY[z]) return;
    try { FLY[z].forEach(([cx, cy], i) => { const t = now * .32 + i * 2.1, x = cx + Math.sin(t) * 150 + Math.sin(t * 2.3 + i) * 40, y = cy - 60 + Math.sin(t * 1.4 + i) * 55 + Math.sin(t * 5.1) * 6;
        if (x < cam.x - 80 || y < cam.y - 80 || x > cam.x + W / VZ() + 80 || y > cam.y + H / VZ() + 80) return;
        const im = pic(BF[Math.floor((now * 1000 / 155 + i * 2.7)) % 6]); if (!im) return; const dx = Math.cos(t) * 150 + Math.cos(t * 2.3 + i) * 92, s = 40;
        ctx.save(); ctx.globalAlpha = .26; ctx.fillStyle = '#1a0606'; ctx.beginPath(); ctx.ellipse(x, y + 62, 9, 3, 0, 0, 7); ctx.fill(); ctx.globalAlpha = .95; ctx.translate(x, y); if (dx < 0) ctx.scale(-1, 1); ctx.drawImage(im, -s / 2, -s / 2, s, s); ctx.restore(); }); } catch (e) {} })(tileAmbientHigh);

  // ---------- 挂到进图流程上 ----------
  function applyAll() { if (ON) { addMeta(); shiftPads(); } else { delMeta(); unshiftPads(); } const mv = moveInner(ON); R443.buildAll(); return mv; }
  applyAll();
  tileSetMap = (orig => function (m) { const z = zoneOf(m); if (z) padNpcs(m);
    const r = orig.apply(this, arguments);
    if (z && ON) { try { fixChests(m); } catch (e) { console.warn('R492 chest', e); } pondBlock(m); inject(m); }
    return r; })(tileSetMap);
  function set(on) { ON = !!on; try { localStorage.setItem('gx_r492', ON ? '1' : '0'); } catch (e) {} applyAll(); const z = curZ(); if (z && world.player) { const p = world.player; tileSetMap(world.mapName, p.x / 64 - .5, p.y / 64 - .8, 'down'); } toast('万妖塔一层细修：' + (ON ? '开' : '关'), 1600); mark(); }
  // 测试面板
  let row = null; const mark = () => { if (row) for (const b of row.children) b.className = (b.dataset.v === '1') === ON ? 'on' : ''; };
  try { const add = () => { const p = document.getElementById('dbgPanel'); if (!p || p.querySelector('[data-r492]')) return; const h = document.createElement('h4'); h.textContent = '11-29 新加 · 万妖塔一层细修（宝箱 / 法阵 / 灯位 / 点缀，记在本机）'; h.setAttribute('data-r492', '1');
      row = document.createElement('div'); row.className = 'row'; for (const [v, t] of [['1', '一层细修：开'], ['0', '一层细修：关（原样）']]) { const b = document.createElement('button'); b.textContent = t; b.dataset.v = v; b.onclick = () => set(v === '1'); row.appendChild(b); }
      p.appendChild(h); p.appendChild(row); mark(); };
    const watch = p => { add(); new MutationObserver(() => { if (!p.querySelector('[data-r492]')) add(); }).observe(p, { childList: true }); };
    if (document.getElementById('dbgPanel')) watch(document.getElementById('dbgPanel')); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}
  window.R492 = { on: () => ON, set, CHEST_AT, PAD_DY, INNER_MOVE, PROPS, COCOONS, FLY, META_ADD };
})();
