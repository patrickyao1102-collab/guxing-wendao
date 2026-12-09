// R642 测试版专用：测试面板精简 + 取消仆役房
// 作者 12-09 19:11：「测试版按钮你精简一下，把之前测试的、不用的都精简掉」「新的云海大亭是没有仆役房的，这个仆役房取消」
// 做法：只是把已定稿的新旧对比开关、作废的跳转按钮藏起来（存的选择不动，游戏里照旧用定稿那一版）；首领直打统一用页面最下方的「首领测试」。
(function () {
  // ---------- 1) 仆役房取消：地图删掉，传送列表里也就没有了 ----------
  try { if (typeof TMAPS !== 'undefined') { delete TMAPS.qingzhu_servant_room; const pav = TMAPS.qingzhu_upper_pavilion; if (pav && pav.exits) pav.exits = pav.exits.filter(e => e.to !== 'qingzhu_servant_room'); } } catch (e) {}

  // ---------- 2) 测试面板里藏掉的整段（按标题匹配）----------
  const HIDE_SEC = [
    /对话框（R381）/, /界面收起/, /支线台词/, /星旋 · 新地图建模/, /剧情对话 · 自动转向/, /四伙伴 · 新八向/, /叶孤星 · 新八向/,
    /人物大小 ·/, /地图缩放 ·/, /三、四层首领/, /一层三苑（三版画风/, /进图首领预告/, /一层内苑（R473/, /绛蘅战斗（/, /内苑梦傀战斗/,
    /一层明雷/, /首领战 \/ 出场配乐/, /绛蘅对话立绘/, /绛蘅第四轮/, /一层细修/, /手感（R535）/, /一层细化 R494/, /一层氛围 r495/,
    /载入画面地名题字/, /玄天城新布局 v5/, /万妖塔通跑接的素材/, /^灵晶特效对比/, /^骨骼动画妖兽/, /^即梦视频妖兽/,
  ];
  // 剧情跳转里作废的旧场景
  const HIDE_BTN = [/^贪狼破军·连升三级$/, /^宗主居所$/, /^魔族变身测试$/, /切回旧单张迷宫/];

  function slim(pan) {
    if (!pan) return;
    for (const h of pan.querySelectorAll('h4')) {
      if (!HIDE_SEC.some(re => re.test(h.textContent))) continue;
      // 标题和它后面的同级内容一直藏到下一个标题为止（各模块有的直接挂在面板上，有的包了一层 div）
      for (let el = h; el && !(el !== h && (el.tagName === 'H4' || el.querySelector && el.querySelector('h4'))); el = el.nextElementSibling) if (el.style.display !== 'none') el.style.display = 'none';
    }
    for (const b of pan.querySelectorAll('button')) if (HIDE_BTN.some(re => re.test(b.textContent.trim())) && b.style.display !== 'none') b.style.display = 'none';
  }
  const watch = pan => { slim(pan); new MutationObserver(() => slim(pan)).observe(pan, { childList: true, subtree: true }); };
  const p0 = document.getElementById('dbgPanel');
  if (p0) watch(p0); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); }
})();
