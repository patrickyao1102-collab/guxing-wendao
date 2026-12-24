// ================= R943 · 天剑宗外门支线新人物（8 人：李木、许大勺、温念、周砚、柳青青、唐小桃、纪霜、陆沉舟）。只进测试版 =================
// 作者 12-21：先只接第一阶段支线要用的人，生活区原有 12 人都不动。
// 图集：r943/<id>_walk.webp = 八向行走（2016×1200，五行 下/左下/左/左上/上，第 0 格站立、1–8 格行走，右侧镜像，格 224×240，脚底 112,232，160ms）
//       r943/<id>_idle.webp = 正面呼吸待机（1280×480，8 列 2 行共 16 帧，格 160×240，脚底 80,232，8fps）
// 对白是占位句，等 Gemini 按支线写好再换。
(function () {
  if (window.GX_RELEASE || typeof drawActorT !== 'function' || typeof tileSetMap !== 'function') return;
  const V = '?v=1', IM = {}, OK = {};
  const img = k => { if (!IM[k]) { const im = IM[k] = new Image(); im.onload = () => { OK[k] = 1; }; im.src = 'r943/' + k + '.webp' + V; } return OK[k] ? IM[k] : null; };
  // [名字, 图集 id, 地图, x, y, 朝向, 占位对白]
  const PEOPLE = [
    ['李木', 'limu', 'tj_life_garden', 1330, 1186, 'down', ['灵萝卜又少了几根……叶师兄，你说山里是不是有什么东西半夜来偷？']],
    ['柳青青', 'liuqingqing', 'tj_life_garden', 1880, 1210, 'down', ['这一畦浇完还有三畦。叶师兄，借过一下，水要洒到你鞋上了。']],
    ['许大勺', 'xudashao', 'tj_life_yard', 1320, 985, 'down', ['叶师兄！今儿的汤我多放了两把灵菇，你尝尝，鲜不鲜？']],
    ['周砚', 'zhouyan', 'tj_life_court', 1420, 1010, 'down', ['……没、没什么，我就是在这儿站一会儿。叶师兄你别多问。']],
    ['唐小桃', 'tangxiaotao', 'tj_life_court', 760, 1290, 'down', ['叶师兄叶师兄，你听说没有？东院有人半夜偷偷出门，你猜是谁？']],
    ['纪霜', 'jishuang', 'tj_life_court', 550, 850, 'down', ['外门的规矩，入夜不得乱走。叶师兄，你也一样。']],
    ['温念', 'wennian', 'tj_life_w1', 1144, 560, 'down', ['咳……叶师兄。药还温着，不碍事的，你别担心。']],
    ['陆沉舟', 'luchenzhou', 'tj_life_e1', 770, 430, 'down', ['……门上写着「闲人免进」。有事？']],
  ];
  const BY = {}; for (const p of PEOPLE) BY[p[0]] = p;
  const ROW = { down: [0, 0], downleft: [1, 0], left: [2, 0], upleft: [3, 0], up: [4, 0], downright: [1, 1], right: [2, 1], upright: [3, 1] };
  const DIRS = ['right', 'downright', 'down', 'downleft', 'left', 'upleft', 'up', 'upright'];
  drawActorT = (orig => function (a, now) {
    const p = a && !a.hidden && a._r943 && BY[a._r943];
    if (!p) return orig.apply(this, arguments);
    const s = a._r943s || (a._r943s = { dir: a.face || 'down', px: a.x, py: a.y, t0: 0, mv: false, mt: 0, face: a.face });
    const dx = a.x - s.px, dy = a.y - s.py, ms = performance.now(); s.px = a.x; s.py = a.y;
    if (Math.hypot(dx, dy) > .05) { s.dir = DIRS[(Math.round(Math.atan2(dy, dx) / (Math.PI / 4)) + 8) % 8]; s.mt = ms; }
    else if (a.face && a.face !== s.face) s.dir = a.face;
    s.face = a.face;
    const mv = ms - s.mt < 140; if (mv && !s.mv) s.t0 = ms; s.mv = mv;
    const sc = 95 / 224 * ((a.h || 112) / 112);
    ctx.save(); ctx.globalAlpha *= a.alpha ?? 1; ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 24, 7, 0, 0, 7); ctx.fill();
    ctx.translate(a.x, a.y); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    const idle = a._skin ? null : img(p[1] + '_idle'), walk = img(a._skin || p[1] + '_walk');   // _skin：换一身衣服（《星湖月下》便服）
    if (!mv && s.dir === 'down' && idle) {   // 正面停着：呼吸待机 16 帧
      const f = Math.floor(ms / 125) % 16;
      ctx.drawImage(idle, (f % 8) * 160, Math.floor(f / 8) * 240, 160, 240, -80 * sc, -232 * sc, 160 * sc, 240 * sc);
    } else if (walk) {
      const f = mv ? 1 + Math.floor((ms - s.t0) / (160 * (a._slow || 1))) % 8 : 0, r = ROW[s.dir] || ROW.down;
      if (r[1]) ctx.scale(-1, 1);
      ctx.drawImage(walk, f * 224, r[0] * 240, 224, 240, -112 * sc, -232 * sc, 224 * sc, 240 * sc);
    }
    ctx.restore();
  })(drawActorT);
  const enter = tileSetMap;
  tileSetMap = function () {
    const result = enter.apply(this, arguments);
    try {
      const m = world.mapName;
      for (const p of PEOPLE) {
        if (p[2] !== m || (world.actors || []).some(a => a._r943 === p[0])) continue;
        img(p[1] + '_idle'); img(p[1] + '_walk');
        const a = addActor('n_r943_' + p[1], p[3], p[4], p[0], '#cfd8ff');
        a._r943 = p[0]; a.face = p[5]; const P = p; a.npc = { name: p[0], mark: () => !!(window.R943Q && R943Q.mark(P[0])), talk: async () => { if (window.R943Q && await R943Q.talk(P[0])) return true; for (const l of P[6]) await say(P[0], l); } };
      }
    } catch (e) { console.warn('r943', e); }
    return result;
  };
  try { R846Memory.onLeave(() => { R846Memory.purge(IM); for (const k in OK) delete OK[k]; }); } catch (e) {}
  // 对话立绘（R943e，781×900，和主角立绘同规格）：一说话就有立绘；「周砚·便服」「柳青青·便服」留给约会剧情用
  const POR = { 李木: 'limu', 许大勺: 'xudashao', 温念: 'wennian', 周砚: 'zhouyan', 柳青青: 'liuqingqing', 唐小桃: 'tangxiaotao', 纪霜: 'jishuang', 陆沉舟: 'luchenzhou', '周砚·便服': 'zhouyan_bianfu', '柳青青·便服': 'liuqingqing_bianfu' };
  try { for (const [n, id] of Object.entries(POR)) { const key = 'p_r943_' + id; Object.defineProperty(IMG, key, { configurable: true, get() { const im = img('p/' + id); return im || undefined; } }); SPEAKERS[n] = Object.assign({}, SPEAKERS[n] || {}, { p: key, name: n.split('·')[0] }); } } catch (e) { console.warn('r943 portraits', e); }
  window.R943NPC = { PEOPLE };
})();
