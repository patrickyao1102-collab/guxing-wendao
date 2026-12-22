// ================= R943 · 并蒂青莲（一对玉佩，《星湖月下》的谢礼，作者 12-23 定）=================
// · 饰品，五属三孔，不是套装部件；主属性、属性数值按送出那一刻叶孤星所在的境界取该段上限。两只各是独一件，各镶各的宝石。
// · 一男一女各佩一枚、两人一同上场：两人各多 5% 减伤。只戴一枚、同为男子或同为女子，都没有加成。
// · 别处打不到、造不出：不进掉落和打造池，不能卖、不能回炉、不能当合成材料。
// · 看过《星湖月下》以后，下次见到周砚时给；老存档看过的也照此补发一次（S.flags.bd1223 记着只给一回）。
// 单独关掉：网址加 ?bdoff（已经拿到手的照样能戴，只是不再送、没有成对加成）。
(function () {
  if (typeof ITEM_DB === 'undefined' || typeof S === 'undefined') return;
  const OFF = new URLSearchParams(location.search).has('bdoff'), F = () => (S.flags = S.flags || {});
  const LINES = ['hpP', 'defP', 'atkP', 'crit', 'spdP'], MALE = { hero: 1, yunting: 1, luochen: 1 }, FEM = { linxue: 1, shenle: 1 };
  const RX = /^c_bd[ab]_\d$/, isBd = id => RX.test(id || ''), idOf = (h, t) => 'c_bd' + h + '_' + t;
  const LORE = '周砚打银簪那几天，顺手磨的一对青玉佩，雕着并蒂的两朵青莲。';
  const root = w => String(w || '').replace(/^(w_|b_)/, '');
  // 谁戴着、凑没凑齐
  function wearers() { const out = []; try { for (const w of ['hero', ...(S.party || [])]) { const e = GEAR5.eqOf(w); if (e && isBd(e.acc)) out.push(w); } } catch (e) {} return out; }
  const sex = w => MALE[root(w)] ? 'm' : FEM[root(w)] ? 'f' : (() => { try { const n = (PARTY_DB[w] || {}).name; return /林雪|神乐/.test(n) ? 'f' : /云霆|洛尘/.test(n) ? 'm' : ''; } catch (e) { return ''; } })();
  function state() { const L = wearers(), m = L.filter(w => sex(w) === 'm'), f = L.filter(w => sex(w) === 'f'); return { on: !OFF && m.length > 0 && f.length > 0, m, f, n: L.length }; }
  const RULE = '一男一女各佩一枚、一同上场时，两人各多 5% 减伤。';
  const status = () => state().on ? '并蒂同心：两人各多 5% 减伤，已生效。' : '未凑齐：须一男一女各佩一枚。';
  function reg() {
    if (!window.GEARFUSE || !GEARFUSE.addGiven || !window.R844 || !R844.main || !window.GEAR5 || !window.R847 || !window.R813) return false;
    for (let t = 1; t <= 9; t++) for (const h of ['a', 'b']) { const id = idOf(h, t); if (ITEM_DB[id]) continue; const m = R844.main(t, 'acc', true);
      ITEM_DB[id] = { name: '并蒂青莲', slot: 'acc', maxhp: m.maxhp, def: m.def, price: 0, sell: 0, noSell: 1, noForge: 1, story852: 1, lvReq: (t - 1) * 10 + 1, desc: LORE + RULE + '只戴一枚，或两枚都给男子、都给女子戴，没有加成。' };
      GEARFUSE.addGiven(id, () => ({ s: LINES.map(k => k + ':' + GEARFUSE.valOf(k, t)[2]), k: 3 }));
      Object.defineProperty(ITEM_DB[id], 'lore467', { configurable: true, get: () => LORE + RULE + status() }); }
    try { window.REFINE_WRAP && REFINE_WRAP(); } catch (e) {}
    if (!R847._bd) { R847._bd = 1; const o = R847.effects; R847.effects = function (who, fx) { const r = o.apply(this, arguments); try { const q = state(); if (q.on && (q.m.includes(who) || q.f.includes(who))) fx.guard = (fx.guard || 0) + .05; } catch (e) {} return r; };
      const s0 = R813.salvage; R813.salvage = id => isBd(id) ? null : s0.apply(R813, [id]); }
    return true;
  }
  let n = 0; const tm = setInterval(() => { if (reg() || ++n > 200) clearInterval(tm); }, 100);
  // ---- 图标（Codex R1029，256 见方；圆底照装备图标那一套）----
  const IC = { ok: false, im: new Image() }; IC.im.onload = () => { IC.ok = true; }; IC.im.src = 'r943/bingdi.webp?v=1';
  if (typeof itemIcon === 'function') itemIcon = (o => function (id, x, y, r) {
    if (!isBd(id) || !IC.ok) return o.apply(this, arguments);
    ctx.save(); const g = ctx.createRadialGradient(x, y - r * .2, r * .1, x, y, r); g.addColorStop(0, 'rgba(58,86,84,.92)'); g.addColorStop(1, 'rgba(12,20,22,.94)'); ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = Math.max(1.5, r * .09); ctx.strokeStyle = '#8a9a86'; ctx.stroke();
    const s = r * 2.02; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(IC.im, x - s / 2, y - s / 2, s, s); ctx.restore();
  })(itemIcon);
  // ---- 送：看过《星湖月下》以后，下次见到周砚 ----
  const due = () => { const f = F(); return !OFF && ((f.sq || {}).r943_yuexia || {}).s >= 3 && !f.bd1223 && !!ITEM_DB[idOf('a', 1)]; };
  let busy = false;
  async function gift() {
    if (busy || !due()) return false; busy = true;
    try {
      await say('周砚', '叶师兄，打簪子那几天，我还磨了一对玉佩，叫「并蒂青莲」。您收着，当我谢您的。');
      await say('叶孤星', '一对啊？行，我收下。哪天送得出去，再来谢你的手艺。');
      const t = Math.min(9, Math.max(1, Math.ceil((S.hero.lv || 1) / 10))), A = idOf('a', t), B = idOf('b', t);
      F().bd1223 = t; addItem(A, 1); addItem(B, 1);
      const row = id => ({ icon: 'item:' + id, name: ITEM_DB[id].name, count: '×1', desc: LORE + RULE });
      if (window.itemGet) await itemGet([row(A), row(B)], '周砚所赠'); else toast('获得：并蒂青莲 ×2', 2600);
      return true;
    } finally { busy = false; }
  }
  if (window.R943Q) { const t0 = R943Q.talk, m0 = R943Q.mark;
    R943Q.talk = async function (name) { if (name === '周砚' && due() && !(window.R943S && R943S.on())) return await gift(); return t0.apply(this, arguments); };
    R943Q.mark = function (name) { return name === '周砚' && due() || m0.apply(this, arguments); }; }
  // 回到天剑宗时提一句，免得不知道他在等
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (m) { const r = o.apply(this, arguments); try { if (m === 'tj_life_court' && due() && !F().bd_tip) { F().bd_tip = 1; setTimeout(() => { if (due()) toast('周砚在院里找你', 2600); }, 2600); } } catch (e) {} return r; })(tileSetMap);
  window.R943PAIR = { state, due, gift, isBd, reg, status };
})();
