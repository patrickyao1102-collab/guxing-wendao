// ================= R533 · 绛蘅迎战前四句台词各换一个姿势（Codex R527 定稿；只进测试版）=================
// 作者 11-30：「迎战绛蘅之前，是否有绛蘅的动画帧（不需要很多，有各种姿态变换，和剧情对话就可以）」。
// 四句对白 → 四个姿势：① 嘘（轻些，他在做梦）② 伸手相邀（在我梦里过完快活的一生）③ 招手（送你去见想见的人）④ 迎战。
// 每换一句先放一小段过渡（5 帧，16 帧/秒），再循环这个姿势（8 帧，8 帧/秒）。站的地方、大小和 R513 / R520 出场那套一致。
// 只替 R473 的「立像」那一层（APPEAR.standee）；对白结束开打、或离开内苑，姿势复位成原来的待机。
(function () {
  if (typeof TMAPS === 'undefined') return;
  let M = null; const IM = {};
  fetch('r527_meta.json?v=1').then(r => r.json()).then(j => { M = j; }).catch(() => {});
  const fr = (g, i) => { const k = g + '_' + String(i + 1).padStart(3, '0'); let o = IM[k]; if (!o) { o = IM[k] = new Image(); o.src = 'r527/' + k + '.webp?v=1'; } return o.complete && o.naturalWidth ? o : null; };
  const preload = () => { if (!M) return; for (const g in M.g) for (let i = 0; i < M.g[g].n; i++) fr(g, i); };
  const LINE = [['嘘轻些', 'hush', 'idle_to_hush'], ['可他们外头', 'offer', 'hush_to_offer'], ['你心里也藏着', 'beckon', 'offer_to_beckon'], ['真是位不解风情', 'battle_ready', 'beckon_to_battle_ready'], ['既然不肯乖乖入梦', 'battle_ready', null]];
  const P = { pose: null, trans: null, t0: 0 };
  say = (o => function (who, text) { try { if (who === '绛蘅' && M) { const n = String(text || '').replace(/（[^）]*）/g, '').replace(/[^一-鿿]/g, '');
      for (const [k, pose, tr] of LINE) if (n.startsWith(k)) { preload(); P.trans = M.g[tr] ? tr : null; P.pose = pose; P.t0 = performance.now() / 1000; break; } } } catch (e) {} return o.apply(this, arguments); })(say);
  const ready = g => { const G = M && M.g[g]; if (!G) return false; for (let i = 0; i < G.n; i++) if (!fr(g, i)) return false; return true; };
  const hook = () => { const A = window.R473 && R473.APPEAR; if (!A || A._r533 || !A.standee) return !!A && !!A._r533; const orig = A.standee;
    A.standee = function (g, now) {
      if (P.pose && M && !(typeof battle !== 'undefined' && battle) && ready(P.pose) && (!P.trans || ready(P.trans))) {
        const t = performance.now() / 1000 - P.t0; let grp = P.pose, i;
        if (P.trans) { const T = M.g[P.trans], d = T.n / T.fps; if (t < d) { grp = P.trans; i = Math.min(T.n - 1, Math.floor(t * T.fps)); } else { const G = M.g[P.pose]; i = Math.floor((t - d) * G.fps) % G.n; } }
        else { const G = M.g[P.pose]; i = Math.floor(t * G.fps) % G.n; }
        const im = fr(grp, i); if (im) { g.drawImage(im, M.xy[0], M.xy[1], M.canvas[0], M.canvas[1]); return true; } }
      return orig.apply(this, arguments); };
    A._r533 = 1; return true; };
  if (!hook()) { const t = setInterval(() => { if (hook()) clearInterval(t); }, 500); }
  // 开打 / 离开内苑：复位
  setInterval(() => { try { if (P.pose && ((typeof battle !== 'undefined' && battle) || !/wyt_f1/.test(world.mapName || ''))) P.pose = P.trans = null; } catch (e) {} }, 500);
  window.R533 = P;
})();
