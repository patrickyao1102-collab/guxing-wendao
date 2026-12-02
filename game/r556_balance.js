// ================= R556 · 一层首领绛蘅难度与三阶段 + 控制抗性（作者 12-02，只进测试版）=================
// 作者原话：「淋雪的冰封对 BOSS 应该是无效的……对精英怪的话，冰冻也是大幅概率降低的。不然……BOSS 几乎不放技能」
//          「人物行动速度也太快了，一下就把 BOSS 打死了，一点难度都没有」
//          「P 一 P 二还得加技能，最后一个 P 三阶段百分之十的血的时候，吸血要大幅度增加……攻击要更加绚丽残忍……P 三有个残忍形态」
//
// ① 控制抗性（冰封、眩晕都走 SK4 的 immune，index.html 里留了 CTRL_RESIST 挂点）：首领一律免疫；精英 75% 抵抗。
// ② 绛蘅更耐打：血 ×1.5，速度 +2。
// ③ 新招：
//    形态一（花中人）加「花缚」——花根从地下缠住一人：伤害 0.8，被缚的人下一轮动不了。四手一轮：花刃 / 花缚 / 花刃 / 入梦蓄力→入梦。
//    形态二（花冢）加「血根汲」——血根扎进全队，按打出伤害的一半回血。五手一轮：刀瓣 / 血根汲 / 刀瓣 / 花葬蓄力→花葬（花开照旧穿插）。
// ④ 第三阶段「残花 · 噬心」：形态二血掉到一成时触发（一下打穿也会先停在一成，让她变）。
//    全身转成暗血色、红光翻涌；攻击 +25%、速度 +3；每回合出手两次；所有伤害按 60% 吸回（每回合最多回 6% 血，整个阶段最多回 35%）。
//    两个新招轮着放：「千刃血华」——花刃连斩全队五刀；「噬心」——专挑血最多的人，2.2 倍伤害，吸满。
//    （残忍形态的正式美术之后让 Codex 画；现在先用定稿花冢加暗血色调和红光顶着。）
(function () {
  const AI = window.R370_AI, H = window.R370_H; if (!AI || !H || !AI.tw_bianhua) return;
  const isBoss = u => !!(u && (u.boss || u._tw));
  const isElite = u => !!(u && !isBoss(u) && (u.elite || u._ny === 'meng_kui_shou' || u.tier === 'purple' || /^精英/.test(u.name || '')));
  window.CTRL_RESIST = u => { try { if (!u || u.side === 'hero') return false; if (isBoss(u)) return true; if (isElite(u)) return Math.random() < .75; } catch (e) {} return false; };

  const JH = u => u && u._tw && u._tw.n === 1;
  // 第三阶段配音（小云雀 Seed Audio 1.5，挂绛蘅原配音当参考音，同一个声音、更阴冷凶厉）：文件 r473/vo/<键>.mp3
  const P3VO = ['jiangheng_p3_enter', 'jiangheng_qianren', 'jiangheng_charge_shixin', 'jiangheng_shixin', 'jiangheng_p3_drain'];
  const regVO = () => { try { if (window.R473 && R473.VO_HAVE) for (const k of P3VO) R473.VO_HAVE.add(k); } catch (e) {} };
  regVO(); window.addEventListener('load', regVO);
  const VO = k => { try { window.R473 && R473.vo && R473.vo(k); } catch (e) {} };
  // 两招音效（小云雀 Seed Audio 1.0 出的，r481/sfx/jh_p3_qianren / jh_p3_shixin）：交给 R474SND 播（静音、关音效时它自己不放）
  const SFX = k => { try { const S5 = window.R474SND; if (!S5) return; S5.map[k] = S5.map[k] || 'r481/sfx/' + k + '.mp3'; S5.play(k); } catch (e) {} };
  // ② 开打时：血 ×1.5、速度 +2
  startBattle = (o => function (cfg) { try { for (const u of (cfg && cfg.enemies) || []) if (JH(u) && !u._r556) { u._r556 = 1; u.maxhp = Math.round(u.maxhp * 1.5); u.hp = u.maxhp; u.spd = (u.spd || 10) + 2; setTimeout(() => { try { window.R486HZ && R486HZ.p3load && R486HZ.p3load(); } catch (er) {} }, 8000); } } catch (e) {} return o.apply(this, arguments); })(startBattle);

  const alive = b => b.heroes.filter(u => u.alive);
  const sumHp = b => b.heroes.reduce((s, u) => s + (u.alive ? u.hp : 0), 0);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  // 打出多少就按比例吸回来
  async function drain(e, b, k, fn, capK = 1) { const h0 = sumHp(b); const r = await fn(); const dealt = Math.max(0, h0 - sumHp(b));
    let heal = Math.round(dealt * k); if (e._p3) { heal = Math.min(heal, Math.round(e.maxhp * .06), Math.max(0, Math.round(e.maxhp * .35) - (e._p3heal || 0))); e._p3heal = (e._p3heal || 0) + heal; }
    heal = Math.min(heal * capK, e.maxhp - e.hp); if (heal > 0 && e.alive) { e.hp += heal; floatText(e.x, e.y - e.h * .85, '吸血 +' + heal, '#ff4a5a', 46); try { playSnd('sfx_heal', .6); } catch (er) {} await sleep(350); } return r; }

  // ④ 一成血：先停在一成，下一手变
  applyDamage = (o => function (t, d) { try { if (JH(t) && t._ph2 && !t._p3 && !t._p3go && t.alive) { const lim = Math.round(t.maxhp * .1); if (t.hp - d < lim) { arguments[1] = Math.max(0, t.hp - lim); t._p3go = 1; t.gauge = 999; } } } catch (e) {} return o.apply(this, arguments); })(applyDamage);

  async function enterP3(e, b) { try { window.R486HZ && R486HZ.p3load && R486HZ.p3load(); } catch (er) {} e._p3 = 1; e._p3go = 0; world && (S.shake = 26); S.flash = .7; S.flashColor = '#5a0010';
    try { playSnd('sfx_ult', .9); } catch (er) {}
    H.big('残花 · 噬心', '#ff2a3a', 76); await sleep(900); VO('jiangheng_p3_enter');   // 冷笑：小云雀两次都没念出来，先不放
    try { await say('绛蘅', '……都要醒？好，那就一个都别走——你们的血，正好养我的花。'); } catch (er) {}
    e.atk = Math.round(e.atk * 1.25); e.spd = (e.spd || 10) + 3; e.def = Math.round((e.def || 0) * 1.1);
    floatText(e.x, e.y - e.h * .9, '攻击↑ 速度↑ 吸血↑', '#ff7a8a', 38); await sleep(500); }

  // R558 到了：两招用 Codex 画的整屏特效（千刃血华五刀落在第 6/8/10/12/14 帧，噬心在第 12 帧抽心）；没到就退回原来借花刃的打法
  const HZ = () => window.R486HZ && R486HZ.p3fx && R486HZ.M && R486HZ.M.fx.qianren && R486HZ.M.fx.shixin;
  const atT = async (t0, s) => { const w = t0 + s * 1000 - performance.now(); if (w > 0) await sleep(w); };
  function hit(e, P, mult) { let { d, crit } = dmgCalc(e, P, mult, .08); d = Math.round(d * H.guard(P)); applyDamage(P, d, crit); return d; }
  async function drainN(e, dealt, k) { let heal = Math.round(dealt * k); heal = Math.min(heal, Math.round(e.maxhp * .06), Math.max(0, Math.round(e.maxhp * .35) - (e._p3heal || 0))); e._p3heal = (e._p3heal || 0) + heal;
    heal = Math.min(heal, e.maxhp - e.hp); if (heal > 0 && e.alive) { if ((e._p3dv = (e._p3dv || 0) + 1) % 2 === 1) setTimeout(() => VO('jiangheng_p3_drain'), 250); e.hp += heal; floatText(e.x, e.y - e.h * .85, '吸血 +' + heal, '#ff4a5a', 46); try { playSnd('sfx_heal', .6); } catch (er) {} await sleep(350); } }
  const P3_MOVES = [
    async (e, b) => { H.big('千刃血华', '#ff2a3a', 70); VO('jiangheng_qianren');
      if (HZ()) { SFX('jh_p3_qianren'); const t0 = performance.now(), X = await R486HZ.p3fx(e, 'qianren'); if (X) { let dealt = 0; for (const f of [6, 8, 10, 12, 14]) { await atT(t0, (f - 1) / 24 + .05); const hs = alive(b); if (!hs.length) break; dealt += hit(e, pick(hs), .42); try { playSnd('sfx_hit_heavy', .7); } catch (er) {} S.shake = 9; }
          await atT(t0, X.idleT); await drainN(e, dealt, .6); return; } }
      await sleep(450); for (let i = 0; i < 5; i++) { const hs = alive(b); if (!hs.length) break; await drain(e, b, .6, () => H.strike(e, b, pick(hs), null, .42, 'fx3_slash_gold')); S.shake = 10; } },
    async (e, b) => { const hs = alive(b); if (!hs.length) return; const P = hs.slice().sort((a, c) => c.hp - a.hp)[0];
      VO('jiangheng_charge_shixin'); floatText(e.x + 60, e.y - e.h * .9, '把你的心……给我。', '#ff8a9a', 30); await sleep(1700);
      if (HZ()) { H.big('噬心', '#ff2a3a', 70); VO('jiangheng_shixin'); SFX('jh_p3_shixin'); const t0 = performance.now(), X = await R486HZ.p3fx(e, 'shixin'); if (X) { await atT(t0, X.hitT + .05); S.flash = .45; S.flashColor = '#8a0012'; const d = P.alive ? hit(e, P, 2.2) : 0; S.shake = 22; await atT(t0, X.idleT); await drainN(e, d, 1); return; } }
      S.flash = .5; S.flashColor = '#8a0012'; await drain(e, b, 1, () => H.strike(e, b, P, '噬心', 2.2, 'fx3_burst_red')); S.shake = 22; } ];

  const orig = AI.tw_bianhua;
  AI.tw_bianhua = async function (e, b) {
    try {
      // 第三阶段
      if (e._ph2 && (e._p3go || e._p3)) { if (!e._p3) await enterP3(e, b);
        for (let k = 0; k < 2 && e.alive && alive(b).length; k++) { e._p3i = (e._p3i || 0) + 1; await P3_MOVES[e._p3i % 2](e, b); await sleep(300); }
        return true; }
      // 形态一：t===1 那手换成花缚
      if (!e._ph2 && !e._turnNow && e.turn % 4 === 1) { const hs = alive(b); if (hs.length) { const P = pick(hs);
          await H.strike(e, b, P, '花缚', .8, 'fx3_slash_gold');
          if (P.alive) { P.gauge = Math.min(P.gauge, -100); floatText(P.x, P.y - P.h - 30, '花缚', '#ff8aa0', 38); } return true; } }
      // 形态二：t===1 那手换成血根汲（花开优先，照原来走）
      if (e._ph2 && e.turn % 4 === 1 && !e._r556bl) { const fl = H.addsAlive(b, e), bloom = (!e._bl1 && e.turn === 1) || (!e._bl2 && e._bl1 && e.hp < e.maxhp * .25);
        if (!(bloom && fl.length < 2)) { await drain(e, b, .5, () => H.aoe(e, b, '血根汲', 'fx3_burst_red', .75, '#ff3a4a')); return true; } }
    } catch (er) { console.warn('R556', er); }
    return orig.apply(this, arguments); };

  // 残忍形态：先用暗血色调顶着（R486 画本体时套滤镜 + 身后一圈翻涌的红光）
  window.R556 = { isBoss, isElite, JH, enterP3 };
})();
