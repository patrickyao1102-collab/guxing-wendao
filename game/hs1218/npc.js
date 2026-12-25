// 后山NPC与仙鹤（12-18）· 天剑宗后山（r768hs）的三个弟子活起来 + 听泉桥西岸仙鹤（Codex R869 三倍重绘版）
// 作者 12-18 实玩：后山的弟子站着不动、不能对话、比叶孤星还小。
//  · 底图上那三个静态立件（守夜弟子 / 弟子甲 / 弟子乙）不再画，原地换成真 NPC：
//    用游戏里已有的天剑宗外门弟子行走图（r107/wk_r118_m.webp，R118，0 列站立、1-6 列走路），和叶孤星同一套人物比例。
//    （12-18 晚改）三人原地站着不走：守夜弟子站岗；练剑弟子甲 / 乙面对面，头顶轮流冒气泡互相聊；点谁都能说话，说话时转向叶孤星。
//    走路 / 踱步逻辑保留为选项（DIS 里 walk:true 才启用，默认关）。
//    点了能对话：名字和 r861 的键一致（tj_houshan/守夜弟子 等），台词由 Gemini 写（12-18），配音按文件名预留（见下）。
//  · 仙鹤：待机 48 帧循环；点它播一次长鸣 34 帧，同时出一句系统旁白（占位，待 Gemini 写）；鹤鸣音效游戏里没有，留空（见报告）。
//    底图里画死的旧鹤用 Codex 的 ground_patch 盖掉（只盖一次，画在水流之前）。
// 美术、地图数据、r768hs 里的文件都不改。关掉：网址加 ?hs1218off
(() => {
  'use strict';
  if (/[?&]hs1218off\b/.test(location.search)) return;
  const id = 'tj_houshan', map = typeof TMAPS !== 'undefined' && TMAPS[id];
  if (!map || !map.baked || !window.R768HS) return;
  const on = () => world.mapName === id;
  const P = (x, y) => [x / 64 - .5, y / 64 - .8];
  const ART = 'hs1218/';

  // ---------- 台词（Gemini 写，12-18；r861 NPCL_DATA 里 tj_houshan/<名字> 也是这几句，以那边为准） ----------
  const LINES = {
    守夜弟子: ['少宗主，崖顶夜里风大，您要是出来散心，记得多添件衣裳。', '听泉桥木板夜里沾了露水有些滑，少宗主过桥时当心脚下。', '守夜最怕犯困，好在这山泉水声清亮，听着倒比喝茶还提神，少宗主觉得呢？'],
    练剑弟子甲: ['少宗主，这后山灵气比演武场清冽，我俩趁着得空上来多拆几招。', '刚才在桥头练那招回风拂柳，没收住力差点滑进泉里，让少宗主见笑了。', '少宗主剑法精妙，不知我什么时候才能像您一样，把基础剑诀使出剑气来。'],
    练剑弟子乙: ['少宗主安好，泉边那只仙鹤灵性得很，刚才我俩练剑它还歪着头看呢。', '练完剑掬一捧后山泉水拍在手腕上，比跌打膏药还舒坦，少宗主也试试？', '师兄总嫌我出剑太急，少宗主，您说外门弟子是不是都得先把根基打稳？'],
  };
  // 练剑弟子甲、乙面对面闲聊（头顶气泡，隔一阵轮流冒一组）：[说话人, 话]
  const CHAT = [
    [['练剑弟子甲', '歇会儿吧，我虎口都震麻了。'], ['练剑弟子乙', '才半个时辰，师兄你又偷懒。'], ['练剑弟子甲', '是你那招流云式太刁钻了。'], ['练剑弟子乙', '行行行，喝口泉水再继续。']],
    [['练剑弟子乙', '师兄你看，仙鹤又在盯着我们。'], ['练剑弟子甲', '八成是嫌我们俩剑法太难看。'], ['练剑弟子乙', '别说，它刚才好像还摇头了。'], ['练剑弟子甲', '少胡扯，快把剑捡起来！']],
    [['练剑弟子甲', '今晚斋堂好像有笋干炖肉。'], ['练剑弟子乙', '真的？那可得早点下山去！'], ['练剑弟子甲', '急什么，最后十招还没拆完。'], ['练剑弟子乙', '去晚了就只剩青菜豆腐了！'], ['练剑弟子甲', '那就出快点，别留手！'], ['练剑弟子乙', '这可是你说的，看剑！']],
  ];
  const CRANE_LINE = '仙鹤发出一声清越长鸣，声震山谷，久久不散。';
  // ---------- 配音 / 音效预留（小云雀配好后按文件名放进来即可；文件不存在就静默跳过） ----------
  //   对话：hs1218/vo/<名字>_01.mp3 ~ _03.mp3（对应 LINES 的第 1~3 句）
  //   互聊：hs1218/vo/练剑互聊_<组>_<句>.mp3（组 1~3，句从 1 起）
  //   仙鹤旁白：hs1218/vo/仙鹤旁白_01.mp3；鹤鸣：hs1218/sfx/crane_call.mp3
  const CRANE_SND = 'hs1218/sfx/crane_call.mp3';
  const VO = new Map();
  for (const n in LINES) LINES[n].forEach((t, i) => VO.set(n + '\n' + t, 'hs1218/vo/' + n + '_0' + (i + 1) + '.mp3?v=2'));
  CHAT.forEach((g, gi) => g.forEach(([n, t], i) => VO.set(n + '\n' + t, 'hs1218/vo/练剑互聊_' + (gi + 1) + '_' + (i + 1) + '.mp3?v=2')));
  VO.set('\n' + CRANE_LINE, 'hs1218/vo/仙鹤旁白_01.mp3');
  const voOff = () => { if (document.hidden || typeof AUD === 'undefined' || AUD.muted || !AUD.mode) return true; try { return localStorage.getItem('r227_vo_off') === '1'; } catch (_) { return false; } };
  const missing = new Set();   // 没有的文件只试一次
  let voCur = null;
  function playFile(src, vol, off = voOff) {
    if (!src || missing.has(src) || off()) return null;
    try { const a = new Audio(encodeURI(src)); a.volume = vol; a.onerror = () => { missing.add(src); if (voCur === a) voCur = null; }; a.onended = () => { if (voCur === a) voCur = null; }; a.play().catch(() => {}); return a; } catch (e) { return null; }
  }
  function playVo(who, text) { const src = VO.get((who || '') + '\n' + text); if (!src) return; if (voCur) try { voCur.pause(); } catch (e) {} voCur = playFile(src, .95); }
  const sfxOff = () => document.hidden || typeof AUD === 'undefined' || AUD.muted || !AUD.mode;
  const sfxVol = () => { try { return Math.min(1, (AUD.sfxGain ? AUD.sfxGain.gain.value : 1) * .45); } catch (e) { return .4; } };   // 鹤鸣适中偏小（09 号临时版）
  // 对话框换句时：是这几个人的话就放对应配音（和 r780 一样按「说话人 + 原文」认）
  let lastDlg = null;
  function voTick() {
    const d = typeof dialog === 'undefined' ? null : dialog;
    if (d === lastDlg) return; lastDlg = d;
    if (!d) { if (voCur && !voCur._bubble) { try { voCur.pause(); } catch (e) {} voCur = null; } return; }
    if (d.text && on()) playVo(d.who || '', d.text);
  }

  // ---------- 1. 去掉底图上的三个静态弟子立件 ----------
  const OLD = ['守夜弟子', '弟子甲', '弟子乙'];
  const objs = map.baked.objs || [];
  for (let i = objs.length - 1; i >= 0; i--) if (OLD.includes(objs[i].n)) objs.splice(i, 1);

  // ---------- 2. 三个弟子 ----------
  // 作者 12-18：不要走路 / 踱步 / 上前退后，原地站着。练剑甲、乙面对面，隔一阵头顶轮流冒气泡互相聊；守夜弟子原地站岗。
  // 点谁都能和叶孤星说话（说话时转向叶孤星，说完转回去）。走路逻辑保留成选项：配置里 walk:true 才踱步（默认关，留给别的图用）。
  // 脚点 = 原立件脚底（r768hs 的 09 / 10 / 11 号点位）。route：walk:true 时的两个落脚点（相对脚点）。
  const DIS = [
    { name: '守夜弟子', at: [492.7, 1090.7], guard: true, route: [[-44, 0], [40, 0]], face: 'down', walk: false },
    { name: '练剑弟子甲', at: [1693.9, 943.8], route: [[0, 0], [46, 6]], face: 'right', walk: false },
    { name: '练剑弟子乙', at: [1882.4, 971.1], route: [[0, 0], [-46, -6]], face: 'left', walk: false },
  ];
  for (const d of DIS) {
    const [c, r] = P(...d.at);
    map.npcs.push({ key: 'none', cx: 'disciple_m', c, r, name: d.name, talk: LINES[d.name], random: true, wander: false, h: 118, hs1218: d });
  }
  const SPEED = 62;
  const rowOf = f => f === 'up' ? [1, false] : f === 'left' ? [2, false] : f === 'right' ? [2, true] : [0, false];
  // 12-19：弟子行走图（R118）不透明身高比叶孤星原版行走图高约 3.3%（实测 115.5 : 111.8 像素）；R550 自动缩放只在首帧量一次、量到叶孤星走路帧时会漏缩。
  //   这里固定缩到 0.968，和叶孤星站立时一般高（误差 <1%），脚底不动（R550 以脚点为中心缩放）。
  const HS_FIT = .968;
  function brain(a, dt, now) {
    a._r550m = world.mapName; a._r550f = HS_FIT;
    const d = a.npc.hs1218;
    if (!a.hs) {
      const T = world.map.T, base = [a.x, a.y];
      const pts = d.route.map(([dx, dy]) => [base[0] + dx, base[1] + dy]).filter(([x, y]) => !T || canStand(T, x, y) || (x === base[0] && y === base[1]));
      a.hs = { pts: pts.length ? pts : [base], i: 0, wait: d.guard ? 2.5 + Math.random() * 2 : (d.face === 'left' ? 3.2 : 1.2), goal: null, home: base };
      if (d.guard && d.walk) { a.x = a.hs.pts[0][0]; a.y = a.hs.pts[0][1]; }
      [a._row, a._flip] = rowOf(d.face);
    }
    const s = a.hs, p = world.player;
    // 说话时转向叶孤星，说完转回原来的朝向
    if (a.talking && p) { a.moving = false; const dx = p.x - a.x, dy = p.y - a.y; [a._row, a._flip] = rowOf(Math.abs(dx) >= Math.abs(dy) * .6 ? (dx > 0 ? 'right' : 'left') : dy < 0 ? 'up' : 'down'); a.dir = dx > 0 ? 1 : -1; return; }
    if (!d.walk) { a.moving = false; a.x = s.home[0]; a.y = s.home[1]; [a._row, a._flip] = rowOf(d.face); a.dir = d.face === 'left' ? -1 : 1; return; }
    if (dialog || world.locked && !world.hold) { a.moving = false; [a._row, a._flip] = rowOf(d.face); return; }
    if (s.goal) {
      const dx = s.goal[0] - a.x, dy = s.goal[1] - a.y, l = Math.hypot(dx, dy), st = SPEED * dt;
      if (l <= st) { a.x = s.goal[0]; a.y = s.goal[1]; s.goal = null; a.moving = false; s.wait = d.guard ? 3 + Math.random() * 2.5 : 2 + Math.random() * 1.5; [a._row, a._flip] = rowOf(d.face); }
      else { a.x += dx / l * st; a.y += dy / l * st; a.moving = true; if (Math.abs(dx) > 1) a.dir = dx > 0 ? 1 : -1; }
      return;
    }
    a.moving = false;
    if ((s.wait -= dt) > 0) return;
    if (s.pts.length < 2) { s.wait = 3; return; }
    s.i = (s.i + 1) % s.pts.length; s.goal = s.pts[s.i];
  }
  // ---------- 练剑弟子甲、乙互聊气泡 ----------
  const chat = { next: 0, g: 0, i: -1, until: 0 };
  function chatTick(nowMs) {
    if (!on() || typeof window.mapBubble !== 'function') return;
    const A = {}; for (const a of world.actors) if (a.npc && a.npc.hs1218) A[a.npc.name] = a;
    const x = A['练剑弟子甲'], y = A['练剑弟子乙']; if (!x || !y) return;
    const pl = world.player; if (pl && Math.hypot(pl.x - (x.x + y.x) / 2, pl.y - (x.y + y.y) / 2) > 900) { chat.i = -1; chat.next = 0; return; }   // 叶孤星走远了就不聊（气泡不在屏幕边上乱冒）
    if (x.talking || y.talking || dialog) { chat.i = -1; chat.next = Math.max(chat.next, nowMs + 4000); return; }
    if (!chat.next) chat.next = nowMs + 2500;
    if (chat.i < 0) { if (nowMs < chat.next) return; chat.i = 0; chat.until = 0; }
    if (nowMs < chat.until) return;
    const grp = CHAT[chat.g % CHAT.length];
    if (chat.i >= grp.length) { chat.i = -1; chat.g++; chat.next = nowMs + 9000 + Math.random() * 5000; return; }
    const [who, text] = grp[chat.i], ms = 2300 + text.length * 90;
    window.mapBubble(A[who], text, ms);
    const src = VO.get(who + '\n' + text);
    if (src && !voCur) { const au = playFile(src, .9); if (au) { au._bubble = true; voCur = au; } }
    chat.i++; chat.until = nowMs + ms + 350;
  }
  const upd = updateMap;
  updateMap = function (dt) {
    const r = upd.apply(this, arguments);
    try {
      if (on()) { const now = performance.now() / 1000; for (const a of world.actors) if (a.npc && a.npc.hs1218) brain(a, Math.min(.1, dt || 0), now); }
      voTick(); if (on()) chatTick(performance.now());
      // 点了弟子 / 仙鹤走过去：原地图碰撞格在立件脚下，自动寻路有时停在跟前一步，这里走到 100 以内就直接开口
      const h = world.pending, p = world.player;
      if (on() && h && h.type === 'npc' && h.a && h.a.npc && (h.a.npc.hs1218 || h.a.npc.name === '仙鹤') && !world.locked && !dialog && !choice && p && Math.hypot(h.a.x - p.x, h.a.y - p.y) < 100) {
        world.pending = null; world.path = null; world.walkTarget = null; doInteract(h);
      }
    } catch (e) {}
    return r;
  };

  // ---------- 3. 仙鹤 ----------
  // 底图像素 (3788×2842) → 地图坐标 (2462×1847)，数据来自 Codex R869 meta.json
  // 作者 12-19：仙鹤挪到练剑弟子旁边的池边浅水里，转身朝右看两人练剑（原位 860.53,900.75；底图旧鹤照旧用 patch 盖掉）
  const CR = { foot: [1626, 879], flip: true, size: [71.494, 117.515], patch: [1244, 1174, 160, 240], fps: 24, idle: [48, 8], call: [34, 7], fw: 219, fh: 360 };
  const sheet = {}, crane = { t0: performance.now(), call: 0 };
  let asked = false;
  function loadCrane() {
    if (asked) return; asked = true;
    for (const k of ['idle', 'call', 'patch']) { const im = new Image(); im.onload = () => { sheet[k] = im; }; im.src = ART + 'crane_' + k + '.webp?v=1'; }
  }
  const [fx, fy] = CR.foot, [cw, ch] = CR.size;
  objs.push({ bk: true, id: 'hs1218_crane', uid: 'hs1218_crane', n: '仙鹤', x: fx - cw / 2, y: fy - ch, w: cw, h: ch, sy: fy, ax: fx, ay: fy, hs1218crane: true });
  {
    // 热点放在鹤脚前下方的石板路上：走过去点它时叶孤星停在鹤的前面，不会叠在鹤身上；点击范围往上盖住整只鹤
    const [c, r] = P(fx + 6, fy + 62);   // 鹤脚前下方的石板上
    map.npcs.push({ key: 'none', c, r, name: '仙鹤', hidden: true, h: 175, noLabel: true, talk: async () => {
      crane.call = performance.now();
      if (CRANE_SND) playFile(CRANE_SND, sfxVol(), sfxOff);   // 鹤鸣音效（文件补上前静默）
      // 作者 12-19：点仙鹤不要旁白（没有文字也没有配音），只播鹤鸣和长鸣动画
    } });
  }
  function craneFrame(now) {
    const step = 1000 / CR.fps;
    if (crane.call) {
      const i = Math.floor((now - crane.call) / step);
      if (i < CR.call[0] && sheet.call) return ['call', i];
      if (i >= CR.call[0]) { crane.call = 0; crane.t0 = now; }   // 播完回到 idle_000
    }
    return ['idle', Math.floor((now - crane.t0) / step) % CR.idle[0]];
  }
  const paint = drawBaked;
  drawBaked = function (o) {
    if (o && o.hs1218crane) {
      if (!on()) return;
      loadCrane();
      const [k, i] = craneFrame(performance.now()), im = sheet[k] || sheet.idle;
      if (!im) return;
      const cols = (sheet[k] ? CR[k] : CR.idle)[1], j = sheet[k] ? i : 0;
      ctx.save(); ctx.imageSmoothingQuality = 'high';
      if (CR.flip) { ctx.translate(o.x + o.w / 2, 0); ctx.scale(-1, 1); ctx.translate(-(o.x + o.w / 2), 0); }   // 原画朝左，翻成朝右看弟子
      ctx.drawImage(im, (j % cols) * CR.fw, Math.floor(j / cols) * CR.fh, CR.fw, CR.fh, o.x, o.y, o.w, o.h);
      ctx.restore();
      return;
    }
    return paint.apply(this, arguments);
  };
  // 盖掉底图里的旧鹤：在后山底图画完的那一下紧接着画补片（水流、洞府等照常画在上面）
  const ground = drawGroundVis;
  drawGroundVis = function (g) {
    const R = window.R768HS;
    if (!on() || !R || !R.im || g !== R.im) return ground.apply(this, arguments);
    loadCrane();
    const pt = sheet.patch; if (!pt) return ground.apply(this, arguments);
    const prev = ctx.drawImage, own = Object.hasOwn(ctx, 'drawImage'); let done = false;
    ctx.drawImage = function (im, ...p) {
      const r = prev.call(this, im, ...p);
      if (!done && im === g && p.length === 4) {
        done = true;
        const sx = p[2] / g.naturalWidth, sy = p[3] / g.naturalHeight, [x, y, w, h] = CR.patch;
        prev.call(this, pt, p[0] + x * sx, p[1] + y * sy, w * sx, h * sy);
      }
      return r;
    };
    try { return ground.apply(this, arguments); }
    finally { if (own) ctx.drawImage = prev; else delete ctx.drawImage; }
  };
  // ---------- 4. R874 星阙宗门旗（12-19）----------
  // 底图里画死的两面旧旗（水亭西瀑、练剑坪东）用 Codex 去旗补片盖掉：紧跟底图画，在水流之下；
  // 两面新旗按脚线 sy 作独立物件，与人物一起遮挡排序，24fps 飘动（帧和落位见 r874/xingque.js）。
  if (window.R874) {
    const XQ = R874.at(id), pat = {};
    let xqIm = null, xqAsk = false;
    const xqLoad = () => {
      if (xqAsk) return; xqAsk = true;
      R874.sheet().then(im => {
        xqIm = im;
        const c = document.createElement('canvas'); c.width = R874.A.fw; c.height = R874.A.fh;   // 小地图用的静帧（000 帧）
        c.getContext('2d').drawImage(im, 0, 0, c.width, c.height, 0, 0, c.width, c.height); IMG.r874_xq0 = c;
      }).catch(() => { xqAsk = false; });
      for (const p of XQ) R874.load(p.erase.file).then(im => { pat[p.inst] = im; }).catch(() => {});
    };
    for (const p of XQ) {
      const [x, y, w, h] = p.rect;
      objs.push({ bk: true, id: 'r874_xingque', uid: 'r874hs_' + p.inst, n: '星阙旗', img: 'r874_xq0', x, y, w, h, sy: p.sy, ax: x + w / 2, ay: p.sy, flip: p.flip, r874: p });
    }
    const paint2 = drawBaked;
    drawBaked = function (o) {
      if (o && o.r874) {
        if (!on()) return; xqLoad(); if (!xqIm) return;
        const [sx, sy] = R874.cell(o.r874.phase, performance.now() / 1000);
        ctx.save(); ctx.imageSmoothingQuality = 'high';
        if (o.r874.flip) { ctx.translate(o.x + o.w / 2, 0); ctx.scale(-1, 1); ctx.translate(-(o.x + o.w / 2), 0); }
        ctx.drawImage(xqIm, sx, sy, R874.A.fw, R874.A.fh, o.x, o.y, o.w, o.h);
        ctx.restore(); return;
      }
      return paint2.apply(this, arguments);
    };
    const ground2 = drawGroundVis;
    drawGroundVis = function (g) {
      const R = window.R768HS;
      if (!on() || !R || !R.im || g !== R.im) return ground2.apply(this, arguments);
      xqLoad();
      if (!XQ.some(p => pat[p.inst])) return ground2.apply(this, arguments);
      const prev = ctx.drawImage, own = Object.hasOwn(ctx, 'drawImage'); let done = false;
      ctx.drawImage = function (im, ...q) {
        const r = prev.call(this, im, ...q);
        if (!done && im === g && q.length === 4) {
          done = true;
          const kx = q[2] / g.naturalWidth, ky = q[3] / g.naturalHeight;
          for (const p of XQ) { const pt = pat[p.inst]; if (!pt) continue; const [x, y, w, h] = p.erase.rect; prev.call(this, pt, q[0] + x * kx, q[1] + y * ky, w * kx, h * ky); }
        }
        return r;
      };
      try { return ground2.apply(this, arguments); }
      finally { if (own) ctx.drawImage = prev; else delete ctx.drawImage; }
    };
  }
  window.HS1218 = { crane, sheet, DIS, LINES, CHAT, VO, chat };
})();
