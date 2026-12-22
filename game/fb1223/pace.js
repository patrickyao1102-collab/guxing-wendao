// ================= FB1223 · 突破以后放慢节奏（作者 12-23 00:43 反馈第 8 条）=================
// 作者：「服下凝元丹突破后回小院睡觉，很快就到大殿接任务、云霆入队，接着连续出现请教传功长老、万妖塔试炼或直接下山等选择……建议放缓这一段节奏」
// 现在一次只有一件事：
//   睡到天亮 → 在自己屋里醒来，不再弹「直接去大殿」，自己走走、和杂役说说话，想去了再上大殿
//   → 大殿听任务、云霆入队，到这里停 → 任务栏「去大殿西侧找传功长老」→ 学完（或看过告辞）→「集市备货」→ 南边山门下山
//   → 万妖塔下山前谁也不提；第一次下山回到天剑宗，守剑长老头上才亮「！」、九州见闻才说副本开了。
// 旧存档：已经知道万妖塔的（r502_hint / r502_met）照旧能进；任务栏停在旧那句「东侧悬剑台可进万妖塔」的照旧往下走。
// 关掉：网址加 ?pace1223off（index.html 里那几处会退回原来的选项）
(() => {
  'use strict';
  if (window.PACE1223 || new URLSearchParams(location.search).has('pace1223off')) return;
  const F = () => (S.flags = S.flags || {});
  const T = k => ((window.L1223 || {}).pace || {})[k] || [];
  const SCHOOL = '去大殿西侧找传功长老，学一式新招（头一回不收剑诀）', BACK = '从演武广场南边山门出发（东口可补给）';
  const speak = async k => { for (const [w, t] of T(k)) if (String(t || '').trim()) { if (w) await say(w, t); else await narrate(t); } };
  const free = () => typeof battle !== 'undefined' && !battle && world && world.map && S.scene === drawMap && !world.locked && !dialog && !choice && !sysPanel && !S.menu && !(window.MAP_LOADING && MAP_LOADING());

  // ---------- 大殿之后：先传功，再集市 ----------
  const needSchool = () => { const f = F(); return !!(window.R779School && f.ch2_hall && !f.r779_lesson && !f.pace_cg && !f.ch2_depart); };
  async function next() {   // 传功这一步结束
    if (S.quest !== SCHOOL) return; F().pace_cg = 1; S.quest = BACK;
    try { if (T('toMarket').length) { const l = world.locked; world.locked = true; try { await speak('toMarket'); } finally { world.locked = l; } } else toast('演武广场东口就是天剑集市', 2400); } catch (e) {}
  }
  const hook = () => { const A = window.R779School; if (!A || A._pace) return !!A; A._pace = 1; const el = TMAPS.tj_hall && TMAPS.tj_hall.npcs.find(n => n.cx === 'teaching_elder');
    const wrap = o => async function () { const r = await o.apply(this, arguments); if (F().ch2_hall) await next(); return r; };
    A.talk = wrap(A.talk); if (el && typeof el.talk === 'function') el.talk = wrap(el.talk); return true; };
  hook();
  setInterval(() => { try { if (S.quest === SCHOOL && F().r779_lesson && !F().ch2_depart && free()) next(); } catch (e) {} }, 900);
  try { const R = window.QUEST_ROUTE; if (R && Array.isArray(R.RULES)) R.RULES.unshift([/^去大殿西侧找传功长老/, () => ({ map: 'tj_hall', pick: '传功长老' })]); } catch (e) {}

  // ---------- 万妖塔：第一次下山回来再开口 ----------
  const OUT = /^(qy_|hf_|xt_|m_|ly_|yy_|lin_(?!forest)|dh_|dx_|wbg_)/;
  tileSetMap = (o => function (name) { const r = o.apply(this, arguments);
    try { const f = F(); if (f.ch2_depart) {
        if (OUT.test(name)) f.pace_out = 1;
        else if (/^(tj_|qingzhu_)/.test(name) && !/^tj_(xiashan|shanmen|yunjie)$/.test(name) && !f.pace_back && (f.pace_out || f.ch2_done || f.ch3)) {
          f.pace_back = 1; const had = f.r502_hint || f.r502_met;
          if (!had) { f.r502_hint = 1; f.pace_tw = 1; }   // 守剑长老头上亮「！」，九州见闻自己弹「副本开启 · 万妖塔」（r532）
        } }
      if (name === 'tj_front' && f.pace_tw === 1 && !f.r502_met && !f.pace_twsay && (S.party || []).some(k => /yunting/.test(k)) && T('tower').length && window.SAY_LATER) { f.pace_twsay = 1; SAY_LATER(async () => { if (world.mapName !== 'tj_front') { F().pace_twsay = 0; return; } await speak('tower'); }); }   // 走过演武广场，两人才提起来
    } catch (e) {}
    return r; })(tileSetMap);

  window.PACE1223 = {
    SCHOOL, BACK,
    // index.html 大殿那一段收尾时来问：接下来做哪一件事
    async afterHall() { if (needSchool()) { await speak('toSchool'); S.quest = SCHOOL; } else S.quest = BACK; },
    hallToast: () => S.quest === SCHOOL ? '传功长老就在大殿西侧' : '问剑坪东口就是天剑集市',
    async dawn() { await speak('dawn'); },
  };
})();
