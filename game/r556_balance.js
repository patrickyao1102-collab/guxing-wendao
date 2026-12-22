// ================= R556 · 一层首领绛蘅难度与三阶段 + 控制抗性（作者 12-02，只进测试版）=================
// 作者原话：「淋雪的冰封对 BOSS 应该是无效的……对精英怪的话，冰冻也是大幅概率降低的。不然……BOSS 几乎不放技能」
//          「人物行动速度也太快了，一下就把 BOSS 打死了，一点难度都没有」
//          「P 一 P 二还得加技能，最后一个 P 三阶段百分之十的血的时候，吸血要大幅度增加……攻击要更加绚丽残忍……P 三有个残忍形态」
//
// ① 控制抗性（冰封、眩晕都走 SK4 的 immune，index.html 里留了 CTRL_RESIST 挂点）：首领一律免疫；精英 75% 抵抗。
// ② R855 绛蘅的开战属性统一见 r421_tower。
// ③ 新招：
//    形态一（花中人）加「花缚」——花根从地下缠住一人：伤害 0.8，被缚的人下一轮动不了。四手一轮：花刃 / 花缚 / 花刃 / 入梦蓄力→入梦。
//    形态二（花冢）加「血根汲」——血根扎进全队，按打出伤害的一半回血。五手一轮：刀瓣 / 血根汲 / 刀瓣 / 花葬蓄力→花葬（花开照旧穿插）。
// ④ 第三阶段「残花 · 噬心」：形态二血掉到一成半时触发（一下打穿也会先停在一成半，让她变；R712 12-11 由一成改一成半）。
//    全身转成暗血色、红光翻涌；攻击 +25%、速度 +3；每回合出手两次；所有伤害按 60% 吸回（每回合最多回 6% 血，整个阶段最多回 35%）。
//    两个新招轮着放：「千刃血华」——花刃连斩全队五刀；「噬心」——专挑血最多的人，2.2 倍伤害，吸满。
//    （残忍形态的正式美术之后让 Codex 画；现在先用定稿花冢加暗血色调和红光顶着。）
(function () {
  const AI = window.R370_AI, H = window.R370_H; if (!AI || !H || !AI.tw_bianhua) return;
  const isBoss = u => !!(u && (u.boss || u._tw));
  const isElite = u => !!(u && !isBoss(u) && (u.elite || u._ny === 'meng_kui_shou' || u._ny === 'meng_pu_shou' || u.tier === 'purple' || /^精英/.test(u.name || '')));
  window.CTRL_RESIST = u => { try { if (!u || u.side === 'hero') return false; if (isBoss(u)) return true; if (isElite(u)) return Math.random() < .75; if (u.r855Resist) return Math.random() < u.r855Resist; } catch (e) {} return false; };

  const JH = u => u && u._tw && u._tw.n === 1;
  // 第三阶段配音（小云雀 Seed Audio 1.5，挂绛蘅原配音当参考音，同一个声音、更阴冷凶厉）：文件 r473/vo/<键>.mp3
  const P3VO = ['jiangheng_p3_enter', 'jh_p3_enter_laugh', 'jh_p3_enter_line', 'jiangheng_qianren', 'jiangheng_charge_shixin', 'jiangheng_shixin', 'jiangheng_p3_drain', 'jh_p3_devour1', 'jh_p3_devour2', 'jh_p3_devour3', 'jh_p3_kill', 'jh_p3_survive', 'jh_p3_cut', 'jh_p3_weak', 'jh_p3_death', 'jiangheng_huafu', 'jiangheng_xuegenji', 'jiangheng_huanyao', 'jiangheng_mihuo', 'jiangheng_tunshi', 'jiangheng_zaisheng', 'jh_p3_sanzhu'];   // jh_p3_*：作者 12-02 22:38 定稿台词（狠厉、带重音），小云雀同音色
  const regVO = () => { try { if (window.R473 && R473.VO_HAVE) for (const k of P3VO) R473.VO_HAVE.add(k); } catch (e) {} };
  regVO(); window.addEventListener('load', regVO);
  // 作者 23:00：「配音赶来赶去……养我的花那句根本没出来」——每句配音记下要念多久，下一手出招前先等她念完（最多等 4.5 秒），不再一句顶一句
  const VOD = { jiangheng_p3_enter: 11.0, jh_p3_enter_laugh: 4.7, jh_p3_enter_line: 8.9, jiangheng_qianren: 2.9, jiangheng_charge_shixin: 3.5, jiangheng_shixin: 2.0, jiangheng_p3_drain: 3.6, jh_p3_devour1: 5.6, jh_p3_devour2: 4.4, jh_p3_devour3: 4.0, jh_p3_kill: 3.9, jh_p3_survive: 2.2, jh_p3_cut: 1.9, jh_p3_weak: 3.6, jh_p3_death: 4.2, jiangheng_huafu: 3.4, jiangheng_xuegenji: 3.4, jiangheng_huanyao: 4.6, jiangheng_mihuo: 4.8, jiangheng_tunshi: 4.8, jiangheng_zaisheng: 3.0, jh_p3_sanzhu: 3.8 };
  let VOB = 0; const voIdle = async (cap = 4500) => { const w = Math.min(cap, VOB - performance.now()); if (w > 0) await sleep(w); };
  const VO = k => { try { VOB = Math.max(VOB, performance.now() + (VOD[k] || 0) * 1000); window.R473 && R473.vo && R473.vo(k); } catch (e) {} };
  // 两招音效（小云雀 Seed Audio 1.0 出的，r481/sfx/jh_p3_qianren / jh_p3_shixin）：交给 R474SND 播（静音、关音效时它自己不放）
  const SFX = k => { try { const S5 = window.R474SND; if (!S5) return; S5.map[k] = S5.map[k] || 'r481/sfx/' + k + '.mp3'; S5.play(k); } catch (e) {} };
  // R855 · 本体统一由 R421.makeBoss 建立，避免重复放大或换形时读回旧攻击。
  const alive = b => b.heroes.filter(u => u.alive);
  // R712（12-11 审计第 22 条，作者 12-03 傍晚定的三条，原来都没改）：进三阶段的血线 15%；两人队不放迷惑；每放一道噬心，她自己掉当前气血的三成
  const P3LINE = .15, DUO = b => ((b && b.heroes) || []).length <= 2;
  const selfCost = e => { try { if (!e || !e.alive || e._weak) return; const c = Math.round(e.hp * .3); if (c > 0 && e.hp - c >= 1) { e.hp -= c; floatText(e.x + 40, e.y - e.h * .75, '噬心自损 −' + c, '#ffb0b0', 36); } } catch (er) {} };
  const sumHp = b => b.heroes.reduce((s, u) => s + (u.alive ? u.hp : 0), 0);
  const pick = a => a[Math.floor(Math.random() * a.length)];
  // 打出多少就按比例吸回来
  async function drain(e, b, k, fn, capK = 1) { const h0 = sumHp(b); const r = await fn(); const dealt = Math.max(0, h0 - sumHp(b));
    let heal = Math.round(dealt * k); if (e._p3) { heal = Math.min(heal, Math.round(e.maxhp * .06), Math.max(0, Math.round(e.maxhp * .35) - (e._p3heal || 0))); e._p3heal = (e._p3heal || 0) + heal; }
    heal = Math.min(heal * capK, e.maxhp - e.hp); if (heal > 0 && e.alive) { e.hp += heal; floatText(e.x, e.y - e.h * .85, '吸血 +' + heal, '#ff4a5a', 46); try { playSnd('sfx_heal', .6); } catch (er) {} await sleep(350); } return r; }

  // ⑦ 作者 12-03 03:07：「场内如果没有清除他召唤的小怪，他自身受到免伤效果百分之六十」——二阶段（花冢）只要她召出来的小怪还有活着的，她挨的伤害只吃四成
  applyDamage = (o => function (t, d) { try { if (JH(t) && t._ph2 && !t._p3 && t.alive && d > 0 && typeof battle !== 'undefined' && battle && battle.enemies.some(u => u !== t && u.alive && u._add === t._id)) {
        /* 作者 12-03 03:58：每只活着的小怪免伤一成，四只封顶四成 */ const na = Math.min(4, battle.enemies.filter(u => u !== t && u.alive && u._add === t._id).length), CN = ['', '一', '二', '三', '四'];
        arguments[1] = Math.max(1, Math.round(d * (1 - .1 * na))); const n = performance.now(); if (!t._guardT || n - t._guardT > 2500 || t._guardN !== na) { t._guardT = n; t._guardN = na; floatText(t.x + 40, t.y - t.h * .95, '梦仆护主 · 免伤' + CN[na] + '成', '#ffb0c0', 30); } } } catch (e) {} return o.apply(this, arguments); })(applyDamage);
  // ⑧ 作者 12-03 03:25：她召出来的小怪比平时脆——挨打多吃三成（易伤）
  applyDamage = (o => function (t, d) { try { if (t && t.side === 'enemy' && t._add && t.alive && d > 0) arguments[1] = Math.round(d * 1.3); } catch (e) {} return o.apply(this, arguments); })(applyDamage);
  // ⑨ 二阶段：梦傀首领、梦仆首领都活着时，她的血掉不到三成以下（到她的回合就「吞噬双首」）
  const shou = (b, e) => (b.enemies || []).filter(u => u.alive && !u._solo && u._add === e._id && (u._ny === 'meng_kui_shou' || u._ny === 'meng_pu_shou'));
  const bothShou = (b, e) => { const L = shou(b, e); return L.some(u => u._ny === 'meng_kui_shou') && L.some(u => u._ny === 'meng_pu_shou'); };
  // 作者 12-03 17:57：一层机制精简——「双首都在时三成血吞首领、攻击 +1000%」先关掉，留给后面的精英 / 高难度版
  const ABSORB = false;
  applyDamage = (o => function (t, d) { try { if (ABSORB && JH(t) && t._ph2 && !t._p3 && t.alive && typeof battle !== 'undefined' && battle && bothShou(battle, t)) { const lim = Math.round(t.maxhp * .3); if (t.hp - d < lim) { arguments[1] = Math.max(0, t.hp - lim); t._absorbGo = 1; } } } catch (e) {} return o.apply(this, arguments); })(applyDamage);
  applyDamage = (o => function (t, d) { try { if (JH(t) && t._weak && t.alive && d > 0) arguments[1] = d * 10; } catch (e) {} return o.apply(this, arguments); })(applyDamage);   // 虚弱：受到伤害 ×10
  // ④ 一成血：先停在一成，下一手变
  applyDamage = (o => function (t, d) { try { if (JH(t) && t._ph2 && !t._p3 && !t._p3go && t.alive) { const lim = Math.round(t.maxhp * P3LINE) /* R712：作者 12-03 傍晚定的 15%，原来一直是一成 */; if (t.hp - d < lim) { arguments[1] = Math.max(0, t.hp - lim); t._p3go = 1; t.gauge = 999; } } } catch (e) {} return o.apply(this, arguments); })(applyDamage);

  // 残忍形态被打死：先喊最后一句（之后 r473 的收场对话照旧）
  applyDamage = (o => function (t) { const was = t && t.alive; const r = o.apply(this, arguments); try { if (was && JH(t) && !t.alive) { if (t._p3 && !t._p3dead) { t._p3dead = 1; VO('jh_p3_death'); SFX('jh_p3death'); }   // 她一死，召出来的梦仆一起枯倒（不然战斗还得接着打小怪）
          try { const b = typeof battle !== 'undefined' && battle; if (b) for (const u of b.enemies) if (u !== t && u.alive) { u.hp = 0; u.alive = false; try { particleBurst(u.x, u.y - u.h / 2, 30, ['#ff4a5a', '#3a0a10', '#fff'], 260, .9, 6, -40); } catch (er) {} floatText(u.x, u.y - u.h - 20, '枯萎', '#c8a0a0', 34); } } catch (er) {} } } catch (e) {} return r; })(applyDamage);
  const P3LINE_D = 6.6, P3SUB = [[0.1, '……都要醒？好，那就一个都别走——', 3.1], [3.4, '你们的血，正好养我的花。', 3.4, '#ff7a7a', 38]];
  async function enterP3(e, b) { try { window.R486HZ && R486HZ.p3load && R486HZ.p3load(); } catch (er) {} e._p3 = 1; e._p3go = 0; e._cap = 6; e._p3k = 0; world && (S.shake = 26); S.flash = .7; S.flashColor = '#5a0010';
    try { playSnd('sfx_ult', .9); } catch (er) {} try { P3LEAD = P3LEAD0 + ((window.R486HZ && R486HZ.p3K) ? R486HZ.p3K(e, b) * (R486HZ.absN ? R486HZ.absN() / 24 : 1) : 0);   /* R615：每段 4 秒 */ } catch (er) { P3LEAD = P3LEAD0; } bgmP3();
    // 作者 23:36 两版试听：一版（localStorage gx_p3vo=1）开场配音整句照旧在变身里念完；二版（作者 12-05 01:44 选定，默认）拆开——变身一开始只笑，吸完人、血苞炸开那一下才说「……都要醒？好，那就一个都别走——你们的血，正好养我的花。」
    const VO2 = (() => { try { return localStorage.getItem('gx_p3vo') !== '1' && (JHV > 0 || (window.R486HZ && R486HZ.holdBgm && R486HZ.holdBgm())); } catch (er) { return false; } })();
    VO(VO2 ? 'jh_p3_enter_laugh' : 'jiangheng_p3_enter');   // 开头两声笑（作者 23:02：笑得更狂妄）+ 狠话；前面 1.75 秒倒吸气，正好压在变身里
    // R559 降临：7 秒逐帧变身（死寂→枯焚→结萼→拔枝悬魂→睁眼噬心→降临），第 140 帧黑瓣扫屏时打出「残花 · 噬心」；没下完就直接换形态
    let played = false; try { played = window.R486HZ && R486HZ.playP3Turn && await R486HZ.playP3Turn(e, b, 2.5, t0 => { bgmP3sync(); const EY = (R486HZ.p3Eye && R486HZ.p3Eye(e)) || 140, HIT = 140 + ((R486HZ.absN && R486HZ.absN()) || 24) * (e._absK || 0);   // R613：F140 血苞炸开只震屏（画面本身已经炸满），F176 睁眼才打大字、红闪
      if (EY !== HIT) setTimeout(() => { S.shake = 22; }, HIT / 24 * 1000);
      if (VO2) setTimeout(() => { VO('jh_p3_enter_line'); if (JHV) { e._p3lineT = performance.now() / 1000; P3SUB.forEach(([t, x, life, col, sz]) => setTimeout(() => { try { floatText(e.x + 60, e.y - 430, x, col || '#ffd9c0', sz || 32, life); } catch (er) {} }, t * 1000)); } }, (HIT / 24 - .15) * 1000);
      setTimeout(() => { H.big('残花 · 噬心', '#ff2a3a', 76); S.shake = 18; }, EY / 24 * 1000); setTimeout(() => { S.flash = .5; S.flashColor = '#7a0010'; }, (EY + 3) / 24 * 1000); }); } catch (er) {}
    if (!played) { if (VO2) VO('jh_p3_enter_line'); H.big('残花 · 噬心', '#ff2a3a', 76); await sleep(900); }

    if (JHV && played && VO2) { try { while (e._p3lineT == null || performance.now() / 1000 - e._p3lineT < P3LINE_D - .3) await sleep(100); } catch (er) {} }   /* gx_hzv：狠话边变身边说、配字幕，不再停下来弹对话框 */
    else { try { await say('绛蘅', '……都要醒？好，那就一个都别走——你们的血，正好养我的花。'); } catch (er) {} }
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
  async function weaken(e, b) { await voIdle(); e._weak = 1; e.atk = Math.round(e.atk * .5); e.def = Math.round((e.def || 0) * .5); e.spd = Math.max(1, Math.round((e.spd || 10) / 3));   // 作者 12-03 17:54：虚弱＝P4 收尾——受到十倍伤害、出手极慢（约我方三回合她才动一次）
    S.flash = .4; S.flashColor = '#222'; H.big('枯萎 · 虚弱', '#9a8a8a', 64); SFX('jh_weak'); VO('jh_p3_weak'); try { window.R486HZ && R486HZ.weak && R486HZ.weak(e); } catch (er) {}
    floatText(e.x, e.y - e.h * .9, '受到伤害 ×10 · 速度大降 · 不再吸血', '#c8c0c0', 34); await sleep(600);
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
  // 噬心伤害：目标气血上限 ×1.05，防御 30 以上按 50/(50+1.5×超出) 递减（防御 60 约剩 0.74 倍，扛得住；防御 100 约 0.45 倍）；正常打出来更高就按正常
  function lethal(e, P) { const r = 1.05 * 50 / (50 + Math.max(0, (P.def || 0) - 30) * 1.5); let d = Math.round(Math.max(P.maxhp * r, dmgCalc(e, P, 1.65, 0).d));
    const g = H.guard(P); if (g < 1) d = Math.round(d * .8); return d; }
  const SHIXIN = async (e, b) => { await voIdle(); let P = e._mark; e._mark = null;
      if (!e._charge) { try { e._lockOff && e._lockOff(); } catch (er) {} e._lockOff = null; floatText(e.x, e.y - e.h * .9, '噬心被打断', '#ffe27a', 44); VO('jh_p3_cut'); try { await narr('蓄力被打断——这一手噬心落空了。'); } catch (er) {} return; }   // 撼山 / 缚 能把蓄力打断（r370 的 _charge）
      e._charge = null; try { e._lockOff && e._lockOff(); } catch (er) {} e._lockOff = null;
      selfCost(e);   // R712：这一道噬心放出去（没被打断），她掉自己当前气血的三成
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
    if (FXR('r563')) { R566.hide(e, 2.05); R566.play('r563', 'sanzhu/core', { mode: 'stage' }); await WS(36 / 24); }
    const t0 = performance.now(); let X = null; for (const P of hs) { try { const x = window.R486HZ && R486HZ.blood61 && R486HZ.blood61(P); if (x) X = x; } catch (er) {} }
    await atT(t0, X ? X.hitT : .5); S.flash = .8; S.flashColor = '#ff1a2a'; S.shake = 30; let tot = 0;
    for (const P of hs) { if (!P.alive) continue; const d = lethal(e, P); applyDamage(P, d, false, { pierce: true }); tot += d; selfCost(e); if (P.alive) floatText(P.x, P.y - P.h - 60, '扛住了', '#9fd3ff', 44); }   /* R712：三柱每一道也各掉三成 */
    await atT(t0, X ? X.dur : 1.5); }
  const WEAKHIT = async (e, b) => { await voIdle(); const hs = alive(b); if (!hs.length) return; await H.strike(e, b, pick(hs), '残瓣', .7, 'fx3_slash_gold'); };

  // ⑥ 配乐（作者 12-03 00:11：「P2 开始放 boss 战音乐，P3 你想想有没有更加激情的」）：
  //   一阶段照平时的战斗曲；一转二那一手切首领战曲；进三阶段切小云雀新出的决战曲《残花·噬心》（r556/p3_bgm.mp3，没有就留着首领战曲）
  // 作者 12-05 03:10「你换上去看看」：二阶段首领曲换成即梦递进版 N7「大军压境」（12-04 21:32 作者要的是有压迫感、循序渐进推到高潮的首领曲）。
  //   「咔」时从 28.15 秒的蓄力段进，44.35 秒能量一下顶上去的那个重拍落在花冢「嘣」（R577 F265）；之后在 44.35～113.47 秒（24 小节）里循环，不再回到前面的铺垫
  try { if (window.BGM_LIB && BGM_LIB.tracks) BGM_LIB.tracks.lib_p2_n7 = { no: '决02', name: '绛蘅 · 花冢（二阶段 · 大军压境）', group: BGM_LIB.groups && BGM_LIB.groups[0] || '', kind: 'bgm', file: 'r556/p2_n7.mp3', vol: .8, loop: [44.35, 113.47], dur: 122 }; } catch (er) {}
  // 作者 12-05 11:54：「做得越多错得越多，还不如老版好看」→ 三套整场方案对比（localStorage gx_hzv=1/2/3；不设 = 现状不变）
  //   1：老版画面（横版花冢 + R557 + R559）  一阶段 N8「暗涌渐起」→ 一转二 N10「破阵」→ 三阶段「剑风疾·对决」
  //   2：老版画面                            一阶段 N1「孤峰燃起」→ 一转二 N7「大军压境」→ 三阶段「剑风疾·对决」
  //   3：新版画面（光树 + R580/R577 + R613 吸收） 一阶段 N8 → 一转二 N7 → 三阶段「剑风疾·对决」
  //   一阶段曲从几乎无声慢慢推上去（作者：首领曲的压迫感来自循序渐进）；变身那一下切下一首的高潮，最重一拍对画面最炸的那一帧
  const JHV = (() => { try { return +localStorage.getItem('gx_hzv') || +(window.GX_HZV_DEFAULT || 0); } catch (er) { return +(window.GX_HZV_DEFAULT || 0); } })(), JHVOLD = JHV === 1 || JHV === 2;
  const JHVC = { 1: { p1: 'lib_jh_n8', p2: 'lib_jh_n10', ka: 72.14, hit: 77.80 }, 2: { p1: 'lib_jh_n1', p2: 'lib_p2_n7', ka: 44.35, hit: 52.94 }, 3: { p1: 'lib_jh_n8' } }[JHV] || null;
  window.JHV = { v: JHV, old: JHVOLD, c: JHVC };
  const JLOOP = { bgm_n8: [69.0, 122.0], bgm_n1: [50.0, 123.0], bgm_n10: [72.14, 154.15] };
  try { if (window.BGM_LIB && BGM_LIB.tracks) { const G = BGM_LIB.groups && BGM_LIB.groups[0] || '';
    BGM_LIB.tracks.lib_jh_n8 = { no: '决03', name: '绛蘅 · 一阶段（暗涌渐起）', group: G, kind: 'bgm', file: 'r556/bgm_n8.mp3', vol: .8, loop: JLOOP.bgm_n8, dur: 128 };
    BGM_LIB.tracks.lib_jh_n1 = { no: '决04', name: '绛蘅 · 一阶段（孤峰燃起）', group: G, kind: 'bgm', file: 'r556/bgm_n1.mp3', vol: .8, loop: JLOOP.bgm_n1, dur: 134 };
    BGM_LIB.tracks.lib_jh_n10 = { no: '决05', name: '绛蘅 · 二阶段（破阵）', group: G, kind: 'bgm', file: 'r556/bgm_n10.mp3', vol: .8, loop: JLOOP.bgm_n10, dur: 160 }; } } catch (er) {}
  try { if (window.BGM_LIB && BGM_LIB.tracks) BGM_LIB.tracks.lib_r556_p3 = { no: '决01', name: '绛蘅 · 残花噬心（三阶段决战）', group: BGM_LIB.groups && BGM_LIB.groups[0] || '', kind: 'bgm', file: 'r556/p3_bgm08.mp3', vol: .78, loop: [4.84, 100.04], desc: '小云雀 Seed Audio 1.0 · 新版08 唢呐战鼓 A 小调，152 拍（作者 12-03 04:55 选定）。进三阶段从 0:50 起（两秒冲进全曲最满的高潮段），放完最后一记重鼓回 0:04.8 主段整首循环，不回前奏、不放尾巴', dur: 100.05 }; } catch (e) {}
  // 作者 12-03 01:37：「P2 身体还是横向的太大了，梦仆梦傀根本看不清」——她召出来的小怪不再塞在花冢身上，站到她身前、离我方近一点的空地
  // 作者 12-05 03:51「召唤小怪的位置设定一下，老叠在一起」：原来四个位置挤在 640～760 之间（相距 85～120，身子约 170 宽）→ 改成前后两排错开的四个点：两只首领一前一后斜着站（前左、后右），小怪补前右、后左
  const JSLOT = [[790, 640], [600, 455], [585, 625], [800, 490]];
  try { const s0 = H.summon; H.summon = function (b, e) { if (JH(e)) { const y0 = e._yw; e._yw = Object.assign({}, y0 || {}, { sslots: JSLOT }); try { return s0.apply(this, arguments); } finally { e._yw = y0; } } return s0.apply(this, arguments); }; } catch (e) {}
  const bgmP2 = e => { if (e._bgm2) return; e._bgm2 = 1; try { bgmBoss(); } catch (er) {} try { window.R486HZ && R486HZ.p3load && R486HZ.p3load(); } catch (er) {} };   // 进二阶段就开始下三阶段的图和千刃 / 噬心特效
  /* 作者 12-03 04:55：三阶段用新版08，从 0:50 进（高潮前两秒起势），循环 0:04.8 → 结尾重鼓（见 lib_r556_p3.loop） */
  /* 作者 12-04 18:29：「P 二这个 BOSS 战音乐我真的太喜欢了，太燃了。但是我还是想放到 P 三。」—— 新版（gx_hz_new=1）三阶段改放「剑风疾·对决」(lib_nk2)：
     「噔」那一刻切进去，全曲最重的一记（59.35 秒）落在过场 F140「残花 · 噬心」大字上；之后照旧循环 0:31.5～1:16.7。老版不变（新版08） */
  const NK2P3 = () => { try { return JHV > 0 || !!(window.R486HZ && R486HZ.holdBgm && R486HZ.holdBgm()); } catch (er) { return false; } };   /* gx_hzv 三套都是三阶段「剑风疾·对决」，59.35 秒最重一记落在二转三最炸那一帧（老版 R559 F140 黑瓣扫屏 / 新版 R613 F140 血苞炸开） */
  const P3HIT = 59.35, P3LEAD0 = 140 / 24; let P3LEAD = P3LEAD0;   // R614：吸了 k 只小怪，过场长 k 秒，曲子提前 k 秒起，最重一记仍落在血苞炸开那一帧
  const bgmP3 = () => { try { if (window.BGM29 && BGM29.play) { if (NK2P3()) { const L = window.BGM_LIB && BGM_LIB.tracks.lib_nk2; if (L) L.vol = .8; BGM29.play('lib_nk2', { at: P3HIT - P3LEAD - .98, fin: .05, fout: .3 }); } else BGM29.play('lib_r556_p3', { at: 50.04, fin: .25, fout: .6 }); } } catch (er) {} };
  const bgmP3sync = () => { try { if (!NK2P3() || typeof AUD === 'undefined' || AUD.bgmName !== 'lib_nk2') return; const A = AUD.bgm && AUD.bgm.a, want = P3HIT - P3LEAD; if (A && !A.paused && Math.abs(A.currentTime - want) > .15) A.currentTime = want; } catch (er) {} };   // 过场真正开始那一刻对一下表（差得多才拨）
  startBattle = (o => function (cfg) { const r = o.apply(this, arguments); try { if ((cfg && cfg.enemies || []).some(JH)) setTimeout(() => { try { if (JHVC && JHVC.p1 && window.BGM29 && BGM29.play) BGM29.play(JHVC.p1, { at: 0, fin: .3, fout: .5 }); else playBgm('bgm_battle', true); } catch (er) {} }, 60); } catch (e) {} return r; })(startBattle);   /* gx_hzv：一阶段换成从无声推上去的首领曲 */
  // 迷惑：她指尖一缕梦丝落在我方一人头上，那人转身用自己的招打队友（R563 特效到了换成正式的）
  /* 作者 12-03 04:57：被迷惑的人随机用自己的一招打队友——什么都可能出：林雪冰封、带眩晕的招、叶孤星的绝影、甚至秘传大招
     t: 1 单体 / 2 群攻（打其余全部队友）；fz 冰封、st 眩晕；m 倍率（秘传高） */
  const MSK = {
    b_yegx: [{ n: '贪狼剑意 · 追魂', t: 1, m: 1.6 }, { n: '贪狼剑意 · 绝影', t: 1, m: 1.8, st: 1 }, { n: '破军剑阵 · 星罗', t: 2, m: .8 }, { n: '星落', t: 2, m: .9 }, { n: '日 月 轮 转', t: 2, m: 1.3, ult: 1 }],
    b_yunting: [{ n: '强 攻', t: 1, m: 1.4 }, { n: '疾 风', t: 1, m: 1.2 }, { n: '天剑一式 · 点星', t: 1, m: 1.3 }, { n: '天剑二式 · 群星', t: 2, m: .75 }, { n: '九天神雷', t: 2, m: 1.2, st: 1, ult: 1 }],
    b_linxue: [{ n: '天剑一式 · 点星', t: 1, m: 1.2 }, { n: '天剑二式 · 群星', t: 2, m: .7 }, { n: '冰 封', t: 1, m: .9, fz: 1 }, { n: '大雪纷飞', t: 2, m: 1.0, fz: 1, ult: 1 }],
    b_shenle: [{ n: '九音录 · 仙音镇魂', t: 1, m: 1.1, st: 1 }, { n: '神 罚 仙 音', t: 2, m: .8 }] };
  const FXR = p => window.R566 && R566.ready(p), WS = t => new Promise(r => setTimeout(r, t * 1000));
  const ctrlHero = (V, k) => { if (!V.alive) return; if (V.bx && V.bx.ctrlImm && V.bx.ctrlImm.n > 0) { floatText(V.x, V.y - V.h - 50, '免控', '#bff0ff', 36); return; } const bf = V.buffs || (V.buffs = {}); if (k === 'fz') { bf.frozen = 1; V.frozenFx = 1; floatText(V.x, V.y - V.h - 50, '冰封', '#bff0ff', 40); try { fx('fx4_ring_ice', { x: V.x, y: V.y, scale: .4, alpha: 1.2 }); } catch (er) {} } else { bf.stun = 1; floatText(V.x, V.y - V.h - 50, '眩晕', '#ffe08a', 40); } V.gauge = 0; };
  async function mihuo(e, b, A, V) { const hs = alive(b); if (hs.length < 2 || DUO(b)) return;   /* R712：两人队不放迷惑 */
    /* 作者 06:39：林雪的「冰心」（解控 · 免疫）在身上，迷惑就控不住——反制手段 */ const imm = u => !!(u.bx && u.bx.ctrlImm && u.bx.ctrlImm.n > 0); const can = hs.filter(u => !imm(u));
    if (!can.length) { H.big('迷惑', '#ff9ac0', 64); VO('jiangheng_mihuo'); await sleep(900); for (const u of hs) floatText(u.x, u.y - u.h - 40, '冰心护体 · 迷惑无效', '#bff0ff', 34); await sleep(900); return; }
    if (!A || imm(A)) A = pick(can); const others = hs.filter(x => x !== A); if (!others.length) return; V = V && V.alive && V !== A ? V : pick(others);
    H.big('迷惑', '#ff9ac0', 64); VO('jiangheng_mihuo'); SFX('jh_lock'); const fx = FXR('r563'); A._mh = 1;
    if (fx) { if (!e._ph2) { R566.hide(e, 20 / 24); R566.play('r563', 'mihuo/cast', { mode: 'stage' }); await WS(17 / 24); } else await WS(.4); R566.play('r563', 'mihuo/mark', { mode: 'at', u: A, loop: 1, stop: () => !A._mh || !A.alive }); await WS(.5); }
    else await sleep(900);
    floatText(A.x, A.y - A.h - 40, '被迷惑', '#ff9ac0', 40); if (!fx) try { particleBurst(A.x, A.y - A.h * .9, 24, ['#ffb0d0', '#ff6a9a', '#fff'], 160, .9, 5, -30); } catch (er) {} await sleep(700);
    const L = MSK[A.key] || [{ n: '反 戈', t: 1, m: 1.3 }]; const ultOk = L.filter(k => !k.ult), sk = Math.random() < .18 ? (L.find(k => k.ult) || pick(L)) : pick(ultOk.length ? ultOk : L);
    const x0 = A.x, y0 = A.y;
    if (sk.t === 2) { try { (window.skillBanner || H.big)(sk.n, sk.ult ? '#ffd86a' : '#ff9ac0'); } catch (er) { H.big(sk.n, '#ff9ac0', 60); } await sleep(700); S.shake = sk.ult ? 22 : 12;
      for (const t of others) { if (!t.alive) continue; try { particleBurst(t.x, t.y - t.h / 2, sk.ult ? 50 : 26, sk.fz ? ['#dff8ff', '#9fd8ff', '#fff'] : ['#ffb0d0', '#ff6a9a', '#fff'], 360, .9, 6); } catch (er) {} const { d, crit } = dmgCalc(A, t, sk.m, 0); applyDamage(t, d, crit); if (sk.fz) ctrlHero(t, 'fz'); else if (sk.st && Math.random() < .5) ctrlHero(t, 'st'); await sleep(260); } }
    else { try { await H.strike(A, b, V, sk.n, sk.m, sk.fz ? 'fx4_ring_ice' : 'fx3_slash_gold'); } catch (er) { const { d } = dmgCalc(A, V, sk.m, 0); applyDamage(V, d, false); } if (sk.fz) ctrlHero(V, 'fz'); else if (sk.st) ctrlHero(V, 'st'); }
    A.x = x0; A.y = y0; A.pose = null; A._mh = 0; if (fx && A.alive) { R566.play('r563', 'mihuo/break', { mode: 'at', u: A }); await WS(.3); } floatText(A.x, A.y - A.h - 40, '清醒了', '#e8e0f0', 32); await sleep(300); }
  // 转二阶段：吞掉一阶段没打死的小怪（花魇 / 花缚石狻猊 / 血蝶魂），每只回一成血、攻击 +10%，五回合（R565 特效到了换正式的）
  async function eatP1(e, b) { const L = H.addsAlive(b, e).filter(u => !/shou/.test(u._ny || '')); if (!L.length) return;   /* 12-04：开场召出来的两只首领不算「一阶段没打死的小怪」，不吞（之前第一手就把刚出场的双首吞了） */ const n = L.length; H.big('噬 · 花仆', '#ff2a3a', 66); VO('jiangheng_tunshi'); SFX('jh_shizhi'); await sleep(900);
    if (FXR('r565')) { for (const u of L) { R566.play('r565', 'shihuapu/dissolve', { mode: 'rot', u, s: Math.max(.4, Math.min(1.4, (u.h || 250) / 292)), ang: R566.aim(u) }); setTimeout(() => R566.hide(u, 99), 18 / 24 * 1000); await WS(.25); } await WS(.8);
      for (const u of L) { u.hp = 0; u.alive = false; u._gone = 1; } R566.play('r565', 'shihuapu/absorb', { mode: 'stage', f2: 1 }); await WS(15 / 24); }
    else for (const u of L) { try { particleBurst(u.x, u.y - u.h / 2, 50, ['#ff2a3a', '#8a0012', '#ffb0b0'], 380, 1.1, 7, -60); } catch (er) {} u.hp = 0; u.alive = false; u._gone = 1; await sleep(350); }
    S.flash = .4; S.flashColor = '#7a0010'; S.shake = 14; try { playSnd('sfx_heal', .7); } catch (er) {}
    const h = Math.min(e.maxhp - e.hp, Math.round(e.maxhp * .1 * n)); if (h > 0) { e.hp += h; floatText(e.x, e.y - e.h * .85, '吞噬 +' + h, '#ff4a5a', 50); }
    e._p1k = 1 + .1 * n; e.atk = Math.round(e.atk * e._p1k); e._p1T = 6; floatText(e.x, e.y - e.h, '攻击 +' + (10 * n) + '% · 五回合', '#ff7a8a', 38); await sleep(1000); }
  // 刷双首前腾位置：场上普通梦傀 / 梦仆太多就先散掉几只（最多四只的规矩不破）
  async function roomFor(e, b, k) { const L = H.addsAlive(b, e).filter(u => !/shou/.test(u._ny || '')); let over = H.addsAlive(b, e).length + k - 4;
    for (const u of L) { if (over <= 0) break; try { particleBurst(u.x, u.y - u.h / 2, 30, ['#ff9ac0', '#fff'], 260, .9, 6, -40); } catch (er) {} u.hp = 0; u.alive = false; u._gone = 1; over--; await sleep(250); } }
  /* 双首共生（作者 12-03 04:58，04:59 定 A：立刻）：梦傀首领、梦仆首领必须在同一次出手里一起打死；只倒一只，另一只马上把它满血拉起来（R565 共生回魂特效到了换正式的） */
  const twins = b => (b.enemies || []).filter(u => (u._ny === 'meng_kui_shou' || u._ny === 'meng_pu_shou') && !u._gone && !u._solo && JH((b.enemies || []).find(x => x._id === u._add)));
  /* 作者 12-03 06:11 改：一只倒下后，另一只要在三回合（我方九次出手）之内也打死；没做到 → 倒下那只满血复活、她回一成血、她立刻出手一次、再召两只（梦傀 + 梦仆） */
  async function twinCheck() { const b = battle; if (!b) return; const T = twins(b); const dead = T.filter(u => !u.alive), live = T.filter(u => u.alive);
    if (!dead.length) { b._twN = null; return; } if (!live.length) { for (const u of dead) u._gone = 1; b._twN = null; const u = dead[0]; floatText(u.x, u.y - u.h - 30, '双首俱灭', '#ffe08a', 48); return; }
    const src = live[0]; if (b._twN == null) { b._twN = 0; floatText(src.x, src.y - src.h - 40, '共生 · 我方九手之内', '#ff9ab0', 40); return; }
    // afterAct 也在敌方行动后调用。九手只数我方出手，双首是否都倒下仍逐次判断。
    if (b.active?.side !== 'hero') return;
    b._twN++; if (b._twN < 9) { floatText(src.x, src.y - src.h - 40, '共生 · 余 ' + (9 - b._twN) + ' 手', '#ff9ab0', 36); return; }
    b._twN = null; const e = (b.enemies || []).find(x => x._id === src._add);
    for (const u of dead) { H.big('共生 · 回魂', '#ff4a6a', 60); SFX('jh_xuegenji'); await sleep(500);
      if (FXR('r565')) { R566.play('r565', 'gongsheng/link', { mode: 'link', A: () => [src.x, src.y - src.h * .5], B: () => [u.x, u.y - u.h * .5] }); await WS(8 / 24); R566.play('r565', 'gongsheng/revive', { mode: 'at', u, s: Math.max(.4, Math.min(1.2, (u.h || 300) / 505)) }); await WS(21 / 24); }
      else for (let i = 0; i < 8; i++) { const k = i / 7; try { particleBurst(src.x + (u.x - src.x) * k, (src.y - src.h / 2) + (u.y - src.y) * k, 8, ['#ff2a3a', '#ffb0c0'], 120, .6, 4); } catch (er) {} await sleep(60); }
      u.alive = true; u.hp = u.maxhp; u.hurt = 0; try { particleBurst(u.x, u.y - u.h / 2, 50, ['#ff4a6a', '#fff', '#ffb0c0'], 340, 1, 7, -60); playSnd('sfx_heal', .8); } catch (er) {}
      floatText(u.x, u.y - u.h - 30, '满血复苏', '#ff7a8a', 44); await sleep(600); }
    if (!e || !e.alive) return;
    const h = Math.min(e.maxhp - e.hp, Math.round(e.maxhp * .1)); if (h > 0) { e.hp += h; floatText(e.x, e.y - e.h * .85, '共生反哺 +' + h, '#ff4a5a', 46); } await sleep(700);
    const hs = alive(b); if (hs.length) { try { await H.strike(e, b, pick(hs), '花刃', 1.0, 'fx3_slash_gold'); } catch (er) {} await sleep(500); }
    await roomFor(e, b, 2); await waveP2(e, b, ['meng_kui_shou', 'meng_kui_shou'], '花开 · 精英', 'jiangheng_zaisheng', 1); }
  if (typeof afterAct === 'function') afterAct = (o => async function () { try { await twinCheck(); } catch (er) {} return o.apply(this, arguments); })(afterAct);
  // 二阶段补小怪：两只一波，场上最多四只
  async function waveP2(e, b, kinds, name, vo, solo, quiet, slots) { if (name) H.big(name, '#ff4a5a', 64); if (vo) VO(vo); try { playSnd('sfx_ult', .6); } catch (er) {} await sleep(quiet ? 150 : 600);
    const used = b.enemies.filter(x => x.alive).map(x => [x.x, x.y]);
    for (const [ki, k] of kinds.entries()) { if (H.addsAlive(b, e).length >= 4 && !/shou/.test(k)) break; let sl = slots && slots[ki] ? slots[ki] : JSLOT.find(q => used.every(u => Math.hypot(u[0] - q[0], u[1] - q[1]) > 100)); if (!sl) sl = JSLOT.find(q => used.every(u => Math.hypot(u[0] - q[0], u[1] - q[1]) > 40)) || JSLOT[kinds.indexOf(k) % JSLOT.length];   /* 作者 06:38：两只首领一定要同时出来——位置挤了也照样放 */ used.push(sl);
      try { R474NY.load(k); } catch (er) {} const m = R474NY.make(k);
      // 仅绛蘅召唤的双首和梦仆，避免套用内苑明雷的攻血。
      const chief = /shou/.test(k);
      m.hp = m.maxhp = chief ? 1100 : 620;
      m.atk = chief ? 145 : 112;
      m.lv = chief ? 18 : 17;
      m.name = m.name.replace(/Lv\d+$/, 'Lv' + m.lv);
      m._add = e._id; if (solo) { m._solo = 1; m.name = m.name.replace('首领', '精英'); } const u = unit(Object.assign({ side: 'enemy' }, m)); u.x = sl[0]; u.y = sl[1]; u.gauge = 20;
      b.enemies.push(u); b.units.push(u); try { particleBurst(u.x, u.y - u.h / 2, 36, ['#ff4a5a', '#fff'], 320, .9, 7); } catch (er) {} if (k === 'meng_pu_shou' && !quiet) try { R474NY.mvo('mps_start'); } catch (er) {} if (k === 'meng_kui_shou' && !quiet) setTimeout(() => { try { R474NY.mvo('mks_start'); } catch (er) {} }, 2600); if (/shou/.test(k) && !solo && FXR('r565')) R566.play('r565', 'gongsheng/mark', { mode: 'at', u, dy: -(u.h || 300) - 20, loop: 1, stop: () => u._gone || !battle }); await sleep(350); }
    await sleep(400); }
  // 作者 12-04 17:00：一转二变完身、花冢一成形，起手就召梦仆首领 + 梦傀首领，两只一出场先各放一次全体大招（千丝坠 / 万丝牵魂）
  //   r486 在她喊「——下一个，轮到你们！」那一刻调 openShou（quiet：不弹大字、不放她的召唤台词，免得压住狠话），狠话说完再调 shouAoe
  async function openShou(e, b, quiet) { const n0 = b.enemies.length; await roomFor(e, b, 2); await waveP2(e, b, ['meng_kui_shou', 'meng_pu_shou'], quiet ? null : '花开 · 双首', quiet ? null : 'jiangheng_zaisheng', 0, quiet, [JSLOT[2], JSLOT[3]]); e._open2 = 1;   // 两只首领并排站菱形的左右两点（[640,540]、[760,545]），前后两点留给之后补的梦傀 / 梦仆——四只各占一格不叠（12-04 19:50 实录里自定站位把后来的小怪挤成一团）
    return b.enemies.slice(n0).filter(u => u.alive && /shou/.test(u._ny || '')); }
  async function shouAoe(b, L) { for (const u of L) { if (!u.alive || !battle) continue; try { if (window.R474NY && R474NY.skill) { u._nyN = 1; await R474NY.skill(u, b); } } catch (er) {} await sleep(450); } }   // 放完记成第一手：之后照常隔三手蓄一次
  // 吞噬双首：两只首领化成血流灌进她身上——攻击 +10%（十回合）、血回到四成、再召两只首领
  async function absorb(e, b) { const L = shou(b, e); H.big('吞噬 · 双首', '#ff2a3a', 70); VO('jiangheng_tunshi'); SFX('jh_shizhi'); await sleep(900);
    if (FXR('r563')) { for (const u of L) { R566.play('r563', 'tunshi/dissolve', { mode: 'rot', u, s: Math.max(.4, Math.min(1.2, (u.h || 300) / 505)), ang: R566.aim(u) }); setTimeout(() => R566.hide(u, 99), 600); } await WS(1.25);
      for (const u of L) { u.hp = 0; u.alive = false; u._gone = 1; } R566.hide(e, 36 / 24); R566.play('r563', 'tunshi/burst', { mode: 'stage', f2: 1 }); await WS(18 / 24); }
    else for (const u of L) { try { particleBurst(u.x, u.y - u.h / 2, 60, ['#ff2a3a', '#8a0012', '#ffb0b0'], 380, 1.1, 7, -60); } catch (er) {} u.hp = 0; u.alive = false; u._gone = 1; await sleep(400); }
    S.flash = .5; S.flashColor = '#7a0010'; S.shake = 20; try { playSnd('sfx_heal', .8); } catch (er) {}
    const to = Math.round(e.maxhp * .4); if (e.hp < to) { floatText(e.x, e.y - e.h * .85, '吞噬 +' + (to - e.hp), '#ff4a5a', 50); e.hp = to; }
    if (!(e._abBuff > 0)) e.atk = Math.round(e.atk * 11); e._abBuff = 2; floatText(e.x, e.y - e.h, '攻击 +1000% · 一回合', '#ff2a3a', 40); await sleep(1000);
    await waveP2(e, b, ['meng_kui_shou', 'meng_pu_shou'], '再生 · 双首', 'jiangheng_zaisheng'); await sleep(500); await mihuo(e, b); }
  // 二阶段的首领战曲从高潮（第 44 秒，鼓点和唢呐全上）开始放
  /* 作者 12-03 13:51：二阶段首领战曲实测是从 0 秒放起、放到 1:16 又回 0 秒（变身时别处先用老办法起了这首，没走循环点）。
     改成：进二阶段起一个看门狗——这首在放就保证：第一次跳到 0:44 高潮；之后每到 1:16.7 拉回 0:31.5 的循环点，不回前奏 */
  // 看门狗挂在这首曲子的播放元素本身上（引擎里可能有别的地方用老办法起这首，AUD.bgm 不一定指着它）
  const p2On = () => { try { const b = battle; return b && (b.enemies || []).some(x => JH(x) && x._ph2); } catch (er) { return false; } };   // 12-04：三阶段（新版也放这首）一样只在高潮段里循环；老版三阶段这首是停着的，不受影响
  try { const op0 = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { try { const jm = /r556\/(bgm_n8|bgm_n1|bgm_n10)\.mp3/.exec(this.src || ''); if (jm && !this._jlwd) { this._jlwd = 1; const a = this, L = JLOOP[jm[1]]; a.addEventListener('timeupdate', () => { try { if (a.currentTime > L[1]) a.currentTime -= L[1] - L[0]; } catch (er) {} }); } if (/p2_n7/.test(this.src || '') && !this._n7wd) { this._n7wd = 1; const a = this; a.addEventListener('timeupdate', () => { try { if (a.currentTime > 113.47) a.currentTime -= 69.12; } catch (er) {} }); } } catch (er) {} return op0.apply(this, arguments); }; } catch (er) {}   // 备用播放器没有循环处理：自己把 N7 卡在循环段里
  try { const op = HTMLMediaElement.prototype.play; HTMLMediaElement.prototype.play = function () { try { if (/nk2/.test(this.src || '') && !this._jhwd) { this._jhwd = 1; const a = this;
        a.addEventListener('timeupdate', () => { try { if (!p2On()) return; const b = battle; if (a._jhB !== b) { a._jhB = b; if (a.currentTime < 43) { a.currentTime = 44.22; return; } } if (a.currentTime > 76.6) a.currentTime = 31.51; } catch (er) {} });
        a.addEventListener('ended', () => { try { if (p2On()) { a.currentTime = 31.51; a.play().catch(() => {}); } } catch (er) {} }); } } catch (er) {} return op.apply(this, arguments); }; } catch (er) {}
  const bgmBoss = () => { try { if (window.R486HZ && R486HZ.holdBgm && R486HZ.holdBgm()) return; if (JHVOLD && window.R486HZ && R486HZ.oldTurnBgm) return;   /* gx_hzv 1/2：二阶段曲由 r486 在「咔」那一下起 */   /* 新版一转二：音乐由 r486 在「都醒醒」那一刻起 */ if (window.BGM29 && BGM29.play) BGM29.play('lib_nk2', { at: (window.R486HZ && R486HZ.nk2At && R486HZ.nk2At()) || 44.22, fin: .4, fout: .6 });   /* 新版一转二：直接从 r486 要对齐的位置起，r486 0.9 秒后不再往回跳（录屏助手 12-04 查出往回跳约 4 秒、重放一小段） */ else playBgm('bgm_boss', true); } catch (er) {} };
  const orig = AI.tw_bianhua;
  AI.tw_bianhua = async function (e, b) {
    try { if (JH(e) && (e._turnNow || e._ph2)) bgmP2(e); } catch (er) {}
    try {
      // ===== 作者 12-03 03:25 新打法 =====
      // 一阶段（花中人）：六手一轮——花缚 / 唤妖（召两只花下小妖：花魇、花缚石狻猊、血蝶魂，场上最多四只）/ 原招 / 迷惑（操控我方一人用他的招打队友）/ 原招 / 原招
      // 12-22：「入梦」原来按四手一轮蓄力、又按六手一轮排别的招，蓄好了轮到放的那一手常被唤妖、迷惑抢走，提示就一直挂着。
      //   现在统一六手一轮：花缚 / 唤妖 / 花刃 / 迷惑 / 入梦·蓄力 / 入梦。蓄了力，下一手一定放（被撼山、缚打断的除外）。原招仍由 r421 出，这里只告诉它出哪一手（n 对应它的四手表）。
      const as = async n => { const t0 = e.turn; e.turn = n; try { return await orig.call(this, e, b); } finally { if (e.turn === n) e.turn = t0; } };
      if (!e._p3 && !e._p3go && !e._turnNow && e._charge) return await as(4);   // 形态一放「入梦」、形态二放「花葬」
      if (!e._ph2 && !e._turnNow) { const t = e.turn % 6, hs = alive(b);
        if (t === 2 && H.addsAlive(b, e).length < 3) { H.big('唤妖', '#ff7a8a', 64); VO('jiangheng_huanyao'); try { playSnd('sfx_ult', .5); } catch (er) {} await sleep(700); const pool = ['tw_huayan', 'tw_shini', 'tw_xuedie'].filter(k => typeof MOB_DB !== 'undefined' && MOB_DB[k]); H.summon(b, e, [pick(pool), pick(pool)].slice(0, 4 - H.addsAlive(b, e).length)); await sleep(500); return true; }
        if (t === 4 && hs.length >= 2 && !DUO(b)) { const A = pick(hs), V = pick(hs.filter(x => x !== A)); await mihuo(e, b, A, V); return true; } 
        if (t === 5) return await as(3); if (t !== 1) return await as(2); }   /* R712：两人队这一手照常出招，不空过 */
      // 二阶段（花冢）：一进来就召梦傀 + 梦仆；之后每三手补两只（场上最多四只），第二波必定是梦傀首领 + 梦仆首领
      /* 二阶段（花冢），作者 12-03 04:56～04:59 定的规矩：
         ① 转阶段先吞掉一阶段没打死的小怪：每只回一成血、攻击 +10%（五回合）
         ② 每三手补梦傀 + 梦仆（场上最多四只），每次召怪都附带一次迷惑
         ③ 血量掉到四成以下：一次刷出梦傀首领 + 梦仆首领（也带迷惑）
         ④ 三成以下两只首领都在：吞噬双首（攻击 +1000% 一回合、血回四成、再召双首） */
      if (e._ph2 && !e._p3 && !e._p3go) { e._bl1 = e._bl2 = 1; e._p2n = (e._p2n || 0) + 1;
        if (e._p2n === 1) await eatP1(e, b);
        if (e._p1T > 0 && --e._p1T === 0) { e.atk = Math.round(e.atk / (e._p1k || 1)); e._p1k = 1; floatText(e.x, e.y - e.h, '花仆之力散去', '#d8b0b8', 30); }
        if (ABSORB && (e._absorbGo || (e.hp <= e.maxhp * .305 && bothShou(b, e)))) { e._absorbGo = 0; await absorb(e, b); return true; }
        if (e._abBuff > 0) { /* 作者 06:38：吞双首那一回合必定是一记重击（之前会被吸梦这类不打人的招浪费掉） */ e._abBuff = 0; const hs = alive(b);
          if (hs.length) { const T = hs.slice().sort((x, y) => y.hp - x.hp)[0]; H.big('噬魂 · 血华', '#ff1a2a', 74); try { SFX('jh_pillar'); } catch (er) {} await sleep(700); S.flash = .6; S.flashColor = '#ff1a2a'; S.shake = 26;
            try { await H.strike(e, b, T, '噬魂 · 血华', 1.0, 'fx3_slash_gold'); } catch (er) { const { d } = dmgCalc(e, T, 1.0, 0); applyDamage(T, d, false); } }
          e.atk = Math.round(e.atk / 11); floatText(e.x, e.y - e.h, '血光散去', '#d8b0b8', 30); await sleep(600); return true; }
        if (!e._shou1 && e.hp <= e.maxhp * .4 && !shou(b, e).length) { e._shou1 = 1; await roomFor(e, b, 2); await waveP2(e, b, ['meng_kui_shou', 'meng_pu_shou'], '花开 · 双首', 'jiangheng_zaisheng'); await sleep(500); await mihuo(e, b); return true; }
        const nAdd = H.addsAlive(b, e).length;
        if (!(e._abBuff > 0) && ((e._p2n === 1 && !e._open2) || (e._p2n > 1 && (e._p2n - 1) % 3 === 0 && nAdd <= 2))) { await waveP2(e, b, ['meng_kui', 'meng_pu'], '花开', 'jiangheng_huanyao'); await sleep(500); await mihuo(e, b); return true; } }
      // 第三阶段
      if (e._ph2 && (e._p3go || e._p3)) { if (!e._p3) await enterP3(e, b);
        if (e._weak) { await WEAKHIT(e, b); return true; }
        if (e._cap > 0) { await devour(e, b); await sleep(900); }
        // 作者 12-03 00:14：「吸收一个，开始蓄力，也会释放攻击；吸收第二个，开始释放大招」——两回合一轮：
        //   单数回合：噬枝 → 千刃血华 → 噬心·锁定（开始蓄力，盯上一人）；双数回合：噬枝 → 噬心（被撼山 / 缚打断就落空，下回合重来）
        if (e.alive && alive(b).length) { if (e._mark) await SHIXIN(e, b); else { await QIANREN(e, b); await sleep(700); if (e.alive && alive(b).length) await LOCK(e, b); /* 作者 12-03 04:59：血柱前那一手必定带迷惑 → 三次血柱、三次迷惑、最后三道噬心 */ if (e.alive && alive(b).length >= 2) { await sleep(500); await mihuo(e, b); } } }
        if (!e._cap && e.alive && !e._weak) { await sleep(500); await sanzhu(e, b); if (e.alive) await weaken(e, b); }   // 最后一个人的血撑完这一手，她才垮
        return true; }
      // 形态一：t===1 那手换成花缚
      if (!e._ph2 && !e._turnNow && e.turn % 6 === 1) { const hs = alive(b); if (hs.length) { const P = pick(hs);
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
  window.R556 = { isBoss, isElite, JH, enterP3, devour, weaken, lethal, scream, openShou, shouAoe };
})();
