// R1241 · 新开场「四象剑坪」试玩版（作者 12-23：「初始地图是四象剑坪，从那里认识星旋，第一场战斗是青龙……星旋坠落在观星仪附近，帮忙催动观星仪，激活四把剑」）
//   台词 /home/claude/t1222/新开场/台词.md（Gemini）；光效 Codex R1050（逐帧手绘图集）；声音 r1251open/（小云雀）。
//   只有调用 R1241OPEN.run() 才会演，正式开场一句没动。镜头就是平时走路的镜头，不推近。
(function () {
  'use strict';
  if (window.R1241OPEN) return;
  const ID = 'tj_yj_c', V = '?v=1', DIR = 'r1241open/fx/', SFX = 'r1251open/sfx/';
  // 观星仪前的落点（流星、天柱、涌光、星息都以它为准；原图落点是盘心 669,659）
  const HIT = [1236, 306], DX = HIT[0] - 669, DY = HIT[1] - 659;
  // 名字：[文件, 列, 行, 单格宽, 单格高, 显示 x, y, w, h]
  const SH = {
    yi1: ['045_引星', 12, 4, 204, 196, 1133, 6, 204, 196], yi2: ['045_满辉', 12, 4, 204, 196, 1133, 6, 204, 196],
    tide1: ['110_石上星潮_1', 4, 6, 374, 234, 744, 0, 748, 468], tide2: ['110_石上星潮_2', 4, 6, 606, 360, 282, 0, 1212, 720], tide3: ['110_石上星潮_3', 4, 6, 598, 422, 156, 116, 1196, 844], tide4: ['110_石上星潮_4', 4, 6, 478, 304, 160, 354, 956, 608],
    ql1: ['101_青龙_醒来', 8, 6, 340, 427, 194, 194, 340, 427], ql2: ['101_青龙_常亮', 8, 6, 340, 427, 194, 194, 340, 427],
    bh1: ['102_白虎_醒来', 8, 6, 340, 427, 110, 520, 340, 427], bh2: ['102_白虎_常亮', 8, 6, 340, 427, 110, 520, 340, 427],
    zq1: ['103_朱雀_醒来', 8, 6, 340, 427, 810, 181, 340, 427], zq2: ['103_朱雀_常亮', 8, 6, 340, 427, 810, 181, 340, 427],
    xw1: ['104_玄武_醒来', 8, 6, 340, 427, 820, 537, 340, 427], xw2: ['104_玄武_常亮', 8, 6, 340, 427, 820, 537, 340, 427],
    star: ['201_落星', 6, 6, 416, 396, -46 + DX, -40 + DY, 832, 792],
    pil1: ['202_天柱_1', 6, 6, 320, 480, 369 + DX, -121 + DY, 600, 900], pil2: ['202_天柱_2', 6, 6, 320, 480, 369 + DX, -121 + DY, 600, 900],
    wave: ['203_落地涌光', 6, 6, 444, 300, 225 + DX, 363 + DY, 888, 600], breath: ['204_星息', 8, 6, 300, 252, 519 + DX, 469 + DY, 300, 252] };
  const mobile = !!(window.R846Memory && R846Memory.mobile), BM = {}, now = () => performance.now() / 1000;
  // 图集很大（一张解开二三十兆）：用到哪张才解哪张，用完就放；手机上缩一半解
  async function sheet(k) { if (BM[k]) return BM[k]; const [f, c, r, w, h] = SH[k]; return BM[k] = (async () => { const b = await (await fetch(encodeURI(DIR + f + '.webp') + V)).blob(); const o = mobile ? { resizeWidth: c * w / 2, resizeHeight: r * h / 2, resizeQuality: 'medium' } : {}; const bm = await createImageBitmap(b, o); return BM[k] = { bm, s: mobile ? .5 : 1 }; })(); }
  const drop = (...ks) => ks.forEach(k => { const b = BM[k]; if (b && b.bm) { b.bm.close(); delete BM[k]; } });
  // 正在画的：{k, t0, loop, lay:'G' 贴地 / 'T' 上层, a}
  let ON = [], live = false;
  const put = (k, lay, loop, next) => { const o = { k, lay, loop, next, t0: now(), a: 1 }; ON.push(o); return o; };
  const off = k => { ON = ON.filter(o => o.k !== k); };
  function paint(lay, k) {
    if (!ON.length) return; const t = now(); ctx.save(); if (k) ctx.globalCompositeOperation = 'screen'; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    for (const o of ON.slice()) { if (o.lay !== lay) continue; let b = BM[o.k]; if (!b || !b.bm) continue; const S = SH[o.k], n = S[1] * S[2]; let f = Math.floor((t - o.t0) * 24);
      if (f < 0) continue;
      if (f >= n) { if (o.loop) f %= n; else if (o.next && BM[o.next] && BM[o.next].bm) { const p = o.k; o.k = o.next; o.next = null; o.loop = true; o.t0 += n / 24; drop(p); f = 0; b = BM[o.k]; } else { ON.splice(ON.indexOf(o), 1); continue; } }
      const s = b.s, w = S[3] * s, h = S[4] * s; let a = o.a * (k || 1); if (o.fade) a *= Math.min(1, (t - o.t0) / o.fade); if (o.out) a *= Math.max(0, 1 - (t - o.out) / .5);
      ctx.globalAlpha = a; ctx.drawImage(b.bm, (f % S[1]) * w, Math.floor(f / S[1]) * h, w, h, S[5], S[6], S[7], S[8]); }
    ctx.restore(); }
  // 接到四象剑坪自己的画法上：贴地的光画在石面上、人脚下；剑光、仪器光、天上的光画在夜色层之后
  const R = window.R871; if (!R) return; const pk = R.pack;
  R.pack = async function (id) { const b = await pk.apply(this, arguments); if (id === ID && b && b.r871 && !b.r871._o1241) { b.r871._o1241 = 1; const g = b.r871.ground, h = b.r871.high;
    b.r871.ground = function (t) { g.call(this, t); if (live) paint('G'); }; b.r871.high = function (t) { h.call(this, t); if (live) { relight(); paint('G', .5); paint('T'); drawSword(); } }; } return b; };
  // 夜色层会把人也压暗：人物在夜色之后再照亮一遍（被东西挡住时不照，免得透过去）
  function relight() { const az = typeof AZ === 'function' ? AZ() : 1, T = world.map && world.map.T, t = now();
    for (const a of world.actors) { if (a.hidden) continue; const k = a.key === 'w_xingxuan' ? .9 : .66;
      if (T && T.objs.some(o => o.sy > a.y + 2 && o.w && !o.flat && a.x > o.x + 14 && a.x < o.x + o.w - 14 && a.y - 70 > o.y && a.y - 70 < o.y + o.h)) continue;
      const al = a.alpha; a.alpha = (al == null ? 1 : al) * k; ctx.save(); try { if (az !== 1) { ctx.translate(a.x, a.y); ctx.scale(az, az); ctx.translate(-a.x, -a.y); } drawActorT(a, t); } catch (e) {} ctx.restore(); a.alpha = al; } }
  // ---------- 声音 ----------
  const AU = {}; const quiet = () => { try { return document.hidden || typeof AUD === 'undefined' || AUD.muted || !AUD.mode; } catch (e) { return true; } };
  function snd(k, v, loop) { if (quiet()) return null; try { const a = new Audio(SFX + k + '.mp3' + V); a.volume = v == null ? .8 : v; a.loop = !!loop; a.play().catch(() => {}); if (loop) AU[k] = a; return a; } catch (e) { return null; } }
  function hush(k) { const a = AU[k]; if (!a) return; delete AU[k]; const iv = setInterval(() => { a.volume = Math.max(0, a.volume - .06); if (a.volume <= 0) { clearInterval(iv); a.pause(); } }, 60); }
  // ---------- 走位 ----------
  const P = (x, y) => [x / 64 - .5, y / 64 - .8];
  async function path(a, pts, spd) { for (const [x, y] of pts) await moveActor(a, x, y, spd || 170); }
  const face = (a, d) => { a.face = d; a.face8 = null; if (d === 'left') a.dir = -1; if (d === 'right') a.dir = 1; };
  const cam = (x, y) => { world.camFocus = [x, y]; };
  const glide = (x, y, ms) => { const c0 = (world.camFocus || [world.player.x, world.player.y]).slice(); return tween(ms, t => { const u = t * t * (3 - 2 * t); world.camFocus = [c0[0] + (x - c0[0]) * u, c0[1] + (y - c0[1]) * u]; }); };
  const POS = { start: [588, 690], look: [700, 640], pit: [1198, 352], xx: [1276, 340], sword: [669, 652] };
  const ROUTE = [[760, 600], [905, 420], [1010, 330], [1100, 322], POS.pit];   // 剑坪 → 石阶 → 观星台（真图上量过再改）

  async function run(o) {
    o = o || {}; const F = S.flags; live = true; ON = [];
    Promise.all(['star', 'pil1', 'pil2', 'wave'].map(sheet)).catch(e => console.warn('R1241', e));
    const xw = window.R135_DBG && R135_DBG.IM.xingxuan_walk; try { if (xw && !R135_DBG.OK.xingxuan_walk) IMG_GUARD.bump(xw); } catch (e) {}   // 星旋的新建模先下好
    await fadeOut(10); try { await R779Maps.prepare(ID); } catch (e) {}
    F.hs_meet = 1; const [c, r] = P(...POS.start); tileSetMap(ID, c, r, 'up'); world.locked = true; S.hud = false; S.scene = drawMap;
    for (let i = 0; i < 400 && !(R779Maps.get(ID) && R779Maps.get(ID).r871 && !(typeof MAP_LOADING === 'function' && MAP_LOADING())); i++) await sleep(50);
    const p = world.player; p.hidden = false; p.x = POS.start[0]; p.y = POS.start[1]; face(p, 'up'); SWORD = { x: POS.sword[0], y: POS.sword[1], on: true }; world.followers = [];
    world.actors = world.actors.filter(a => a === p); cam(650, 580);
    await sleep(500); await fadeIn(900); if (!o.fast) await caption('天剑宗 · 四象剑坪', 1500);
    await say('叶孤星·苦笑', '堂堂天剑宗宗主的儿子，混成我这样也是头一份。');
    await say('叶孤星·思', '十八岁生日，陪我吹冷风的就剩这四把大剑了。');
    await say('叶孤星·怒', '练气六重卡两年，叫我天煞孤星？行，我记着了。');
    // 流星：落在观星仪旁边
    await Promise.all(['star', 'pil1', 'pil2', 'wave'].map(sheet)); sheet('breath');
    glide(900, 470, 1100); snd('meteor', .85); await sleep(150); const st = put('star', 'T'); face(p, 'up'); await sleep(420);
    say('叶孤星·惊', '天上……那是流星？怎么冲着观星仪砸下来了！'); await sleep(Math.max(0, 1500 - (now() - st.t0) * 1000));
    const pl = put('pil1', 'T', false, null); put('wave', 'G'); S.flash = .55; S.flashColor = '#dff2ff'; S.shake = 16; snd('star', .8);
    setTimeout(() => { const q = put('pil2', 'T'); q.t0 = pl.t0 + 1.5; }, 1450); setTimeout(() => { const q = put('breath', 'T', true); q.fade = .9; }, 1700);
    await sleep(3000); await untilSaid(); drop('star', 'pil1', 'wave');
    // 走上观星台
    glide(1120, 420, 2600); await path(p, ROUTE, 210); face(p, 'right'); drop('pil2');
    await say('叶孤星·惊', '又来半块黑玉？跟我身上这块居然严丝合缝！');
    await (window.HS_JADE ? HS_JADE(HIT[0], HIT[1] - 60) : sleep(400));
    const xx = addActor('w_xingxuan', POS.xx[0], POS.xx[1], '星旋', '#cfe0ff'); xx.alpha = 0; face(xx, 'left');
    const br = ON.find(q => q.k === 'breath'); if (br) br.out = now() + .6; await tween(900, t => xx.alpha = t); off('breath'); drop('breath');
    await say('星旋·坏笑', '等了你十八年，怎么才练气六重？真给本器灵丢人。');
    await say('叶孤星·惊', '什么玩意儿从玉里蹦出来了？还挺能损人。');
    await say('星旋·得意', '叫我星旋。你这命格，练宗门那些破功法纯属白费。');
    await say('星旋', '只有失传的九曜剑典配得上你，不过本器灵不帮废物。');
    await say('星旋·严肃', '老实说，你拼了命想往上爬，到底为了什么？');
    const ch = await choose('你想往上爬，是为了什么？', ['让嘲笑我的人闭嘴', '不让爹再为我失望', '想看看九州之外的天地']);
    if (ch === 0) { S.hero.atk += 4; S.hero.bonus = '攻击 +4'; await say('叶孤星·怒', '我要让那些背地里笑我的人，全都闭嘴。'); await say('星旋·笑', '够狠，记仇的小子命硬，本器灵喜欢！'); }
    else if (ch === 1) { S.hero.maxhp += 40; S.hero.hp += 40; S.hero.bonus = '气血 +40'; await say('叶孤星·思', '我不想再看见我爹替我叹气的样子。'); await say('星旋·笑', '哟，还挺孝顺？那今晚就替你爹挣回点脸面。'); }
    else { S.hero.points += 10; S.hero.bonus = '星辰点 +10'; await say('叶孤星', '九州太小了，我想去外头看看真正的天地。'); await say('星旋·坏笑', '胃口倒不小，别还没走出山门就先趴下了。'); }
    // 拔剑：回到剑坪盘心
    await say('星旋', '光说不练没用，先把地上那把寒星剑拔出来！');
    Promise.all(['yi1', 'yi2', 'tide1', 'tide2', 'zq1', 'xw1', 'bh1'].map(sheet)).catch(() => {});
    glide(820, 560, 2400); await path(p, ROUTE.slice(0, -1).reverse().concat([[POS.sword[0] + 44, POS.sword[1] + 6]]), 230); face(p, 'left'); await sleep(250);
    SWORD = null; snd('wake', .6); S.flash = .25; S.flashColor = '#dff2ff'; if (window.itemGet && !o.fast) { S.hud = false; await itemGet([{ icon: 'ic_hanxing', name: '寒星剑', count: '×1', desc: (ITEM_DB.w_hanxing || {}).desc || '' }], '拔出寒星剑'); }
    // 星旋催动观星仪 → 光漫开 → 四剑醒
    glide(1000, 430, 1500); await moveActor(xx, 1236, 236, 90); face(xx, 'up'); await sleep(300);
    await Promise.all(['yi1', 'yi2', 'tide1', 'tide2', 'zq1', 'xw1', 'bh1'].map(sheet)); ['tide3', 'tide4', 'zq2', 'xw2', 'bh2', 'ql1'].forEach(sheet);
    snd('yi_start', .8); put('yi1', 'T', false, 'yi2'); const T0 = now(); await until(T0, 38); snd('yi_loop', .4, true); snd('tide', .8);
    const td = put('tide1', 'G'); td.t0 = T0 + 38 / 24; [['tide2', 62], ['tide3', 86], ['tide4', 110]].forEach(([k, f]) => { sheet(k); const q = put(k, 'G'); q.t0 = T0 + f / 24; });
    glide(860, 520, 2600);
    await until(T0, 72); wake('zq', T0 + 72 / 24, 'zhuque'); await until(T0, 107); wake('xw', T0 + 107 / 24, 'xuanwu'); drop('tide1'); await until(T0, 125); wake('bh', T0 + 125 / 24, 'baihu');
    await until(T0, 150); drop('tide2', 'tide3', 'tide4');
    await say('叶孤星·惊', '剑拔出来了，你拨观星仪干嘛？等等，青龙剑在抖！');
    sheet('ql2'); await sheet('ql1'); face(p, 'left'); glide(560, 560, 900); shakeSword = 1; snd('wake', .9); await sleep(500); S.shake = 8; wake('ql', now(), null); await sleep(2300);
    await say('星旋·坏笑', '拿青龙剑的剑意给你练练手，别怕，这只是个影子。');
    S.shake = 14; snd('out', 1); await say('叶孤星·惊', '影子都快把云海掀翻了，你管这叫练手？');
    await say('星旋', '少废话，握紧剑！它要扑过来了！');
    face(p, 'left'); if (o.battle) { await o.battle(); }
    hush('yi_loop'); return 'ok'; }
  const until = async (t0, f) => { const ms = (t0 + f / 24 - now()) * 1000; if (ms > 0) await sleep(ms); };
  const untilSaid = async () => { while (typeof dialog !== 'undefined' && dialog) await sleep(60); };
  function wake(k, t0, s) { const q = put(k + '1', 'T', false, k + '2'); q.t0 = t0; if (s) snd(s, .85); sheet(k + '2'); }
  let SWORD = null, shakeSword = 0;
  // 插在盘心的寒星剑：用背包里那把剑的原图，剑尖朝下插着，脚下一圈柔光
  function drawSword() { if (!SWORD || !window.R1240MAT) return; const q = R1240MAT.PIC.w_hanxing || R1240MAT.PIC.w_hantie, im = q && R1240MAT.im(q[0]); if (!im) return; const h = 156, z = h / Math.hypot(q[3], q[4]), w = q[3] * z, k = q[4] * z;
    ctx.save(); ctx.beginPath(); ctx.rect(SWORD.x - 80, SWORD.y - 200, 160, 200); ctx.clip(); ctx.translate(SWORD.x, SWORD.y - h / 2 + 16); ctx.rotate(Math.PI * .75 + .06); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, q[1], q[2], q[3], q[4], -w / 2, -k / 2, w, k); ctx.restore(); }
  function end() { live = false; ON = []; for (const k in BM) drop(k); for (const k in AU) hush(k); SWORD = null; world.camFocus = null; }
  window.R1241OPEN = { run, end, put, sheet, drop, off, SH, BM, POS, ROUTE, HIT, get on() { return ON; }, set live(v) { live = v; }, get sword() { return SWORD; } };
})();
