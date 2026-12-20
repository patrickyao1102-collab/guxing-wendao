// ================= R890 · 黑风寨「神秘高手（魔族）」加强 + 半血二阶段（作者 12-19：太弱、一下就死；技能不够炫；50% 血进二阶段）=================
// 不改原文件：外挂包装 mozuBoss()（index.html）、applyDamage、dmgCalc。原来的半血突破 → 魔渊护体 → 撕斗篷变身 → 一爪重伤云霆 → 双曜暴怒，剧情一字不动。
// 1) 数值：血 2600→3400、攻 56→88、防 20→30；变身后攻 100、速 22（原脚本 ×1.7 会到 150，叶孤星那时只剩一人，压到 100；速度跟叶孤星差不多，新招放得出来）。按「凝丹三重（13 级）、两人、绿 / 蓝装」跑测 6–10 回合。
// 2) 半血卡线：一下打穿 50% 时卡在 50%，马上轮到他出手 → 先演转阶段，不会再「一下就死」；变身后、重伤云霆那一手之前也打不死（剧情要演完）。
// 3) 转阶段：台词「……有意思。」+ 魔渊开眼（R908 手绘，首领身后 1.5 秒）+ 震屏；之后身后魔焰（R908）一直烧。
// 4) 二阶段新招（变身、重伤云霆之后轮换）：锁魂魔链（R908 正式版：阵中出链 → 缠上 → 前后两层循环 → 崩散；伤害并「魔链锁魂」：攻击 -25%，两手）
//    → 魔翼·万魂噬天（R908：展翼显魂、万魂归掌、掌中魂珠、魂爪暴雨，全体重击；顶替原来借暗焰帧的「魔焰·焚天」）→ 噬魂魔爪（原）→ 普攻 → 魔翼·黑煞天坠（原）→ 普攻。
// 5) R908（作者 12-19）：脚下魔纹阵常驻（斗篷 84%、真身原大），身后魔焰二阶段起常驻；不再画通用的金色护盾光球、r189 那圈去色的蓝光阵、r377 的地光和描边光。
// 特效全用 R908 手绘帧（普通 Alpha 叠，不再黑底加色），不画代码光圈 / 线条，不合成声音（只用游戏里已有的 sfx）。
(function () {
  if (typeof mozuBoss !== 'function' || window.R890) return;
  const STAT = Object.assign({ hp: 3200,   /* R908：二阶段多了「万魂噬天」，3400→3200，13 级绿装两人跑测 9–10 回合 */ atk: 88, def: 30, tfAtk: 100, tfSpd: 22 }, window.R890_TUNE || {});   // tfAtk：变身后攻击（原脚本 ×1.7 = 161，叶孤星这时只剩一人，压到 100）
  // ---------- R908 手绘帧（作者 12-19：魔族首领特效换成 Codex R908 专门画的，不再借 r702 漩涡 / r698 暗焰 / r695 锁链）----------
  // 全部普通 Alpha 叠（R908 说明：沿用黑底加色会丢掉黑色骨刺、裂隙和链条）；24 fps；绘制左上角 = 挂点 − 图内锚点 × 缩放。
  const M8 = window.R908_META || null, FPS = 24, DIR8 = 'r908/', V8 = '?v=1';
  const IM = {}; let loaded = false;
  const url8 = (s, i) => DIR8 + s + '/' + String(i).padStart(3, '0') + '.webp' + V8;
  const ok8 = im => !!(im && im.complete && im.naturalWidth);
  function img8(s, i) { const k = s + i; let im = IM[k]; if (!im) { im = IM[k] = new Image(); im.decoding = 'async'; im.src = url8(s, i); } return im; }
  function want(s) { if (!M8 || !M8[s]) return; for (let i = 1; i <= M8[s].n; i++) img8(s, i); }
  function drop(s) { if (!M8 || !M8[s]) return; for (let i = 1; i <= M8[s].n; i++) delete IM[s + i]; }
  function prep(s, k = 8, ms = 600) { if (!M8 || !M8[s]) return Promise.resolve(); want(s); const ps = []; for (let i = 1; i <= Math.min(k, M8[s].n); i++) { const im = img8(s, i); ps.push(im.decode ? im.decode().catch(() => {}) : Promise.resolve()); } return Promise.race([Promise.all(ps), sleep(ms)]); }
  // 常驻的两套循环（脚下魔纹阵、身后魔焰）开打就载；招式用到才载
  function load() { if (loaded) return; loaded = true; want('seal'); want('flame'); want('eye'); }
  // 画第 i 帧：(x,y) = 挂点，(ax,ay) = 图内锚点，sc 缩放，a 不透明度；缺帧用前一张解好的
  function put(s, i, x, y, ax, ay, sc = 1, a = 1, shy = 0, sx = 1) {
    if (!M8 || !M8[s]) return; const m = M8[s]; i = Math.max(1, Math.min(m.n, i)); let im = IM[s + i];
    if (!ok8(im)) { img8(s, i); im = null; for (let j = i - 1; j >= 1; j--) if (ok8(IM[s + j])) { im = IM[s + j]; i = j; break; } }
    if (!im || a <= 0) return; const f = m.f[i - 1];
    ctx.save(); ctx.globalAlpha *= a; ctx.translate(x, y); if (shy || sx !== 1) ctx.transform(sx, shy, 0, 1, 0, 0);
    ctx.drawImage(im, (f[0] - ax) * sc, (f[1] - ay) * sc, f[2] * sc, f[3] * sc); ctx.restore();
  }
  const now = () => performance.now() / 1000;
  const fr = t0 => 1 + Math.floor((now() - t0) * FPS);   // 从 t0 起第几帧
  const play = (life, layer, fn) => addFx({ life, layer, draw(F) { fn(1 + Math.floor(F.t * FPS), F.t); } });
  const footOf = u => [u.x + (u.ox || 0), u.y + (u.oy || 0)];
  const tScale = t => Math.max(.8, Math.min(1.25, (t.h || 240) / 240));   // 目标层按叶孤星身高 240 等比
  const bScale = e => (e.trueForm || e.key === 'e_mozu2' ? 1 : .84);       // 斗篷形态 84%，真身原尺寸
  let WING = null;   // 正在放的魔翼：{ e, t0 }

  // ---------- 常驻：脚下魔纹阵（人物和魔焰下面）、身后魔焰（二阶段起）、魔翼翼膜（首领身后）----------
  drawFx = (o => function (layer) {
    const r = o.apply(this, arguments);
    if ((layer || 0) === 0) try { const b = battle; if (b) for (const u of b.enemies || []) if (u.alive && u._r890) {
      const [x, y] = footOf(u), sc = bScale(u), t = now();
      put('seal', 1 + Math.floor(t * FPS) % 12, x, y, 272, 100, sc);
      if (u._r890aura) put('flame', 1 + Math.floor(t * FPS) % 12, x, y, 320, 520, .86 * sc, WING && WING.e === u ? .49 : .78);
      if (WING && WING.e === u) { const i = fr(WING.t0); if (i <= 24) put('wing', i, x, y, 460, 600, sc); }
    } } catch (e) {}
    if ((layer || 0) === 0) try { const b = battle; if (b) for (const u of b.heroes || []) if (u._r908ch) drawChain(u, 0); } catch (e) {}
    if ((layer || 0) === 1) try { const b = battle; if (b) for (const u of b.heroes || []) if (u._r908ch) drawChain(u, 1); } catch (e) {}
    return r; })(drawFx);

  // ---------- 锁魂魔链（正式版）----------
  // 施法帧 001–012 阵中出链；007 起目标后层循环、前层缠上 001–012；019 起前后层同步循环；解除时前层换崩散，后层前三帧淡出
  function drawChain(u, layer) {
    const C = u._r908ch, [x, y] = [u.x, u.y], sc = tScale(u), i = fr(C.t0);
    if (!u.alive && !C.rel) C.rel = now();
    if (C.rel) { const k = fr(C.rel);
      if (k > 12) { u._r908ch = null; return; }
      if (layer === 0 && k <= 3) put('chain_lb', 1 + (Math.floor((C.rel - C.t0) * FPS) - 6) % 12, x, y, 160, 274, sc, 1 - k / 3);
      if (layer === 1) put('chain_br', k, x, y, 160, 274, sc);
      return; }
    if (i < 7) return;
    const lp = 1 + (i - 7) % 12;
    if (layer === 0) put('chain_lb', lp, x, y, 160, 274, sc);
    else put(i < 19 ? 'chain_on' : 'chain_lf', i < 19 ? i - 6 : lp, x, y, 160, 274, sc);
  }
  function chainOut(e, t, t0) {   // 阵中出链：链根钉在首领脚下魔纹阵，横向跨度按目标站位拉伸（链根不动），竖向按目标脚点斜切
    const [bx, by] = footOf(e), sx = Math.max(.5, Math.min(1.6, (t.x - bx) / 630)), shy = (t.y - by - 20) / 630;
    play(13 / FPS, 1, i => put('chain_out', i, bx, by, 96, 298, 1, 1, shy, sx));
  }
  function release(u) { if (u._r908ch && !u._r908ch.rel) { u._r908ch.rel = now(); want('chain_br'); } }

  // ---------- 转阶段：魔渊开眼（首领身后，1.5 秒）----------
  async function transition(e) {
    load(); await prep('eye', 12);
    // 台词待 Gemini 定稿
    await say('魔族高手·坏笑', '……有意思。');
    try { playSnd('sfx_charge'); } catch (er) {} S.shake = 6; R890.cur = 'eye';
    const [x, y] = footOf(e);
    play(36 / FPS, 0, i => put('eye', i, x, y, 360, 600, 1));
    await sleep(26 / FPS * 1000); S.shake = 20; try { playSnd('sfx_boom', .8); } catch (er) {}   // 027 第一张强白芯
    await sleep(10 / FPS * 1000 + 150); drop('eye');
    e._r890aura = performance.now() / 1000;   // 身后魔焰从这里起常驻
  }

  // ---------- 二阶段新招 ----------
  const banner = (t, col) => floatText(W / 2, 285, t, col, 78, 1.3, typeof BRUSH !== 'undefined' ? BRUSH : undefined);
  const hit = (e, t, pct) => { let d = Math.round(t.maxhp * pct * (.92 + Math.random() * .16)), crit = false;   /* 按最大血百分比结算（不吃首领提速的伤害折算），一下就看得出分量 */ if (t.buffs && t.buffs.def) { d = Math.round(d * .4); delete t.buffs.def; } else if (t.buffs && t.buffs.shield) d = Math.round(d * .5); applyDamage(t, d, crit); };
  async function windup(e, name, col) { banner(name, col); try { playSnd('sfx_charge'); } catch (er) {} await dimTo(.6, 220); e.pose = 'atk'; S.shake = 8; await sleep(300); }
  async function chains(e, b) {   // 锁魂魔链：伤害并「魔链锁魂」——攻击 -25%，两手
    const al = (b.heroes || [b.P]).filter(u => u.alive); if (!al.length) return false; load();
    await Promise.all(['chain_out', 'chain_on', 'chain_lf', 'chain_lb'].map(s => prep(s, 12)));
    await windup(e, '锁魂魔链', '#c98bff');
    const t0 = now(); R890.cur = 'chain';
    for (const t of al) { chainOut(e, t, t0); t._r908ch = { t0 }; }
    await sleep(12 / FPS * 1000); try { playSnd('sfx_hit_heavy', .8); } catch (er) {} S.shake = 14;   // 013 帧链条已交叉
    for (const t of al) { hit(e, t, .10); t._r890cur = 2; floatText(t.x, t.y - t.h - 50, '魔链锁魂 · 攻击下降', '#d6a8ff', 34, 1.4); }
    await sleep(700); e.pose = null; await dimTo(0, 250); return true;
  }
  async function wings(e, b) {   // 魔翼 · 万魂噬天（全体）：展翼显魂 → 万魂归掌 → 掌中魂珠 → 每人一套魂爪暴雨，第 030 帧重爪落地
    const al = (b.heroes || [b.P]).filter(u => u.alive); if (!al.length) return false; load();
    await Promise.all([prep('wing', 24), prep('souls', 18), prep('orb', 12), prep('claw_b', 12), prep('claw_f', 12)]); want('claw_b'); want('claw_f');
    banner('魔翼 · 万魂噬天', '#c08aff'); try { playSnd('sfx_charge'); } catch (er) {} await dimTo(.6, 220); S.shake = 8;
    const [x, y] = footOf(e), sc = bScale(e); WING = { e, t0: now() }; R890.cur = 'wing';
    setTimeout(() => play(18 / FPS, 1, i => put('souls', i, x, y, 460, 600, sc)), 6 / FPS * 1000);   // 007 起万魂归掌
    setTimeout(() => { R890.cur = 'souls'; play(12 / FPS, 1, i => put('orb', i, x + 110 * sc, y - 306 * sc, 176, 176, .58 * sc)); }, 17 / FPS * 1000);   // 018–029 掌中魂珠
    await sleep(27 / FPS * 1000); e.pose = 'atk'; R890.cur = 'claw';   // 028 起魂爪暴雨，放出后换出手姿势
    al.forEach((t, n) => setTimeout(() => { const s2 = tScale(t), tx = t.x, ty = t.y;
      play(33 / FPS, 0, i => put('claw_b', i, tx, ty, 208, 632, s2));
      setTimeout(() => play(34 / FPS, 1, i => put('claw_f', i, tx, ty, 208, 632, s2)), 2 / FPS * 1000); }, n * 3 / FPS * 1000));
    for (let k = 0; k < 4; k++) { await sleep(6 / FPS * 1000); S.shake = 6 + k * 2; }
    await sleep(5 / FPS * 1000);
    al.forEach((t, n) => setTimeout(() => { if (!t.alive) return; hit(e, t, .22); S.shake = 22; try { playSnd('sfx_hit_heavy', .9); } catch (er) {} }, n * 3 / FPS * 1000));   // 第 030 帧最后的重爪触地
    await sleep((al.length - 1) * 3 / FPS * 1000 + 8 / FPS * 1000); WING = null;
    await sleep(500); e.pose = null; await dimTo(0, 250);
    setTimeout(() => { for (const s2 of ['wing', 'souls', 'orb', 'claw_b', 'claw_f']) drop(s2); }, 800);
    return true;
  }

  // ---------- 包装 mozuBoss ----------
  mozuBoss = (orig => function () {
    const o = orig.apply(this, arguments); o.hp = o.maxhp = STAT.hp; o.atk = STAT.atk; o.def = STAT.def; o._r890 = 1; o._noR377 = 1;   /* R908：不要通用的地光 / 描边光 / 光尘（代码画的），他有自己的魔纹阵和魔焰 */
    const ai0 = o.ai;
    o.ai = async function (e, b) {
      load(); e._turnNow = 0;
      for (const u of (b.heroes || [])) if (u._r890cur > 0 && --u._r890cur <= 0) { u._r890cur = 0; release(u); floatText(u.x, u.y - u.h - 40, '锁链崩散', '#e8d0ff', 30); }
      if (e.hp < e.maxhp * .5 && !e.phase2 && !e._r890t) { e._r890t = 1; await transition(e); }
      if (e.trueForm && !e._r890tf) { e._r890tf = 1; e.atk = STAT.tfAtk; e.spd = Math.max(e.spd, STAT.tfSpd); }   // 真身出手跟叶孤星差不多快：新招真的放得出来
      if (e.trueForm && e.phase3 && window.R189M && R189M.trueSkill) {   // 变身后的出手轮换（原来是 爪→普→天坠→普）
        const n = (e._r890n = (e._r890n || 0) + 1) % 6;
        if (n === 1) return chains(e, b);
        if (n === 2) return wings(e, b);
        if (n === 3) return R189M.trueSkill(e, b, 'claw');
        if (n === 5) return R189M.trueSkill(e, b, 'aoe');
        return false;
      }
      const r = await ai0.call(this, e, b);
      if (e.trueForm && !e._r890tf) { e._r890tf = 1; e.atk = STAT.tfAtk; e.spd = Math.max(e.spd, STAT.tfSpd); }   // 刚变完身就按新数值（不等下一手）
      return r;
    };
    return o; })(mozuBoss);
  // 半血卡线 / 剧情一爪之前不死
  applyDamage = (orig => function (t, d, crit, opts) {
    try { if (t && t._r890 && t.alive && t.side === 'enemy') {
      if (!t.phase2) { const half = Math.floor(t.maxhp * .5) - 1; if (t.hp - d < half) { d = Math.max(0, t.hp - half); t._turnNow = 1; t.gauge = 999; } }
      else if (!t.phase3 && t.hp - d < 1 && !(t.shield > 0)) { d = Math.max(0, t.hp - 1); t._turnNow = 1; t.gauge = 999; } } } catch (e) {}
    return orig.call(this, t, d, crit, opts); })(applyDamage);
  // 魔链锁魂：被锁的人打出去的伤害 -25%
  dmgCalc = (orig => function (att, def) { const r = orig.apply(this, arguments); try { if (att && att._r890cur > 0 && att.side === 'hero') r.d = Math.max(1, Math.round(r.d * .75)); } catch (e) {} return r; })(dmgCalc);
  // 他身上那圈金色「金铃罩」光球（魔渊护体的护盾，通用代码画法）不画：护盾照旧算，画面交给魔纹阵和魔焰
  drawUnit = (o => function (u) { if (u && u._r890 && u.side === 'enemy' && u.shield > 0) { const sh = u.shield; u.shield = 0; try { return o.apply(this, arguments); } finally { u.shield = sh; } } return o.apply(this, arguments); })(drawUnit);
  // 打完：锁链状态和帧图放掉
  try { R846Memory.onBattleEnd(() => { WING = null; for (const k in IM) delete IM[k]; loaded = false; }); } catch (e) {}
  window.R890 = { STAT, load, IM, transition, chains, wings, cur: '-', ownSeal: !!M8 };
})();
