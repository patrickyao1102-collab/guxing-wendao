// ================= R1252 · 外门支线《夜半算盘声》（原「外门库房失窃案」整条重写，作者 12-23 点头；台词 Gemini 12-23，一字不改）=================
// 登记、奖励、任务栏在 r943/quests2.js（id 仍是 r943_theft，换装「交领」的解锁条件不用改）；这里管剧情、画面和玩家动手的地方。
// 步骤 S.flags.r943.r943_theft：0 未接 → 1 问刘风秦烈 → 2 问陆沉舟 → 3 夜守库房 → 4 回沈算盘 → 9 完成；10 = 老剧本做到一半的存档，回沈算盘从头听起。
// 结局记在 S.flags.r1252k_b：0 当面说破 / 1 悄悄平账。S.flags.r1252k = 1：这份存档走的是新剧本。
// 玩家动手的地方：看门锁和封条、帮刘风秦烈捡灵石、藏进树影蹲守、点住满天跑的算盘、把五瓶药摆回药架。都有时限，点不中也会自己过去，快进时直接过。
// 画（Codex R1054）：库房 ku_d / ku_n（900×780，台阶底在 763）、旧算盘 suanpan（8 帧 240×160）、算盘器灵 qiling_hold / qiling_talk（16 帧 8×2，每格 240×240，脚底 120,226，脸朝右）、半身像 p_qiling。
(function () {
  'use strict';
  if (window.GX_RELEASE || window.R1252K || !window.R943S || !window.R943T || !window.R943Q2) return;
  const Q = window.R943Q2, R = window.R943S, F = () => (S.flags = S.flags || {});
  const ID = 'r943_theft', HUB = 'tj_life_court', STORE = 'xt_wanbao_store', DIR = 'r1252kufang/', V = '?v=1';
  const Y = '叶孤星', X = '星旋', SP = '沈算盘', LF = '刘风', QL = '秦烈', LC = '陆沉舟', XM = '陈小满', QX = '算盘器灵', SHU = '库房外的树影';
  const step = v => Q.step(ID, v), sq = () => Q.sq(ID), nap = R.nap, ms = () => performance.now();
  const ff = () => { try { return !!(window.R379 && R379.ff); } catch (e) { return false; } };
  const isNight = () => { try { const s = LIFE1219.shi(); return s === '戌' || s === '子'; } catch (e) { return false; } };
  const mood = k => { try { window.R227 && R227.mood(k); } catch (e) {} };
  const snd = (n, v = .5) => R.snd(n, v);
  // 舞台上的东西（道具、算盘、器灵）和人一样，画的时候已经按这张图的人物倍数放大：尺寸、离地高度一律按「人高 95」写；只有左右挪多远、点哪里要自己乘倍数
  const loc = v => v * R.az();
  // 拨算盘珠子的声音（r1252vo/suanpan.mp3；还没有这个文件时什么都不响）
  function beads(v = .6) { try { if (AUD.muted || !AUD.mode || ff()) return; const a = new Audio('r1252vo/suanpan.mp3' + V); a.volume = v; a.play().catch(() => {}); } catch (e) {} }
  const IM = {};
  const pic = f => { let o = IM[f]; if (!o) { o = IM[f] = { ok: false, im: new Image() }; o.im.onload = () => { o.ok = true; }; o.im.src = f.includes('/') ? f : DIR + f + '.webp' + V; } return o.ok ? o.im : null; };
  async function need(...fs) { const t0 = ms(); fs.forEach(pic); while (fs.some(f => !pic(f)) && ms() - t0 < 6000) await nap(60); }
  try { Object.defineProperty(IMG, 'p_r1252_qiling', { configurable: true, get() { return pic('p_qiling') || undefined; } }); SPEAKERS[QX] = Object.assign({}, SPEAKERS[QX] || {}, { p: 'p_r1252_qiling', name: QX }); } catch (e) { console.warn('r1252', e); }

  // ---------------- 库房：弟子院横街北边、红枫旁边那块草地上（底图没有，单独画一间），台阶落在路边 ----------------
  const HX = 2768, HY = 1914, HK = 380 / 900;      // 台阶正中、台阶底（正好踩在路沿上）、缩放
  const up = y => (763 - y) * HK;                    // 图上的 y → 离地多高
  const HIDE = [2478, 1840], TREE = [2470, 1916];
  if (window.R986 && R986.objs) { const o0 = R986.objs;
    R986.objs = id => { const L = o0(id); if (id !== HUB) return L; const c = world.cam || { x: 0, y: 0 }, z = VZ(); if (HX + 200 < c.x || HX - 200 > c.x + W / z || HY + 20 < c.y || HY - 330 > c.y + H / z) return L;
      return L.concat([{ bk: true, noBlock: true, r1252: 1, x: HX - 190, y: HY - 325, w: 380, h: 335, sy: HY - 6 }]); };
    drawBaked = (o => function (ob, now) { if (ob && ob.r1252) { house(); return; } return o.apply(this, arguments); })(drawBaked);
  }
  let doorGlow = 0;
  function house() {
    const im = pic(isNight() ? 'ku_n' : 'ku_d') || pic('ku_d'); if (!im) return;
    ctx.save(); ctx.fillStyle = 'rgba(8,18,8,.28)'; ctx.beginPath(); ctx.ellipse(HX, HY - 12, 186, 13, 0, 0, 7); ctx.fill();
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, HX - 450 * HK, HY - 763 * HK, 900 * HK, 780 * HK);
    if (doorGlow > .01) { const y = HY - up(520); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha *= doorGlow; const g = ctx.createRadialGradient(HX, y, 4, HX, y, 92); g.addColorStop(0, 'rgba(255,214,120,.8)'); g.addColorStop(.4, 'rgba(255,190,80,.24)'); g.addColorStop(1, 'rgba(255,180,60,0)'); ctx.fillStyle = g; ctx.fillRect(HX - 96, y - 96, 192, 192); }
    ctx.restore();
  }

  // ---------------- 旧算盘、算盘器灵 ----------------
  const GOLD = 'fx/fx3_burst_gold.webp';
  function halo(r, k) { const g = ctx.createRadialGradient(0, 0, 2, 0, 0, r); g.addColorStop(0, `rgba(255,224,140,${.42 * k})`); g.addColorStop(.5, `rgba(255,196,90,${.13 * k})`); g.addColorStop(1, 'rgba(255,180,70,0)'); ctx.fillStyle = g; ctx.fillRect(-r, -r, r * 2, r * 2); }
  // 飘着的算盘：up 离地、lit 亮不亮、fps 珠子跳多快、w 多宽、rest 搁在桌上不飘
  function abacus(x, y, o = {}) { pic('suanpan'); const a = R.thing(x, y, b => { const im = pic('suanpan'), t = ms(), bob = b.rest ? 0 : Math.sin(t / 420) * 4
      if (!b.rest) { ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(b.x, b.y, b.w * .42, 4.5, 0, 0, 7); ctx.fill(); }
      ctx.translate(b.x, b.y - (b.up + bob)); ctx.rotate((b._tilt || 0) + (b.rest ? .07 : .07 + Math.sin(t / 510) * .05)); if (b.lit) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; halo(b.w * .95, b.lit * (.85 + .15 * Math.sin(t / 260))); ctx.restore(); }
      if (im) { const w = b.w * 240 / 215, f = b.fps ? Math.floor(t / 1000 * b.fps) % 8 : 0; ctx.drawImage(im, f * 240, 0, 240, 160, -w / 2, -w / 3, w, w * 2 / 3); } });
    return Object.assign(a, { up: 60, w: 46, fps: 0, lit: .8, rest: false }, o); }
  // 器灵：hold 怀里抱药 / talk 叉腰说话。大小约成人一半，飘着；dir -1 脸朝左
  function spirit(x, y, o = {}) { pic('qiling_hold'); pic('qiling_talk'); const a = R.thing(x, y, b => { const im = pic('qiling_' + b.m) || pic('qiling_hold'); if (!im) return; const t = ms(), s = b.s * .47, bob = Math.sin(t / 360) * 4
      ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.beginPath(); ctx.ellipse(b.x, b.y, 16 * b.s, 4.2 * b.s, 0, 0, 7); ctx.fill();
      ctx.translate(b.x, b.y - (b.up + bob + (b._z || 0))); ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(0, -30 * b.s); halo(60 * b.s + 1, .55); ctx.restore(); if (b.dir < 0) ctx.scale(-1, 1);
      const f = Math.floor(t / 125) % 16; ctx.drawImage(im, f % 8 * 240, Math.floor(f / 8) * 240, 240, 240, -120 * s, -226 * s, 240 * s, 240 * s); });
    return Object.assign(a, { up: 22, s: 1, m: 'hold', dir: -1 }, o); }
  // 金光一炸（现成的特效帧）
  function flash(x, y, u = 60, s = .34, dur = 460) { pic(GOLD); const t0 = ms(), a = R.thing(x, y + 30, () => { const k = (ms() - t0) / dur, im = pic(GOLD); if (k >= 1) { R.drop(a); return; } if (!im) return; ctx.translate(x, y - u); ctx.scale(s, s); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(im, Math.min(9, Math.floor(k * 10)) * 384, 0, 384, im.height, -192, -im.height / 2, 384, im.height); }); return a; }
  const slide = (a, o, t = 600) => { const s = {}; for (const k in o) s[k] = a[k] || 0; return tween(ff() ? 60 : t, k => { const e = k * k * (3 - 2 * k); for (const p in o) a[p] = lerp(s[p], o[p], e); }); };
  const hop = async (n, z = 16) => { const a = typeof n === 'string' ? R.find(n) : n; if (!a) return; await tween(260, t => { a._z = Math.sin(t * Math.PI) * z; }); a._z = 0; };

  // ---------------- 让玩家动手：点画面上的几处 ----------------
  // spots：[{ x, y, up, r, name, on }]。点中一处就 on()；tip 是底下那句提示。时限到了没点完，剩下的自己过去。
  function taps(spots, tip, limit = 25000) {
    return new Promise(res => {
      const left = spots.slice(), t0 = ms(); let end = 0, done = false, lock = 0;
      const at = s => { const c = world.cam || { x: 0, y: 0 }, z = VZ(); return [(s.x - c.x) * z, (s.y - (s.up || 0) - c.y) * z]; };
      const hit = p => { if (ms() < lock) return; let best = null, bd = 1e9; for (const s of left) { const [x, y] = at(s), d = Math.hypot(p.x - x, p.y - y); if (d < Math.max(54, (s.r || 24) * VZ() * 1.3) && d < bd) { best = s; bd = d; } } if (best) take(best); };
      const take = s => { lock = ms() + (s.wait || 120); if (!s.keep || !s.keep()) left.splice(left.indexOf(s), 1); try { s.on && s.on(); } catch (e) { console.warn('r1252', e); } if (!left.length) end = ms() + (s.after || 500); };
      const down = e => { if (done) return; let p; try { p = toLogical(e); } catch (er) { return; } hit(p); };
      const close = () => { if (done) return; done = true; window.removeEventListener('pointerdown', down, true); const i = S.overlay.indexOf(ov); if (i >= 0) S.overlay.splice(i, 1); res(); };
      const ov = { draw() {
        if (done) return; const t = ms();
        if (!left.length) { if (t >= end) close(); return; }
        if (!world.map || !R.on()) return close();
        if (ff() || t - t0 > limit) { if (t >= lock) take(left[0]); return; }
        ctx.save();
        for (const s of left) { const [x, y] = at(s), q = (s.r || 24) * VZ(), b = Math.sin(t / 170) * 5;
          ctx.save(); if (s.dy) { ctx.translate(x + q + 8 + b, y + q * .4); ctx.rotate(Math.PI / 2); } else ctx.translate(x, y - q - 8 - b); ctx.shadowColor = '#ffc24a'; ctx.shadowBlur = 14; ctx.fillStyle = '#ffe08a'; ctx.strokeStyle = 'rgba(60,36,8,.75)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-11, -15); ctx.lineTo(-4, -15); ctx.lineTo(-4, -26); ctx.lineTo(4, -26); ctx.lineTo(4, -15); ctx.lineTo(11, -15); ctx.closePath(); ctx.stroke(); ctx.fill(); ctx.restore();
          if (s.name) { ctx.font = `700 20px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; textOutline(s.name, x + (s.dx || 0) * 1.5, y - (s.dy ? -s.dy : q + 50 + b), '#ffe9b8', '#2a1200', 5); } }
        ctx.globalAlpha = Math.min(1, (t - t0) / 300); ctx.font = `600 20px ${FONT}`; const w = ctx.measureText(tip).width + 56, y0 = H - 78; ctx.fillStyle = 'rgba(16,14,22,.88)'; roundRect(W / 2 - w / 2, y0, w, 46, 14); ctx.fill(); ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(232,194,122,.9)'; ctx.stroke(); ctx.fillStyle = '#f6e7c4'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(tip, W / 2, y0 + 24);
        ctx.restore();
      } };
      window.addEventListener('pointerdown', down, true); S.overlay.push(ov); window.R1252K.pts = () => done ? [] : left.map(at);
    });
  }
  const clue = t => { try { toast('线索：' + t, 2200); snd('ui_confirm', .5); } catch (e) {} };

  // ---------------- 一、膳堂外院：接任务 ----------------
  const YARD = 'tj_life_yard', SPOT = { sp: [1284, 1176], me: [1146, 1236], desk: [1276, 1226] };   // 沈算盘（站在账桌后头）、叶孤星、账桌
  function desk() { const [x, y] = SPOT.desk; const a = R.prop(R.F.TABLE, x, y, 46); a._note = 1; const d = a._stgDraw, im = 'r297/s/old_prop_document_30x42.webp'; a._stgDraw = (q, t) => { d(q, t); const m = pic(im); if (m) { ctx.rotate(-.12); ctx.drawImage(m, -22, -40, 9, 12.5); } }; return a; }
  // 桌上那把算盘：平时一直搁在桌上（旧算盘被叶孤星带走的那段时间不在）；演戏时换成能动的
  const top = (o = {}) => { R.forget('r1252ab0'); return abacus(SPOT.desk[0] + loc(7), SPOT.desk[1] + 2, Object.assign({ rest: true, lit: 0, up: 33, w: 23 }, o)); };
  async function begin(again) {
    const [sx, sy] = SPOT.sp, [mx, my] = SPOT.me, [dx, dy] = SPOT.desk; let ab;
    await need('suanpan');
    await R.cut('膳堂外院，外门库房管事沈算盘把旧算盘拨得噼里啪啦响。', null, { at: [mx - 190, my + 40, 'right'], cast: { [SP]: [sx, sy, 'down'] }, zoom: 1.15, cam: [dx - 40, dy - 120], prep() { ab = top({ fps: 9 }); }, play: async () => { beads(); await R.walk(Y, mx, my, { face: 'right' }); R.turn(SP, 'left'); } });
    await R.lines([
      [SP, '叶师兄！您游历回来了？快替我瞧瞧，大比前库房闹邪了！'],
      [() => { ab.fps = 0; }],
      [Y, '沈管事别急，算盘珠子都快崩飞了，库房丢了什么宝贝？'],
      [SP, '锁没撬，封条也没裂，每晚却平白少五瓶凝气散！'],
      [SP, '账怎么都对不上，再这么少下去，我这管事得倒贴灵石！'],
    ]);
    if (!again) {
      const k = await choose('支线 · ' + Q.QS[ID].name, ['接下（报酬：' + Q.rewardText(Q.QDEF.find(q => q.id === ID).reward).join('、') + '）', '下次再说']);
      if (k !== 0) return true;
    }
    // 去库房门前看锁和封条
    await R.go({ map: HUB, at: [HX - 74, HY + 44, 'up'], cast: { [SP]: [HX + 92, HY + 42, 'left'] }, cam: [HX, HY - 90] });
    await taps([
      { x: HX, y: HY, up: up(505), r: 13, name: '铜锁', dx: 34, dy: 26, wait: 700, after: 1500, on: () => { R.turn(Y, 'up'); clue('锁没撬'); } },
      { x: HX - 10, y: HY, up: up(385), r: 17, name: '封条', wait: 700, after: 1500, on: () => { R.turn(Y, 'up'); clue('封条没裂'); } },
    ], '点门上的铜锁和封条，看个仔细');
    await R.lines([
      [X, '啧，封条完好却丢药，要么是阵法漏洞，要么是内鬼。'],
      [() => R.turn(Y, 'right')],
      [Y, '外门弟子谁手头最紧、最爱打听灵石？我先去探探口风。'],
      [SP, '东院刘风和秦烈穷得叮当响，成天想发财，您先问问他俩！'],
      [SP, '甲一的陆沉舟懂阵纹，我今早请他瞧过封条，叶师兄不妨去问问他。'],   // 12-23 主会话改：和第三场陆沉舟「今早请我去看过」对上
      [Y, '成，我如今引魂境正闲着，替你把这糊涂账查个明白。'],
    ]);
    F().r1252k = 1; delete F().r1252k_b; sq().s = 1; step(1); snd('ui_confirm');
    toast((again ? '支线 · ' : '接取支线：') + Q.QS[ID].name + ' —— ' + Q.QS[ID].goal, 2600);
    return true;
  }

  // ---------------- 二、弟子院：刘风、秦烈 ----------------
  const STONE = [3750, 846];   // 石桌（东院院子当中，常摆着）
  async function brothers() {
    const [bx, by] = STONE; let stones = [];
    const onTable = [[-40, 31], [-25, 27], [-8, 25], [10, 25], [26, 28], [41, 32]], onGround = [[-58, 42], [-20, 64], [18, 40], [48, 62], [84, 42], [104, 70]];
    await R.cut('弟子院石桌旁，刘风和秦烈正凑着脑袋数一把碎灵石。', null, { at: [bx - 190, by + 110, 'right'], cast: { [LF]: [bx - 76, by - 6, 'right'], [QL]: [bx + 76, by - 6, 'left'] }, zoom: 1.15, cam: [bx, by - 20],
      prep() { stones = onTable.map(([x, u], i) => R.prop(R.F.STONE, bx + x, by + 1 + i * .1, 11, { up: u, sh: 0 })); }, play: () => R.walk(Y, bx - 112, by + 80, { spd: 80, face: 'right' }) });
    await R.lines([
      [LF, '秦烈，咱俩省吃俭用半年，离买中品飞剑还差八百灵石！'],
      [QL, '别急，等大比开盘，咱押叶师兄夺魁，准能狠赚一笔！'],
      [Y, '哟，押我赢呢？顺便问问，库房凝气散可是你们拿的？'],
      async () => { R.turn(LF, 'left'); R.turn(QL, 'left'); hop(LF, 26); hop(QL, 30); await Promise.all(stones.map(async (s, i) => { const [gx, gy] = onGround[i], x0 = s.x, y0 = s.y, u0 = s._z; await nap(60 + i * 45); await tween(420, t => { s.x = lerp(x0, bx + gx, t); s.y = lerp(y0, by + gy, t); s._z = lerp(u0, 0, t) + Math.sin(t * Math.PI) * 38; s._tilt = t * 3; }); s._z = 0; snd('ui_click', .3); })); },
      ['', '两人吓得一蹦三尺高，手里碎灵石哗啦啦掉了一地。'],
    ]);
    // 帮他们把灵石捡回桌上
    await taps(stones.map((s, i) => ({ x: s.x, y: s.y, up: loc(5), r: 14, after: 800, on: async () => { snd('ui_click', .5); const x0 = s.x, y0 = s.y, [tx, u] = onTable[i]; await tween(420, t => { s.x = lerp(x0, bx + tx, t); s.y = lerp(y0, by + 1 + i * .1, t); s._z = lerp(0, u, t) + Math.sin(t * Math.PI) * 34; s._tilt = 0; }); s._z = u; } })), '帮他俩把碎灵石捡起来（点地上的灵石）');
    await R.lines([
      [LF, '叶师兄明鉴！咱俩虽爱财，可哪敢偷沈管事眼皮底下的药！'],
      [QL, '就是！沈管事抠得连药渣都算账，偷他东西不如拔妖兽牙！'],
      [LF, '不过前两晚起夜，我倒听见库房里噼里啪啦的，像打算盘。'],
      () => beads(.35),
      [QL, '半夜还有几道金光从门缝钻出来，直往新弟子院那头飞！'],
      [X, '半夜打算盘、门缝飞金光？小子，这案子越来越有意思了。'],
      [Y, '谢了二位，我先去甲一找陆沉舟，看看库房的阵纹封条。'],
    ]);
    Q.next(ID, 2); return true;
  }

  // ---------------- 三、甲一：陆沉舟 ----------------
  const LU = { lu: [620, 566], me: [440, 640] };
  async function array() {
    const [lx, ly] = LU.lu, [mx, my] = LU.me; let slip;
    await R.cut('甲一院里安静极了，精通阵纹的陆沉舟正低头刻着玉符。', null, { at: [560, 716, 'up'], cast: { [LC]: [lx, ly, 'down'] }, prep() { slip = R.glint(lx + 4, ly + 2, { up: 42, s: .05, ms: 1700 }); }, play: () => R.walk(Y, mx, my, { spd: 90, face: 'right' }) });
    await R.lines([
      [Y, '陆师弟，外门库房每晚丢药却没破封条，你瞧过吗？'],
      [() => { R.drop(slip); R.turn(LC, 'left'); }],
      [LC, '见过叶师兄。沈管事今早请我去看过。'],
      [Y, '怎么样，是高阶阵修动了手脚？'],
      [LC, '不是外人。封条上的禁制完整，没被破过。'],
      [LC, '但门缝里留着一丝灵气，是库房自己放出去的。'],
      [Y, '库房自己放出去的？封条还能认人？'],
      [LC, '不是认人，是认旧物。带走药的东西，本身就属库房。'],
      [X, '哈哈，本器灵懂了！这是自家人偷自家东西，封条不拦！'],
      [LC, '阵纹里夹着淡淡檀木香。叶师兄若要查，今晚去库房蹲守。'],
      () => R.bow(Y),
      [Y, '多谢陆师弟指点，今晚我就去会会这位“自家人”。'],
    ]);
    Q.next(ID, 3); return true;
  }

  // ---------------- 四、夜守库房 ----------------
  async function stake() {
    const k = await choose('夜半才有动静', ['藏进树影，守到夜半', '先去忙别的']); if (k !== 0) return true;
    let ab, qi;
    await need('ku_n', 'suanpan', 'qiling_hold', 'qiling_talk', GOLD);
    mood('zhangfang');
    const gx = HX - 116, gy = HY + 52;   // 叶孤星拦人的地方
    await R.cut('夜半库房外，叶孤星刚藏进树影，就见小师弟陈小满猫腰溜来。', '子', { at: [TREE[0], TREE[1] + 26, 'up'], cast: { [XM]: [HX + 430, HY + 56, 'left'] }, zoom: 1.15, cam: [HX - 60, HY - 109],
      prep() { R.carry(XM, 'r324/cloth_bundle.webp', 20, 36, 23); },
      play: async () => { await R.walk(Y, HIDE[0], HIDE[1], { straight: true, spd: 100, face: 'right' }); R.fade(Y, .5, 400); const a = R.find(XM); if (a) a._tilt = -.1; await R.walk(XM, HX + 124, HY + 48, { straight: true, spd: 88, face: 'left' }); if (a) a._tilt = 0; } });
    await R.lines([
      [async () => { R.fade(Y, 1, 260); await R.walk(Y, gx, gy, { straight: true, spd: 200, face: 'right' }); hop(XM, 18); }],
      [Y, '陈小满？你刚入门半年，深更半夜抱个包袱在库房外干嘛？'],
      [XM, '叶师兄别误会！每早我窗台都多五瓶凝气散，我是来还的！'],
      async () => { beads(); tween(900, t => { doorGlow = t; }); await nap(700); flash(HX, HY - 6, 62, .26); ab = abacus(HX, HY + 4, { up: 62, lit: 1, fps: 12, w: 12 }); ab.alpha = 0; R.fade(ab, 1, 300); R.turn(Y, 'up'); R.turn(XM, 'up'); await slide(ab, { x: HX + 4, y: HY + 56, up: 58, w: 38 }, 900); },
      ['', '话音刚落，库房门缝溜出一道金光，一把旧檀木算盘飘在半空。'],
    ]);
    // 算盘满天跑：点住它三下
    { const P = [[HX - 236, HY + 34, 84], [HX + 246, HY + 34, 70], [HX + 4, HY + 56, 52]]; let n = 0;
      const look = () => { for (const w of [Y, XM]) { const a = R.find(w); if (a) R.turn(a, Math.abs(ab.x - a.x) < 50 ? 'up' : ab.x < a.x ? 'left' : 'right'); } };
      const s = { get x() { return ab.x; }, get y() { return ab.y; }, get up() { return loc(ab.up); }, r: 34, wait: 560, after: 300, keep: () => n < 2, on: () => { n++; beads(.7); snd('sfx_star', .25); flash(ab.x, ab.y, ab.up, .16, 300); const [x, y, u] = P[n - 1]; slide(ab, { x, y, up: u }, 460); setTimeout(look, 320); } };
      await taps([s], '点住那把满天跑的算盘', 20000); }
    await R.lines([
      async () => { beads(.8); flash(ab.x, ab.y, ab.up, .3); qi = spirit(ab.x, ab.y + 3, { up: 50, s: .1 }); tween(500, t => { doorGlow = 1 - t; }); slide(ab, { x: HX + 84, y: HY + 30, up: 146, w: 32 }, 800); await slide(qi, { s: 1, up: 12, x: HX + 4, y: HY + 62 }, 620); R.turn(Y, 'right'); R.turn(XM, 'left'); },
      ['', '算盘珠一响，蹦出个戴瓜皮帽的小账房，怀里正抱五瓶药。'],
      [X, '哎哟！三代老算盘竟修出器灵了，还是个认死理的小财神！'],
      [() => { qi.m = 'talk'; hop(qi, 10); }],
      [QX, '站住！三十年前东家算错账，少发了陈老哥整整一年月例！'],
      [() => { qi.dir = 1; }],
      [QX, '我既生了灵智，账必须平！腰牌传给了这娃，便该一瓶瓶还！'],
      () => hop(XM, 12),
      [XM, '是我爷爷的旧腰牌！爷爷早下山开包子铺，从没提过欠药！'],
      [XM, '他说当年沈管事自掏腰包给大家买冬衣，他便假装不会算数！'],
      [() => { qi.dir = -1; beads(.5); hop(qi, 12); }],
      [QX, '人情归人情，账目归账目！还差最后五瓶，谁也不许拦我平账！'],
      [() => { qi.m = 'hold'; }],
      [Y, '好家伙，一个嘴硬心热，一个死认账本。这事我该怎么收场？'],
    ]);
    const c = (await choose('这事该怎么收场', ['带算盘器灵当面找沈算盘把旧账说破', '替器灵补平最后五瓶账，帮它瞒着沈算盘'])) === 1 ? 1 : 0;
    if (c === 1) await shelf();
    F().r1252k_b = c; doorGlow = 0; mood(null); Q.next(ID, 4); return true;
  }
  // 悄悄平账：五瓶药摆回药架
  const RACK = { x: [321, 353, 384, 415, 447], y: 470, up: 148 };   // up 是地图上的高度
  async function shelf() {
    let ab, qi;
    await R.go({ map: STORE, at: [648, 526, 'left'], cam: [560, 480], prep() { const T = world.map.T; T.objs = T.objs.filter(o => !/sword_case|fake_sword|bone_die/.test([o.uid, o.id, o.img].join())); ab = abacus(506, 508, { up: 78, w: 30, lit: .8, fps: 8 }); qi = spirit(552, 522, { up: 12, dir: -1, m: 'talk' }); } });
    mood('zhangfang');
    await taps(RACK.x.map(x => ({ x, y: RACK.y, up: RACK.up + 12, r: 13, after: 800, on: () => { R.bottle(x, RACK.y, 16, { up: RACK.up / R.az(), sh: 0 }); snd('ui_click', .5); beads(.35); hop(qi, 8); } })), '把五瓶凝气散摆回药架上');
    await R.lines([
      async () => { await nap(300); await slide(qi, { s: .1, x: ab.x, up: 60 }, 700); R.drop(qi); flash(ab.x, ab.y, ab.up, .18, 320); ab.fps = 0; await slide(ab, { lit: .15, up: 30 }, 900); },
      ['', '叶孤星自掏五瓶药补平账目，小器灵心满意足，缩回算盘睡了。'],
    ]);
  }

  // ---------------- 五、回膳堂外院 ----------------
  async function ending() {
    const [sx, sy] = SPOT.sp, [mx, my] = SPOT.me, [dx, dy] = SPOT.desk; let ab, qi;
    await need('suanpan', 'qiling_talk', GOLD);
    if (!F().r1252k_b) {
      await R.cut('次日清晨，叶孤星领着陈小满，托着旧算盘走进膳堂外院。', '卯', { at: [mx - 250, my + 40, 'right'], cast: { [SP]: [sx, sy, 'left'], [XM]: [mx - 350, my + 60, 'right'] }, zoom: 1.15, cam: [dx - 60, dy - 120], prep() { R.forget('r1252ab0'); ab = abacus(mx - 210, my + 42, { up: 42, w: 25, lit: .35 }); },
        play: async () => { const p = world.player, iv = setInterval(() => { ab.x = p.x + loc(17); ab.y = p.y + 2; }, 16); try { await Promise.all([R.walk(Y, mx, my + 4, { spd: 95, face: 'right' }), R.walk(XM, mx - 124, my + 30, { spd: 95, face: 'right' })]); } finally { clearInterval(iv); } } });
      await R.lines([
        [SP, '叶师兄，抓着贼了？哎，你怎么把我的传家老算盘拿来了？'],
        async () => { beads(.8); ab.fps = 14; ab.lit = 1; await slide(ab, { x: dx - loc(6), y: dy + 6, up: 66 }, 500); flash(ab.x, ab.y, ab.up, .24); qi = spirit(ab.x, dy + 14, { up: 62, s: .1, m: 'talk', dir: 1 }); slide(ab, { x: dx - loc(34), y: dy + 5, up: 92, w: 24 }, 500); await slide(qi, { s: .92, up: 38, x: dx - loc(8) }, 520); },
        ['', '算盘珠子猛地噼啪乱跳，小账房器灵叉着腰从算盘上蹦了出来。'],
        [QX, '东家！三十年前你算错陈老哥的月例，我替你还清，账平了！'],
        () => hop(SP, 8),
        ['', '沈算盘僵在原地，老脸涨得通红，半晌憋不住哈哈大笑起来。'],
        [SP, '好你个老陈头，装不会算数瞒我三十年！小家伙，算你机灵！'],
        [SP, '小满，药你拿去备战大比，再捎两罐灵茶给你爷爷的包子铺！'],
        () => R.bow(XM),
        [QX, '东家，灵茶不算月例，要另记人情账！噼啪——记好了！'],
        () => beads(.7),
        [SP, '滚蛋！叶师兄多谢了，往后有这小器灵，我算账再不出错！'],
        [X, '哈哈，铁公鸡配死脑筋器灵，这主仆俩往后可有的吵咯！'],
      ]);
    } else {
      let bun;
      await R.cut('次日一早，叶孤星把一篮刚从山下捎来的热包子放到沈算盘桌上。', '卯', { at: [mx - 240, my + 30, 'right'], cast: { [SP]: [sx, sy, 'left'] }, zoom: 1.15, cam: [dx - 60, dy - 120], prep() { ab = top({}); bun = R.buns(mx - 210, my + 31, 22, { up: 36, sh: 0 }); },
        play: async () => { const p = world.player, iv = setInterval(() => { bun.x = p.x + loc(14); bun.y = p.y + 1; }, 16); try { await R.walk(Y, mx + 14, my, { spd: 95, face: 'right' }); } finally { clearInterval(iv); } await slide(bun, { x: dx - loc(16), y: dy + 3, _z: 29 }, 420); snd('ui_click', .4); } });
      await R.lines([
        [SP, '叶师兄！怪事，今早库房账目全平了，连缺的药都齐齐整整！'],
        () => { beads(.6); ab.fps = 9; setTimeout(() => { ab.fps = 0; }, 2200); },
        [SP, '这旧算盘今早拨起来也轻快得邪门，您到底使了什么仙法？'],
        [Y, '没使仙法，三十年前老陈的账平了，这是他包子铺捎来的。'],
        ['', '沈算盘捏起热包子愣了许久，眼角一弯，拢紧了旧算盘。'],
        [SP, '老陈头这手艺还是这么香……多谢叶师兄，这些灵药您拿去用！'],
        async () => { beads(.3); ab.fps = 6; await nap(500); ab.fps = 0; },
        ['', '旧算盘珠子悄无声息滑过一颗，似在暗暗记下这一笔新账。'],
        [X, '哟，深藏功与名，本器灵看你这少宗主倒越来越上道了。'],
      ]);
    }
    await Q.finish(ID); return true;
  }

  // ---------------- 接到人身上 ----------------
  let busy = false;
  async function talk(n) {
    if (busy) return true; if (!Q.open()) return false; const s = step(); let fn = null;
    if (n === SP) { if (s === 0 || s === 10) fn = () => begin(s === 10); else if (s === 4) fn = ending; else if (s >= 1 && s < 4) { await say(SP, '账怎么都对不上，再这么少下去，我这管事得倒贴灵石！'); return true; } }
    else if ((n === LF || n === QL) && s === 1) fn = brothers;
    else if (n === LC && s === 2) fn = array;
    else if (n === SHU && s === 3) fn = stake;
    if (!fn) return false;
    busy = true; try { return await fn(); } finally { busy = false; doorGlow = 0; }
  }
  // 老剧本做到一半的存档：没有新剧本的记号、又正在做 → 改回「再问问沈算盘」，从新剧本的开头接上
  function fix() { try { if (!S.flags || !S.hero || busy) return; const q = (F().sq || {})[ID]; if (!q || F().r1252k || q.s !== 1) return; F().r1252k = 1; delete F().r943_theft_b; step(10); } catch (e) {} }
  // 树影（只在该蹲守的那一步才有）、跟着叶孤星飘的旧算盘（当面说破那条，天亮去见沈算盘的路上）
  const extras = () => { try {
    if (R.on() || !world.map) return; const m = world.mapName, s = step(), has = k => (world.actors || []).some(a => a._keep === k), away = s === 4 && !F().r1252k_b && F().r1252k;
    if (m === YARD && Q.open()) { if (!has('r1252desk')) R.keep('r1252desk', desk); if (away) R.forget('r1252ab0'); else if (!has('r1252ab0')) R.keep('r1252ab0', () => abacus(SPOT.desk[0] + loc(7), SPOT.desk[1] + 2, { rest: true, lit: 0, up: 33, w: 23 })); }
    if (m === HUB && Q.open() && !has('r1252shi')) R.keep('r1252shi', () => R.prop('r136w/stone_table.webp', STONE[0], STONE[1], 50));
    if (m === HUB && Q.open() && s === 3) { if (!has('r1252shu')) R.keep('r1252shu', () => { const a = R.glint(TREE[0], TREE[1], { up: 40, s: .07, ms: 1900 }); a.h = 96; a.npc = { name: SHU, noLabel: true, mark: () => step() === 3, talk: () => Q.talk(SHU) }; return a; }); } else if (has('r1252shu')) R.forget('r1252shu');
    if (away && /^tj_/.test(m)) { if (!has('r1252ab')) R.keep('r1252ab', () => { const a = abacus(world.player.x, world.player.y, { up: 62, w: 22, lit: .5, fps: 5 }), d = a._stgDraw; a._stgDraw = (b, t) => { const p = world.player; if (R.on() || !p) return; const tx = p.x + (p.dir < 0 ? 1 : -1) * loc(28), k = Math.hypot(tx - b.x, p.y - b.y) > 260 ? 1 : .09; b.x += (tx - b.x) * k; b.y += (p.y + 1 - b.y) * k; return d(b, t); }; return a; }); } else if (has('r1252ab')) R.forget('r1252ab');
  } catch (e) { console.warn('r1252', e); } };
  const block = (id, L) => { try { const B = TMAPS[id] && TMAPS[id].baked; if (!B || typeof B.blocked !== 'string') return; const g = B.blocked.split(''), c0 = B.c0 || 0; for (const [x0, y0, x1, y1] of L) for (let r = Math.floor(y0 / B.cs); r <= Math.floor((y1 - 1) / B.cs); r++) for (let c = Math.floor(x0 / B.cs) - c0; c <= Math.floor((x1 - 1) / B.cs) - c0; c++) g[r * B.cols + c] = '1'; const s = g.join(''); if (s !== B.blocked) B.blocked = s; } catch (e) {} };
  const solid = n => { if (n === YARD) block(YARD, [[1248, 1184, 1312, 1216]]); if (n === HUB) block(HUB, [[STONE[0] - 32, STONE[1] - 28, STONE[0] + 32, STONE[1] - 2]]); };
  setInterval(() => { fix(); extras(); }, 700);
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (n) { if (n === HUB) { pic('ku_d'); if (isNight()) pic('ku_n'); } fix(); solid(n); const r = o.apply(this, arguments); extras(); return r; })(tileSetMap);
  window.R1252K = { talk, step, taps, abacus, spirit, HX, HY, TREE, HIDE, SPOT, LU, RACK, extras, fix, pts: () => [], get busy() { return busy; } };
})();
