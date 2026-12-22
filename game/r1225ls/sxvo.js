// ================= R1225 · 老松魈那场戏的配音（12-23 小云雀；老松魈 = 1196 那个声音，云霆 = 1179）=================
// 播放规矩同 r648vo_yt/vo.js：一次一条，快进、翻页、关对话框就停；台词改了字就不出声。
window.SXVO_LINES = [["？？？","嘿嘿嘿……小娃娃，树根底下坐得可还舒坦？","sx01"],["叶孤星","哎哟！老松树成精了，还偷听人唠嗑？","sx02"],["老松魈","睡了几百年，硬被你这吵嘴的小娃娃震醒了。","sx03"],["云霆","既然醒了，就把路让开。","sx04"],["老松魈","让路？这么鲜嫩的修士灵气，老夫哪舍得放！","sx05"],["星旋","小子，这老松魈五百年道行，留神地底的树根！","sx06"],["叶孤星","刚睡醒就想啃人，也不怕崩了你这口老牙？","sx07"],["老松魈","牙口好着呢！最爱嚼天剑宗脆生生的小娃娃！","sx08"],["云霆","聒噪。拆了它当柴烧。","sx09"],["老松魈","好狂的小娃娃！看老夫把你们捆进树洞吸干！","sx10"],["叶孤星","云霆，砍了这老家伙，今晚正好烤干粮！","sx11"],["老松魈","哎哟……如今的小娃娃，怎么都这么硬邦邦的……","sx12"],["叶孤星","都说崩牙了吧？老实睡你的觉，别再出来吓人。","sx13"],["云霆","干粮落灰了。走吧。","sx14"],["老松魈","嘿嘿嘿，天剑宗的小娃娃，怎么比松子还脆呀？","sx15"],["老松魈","别急着晕，老夫先吸干灵气，再埋土里当花肥！","sx16"],["星旋","急什么！它根里掉的那几块木精别落下，够去剑炉开一炉。","sx17"]];
(function () {
  'use strict';
  if (window.SXVO || !window.SXVO_LINES) return;
  const DIR = 'r1225ls/vo/', V = window.SXVO_VER || '1';
  const norm = t => { let s = String(t || ''); if (/^（[^）]*）$/.test(s)) s = s.slice(1, -1); return s.replace(/（[^）]*）/g, '').replace(/[^一-鿿]/g, ''); };
  const base = w => String(w || '').split('·')[0];
  const EX = new Map(), BY = {};
  for (const [w, t, id] of window.SXVO_LINES) { const n = norm(t), k = w + '|' + n; if (!n || EX.has(k)) continue; const o = { id, n }; EX.set(k, o); (BY[w] = BY[w] || []).push(o); }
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
  window.SXVO = { find, play, stop, log, get cur() { return cur; }, n: EX.size };
})();
