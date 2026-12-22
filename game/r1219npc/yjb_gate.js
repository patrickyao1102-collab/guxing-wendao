// R910 · 星湖（tj_yj_b）北口「双灯石阶 · 上峰」（作者 12-19 23:42）
// ① 「这个阶梯取消」：拼接上去的 033 描金莲纹白玉云阶（布局 inst i245）撤下（作者规定台阶只能剪切进底图，拼接的不要）。撤下后底下是同一片霜青板岩，路直通北边。
// ② 「法阵挪下来点」：出口法阵从地图上沿 (1681,16)（被画面切掉一半）挪到板岩平地 (1681,122)，出口判定格跟着挪；
//    从四象剑坪下来的落点从 (1673,97) 挪到法阵下方 (1622,238)，免得一落地就踩进阵里被弹回去。
// ③ 「换上新法阵」：不用代码画的圈（door_portals_all 那套），改用 Codex 手绘法阵图（选型见 _claude_tmp/智能体_1219/杂项与R910/报告）。
//    贴地压扁成椭圆、慢慢转、呼吸明暗；画在人物脚下。候选可用网址 ?gate910=a|b|c 切换（a 冰蓝星芒 / b 北斗星盘 / c 彼岸冰花动画）。
// ④ 12-20 作者定 R920「星湖传送法阵」：换成 Codex 手绘循环帧（日景 24 帧 / 夜景发光 24 帧，10fps，单格 520×260，6×4 图集），
//    位置 (1681,122) 不变；按 Codex 实景合成的比例 0.48 贴地（约 250×125），昼用日景帧、夜用夜景发光帧。不再旋转 / 不再代码叠亮。
//    旧候选仍可用 ?gate910=a|b|c 看。
(() => {
  window.R871_DROP = new Set(['i245']);
  const ID = 'tj_yj_b', C = [1681, 122], C1 = C, ARRIVE = [1622, 238];
  const P = (x, y) => [x / 64 - .5, y / 64 - .8];
  const q = new URLSearchParams(location.search).get('gate910');
  const PICK = /^[abc]$/.test(q || '') ? q : 'r920';
  // 候选：a = sx_assets/array4.webp 左下那枚（冰蓝八芒星阵）；b = sun28/quality_array.webp（北斗星盘）；c = r555 彼岸冰花（24 帧动画）
  const SRC = { a: ['sx_assets/array4.webp', [0, 627, 627, 627]], b: ['sun28/quality_array.webp', [0, 0, 1254, 1254]] };
  const IM = {}; const img = (k, s) => { if (!IM[k]) { const im = new Image(); im.onload = () => { im._ok = 1; }; im.src = s; IM[k] = im; } return IM[k]._ok ? IM[k] : null; };
  function fix() {
    const B = TMAPS[ID], CM = TMAPS.tj_yj_c; if (!B) return;
    const cs = (B.baked && B.baked.cs) || 16;
    for (const e of B.exits || []) if (e.to === 'tj_yj_c' && !e.r910) { e.x = Math.floor(C[0] / cs) - 3; e.y = Math.floor(C[1] / cs) - 3; e.w = 6; e.h = 6; e.spotAt = C.slice(); e.noGlow = true; e.r910 = 1; }
    for (const e of (CM && CM.exits) || []) if (e.to === ID && !e.r910) { e.at = P(ARRIVE[0], ARRIVE[1]); e.face = 'down'; e.r910 = 1; }
  }
  fix();
  const OBJ = { id: 'r910gate', uid: 'r910gate', x: C[0] - 125, y: C[1] - 63, w: 250, h: 126, sy: C[1] - 60, flat: true, noBlock: true, noPre: true, bk: true };
  // 12-23：回外门弟子院的第二座阵（出口在 r1219life/life.js 的 HUBX.tj_yj_b），同一套手绘循环帧，帧错开
  const C2 = [1232, 690], OBJ2 = Object.assign({}, OBJ, { uid: 'r910gate2', x: C2[0] - 125, y: C2[1] - 63, sy: C2[1] - 60, _c: C2 });
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (name) { try { fix(); } catch (e) {} return o.apply(this, arguments); })(tileSetMap);
  if (typeof tileUpdate === 'function') tileUpdate = (o => function () {
    const r = o.apply(this, arguments);
    try { const T = world.mapName === ID && world.map && world.map.T; if (T && T.objs && !T.objs.includes(OBJ)) T.objs.push(OBJ, OBJ2); } catch (e) {}
    return r;
  })(tileUpdate);
  function draw(now, at) {
    const C = at || C1;
    const t = now || performance.now() / 1000, pulse = .86 + Math.sin(t * 2.0) * .14;
    ctx.save(); ctx.translate(C[0], C[1]);
    if (PICK === 'r920') {   // R920：昼夜两套 24 帧循环，10fps；格心 (260,130) 对准阵心
      // 昼夜：照星湖夜层同一套系数（夜 1 / 黄昏 .55 / 清晨 .24 / 白天 0），日景帧和夜景发光帧按系数交叉淡入
      const d = window.TOD && TOD(), kn = d === 'night' ? 1 : d === 'dusk' ? .55 : d === 'dawn' ? .24 : 0;
      const dI = img('d920', 'r1219npc/r920/xinghu_day.webp?v=1'), nI = kn > 0 ? img('n920', 'r1219npc/r920/xinghu_night.webp?v=1') : null;
      const f = Math.floor(t * 10) % 24, k = .48, sx = (f % 6) * 520, sy = Math.floor(f / 6) * 260, a0 = ctx.globalAlpha;
      const put = (im, a) => { if (!im || a <= 0) return; ctx.globalAlpha = a0 * a; ctx.drawImage(im, sx, sy, 520, 260, -260 * k, -130 * k, 520 * k, 260 * k); };
      if (nI) { put(dI, 1 - kn); put(nI, kn); } else put(dI, 1);
      ctx.globalAlpha = a0;
      ctx.restore(); return;
    }
    if (PICK === 'c') {   // r555 彼岸冰花：贴地层 24 帧 12fps（原画 420×525 一格，脚点 (210,430)）
      const im = img('c', 'r555/loop_ground.webp?v=1'); if (im) { const f = Math.floor(t * 12) % 24, k = .5; ctx.globalAlpha *= .95; ctx.drawImage(im, f * 420, 0, 420, 525, -210 * k, -430 * k + 18, 420 * k, 525 * k); }
      ctx.restore(); return;
    }
    const [src, r] = SRC[PICK], im = img(PICK, src); if (!im) { ctx.restore(); return; }
    const D = 196;   // 地面上的直径（世界像素）
    ctx.scale(1, .42); ctx.rotate(t * .22);
    const a0 = ctx.globalAlpha;
    ctx.globalAlpha = a0; ctx.globalCompositeOperation = 'multiply'; ctx.drawImage(im, r[0], r[1], r[2], r[3], -D / 2, -D / 2, D, D);   // 浅色板岩上要压得住：先正片叠底压出蓝色线稿
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = a0 * .95; ctx.drawImage(im, r[0], r[1], r[2], r[3], -D / 2, -D / 2, D, D);
    ctx.globalAlpha = a0 * .55 * pulse; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, r[0], r[1], r[2], r[3], -D / 2, -D / 2, D, D);   // 再提一层亮，呼吸
    ctx.globalAlpha *= .45; ctx.rotate(-t * .44); ctx.drawImage(im, r[0], r[1], r[2], r[3], -D * .36, -D * .36, D * .72, D * .72);   // 内圈同一张图缩小反转，转出层次
    ctx.restore();
  }
  if (typeof drawBaked === 'function') drawBaked = (o => function (ob, now) { if (ob && ob.id === 'r910gate') { try { draw(now, ob._c); } catch (e) {} return; } return o.apply(this, arguments); })(drawBaked);
  // 12-23：两座阵的地名（noGlow 的出口通用那套不写字，原来北口也没有名字）
  if (typeof tileAmbientHigh === 'function') tileAmbientHigh = (o => function (T) {
    const r = o.apply(this, arguments);
    if (world.mapName === ID && !window.PORTALS_HIDE) try { const n = performance.now() / 1000;
      for (const d of T.doors || []) { if (!d.noGlow || !d.spotAt || !d.label || (d.cond && !d.cond())) continue;
        ctx.save(); ctx.font = `600 24px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; textOutline(d.label, d.spotAt[0], d.spotAt[1] - 78 + Math.sin(n * 3) * 3, '#e6fbff', '#06283a', 5); ctx.restore(); } } catch (e) {}
    return r;
  })(tileAmbientHigh);
  window.R910_GATE = { C, PICK, fix };
})();
