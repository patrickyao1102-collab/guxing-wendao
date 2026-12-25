// ================= R221 · 支线剧情动画帧 + 支线人物小人（Codex 第一批；只进测试版）=================
// 不改各支线脚本：在 say 最外层包一层，说到指定那句话时，在地图上 / 屏幕上播对应的动画帧。
// 叶孤星本人的动作帧（按骰盅、取剑、并指）Codex 用错了参考，在重做，这里先不用。
(function () {
  const M = window.R221_M; if (!M || typeof TMAPS === 'undefined' || typeof say !== 'function') return;
  const FILE = { table_flip: 'table_flip_b' };   // 12-25：长乐坊换了红褐木的新桌子，翻桌那 8 格跟着调成一个颜色
  M.thug_draw = { n: 4, w: 200, h: 320, ax: 100, ay: 312, fps: 8, loop: false, cols: 4, rows: 1, s: .5, kind: 'action' };   // 12-25：原来那张是两个人画在一起，这张只留和地图上打手同一个人的那位
  M.window_shards = { n: 4, w: 360, h: 300, ax: 180, ay: 150, fps: 9, loop: false, cols: 4, rows: 1, s: 1, kind: 'fx' };   // 12-25：从碎窗帧里只留飞出来的木条、窗纸（雅间的新窗是敞开的，没有窗扇）
  const IMGS = {}, need = k => { if (!IMGS[k]) { const im = new Image(); im.src = 'r221/' + (FILE[k] || k) + '.webp'; IMGS[k] = im; } return IMGS[k]; };
  const ok = im => im && im.complete && im.naturalWidth > 0;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const F = () => (S.flags = S.flags || {});
  const P = (x, y) => [x / 64 - .5, y / 64 - .8];
  // ---------- 播放器 ----------
  const live = [];   // {k, x, y, sc, t0, loop, hold, screen, dim, flip}
  // wait：先停在第一格多久；a、b：只放第几格到第几格
  const frameOf = (o, now) => { const d = M[o.k], a = o.a || 0, n = (o.b == null ? d.n : o.b + 1) - a, f = Math.floor(Math.max(0, now - o.t0 - (o.wait || 0)) / 1000 * (o.fps || d.fps)); return a + (o.loop ? f % n : Math.min(n - 1, f)); };
  const drawOne = (o, now) => { const d = M[o.k], im = need(o.k); if (!ok(im)) return; if (o.at) Object.assign(o, o.at(now - o.t0)); const f = frameOf(o, now), sc = o.sc || d.s || 1;
    ctx.save(); if (o.clip) { ctx.beginPath(); ctx.rect(...o.clip); ctx.clip(); } ctx.globalAlpha *= o.alpha == null ? 1 : o.alpha; ctx.translate(o.x, o.y); if (d.kind === 'action' && !o.screen && o.shade !== false) { const u = sc / .5, w = o.k === 'qian_mancang_kowtow' || (o.k === 'hat_death' && f > 3); ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(0, w ? -7 * u : 0, (w ? 50 : 20) * u, (w ? 11 : 6) * u, 0, 0, 7); ctx.fill(); }   // 12-25：脚下的影子，跟地图上的人一样
    if (o.flip) ctx.scale(-1, 1); if (o.rot) ctx.rotate(o.rot);
    ctx.drawImage(im, (f % d.cols) * d.w, Math.floor(f / d.cols) * d.h, d.w, d.h, -(o.rot ? d.w / 2 : d.ax) * sc, -(o.rot ? d.h / 2 : d.ay) * sc, d.w * sc, d.h * sc); ctx.restore(); };   // rot：绕图中心转（把斜着的剑放平在案上）
  // ---------- 12-25：屋子换新、人物放大以后补的几样 ----------
  // man()：过场里的人跟地图上的人用同一把尺（r1219height），站直在图里 220 格高，画出来就和叶孤星一样高；far()：原来按 110 像素高的人定的距离，跟着放大
  const man = () => { try { return HGT.sc(220) || .5; } catch (e) { return .5; } }, far = v => v * man() / .5;
  // 带 sy 的：按脚底线排进地图的物件里画，桌子、柜子该挡就挡；不带的照旧画在最上面
  const lay = h => { try { const T = world.map && world.map.T, d = M[h.k], s = h.sc || d.s || 1; if (h.sy == null || !T || !T.objs) return; h.T = T;
    h.q = { bk: true, id: 'r221_fx', uid: 'r221_fx', img: 'r221_fx', r221: h, x: h.x - d.ax * s, y: h.y - d.ay * s, w: d.w * s, h: d.h * s, sy: h.sy, ax: h.x, ay: h.sy, noBlock: true, noPre: true }; T.objs.push(h.q); } catch (e) {} };
  if (typeof drawBaked === 'function') drawBaked = (orig => function (q) { if (q && q.r221) return drawOne(q.r221, performance.now()); return orig.apply(this, arguments); })(drawBaked);
  // 演的时候把屋里原来那件先收起来，回头再放回去
  const hide = id => { try { const q = world.map.T.objs.find(o => o.id === id); if (!q) return () => {}; const a = q.alpha; q.alpha = 0; return () => { q.alpha = a; }; } catch (e) { return () => {}; } };
  const busy = () => { try { return !!(battle || dialog || choice || sysPanel || world.locked); } catch (e) { return false; } };
  // 镜头：要看的地方在画面外、或者会被对话框盖住，先把镜头带过去；说完 n 句还给主角
  let aim = null; const look = (x, y, n) => { try { aim = { T: world.map.T, x, y, n: n || 1 }; world.camFocus = [x, y]; ensureLayer(); } catch (e) {} };
  const steer = () => { try { if (!aim) return; const c = world.cam, T = aim.T; if (!world.map || world.map.T !== T || !world.camFocus) { aim = null; return; } if (!c || S.scene !== drawMap) return;
    const vw = W / VZ(), vh = H / VZ(), fit = (v, b) => b <= 0 ? b / 2 : Math.max(0, Math.min(b, v)); let ty = fit(aim.y - vh / 2, T.mh - vh); if (dialog) ty = Math.max(ty, aim.y - (H - 236) / VZ());   // 字出来以后，要看的人得站在对话框上头（屋子到头了就多往下带一截，露出来的边在对话框底下）
    c.x += (fit(aim.x - vw / 2, T.mw - vw) - c.x) * .1; c.y += (ty - c.y) * .1; } catch (e) {} };
  // 演的时候任务栏、小地图、头顶的小手都收起来，演完放回去
  let hush = 0, hud0 = true, lk0 = true; const quiet = async f => { if (!hush++) { hud0 = S.hud; S.hud = false; lk0 = !!world.locked; world.locked = true; try { world.path = null; world.player.moving = false; } catch (e) {} } try { return await f(); } finally { if (!--hush) { if (S.hud === false) S.hud = hud0; if (!lk0) world.locked = false; } } };   // 演的时候锁住：换过地图的那几场本来没锁，走进来说话的人等 1.4 秒就自己走了，玩家也能走开
  // 这场说完（连着一秒都没人说话）、或者换了地图，再收
  const after = (T, fn) => { let k = 0; const iv = setInterval(() => { const here = !!world.map && world.map.T === T; if (here && (hush || busy())) { k = 0; return; } if (here && ++k < 4) return; clearInterval(iv); try { fn(here); } catch (e) {} }, 250); };
  // 临时上场的人（有走路图的才用）；说完就下场
  const person = (name, x, y, face) => { const a = addActor('none', x, y, name, '#c9a86a'); a.npc = { key: 'none', name, h: 116, wander: false, face: face || 'down', talk: async () => {}, noLabel: true, _walkin: 1 }; a.h = 116; a.face = face || 'down'; const k = WALK[name]; if (k && !ok(need(k))) { a.alpha = 0; const iv = setInterval(() => { if (!ok(IMGS[k]) && world.actors.includes(a)) return; clearInterval(iv); a.alpha = 1; }, 60); } return a; };   // 走路图还没下好先不露面，不然会画成一个占位的色块
  const drop = a => { world.actors = world.actors.filter(q => q !== a); };
  if (typeof textOutline === 'function') textOutline = (orig => function (t, x, y, c, oc) { if (hush && oc === '#1a0c00') return; return orig.apply(this, arguments); })(textOutline);   // 头顶的「某某 · 交谈」
  if (typeof tileAmbientHigh === 'function') tileAmbientHigh = (orig => function (T, cam, now) { orig(T, cam, now); const t = performance.now(); for (const o of live.slice()) { if (o.screen) continue; if (o.T && world.map && o.T !== world.map.T) { rm(o); continue; } if (!o.q) drawOne(o, t); } })(tileAmbientHigh);   // 换了地图就收掉，不跟过去
  const layer = { draw() { steer(); const t = performance.now(); for (const o of live) if (o.screen) { if (o.dim) { ctx.save(); ctx.fillStyle = 'rgba(8,10,20,' + o.dim + ')'; ctx.fillRect(0, 0, W, H); ctx.restore(); } drawOne(o, t); } } };
  const ensureLayer = () => { try { if (S.overlay.indexOf(layer) < 0) S.overlay.push(layer); } catch (e) {} };
  const rm = o => { const i = live.indexOf(o); if (i >= 0) live.splice(i, 1); try { const L = o && o.q && o.T.objs, j = L ? L.indexOf(o.q) : -1; if (j >= 0) L.splice(j, 1); } catch (e) {} };
  const fx = (k, o) => { need(k); const h = Object.assign({ k, t0: performance.now(), T: world.map && world.map.T }, o || {}); live.push(h); lay(h); ensureLayer(); return h; };
  const dur = (k, fps) => M[k].n / (fps || M[k].fps) * 1000;
  const once = async (k, o, keep) => { const h = fx(k, o); await sleep(dur(k, o && o.fps) + (keep || 0)); if (!(o && o.stay)) rm(h); return h; };
  const snd = (k, v) => { try { playSnd(k, v); } catch (e) {} };
  const actor = name => (world.actors || []).find(a => a.npc && a.npc.name === name && !a.hidden);
  const hero = () => world.player || { x: 640, y: 400 };
  for (const k of Object.keys(M)) if (!/portrait|walk|^ye_|^thugs_draw$|^cultivator_throw$/.test(k)) need(k);

  // ---------- 支线人物小人（三向站立 / 行走）----------
  const WALK = { '沈霜': 'shen_shuang_walk', '柳三娘': 'liu_sanniang_walk', '钱满仓': 'qian_mancang_walk', '云来客栈伙计': 'ashun_walk', '秦老': 'qinlao_walk', '斗笠人': 'hatman_walk' };
  for (const k of Object.values(WALK)) if (k !== 'hatman_walk') need(k);   // 斗笠人只在旧染坊露面，到了门口再下载
  if (typeof drawActorT === 'function') drawActorT = (orig => function (a, now) {
    const k = a.npc && WALK[a.npc.name], im = k && IMGS[k]; if (!k || !ok(im) || a.hidden) return orig(a, now);
    const d = M[k], f = a.face || a.npc.face || 'down', row = f === 'up' ? 1 : f === 'down' ? 0 : 2, col = a.moving ? 1 + Math.floor(now * 7) % 6 : 0, sc = d.s;
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.30)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 22, 7, 0, 0, 7); ctx.fill();
    ctx.globalAlpha *= a.alpha ?? 1; ctx.translate(a.x, a.y); if (f === 'right') ctx.scale(-1, 1);
    ctx.drawImage(im, col * d.w, row * d.h, d.w, d.h, -d.ax * sc, -d.ay * sc, d.w * sc, d.h * sc); ctx.restore();
  })(drawActorT);
  // 新画风立绘（Codex R224：人不变，只减写实感）——先到的两张
  try { for (const [n, k, c] of [['沈霜', 'p2_shen_shuang', '#bcd0e0'], ['秦老', 'p2_qinlao', '#d8d0b8'], ['柳三娘', 'p2_liu_sanniang', '#e0b8c0'], ['钱满仓', 'p2_qian_mancang', '#e0c090'], ['云来客栈伙计', 'p2_ashun', '#d8d0a8'], ['斗笠人', 'p2_hatman', '#c9a0ff']]) { const im = new Image(); im.onload = () => { IMG['p_r221_' + k] = im; }; im.src = 'r221/' + k + '.webp'; SPEAKERS[n] = Object.assign({}, SPEAKERS[n], { p: 'p_r221_' + k, color: (SPEAKERS[n] || {}).color || c }); } } catch (e) {}

  // ---------- 说到哪句话，播哪段 ----------
  const truth = async () => { snd('sfx_star', .5); await once('truth_freeze', { screen: true, x: W / 2, y: H / 2, sc: 1, fps: 14 }); };
  const objOf = (map, id) => { try { return TMAPS[map].baked.objs.find(o => o.id === id); } catch (e) { return null; } };
  let dead = null, kneel = null;
  const CUES = [
    // 长乐坊
    [/叶孤星一掌按在骰盅上/, async () => { snd('sfx_star', .6); await once('dice_magic', { screen: true, dim: .55, x: W / 2, y: H / 2 + 120, sc: 1.75, fps: 8 }, 700); }],   // 12-25：画在桌上正好盖住主角的脸 → 跟窗台那只手一样出特写
    [/一脚踹翻了桌子/, async () => { const t = objOf('qy_changle', 'dice_table'); if (!t) return; S.shake = 14; snd('sfx_boom', .7);
      const T = world.map.T, a = actor('庄家'), back = hide('dice_table'), k = a ? fx('dealer_kick', { x: a.x, y: a.y, sc: man(), sy: a.y }) : null; if (a) a.alpha = 0;
      const tb = fx('table_flip', { x: t.x + t.w / 2, y: t.sy + 8, sc: .62, sy: t.sy }); await sleep(dur('table_flip') + 200); if (k) rm(k); if (a) a.alpha = 1;
      // 两个打手就在原地拔刀（右边那位翻过来），原来是主角脚边凭空多出两个
      const th = (world.actors || []).filter(q => q.npc && q.npc.name === '长乐坊打手' && !q.hidden), hs = th.map(q => { q.alpha = 0; return fx('thug_draw', { x: q.x, y: q.y, sc: man(), sy: q.y, flip: q.x > t.x + t.w / 2 }); });
      // 刀拔着、桌子翻着，一直到开打。打赢了：桌子就那么翻着，庄家和两个打手已经从后门跑了，人不再站在那儿；打输了：人和桌子都放回去
      const three = [a, ...th].filter(Boolean), tidy = () => hs.splice(0).forEach(rm); let fought = false, fled = false;
      const iv = setInterval(() => { const here = !!world.map && world.map.T === T;
        if (here && battle) { fought = true; tidy(); three.forEach(q => { q.alpha = 0; }); return; }
        if (here && F().qd_won) { if (!fled) { fled = true; tidy(); three.forEach(drop); } return; }
        if (here && fought && !dialog && world.locked) return;   // 刚打完、还没开口：等下一句出来再看输赢
        if (here && !fought && busy()) return;
        tidy(); three.forEach(q => { q.alpha = 1; }); if (here && busy()) return; clearInterval(iv); rm(tb); back(); }, 120);
      await sleep(dur('thug_draw') + 500); }],
    // 青阳镇 · 行商跑了：掀桌子、往后厨那扇门冲出去。人先看不见（名字还在场上，后面他在河滩上说的话就不会再叫一个他走进来），抓住了就不在店里了
    [/撞开后窗跳了出去/, async () => { const a = actor('行商'), T = world.map && world.map.T; if (!a) return; const x0 = a.x, y0 = a.y, z = man() / .5; S.shake = 14; snd('sfx_boom', .6); a.talking = false; a.home = null; a.tx = null;
      for (const [x, y] of world.mapName === 'qy_inn' ? [[1448, 900], [1436, 690], [1382, 552]] : [[x0 + 260, y0 - 40]]) { if (!world.map || world.map.T !== T) return; await moveActor(a, x, y, 720 * z); }
      a.alpha = 0; after(T, here => { if (F().qa_caught) { drop(a); return; } a.x = x0; a.y = y0; a.alpha = 1; }); }],
    // 天字三号房 · 当众说穿
    [/^手很胖。$/, async () => { await once('window_fat_hand', { screen: true, dim: .62, x: W / 2, y: H / 2 + 150, sc: 1.6, fps: 5 }, 500); }, '沈霜'],
    [/所以没有贼。因为从头到尾，就没有那箱药/, truth],
    [/「扑通」一声，从椅子上滑到了地上/, async () => { const a = actor('钱满仓'); if (!a) { S.shake = 8; return; } look(a.x + 260, a.y, 1); await sleep(620); S.shake = 8; a.alpha = 0; const h = kneel = fx('qian_mancang_kowtow', { x: a.x, y: a.y, sc: man(), sy: a.y }); await sleep(900); after(world.map.T, () => { rm(h); a.alpha = 1; }); }],
    [/上前把人拎起来）钱满仓/, async () => { const a = actor('钱满仓'); if (!a) return; look(a.x + 200, a.y, 2); await sleep(420); if (kneel) { rm(kneel); kneel = null; } a.alpha = 1; if (window.R322_TAKEN) R322_TAKEN(a); await sleep(500); }],
    // 万宝楼的赝品 · 当众说穿
    [/^他没有偷。/, truth],
    [/剑出鞘三寸。满室生寒/, async () => { const p = hero(), nv = !!(window.R1288 && R1288.on.xt_wanbao_vip); if (nv) { look(p.x, p.y - 330, 1); await sleep(420); } snd('sfx_sword_ring', .7); const t = objOf('xt_wanbao_vip', 'appraisal_table');
      const ice = t ? fx('tea_ice', nv ? { x: 755, y: 393, sc: .45, fps: 5 } : { x: t.x + t.w / 2 - 40, y: t.y + 70, sc: .5, fps: 5 }) : null; const sw = fx('frost_sword', nv ? { x: 872, y: 402, sc: .8, fps: 5, rot: .7 } : { x: p.x + 46, y: p.y - 30, sc: .7, fps: 5 }); const T = world.map.T, back = hide('clue_wall_sword_4'); await sleep(dur('frost_sword', 5) + 600); if (!nv) { rm(sw); back(); if (ice) setTimeout(() => rm(ice), 6000); return; }
      const iv = setInterval(() => { const here = !!world.map && world.map.T === T; if (here && !battle) return; clearInterval(iv); rm(ice); rm(sw); }, 200); after(T, () => { clearInterval(iv); rm(ice); rm(sw); back(); }); }],   // 12-25 新图：剑横放在鉴宝案的画上（原来斜插在旁边人身上），茶碗在它边上结冰，一直留到这场说完、打起来
    [/执事撞碎了窗棂/, async () => { const B = TMAPS.xt_wanbao_vip && TMAPS.xt_wanbao_vip.baked; const nv = !!(window.R1288 && R1288.on.xt_wanbao_vip), wx = B ? 1410 : hero().x + 300, wy = 300;
      if (nv) {   // 12-25 新图：窗在屋子最上头、是敞开的 → 镜头先抬上去，人从右边那扇窗跃出去，只飞木屑
        look(1180, 300, 2); const s0 = man(), hold = 820, hole = [1052, 46, 334, 170], way = [[1150, 384, 1], [1156, 378, 1], [1172, 350, 1], [1200, 286, .96], [1222, 232, .9], [1246, 214, .78]];
        const w0 = fx('steward_escape', { x: 1150, y: 384, sc: s0, sy: 384, wait: hold, at: ms => { const v = Math.min(way.length - 1.001, Math.max(0, (ms - hold) / 125 - .5)), i = Math.floor(v), u = v - i, a = way[i], b = way[i + 1], q = j => a[j] + (b[j] - a[j]) * u; return { x: q(0), y: q(1), sc: s0 * q(2), clip: v > 3.9 ? hole : null, shade: v < 1.2, alpha: v > 4.5 ? 1 - (v - 4.5) * 1.7 : 1 }; } });
        setTimeout(() => { S.shake = 12; snd('sfx_boom', .6); once('window_shards', { x: 1219, y: 134, sc: 1.12, fps: 9 }, 60); }, hold + 440); await sleep(hold + dur('steward_escape') + 40); rm(w0);
        const v = fx('invite_fall', { x: 1010, y: 600, sc: .3 }); setTimeout(() => rm(v), 9000); await sleep(dur('invite_fall') + 200); return; }
      S.shake = 12; snd('sfx_boom', .6);
      const w = fx('window_break', { x: wx, y: wy, sc: .7 }); await once('steward_escape', { x: wx - 60, y: wy + 110, sc: .5 }, 100); rm(w);
      const inv = fx('invite_fall', { x: wx - 150, y: wy + 330, sc: .5 }); setTimeout(() => rm(inv), 9000); await sleep(dur('invite_fall')); }],
    // 三十个名字 · 旧染坊
    [/旧染坊的院门前，已经站了四五个人/, async () => { need('hatman_walk'); if (world.mapName !== 'xt_city' || actor('沈霜')) return; const g = (TMAPS.xt_city.npcs || []).find(n => n.name === '旧染坊'); if (!g) return; const a = person('沈霜', (g.c + .5) * 64, (g.r + .8) * 64 - 34, 'up'); after(world.map.T, () => drop(a)); }],   // 话里说她正站在门槛上，场上原来没有她
    [/院子里没有鉴宝会/, async () => { if (world.mapName !== 'xt_dyeyard' || actor('斗笠人')) return; const p = hero(), z = man() / .5, T = world.map.T, a = person('斗笠人', 1030, 652, 'down'); need('hatman_walk');
      (async () => { await sleep(700); for (const [x, y] of [[1030, 770], [p.x + 150 * z, p.y - 60 * z]]) { if (!world.map || world.map.T !== T || !world.actors.includes(a)) return; await moveActor(a, x, y, 170 * z); } a.face = 'left'; a.dir = -1; })(); after(T, () => drop(a)); }],   // 斗笠人原来只有声音、没有人：从晾着的蓝布后头走出来
    [/一刻钟进一个。前面的人进去了，可有一个出来过/, truth],
    [/齐刷刷泛起一层幽幽的青光/, async () => { const hs = []; for (const n of ['等着入场的散修', '抱着刀的散修']) { const a = actor(n); if (a) hs.push(fx('invite_glow', { x: a.x + far(19), y: a.y - far(46), sc: .145 * man() / .5, loop: true, who: n })); } const p = hero(); hs.push(fx('invite_glow', { x: p.x + far(p.face === 'left' ? -13 : 13), y: p.y - far(46), sc: .145 * man() / .5, loop: true })); /* 12-25：帖子原来有半个人高、还有一张飘在没人的地方 → 缩到手里拿得住的大小，三张都在手边 */ snd('sfx_star', .4); setTimeout(() => hs.forEach(rm), 7000); await sleep(900); }],
    [/把帖子扔在了地上，像扔一块烧红的炭/, async () => { const a = actor('抱着刀的散修'); if (!a) return; for (const o of live.slice()) if (o.who === '抱着刀的散修') rm(o); const y = a.y + far(2); await once('invite_fall', { x: a.x + far(a.x > hero().x ? -30 : 30), y, sc: .17 * man() / .5, sy: y, stay: true }, 300); }],   // 12-25：这位散修地图上早换了人，原来那几格还是旧的他，一扔就像换了个人 → 人不换，帖子从他手边落到脚前
    [/然后，门自己开了/, async () => { await once('dye_gate', { screen: true, dim: .7, x: W / 2, y: H / 2 + 190, sc: 1.5, fps: 5 }, 500); }],
    [/接引使的斗笠裂成两半/, async () => { const p = hero(), a = actor('斗笠人'), x = a ? a.x : p.x + far(150), y = a ? a.y : p.y - far(60), sc = man(); if (a) drop(a); snd('sfx_sword_ring', .7); await once('hat_split', { x, y, sc, sy: y, fps: 6 }, 150);
      const d = dead = fx('hat_death', { x, y, sc, sy: y, b: 3, fps: 5, at: ms => { const u = Math.min(1, ms / 700); return { x: x + far(62) * u, y: y - far(26) * u }; } }); after(world.map.T, () => rm(d)); await sleep(760); }],   // 踉跄退了几步，站着；倒下是后面那句
    [/^他倒了下去。/, async () => { const d = dead; if (!d) return; Object.assign(d, { at: null, a: 3, b: 5, fps: 5, t0: performance.now() }); await sleep(650); }],
    [/都活着？/, async () => { const d = dead; if (!d) return; dead = null; const t = performance.now(); d.at = () => { const u = (performance.now() - t) / 800; if (u >= 1) setTimeout(() => rm(d), 0); return { alpha: Math.max(0, 1 - u) }; }; }],   // 慢慢隐去，不是一下子没了
  ];
  say = (orig => async function (who, text) {
    try { const T0 = window.R374 && R374.both ? R374.both(text) : [String(text || '')], is = re => T0.some(t => re.test(t)); for (const [re, fn, w] of CUES) if (is(re) && (!w || w === who)) { try { await quiet(fn); } catch (e) { console.warn('R221 cue', e); } break; } } catch (e) {}
    if (!aim) return orig.apply(this, arguments);
    const r = await orig.apply(this, arguments); if (aim && --aim.n <= 0) { aim = null; world.camFocus = null; } return r;
  })(say);
  window.R221 = { fx, once, rm, live, M, WALK, IMGS, look, quiet, after, person, drop };
})();
