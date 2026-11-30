// ================= R523 · 天剑宗各地图人物缩小一点（只进测试版）=================
// 作者 11-30 17:35：「天剑宗很多地图人物太大，适当缩小一点，这样子看起来舒服一点，但是不要缩小太多」。
// 天剑宗的室外图（演武广场、后山崖顶、落星坡、藏经阁外院、云阶松径、山门、山下林道）和天剑大殿：人物（含主角团、NPC）在原来的基础上 ×0.9。
// 集市（本来就缩到 .68）、青竹小院、玄天据点不动。
(function () {
  if (typeof CHAR_SCALE === 'undefined') return;
  const K = .9, MAPS = ['tj_front', 'tj_houshan', 'tj_luoxing', 'tj_scripture', 'tj_yunjie', 'tj_shanmen', 'tj_xiashan', 'tj_hall'];
  const apply = () => { for (const m of MAPS) { const k = '_r523_' + m; if (CHAR_SCALE[k]) continue; CHAR_SCALE[m] = +((CHAR_SCALE[m] || 1) * K).toFixed(3); CHAR_SCALE[k] = 1; } };
  setTimeout(apply, 0);
})();
