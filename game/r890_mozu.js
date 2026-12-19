// ================= R890 · 黑风寨「神秘高手（魔族）」加强 + 半血二阶段（作者 12-19：太弱、一下就死；技能不够炫；50% 血进二阶段）=================
// 不改原文件：外挂包装 mozuBoss()（index.html）、applyDamage、dmgCalc。原来的半血突破 → 魔渊护体 → 撕斗篷变身 → 一爪重伤云霆 → 双曜暴怒，剧情一字不动。
// 1) 数值：血 2600→3400、攻 56→88、防 20→30；变身后攻 100、速 22（原脚本 ×1.7 会到 150，叶孤星那时只剩一人，压到 100；速度跟叶孤星差不多，新招放得出来）。按「凝丹三重（13 级）、两人、绿 / 蓝装」跑测 6–10 回合。
// 2) 半血卡线：一下打穿 50% 时卡在 50%，马上轮到他出手 → 先演转阶段，不会再「一下就死」；变身后、重伤云霆那一手之前也打不死（剧情要演完）。
// 3) 转阶段：台词「……有意思。」+ 魔气漩涡爆闪（r702 手绘漩涡帧）+ 震屏 + 脚下暗焰（r698 手绘暗焰帧）从此一直在身后烧，魔气越来越浓。
// 4) 二阶段新招（变身、重伤云霆之后轮换）：锁魂魔链（新：r695 手绘锁链缠身 + 魔气漩涡，伤害并「魔链锁魂」：攻击 -25%，两手）
//    → 魔焰·焚天（新：每人脚下手绘暗焰冲起 + 漩涡炸开，全体重击）→ 噬魂魔爪（原）→ 普攻 → 魔翼·黑煞天坠（原）→ 普攻。
// 特效全用现成手绘帧（黑底加色叠），不画代码光圈 / 线条，不合成声音（只用游戏里已有的 sfx）。
(function () {
  if (typeof mozuBoss !== 'function' || window.R890) return;
  const STAT = Object.assign({ hp: 3400, atk: 88, def: 30, tfAtk: 100, tfSpd: 22 }, window.R890_TUNE || {});   // tfAtk：变身后攻击（原脚本 ×1.7 = 161，叶孤星这时只剩一人，压到 100）
  const p3 = n => String(n).padStart(3, '0'), p4 = n => String(n).padStart(4, '0');
  // ---------- 手绘帧 ----------
  // g：r702 殷无赦「无赦」魔气漩涡（文件 022–041，舞台坐标框；漩涡中心约 [912,466]）
  const GR = { 22: [672, 246, 481, 443], 23: [677, 247, 473, 441], 24: [672, 247, 479, 441], 25: [679, 246, 473, 439], 26: [679, 246, 474, 440], 27: [674, 251, 478, 432], 28: [674, 251, 478, 433], 29: [674, 251, 478, 434], 30: [673, 254, 475, 428], 31: [673, 253, 475, 429],
    32: [683, 252, 456, 427], 33: [681, 250, 461, 432], 34: [675, 253, 466, 430], 35: [675, 252, 466, 431], 36: [675, 251, 466, 432], 37: [683, 251, 452, 431], 38: [683, 251, 452, 431], 39: [689, 265, 433, 403], 40: [683, 262, 442, 407], 41: [683, 262, 443, 409] }, GC = [912, 466];
  // ay：r698 暗焰（文件 0023–0046，画布 560×540、脚底 [326,504]，存半分辨率）
  const AR = { 23: [58, 136, 556, 468], 24: [46, 118, 570, 494], 25: [42, 124, 586, 492], 26: [30, 106, 614, 510], 27: [22, 78, 626, 542], 28: [8, 64, 640, 556], 29: [0, 58, 648, 564], 30: [0, 52, 660, 570], 31: [0, 50, 664, 572], 32: [0, 42, 670, 580], 33: [0, 40, 672, 582], 34: [0, 36, 672, 588],
    35: [0, 34, 672, 590], 36: [0, 40, 670, 584], 37: [0, 36, 662, 588], 38: [0, 46, 654, 578], 39: [0, 56, 652, 568], 40: [22, 86, 606, 536], 41: [34, 100, 590, 520], 42: [34, 100, 590, 520], 43: [36, 104, 586, 516], 44: [42, 110, 576, 506], 45: [48, 118, 564, 496], 46: [58, 124, 544, 482] }, AF = [326, 504];
  const SEQ = {
    g: { files: Object.keys(GR).map(Number), src: n => 'r702/a/skill3/g/' + p3(n) + '.webp' },
    ay: { files: Object.keys(AR).map(Number), src: n => 'r698/ay/' + p4(n) + '.webp' },
    imp: { files: [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 19], src: n => 'r695/g/suohun/impact/' + p3(n) + '.webp' },
    wf: { files: Array.from({ length: 22 }, (_, i) => i + 1), src: n => 'r695/g/suohun/wrap_front/' + p3(n) + '.webp' },
    wb: { files: Array.from({ length: 16 }, (_, i) => i + 3), src: n => 'r695/g/suohun/wrap_back/' + p3(n) + '.webp' } };
  const IM = {}; let loaded = false;
  function load() { if (loaded) return; loaded = true; for (const k in SEQ) for (const n of SEQ[k].files) { const im = new Image(); im.onload = () => { IM[k + n] = im; }; im.src = SEQ[k].src(n); } }
  const frame = (k, i) => { const fs = SEQ[k].files; for (let j = Math.min(i, fs.length - 1); j >= 0; j--) { const im = IM[k + fs[j]]; if (im) return [im, fs[j]]; } return null; };   // 缺帧就用前一张
  // 一张帧按「黑底加色」叠上去
  function blit(im, x, y, w, h, a) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = a; ctx.drawImage(im, x, y, w, h); ctx.restore(); }
  // 漩涡：cx, cy = 漩涡中心，S = 舞台像素 → 屏幕像素
  function drawG(f, cx, cy, S, a) { const r = frame('g', f); if (!r) return; const R = GR[r[1]]; blit(r[0], cx + (R[0] - GC[0]) * S, cy + (R[1] - GC[1]) * S, R[2] * S, R[3] * S, a); }
  // 暗焰：fx, fy = 脚底，S = 画布像素 → 屏幕像素
  function drawAY(f, fx, fy, S, a) { const r = frame('ay', f); if (!r) return; const R = AR[r[1]]; blit(r[0], fx + (R[0] - AF[0]) * S, fy + (R[1] - AF[1]) * S, R[2] * S, R[3] * S, a); }
  function drawSq(k, f, cx, cy, size, a) { const r = frame(k, f); if (!r) return; blit(r[0], cx - size / 2, cy - size / 2, size, size, a); }
  const play = (life, layer, fn) => addFx({ life, layer, draw(F) { const k = Math.min(1, F.t / F.life); fn(k, F.t); } });
  const fps = 24;

  // ---------- 转阶段 ----------
  async function transition(e) {
    load(); const cx = e.x, cy = e.y - e.h * .5;
    // 台词待 Gemini 定稿
    await say('魔族高手·坏笑', '……有意思。');
    try { playSnd('sfx_charge'); } catch (er) {} S.shake = 6;
    const n = SEQ.g.files.length;
    play(n / fps, 2, (k, t) => drawG(Math.floor(t * fps), cx, cy, e.h / 300, 1));
    play(n / fps + .2, 0, (k, t) => drawAY(Math.floor(t * fps), e.x, e.y, e.h / 430, 1));
    await sleep(n / fps * 1000 * .62); S.shake = 20; try { playSnd('sfx_boom', .8); } catch (er) {}   // 漩涡收成一点、爆闪那一下
    await sleep(n / fps * 1000 * .38 + 150);
    e._r890aura = performance.now() / 1000;
  }
  // 魔气在身后越烧越旺：二阶段起一直循环暗焰（中段 0030–0041 来回）
  drawFx = (o => function (layer) {
    if ((layer || 0) === 0) try { const b = battle; if (b) for (const u of b.enemies || []) if (u.alive && u._r890aura) {
      const t = performance.now() / 1000 - u._r890aura, seq = [7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18], i = Math.floor(t * 12) % (seq.length * 2 - 2), f = seq[i < seq.length ? i : seq.length * 2 - 2 - i];
      drawAY(f, u.x + (u.ox || 0), u.y + (u.oy || 0) + 6, u.h / 470, Math.min(.85, .45 + t * .03)); } } catch (e) {}
    const r = o.apply(this, arguments);
    if ((layer || 0) === 1) try { const b = battle; if (b) for (const u of b.heroes || []) if (u.alive && u._r890cur > 0) {   // 魔链锁魂：锁链一直缠在身上
      const t = performance.now() / 1000, i = 12 + Math.floor(t * 10) % 8; drawSq('wf', i, u.x + (u.ox || 0), u.y + (u.oy || 0) - u.h * .45, u.h * 1.05, .75); } } catch (e) {}
    return r; })(drawFx);

  // ---------- 二阶段新招 ----------
  const banner = (t, col) => floatText(W / 2, 210, t, col, 78, 1.3, typeof BRUSH !== 'undefined' ? BRUSH : undefined);
  const hit = (e, t, pct) => { let d = Math.round(t.maxhp * pct * (.92 + Math.random() * .16)), crit = false;   /* 按最大血百分比结算（不吃首领提速的伤害折算），一下就看得出分量 */ if (t.buffs && t.buffs.def) { d = Math.round(d * .4); delete t.buffs.def; } else if (t.buffs && t.buffs.shield) d = Math.round(d * .5); applyDamage(t, d, crit); };
  async function windup(e, name, col) { banner(name, col); try { playSnd('sfx_charge'); } catch (er) {} await dimTo(.6, 220); e.pose = 'atk'; S.shake = 8; await sleep(450); }
  async function chains(e, b) {   // 锁魂魔链
    const al = (b.heroes || [b.P]).filter(u => u.alive); if (!al.length) return false; load();
    await windup(e, '锁魂魔链', '#c98bff');
    for (const t of al) { const x = t.x, y = t.y - t.h * .45, s = t.h * 1.05;
      play(SEQ.wb.files.length / fps, 0, (k, tt) => drawSq('wb', Math.floor(tt * fps), x, y, s, 1));
      play(SEQ.wf.files.length / fps, 1, (k, tt) => drawSq('wf', Math.floor(tt * fps), x, y, s, 1)); }
    await sleep(520); try { playSnd('sfx_hit_heavy', .8); } catch (er) {} S.shake = 14;
    for (const t of al) { const x = t.x, y = t.y - t.h * .5; play(SEQ.imp.files.length / fps, 1, (k, tt) => drawSq('imp', Math.floor(tt * fps), x, y, t.h * 1.2, 1)); hit(e, t, .10); t._r890cur = 2; floatText(t.x, t.y - t.h - 50, '魔链锁魂 · 攻击下降', '#d6a8ff', 34, 1.4); }
    await sleep(800); e.pose = null; await dimTo(0, 250); return true;
  }
  async function burn(e, b) {   // 魔焰·焚天
    const al = (b.heroes || [b.P]).filter(u => u.alive); if (!al.length) return false; load();
    await windup(e, '魔焰 · 焚天', '#b07aff');
    const n = SEQ.ay.files.length;
    for (const t of al) play(n / fps, 1, (k, tt) => drawAY(Math.floor(tt * fps), t.x, t.y + 4, t.h / 380, 1));
    try { playSnd('sfx_boom', .7); } catch (er) {} S.shake = 12;
    await sleep(n / fps * 1000 * .4);
    for (const t of al) { const x = t.x, y = t.y - t.h * .5; play(SEQ.imp.files.length / fps, 2, (k, tt) => drawSq('imp', Math.floor(tt * fps), x, y, t.h * 1.4, 1)); hit(e, t, .20); }
    S.shake = 22; try { playSnd('sfx_hit_heavy', .9); } catch (er) {}
    await sleep(900); e.pose = null; await dimTo(0, 250); return true;
  }

  // ---------- 包装 mozuBoss ----------
  mozuBoss = (orig => function () {
    const o = orig.apply(this, arguments); o.hp = o.maxhp = STAT.hp; o.atk = STAT.atk; o.def = STAT.def; o._r890 = 1;
    const ai0 = o.ai;
    o.ai = async function (e, b) {
      load(); e._turnNow = 0;
      for (const u of (b.heroes || [])) if (u._r890cur > 0 && --u._r890cur <= 0) { u._r890cur = 0; floatText(u.x, u.y - u.h - 40, '锁链崩散', '#e8d0ff', 30); }
      if (e.hp < e.maxhp * .5 && !e.phase2 && !e._r890t) { e._r890t = 1; await transition(e); }
      if (e.trueForm && !e._r890tf) { e._r890tf = 1; e.atk = STAT.tfAtk; e.spd = Math.max(e.spd, STAT.tfSpd); }   // 真身出手跟叶孤星差不多快：新招真的放得出来
      if (e.trueForm && e.phase3 && window.R189M && R189M.trueSkill) {   // 变身后的出手轮换（原来是 爪→普→天坠→普）
        const n = (e._r890n = (e._r890n || 0) + 1) % 6;
        if (n === 1) return chains(e, b);
        if (n === 2) return burn(e, b);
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
  window.R890 = { STAT, load, IM, transition, chains, burn };
})();
