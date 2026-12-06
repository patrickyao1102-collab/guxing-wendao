// ================= R484 · 绛蘅对话立绘换成 Codex R468 新画（只进测试版）=================
// 作者 11-29 04:18：「绛蘅的立绘你怎么还没改啊？就是那个对话立绘，怎么还是那个丑女人啊……好丑啊！你重画一下，我记得 Codex 不是已经画好了吗？」
// 用 Codex R468「1826 修订 · 游戏画风女首领选脸」那三版（跟林溪、林雪、云霆同一种画风，也跟 R472 战斗定稿一身打扮）：
//   A 回眸浅笑 / B 朱瞳侧望 / C 抬眼含笑。默认 B（最有妖气、又不老），测试面板能换 A / C / 旧版（记在本机 gx_r484_jh）。
// 对话框里的「平常」和打完以后「被打败」那张（r434_p_jiangheng_2）都先用这张新画（被打败的那张还没画，旧的那张也是老样子，就不用了）。
// 开战时右边划进来的大立绘（r434/cut_jiangheng）本来就好看，不动。
(function () {
  if (typeof IMG === 'undefined') return;
  const LSK = 'gx_r484_jh', NAME = { D: 'D R487 定稿（新）', A: 'A 回眸浅笑', B: 'B 朱瞳侧望', C: 'C 抬眼含笑', old: '旧版' };
  let MODE = 'D'; try { const v = localStorage.getItem(LSK + '_2'); if (v && NAME[v]) MODE = v; } catch (e) {}   // 作者 11-30 08:52「立绘讲过多少遍了，要换」→ 默认换成 Codex R487 定稿（D）；旧的记号作废，改存 _2
  const NEW = {};
  const want = v => { if (v === 'old' || NEW[v]) return; const im = new Image(); im.src = 'r484/p_jiangheng_' + v + '.webp?v=1'; NEW[v] = im; };
  want(MODE);
  // R574（12-03 23:40）作者 22:40：第三阶段她说话换成专用的凶厉立绘（朱瞳、两道血泪；Codex R574 定稿 C）。形态一、二照旧用上面那张
  const P3IM = new Image(); P3IM.decoding = 'async'; P3IM.src = 'r484/p_jiangheng_P3.webp?v=1';
  const P3ON = () => { try { const b = typeof battle !== 'undefined' && battle; if (!b || !P3IM.complete || !P3IM.naturalWidth) return false;
    return (b.enemies || []).some(e => e && e._tw && e._tw.n === 1 && (e._p3 || e._p3go)); } catch (e) { return false; } };
  for (const key of ['r434_p_jiangheng', 'r434_p_jiangheng_2']) {
    let old = IMG[key];   // r430 那边读好的旧图（读好以后它会往这里写，下面的 set 接住）
    try { Object.defineProperty(IMG, key, { configurable: true, enumerable: true, set(x) { old = x; },
      get() { if (P3ON()) return P3IM; if (MODE === 'old') return old; const im = NEW[MODE]; return im && im.complete && im.naturalWidth ? im : old; } }); } catch (e) {}
  }
  function set(v) { MODE = v; want(v); try { localStorage.setItem(LSK + '_2', v); } catch (e) {} mark(); }
  // ---------- 测试面板 ----------
  let row = null;
  function mark() { if (row) for (const b of row.querySelectorAll('button[data-v]')) b.className = b.dataset.v === MODE ? 'on' : ''; }
  try { const add = () => { const p = document.getElementById('dbgPanel'); if (!p || p.querySelector('[data-r484]')) return;
      const h = document.createElement('h4'); h.textContent = '11-29 新加 · 绛蘅对话立绘（Codex R468 新画，记在本机）'; h.setAttribute('data-r484', '1');
      row = document.createElement('div'); row.className = 'row';
      for (const v of ['D', 'A', 'B', 'C', 'old']) { const b = document.createElement('button'); b.textContent = '绛蘅立绘：' + NAME[v]; b.dataset.v = v; b.onclick = () => { set(v); try { say('绛蘅', '嘘——轻些。他正梦见老伴呢，在给她梳头，别吵醒他。'); } catch (e) {} }; row.appendChild(b); }
      p.appendChild(h); p.appendChild(row); mark(); };
    const watch = p => { add(); new MutationObserver(() => { if (!p.querySelector('[data-r484]')) add(); }).observe(p, { childList: true }); };
    if (document.getElementById('dbgPanel')) watch(document.getElementById('dbgPanel')); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}
  window.R484 = { set, get mode() { return MODE; } };
})();
