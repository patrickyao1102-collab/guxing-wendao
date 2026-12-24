// R852 · 装备获取途径（作者 12-18 同意 Codex R852 方案）
// 一、剧情极品：主属性取同阶成语值，四条通用属性、两个孔；只在剧情节点给，不进商店。
// 二、首领首杀必掉本阶成品 + 上等料 4 份 + 珍稀料 1 份；重复挑战小概率（主线 10%，层主 15%）。
// 三、精英怪、万妖塔宝箱（一到五层改引魂档，全塔 13 件）、大支线补一件本阶成品。
// 四、成语装备、套装只走打造 / 合成：掉落和宝箱里出现的都换成同格普通件。
// 悬赏榜、幸运转轮在 r852/board.js；回炉、七星八卦用料在 r813_forge.js；试炼在 r411_trial.js；兵甲坊精品柜在 r402_shop.js。
(() => {
'use strict';
if (!window.GEARFUSE || !window.R831Gear || !window.R844 || !window.CRAFT || typeof ITEM_DB === 'undefined') return;
const G = GEARFUSE, CR = CRAFT, G6 = GEAR6, F = () => (S.flags = S.flags || {}), H = () => S.hero;
const ELS = ['jin','mu','shui','huo','tu'], SLOTS = ['weapon','wrist','armor','shoe','acc'];
const SLOT_CN = {weapon:'兵器',wrist:'护腕',armor:'衣甲',shoe:'鞋履',acc:'饰品'};
const MAIN = {weapon:'atk',wrist:'atk',armor:'def',shoe:'def',acc:'maxhp'};
const rnd = Math.random, pick = a => a[Math.floor(rnd() * a.length)];
const tierLv = lv => Math.min(3, Math.max(1, Math.ceil((lv || 1) / 10)));
const heroTier = () => tierLv(H()?.lv || 1);
// [副属性条数, 孔数]。绿件、蓝件、紫坯（镶满两孔即紫）、宝箱件（两条一孔）。
const QUAL = {green:[2,0], blue:[3,1], purple:[4,2], chest:[2,1]};
const QCN = {green:'绿件', blue:'蓝件', purple:'紫坯', chest:'成品'};
const nm = id => ITEM_DB[id]?.name || id;
const idiom = id => R831Gear.find(id)?.j === 3;
const banned = id => { const it = ITEM_DB[id]; return !it || it.set389 || it.set847 || it.part847 || idiom(id) || it.story852; };

// ---------- 底子：同档同部位同五行的普通件（不含成语、套装） ----------
function bases(tier, slot, el) {
  const rows = R831Gear.rows.filter(r => r.tier === tier && r.slot === slot && r.type === slot);
  const row = rows.find(r => r.el === el) || rows[0];
  if (!row) return [];
  const ok = row.ids.filter((id, j) => j < 3 && ITEM_DB[id] && !banned(id) && !G6.NO_FORGE?.[id]);
  return ok.length ? ok : [row.ids[0]];
}
function makeFrom(base, q, el) {
  const b = ITEM_DB[base]; if (!b?.slot) return null;
  el = el || WX5.GEAR[base] || b.wx || pick(ELS);
  if (q === 'chest' && rnd() < .2) q = 'blue';
  const [n, k] = QUAL[q] || QUAL.green;
  const xid = G.newInst(base, G.rollCommonLines(base, n, el), k, null, el);
  const r = H().fg[xid]; if (r) r.r852 = q;
  return xid;
}
function make(tier, slot, el, q) {
  el = el || pick(ELS); slot = slot || pick(SLOTS);
  const list = bases(Math.min(3, Math.max(1, tier)), slot, el);
  return list.length ? makeFrom(pick(list), q, el) : null;
}
// 实例直接进行囊：不能再走 addItem 的掉落随机钩子（会把实例再摇一遍）。
function give(xid) { if (!xid) return null; const h = H(); h.bag[xid] = (h.bag[xid] || 0) + 1; return xid; }
const matsOf = (g, el) => Object.keys(CR.MAT).filter(k => ITEM_DB[k] && CR.MAT[k].g === g && CR.MAT[k].c && (!el || CR.MAT[k].wx === el));
function giveMats(g, n, el) {
  const out = {};
  for (let i = 0; i < n; i++) { const l = matsOf(g, el); const id = pick(l.length ? l : matsOf(g)); if (!id) continue; addItem(id, 1); out[id] = (out[id] || 0) + 1; }
  return Object.entries(out).map(([id, c]) => nm(id) + ' ×' + c);
}
const upper = t => t <= 1 ? 1 : 2;   // 本阶上等料：练气用一品料，凝丹、引魂用二品料
const label = xid => nm(xid) + '（' + (QCN[H().fg[xid]?.r852] || '成品') + '）';
// 战斗结算页按物品名找图标：掉落一栏只写名字，品质看图标外框和行囊。

// ---------- 首领 ----------
const MINI = {xingwolf:'wrist', songxiao:'weapon', chuanshanjia:'armor'};
const KING = {boar:'shoe', wolf:'wrist', leopard:'weapon', spider:'acc', treant:'armor', rhino:'weapon'};
const MAINB = [
  [/周虎|方烈/,'blue','wrist'], [/魔虎/,'blue','shoe'], [/炼魂谷头目/,'blue','acc'], [/邪修弟子/,'blue','wrist'],
  [/炼魂谷长老/,'purple','armor'], [/龙犀/,'blue','weapon'], [/魔狮/,'blue','shoe'], [/天鹏/,'purple','acc'], [/虎蛟王/,'purple','weapon']
];
const SKIP = /神秘高手|试战|首领测试|切磋|比试|演武|兽火|鬼火/;
const LORD_SLOT = ['weapon','armor','wrist','shoe','acc'];
function bossRule(c, title, names, lv) {
  if (SKIP.test(title) || c.trial || c.cannotLose) return null;
  if (c.tower && c.boss) return {key:'tw' + c.tower, tier:3, q:'purple', slot:LORD_SLOT[(c.tower - 1) % 5], lord:1, two:c.tower === 6, cleared:!!F()['tw_clear_' + c.tower]};
  if ((c.r854Tower && !c.tower) || /镇链/.test(title)) return {key:'twe:' + title, tier:3, q:'blue', slot:null};
  if (c.yw) {
    const y = (window.R370_YW || []).find(q => q.id === c.yw) || {};
    return {key:'yw:' + c.yw, tier:tierLv(Math.max(lv, y.lv || 0)), q:'blue', slot:y.mini ? MINI[c.yw] : KING[c.yw], king:!y.mini};
  }
  const s = title + ' ' + names;
  for (const [re, q, slot] of MAINB) if (re.test(s)) return {key:'b:' + re.source, tier:tierLv(lv), q, slot};
  return null;
}
function bossLoot(b, rule) {
  const c = b.cfg, f = F(), got = (f.r852boss ||= {});
  const r298 = String(c.title || (b.enemies && b.enemies[0] && b.enemies[0].name) || 'boss');
  const first = !got[rule.key] && !rule.cleared && !(rule.key.startsWith('b:') && f.xs_boss?.[r298]);
  got[rule.key] = (got[rule.key] || 0) + 1;
  const t = rule.tier, out = [];
  let slot = rule.slot || SLOTS[(f.r852rot = ((f.r852rot || 0) + 1)) % 5];
  if (first) {
    if (rule.two) {
      (f.r852pend ||= []).push({t, q:'purple', n:2, title:'殷无赦遗宝'});
      out.push('引魂紫坯 ×2（战后自选部位）');
    } else {
      const x = b.r1224got ? null : give(make(t, slot, null, rule.q)); if (x) out.push(nm(x));   // 12-24：层主首通已经由 R1224 给了那件（两条满值、两孔），这件旧的紫坯不再重复给
    }
    out.push(...giveMats(upper(t), 4), ...giveMats(3, 1));
  } else {
    out.push(...giveMats(upper(t), 2));
    if (rnd() < .3) out.push(...giveMats(3, 1));
    if (rnd() < (rule.lord ? .15 : .10)) { const x = give(make(t, null, null, 'green')); if (x) out.push(nm(x)); }
  }
  return out;
}
// ---------- 精英怪 ----------
function eliteLoot(b, lv) {
  const es = b.enemies || [], out = [];
  const purple = es.some(e => /^精英·/.test(e.name || '')), gold = es.some(e => /^金灵·/.test(e.name || ''));
  if (!purple && !gold) return out;
  const tower = /^wyt/.test(world.mapName || ''), t = tower ? 3 : tierLv(lv);
  if (purple && tower) {
    if (rnd() < .10) { const x = give(make(3, null, null, rnd() < .3 ? 'blue' : 'green')); if (x) out.push(nm(x)); }
    if (rnd() < .15) out.push(...giveMats(3, 1));
  } else if (purple) {
    if (rnd() < .08) { const x = give(make(t, null, null, rnd() < .3 ? 'blue' : 'green')); if (x) out.push(nm(x)); }
    out.push(...giveMats(upper(t), 1 + (rnd() < .5 ? 1 : 0)));
  }
  if (gold && rnd() < .25) { const r = rnd(); const x = give(make(t, null, null, r < .05 ? 'purple' : r < .65 ? 'blue' : 'green')); if (x) out.push(nm(x)); }
  return out;
}
if (typeof endBattle === 'function') {
  const eb = endBattle;
  endBattle = async function (win) {
    try {
      const b = battle;
      if (win && b && b.cfg && !b.r852done) {
        b.r852done = 1;
        const c = b.cfg, title = String(c.title || ''), es = b.enemies || [];
        const names = es.map(e => e.name || '').join(' '), lv = Math.max(1, ...es.map(e => e.lv || 0));
        const rule = bossRule(c, title, names, lv);
        const out = rule ? bossLoot(b, rule) : /兽火|鬼火/.test(title) ? eliteLoot(b, lv) : [];
        if (out.length) c.loot = (c.loot ? c.loot + '、' : '') + out.join('、');
      }
    } catch (e) { console.warn('R852 loot', e); }
    return eb.apply(this, arguments);
  };
}

// ---------- 万妖塔宝箱：一到五层原有装备换成引魂档，补到每层两件、六层三件 ----------
const CHEST_IDS = new Set();
const FEL = {1:'mu', 2:'jin', 3:'shui', 4:'huo', 5:'tu', 6:'shui'};
function t3(slot, el, seed) { const l = bases(3, slot, el); return l[seed % l.length]; }
function swapGear(items, n, seed) {
  for (const it of items || []) {
    const o = ITEM_DB[it[0]];
    if (!o?.slot || CHEST_IDS.has(it[0])) continue;
    const id = t3(o.slot, ELS.includes(o.wx) ? o.wx : FEL[n], seed++);
    if (id) { it[0] = id; CHEST_IDS.add(id); }
  }
}
function towerChests() {
  const C = window.R469?.CHEST; if (!C || C._r852) return; C._r852 = 1;
  for (const n of [2,3,4,5,6]) for (const z of Object.keys(C[n] || {})) (C[n][z] || []).forEach((ch, i) => swapGear(ch[2], n, i));
  const add = (n, z, i, slot) => { const ch = C[n]?.[z]?.[i]; if (!ch) return; const id = t3(slot, FEL[n], n + i); CHEST_IDS.add(id); ch[2].unshift([id, 1]); };
  add(2,'b',2,'armor'); add(3,'a',1,'weapon'); add(4,'b',0,'shoe'); add(6,'a',0,'weapon'); add(6,'b',1,'acc'); add(6,'c',2,'wrist');
  // 一到三层原来没有珍稀料：每层加一份。
  const rare = (n, z, i, id) => { const ch = C[n]?.[z]?.[i]; if (ch && ITEM_DB[id]) ch[2].push([id, 1]); };
  rare(2,'a',0,'m_tiejia'); rare(3,'b',1,'m_gupian');
  for (const [k, M] of Object.entries(TMAPS)) {
    if (!/^wyt/.test(k)) continue;
    const n = +((/^wyt_?f?(\d)/.exec(k) || [])[1]) || 1;
    (M.chests || []).forEach((ch, i) => swapGear(ch.items, n, i));
  }
  const f1 = TMAPS.wyt_f1c?.chests?.[0]; if (f1 && ITEM_DB.m_songxin) f1.items.push(['m_songxin', 1]);
  // 四、五层的新箱子开图时复制了老箱子的物品，按新表重算一次（位置不变，已开过的仍按位置记）。
  const R6 = window.R627;
  if (R6?.NEWCHEST && R6.oldLoot) for (const [name, list] of Object.entries(R6.NEWCHEST)) {
    const M = TMAPS[name], n = +name[3]; if (!M) continue;
    M.chests = list.map(([x, y, refs]) => ({c:x / 64 - .5, r:y / 64 - 1, items:R6.oldLoot(n, refs)})).filter(ch => ch.items.length);
  }
}
towerChests();

// ---------- 剧情极品 ----------
// 已有剧情装：第一次见到时升成剧情极品（基底不变，图标、套装、剧情判断照旧）。引魂档靠主属性倍率和副属性数值体现。
const STORY = [
  {id:'w_qingxiao', t:2},                                 // 第二章回府 · 云霆
  {id:'acc_zhaodan', t:2},                                // 第三章名录
  {id:'w_ningshuang', t:2},                               // 林雪入队
  {id:'a_yunlei', t:3, when:() => F().c9 >= 4},           // 第九章宝库
  {id:'r_yunlei', t:3, when:() => F().c9 >= 4},
  {id:'s_yunlei', t:3, when:() => F().c9 >= 4},
  {id:'w_tianshuang', t:3, when:() => F().c9 >= 4},
  // 作者 12-23：照雪是凝丹境的极品剑——基础攻击比同阶成语剑（38）高一截、三属三孔、三条全是攻击类满值、不挑灵根（云霆拿着不打折）。
  {id:'w_zhaoxue', t:2, main:48, lines:['atkP','crit','cd'], k:3, rev:1223},
  {id:'r_shuangwen', t:3}          // 塔二支线
];
// 新给的剧情装（第七章返宗论功、第八章突破引魂）。图借同部位引魂件。
const NEWJP = [
  {id:'jp852_lungong', name:'天剑论功袍', slot:'armor', t:2, wx:'shui', who:'linxue', icon:'g7_armor_2', when:() => R854.chapter() >= 8,
    desc:'第七章返宗，宗门论功所赐。青缎为底，襟上绣一柄小剑，是记功堂的旧制。'},
  {id:'jp852_beichen', name:'北辰护腕', slot:'wrist', t:3, wx:'jin', who:'hero', icon:'g7_wrist_2', when:() => !!F().r854_c8,
    desc:'突破引魂那夜，玉佩里落下的一对护腕。腕背七点星芒，正对北辰。'},
  {id:'jp852_jinglei', name:'惊雷玄甲', slot:'armor', t:3, wx:'huo', who:'yunting', icon:'g7_armor_1', when:() => !!F().r854_c8,
    desc:'云家旧藏的玄甲，甲片缝里压着雷纹。云霆入引魂后才穿得动。'},
  {id:'jp852_taxue', name:'踏雪无痕履', slot:'shoe', t:3, wx:'shui', who:'linxue', icon:'g7_shoe_3', when:() => !!F().r854_c8,
    desc:'林家传下的软履，踏雪不留痕。林雪入引魂后，鞋底的冰纹才亮起来。'}
];
const typeOf = it => it.slot;
function idiomMain(t, slot) { return R844.main(t, slot, true); }
for (const d of NEWJP) {
  if (ITEM_DB[d.id]) continue;
  // 不可枚举：测试工具按物品表挑装备时不会挑到剧情件（兵甲坊货签同样做法）。
  Object.defineProperty(ITEM_DB, d.id, {configurable:true, writable:true, enumerable:false, value:Object.assign({name:d.name, slot:d.slot, price:0, sell:0, lvReq:G6.LV[d.t], dang:d.t, rk:2, _lv10:1, r406:1,
    icon831:d.icon, wx:d.wx, forgeOnly:true, story852:1, desc:d.desc + '（需要 ' + G6.LV[d.t] + ' 级）'}, idiomMain(d.t, d.slot))});
  if (d.who === 'hero') ITEM_DB[d.id].heroOnly = true;
  WX5.GEAR[d.id] = d.wx;
}
function storyLines(base, t) {
  const slot = ITEM_DB[base].slot, row = R831Gear.rows.find(r => r.tier === Math.min(3, t) && r.type === slot);
  const keys = (row?.common || ['atkP','hpP','defP','crit']).filter(k => !G.FORGE_ONLY.includes(k));
  const pool = keys.slice(), out = [];
  while (out.length < 4 && pool.length) { const k = pool.splice(Math.floor(rnd() * pool.length), 1)[0]; const v = G.valOf(k, t); if (v) out.push(k + ':' + v[1]); }
  return out;
}
// 写明了主属性、词条、孔位的剧情剑（照雪）：照表给，不再随机。老存档里已经升过的只升不降：主属性取高的，玩家自己合成、开孔多出来的都留着。
function promoteSpec(xid, d) {
  const r = H().fg[xid], key = MAIN[ITEM_DB[d.id].slot], raw = CR.rawOf ? CR.rawOf(d.id)[key] : ITEM_DB[d.id][key];
  if (raw > 0) r.m = Math.max(+r.m || 1, Math.round(d.main / raw * 1000) / 1000);
  const best = d.lines.map(k => k + ':' + G.valOf(k, d.t)[2]), old = (r.s || []).filter(l => !d.lines.includes(String(l).split(':')[0]));
  r.s = (r.s || []).length > 4 ? best.concat(old).slice(0, 5) : best;
  r.k = Math.max(r.k || 0, d.k); r.jp852 = d.t; r.rev = d.rev;
}
function promote(xid, base, t) {
  const spec = STORY.find(d => d.id === base && d.main); if (spec) return promoteSpec(xid, spec);
  const r = H().fg[xid], it = ITEM_DB[base], key = MAIN[it.slot], want = idiomMain(t, it.slot)[key];
  const raw = CR.rawOf ? CR.rawOf(base)[key] : it[key];
  if (raw > 0 && want > 0) r.m = Math.max(+r.m || 1, Math.round(want / raw * 100) / 100);
  const have = new Set((r.s || []).map(l => String(l).split(':')[0]));
  for (const ln of storyLines(base, t)) { if ((r.s ||= []).length >= 4) break; const k = ln.split(':')[0]; if (!have.has(k)) { r.s.push(ln); have.add(k); } }
  r.k = Math.max(r.k || 0, 2); r.jp852 = t;
}
function locate(id) {
  const h = H();
  for (const [slot, v] of Object.entries(h.equip || {})) if (v === id) return {who:'hero', slot};
  for (const [k, eq] of Object.entries(S.allyEq || {})) for (const [slot, v] of Object.entries(eq || {})) if (v === id) return {who:k, slot};
  if ((h.bag?.[id] || 0) > 0) return {who:null};
  return null;
}
function swap(loc, from, to) {
  const h = H();
  if (loc.who === 'hero') { applyItemStats(from, -1); h.equip[loc.slot] = to; applyItemStats(to, 1); }
  else if (loc.who) S.allyEq[loc.who][loc.slot] = to;
  else { if (!(h.bag[from] -= 1)) delete h.bag[from]; h.bag[to] = (h.bag[to] || 0) + 1; }
}
function upgradeStory() {
  const f = F(), done = (f.r852jp ||= {}), h = H(); let n = 0;
  // 老存档：以前按旧表升过的照雪，补成新表（穿着的先卸读数再装回去，人物面板跟着变）。
  for (const d of STORY) if (d.rev && done[d.id]) for (const x of Object.keys(h.fg || {})) {
    const r = h.fg[x]; if (r.b !== d.id || !r.jp852 || r.rev === d.rev) continue;
    const loc = locate(x), worn = loc?.who === 'hero';
    if (worn) applyItemStats(x, -1);
    promoteSpec(x, d); CR.reg(x, true);
    if (worn) applyItemStats(x, 1);
    n++;
  }
  for (const d of STORY) {
    if (done[d.id] || !ITEM_DB[d.id] || (d.when && !d.when())) continue;
    // 先找已经分出来的独立件，再找原型件。
    const inst = Object.keys(h.fg || {}).find(x => h.fg[x].b === d.id && !h.fg[x].jp852 && locate(x));
    if (inst) {
      const loc = locate(inst), worn = loc.who === 'hero';
      if (worn) applyItemStats(inst, -1);
      promote(inst, d.id, d.t); CR.reg(inst, true);
      if (worn) applyItemStats(inst, 1);
      done[d.id] = inst; n++; continue;
    }
    const loc = locate(d.id); if (!loc) continue;
    const el = WX5.GEAR[d.id] || ITEM_DB[d.id].wx;
    const xid = G.newInst(d.id, [], 2, null, ITEM_DB[d.id].dang === 3 ? null : el);
    promote(xid, d.id, d.t);
    for (const key of ['refine','gems']) if (h[key]?.[d.id] && !(h.bag[d.id] > 1)) { h[key][xid] = h[key][d.id]; delete h[key][d.id]; }
    CR.reg(xid, true);
    swap(loc, d.id, xid);
    done[d.id] = xid; n++;
  }
  return n;
}
async function giveNew() {
  const f = F(), done = (f.r852jp ||= {}), shown = [];
  for (const d of NEWJP) {
    if (done[d.id] || !d.when()) continue;
    const xid = G.newInst(d.id, [], 2, null, null);
    promote(xid, d.id, d.t); CR.reg(xid, true); done[d.id] = xid;
    const ally = d.who !== 'hero' && (S.party || []).includes(d.who) && window.allyEqOf ? allyEqOf(d.who) : null;
    if (ally) { const old = ally[d.slot]; if (old) H().bag[old] = (H().bag[old] || 0) + 1; ally[d.slot] = xid; }
    else give(xid);
    const whoCN = d.who === 'hero' ? '叶孤星' : (PARTY_DB?.[d.who]?.name || d.who);
    shown.push({icon:'item:' + xid, id:xid, name:d.name, count:ally ? whoCN + '已换上' : '×1',
      desc:G6.TIER_CN[d.t] + ' · 剧情极品　主属性同阶成语值 · 四条属性 · 两个孔。' + d.desc});
  }
  if (shown.length && window.itemGet) await itemGet(shown, '剧情极品');
}
// 标签：剧情极品按目标档显示。
const label0 = G6.label;
G6.label = id => {
  const r = S.hero?.fg?.[id];
  if (r?.jp852) return G6.TIER_CN[r.jp852] + ' · 剧情极品';
  return label0(id);
};

// ---------- 大支线补一件本阶成品 ----------
const SQ = {qy_ledger:'wrist', xt_lamps:'acc', xt_room3:'shoe', xt_fake:'acc', xt_thirty:'armor', xt_lamp:'weapon',
  ml_case:'armor', dx_east:'shoe', elite:'weapon', r496_chen:'acc', r522_jiansui:'weapon'};
async function paySide() {
  const f = F(), sq = f.sq || {}, paid = (f.r852sq ||= {});
  const id = Object.keys(SQ).find(k => sq[k]?.s === 3 && !paid[k]); if (!id) return false;
  paid[id] = 1;
  const x = give(make(Math.max(2, heroTier()), SQ[id], null, rnd() < .3 ? 'blue' : 'chest'));
  const q = (window.SQ_DEFS || []).find(v => v.id === id);
  if (x && window.itemGet) await itemGet([{icon:'item:' + x, id:x, name:nm(x), count:'×1', desc:G6.label(x) + '　' + (ITEM_DB[x].subs || []).join('，')}], '支线加赠 · ' + (q?.name || '支线'));
  return true;
}

// ---------- 成语、套装不从掉落和宝箱出；塔箱装备按引魂档生成 ----------
const add0 = addItem;
addItem = function (id, n) {
  try {
    const src = window.__gfSrc, it = ITEM_DB[id];
    if (it?.slot && typeof id === 'string' && !id.includes('~') && !window.R852_GIVING) {
      n = n == null ? 1 : n;
      if (CHEST_IDS.has(id) && /^wyt/.test(world?.mapName || '') && src !== 'drop') {
        for (let i = 0; i < n; i++) give(makeFrom(id, 'chest'));
        return;
      }
      if ((src === 'drop' || src === 'chest') && banned(id) && !it.story852) {
        const t = G.tierOfId(id), el = WX5.GEAR[id] || it.wx || pick(ELS);
        const alt = bases(Math.min(3, t), it.slot, el)[0];
        if (alt && alt !== id) return add0.call(this, alt, n);
      }
    }
  } catch (e) { console.warn('R852 add', e); }
  return add0.apply(this, arguments);
};

// ---------- 闲时处理：剧情极品、支线加赠、自选部位 ----------
const calm = () => S.hero && S.started !== false && world?.map && !battle && !dialog && !choice && !world.locked && !S.menu && S.hud !== false &&
  (typeof sysPanel === 'undefined' || !sysPanel) && !S.fade && (!window.LOADING_SHOWN || LOADING_SHOWN() === 0) && !window.R852?.busy();
let working = false;
async function choosePend() {
  const p = F().r852pend; if (!p?.length) return false;
  const job = p[0], got = [];
  for (let i = 0; i < job.n; i++) {
    const k = await choose(job.title + ' · 选一个部位（' + (i + 1) + ' / ' + job.n + '）', SLOTS.map(s => SLOT_CN[s]));
    const x = give(make(job.t, SLOTS[Math.max(0, Math.min(4, k | 0))], null, job.q)); if (x) got.push(x);
  }
  p.shift();
  if (got.length && window.itemGet) await itemGet(got.map(x => ({icon:'item:' + x, id:x, name:nm(x), count:'×1', desc:G6.label(x) + '　' + (ITEM_DB[x].subs || []).join('，')})), job.title);
  return true;
}
function boot() {
  const f = F();
  // 首次装上本模块：已完成的支线不补发，避免老档一次弹一串。
  if (!f.r852init) { f.r852init = 1; const sq = f.sq || {}, paid = (f.r852sq ||= {}); for (const k of Object.keys(SQ)) if (sq[k]?.s === 3) paid[k] = 1; }
}
setInterval(async () => {
  if (working || !calm()) return;
  working = true;
  try { boot(); upgradeStory(); await giveNew() ; if (!(await choosePend())) await paySide(); }
  catch (e) { console.warn('R852 tick', e); }
  working = false;
}, 1200);

window.R852Gear = {make, makeFrom, give, bases, giveMats, bossRule, bossLoot, eliteLoot, CHEST_IDS, STORY, NEWJP, upgradeStory, giveNew, SQ, QUAL, QCN, label, tierLv, heroTier, banned, SLOTS, SLOT_CN, ELS, matsOf, upper};
})();
