// ================= R1224 · 云霆重录 + 万妖塔一层妖怪补配音（12-23 小云雀 Seed Audio 1.5）=================
// 作者 12-23：「云霆到现在为止没有一个音色是对的」→ 旧录音全关（r648_vo.js / vo_white.js 的 YT_OLD、r1003vo/vo.js 里跳过云霆），用作者选定的 1179 整套重录；
//   「万妖塔进去，那个妖怪没有配音」→ 梦仆首领 / 梦傀首领迎客、绛蘅讲来历。
// 清单在 r648vo_yt/lines.js：[说话人, 原文, 文件编号]，文件 r648vo_yt/<编号>.mp3，编号沿用旧录音的。台词改了字就不出声，不会念旧词。
// 规矩同 r1003vo/vo.js：一次只放一条；快进、翻页、关对话框就停；静音 / 关配音时不放；只停自己。
(function () {
  'use strict';
  if (window.YTVO || !window.YTVO_LINES) return;
  const DIR = 'r648vo_yt/', V = window.YTVO_VER || '1';
  const norm = t => { let s = String(t || ''); if (/^（[^）]*）$/.test(s)) s = s.slice(1, -1); return s.replace(/（[^）]*）/g, '').replace(/[^一-鿿]/g, ''); };
  const base = w => String(w || '').split('·')[0];
  const EX = new Map(), BY = {};
  for (const [w, t, id] of window.YTVO_LINES) { const n = norm(t), k = w + '|' + n; if (!n || EX.has(k)) continue; const o = { id, n }; EX.set(k, o); (BY[w] = BY[w] || []).push(o); }
  // part = 这一框只是整句的开头一截（一句被拆成几框）
  function find(who, text) {
    const n = norm(text), w = base(who); if (!n || !w) return null;
    const e = EX.get(w + '|' + n); if (e) return { id: e.id, n: e.n, part: false };
    if (n.length >= 6) { const c = (BY[w] || []).filter(o => o.n.length > n.length && o.n.startsWith(n)); if (c.length === 1) return { id: c[0].id, n: c[0].n, part: true }; }
    return null;
  }
  const off = () => { try { if (document.hidden || typeof AUD === 'undefined' || AUD.muted || !AUD.mode) return true; return localStorage.getItem('r227_vo_off') === '1'; } catch (e) { return true; } };
  const ff = () => { try { return !!(window.R379 && R379.ff); } catch (e) { return false; } };
  let cur = null, last = null, rest = null; const log = [];
  function stop() { rest = null; if (!cur) return; const a = cur; cur = null; try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {} }
  function play(id) {
    stop(); if (off() || ff()) return false;
    const a = new Audio(DIR + id + '.mp3?v=' + V); a.volume = .95; cur = a;
    a.addEventListener('ended', () => { if (cur === a) cur = null; }); a.addEventListener('error', () => { if (cur === a) cur = null; });
    log.push({ t: Math.round(performance.now()), id }); if (log.length > 300) log.shift();
    try { const p = a.play(); if (p && p.catch) p.catch(() => { if (cur === a) cur = null; }); } catch (e) { cur = null; }
    return true;
  }
  function tick() {
    let d = null; try { d = typeof dialog !== 'undefined' ? dialog : null; } catch (e) {}
    if (cur && (off() || ff())) stop();
    if (d === last) return; last = d;
    if (!d) { if (!rest) stop(); return; }
    const n = norm(d.text);
    if (rest && n && base(d.who) === rest.w && rest.s.startsWith(n)) { rest.s = rest.s.slice(n.length); if (!rest.s) rest = null; return; }
    const f = d.who ? find(d.who, d.text) : null; if (!f) { stop(); return; }
    if (play(f.id) && f.part) rest = { w: base(d.who), s: f.n.slice(n.length) };
  }
  setInterval(tick, 40);
  setInterval(() => { try { if (rest && !last && !(typeof dialog !== 'undefined' && dialog) && !(typeof world !== 'undefined' && world.locked)) stop(); } catch (e) {} }, 500);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.YTVO = { find, play, stop, log, get cur() { return cur; }, n: EX.size };
})();
