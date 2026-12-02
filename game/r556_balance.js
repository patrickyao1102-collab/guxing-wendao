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
  const isElite = u => !!(u && !isBoss(u) && (u.elite || u._ny === 'meng_kui_shou' || u._ny === 'meng_pu_shou' || u.tier === 'purple' || /^精英/.test(u.name || '')));
  window.CTRL_RESIST = u => { try { if (!u || u.side === 'hero') return false; if (isBoss(u)) return true; if (isElite(u)) return Math.random() < .75; } catch (e) {} return false; };

  const JH = u => u && u._tw && u._tw.n === 1;
  // 第三阶段配音（小云雀 Seed Audio 1.5，挂绛蘅原配音当参考音，同一个声音、更阴冷凶厉）：文件 r473/vo/<键>.mp3
  const P3VO = ['jiangheng_p3_enter', 'jiangheng_qianren', 'jiangheng_charge_shixin', 'jiangheng_shixin', 'jiangheng_p3_drain', 'jh_p3_devour1', 'jh_p3_devour2', 'jh_p3_devour3', 'jh_p3_kill', 'jh_p3_survive', 'jh_p3_cut', 'jh_p3_weak', 'jh_p3_death', 'jiangheng_huafu', 'jiangheng_xuegenji', 'jiangheng_huanyao', 'jiangheng_mihuo', 'jiangheng_tunshi', 'jiangheng_zaisheng', 'jh_p3_sanzhu'];   // jh_p3_*：作者 12-02 22:38 定稿台词（狠厉、带重音），小云雀同音色
  const regVO = () => { try { if (window.R473 && R473.VO_HAVE) for (const k of P3VO) R473.VO_HAVE.add(k); } catch (e) {} };
  regVO(); window.addEventListener('load', regVO);
  // 作者 23:00：「配音赶来赶去……养我的花那句根本没出来」——每句配音记下要念多久，下一手出招前先等她念完（最多等 4.5 秒），不再一句顶一句
  const VOD = { jiangheng_p3_enter: 11.0, jiangheng_qianren: 2.9, jiangheng_charge_shixin: 3.5, jiangheng_shixin: 2.0, jiangheng_p3_drain: 3.6, jh_p3_devour1: 5.6, jh_p3_devour2: 4.4, jh_p3_devour3: 4.0, jh_p3_kill: 3.9, jh_p3_survive: 2.2, jh_p3_cut: 1.9, jh_p3_weak: 3.6, jh_p3_death: 4.2, jiangheng_huafu: 3.4, jiangheng_xuegenji: 3.4, jiangheng_huanyao: 4.6, jiangheng_mihuo: 4.8, jiangheng_tunshi: 4.8, jiangheng_zaisheng: 3.0, jh_p3_sanzhu: 3.8 };
  let VOB = 0; const voIdle = async (cap = 4500) => { const w = Math.min(cap, VOB - performance.now()); if (w > 0) await sleep(w); };
  const VO = k => { try { VOB = Math.max(VOB, performance.now() + (VOD[k] || 0) * 1000); window.R473 && R473.vo && R473.vo(k); } catch (e) {} };
  // 两招音效（小云雀 Seed Audio 1.0 出的，r481/sfx/jh_p3_qianren / jh_p3_shixin）：交给 R474SND 播（静音、关音效时它自己不放）
  const SFX = k => { try { const S5 = window.R474SND; if (!S5) return; S5.map[k] = S5.map[k] || 'r481/sfx/' + k + '.mp3'; S5.play(k); } catch (e) {} };
  // ② 开打时：血 ×1.5、速度 +2
  startBattle = (o => function (cfg) { try { for (const u of (cfg && cfg.enemies) || []) if (JH(u) && !u._r556) { u._r556 = 1; u.maxhp = Math.round(u.maxhp * 2.2); u.hp = u.maxhp;   /* 作者 12-03 03:25：三个阶段都太快 */ u.spd = (u.spd || 10) + 2; u.atk = Math.round(u.atk * 1.5); /* 作者 12-03：有来有回——她一下要打掉一人约两成血 */ setTimeout(() => { try { window.R486HZ && R486HZ.p3load && R486HZ.p3load(); } catch (er) {} }, 8000); } } catch (e) {} return o.apply(this, arguments); })(startBattle);

  const alive = b => b.heroes.filter(u => u.alive);
  const sumHp = b => b.heroes.reduce((s, u) => s + (u.alive ? u.hp : 0), 0);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  // 打出多少就按比例吸回来
  async function drain(e, b, k, fn, capK = 1) { const h0 = sumHp(b); const r = await fn(); const dealt = Math.max(0, h0 - sumHp(b));
    let heal = Math.round(dealt * k); if (e._p3) { heal = Math.min(heal, Math.round(e.maxhp * .06), Math.max(0, Math.round(e.maxhp * .35) - (e._p3heal || 0))); e._p3heal = (e._p3heal || 0) + heal; }
    heal = Math.min(heal * capK, e.maxhp - e.hp); if (heal > 0 && e.alive) { e.hp += heal; floatText(e.x, e.y - e.h * .85, '吸血 +' + heal, '#ff4a5a', 46); try { playSnd('sfx_heal', .6); } catch (er) {} await sleep(350); } return r; }

  // ⑦ 作者 12-03 03:07：「场内如果没有清除他召唤的小怪，他自身受到免伤效果百分之六十」——二阶段（花冢）只要她召出来的小怪还有活着的，她挨的伤害只吃四成
  applyDamage = (o => function (t, d) { try { if (JH(t) && t._ph2 && !t._p3 && t.alive && d > 0 && typeof battle !== 'undefined' && battle && battle.enemies.some(u => u !== t && u.alive && u._add === t._id)) {
        arguments[1] = Math.max(1, Math.round(d * .4)); const n = performance.now(); if (!t._guardT || n - t._guardT > 2500) { t._guardT = n; floatText(t.x + 40, t.y - t.h * .95, '梦仆护主 · 免伤六成', '#ffb0c0', 30); } } } catch (e) {} return o.apply(this, arguments); })(applyDamage);
  // ⑧ 作者 12-03 03:25：她召出来的小怪比平时脆——挨打多吃三成（易伤）
  applyDamage = (o => function (t, d) { try { if (t && t.side === 'enemy' && t._add && t.alive && d > 0) arguments[1] = Math.round(d * 1.3); } catch (e) {} return o.apply(this, arguments); })(applyDamage);
  // ⑨ 二阶段：梦傀首领、梦仆首领都活着时，她的血掉不到三成以下（到她的回合就「吞噬双首」）
  const shou = (b, e) => (b.enemies || []).filter(u => u.alive && u._add === e._id && (u._ny === 'meng_kui_shou' || u._ny === 'meng_pu_shou'));
  const bothShou = (b, e) => { const L = shou(b, e); return L.some(u => u._ny === 'meng_kui_shou') && L.some(u => u._ny === 'meng_pu_shou'); };
  applyDamage = (o => function (t, d) { try { if (JH(t) && t._ph2 && !t._p3 && t.alive && typeof battle !== 'undefined' && battle && bothShou(battle, t)) { const lim = Math.round(t.maxhp * .3); if (t.hp - d < lim) { arguments[1] = Math.max(0, t.hp - lim); t._absorbGo = 1; } } } catch (e) {} return o.apply(this, arguments); })(applyDamage);
  // ④ 一成血：先停在一成，下一手变
  applyDamage = (o => function (t, d) { try { if (JH(t) && t._ph2 && !t._p3 && !t._p3go && t.alive) { const lim = Math.round(t.maxhp * .1); if (t.hp - d < lim) { arguments[1] = Math.max(0, t.hp - lim); t._p3go = 1; t.gauge = 999; } } } catch (e) {} return o.apply(this, arguments); })(applyDamage);

  // 残忍形态被打死：先喊最后一句（之后 r473 的收场对话照旧）
  applyDamage = (o => function (t) { const was = t && t.alive; const r = o.apply(this, arguments); try { if (was && JH(t) && !t.alive) { if (t._p3 && !t._p3dead) { t._p3dead = 1; VO('jh_p3_death'); SFX('jh_p3death'); }   // 她一死，召出来的梦仆一起枯倒（不然战斗还得接着打小怪）
          try { const b = typeof battle !== 'undefined' && battle; if (b) for (const u of b.enemies) if (u !== t && u.alive) { u.hp = 0; u.alive = false; try { particleBurst(u.x, u.y - u.h / 2, 30, ['#ff4a5a', '#3a0a10', '#fff'], 260, .9, 6, -40); } catch (er) {} floatText(u.x, u.y - u.h - 20, '枯萎', '#c8a0a0', 34); } } catch (er) {} } } catch (e) {} return r; })(applyDamage);
  async function enterP3(e, b) { try { window.R486HZ && R486HZ.p3load && R486HZ.p3load(); } catch (er) {} e._p3 = 1; e._p3go = 0; e._cap = 6; e._p3k = 0; world && (S.shake = 26); S.flash = .7; S.flashColor = '#5a0010';
    try { playSnd('sfx_ult', .9); } catch (er) {} bgmP3();
    VO('jiangheng_p3_enter');   // 开头两声笑（作者 23:02：笑得更狂妄）+ 狠话；前面 1.75 秒倒吸气，正好压在变身里
    // R559 降临：7 秒逐帧变身（死寂→枯焚→结萼→拔枝悬魂→睁眼噬心→降临），第 140 帧黑瓣扫屏时打出「残花 · 噬心」；没下完就直接换形态
    let played = false; try { played = window.R486HZ && R486HZ.playP3Turn && await R486HZ.playP3Turn(e, b, 2.5, t0 => { setTimeout(() => { H.big('残花 · 噬心', '#ff2a3a', 76); S.shake = 18; }, 140 / 24 * 1000); setTimeout(() => { S.flash = .5; S.flashColor = '#7a0010'; }, 143 / 24 * 1000); }); } catch (er) {}
    if (!played) { H.big('残花 · 噬心', '#ff2a3a', 76); await sleep(900); }

    try { await say('绛蘅', '……都要醒？好，那就一个都别走——你们的血，正好养我的花。'); } catch (er) {}
    e.atk = Math.round(e.atk * 1.25); e.atk0p3 = e.atk; e.spd = (e.spd || 10) + 3; e.def = Math.round((e.def || 0) * 1.1);
    floatText(e.x, e.y - e.h * .9, '攻击↑ 速度↑ 吸血↑', '#ff7a8a', 38); await sleep(500);
    try { await narr('枝上吊着六个人——她每吞一个，就更强一分。趁她还没吞完，把怒气攒起来。'); } catch (er) {} }

  // R558 到了：两招用 Codex 画的整屏特效（千刃血华五刀落在第 6/8/10/12/14 帧，噬心在第 12 帧抽心）；没到就退回原来借花刃的打法
  const HZ = () => window.R486HZ && R486HZ.p3fx && R486HZ.M && R486HZ.M.fx.qianren && R486HZ.M.fx.shixin;
  const atT = async (t0, s) => { const w = t0 + s * 1000 - performance.now(); if (w > 0) await sleep(w); };
  function hit(e, P, mult) { let { d, crit } = dmgCalc(e, P, mult, .08); d = Math.round(d * H.guard(P)); applyDamage(P, d, crit); return d; }
  async function drainN(e, dealt, k, quiet) { if (e._weak) return; let heal = Math.round(dealt * k); heal = Math.min(heal, Math.round(e.maxhp * .06), Math.max(0, Math.round(e.maxhp * .35) - (e._p3heal || 0))); e._p3heal = (e._p3heal || 0) + heal;
    heal = Math.min(heal, e.maxhp - e.hp); if (heal > 0 && e.alive) { if (!quiet && (e._p3dv = (e._p3dv || 0) + 1) % 2 === 1) setTimeout(() => VO('jiangheng_p3_drain'), 250); e.hp += heal; floatText(e.x, e.y - e.h * .85, '吸血 +' + heal, '#ff4a5a', 46); try { playSnd('sfx_heal', .6); } catch (er) {} await sleep(350); } }
  // ⑤ 作者 12-02 22:03/22:04：「终帧之后进入战斗也应该是动态模式，人是晃的；攻击是抽取一个人的肉体，枯萎，然后发动大招直接秒杀一个人。
  //    如果装备足够好，或者防御足够高，可以抗住。10% 血就等于是玩家要提前开始攒大招了。」
  //   「吞噬树枝上的人，那个人会特别痛苦。树枝上的人吞噬完毕，boss 还没死，就会进入虚弱状态。一般玩家都扛不住……防御装备特别好，没准就会遇到这种情况。」
  //   每回合两手：第一手必是「噬枝」——吞一个枝上的人（回 3% 血、攻击 +6%，叠满 6 层）；
  //   第二手轮着来：千刃血华 → 噬心·锁定（盯上血最多的人，中间留玩家一回合）→ 噬心（秒杀：按目标气血算，防御越高伤得越少，护体罩挡不住，格挡只减两成）。
  //   六个人吞完她还活着 → 「枯萎·虚弱」：攻防减半、慢下来、不再吸血、每回合只出一手。
  const narr = async t => { try { toast(t, 2800); } catch (e) {} await sleep(1200); };
  // 枝上六人被吞时的惨叫（小云雀，六个不同的人声）：单独一条声道，不跟绛蘅的配音抢；静音 / 关配音时不放
  let SCR = null; const scream = k => { try { if (typeof AUD !== 'undefined' && (AUD.muted || !AUD.mode)) return; try { if (localStorage.getItem('r227_vo_off') === '1') return; } catch (e) {} if (SCR) SCR.pause(); SCR = new Audio('r473/vo/jh_cap' + (k + 1) + '.mp3?v=1'); SCR.volume = .9; SCR.play().catch(() => {}); } catch (e) {} };
  const CAPN = ['老翁', '挑夫', '书生', '茶衣妇人', '蓝衣女修', '药铺学徒'];
  async function devour(e, b) { await voIdle(); const k = 6 - e._cap; e._cap--; e._p3k = k + 1;
    H.big('噬枝', '#ff2a3a', 62); SFX('jh_shizhi'); if (k % 2 === 0) setTimeout(() => VO('jh_p3_devour' + (k / 2 % 3 + 1)), 900); try { playSnd('sfx_ult', .5); } catch (er) {}
    try { if (window.R486HZ && R486HZ.devour) await R486HZ.devour(e, k); else { S.flash = .35; S.flashColor = '#5a0010'; S.shake = 12; await sleep(900); } } catch (er) {}
    floatText(e.x + 90, e.y - e.h * .55, '枝上的' + CAPN[k] + '被吸干了', '#e8b0a8', 30);
    const heal = Math.min(Math.round(e.maxhp * .03), e.maxhp - e.hp); if (heal > 0) { e.hp += heal; floatText(e.x, e.y - e.h * .85, '噬枝 +' + heal, '#ff4a5a', 46); }
    e.atk = Math.round(e.atk0p3 * (1 + .06 * e._p3k));
    floatText(e.x, e.y - e.h, '剩 ' + e._cap + ' 人', '#ff9aa0', 34); await sleep(700);
    }
  async function weaken(e, b) { await voIdle(); e._weak = 1; e.atk = Math.round(e.atk * .5); e.def = Math.round((e.def || 0) * .5); e.spd = Math.max(4, (e.spd || 10) - 5);
    S.flash = .4; S.flashColor = '#222'; H.big('枯萎 · 虚弱', '#9a8a8a', 64); SFX('jh_weak'); VO('jh_p3_weak'); try { window.R486HZ && R486HZ.weak && R486HZ.weak(e); } catch (er) {}
    floatText(e.x, e.y - e.h * .9, '攻击↓ 防御↓ 速度↓ 不再吸血', '#c8c0c0', 34); await sleep(600);
    await sleep(2600); }   // 「……不够……还不够……」由配音念（不再弹对话框）
  const QIANREN = async (e, b) => { await voIdle(); H.big('千刃血华', '#ff2a3a', 70); VO('jiangheng_qianren');
      if (HZ()) { SFX('jh_p3_qianren'); const t0 = performance.now(), X = await R486HZ.p3fx(e, 'qianren'); if (X) { let dealt = 0; for (const f of [6, 8, 10, 12, 14]) { await atT(t0, (f - 1) / 24 + .05); const hs = alive(b); if (!hs.length) break; dealt += hit(e, pick(hs), .42); try { playSnd('sfx_hit_heavy', .7); } catch (er) {} S.shake = 9; }
          await atT(t0, X.idleT); await drainN(e, dealt, .6); return; } }
      await sleep(450); for (let i = 0; i < 5; i++) { const hs = alive(b); if (!hs.length) break; await drain(e, b, .6, () => H.strike(e, b, pick(hs), null, .42, 'fx3_slash_gold')); S.shake = 10; } };
  // 噬心·锁定：先盯上人，她蓄力；这一手不打人——留给玩家一回合（攒满怒气的大招、或者硬扛）
  const LOCK = async (e, b) => { await voIdle(); const hs = alive(b); if (!hs.length) return; const P = hs.slice().sort((a, c) => c.hp - a.hp)[0]; e._mark = P;
      e._charge = '噬心'; e.pose = null; e._va = null; SFX('jh_lock'); try { e._lockOff && e._lockOff(); e._lockOff = window.R486HZ && R486HZ.lock61 ? R486HZ.lock61(P) : null; } catch (er) {} try { playSnd('sfx_charge'); } catch (er) {} VO('jiangheng_charge_shixin'); H.big('噬心 · 锁定', '#ff2a3a', 56); floatText(P.x, P.y - P.h - 40, '被盯上了', '#ff4a5a', 40); S.flash = .25; S.flashColor = '#5a0010';
      floatText(e.x + 60, e.y - e.h * .9, '把你的心……给我。', '#ff8a9a', 30); await sleep(1700);
      try { await narr('她盯上了' + (P.name || '一人') + '——下一手就是噬心：攒好的大招现在放，或者用撼山、缚打断她。'); } catch (er) {} };
  // 秒杀伤害：目标气血上限 ×1.4，防御 30 以上按 50/(50+1.5×超出) 递减（防御 60 约剩 0.74 倍，扛得住；防御 100 约 0.45 倍）；正常打出来更高就按正常
  function lethal(e, P) { const r = 1.4 * 50 / (50 + Math.max(0, (P.def || 0) - 30) * 1.5); let d = Math.round(Math.max(P.maxhp * r, dmgCalc(e, P, 2.2, 0).d));
    const g = H.guard(P); if (g < 1) d = Math.round(d * .8); return d; }
  const SHIXIN = async (e, b) => { await voIdle(); let P = e._mark; e._mark = null;
      if (!e._charge) { try { e._lockOff && e._lockOff(); } catch (er) {} e._lockOff = null; floatText(e.x, e.y - e.h * .9, '噬心被打断', '#ffe27a', 44); VO('jh_p3_cut'); try { await narr('蓄力被打断——这一手噬心落空了。'); } catch (er) {} return; }   // 撼山 / 缚 能把蓄力打断（r370 的 _charge）
      e._charge = null; try { e._lockOff && e._lockOff(); } catch (er) {} e._lockOff = null;
      // R561 血柱：第 22 帧砸下＝命中，第 40 帧心飞到树的心核＝吸血
      if (window.R486HZ && R486HZ.r561ok && R486HZ.r561ok()) { H.big('噬心', '#ff2a3a', 76); VO('jiangheng_shixin'); SFX('jh_pillar'); const t0 = performance.now(), X = R486HZ.blood61(P);
        if (X) { await atT(t0, X.hitT); S.flash = .7; S.flashColor = '#ff1a2a'; S.shake = 18; try { playSnd('sfx_hit_heavy', 1); } catch (er) {} const d = P.alive ? lethal(e, P) : 0; if (d) applyDamage(P, d, false, { pierce: true }); setTimeout(() => VO(P.alive ? 'jh_p3_survive' : 'jh_p3_kill'), 900); if (P.alive) floatText(P.x, P.y - P.h - 60, '扛住了', '#9fd3ff', 44);
          await atT(t0, X.heartT); S.shake = 10; await drainN(e, d, 1, true); await atT(t0, X.dur); return; } }
      if (!P || !P.alive) { const hs = alive(b); if (!hs.length) return; P = hs.slice().sort((a, c) => c.hp - a.hp)[0]; }
      const k6 = async () => { try { if (window.R486HZ && R486HZ.kill6 && R486HZ.kill6(P)) await sleep(8 / 24 * 1000); } catch (er) {} };   // R560 kill：第 8 帧血刺贯胸，伤害落在那一帧
      const go = () => { const d = P.alive ? lethal(e, P) : 0; if (d) applyDamage(P, d, false, { pierce: true }); setTimeout(() => VO(P.alive ? 'jh_p3_survive' : 'jh_p3_kill'), 700); return d; };
      if (HZ()) { H.big('噬心', '#ff2a3a', 76); VO('jiangheng_shixin'); SFX('jh_p3_shixin'); const t0 = performance.now(), X = await R486HZ.p3fx(e, 'shixin'); if (X) { await atT(t0, Math.max(0, X.hitT + .05 - 8 / 24)); await k6(); S.flash = .6; S.flashColor = '#8a0012'; const d = go(); S.shake = 26; if (P.alive) floatText(P.x, P.y - P.h - 60, '扛住了', '#9fd3ff', 44); await atT(t0, X.idleT); await drainN(e, d, 1, true); return; } }
      H.big('噬心', '#ff2a3a', 76); await sleep(500); await k6(); S.flash = .6; S.flashColor = '#8a0012'; const d = go(); S.shake = 26; if (P.alive) floatText(P.x, P.y - P.h - 60, '扛住了', '#9fd3ff', 44); await sleep(600); await drainN(e, d, 1, true); };
  // 作者 12-03 03:27：最后一个血囊没了还没死——虚弱之前同时放三道噬心（场上几个人就几道），扛不住就全倒
  async function sanzhu(e, b) { const hs = alive(b); if (!hs.length) return; H.big('噬心 · 三柱', '#ff1a2a', 80); VO('jh_p3_sanzhu'); SFX('jh_pillar'); await sleep(1000);
    const t0 = performance.now(); let X = null; for (const P of hs) { try { const x = window.R486HZ && R486HZ.blood61 && R486HZ.blood61(P); if (x) X = x; } catch (er) {} }
    await atT(t0, X ? X.hitT : .5); S.flash = .8; S.flashColor = '#ff1a2a'; S.shake = 30; let tot = 0;
    for (const P of hs) { if (!P.alive) continue; const d = lethal(e, P); applyDamage(P, d, false, { pierce: true }); tot += d; if (P.alive) floatText(P.x, P.y - P.h - 60, '扛住了', '#9fd3ff', 44); }
    await atT(t0, X ? X.dur : 1.5); }
  const WEAKHIT = async (e, b) => { await voIdle(); const hs = alive(b); if (!hs.length) return; await H.strike(e, b, pick(hs), '残瓣', .7, 'fx3_slash_gold'); };

  // ⑥ 配乐（作者 12-03 00:11：「P2 开始放 boss 战音乐，P3 你想想有没有更加激情的」）：
  //   一阶段照平时的战斗曲；一转二那一手切首领战曲；进三阶段切小云雀新出的决战曲《残花·噬心》（r556/p3_bgm.mp3，没有就留着首领战曲）
  try { if (window.BGM_LIB && BGM_LIB.tracks) BGM_LIB.tracks.lib_r556_p3 = { no: '决01', name: '绛蘅 · 残花噬心（三阶段决战）', group: BGM_LIB.groups && BGM_LIB.groups[0] || '', kind: 'bgm', file: 'r556/p3_bgm.mp3', vol: .8, desc: '小云雀 Seed Audio 1.0 · 竹笛二胡齐奏主旋律、战鼓琵琶扫弦，150 拍，燃', dur: 110 }; } catch (e) {}
  // 作者 12-03 01:37：「P2 身体还是横向的太大了，梦仆梦傀根本看不清」——她召出来的小怪不再塞在花冢身上，站到她身前、离我方近一点的空地
  const JSLOT = [[690, 625], [700, 455], [640, 540], [760, 545]];
  try { const s0 = H.summon; H.summon = function (b, e) { if (JH(e)) { const y0 = e._yw; e._yw = Object.assign({}, y0 || {}, { sslots: JSLOT }); try { return s0.apply(this, arguments); } finally { e._yw = y0; } } return s0.apply(this, arguments); }; } catch (e) {}
  const bgmP2 = e => { if (e._bgm2) return; e._bgm2 = 1; try { bgmBoss(); } catch (er) {} try { window.R486HZ && R486HZ.p3load && R486HZ.p3load(); } catch (er) {} };   // 进二阶段就开始下三阶段的图和千刃 / 噬心特效
  const bgmP3 = () => { try { window.BGM29 && BGM29.audition && BGM29.audition('lib_r556_p3'); } catch (er) {} };
  startBattle = (o => function (cfg) { const r = o.apply(this, arguments); try { if ((cfg && cfg.enemies || []).some(JH)) setTimeout(() => { try { playBgm('bgm_battle', true); } catch (er) {} }, 60); } catch (e) {} return r; })(startBattle);
  // 迷惑：她指尖一缕梦丝落在我方一人头上，那人转身用自己的招打队友（R563 特效到了换成正式的）
  const SKN = { b_yegx: '贪狼剑意 · 追魂', b_yunting: '强攻', b_linxue: '点星', b_shenle: '仙音镇魂' };
  async function mihuo(e, b, A, V) { H.big('迷惑', '#ff9ac0', 64); VO('jiangheng_mihuo'); SFX('jh_lock'); await sleep(900);
    floatText(A.x, A.y - A.h - 40, '被迷惑', '#ff9ac0', 40); try { particleBurst(A.x, A.y - A.h * .9, 24, ['#ffb0d0', '#ff6a9a', '#fff'], 160, .9, 5, -30); } catch (er) {} await sleep(700);
    const x0 = A.x, y0 = A.y; try { await H.strike(A, b, V, SKN[A.key] || '反戈', 1.35, 'fx3_slash_gold'); } catch (er) { const { d } = dmgCalc(A, V, 1.35, 0); applyDamage(V, d, false); }
    A.x = x0; A.y = y0; A.pose = null; floatText(A.x, A.y - A.h - 40, '清醒了', '#e8e0f0', 32); await sleep(300); }
  // 二阶段补小怪：两只一波，场上最多四只
  async function waveP2(e, b, kinds, name, vo) { H.big(name, '#ff4a5a', 64); VO(vo); try { playSnd('sfx_ult', .6); } catch (er) {} await sleep(600);
    const used = b.enemies.filter(x => x.alive).map(x => [x.x, x.y]);
    for (const k of kinds) { if (H.addsAlive(b, e).length >= 4) break; const sl = JSLOT.find(q => used.every(u => Math.hypot(u[0] - q[0], u[1] - q[1]) > 100)); if (!sl) break; used.push(sl);
      try { R474NY.load(k); } catch (er) {} const m = R474NY.make(k); m._add = e._id; const u = unit(Object.assign({ side: 'enemy' }, m)); u.x = sl[0]; u.y = sl[1]; u.gauge = 20;
      b.enemies.push(u); b.units.push(u); try { particleBurst(u.x, u.y - u.h / 2, 36, ['#ff4a5a', '#fff'], 320, .9, 7); } catch (er) {} if (k === 'meng_pu_shou') try { R474NY.mvo('mps_start'); } catch (er) {} await sleep(350); }
    await sleep(400); }
  // 吞噬双首：两只首领化成血流灌进她身上——攻击 +10%（十回合）、血回到四成、再召两只首领
  async function absorb(e, b) { const L = shou(b, e); H.big('吞噬 · 双首', '#ff2a3a', 70); VO('jiangheng_tunshi'); SFX('jh_shizhi'); await sleep(900);
    for (const u of L) { try { particleBurst(u.x, u.y - u.h / 2, 60, ['#ff2a3a', '#8a0012', '#ffb0b0'], 380, 1.1, 7, -60); } catch (er) {} u.hp = 0; u.alive = false; await sleep(400); }
    S.flash = .5; S.flashColor = '#7a0010'; S.shake = 20; try { playSnd('sfx_heal', .8); } catch (er) {}
    const to = Math.round(e.maxhp * .4); if (e.hp < to) { floatText(e.x, e.y - e.h * .85, '吞噬 +' + (to - e.hp), '#ff4a5a', 50); e.hp = to; }
    if (!(e._abBuff > 0)) { e._atkPre = e.atk; e.atk = Math.round(e.atk * 1.1); } e._abBuff = 10; floatText(e.x, e.y - e.h, '攻击↑ 十回合', '#ff7a8a', 36); await sleep(1000);
    await waveP2(e, b, ['meng_kui_shou', 'meng_pu_shou'], '再生 · 双首', 'jiangheng_zaisheng'); }
  // 二阶段的首领战曲从高潮（第 44 秒，鼓点和唢呐全上）开始放
  const bgmBoss = () => { try { if (window.BGM29 && BGM29.play) { BGM29.play('lib_nk2', { at: 44.22, fin: .4, fout: .6 }); let n = 0; const id = setInterval(() => { try { const a = AUD.bgm && AUD.bgm.a; if (++n > 60) return clearInterval(id); if (a && a.readyState >= 1) { if (a.currentTime < 43) a.currentTime = 44.22; clearInterval(id); } } catch (er) { clearInterval(id); } }, 100); } else playBgm('bgm_boss', true); } catch (er) {} };
  const orig = AI.tw_bianhua;
  AI.tw_bianhua = async function (e, b) {
    try { if (JH(e) && (e._turnNow || e._ph2)) bgmP2(e); } catch (er) {}
    try {
      // ===== 作者 12-03 03:25 新打法 =====
      // 一阶段（花中人）：六手一轮——花缚 / 唤妖（召两只花下小妖：花魇、花缚石狻猊、血蝶魂，场上最多四只）/ 原招 / 迷惑（操控我方一人用他的招打队友）/ 原招 / 原招
      if (!e._ph2 && !e._turnNow) { const t = e.turn % 6, hs = alive(b);
        if (t === 2 && H.addsAlive(b, e).length < 3) { H.big('唤妖', '#ff7a8a', 64); VO('jiangheng_huanyao'); try { playSnd('sfx_ult', .5); } catch (er) {} await sleep(700); const pool = ['tw_huayan', 'tw_shini', 'tw_xuedie'].filter(k => typeof MOB_DB !== 'undefined' && MOB_DB[k]); H.summon(b, e, [pick(pool), pick(pool)].slice(0, 4 - H.addsAlive(b, e).length)); await sleep(500); return true; }
        if (t === 4 && hs.length >= 2) { const A = pick(hs), V = pick(hs.filter(x => x !== A)); await mihuo(e, b, A, V); return true; } }
      // 二阶段（花冢）：一进来就召梦傀 + 梦仆；之后每三手补两只（场上最多四只），第二波必定是梦傀首领 + 梦仆首领
      if (e._ph2 && !e._p3 && !e._p3go) { e._bl1 = e._bl2 = 1; e._p2n = (e._p2n || 0) + 1;
        if (e._absorbGo || (e.hp <= e.maxhp * .305 && bothShou(b, e))) { e._absorbGo = 0; await absorb(e, b); return true; }
        if (e._abBuff > 0 && --e._abBuff === 0) { e.atk = e._atkPre || e.atk; floatText(e.x, e.y - e.h, '血光散去', '#d8b0b8', 30); }
        const nAdd = H.addsAlive(b, e).length;
        if (e._p2n === 1 || ((e._p2n - 1) % 3 === 0 && nAdd <= 2)) { const elite = !e._shou1 && e._p2n > 1; if (elite) e._shou1 = 1;
          await waveP2(e, b, elite ? ['meng_kui_shou', 'meng_pu_shou'] : ['meng_kui', 'meng_pu'], elite ? '花开 · 双首' : '花开', elite ? 'jiangheng_zaisheng' : 'jiangheng_huanyao'); return true; } }
      // 第三阶段
      if (e._ph2 && (e._p3go || e._p3)) { if (!e._p3) await enterP3(e, b);
        if (e._weak) { await WEAKHIT(e, b); return true; }
        if (e._cap > 0) { await devour(e, b); await sleep(900); }
        // 作者 12-03 00:14：「吸收一个，开始蓄力，也会释放攻击；吸收第二个，开始释放大招」——两回合一轮：
        //   单数回合：噬枝 → 千刃血华 → 噬心·锁定（开始蓄力，盯上一人）；双数回合：噬枝 → 噬心（被撼山 / 缚打断就落空，下回合重来）
        if (e.alive && alive(b).length) { if (e._mark) await SHIXIN(e, b); else { await QIANREN(e, b); await sleep(700); if (e.alive && alive(b).length) await LOCK(e, b); } }
        if (!e._cap && e.alive && !e._weak) { await sleep(500); await sanzhu(e, b); if (e.alive) await weaken(e, b); }   // 最后一个人的血撑完这一手，她才垮
        return true; }
      // 形态一：t===1 那手换成花缚
      if (!e._ph2 && !e._turnNow && e.turn % 4 === 1) { const hs = alive(b); if (hs.length) { const P = pick(hs);
          VO('jiangheng_huafu'); SFX('jh_huafu'); await H.strike(e, b, P, '花缚', .8, 'fx3_slash_gold');
          if (P.alive) { P.gauge = Math.min(P.gauge, -100); floatText(P.x, P.y - P.h - 30, '花缚', '#ff8aa0', 38); } return true; } }
      // 形态二第二次花开（血剩四成）：召出两只精英——梦傀首，和梦仆首（R562 美术到了才出，没到先出梦仆）
      if (e._ph2 && !e._p3 && e._bl1 && !e._bl2 && e.hp < e.maxhp * .4 && window.R474NY && R474NY.make) { const fl = H.addsAlive(b, e);   // 二阶段掉到四成：两只精英一定出（前一波小怪还在也出，最多同时四只）
        if (fl.length < 3) { e._bl2 = 1; H.big('花开 · 双首', '#ff4a5a', 64); try { playSnd('sfx_ult', .6); } catch (er) {} await sleep(500);
          const kinds = ['meng_kui_shou', (R474NY.KINDS || []).includes('meng_pu_shou') ? 'meng_pu_shou' : 'meng_pu'];
          const slots = JSLOT, used = b.enemies.filter(x => x.alive).map(x => [x.x, x.y]);
          for (const k of kinds) { const sl = slots.find(q => used.every(u => Math.hypot(u[0] - q[0], u[1] - q[1]) > 110)); if (!sl) break; used.push(sl);
            try { R474NY.load(k); } catch (er) {} const m = R474NY.make(k); m._add = e._id; const u = unit(Object.assign({ side: 'enemy' }, m)); u.x = sl[0]; u.y = sl[1]; u.gauge = 20;
            b.enemies.push(u); b.units.push(u); try { particleBurst(u.x, u.y - u.h / 2, 36, ['#ff4a5a', '#fff'], 320, .9, 7); } catch (er) {} if (k === 'meng_pu_shou') try { R474NY.mvo('mps_start'); } catch (er) {} await sleep(300); }
          await sleep(400); return true; } }
      // 形态二：t===1 那手换成血根汲（花开优先，照原来走）
      if (e._ph2 && e.turn % 4 === 1 && !e._r556bl) { const fl = H.addsAlive(b, e), bloom = (!e._bl1 && e.turn === 1) || (!e._bl2 && e._bl1 && e.hp < e.maxhp * .25);
        if (!(bloom && fl.length < 2)) { VO('jiangheng_xuegenji'); SFX('jh_xuegenji'); await drain(e, b, .5, () => H.aoe(e, b, '血根汲', 'fx3_burst_red', .75, '#ff3a4a')); return true; } }
    } catch (er) { console.warn('R556', er); }
    return orig.apply(this, arguments); };

  // 残忍形态：先用暗血色调顶着（R486 画本体时套滤镜 + 身后一圈翻涌的红光）
  window.R556 = { isBoss, isElite, JH, enterP3, devour, weaken, lethal, scream };
})();
