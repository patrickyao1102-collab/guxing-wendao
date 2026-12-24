// ================= R1310 · 12-24 补的配音：青竹小院日常与支线、藏经阁点灯、铸剑教学、万妖塔、各处零散没声音的句子（播放规矩同 r1252vo/vo.js：字对得上才出声；静音、关配音、快进时不放；没有文件不报错）=================
(function () {
  'use strict';
  if (window.V24VO || !window.V24VO_LINES) return;
  const DIR = 'r1310vo/', V = window.V24VO_VER || '1';
  const norm = t => { let s = String(t || ''); if (/^（[^）]*）$/.test(s)) s = s.slice(1, -1); return s.replace(/（[^）]*）/g, '').replace(/[^一-鿿]/g, ''); };
  const base = w => String(w || '').split('·')[0];
  const EX = new Map(), BY = {};
  // 12-19 作者：「除了起手剧情有配音以外，星旋教叶孤星打小怪不要用配音」——第一章后山这八句只显示文字（旧配音 r648_vo.js 里同样这几句也关着）
  // 后七句是万妖塔里见首领、进龙宫那几句：r481_toweraudio.js 早就配好了，两边都响就是两个声音叠着说 → 这里不放
  const MUTE = new Set(['b2_007', 'b2_008', 'b2_009', 'b2_011', 'b2_022', 'b2_023', 'b2_024', 'b2_025', 'b2_165', 'b2_166', 'b2_167', 'b2_181', 'b2_182', 'b2_183', 'b2_184', 'b2_188', 'b2_190']);
  for (const [w, t, id] of window.V24VO_LINES) { const n = norm(t), k = w + '|' + n; if (!n || MUTE.has(id) || EX.has(k)) continue; const o = { id, n }; EX.set(k, o); (BY[w] = BY[w] || []).push(o); }
  // part = 这一框只是整句的开头一截（一句被拆成几框）
  function find(who, text) {
    const n = norm(text), w = base(who); if (!n || !w) return null;
    const e = EX.get(w + '|' + n); if (e) return { id: e.id, n: e.n, part: false };
    if (n.length >= 6) { const c = (BY[w] || []).filter(o => o.n.length > n.length && o.n.startsWith(n)); if (c.length === 1) return { id: c[0].id, n: c[0].n, part: true }; }
    return null;
  }
  const off = () => { try { if (document.hidden || typeof AUD === 'undefined' || AUD.muted || !AUD.mode) return true; return localStorage.getItem('r227_vo_off') === '1'; } catch (e) { return true; } };
  const ff = () => { try { return !!(window.R379 && R379.ff); } catch (e) { return false; } };
  let cur = null, last = null, lastT = '', curId = '', rest = null; const log = [];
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
    const tx = d ? d.text : ''; if (d === last && tx === lastT) return; const same = !!d && d === last; last = d; lastT = tx;   // same：同一个框弹出后又改了字（R526 等），再认一遍
    if (!d) { if (!rest) stop(); return; }
    const n = norm(d.text);
    if (rest && n && base(d.who) === rest.w && rest.s.startsWith(n)) { rest.s = rest.s.slice(n.length); if (!rest.s) rest = null; return; }
    const f = d.who ? find(d.who, d.text) : null; if (same && cur && (!f || f.id === curId)) return; if (!f) { stop(); return; }
    curId = f.id; if (play(f.id) && f.part) rest = { w: base(d.who), s: f.n.slice(n.length) };
  }
  setInterval(tick, 40);
  setInterval(() => { try { if (rest && !last && !(typeof dialog !== 'undefined' && dialog) && !(typeof world !== 'undefined' && world.locked)) stop(); } catch (e) {} }, 500);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.V24VO = { find, play, stop, log, get cur() { return cur; }, n: EX.size };
})();
