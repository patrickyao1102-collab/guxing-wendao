// R1219 · NPC 站位微调（作者 12-19：大师兄站在演武广场大殿台阶正中，和叶孤星叠在一起、挡上殿的路）
// 只挪「站着挡路」的人，不动剧情走位：进图后按候选点挑第一个能站人的位置；都站不了就留原地。
(() => {
  'use strict';
  if (typeof tileSetMap !== 'function') return;
  const MOVE = {
    // 地图: { 名字: [[x, y], ...候选（世界像素）] }
    tj_front: { 大师兄: [[3080, 1785], [3150, 1800], [2330, 1800]] },   // 原 (2620,1785) 在大殿台阶中间；挪到台阶右侧平地、壮汉弟子旁边
    tj_shanmen: { 守碑长老: [[1010, 672], [1000, 700], [960, 700]] },   // 12-19 长老悬赏：原 (1020,760) 离问剑碑远、脚踩在石板和草地交界处被梅枝挡住；挪到碑座右前方的石板上，贴着碑站
  };
  const orig = tileSetMap;
  tileSetMap = function (name) {
    const r = orig.apply(this, arguments);
    try {
      const M = MOVE[name], T = world.map && world.map.T;
      if (M && T) for (const a of world.actors || []) {
        const c = a.npc && M[a.npc.name]; if (!c || a._r1219spot) continue;
        for (const [x, y] of c) if (typeof canStand !== 'function' || canStand(T, x, y)) { a.x = x; a.y = y; if (a.home) a.home = [x, y]; a._r1219spot = 1; break; }
      }
    } catch (e) { console.warn('R1219 spots', e); }
    return r;
  };
})();
