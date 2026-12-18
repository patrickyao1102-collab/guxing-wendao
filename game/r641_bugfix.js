// ================= 12-09 查bug 小修补（只进测试版；见 查bug报告_1209.md）=================
(function () {
  if (typeof TMAPS === 'undefined' || typeof tileSetMap !== 'function') return;
  // ① 苍月城地下一层 · 阴湿密道（m_xx_b1）：南边「返回山坡入口」的传送阵前面一整排（第 204 行）是墙，阵在墙外，人走不过去 → 回不了地面。
  //    只把阵正上方那一格宽的口子（x 139–148，第 203–204 行）打开，别的不动。地下图是后来才建的，所以进图时再补。
  const fixB1 = def => { if (!def || def._r641) return; if (!(def.exits || []).some(e => e.to === 'm_cy_north' && e.y === 205 && e.x === 139)) return;
    def._r641 = 1; (def.open = def.open || []).push([139, 203, 10, 2]); };
  tileSetMap = (orig => function (name) { try { if (name === 'm_xx_b1') fixB1(TMAPS.m_xx_b1); } catch (e) {} return orig.apply(this, arguments); })(tileSetMap);
  // ② 12-11 查bug：第三章任务「去天剑宗据点禀报」点任务栏自动寻路，被领到街上的说书先生那里（他头上有支线「!」），一直走不到据点。
  //    原因：寻路表把「据点」算在玄天城街上（xt_city），可据点长老早已搬进据点正厅莲台（r239_sect.js，xt_sect_hall）。
  //    → 只有测试版有 r239，所以这里（也只进测试版）加一条：任务里写「据点禀报」的，目的地改成据点正厅、去找据点长老。
  try { const R = window.QUEST_ROUTE && QUEST_ROUTE.RULES; if (R && TMAPS.xt_sect_hall && (TMAPS.xt_sect_hall.npcs || []).some(n => n.name === '据点长老'))
    R.unshift([/据点禀报/, () => ({ map: 'xt_sect_hall', pick: '据点长老' })]); } catch (e) {}
  // ③ 12-11 查bug：第四章「苍月炼魂」的任务在寻路表里一条都没有——「去城主府」被当成玄天城城主府（第六章那条规则），
  //    点任务栏会领着人出苍月城南门往幽影林走；后面「北郊荒林 / 白岩坑底 / 地底 / 炼魂密室」点了只说「没有固定地点」。补上：
  try { const R = window.QUEST_ROUTE && QUEST_ROUTE.RULES; if (R && TMAPS.m_cy_council && TMAPS.m_cy_north && TMAPS.m_xx_b1 && TMAPS.m_xx_b2) {
    R.unshift([/苍月炼魂：下到炼魂密室/, () => ({ map: 'm_xx_b2' })]);
    R.unshift([/苍月炼魂：(顺着石阶下到地底|救下被关的人)/, () => ({ map: 'm_xx_b1' })]);
    R.unshift([/苍月炼魂：(出北门|去林中白岩坑底)/, () => ({ map: 'm_cy_north' })]);
    // R839 与寒星剑宝箱共用调查光点、标签和方向提示。按存档进度一次只指一处。
    const rock = () => S.flags.cyn_fm === 1 ? '巨石阵眼' : '巨石残纹';
    if (window.R134_BEACON) R134_BEACON.list.push({ map: 'm_cy_north', name: rock, label: rock,
      when: () => S.flags.ch4s === 2 && (S.flags.cyn_fm || 0) < 2 });
    R.unshift([/苍月炼魂：去林中白岩坑底/, () => ({ map: 'm_cy_north', pick: rock() })]);
    R.unshift([/苍月炼魂：去城主府/, () => ({ map: 'm_cy_council' })]); } } catch (e) {}
})();
