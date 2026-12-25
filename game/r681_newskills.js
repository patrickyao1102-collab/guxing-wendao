// ================= R681 · 神乐 / 林雪 新技能玩法（12-10，只进测试版）=================
// 定名（12-10 协调）：神乐治疗绝技「九音录·万籁归元」（菜单短名「万籁归元」），神乐辅助「风弦」（菜单标签：加速度）。
//   1. 神乐 绝技「九音录·万籁归元」（怒气 100，和寂灭仙曲并列在「秘传」里，一攻一奶）：全队（活着的）气血、灵力立刻回满，解除异常；倒地者不复活。
//   2. 神乐 辅助「风弦」（标签：立即行动，12-10 作者改）：点选一名队友（不能选神乐自己），他的行动条立刻拉满，紧接着下一个就由他出手；冷却 3 回合（神乐自己的接下来 3 个回合不能再用）。
//      被拉满的人若在冰封 / 眩晕 / 跪伏等控制中，照常按控制规则处理（不替他解控）。
//   3. 神乐 原「音障」：护盾照旧，另加全队受到伤害 -15%，3 回合（标签：护盾+加防；12-10 协调改：原「防御 +50%」在伤害公式里只少约 5%，体感太弱）。
//      单独一个状态位（r681yz），和护体 / 霜甲的减伤相乘叠加，先减伤再扣护盾。
//   4. 神乐 秘传「心弦·替命」：点选一名队友（可以是自己），他下一次受到致死伤害时保留 1 点气血（挡一次必死），持续到触发或 3 回合（他自己的回合计）；
//      走 applyDamage 的伤害（含首领大招）都能挡；殷无赦 r666 的剑落 / 无赦 / 灵潮反冲 / 跪伏夜斩（凡是 r666 写明「护命能挡」的）也能挡——
//      做法：首领行动、我方出手期间临时借 r666 的护命位（_r666hm），r666 用掉了就算替命触发；r666 写明「护命挡不住」的（狂暴万魂归朝、七剑归一扣血、变身扣血）照样挡不住。触发飘「替命」。
//   6. 神乐 秘传「回魂引」（标签：复活，12-10 作者加）：点选一名倒地队友救起，带 30% 最大气血；每场战斗限用 1 次；
//      首领机制标明「不可复活」的死亡（r666 禁疗期间倒下 / 狂暴万魂归朝等打了 _r666dead 标记的）救不回；和回魂续命丹各算各的。
//   5. 林雪 秘传「雪落回春」：全队立刻回 10% 最大气血，之后 3 回合（各人自己的回合开始时）每回合再回 6%（每重 +1%）；冷却 4 回合（施放后林雪自己的接下来 4 个回合不能再用）；只回血。
//   秘传（替命 / 回魂引 / 雪落回春）照现有规矩：到级 + 典籍阁买书在「技能」页参悟；风弦是辅助，到修为自动领悟；万籁归元是绝技，和寂灭仙曲一样神乐在队就有。
//   测试面板「R681 新技能：一键学会」直接学会，另附「神乐怒气 100」方便试万籁归元。
// 特效全是占位：FX 表里每招一个函数，参数 (P, 目标/队伍, apply)，在演出的节拍上调 apply() 结算——Codex 帧图到了只换 FX 里的函数：
//   R679 → FX.wanlai（现借九音灵河 R76 演出）；R680 → FX.fengxian（现借音障 R76 演出 + 疾风脚下风纹）、FX.huihun（回魂引，现借清心曲音环 + 九音灵河脚下光阵，R681 Codex 单）、FX.timing / FX.timingHit（现借清心曲音环）；林雪另单 → FX.xuehui（现借霜甲脚下冰纹轻量版）。
// 喊招：只在测试版里登记——本文件运行时把 6 条配音（文件 lib29/r681_*.mp3，作者未挑，先用各招候选 1）补进 BGM_LIB.tracks，再按 slot 塞进 VOICE29.SLOT；
//   寂灭仙曲（slot shenle:ult）测试版里把统一音色新版排在旧即梦 lib_n_jm0 前面；正式版不带本文件，bgm_lib.js 没动，仍是旧即梦版。
//   换条：改下面 VOT 里那条的 file。
(function () {
  if (window.R681 || !window.SK4 || !SK4.ACT || typeof doHeroAction !== 'function') return;
  const X = SK4.X, A = SK4.ACT, bxv = SK4.bxv;
  const B = () => (typeof battle !== 'undefined' ? battle : null);
  const heroes = () => { const b = B(); return b ? (b.heroes || [b.P]).filter(u => u && u.alive) : []; };
  const allHeroes = () => { const b = B(); return b ? (b.heroes || [b.P]).filter(Boolean) : []; };
  const TIER = (w, id) => (window.SKILL_TIER ? SKILL_TIER(w, id) : 1);
  const LOG = [];
  const ft = (u, s, c, sz, dy = 0) => { try { floatText(u.x, u.y - u.h - 40 - dy, s, c, sz || 40); } catch (e) {} };
  const snd = (n, v) => { try { playSnd(n, v); } catch (e) {} };

  // ---------- 数值 ----------
  const C = {
    WL_RAGE: 100,                                   // 万籁归元：怒气 100
    FX_CD: 3, FX_COST: 30, FX_LV: 17,              // 风弦：指定队友立即行动，冷却 3 回合
    HH_COST: 40, HH_LV: 20,             // 回魂引：复活带 30% 气血，每场 1 次
    YZ_DR: .15, YZ_N: 3,                            // 音障附带：受到伤害 -15%，3 回合
    TM_N: 3, TM_COST: 36, TM_LV: 22,                // 替命：3 回合
    XH_NOW: .10, XH_HOT: .06, XH_HOT_T: .01, XH_N: 3, XH_CD: 4, XH_COST: 30, XH_LV: 18,   // 雪落回春
  };
  const LVC = n => (typeof GXLV === 'function' ? GXLV(n) : n);   // 和 r405 一样按新等级表换算（r405 载入时已换算过旧招，这里自己换）
  const ID = { wl: 'r681wl', fx: 'r681fx', tm: 'r681tm', xh: 'r681xh', hh: 'r681hh' };

  // ---------- 招表（进 SK4 的新招表：学会判断 / 秘传书 / 菜单 / 技能页都认它）----------
  X.shenle[ID.fx] = { name: '风弦', kind: 'aux', tag: '立即行动', cost: C.FX_COST, lv: LVC(C.FX_LV), max: 1, desc: '一弦急音催动一名队友（不能是自己）：他的行动条立刻拉满，下一个就由他出手（冷却三回合）', lore: '神乐把笛音吹得又急又亮，一缕看不见的弦风缠上同伴的脚下，推着他先一步出手——九音录里少有的「催」字诀。' };
  X.shenle[ID.hh] = { name: '回魂引', kind: 'mi', tag: '复活', cost: C.HH_COST, lv: LVC(C.HH_LV), max: 1, get desc(){return window.R831?.description('r681hh')||'基础治疗受治疗强度加成'}, lore: '九音录的秘传。笛音顺着将散的魂一路寻过去，把人从门槛边上引回来。只能引一次——魂路走多了，吹笛的人自己也要迷在里面。' };
  X.shenle[ID.tm] = { name: '心弦·替命', kind: 'mi', tag: '替命', cost: C.TM_COST, lv: LVC(C.TM_LV), max: 1, desc: '以心弦系住一名队友的命火：他下一次受到致死伤害时保留 1 点气血（持续到触发或三回合）', lore: '九音录的秘传。神乐把一根心弦系在同伴的命火上，那一下本该断命的伤落下来时，弦先断——人还站着，只剩一口气。弦只有一根，断了就没了。' };
  X.linxue[ID.xh] = { name: '雪落回春', kind: 'mi', tag: '回血', cost: C.XH_COST, lv: LVC(C.XH_LV), desc: '细雪落满全队：立刻回复 10% 气血，之后三回合每回合再回 6%（冷却四回合）', lore: '林雪的秘传。不是冻人的雪，是落在伤口上会化开的雪——雪落下，伤处一点点回暖。她说这一招是从冰心里倒着悟出来的。' };
  { const y = X.shenle.yinzhang; if (y) { y.tag = '护盾+加防'; y.desc = '无数音符结成音律之墙：全队护盾 25% 上限气血两回合，并全队受到伤害 -15% 三回合'; } }
  for (const [w, id] of [['shenle', ID.fx], ['shenle', ID.tm], ['shenle', ID.hh], ['linxue', ID.xh], ['shenle', 'yinzhang']]) { SK4.TAG[id] = X[w][id].tag; if (SK4.LORE && X[w][id].lore) SK4.LORE[id] = X[w][id].lore; }
  SK4.TAG[ID.wl] = '回血';   // 给 r666 口谕判类型用（算「增益」）
  SK4.MI.add(ID.tm); SK4.MI.add(ID.xh); SK4.MI.add(ID.hh); SK4.MI.add(ID.wl); SK4.AUX.add(ID.fx);
  // 秘传书（同现有格式：1200 灵石，到级参悟）
  const WN = { shenle: '神乐', linxue: '林雪' };
  for (const [w, id] of [['shenle', ID.tm], ['shenle', ID.hh], ['linxue', ID.xh]]) { const d = X[w][id];
    ITEM_DB[SK4.bookId(w, id)] = { name: '《' + d.name + '》秘传', price: 1200, book: true, sk4: { who: w, id }, cat: '秘传', eff: WN[w] + ' · ' + d.lv + ' 级参悟', desc: WN[w] + '专用。' + d.desc + '。到 ' + d.lv + ' 级后在「技能」页参悟。' }; }
  // 典籍阁按境界上新（和冰封 / 九音灵河同一套：提前一级上架）
  if (typeof window.SK4_SHOP === 'function') { const o = window.SK4_SHOP; window.SK4_SHOP = function () { const out = o.apply(this, arguments); try { const L = (S.hero && S.hero.lv) || 1, add = [];
        if (L >= GXLV(C.XH_LV - 1)) add.push(SK4.bookId('linxue', ID.xh)); if (L >= GXLV(C.HH_LV - 1)) add.push(SK4.bookId('shenle', ID.hh)); if (L >= GXLV(C.TM_LV - 1)) add.push(SK4.bookId('shenle', ID.tm));
        const i = out.indexOf('juan2'); out.splice(i < 0 ? out.length : i, 0, ...add.filter(id => ITEM_DB[id] && !out.includes(id))); } catch (e) {} return out; }; }

  // ---------- 技能页（星图剑谱）挂节点 ----------
  const WL_NODE = { id: ID.wl, icon: 'jiuyinhe', short: '万籁归元', ult: true, name: '九音录·万籁归元', cost: '怒气 100', get desc(){return window.R831?.description('r681wl')||'基础治疗受治疗强度加成'} };
  try { const T = window.SKILL_TREE, col = (w, c) => T[w] && T[w].cols.find(x => x[0] === c);
    const mS = col('shenle', '秘传'), fS = col('shenle', '辅助'), mL = col('linxue', '秘传');
    if (mS && !mS[1].some(n => n.id === ID.wl)) { const i = mS[1].findIndex(n => n.id === 'ult'); mS[1].splice(i + 1, 0, WL_NODE); mS[1].push({ id: ID.tm, icon: 'yinzhang', short: '替命' }, { id: ID.hh, icon: 'qxq', short: '回魂引' }); }
    if (fS && !fS[1].some(n => n.id === ID.fx)) fS[1].push({ id: ID.fx, icon: 'jifeng', short: '风弦' });
    if (mL && !mL[1].some(n => n.id === ID.xh)) mL[1].push({ id: ID.xh, icon: 'shuangjia', short: '雪落回春' });
    if (window.SKT && SKT.tiersOf) { const put = (id, arr) => { const t = SKT.tiersOf(id); t.splice(0, t.length, ...arr); };
      put(ID.fx, ['指定一名队友（不能是神乐）行动条拉满、下一个出手，冷却 3 回合']);
      put(ID.hh, ['救起一名倒地队友，恢复 30% 气血，每场战斗限一次']);
      put(ID.xh, [6, 7, 8, 9, 10].map(v => '全队回 10% 气血，之后 3 回合每回合回 ' + v + '%（冷却 4 回合）'));
      put(ID.tm, ['指定队友下一次受致死伤害保留 1 血，持续 3 回合']);
      const yz = SKT.tiersOf('yinzhang'); if (yz && !/加防/.test(yz.join(''))) for (let i = 0; i < yz.length; i++) yz[i] += '；受伤 -15% 3 回合'; } } catch (e) { console.warn('R681 tree', e); }

  // ---------- 特效占位（以后换 Codex 帧图只换这里）----------
  const R76ok = () => window.R76P && R76P.ready && R76P.ready();
  const P78 = (id, o) => { try { if (window.R78P) R78P.play(id, o); } catch (e) {} };
  const foot = (id, u, s, d = 0, o = {}) => P78(id, { delay: d, life: o.life || .9, layer: o.layer ?? 2, x: u.x + (u.ox || 0), y: u.y + 4, size: u.h * s, alpha: o.alpha ?? 1 });
  const fl = P => [P.x - P.h * .42, P.y - P.h * .66];
  const FX = {
    // R679 换：万籁归元（现借九音灵河 R76 演出，约 2.8 秒）
    async wanlai(P, apply) { P.pose = 'cast'; try { await portraitPop(P); } catch (e) {} try { skillBanner('九音录 · 万籁归元', '#fff4d8', '万籁归于一音 · 伤尽愈'); } catch (e) {} try { dimTo(.55, 300); } catch (e) {} snd('sfx_heal', .8);
      if (R76ok()) { const f = R76P.play('jiuyinlinghe', P); await f.until(1.7); apply(); await f.until(2.75); }
      else { const [x, y] = fl(P); try { ringBurst(x, y, { n: 4, R: 700, col: '255,240,210', life: 1.1 }); } catch (e) {} await sleep(900); apply(); await sleep(900); }
      try { await dimTo(0, 300); } catch (e) {} P.pose = null; },
    // R680 换：风弦（现借音障 R76 演出 + 疾风的脚下风纹）
    async fengxian(P, u, apply) { P.pose = 'cast'; try { skillBanner('风 弦', '#c8ffd8', '一弦急音 · 催你先行'); } catch (e) {} snd('sfx_buff', .7);
      const f = R76ok() ? R76P.play('yinzhang', P) : null; const [x, y] = fl(P); try { soundRings(x, y, u.x, u.y - u.h * .5, { n: 4, life: .5, col: '200,255,230' }); } catch (e) {} foot(34, u, 1.1, .3, { layer: 0 });
      if (f) await f.until(.72); else await sleep(700); apply(); if (f) await f.until(1.5); else await sleep(700); P.pose = null; },
    // R681 换：回魂引（现借清心曲音环 + 九音灵河脚下光阵）
    async huihun(P, u, apply) { P.pose = 'cast'; try { await portraitPop(P); } catch (e) {} try { skillBanner('九音录 · 回魂引', '#e8fff4', '笛音引魂 · 魂归其位'); } catch (e) {} try { dimTo(.45, 250); } catch (e) {} snd('sfx_charge', .6);
      const [x, y] = fl(P); try { soundRings(x, y, u.x, u.y - u.h * .5, { n: 6, life: .6, col: '200,255,230' }); } catch (e) {} await sleep(650);
      foot(65, u, 2.0); try { notesRise(u.x, u.y - u.h * .4, 10); particleBurst(u.x, u.y - u.h / 2, 50, ['#e8fff4', '#fff', '#9fffb0'], 320, 1.1, 7, -80); } catch (e) {} snd('sfx_heal'); apply(); await sleep(900); try { await dimTo(0, 250); } catch (e) {} P.pose = null; },
    // R680 换：替命施放（现借清心曲：音环飞到目标 + 脚下光阵）
    async timing(P, u, apply) { P.pose = 'cast'; try { await portraitPop(P); } catch (e) {} try { skillBanner('心 弦 · 替 命', '#ffe7b0', '一弦系命 · 替你一死'); } catch (e) {} snd('sfx_heal', .6);
      const [x, y] = fl(P); try { soundRings(x, y, u.x, u.y - u.h * .5, { n: 5, life: .55, col: '255,230,180' }); } catch (e) {} await sleep(560);
      foot(65, u, 1.8); try { notesRise(u.x, u.y - u.h * .4, 8, '#ffe7b0'); } catch (e) {} apply(); await sleep(800); P.pose = null; },
    // R680 换：替命触发那一下
    timingHit(u) { try { ringBurst(u.x, u.y - u.h * .5, { n: 3, R: 160, life: .6, sy: 1, col: '255,225,160' }); particleBurst(u.x, u.y - u.h * .5, 40, ['#ffe7b0', '#fff'], 380, .9, 7); } catch (e) {} },
    // R680 换：替命挂在身上的标记（现在：脚下一圈淡金细环，代码画）
    timingMark(u, now) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .45 + .25 * Math.sin(now * 3); ctx.strokeStyle = '#ffe7b0'; ctx.lineWidth = 2.5;
      ctx.beginPath(); ctx.ellipse(u.x + (u.ox || 0), u.y - 2, u.h * .26, u.h * .08, 0, 0, 7); ctx.stroke(); ctx.restore(); },
    // 林雪另单换：雪落回春（现借霜甲的脚下冰纹 + 冰心光点，轻量）
    async xuehui(P, apply) { P.pose = 'cast'; try { skillBanner('雪 落 回 春', '#dff8ff', '细雪落处 · 伤处回暖'); } catch (e) {} snd('sfx_heal', .7);
      const hs = heroes(); hs.forEach((u, i) => { foot(44, u, 1.25, i * .12, { layer: 0, alpha: .8 }); try { particleBurst(u.x, u.y - u.h * .9, 18, ['#ffffff', '#dff8ff'], 120, 1.1, 5, 160); } catch (e) {} });
      await sleep(600); apply(); await sleep(700); P.pose = null; },
    xuehuiTick(u) { foot(44, u, .9, 0, { layer: 0, alpha: .55, life: .7 }); },
  };
  // 喊招接口：配音条目（运行时补进配乐库）+ 槽 → 配音 id 列表（排在该槽原有条目前面）
  const VG = '癸 · 角色配音（出招喊话）';
  const VOT = {
    lib_r681_shenle__jimie: { name: '神乐·寂灭仙曲（统一音色 12-10 候选1）', file: 'lib29/r681_shenle_jimie_1.mp3', slot: 'shenle:ult', dur: 2.56, desc: '“九音录，寂灭仙曲！”' },
    lib_r681_shenle__wanlai: { name: '神乐·万籁归元（12-10 候选1）', file: 'lib29/r681_shenle_wanlai_1.mp3', slot: 'shenle:' + ID.wl, dur: 2.9, desc: '“九音录，万籁归元！”' },
    lib_r681_shenle__fengxian: { name: '神乐·风弦（12-10 候选1）', file: 'lib29/r681_shenle_fengxian_1.mp3', slot: 'shenle:' + ID.fx, dur: 1.93, desc: '风弦喊招' },
    lib_r681_shenle__timing: { name: '神乐·心弦替命（12-10 候选1）', file: 'lib29/r681_shenle_timing_1.mp3', slot: 'shenle:' + ID.tm, dur: 1.96, desc: '心弦·替命喊招' },
    lib_r681_shenle__huihun: { name: '神乐·回魂引（12-10 候选1）', file: 'lib29/r681_shenle_huihun_1.mp3', slot: 'shenle:' + ID.hh, dur: 2.04, desc: '“九音录，回魂引！”' },
    lib_r681_linxue__xueluohuichun: { name: '林雪·雪落回春（12-10 候选1）', file: 'lib29/r681_linxue_xueluohuichun_1.mp3', slot: 'linxue:' + ID.xh, dur: 1.88, desc: '“雪落，回春。”' },
  };
  try { const T = window.BGM_LIB && BGM_LIB.tracks; if (T) for (const id in VOT) if (!T[id]) T[id] = Object.assign({ no: 'R681', group: VG, kind: 'voice', vol: 1 }, VOT[id], { desc: '小云雀 12-10 · ' + VOT[id].desc + '（只在测试版，作者未挑先用候选 1）' }); } catch (e) {}
  const VO = {}; for (const id in VOT) (VO[VOT[id].slot] = VO[VOT[id].slot] || []).push(id);
  function applyVO() { try { const V = window.VOICE29; if (!V || !V.SLOT) return false; for (const s in VO) { if (VO[s] && VO[s].length) V.SLOT[s] = [...VO[s], ...(V.SLOT[s] || []).filter(x => !VO[s].includes(x))]; }
      Object.assign(V.NAMES, { ['shenle:' + ID.wl]: '神乐·万籁归元', ['shenle:' + ID.fx]: '神乐·风弦', ['shenle:' + ID.tm]: '神乐·心弦替命', ['shenle:' + ID.hh]: '神乐·回魂引', ['linxue:' + ID.xh]: '林雪·雪落回春' }); return true; } catch (e) { return false; } }
  if (!applyVO()) addEventListener('load', () => setTimeout(applyVO, 500));

  // ---------- 出招 ----------
  const clearBad = u => { let n = 0; const bf = u.buffs || {}; for (const k of ['stun', 'frozen', 'burn']) if (bf[k]) { bf[k] = 0; n++; } if (u.frozenFx) { u.frozenFx = 0; n++; } if (u._r666kneel) { u._r666kneel = 0; n++; } return n; };
  A[ID.wl] = async function (P) { P.rage = 0;
    await FX.wanlai(P, () => { for (const u of heroes()) { const h = R831.gain(P,u,'r681wl'), m = u.maxmp - u.mp; u.hp += h; u.mp = u.maxmp; const c = clearBad(u);
        ft(u, '+' + Math.round(h), '#7dffa8', 44); ft(u, '气血灵力全满', '#fff4d8', 28, 40); if (c) ft(u, '净化', '#e8fff4', 28, 74); LOG.push(['wl', u.name, Math.round(h), Math.round(m), c]); } }); };
  A[ID.fx] = async function (P) { const b = B(); let u = b && b.__r681ally; if (b) b.__r681ally = null; if (!u || !u.alive || u === P) u = heroes().filter(x => x !== P).sort((a, c) => c.atk - a.atk)[0];
    if (!u) return; P._r681cdFx = C.FX_CD + 1;
    await FX.fengxian(P, u, () => { u.gauge = 999; ft(u, '立即行动', '#bff0ff', 38); LOG.push(['fx', u.name]); }); };
  A[ID.hh] = async function (P) { const b = B(); let u = b && b.__r681ally; if (b) b.__r681ally = null; if (!u || !canRevive(u)) u = downed()[0];
    if (!u) return; if (b) b._r681hh = 1;
    await FX.huihun(P, u, () => { if (!canRevive(u)) { ft(u, '魂已散', '#ff9a8a', 36); return; } u.alive = true; u.hp = Math.max(1, R831.gain(P,u,'r681hh')); u.pose = null; u.gauge = 0; u.hurt = 0; if (u.buffs) { u.buffs.stun = 0; u.buffs.frozen = 0; } u.frozenFx = 0;
      ft(u, '回魂 +' + u.hp, '#e8fff4', 46); LOG.push(['hh', u.name, u.hp]); }); };
  A[ID.tm] = async function (P) { const b = B(); let u = b && b.__r681ally; if (b) b.__r681ally = null; if (!u || !u.alive) u = autoAlly(b);
    if (!u) return; await FX.timing(P, u, () => { u._r681tm = C.TM_N; ft(u, '心弦系命', '#ffe7b0', 38); LOG.push(['tm', u.name]); }); };
  A[ID.xh] = async function (P) { const v = C.XH_HOT + C.XH_HOT_T * (TIER('linxue', ID.xh) - 1); P._r681cd = C.XH_CD + 1;
    await FX.xuehui(P, () => { for (const u of heroes()) { const h = R831.amount(P,u,u.maxhp * C.XH_NOW); u.hp += h; u._r681hot = { n: C.XH_N, v }; ft(u, '+' + h, '#7dffa8', 42); ft(u, '回春', '#dff8ff', 28, 40); LOG.push(['xh', u.name, h]); } }); };
  // 音障：原演出 / 护盾不动，放完再加全队「受到伤害 -15%」
  { const o = A.yinzhang; if (o) A.yinzhang = async function (P) { const r = await o.apply(this, arguments); for (const u of heroes()) { (u.bx || (u.bx = {})).r681yz = { v: C.YZ_DR, n: C.YZ_N }; ft(u, '受伤 -' + Math.round(C.YZ_DR * 100) + '%', '#9fd3ff', 30, 70); } LOG.push(['yzdr']); return r; }; }

  // ---------- 替命：挡致死 ----------
  const downed = () => allHeroes().filter(canRevive);
  function canRevive(u) { return u && !u.alive && !u._r666dead && !u._gone; }
  function autoAlly(b) { const M = b && b._r666; if (M && M.sw && M.sw.arr) { const s = M.sw.arr.find(s => s.st === 'lit' && s.tgt && s.tgt.alive); if (s) return s.tgt; } return heroes().sort((a, c) => a.hp / a.maxhp - c.hp / c.maxhp)[0]; }
  function trigger(u) { u._r681tm = 0; u._r681inj = 0; try { floatText(u.x, u.y - u.h - 110, '替命', '#ffe7b0', 60, 1.3, typeof BRUSH !== 'undefined' ? BRUSH : undefined); } catch (e) {} FX.timingHit(u); snd('sfx_buff', .8); LOG.push(['tmHit', u.name, u.hp]); }
  applyDamage = (o => function (t, d) { const g = t && t.side === 'hero' && t.alive && t._r681tm > 0;
    try { const v = t && t.side === 'hero' && t.alive ? bxv(t, 'r681yz') : 0; if (v && d > 0) arguments[1] = Math.max(1, Math.round(d * (1 - v))); } catch (e) {}   // 音障：受到伤害 -15%
    const r = o.apply(this, arguments);
    try { if (g) { if (!t.alive && !t._r666dead) { t.alive = true; t.hp = 1; t.pose = null; trigger(t); } else if (t._r681inj && !(t._r666hm > 0) && t.alive) trigger(t); } } catch (e) {} return r; })(applyDamage);
  // r666 的机制伤害直接改血（不走 applyDamage）：首领行动 / 我方出手期间把替命借成 r666 的护命位，用掉了就算替命触发
  let depth = 0;
  function inject() { if (depth++ > 0) return; for (const u of heroes()) if (u._r681tm > 0 && !(u._r666hm > 0)) { u._r666hm = 1; u._r681inj = 1; } }
  function settle() { if (--depth > 0) return; depth = 0; for (const u of allHeroes()) if (u._r681inj) { if (!(u._r666hm > 0) && u.alive) trigger(u); else { u._r666hm = 0; u._r681inj = 0; } } }
  enemyAct = (o => async function () { inject(); try { return await o.apply(this, arguments); } finally { settle(); } })(enemyAct);

  // 要点选我方的招：cand 候选（min：候选多于几个才弹点选，否则直接用默认）
  const PICK = {
    distortion: { title: '时空扭曲', hint: '点一名队友展开时空罩', min: 1, cand: () => heroes(), def: () => autoAlly(B()) },
    [ID.tm]: { title: '心弦 · 替命', hint: '点一名队友系上心弦', min: 1, cand: () => heroes(), def: () => autoAlly(B()) },
    [ID.fx]: { title: '风 弦', hint: '点一名队友（不能选神乐自己），让他立即行动', min: 1, cand: P => heroes().filter(u => u !== P), def: (P, c) => c[0] },
    [ID.hh]: { title: '回 魂 引', hint: '点一名倒地的队友，引魂救回', min: 1, cand: () => downed(), def: (P, c) => c[0] },
  };
  // ---------- 出招入口：替命点选队友、冷却 / 怒气拦截 ----------
  doHeroAction = (o => async function (k) { const b = B(), P = b && b.P;
    if (b && P) {
      if (k === ID.xh && P._r681cd > 0) { try { toast('雪落回春冷却中（还剩 ' + P._r681cd + ' 回合）', 1600); } catch (e) {} return; }
      if (k === ID.wl && (P.rage || 0) < C.WL_RAGE) { try { toast('怒气不足（' + Math.floor(P.rage || 0) + '/100）', 1600); } catch (e) {} return; }
      if (k === ID.fx && P._r681cdFx > 0) { try { toast('风弦冷却中（还剩 ' + P._r681cdFx + ' 回合）', 1600); } catch (e) {} return; }
      if (k === ID.hh && (b._r681hh || !downed().length)) { try { toast(b._r681hh ? '回魂引本场已用过' : '没有可救的倒地队友', 1600); } catch (e) {} return; }
      const pk = PICK[k], cand = pk && !b.__r681ally ? pk.cand(P) : null;
      if (pk && !b.__r681ally && cand.length > pk.min) { const cost = (X.shenle[k] || {}).cost || 0; if (P.mp < cost) { try { toast('灵力不足', 1500); } catch (e) {} return; } b.state = 'r681pick'; b.r681k = k; b.menu = null; b.r681T0 = performance.now(); b.r681sel = pk.def(P, cand); return; }
    }
    inject(); try { return await o.apply(this, arguments); } finally { settle(); } })(doHeroAction);

  // ---------- 秘传菜单：万籁归元紧跟寂灭仙曲；雪落回春冷却 ----------
  if (typeof window.MIZHUAN_LIST === 'function') { const o = window.MIZHUAN_LIST; window.MIZHUAN_LIST = function () { const L = o.apply(this, arguments); try { const b = B(), P = b && b.P; if (!P) return L; const who = P.ally || 'hero';
      if (who === 'shenle') { const r = Math.floor(P.rage || 0), it = { k: ID.wl, name: '万籁归元', cost: 0, costLabel: '怒气 100', tag: '必杀', desc: R831.description(ID.wl), disabled: r < C.WL_RAGE, why: '怒气不足（' + r + '/100）' };
        const i = L.findIndex(x => x.k === 'ult'); L.splice(i < 0 ? 0 : i + 1, 0, it); }
      for (const it of L) { if (it.k === ID.xh && P._r681cd > 0) { it.disabled = true; it.why = '冷却中（还剩 ' + P._r681cd + ' 回合）'; it.desc = X.linxue[ID.xh].desc + ' · 冷却中（还剩 ' + P._r681cd + ' 回合）'; } if (it.k === ID.tm) it.tag = '替命';
        if (it.k === ID.hh) { const b2 = B(); if (b2._r681hh) { it.disabled = true; it.why = '本场已用过（每场限一次）'; } else if (!downed().length) { it.disabled = true; it.why = '没有可救的倒地队友'; } } }
      if (L.length > 1) { const i = L.findIndex(x => x.k === 'none'); if (i >= 0) L.splice(i, 1); } } catch (e) { console.warn('R681 mi', e); } return L; }; }

  // ---------- 每帧：回合开始（回春 / 冷却 / 替命计时）、替命点选 ----------
  const hitU = (t, u) => (t = window.R711 ? R711.toW(t) : t, Math.abs(t.x - u.x) < Math.max(70, (u.w || 120) * .5) && t.y < u.y + 30 && t.y > u.y - (u.h || 200) - 30);
  updateBattle = (o => function (dt) { const b = B();
    if (b && b.state === 'r681pick') { const t = typeof input !== 'undefined' && input.tapped; if (t && performance.now() - b.r681T0 > 150) { input.tapped = null;
        const pk = PICK[b.r681k], u = pk && pk.cand(b.P).find(u => hitU(t, u));
        if (u) { snd('ui_confirm'); b.__r681ally = u; b.state = 'menu'; doHeroAction(b.r681k); }
        else { snd('ui_cancel'); b.state = 'menu'; b.menu = { sel: null, sub: null }; } } }
    const wasRun = b && b.state === 'run'; const r = o.apply(this, arguments);
    try { if (b && wasRun && b.state === 'menu' && b.active && b.active.side === 'hero') { const u = b.active;
        if (u._r681cd > 0) u._r681cd--; if (u._r681cdFx > 0) u._r681cdFx--;
        if (u._r681tm > 0) { u._r681tm--; if (!u._r681tm) LOG.push(['tmEnd', u.name]); }
        const h = u._r681hot; if (h && h.n > 0 && u.alive) { const v = R831.amount('linxue',u,u.maxhp * h.v); u.hp += v; h.n--; ft(u, '+' + v, '#7dffa8', 38); ft(u, '回春', '#dff8ff', 26, 36); FX.xuehuiTick(u); LOG.push(['hot', u.name, v, h.n]); if (h.n <= 0) u._r681hot = null; } } } catch (e) { console.warn('R681 tick', e); }
    return r; })(updateBattle);
  drawBattle = (o => function () { o.apply(this, arguments); const b = B(); if (!b) return; const now = performance.now() / 1000;
    try { const c7 = window.R711 && R711.push(); try { for (const u of allHeroes()) if (u.alive && u._r681tm > 0) FX.timingMark(u, now); } finally { if (c7) R711.pop(); }
      if (b.state === 'r681pick') { ctx.save();
        const pk = PICK[b.r681k] || PICK[ID.tm];
        const c7b = window.R711 && R711.push(); for (const u of pk.cand(b.P)) { const sel = u === b.r681sel, a = .55 + Math.sin(now * 4) * .25; ctx.save(); ctx.translate(u.x, u.y - 6); ctx.scale(1, .32); ctx.lineWidth = sel ? 6 : 4; ctx.strokeStyle = `rgba(255,214,140,${sel ? .95 : a})`; ctx.beginPath(); ctx.arc(0, 0, 86, 0, 7); ctx.stroke(); ctx.restore(); } if (c7b) R711.pop();
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `30px ${typeof BRUSH !== 'undefined' ? BRUSH : 'serif'}`; textOutline(pk.title, 640, 258, '#ffe9b0', '#1a0800', 5);
        ctx.font = `600 16px ${typeof FONT !== 'undefined' ? FONT : 'sans-serif'}`; textOutline(pk.hint + ' · 点空白处返回', 640, 292, '#f0e2c0', 'rgba(0,0,0,.8)', 3); ctx.restore(); } } catch (e) {} })(drawBattle);

  // ---------- 测试面板 ----------
  function learnAll() { for (const [w, id] of [['shenle', ID.tm], ['shenle', ID.hh], ['linxue', ID.xh], ['shenle', ID.fx]]) SK4.learn(w, id); }
  (function addBtn(n) { const pan = document.getElementById('dbgPanel'); if (!pan) { if ((n || 0) < 40) setTimeout(() => addBtn((n || 0) + 1), 500); return; }
    const h = document.createElement('h4'); h.textContent = 'R681 新技能（万籁归元 / 风弦 / 替命 / 回魂引 / 雪落回春）'; const row = document.createElement('div'); row.className = 'row';
    const b1 = document.createElement('button'); b1.textContent = '一键学会新技能'; b1.onclick = () => { learnAll(); pan.hidden = true; try { toast('已学会：风弦、心弦·替命、回魂引、雪落回春（万籁归元神乐在队即有）'); } catch (e) {} };
    const b2 = document.createElement('button'); b2.textContent = '战斗中：神乐怒气 100'; b2.onclick = () => { const b = B(); const u = b && allHeroes().find(u => u.ally === 'shenle'); if (u) { u.rage = 100; toast('神乐怒气 100'); } else toast('不在战斗或神乐不在场'); pan.hidden = true; };
    row.append(b1, b2); const put = () => { if (!pan.contains(row)) pan.append(h, row); }; put(); new MutationObserver(put).observe(pan, { childList: true }); })();

  window.R681 = { C, ID, FX, VO, applyVO, LOG, learnAll, trigger, inject, settle, autoAlly, downed, PICK };
})();
