// R861 · NPC 日常对话分层（作者 12-18：214 个只会一句 / 一成不变的 NPC，台词由 Gemini 写）
// 三层：常规（洗牌抽，不连着重复）+ 剧情档位（进新档第一次见面先说「新消息」）+ 支线后（回响只说一次，之后并入常规）
// 天剑宗按时辰（卯午酉戌子）、城镇按剧情夜加句。数据在 r861/npc_lines_data.js（window.NPCL_DATA）。
// 只包在进地图时、最外层：支线 / 主线 / 探案要说话时，一律让原来的对话先说。不改任何原剧本文件。
(() => {
  'use strict';
  if (typeof tileSetMap !== 'function' || typeof say !== 'function') return;
  const F = () => (S.flags = S.flags || {});
  const DATA = () => window.NPCL_DATA || {};
  const REG = m => /^(tj_|qingzhu|wbg_)/.test(m) ? 'tj' : /^(qy_|lin_|hf_)/.test(m) ? 'qy' : /^m_(cy|yy)/.test(m) ? 'cy' : 'xt';
  const EARLY = { tj: ['甲', '乙'], qy: ['A'], xt: ['甲'], cy: ['前', '后'] };
  let forced = null;                                       // 测试用：NPCL.preview('己')
  const TJ_SUB = [['丙·落云', f => (f.ly || 0) >= 1], ['丙·拍卖', f => (f.auc || 0) >= 1], ['丙·苍月', f => !!f.ch4], ['丙·玄天', f => !!f.ch3], ['丙·寨灭', f => !!f.ch2_done]];
  function stage(rg) {
    const f = F();
    if (forced && forced[rg]) return forced[rg];
    if (rg === 'tj') {
      if ((f.c9 || 0) >= 7) return '庚'; if ((f.c9 || 0) >= 1) return '己'; if ((f.zm || 0) >= 1) return '戊';
      if ((f.fz || 0) >= 10) return '丁'; if (f.ch2_depart) return '丙'; if (f.ch2_roam) return '乙'; return '甲';   // 1223：去掉 res_trained——那是第一章夜里练完剑就置的，比测灵碑、认识云霆都早，长老 / 女弟子 / 执事会提前说漏
    }
    if (rg === 'qy') { const fz = f.fz || 0; if (fz >= 6) return 'F'; if (fz >= 1) return 'E'; if (f.ch3_city) return 'D'; if (f.ch2_done) return 'B'; return 'A'; }
    if (rg === 'cy') { if ((f.fz || 0) >= 1) return '晚'; return (typeof window.CY_POST === 'function' && window.CY_POST()) ? '后' : '前'; }
    if ((f.fz || 0) >= 1) return '戊'; if (f.ly_fang || (f.ly || 0) >= 3) return '丁'; if ((f.ly || 0) >= 1) return '丙'; if ((f.auc || 0) >= 1) return '乙'; return '甲';
  }
  // 当前档位用到的键（天剑宗「丙」可细分，取最靠后的一档，再加上「丙」本身）
  function stageKeys(rg) {
    const s = stage(rg);
    if (rg === 'tj' && s === '丙' && !(forced && forced.tj)) { const f = F(); for (const [k, ok] of TJ_SUB) if (ok(f)) return [k, '丙']; }
    if (rg === 'xt') { const f = F(), ks = [s]; if ((f.auc || 0) >= 3) { ks.push('拍完后'); if (f.auc_nichang === 'fei') ks.push('拍完后·fei'); } return ks; }   // 拍卖会散场后（霓裳被飞云宗拍走时多两句）
    return [s];
  }
  const qDone = id => { const f = F(), q = (f.sq || {})[id]; if (q && q.s === 3) return true; if (id === 'dx_east') return !!f.dx_end; if (/^mk_/.test(id)) return f[id] === 2; return false; };
  const timeKey = (rg, map) => {
    if (rg === 'tj' && window.QZ_CLOCK && QZ_CLOCK.zone && QZ_CLOCK.zone(map)) { const s = F().qz_shi; return s ? s + '时' : null; }
    const t = typeof window.TOD === 'function' ? window.TOD() : ''; return t === 'night' ? '夜' : null;
  };
  const ST = key => { const f = F(); f.npcl = f.npcl || {}; return f.npcl[key] || (f.npcl[key] = { n: {}, a: {} }); };
  // 12-22：没进支线表的隐藏剧情（r212 陨星护腕、还长命锁）：轮到谁说，就让谁先说剧情，不被闲话挡住
  const STORY = {
    'qy_tea/说书先生': f => !f.qe && !!(f.ch3_night || f.ch3_city || f.ch3 || f.ch3_report),
    'qy_town/河边洗衣的姑娘': f => f.qe === 1,
    'qy_smith/王铁匠': f => f.qe === 3 && itemCount('m_yuntie') > 0,
    'qy_treasure/聚宝斋掌柜': f => !!f.qa_caught && f.qa_lock === 1,
    'qy_town/王婆婆': f => f.qa_lock === 2 };
  // 这个人身上有没走完的支线 / 主线要说话
  function wantsInner(n, E, map) {
    if (E.busy && E.busy()) return true;
    { const s = STORY[map + '/' + n.name]; if (s && s(F())) return true; }
    { try { const mk = n.mark; if (typeof mk === 'function' ? mk.call(n) : mk === true) return true; } catch (e) {} }   // fix1222c：玄天城、落云岭、第七章那几张图把 mark 改成了取值属性（直接就是 true/false），原来只认函数，主线对白会被闲话抢先
    const sq = F().sq || {}; let offer = false;
    for (const q of window.SQ_DEFS || []) {
      const st = sq[q.id] || { s: 0 };
      if (q.target && q.target[0] === map && q.target[1] === n.name && st.s === 1) return true;
      if (q.giver && q.giver[0] === map && q.giver[1] === n.name && st.s < 3) { let ok = true; try { ok = !q.cond || q.cond(); } catch (e) {} if (ok) { if (st.s > 0) return true; offer = true; } }
    }
    return offer ? 'offer' : false;
  }
  // 同一地区有支线 / 探案正在进行：带剧情逻辑的人（mix）全交给原来的对话
  function regionBusy(map) {
    const rg = REG(map), sq = F().sq || {};
    for (const q of window.SQ_DEFS || []) { const st = sq[q.id]; if (st && (st.s === 1 || st.s === 2) && q.giver && REG(q.giver[0]) === rg) return true; }
    return false;
  }
  async function play(n, seq, E) {
    for (const [who, text] of seq) await say(who === '@' ? ((E && E.narr) ? '' : n.name) : who, text);
  }
  // 挑一段要说的话；返回 null 表示这次没有新话
  function pickOnce(E, key, rg, map) {
    const st = ST(key);
    if (E.first && !st.f) { st.f = 1; return E.first; }
    for (const a of E.after || []) if (qDone(a.q) && a.once && a.once.length && !st.a[a.q]) { st.a[a.q] = 1; return a.once; }
    for (const s of stageKeys(rg)) { const nw = (E.news || {})[s]; if (nw && nw.length && !st.n[s]) { st.n[s] = 1; return nw; } }
    return null;
  }
  // 1223：还没认识云霆（测灵碑之前）时，常规闲话里提到他的那几句先不抽（集市老周「云霆那小子前天来买磨剑石」），认识以后照旧
  const tooEarly = l => { const f = F(); return !(f.ch2_roam || f.ch2_night || f.ch2_depart || f.ch2_done || f.ch3) && l.some(q => /云霆/.test(q[1] || '')); };
  function pool(E, rg, map) {
    const P = [], sk = stageKeys(rg), cur = sk[0];
    const dropped = ((E.drop || []).length && !(E.drop || []).includes(cur)) || (E.qdrop && qDone(E.qdrop)) || (E.adrop && (F().auc || 0) >= 3);
    if (!dropped) (E.base || []).forEach((l, i) => { if (rg !== 'tj' || !tooEarly(l)) P.push(['b' + i, l]); });
    for (const s of sk) ((E.stage || {})[s] || []).forEach((l, i) => { P.push(['s' + s + i, l]); P.push(['s' + s + i, l]); });
    for (const a of E.after || []) if (qDone(a.q)) (a.lines || []).forEach((l, i) => P.push(['a' + a.q + i, l]));
    const tk = timeKey(rg, map);
    if (tk) ((E.shi || {})[tk] || []).forEach((l, i) => { P.push(['t' + tk + i, l]); P.push(['t' + tk + i, l]); });
    return P;
  }
  // 洗牌袋：一轮抽完再洗，不连着两次一样
  function draw(key, P) {
    if (!P.length) return null;
    const st = ST(key), ids = [...new Set(P.map(p => p[0]))];
    let bag = (st.bag || []).filter(id => ids.includes(id));
    if (!bag.length) { bag = ids.slice(); for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; } if (bag.length > 1 && bag[0] === st.last) bag.push(bag.shift()); }
    // 加权：时辰句、档位句在池里出现两次，袋里优先抽它们
    const heavy = bag.findIndex(id => P.filter(p => p[0] === id).length > 1 && id !== st.last);
    const id = (heavy >= 0 && Math.random() < 0.5) ? bag.splice(heavy, 1)[0] : bag.shift();
    st.bag = bag; st.last = id;
    return P.find(p => p[0] === id)[1];
  }
  async function sayOld(n, inner, act) {
    if (typeof inner === 'function') return inner.call(n, act);
    const lines = Array.isArray(inner) ? inner : [inner || '……'];
    const pick = n.random ? [lines[Math.floor(Math.random() * lines.length)]] : lines;
    for (const l of pick) await say(n.name, l);   // 接了新话的人一律显示名字（坐在桌边的客人原来不显示，新旧话混着说时对不上）
  }
  function wrap(n, map) {
    if (!n || (n._npclFn && n.talk === n._npclFn)) return;   // 坐在桌边的客人是 hidden（人画在桌子图里），一样接新话
    const key = map + '/' + n.name, E = DATA()[key]; if (!E) return;
    const inner = n.talk, rg = E.region || REG(map);
    const mode = E.mode || (typeof inner === 'function' ? 'mix' : 'replace');
    const fn = async function (act) {
      // 支线还没接：派活和闲话轮着来，不当复读机；接了以后一律交给支线
      const w = wantsInner(n, E, map);
      if (w === true) return sayOld(n, inner, act);
      if (w === 'offer') { const st = ST(key); st.of = (st.of || 0) + 1; if (st.of % 2 === 1) return sayOld(n, inner, act); }
      if (E.innerStages && E.innerStages.includes(stage(rg))) return sayOld(n, inner, act);
      if (E.busyQ && E.busyQ.some(q => { const s = (F().sq || {})[q]; return s && (s.s === 1 || s.s === 2); })) return sayOld(n, inner, act);   // 案子进行中：走原来的探案对话
      if (E.oldFirst) { const st = ST(key); if (!st.o1) { st.o1 = 1; return sayOld(n, inner, act); } }   // 第一次见面先走原来的相遇剧情
      if (mode !== 'replace' && typeof inner === 'function' && regionBusy(map)) return sayOld(n, inner, act);
      const once = pickOnce(E, key, rg, map);
      if (once) { await play(n, once, E); if (mode === 'prefix') return sayOld(n, inner, act); return; }
      if (mode === 'inject') return sayOld(n, inner, act);
      // 前期档位（测灵碑前后 / 黑风寨没灭 / 初到玄天城）原来的话本来就对，很多还配了音：和新话轮着说
      const early = (E.early || EARLY[rg] || []).includes(stage(rg));
      // 原来的话按需轮着说：前期档位每两下一次；后期只有原对话里带商店/选项等功能的人（keepOld）才每三下一次，免得旧话过期
      if (early || (mode === 'mix' && E.keepOld)) { const st = ST(key); st.mx = (st.mx || 0) + 1; if (st.mx % (early ? 2 : 3) === 0) return sayOld(n, inner, act); }
      const seq = draw(key, pool(E, rg, map));
      if (!seq) return sayOld(n, inner, act);
      await play(n, seq, E);
      if (mode === 'prefix') return sayOld(n, inner, act);
    };
    n._npclFn = fn; n._npclInner = inner; n.talk = fn;
  }
  const orig = tileSetMap;
  tileSetMap = function (name) {
    const res = orig.apply(this, arguments);
    try { for (const a of world.actors || []) if (a.npc) wrap(a.npc, name); } catch (e) { console.warn('R861 NPCL', e); }
    return res;
  };
  window.NPCL = {
    stage, stageKeys,
    preview(s) { forced = s ? { tj: s, qy: s, xt: s, cy: s } : null; return forced; },   // 测试：NPCL.preview('己')；NPCL.preview() 复原
    reset(key) { const f = F(); if (f.npcl) { if (key) delete f.npcl[key]; else delete f.npcl; } },
  };
})();
