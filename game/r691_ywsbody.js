// ================= R691 · 殷无赦 P2 / P3 / P5 本体动作补帧去抖版（Codex R691 v2 快节奏版，只进测试版）=================
// 素材：Codex交付/R691_殷无赦本体补帧去抖/v2 → r691/<形态>/<动作>/001.webp…（与 r651 同裁框、同尺寸、同锚点；v2 逐帧重建，统一按 q90 webp 存（alpha 无损））。
//   待机不变，仍用 r651。正式版用的 r651 原帧一张不动。
// 接法：r651 拉到 index.json 后交给 R691.patch() 改这几段动作的帧数 / 命中帧；r651 取帧时先问 R691.src()，这几段换到 r691/ 目录。
// 命中：主命中帧用 Codex 命中时间.json 的 hit；招式特效（r651/fx、P5 fx663、P5 普攻分身特效）按「新命中 − 原命中」晚起手，命中仍对齐。
//   多段命中（寒月七剑 7 段、冥朝永夜 3 段）跟特效走：第 i 段 = 原第 i 段 + 同一延迟（特效是原速播放的，Codex 的 hits 间隔比特效里的剑落拉长了，hits_codex 只留作参考）。
// 关掉：在载入 r651 之前设 window.R691_OFF = true。
(function () {
  if (window.R691 || window.R691_OFF) return;
  const MJ = {"fps":24,"forms":{"p2":{"attack":{"n":48,"n0":24,"hit":28,"lag":15},"skill1":{"n":72,"n0":30,"hit":27,"lag":11,"hits":[27,28,29,30,31,34,35],"hits_codex":[27,32,37,42,47,52,57]},"skill2":{"n":64,"n0":30,"hit":38,"lag":19},"skill3":{"n":64,"n0":30,"hit":41,"lag":23},"hit":{"n":18,"n0":12}},"p3":{"attack":{"n":48,"n0":24,"hit":27,"lag":14},"breath":{"n":66,"n0":30,"hit":40,"lag":23},"bind":{"n":60,"n0":30,"hit":36,"lag":14},"shed":{"n":66,"n0":30,"hit":48,"lag":25},"hit":{"n":18,"n0":12}},"p5":{"attack":{"n":48,"n0":28,"hit":29,"lag":13},"bow":{"n":66,"n0":32,"hit":38,"lag":21},"night":{"n":68,"n0":32,"hit":39,"lag":20,"hits":[35,39,43],"hits_codex":[34,39,47]},"moon":{"n":72,"n0":32,"hit":50,"lag":29},"hit":{"n":18,"n0":12},"death":{"n":84,"n0":48}}}};
  const KV = 2;   // v1=1，v2=2
  let done = false;
  function patch(IX) { try { if (!IX || !IX.forms || done) return IX;
      for (const F of IX.forms) { const E = MJ.forms[F.id]; if (!E || !F.anim) continue;
        for (const k in E) { const c = F.anim.clips[k], e = E[k]; if (!c || c.n !== e.n0) continue;   // 原帧数对不上（素材又换过）就不动这一段
          c.n = e.n; if (e.hit) c.hit = e.hit; if (e.hits) c.hits = e.hits.slice(); if (c.ev) c.ev = { start: 1, end: e.n }; e.on = 1; } }
      done = true; } catch (er) { console.warn('R691', er); } return IX; }
  function src(p) { if (!done) return null; const m = /^(p[235])\/([a-z0-9]+)\/(\d{3}\.webp)$/.exec(p); if (!m) return null; const e = MJ.forms[m[1]] && MJ.forms[m[1]][m[2]]; return e && e.on ? 'r691/' + p + '?k=' + KV + '&' : null; }   // KV：换一版素材就加 1，免得浏览器拿到上一版同名帧（r651 会再接 ?v=12，无碍）
  function lag(key) { const m = /^(p[235])_([a-z0-9]+)$/.exec(key || ''); if (!m) return 0; const e = MJ.forms[m[1]] && MJ.forms[m[1]][m[2]]; return e && e.on && e.lag ? e.lag : 0; }
  window.R691 = { patch, src, lag, meta: MJ, get on() { return done; } };
  try { if (window.R651 && R651.ix && R651.ix()) patch(R651.ix()); } catch (er) {}   // r651 先拉到了 index.json（还没开打，没取过帧）就现在改
})();
