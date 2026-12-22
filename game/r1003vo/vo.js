// ================= R1003 · 支线剧情配音（12-23 小云雀 Seed Audio 1.5）=================
// 清单在 r1003vo/lines.js：[说话人, 原文, 文件编号]。台词改了字，对不上就不出声，不会念旧词。
// 找法：盯住对话框本身，按「说话人 + 台词汉字」整句对；一句被拆成几框时，第一框开始放，后面几框接着放完，不打断。
// 规矩：同一时间只有一条配音（再放之前先停旧的，不会自己叠自己）；快进、翻到下一句、对话框关掉就停；快进开着时一句都不放；
//   静音 / 关配音时不放；只停配音自己，不碰背景音乐。
(function () {
  'use strict';
  if (window.R1003VO || !window.R1003_LINES) return;
  const DIR = 'r1003vo/', V = window.R1003_VER || '1';
  const norm = t => { let s = String(t || ''); if (/^（[^）]*）$/.test(s)) s = s.slice(1, -1); return s.replace(/（[^）]*）/g, '').replace(/[^一-鿿]/g, ''); };
  const base = w => String(w || '').split('·')[0];
  const EX = new Map();
  for (const [w, t, id] of window.R1003_LINES) { const n = norm(t); if (!n) continue; for (const k of new Set([w, base(w)])) if (!EX.has(k + '|' + n)) EX.set(k + '|' + n, { id, n }); }
  const BY = {}; for (const [k, o] of EX) { const w = k.slice(0, k.indexOf('|')); (BY[w] = BY[w] || []).push(o); }
  // 返回 { id, n, part }：part = 这一框只是整句的开头一截
  function find(who, text) {
    const n = norm(text); if (!n) return null;
    if (base(who) === '云霆') return null;   // 12-23 05:09 作者：云霆到现在没有一句音色是对的 → 先全不出声，等重录
    for (const w of new Set([String(who || ''), base(who)])) {
      if (!w) continue;
      const e = EX.get(w + '|' + n); if (e) return { id: e.id, n: e.n, part: false };
      if (n.length >= 6) { const c = (BY[w] || []).filter(o => o.n.length > n.length && o.n.startsWith(n)); if (c.length === 1) return { id: c[0].id, n: c[0].n, part: true }; }
    }
    return null;
  }
  const off = () => { try { if (document.hidden || typeof AUD === 'undefined' || AUD.muted || !AUD.mode) return true; return localStorage.getItem('r227_vo_off') === '1'; } catch (e) { return true; } };
  const ff = () => { try { return !!(window.R379 && R379.ff); } catch (e) { return false; } };
  let cur = null, last = null, rest = null; const log = [];
  function stop() { rest = null; if (!cur) return; const a = cur; cur = null; try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {} }
  const other = (w, t) => { for (const k of ['R648VO', 'R227VO', 'R359VO', 'R780VO']) try { if (window[k] && window[k].find && window[k].find(w, t)) return true; } catch (e) {} return false; };   // 老模块已经有这一句就让开，免得两份录音叠着响
  function play(id) {
    stop(); if (off() || ff()) return false;
    const a = new Audio(DIR + (/^xhyx_/.test(id) ? 'xhyx/' : '') + id + '.mp3?v=' + V); a.volume = .95; cur = a;
    a.addEventListener('ended', () => { if (cur === a) cur = null; }); a.addEventListener('error', () => { if (cur === a) cur = null; });
    log.push({ t: Math.round(performance.now()), id }); if (log.length > 400) log.shift();
    try { const p = a.play(); if (p && p.catch) p.catch(() => { if (cur === a) cur = null; }); } catch (e) { cur = null; }
    return true;
  }
  function tick() {
    let d = null; try { d = typeof dialog !== 'undefined' ? dialog : null; } catch (e) {}
    if (cur && (off() || ff())) stop();
    if (d === last) return; last = d;
    if (!d) { if (!rest) stop(); return; }              // 拆成几框的句子，两框之间那一瞬不停
    const n = norm(d.text);
    if (rest && n && base(d.who) === rest.w && rest.s.startsWith(n)) { rest.s = rest.s.slice(n.length); if (!rest.s) rest = null; return; }
    const f = d.who ? find(d.who, d.text) : null; if (!f || other(d.who, d.text)) { stop(); return; }
    if (play(f.id) && f.part) rest = { w: base(d.who), s: f.n.slice(n.length) };
  }
  setInterval(tick, 40);
  // 两框之间如果真的结束了（人能走动了），收掉没念完的
  setInterval(() => { try { if (rest && !last && !(typeof dialog !== 'undefined' && dialog) && !(typeof world !== 'undefined' && world.locked)) stop(); } catch (e) {} }, 500);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.R1003VO = { find, play, stop, log, get cur() { return cur; }, n: EX.size };
})();
