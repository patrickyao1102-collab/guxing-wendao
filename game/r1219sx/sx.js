// ================= R905 · 老松魈：松风林道歇脚那棵老松醒了（作者 12-19）=================
// 作者：「古松放在云霆跟叶孤星聊天的那个剧情，放在那一块不就行了？」
//   · 松风林道歇脚的那棵老松（原 sf143_晴岚迎客松 物件，r777_tj_xiashan_0）换成 Codex R905 的「沉睡古松」，一直在图上。
//   · 云霆和叶孤星树下聊完（r159 pineRest 最后一句之后）：老松苏醒 108 帧 · 24fps · 4.5 秒，停在最后一帧 → 直接开打「盘根 · 老松魈」（R370_FIGHT('songxiao')）。
//   · 打赢：它缩回树干里接着睡（画回沉睡那一帧，照样挡路），以后不再重播。打输：树停在醒着的样子，走回树根前的路上再问一次打不打。
//   · 原来 R399 在石阶下岔口 (2292,812) 冒出来的那只老松魈，在松风林道上不再出现（cond 在本图返回 false）；悬赏榜照旧用原 cond 判断能不能接，寻路点改到这棵树前。
//   · 帧图只在本图、而且还没打赢时才载：进图先载第 1 帧（沉睡）；剧情快到了先把 108 帧的字节拉进缓存，开播前解好前 30 帧，播的时候往前备 30 帧、播过的放掉（手机内存）。
(function () {
  if (typeof TMAPS === 'undefined' || !TMAPS.tj_xiashan || typeof tileSetMap !== 'function') return;
  const F = () => (S.flags = S.flags || {});
  const MAP = 'tj_xiashan', UID = 'r777_tj_xiashan_0', DIR = 'r1219sx/', VER = '?v=1';
  // Codex 原帧 1472×1152 左上角放在 (32,1032)；这里的帧已裁掉四周透明边：原帧内 (16,118)–(1380,1092)
  const N = 108, FPS = 24, X = 32 + 16, Y = 1032 + 118, W0 = 1364, H0 = 974, ROAR = 91;
  const FRONT = [930, 1985];                    // 树根前的路上（歇脚处）：悬赏寻路点 / 打输后回来再问
  const TRUNK = [572, 1922, 205, 58];           // 树干和盘根挡路：椭圆 [cx, cy, rx, ry]（只占树下草地，不压路）
  const url = i => DIR + String(i).padStart(3, '0') + '.webp' + VER;
  const IM = {};
  const ok = im => !!(im && im.complete && im.naturalWidth);
  function pic(i) { let im = IM[i]; if (!im) { im = IM[i] = new Image(); im.decoding = 'async'; im.src = url(i); try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (e) {} } return im; }
  const gone = () => !!F().yw_songxiao;
  const awake = () => !!F().sx_awake;
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  let P = null, last = null;
  function frameNow() {
    if (P) {
      const now = performance.now() / 1000, tgt = Math.min(N, 1 + Math.floor((now - P.t0) * FPS));
      while (P.k < tgt && ok(IM[P.k + 1])) P.k++;
      if (P.k < tgt) P.t0 = now - (P.k - 1) / FPS;          // 下一帧还没解好：停在这一帧等，不跳帧
      for (let j = P.k + 1; j <= Math.min(N, P.k + 30); j++) pic(j);
      for (const j in IM) if (+j > 1 && +j < P.k - 1 && +j !== N) delete IM[j];   // 播过的放掉
      return P.k;
    }
    return awake() && !gone() ? N : 1;
  }
  // 字节先进缓存（不解码），开播前解好前 30 帧
  let warmP = null;
  function warm() {
    if (warmP) return warmP;
    let i = 0; const one = async () => { while (i < N) { const k = ++i; try { await fetch(url(k)); } catch (e) {} } };
    return (warmP = Promise.all([one(), one(), one(), one()]));
  }
  async function prep() {
    await Promise.race([warm(), sleep(15000)]);
    await Promise.all(Array.from({ length: 30 }, (_, j) => { const im = pic(j + 1); return (im.decode ? im.decode() : Promise.resolve()).catch(() => {}); }));
  }
  // ---------- 画：替换原来那棵晴岚迎客松（排序沿用 sy 1872，人和干粮照旧画在树前）----------
  const RM = window.R779Maps;
  if (RM && typeof RM.paint === 'function') {
    const p0 = RM.paint;
    RM.paint = function (c, o, x, y, w, h) {
      if (!o || o.uid !== UID) return p0.apply(this, arguments);
      if (!o._sx1219) { o._sx1219 = 1; o.x = X; o.y = Y; o.w = W0; o.h = H0; }   // 画面范围跟新树走（视野裁切用）
      if (x == null) { x = o.x; y = o.y; w = o.w; h = o.h; }
      const k = frameNow(); let im = IM[k] || pic(k);
      if (ok(im)) last = im; else im = last;
      if (!im) { pic(1); return; }
      try { c.drawImage(im, x, y, w, h); } catch (e) {}
    };
  }
  // ---------- 挡路：树干和盘根（打赢后放开）----------
  let BASE = null;
  function setBlock() {
    try {
      if (world.mapName !== MAP || !world.map || !world.map.T || !world.map.T.block) return;
      const T = world.map.T, cs = T.cs || 8, [cx, cy, rx, ry] = TRUNK, on = true;
      if (!BASE || BASE.T !== T) BASE = { T, v: {} };
      for (let r = Math.floor((cy - ry) / cs); r <= Math.ceil((cy + ry) / cs); r++) for (let c = Math.floor((cx - rx) / cs); c <= Math.ceil((cx + rx) / cs); c++) {
        const row = T.block[r]; if (!row || c < 0 || c >= row.length) continue;
        const dx = ((c + .5) * cs - cx) / rx, dy = ((r + .5) * cs - cy) / ry; if (dx * dx + dy * dy > 1) continue;
        const key = r * 100000 + c; if (!(key in BASE.v)) BASE.v[key] = row[c];
        row[c] = on ? 1 : BASE.v[key];
      }
    } catch (e) {}
  }
  // ---------- 苏醒 ----------
  async function wake(story) {
    if (gone() || P || awake()) return;
    const f = F(), p = world.player; world.locked = true; if (p) p.moving = false; world.path = null;
    if (story) { try { playSnd('sfx_wind', .5); } catch (e) {} await say('？？？', '嘿嘿嘿……小娃娃，树根底下坐得可还舒坦？'); }   // 还没现身，不露名字和脸
    const cf = world.camFocus, FOC = [760, 1690]; world.camFocus = FOC;
    // 歇脚那段 S.hud 关着、镜头不走 updateMap：这里自己把镜头推到树上并按住
    const camAt = () => { const z = (typeof VZ === 'function' ? VZ() : 1) || 1, T = world.map && world.map.T; if (!T) return null; const vw = W / z, vh = H / z;
      return [Math.max(T.x0 || 0, Math.min(T.mw - vw, FOC[0] - vw / 2)), Math.max(0, Math.min(T.mh - vh, FOC[1] - vh / 2))]; };
    const hold = (u = 1) => { const c = camAt(); if (!c || !world.cam) return; world.cam.x += (c[0] - world.cam.x) * u; world.cam.y += (c[1] - world.cam.y) * u; };
    try {
      const pr = prep(); for (let i = 0; i < 24; i++) { hold(.16); await sleep(30); } hold(1);
      await pr; hold(1);
      await sleep(story ? 300 : 500);
      P = { t0: performance.now() / 1000, k: 1 }; let shook = false;
      while (P.k < N) {
        await sleep(30); frameNow(); hold(1);
        if (!shook && P.k >= ROAR) { shook = true; S.shake = 16; try { playSnd('sfx_boom', .45); } catch (e) {} }
      }
      f.sx_awake = 1;
    } finally { P = null; for (const j in IM) if (+j !== 1 && +j !== N) delete IM[j]; }
    await sleep(450);
    // 作者 12-23 06:02：老树妖要先开口（阴笑、叫小娃娃），来回呛几句再打 → 台词 Gemini 12-23 定稿；第一声笑在 wake 开头，人还坐在树下时先听见
    if (story) {
      await narrate('树皮裂开，一张挂着松脂的枯瘦老脸钻了出来。');
      await say('叶孤星·惊', '哎哟！老松树成精了，还偷听人唠嗑？');
      await say('老松魈', '睡了几百年，硬被你这吵嘴的小娃娃震醒了。');
      await say('云霆', '既然醒了，就把路让开。');
      await say('老松魈', '让路？这么鲜嫩的修士灵气，老夫哪舍得放！');
      await say('星旋', '小子，这老松魈五百年道行，留神地底的树根！');
      await say('叶孤星·坏笑', '刚睡醒就想啃人，也不怕崩了你这口老牙？');
      await say('老松魈', '牙口好着呢！最爱嚼天剑宗脆生生的小娃娃！');
      await say('云霆', '聒噪。拆了它当柴烧。');
      await say('老松魈', '好狂的小娃娃！看老夫把你们捆进树洞吸干！');
      S.shake = 10; try { playSnd('sfx_boom', .4); } catch (e) {}
      await narrate('无数粗黑松根破土窜出，带起腥风直扑脚踝！');
      await say('叶孤星', '云霆，砍了这老家伙，今晚正好烤干粮！');
    }
    f.r399_seen_songxiao = 1;
    if (!story) try { const jin = !window.WX5 || WX5.heroWx() === 'jin'; await say('星旋', '几百年的老松成了精，叫松魈。木头最怕金铁，' + (jin ? '你手里那把剑正合适。' : '把星纹拨回金纹再砍。')); } catch (e) {}
    else if (window.WX5 && WX5.heroWx() !== 'jin') toast('木头最怕金铁：把星纹拨回金纹再砍', 2600);
    world.camFocus = cf || null;
    if (!story) world.locked = false;
  }
  async function fight() {
    if (gone() || typeof window.R370_FIGHT !== 'function') return false;
    let win = false, taunt = 0;
    // 12-23：主线必打，输了当场能再来，不丢东西——吃掉的药和丹药次数还回来；「再战」回满，「准备」退开几步、走近再打
    for (;;) {
      const h = S.hero, p = world.player, at = p && [p.x, p.y], al = F().al957, had = { p: h.potions, bag: { ...(h.bag || {}) }, buf: al && al.buf ? { ...al.buf } : null };
      try { win = await R370_FIGHT('songxiao'); } catch (e) { console.warn('SX1219 fight', e); world.locked = false; break; }
      if (win) break;
      h.potions = Math.max(h.potions || 0, had.p || 0); h.bag = h.bag || {}; for (const k in had.bag) if ((h.bag[k] || 0) < had.bag[k]) h.bag[k] = had.bag[k]; if (had.buf && F().al957) F().al957.buf = had.buf;
      partyRest(); for (const k of S.party || []) try { allyState(k).rage = 0; } catch (e) {}
      world.locked = true; try { S.toast = null; } catch (e) {}
      try { await sleep(300); if (!taunt) await say('老松魈', '嘿嘿嘿，天剑宗的小娃娃，怎么比松子还脆呀？'); else if (taunt === 1) await say('老松魈', '别急着晕，老夫先吸干灵气，再埋土里当花肥！'); taunt++; } catch (e) {}
      const c = await choose('没能打过', ['再战一次', '先去准备准备']);
      if (c !== 0) { world.locked = false; break; }
      if (at && world.player) { world.player.x = at[0]; world.player.y = at[1]; }
    }
    setBlock();
    if (win) {
      if (!F().sx_after) { F().sx_after = 1; world.locked = true; const duo = (S.party || []).includes('yunting');
        try { await sleep(300);
          await narrate('剑气斩断满地黑根，老松魈惨嚎着缩回焦黑树干里。');
          await say('老松魈', '哎哟……如今的小娃娃，怎么都这么硬邦邦的……');
          await say('叶孤星·坏笑', '都说崩牙了吧？老实睡你的觉，别再出来吓人。');
          if (duo) await say('云霆', '干粮落灰了。走吧。');
          await say('星旋', '急什么！它根里掉的那几块木精别落下，够去剑炉开一炉。');
        } catch (e) { console.warn('SX after', e); } finally { world.locked = false; } }
      S.quest = '松风林道：往东继续下山（山外树林）'; toast('往东走，继续下山', 2200); }
    return win;
  }
  // 对话立绘：用战斗定稿「杖倚千峰」那张半身图
  try { let o = null; Object.defineProperty(IMG, 'sx_songxiao', { configurable: true, enumerable: true, get() { if (!o) { o = new Image(); o.src = 'r1225ls/songxiao_pic.webp?v=1'; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(o); } catch (e) {} } return o.complete && o.naturalWidth ? o : undefined; } });
    if (typeof SPEAKERS === 'object') SPEAKERS['老松魈'] = { p: 'sx_songxiao', color: '#a9d79a' }; } catch (e) {}
  window.SX1219 = { wake, fight, pending: () => awake() && !gone(), frameNow, prep, N };
  // ---------- R399 原来的老松魈：本图不再冒出来；悬赏寻路点改到这棵树前 ----------
  try { const y = window.R399 && R399.BY && R399.BY.songxiao;
    if (y) { const c0 = y.cond; y.cond = () => { try { return world.mapName === MAP ? false : (!c0 || !!c0()); } catch (e) { return false; } };
      y._cond0 = c0; y.pos = FRONT.slice(); y.where = '天剑山下 · 松风林道 · 歇脚的那棵老松'; } } catch (e) {}
  // ---------- 进图：载沉睡帧 / 挡路 / 剧情快到了先拉字节 ----------
  tileSetMap = (orig => function (name) { const r = orig.apply(this, arguments);
    try { if (name === MAP) { pic(1); if (awake() && !gone()) pic(N); setTimeout(setBlock, 0); if (gone()) return r; const f = F(); if (!awake() && (f.ch2_depart || f.sf_pine)) setTimeout(warm, 1500); } } catch (e) {}
    return r; })(tileSetMap);
  // 地图图块是异步换上的（R779），换完再补一次挡路
  setInterval(() => { try { if (world.mapName === MAP && world.map && world.map.T && (!BASE || BASE.T !== world.map.T)) setBlock(); } catch (e) {} }, 500);
  // ---------- 打输后 / 旧存档：走到树根前再问 ----------
  const calm = () => { try { return S.scene === drawMap && S.hud && !world.locked && !dialog && !choice && !battle && !(typeof sysPanel !== 'undefined' && sysPanel); } catch (e) { return false; } };
  let armed = true, busy = false;
  setInterval(() => { try {
    if (world.mapName !== MAP || gone() || busy || !world.player) return;
    const p = world.player, d = Math.hypot(p.x - FRONT[0], p.y - FRONT[1]);
    if (d > 260) armed = true;
    if (!armed || d > 130 || !calm()) return;
    const f = F(), y = window.R399 && R399.BY && R399.BY.songxiao;
    if (!awake() && !(f.sf_pine && y && (!y._cond0 || y._cond0()))) return;
    armed = false; busy = true; world.locked = true; p.moving = false; world.path = null;
    (async () => { try {
      if (!awake()) await wake(false);
      world.locked = true;
      const L = (y && y.lv) || 10, lv = S.hero.lv, hint = lv + 2 < L ? '（它比你高 ' + (L - lv) + ' 级，很险）' : '';
      const c = await choose('头目 · 盘根 老松魈　Lv' + L + hint, ['打', '先不打']);
      if (c === 0) await fight();
    } finally { world.locked = false; busy = false; } })();
  } catch (e) {} }, 250);
})();
