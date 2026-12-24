// ================= R1224 · 层主的金色材料必带满属性 + 层主必掉一件好装备（作者 12-23 06:03）=================
// 原话：「绛蘅掉的东西太差了」「万妖塔首领掉的那种打造材料，一定附带一条或者两条满属性的，这样打造出来的装备不就必定有了」
//   · 十种金框核心料（只有万妖塔首领掉）各带两条满属性，写在材料说明里。放进炉子，成品一定有这两条，而且是这件装备那一境界的最高值。
//     同一炉放两种不同的核心料：两种都算，最多三条。部位装不下的属性，换成这个部位最合适的（表里写明）。
//   · 层主首次打倒：必掉一件好装备——四条属性里两条满值、两个孔（原来是随机四条、数值随缘）。再战四小时一次：有一半机会掉一件（三条属性、一条满值、一孔）。
//   · 普通首领、小怪、宝箱的材料和掉落不变。老存档里已有的核心料一样算。
(function () {
  'use strict';
  const G = window.GEARFUSE, CR = window.CRAFT, R = window.R847, RG = window.R852Gear;
  if (!G || !CR || !R || !RG || window.R1224CORE) return;
  // 各部位能装的两条：[兵器, 护腕, 衣甲, 鞋履, 饰品]
  const ATK = { weapon: ['crit', 'cd'], wrist: ['atkP', 'crit'], armor: ['hpP', 'defP'], shoe: ['spdP', 'hpP'], acc: ['cd', 'crit'] };
  const HIT = { weapon: ['atkP', 'cd'], wrist: ['atkP', 'pj'], armor: ['hpP', 'defP'], shoe: ['spdP', 'defP'], acc: ['atkP', 'cd'] };
  const PJ = { weapon: ['pj', 'crit'], wrist: ['pj', 'atkP'], armor: ['hpP', 'defP'], shoe: ['spdP', 'hpP'], acc: ['crit', 'atkP'] };
  const DEF = { weapon: ['atkP', 'xx'], wrist: ['hpP', 'xx'], armor: ['hpP', 'defP'], shoe: ['defP', 'hpP'], acc: ['hpF', 'atkP'] };
  const HEAL = { weapon: ['heal', 'atkP'], wrist: ['hpP', 'atkP'], armor: ['hpP', 'defP'], shoe: ['spdP', 'hpP'], acc: ['heal', 'spdP'] };
  const FULL = { m_bahua: PJ, m_hzgen: HEAL, m_bhpo: ATK, m_bhgu: DEF, m_cyling: DEF, m_lnzhu: PJ, m_fhyu: HIT, m_chling: ATK, m_fcxiang: HIT, m_ymzhu: DEF };
  const SLOT = ['weapon', 'wrist', 'armor', 'shoe', 'acc'], CN = { weapon: '兵器', wrist: '护腕', armor: '衣甲', shoe: '鞋履', acc: '饰品' };
  const nm = k => (G.SUB2[k] || [k])[0] + ((G.SUB2[k] || [])[1] === '%' ? '%' : '');
  for (const id in FULL) { const it = ITEM_DB[id]; if (!it || it.r1224) continue; it.r1224 = 1;
    it.desc = String(it.desc || '') + '【必带两条满属性】放它打造，成品一定带着：' + SLOT.map(s => CN[s] + ' ' + FULL[id][s].map(nm).join('、')).join('；') + '。'; }
  const top = (k, t) => { const v = G.valOf(k, t); return v ? v[2] : 0; };
  // 必带的那几条：一种料两条；两种料各先出第一条，再补第二条，最多三条
  function must(ids, slot, t) { const u = [...new Set(ids.filter(i => FULL[i]))].slice(0, 2), out = []; if (!u.length || !slot) return out;
    const cap = u.length > 1 ? 3 : 2;
    for (const n of [0, 1]) for (const i of u) { const k = FULL[i][slot] && FULL[i][slot][n]; if (k && out.length < cap && !out.some(l => l[0] === k) && top(k, t)) out.push([k, top(k, t)]); }
    return out; }
  const keyOf = l => Array.isArray(l) ? l[0] : CR.parse(l)[0];
  function merge(lines, m) { if (!m.length) return lines; const rest = (lines || []).filter(l => !m.some(x => x[0] === keyOf(l))), n = Math.max((lines || []).length, m.length); return m.concat(rest).slice(0, n); }
  // 记住这一炉放了哪些料，摇完属性以后补上必带的
  let cur = null; const c0 = CR.craft;
  CR.craft = function (slots) { cur = (slots || []).map(s => !s ? null : typeof s === 'string' ? s : s.id).filter(Boolean); try { return c0.apply(this, arguments); } finally { cur = null; } };
  const l0 = R.lines;
  R.lines = function (base, a, n, pref, t) { const r = l0.apply(this, arguments);
    try { if (cur && cur.some(i => FULL[i])) { const it = ITEM_DB[(window.GEAR6 && GEAR6.baseOf(base)) || base] || ITEM_DB[base] || {}; return merge(r, must(cur, (a && a.part) || it.slot, t || G.tierOfId(base))); } } catch (e) { console.warn('R1224 core', e); }
    return r; };
  // ---------- 层主掉的那件装备 ----------
  // 第几层掉哪一境界：一、二层凝丹境，三层起引魂境
  const tierOf = n => n <= 2 ? 2 : 3, pick = l => l[Math.floor(Math.random() * l.length)];
  const PREF = { weapon: ['crit', 'atkP', 'cd', 'pj'], wrist: ['atkP', 'crit', 'hpP', 'pj'], armor: ['hpP', 'defP', 'defF', 'hpF'], shoe: ['spdP', 'hpP', 'defP', 'spdF'], acc: ['crit', 'cd', 'atkP', 'spdP'] };
  function lordGear(n, first) { const t = tierOf(n), slot = pick(SLOT), el = pick(RG.ELS), list = RG.bases(t, slot, el); if (!list.length) return null; const base = pick(list);
    const ks = PREF[slot].slice(), full = first ? 2 : 1, cnt = first ? 4 : 3, out = [];
    while (out.length < cnt && ks.length) { const k = ks.splice(Math.floor(Math.random() * Math.min(3, ks.length)), 1)[0], v = G.valOf(k, t); if (!v) continue; out.push([k, out.length < full ? v[2] : v[0] + Math.floor(Math.random() * (v[1] - v[0] + 1))]); }
    const xid = G.newInst(base, out, first ? 2 : 1, null, el), r = S.hero.fg && S.hero.fg[xid]; if (r) { r.r852 = first ? 'purple' : 'blue'; r.r1224 = n; } return xid; }
  // 首次：替掉原来那件「四条随机、数值随缘」的紫坯；殷无赦那两件自选部位的照旧，另外再给一件
  if (typeof RG.make === 'function' && typeof endBattle === 'function') {
    endBattle = (orig => async function (win) { let extra = null;
      try { const b = battle, c = b && b.cfg; if (win && c && c.tower && c.boss && !b.r1224) { b.r1224 = 1; const F = S.flags || {}, n = c.tower, first = !F['r1224lord_' + n] && !F['tw_clear_' + n];
        if (first || Math.random() < .5) { extra = lordGear(n, first); if (extra) { if (first) b.r1224got = 1; RG.give(extra); (S.flags = F)['r1224lord_' + n] = 1; } } } } catch (e) { console.warn('R1224 lord', e); }
      const r = await orig.apply(this, arguments);
      if (extra) try { const it = ITEM_DB[extra], t0 = Date.now(), iv = setInterval(() => { try { if (Date.now() - t0 > 180000) return clearInterval(iv);
        if (!(S.scene === drawMap && world.map && !world.locked && !battle && !dialog && !choice && !sysPanel && !S.menu && !(S.fade > .05) && !(window.IG_OPEN && IG_OPEN()) && !(window.LOADING_SHOWN && LOADING_SHOWN() > 0))) return;
        clearInterval(iv); if (window.itemGet) itemGet([{ icon: 'item:' + extra, id: extra, name: it.name, count: '×1', desc: it.desc || '' }], '层主遗宝'); } catch (e) { clearInterval(iv); } }, 400); } catch (e) {}
      return r; })(endBattle);
  }
  window.R1224CORE = { FULL, must, merge, lordGear, top };
})();
