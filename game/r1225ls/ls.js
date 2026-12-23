// ================= R1225 · 老松魈「杖倚千峰」战斗全套（Codex R931，作者 12-20 否决 R907 后重做）=================
// 老者与古松合一的树妖：待机 / 受击 / 倒下 / 叩地惊根（普攻）/ 盘根缚（定身）/ 松针暴雨（三人轮着挨），全是 Codex 手绘帧 + 手绘特效。
//   · 不画代码光圈 / 发光 / 线条，不合成声音：音效只用游戏里已有的 sfx。
//   · 体型照 R931 战斗实拼，整体缩到 0.8（约叶孤星两倍高），脚点 (280,662)：不出画、不压头顶名牌、不挡右边我方和中间菜单。
//   · 地面 / 半空特效（_fx）是按实拼阵型画的：靠老松魈那头跟着本体缩放，靠我方那头对准真实目标脚下，中间平滑过渡（竖条分段画，不变形人物）。
//   · 伤害按动作表命中帧结算：叩地惊根 011；盘根缚 018（未防住 → 定身一回合，缠根停在 021，轮到他时松开播 022–032）；松针暴雨 018 前排 / 021 右上 / 024 右下。
//   · 轮转：叩地惊根 → 松针暴雨 → 叩地惊根 → 盘根缚。没有半血锁血、二阶段和回血。
//   · 12-23 调强（作者 06:02「老树妖也太好打了」）：盘根缚、松针暴雨加重；松针暴雨放之前屏幕下方先亮招式名（和别的首领同一条提示），
//     等我方每人都动过一手再落，来得及防御。只改这一只，血和攻在 r399_minis.js。
// 不改原文件：外挂 R370_AI.songxiao / drawUnit / applyDamage / endBattle / startBattle。帧图用到才解码，招式演完放掉（手机内存）。
(function () {
  const M = window.R931_META;
  if (!M || window.R1225LS || !window.R399 || !R399.BY || !R399.BY.songxiao || !window.R370_AI || !window.R370_H || typeof drawUnit !== 'function') return;
  const y = R399.BY.songxiao, H = R370_H;
  const DIR = 'r1225ls/', VER = '?v=1', FPS = 24;
  const S0 = .8, FOOT = [280, 662], O = [332, 665];           // 本体缩放 / 战场脚点 / R931 原脚点
  const SLOT = [[930, 615], [1090, 470], [1180, 650]];          // R931 实拼阵型：前排 / 右上 / 右下
  const X1 = 520, X2 = 860;                                     // _fx 从「跟本体」过渡到「对准目标」的区间（R931 坐标）
  const STAT = Object.assign({ atk: 1.0, bind: 1.5, rain: 5.6 }, window.R1225LS_TUNE || {});
  // 老树动得慢、打得重：出手约是我方平均每人的七成半（别的首领是 1.6 倍），每一下就不用被提速补偿（r684）压得太轻
  try { if (window.R684) { const C = R684.CFG; (C.DMGK_MIN = C.DMGK_MIN || {}).songxiao = [STAT.dk || .55]; (C.RATIO_BY = C.RATIO_BY || {}).songxiao = [STAT.ratio || .75]; } } catch (e) {}
  Object.assign(y, { vh: 480, bpos: FOOT.slice() });
  y.tip = '它杖头往地上一顿，就是要打人了。「盘根缚」会从脚下钻出鳞根把人缠住、歇一手——提前防御能挣开。「松针暴雨」一个接一个落到每人头上，血薄的先防御。';
  try { const q = typeof SQ_DEFS !== 'undefined' && SQ_DEFS.find(q => q.id === 'xs_songxiao'); if (q && /打法：/.test(q.desc)) q.desc = q.desc.replace(/打法：[\s\S]*$/, '打法：' + y.tip); } catch (e) {}

  // ---------- 帧图 ----------
  const url = (s, i) => DIR + s + '/' + String(i).padStart(3, '0') + '.webp' + VER;
  const now = () => performance.now() / 1000;
  const IM = {};
  const ok = im => !!(im && im.complete && im.naturalWidth);
  function img(s, i) { const k = s + i; let im = IM[k]; if (!im) { im = IM[k] = new Image(); im.decoding = 'async'; im.src = url(s, i); try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (e) {} } return im; }
  const empty = (s, i) => M[s].f[i - 1][2] <= 4;                // 透明占位帧：不用载
  function want(s) { for (let i = 1; i <= M[s].n; i++) if (!empty(s, i)) img(s, i); }
  function drop(s) { for (let i = 1; i <= M[s].n; i++) delete IM[s + i]; }
  const layers = k => [k, k + '_fx', k + '_target'].filter(s => M[s]);
  // 出招前把这一招所有图层解好（最多等 1.2 秒，慢机器也不卡住出招；没解好的帧先用前一张顶）
  function prep(k, ms = 1200) { const ps = []; for (const s of layers(k)) { want(s); for (let i = 1; i <= M[s].n; i++) if (!empty(s, i)) { const im = img(s, i); ps.push(im.decode ? im.decode().catch(() => {}) : Promise.resolve()); } }
    return Promise.race([Promise.all(ps), sleep(ms)]); }
  const warmed = {};
  function warm(list) { const q = []; for (const k of list) for (const s of layers(k)) if (!warmed[s]) { warmed[s] = 1; for (let i = 1; i <= M[s].n; i++) if (!empty(s, i)) q.push(url(s, i)); }
    const one = async () => { while (q.length) { const u = q.shift(); try { await fetch(u); } catch (e) {} } }; return Promise.all([one(), one(), one(), one()]); }
  function pick(s, i) { const m = M[s]; i = Math.max(1, Math.min(m.n, i)); if (empty(s, i)) return null; let im = IM[s + i];
    if (!ok(im)) { img(s, i); im = null; for (let j = i - 1; j >= 1; j--) { if (empty(s, j)) break; if (ok(IM[s + j])) { im = IM[s + j]; i = j; break; } } }
    return im ? [im, m.f[i - 1]] : null; }
  // 本体 / 贴本体的特效：锚点对齐脚点，整体缩 S0
  function putBody(s, i, fx, fy, sc = S0, a = 1) { const r = pick(s, i); if (!r) return; const [im, f] = r, A = M[s].anchor;
    if (a !== 1) { ctx.save(); ctx.globalAlpha *= a; }
    ctx.drawImage(im, fx + (f[0] - A[0]) * sc, fy + (f[1] - A[1]) * sc, f[2] * sc, f[3] * sc);
    if (a !== 1) ctx.restore(); }
  // 战场层 _fx：x < X1 跟本体（缩 S0 对齐脚点），x > X2 平移对准目标（原大），中间平滑过渡；按 16 像素竖条分段画
  const sm = v => { v = Math.max(0, Math.min(1, v)); return v * v * (3 - 2 * v); };
  function putWorld(s, i, off) { const r = pick(s, i); if (!r) return; const [im, f] = r;
    const tx = x => sm((x - X1) / (X2 - X1));
    const MX = x => { const t = tx(x); return (FOOT[0] + (x - O[0]) * S0) * (1 - t) + (x + off[0]) * t; };
    const x0 = f[0], x1 = f[0] + f[2], sw = 16;
    for (let xa = x0; xa < x1; xa += sw) { const xb = Math.min(x1, xa + sw), t = tx((xa + xb) / 2), sy = S0 * (1 - t) + t, oy = (FOOT[1] - O[1] * S0) * (1 - t) + off[1] * t;
      const da = MX(xa), db = MX(xb);
      ctx.drawImage(im, xa - x0, 0, xb - xa, f[3], da, f[1] * sy + oy, db - da + .6, f[3] * sy); } }
  // 目标层 _target：锚点对准目标脚下，按目标身高微调
  function putTarget(s, i, P, a = 1) { const r = pick(s, i); if (!r) return; const [im, f] = r, A = M[s].anchor, sc = Math.max(.85, Math.min(1.2, (P.h || 240) / 240));
    if (a !== 1) { ctx.save(); ctx.globalAlpha *= a; }
    ctx.drawImage(im, P.x + (f[0] - A[0]) * sc, P.y + (f[1] - A[1]) * sc, f[2] * sc, f[3] * sc);
    if (a !== 1) ctx.restore(); }

  // ---------- 本体动作（按经过时间算当前帧）----------
  const footOf = u => { const cl = v => Math.max(-20, Math.min(20, v || 0)); return [FOOT[0] + cl(u.ox), FOOT[1] + cl(u.oy)]; };   // 根扎在地里：被拉近 / 击退只留一点震动
  function frameOf(u) {
    const t = now();
    if (!u.alive) { if (u._lsDie == null) return null; const i = 1 + Math.floor((t - u._lsDie) * FPS); return i > M.die.n ? null : ['die', i]; }
    const A = u._lsA; if (A) { const i = 1 + Math.floor((t - A.t0) * FPS); if (i <= M[A.k].n) return [A.k, i]; u._lsA = null; }
    return ['idle', 1 + Math.floor((t - (u._lsI0 || 0)) * FPS) % M.idle.n];
  }
  drawUnit = (o => function (u) {
    if (!u || !u._ls1225) return o.apply(this, arguments);
    const r = frameOf(u); if (!r) return;
    const [fx, fy] = footOf(u);
    try { putBody(r[0], r[1], fx, fy); } catch (e) {}
    try { const s = r[0] + '_fx'; if (M[s] && (r[0] === 'idle' || r[0] === 'hit' || r[0] === 'die')) putBody(s, r[1], fx, fy); } catch (e) {}   // 待机落叶 / 受击木屑 / 倒下枯叶：贴着本体（R931 坐标 → 战场）
  })(drawUnit);
  // 贴本体的战场层（idle_fx / hit_fx / die_fx 的锚点是 (0,0) 的整张战场）：换成以 R931 脚点为锚
  for (const s of ['idle_fx', 'hit_fx', 'die_fx']) if (M[s]) M[s] = Object.assign({}, M[s], { anchor: O.slice() });

  // 播一段招式：本体 + _fx + _target 同时从 001 起播；ev[帧号] 在「上一帧 < 帧号 <= 当前帧」时只结算一次
  function play(e, k, o = {}) {
    return new Promise(res => {
      const n = M[k].n, t0 = now(); let last = 0; e._lsA = { k, t0 };
      addFx({ life: 60, layer: 1, draw(f) {
        const i = 1 + Math.floor((now() - t0) * FPS);
        for (let j = last + 1; j <= Math.min(i, n); j++) if (o.ev && o.ev[j]) { try { o.ev[j](); } catch (er) { console.warn('R1225 ev', er); } }
        last = Math.max(last, Math.min(i, n));
        if (i > n || !battle) { f.life = 0; res(); return; }
        try { if (M[k + '_fx']) putWorld(k + '_fx', i, o.off ? o.off() : [0, 0]); } catch (er) {}
        try { if (o.tgt && M[k + '_target'] && !o.tgtSelf) putTarget(k + '_target', i, o.tgt); } catch (er) {}
      }, onEnd() { res(); } });
    });
  }
  const offTo = (P, si = 0) => [P.x - SLOT[si][0], P.y - SLOT[si][1]];

  // ---------- 招式 ----------
  const heroes = b => (b.heroes || [b.P]).filter(u => u && u.alive);
  const front = b => heroes(b).slice().sort((p, q) => p.x - q.x)[0];   // 前排 = 离老松魈最近的那个（b.P 是当前出手的人，不一定站前排）
  const snd = (n, v = 1) => { try { playSnd(n, v); } catch (e) {} };
  // 提速补偿（r684）按我方身法变：身法慢的队伍（没穿鞋）挨的是全额，快的打折 → 换算成固定 KEEP 折，穿什么都公平
  const even = e => { try { const k = window.R684 && !R684.OFF && e._r684 && e._r684.k; return k ? (STAT.keep || .7) / Math.max(STAT.dk || .55, Math.min(1, R684.CFG.DPS / k)) : 1; } catch (er) { return 1; } };
  function hitOne(e, P, mult, cr = .05) { if (!P || !P.alive) return false; let { d, crit } = dmgCalc(e, P, mult, cr); const g = H.guard(P); d = Math.max(1, Math.round(d * g * even(e))); applyDamage(P, d, crit); return g < 1; }
  async function atk(e, b) {   // 叩地惊根：006–007 举杖，009 落杖，011 命中
    const P = front(b); if (!P) return false; await prep('atk'); try { if (window.R1235) R1235.say('sx_atk', e); } catch (er) {}   // 这一手不亮招名，喊话在这里起（别的招 R1235 跟着招名走）
    await play(e, 'atk', { tgt: P, off: () => offTo(P), ev: {
      9: () => { snd('sfx_rock', .7); S.shake = 6; },
      11: () => { snd('sfx_hit_heavy'); hitOne(e, P, STAT.atk); S.shake = 12; } } });
    drop('atk_fx'); drop('atk_target'); return true;
  }
  async function bind(e, b) {   // 盘根缚：009 破土，018 命中并定身，021 缠住，022 起松开
    const hs = heroes(b); if (!hs.length) return false;
    const P = hs.length > 1 && Math.random() < .5 ? (hs.find(u => u !== b.P) || hs[0]) : front(b);
    await prep('bind'); H.big('盘根缚', '#a8f0a0', 64);
    let bound = false, tHold = null;
    // 缠根（目标层）单独一条：未防住就停在 021，轮到他（气条回正）或倒下时从 022 播完
    const tl = { t0: now(), hold: 0 };
    addFx({ life: 600, layer: 1, draw(f) {
      if (!battle) { f.life = 0; return; }
      let i = 1 + Math.floor((now() - tl.t0) * FPS);
      if (bound && i >= 21 && P._lsBind && P.alive && e.alive) {   /* 老松魈倒下了，根也松开 */ i = 21; tl.t0 = now() - 20 / FPS; }
      if (i > M.bind_target.n) { f.life = 0; return; }
      try { putTarget('bind_target', i, P); } catch (er) {} } });
    await play(e, 'bind', { tgt: P, tgtSelf: 1, off: () => offTo(P), ev: {
      9: () => { snd('sfx_vine', .9); S.shake = 6; },
      18: () => { snd('sfx_hit_heavy', .8); const guarded = hitOne(e, P, STAT.bind); S.shake = 10;
        if (P.alive && !guarded) { P._lsBind = 1; P.gauge = Math.min(P.gauge, -100); bound = true; floatText(P.x, P.y - P.h - 50, '盘根缚 · 定身', '#b8f0a0', 36, 1.4); }
        else if (P.alive) floatText(P.x, P.y - P.h - 50, '挣开了', '#d8f0c8', 32); } } });
    drop('bind_fx'); return true;
  }
  async function rain(e, b) {   // 松针暴雨：013 挥指，018 前排 / 021 右上 / 024 右下，每人一次
    const hs = heroes(b); if (!hs.length) return false; await prep('rain'); H.big('松针暴雨', '#c8f08a', 64);
    // 我方按站位对上实拼的三个落点：叶孤星（或站最前的）→ 前排；其余按高低 → 右上 / 右下
    const f0 = front(b), rest = hs.filter(u => u !== f0).sort((a, c) => a.y - c.y), slot = [f0, rest[0] || null, rest[1] || null];
    if (rest.length === 1 && rest[0].y > f0.y + 10) { slot[1] = null; slot[2] = rest[0]; }
    const used = slot.map((u, si) => u ? offTo(u, si) : null).filter(Boolean), off = used.reduce((a, v) => [a[0] + v[0] / used.length, a[1] + v[1] / used.length], [0, 0]);
    const strike = si => { const P = slot[si]; if (!P || !P.alive) return; b._aoe = 1; try { hitOne(e, P, STAT.rain, 0); } finally { b._aoe = 0; } snd('sfx_hit_heavy', .7); S.shake = 9; };
    await play(e, 'rain', { off: () => off, ev: { 13: () => snd('sfx_wind', .9), 18: () => strike(0), 21: () => strike(1), 24: () => strike(2) } });
    drop('rain'); drop('rain_fx'); return true;
  }
  const ROT = [atk, rain, atk, bind];   // 12-23：暴雨提到第二手——原来放最后，手快的不等它下来就打完了
  R370_AI.songxiao = async (e, b) => {
    if (!e._ls1225) return false;
    const n = e._lsN = (e._lsN || 0) + 1;
    if (e.hp < e.maxhp * .35) warm(['die']);
    if (e._break > 0) { e._break--; if (e._break > 0) { e._lsN--; await sleep(700); return true; } }   // 被法宝打断：缓一手（原来的公共写法，这只自己管出手，补上）
    let act = ROT[(n - 1) % ROT.length];
    if (e._lsTell && !e._charge) act = atk;   // 亮了招式名又被打断：这一手只剩普通叩击
    e._lsTell = 0; e._charge = null;
    try { return await act(e, b); } catch (er) { console.warn('R1225 ai', er); e._lsA = null; return true; }
    finally { try { if (battle === b && e.alive) tell(e, ROT[n % ROT.length]); } catch (er) {} }
  };
  // 下一手是松针暴雨（最重、打全队）：先把招式名亮在屏幕下方（走首领公共的 _charge 提示），等我方每人都动过一手再落。
  // 盘根缚不亮名：一轮里两招都要防，出手被防御占掉一半，对打测下来会防御的反而更容易输
  function tell(e, nx) {
    if (nx !== rain) return;
    e._lsTell = 1; e._charge = '「松针暴雨」，防御！';
    // 按每个人还差多少行动条算（刚被缠住的也算上），最慢的那个动得到就落，不多等
    const T = Math.max(...heroes(battle).map(u => (100 - Math.min(100, u.gauge || 0)) / Math.max(1, u.spd || 1))) * 1.12, R = e._r684;
    e.gauge = Math.min(e.gauge || 0, 100 - T * (e.spd || 9)); if (R) R.xg = Math.min(R.xg || 0, 99 - T * (e.spd || 9) * Math.max(0, (R.k || 1) - 1));
  }

  // ---------- 受击 / 倒下 ----------
  applyDamage = (orig => function (t, d, crit, opts) {
    const me = t && t._ls1225 && t.alive;
    const r = orig.apply(this, arguments);
    try { if (me) { if (!t.alive) { t._lsDie = now(); t._lsA = null; if (battle) battle._lsDie = t._lsDie; want('die'); want('die_fx'); snd('sfx_hurt', .8);
          setTimeout(() => { try { if (battle) { snd('sfx_boom', .45); S.shake = 10; } } catch (e) {} }, 20 / FPS * 1000); }
        else if (d > 0 && (!t._lsA || t._lsA.k === 'hit')) t._lsA = { k: 'hit', t0: now() }; } } catch (e) {}
    return r; })(applyDamage);
  endBattle = (orig => async function (win) {
    try { const b = battle; if (b && b._lsDie) { const left = M.die.n / FPS + .2 - (now() - b._lsDie); if (left > 0) await sleep(left * 1000); } } catch (e) {}
    return orig.apply(this, arguments); })(endBattle);
  // 被缠住的人：轮到他（气条回到 0 以上）或倒下就松开
  setInterval(() => { try { const b = battle; if (!b) return; for (const u of b.heroes || []) if (u._lsBind && (u.gauge >= 0 || !u.alive)) u._lsBind = 0; } catch (e) {} }, 100);

  // 行动条头像：行动条按「宽一半、顶上 2%」从战斗图里裁圆头像 → 做一张把 R932 头像正好放进那块的小图
  function icon() { if (IMG.ls1225_icon) return; const im = new Image(); im.onload = () => { try { const S = 160, c = document.createElement('canvas'); c.width = 2 * S; c.height = Math.ceil(S * 1.03);
      c.getContext('2d').drawImage(im, S / 2, c.height * .02, S, S); IMG.ls1225_icon = c; } catch (e) {} }; im.src = 'r1223av/av_laosongxiao.webp?v=1'; }
  // ---------- 开打：认出老松魈，待机 / 受击常驻，其余字节先进缓存 ----------
  startBattle = (o => function (cfg) { const r = o.apply(this, arguments);
    try { if (cfg && cfg.yw === 'songxiao' && battle) for (const u of battle.enemies) if (u._yw === y) {
      u._ls1225 = 1; u.h = 480; u._noBar = 1; u._lsI0 = now(); u._lsN = 0;
      // R684 首领提速的「副轨自由出手」会临时换掉 e.ai 去打通用「重击 / 连击」（代码爪痕特效）：老松魈的每一手都只走这套手绘招式
      const mine = async (en, bb) => { en.turn = (en.turn || 0) + 1; return R370_AI.songxiao(en, bb); };
      try { Object.defineProperty(u, 'ai', { configurable: true, get: () => mine, set: () => {} }); } catch (er) { u.ai = mine; }
      u.key = 'ls1225_icon'; icon();   // 底部行动条上的小圆头像：换成 R932 的老松魈头像（原来是 R399 那棵小松）
      want('idle'); want('idle_fx'); want('hit'); want('hit_fx'); warm(['atk', 'bind', 'rain']); } } catch (e) {} return r; })(startBattle);
  try { R846Memory.onBattleEnd(() => { for (const s in M) drop(s); }); } catch (e) {}
  window.R1225LS = { STAT, M, prep, warm, play, putWorld, FOOT, S0 };
})();
