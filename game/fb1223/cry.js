// ================= FB1223 · 天剑集市的吆喝声（作者 12-22 23:40 反馈第 13 条）=================
// 作者：「街上的吆喝声呢，去找小云雀配音」。走近哪个摊子，隔一阵听见哪家吆喝，头顶同时冒一句；走远了声音跟着小下去。
//   · 一次只响一家，两声之间隔 7～14 秒，同一家至少隔 50 秒；有人说话、开着界面、打架、切到后台时不响；跟着「静音」「关配音」走。
//   · 录音放 fb1223/cry/<编号>.mp3，再把编号写进 fb1223/cry/list.json 的 have 里就能响（没写进去的不出声、也不冒字）。
// 关掉：网址加 ?cry1223off
(() => {
  'use strict';
  if (window.CRY1223 || new URLSearchParams(location.search).has('cry1223off') || typeof tileSetMap !== 'function' || !TMAPS.tj_market) return;
  const ID = 'tj_market', DIR = 'fb1223/cry/', V = '1';
  // [编号, 摊子坐标, 谁喊（在集市里的名字）, 喊什么, 嗓音]
  const L = [
    ['c01', [1760, 2230], '灶膳摊大娘', '灵米粥，热乎的！再晚可就见底啦——', '中年妇人，爽朗，带笑'],
    ['c02', [1483, 2237], '松风茶歇', '云雾茶，头一泡！走累了坐一坐——', '老人，慢悠悠，拖长音'],
    ['c03', [1600, 3057], '药铺伙计', '回春丹、回灵丹，刚出炉的——', '少年，清亮，嘴快'],
    ['c04', [2870, 3440], '百草轩', '带露水的灵草，今早才采的哟——', '年轻姑娘，脆生生'],
    ['c05', [2932, 2934], '符阵坊', '御风符，避火符，三张起卖嘞——', '青年男子，懒洋洋'],
    ['c06', [1569, 1698], '兵甲坊', '新淬的好剑！上手试试，再谈价钱——', '壮年男子，嗓门大'],
    ['c07', [2272, 1170], '铸剑师', '修剑补甲，当场就取——', '沉稳中年，短促有力'],
    ['c08', [3694, 960], '典籍阁', '剑诀残卷，各派拓本，识货的里头请——', '老者，斯文'],
    ['c09', [3505, 1690], '天剑商阁', '山下新到的稀罕货，瞧瞧不收钱——', '中年男子，圆滑带笑'],
    ['c10', [4373, 3080], '灵兽苑', '灵雀，雪貂，刚会认主的小家伙哟——', '年轻女子，温柔'],
    ['c11', null, '挑夫大牛', '借过，借过！担子沉，莫碰着——', '青年壮汉，喘着气', 'visitor-6'],
    ['c12', [1700, 2200], '灶膳摊大娘', '香菇蒸蛋，刚揭的锅，来一碗不——', '同 c01'],
  ].map(([id, at, who, text, voice, uid]) => ({ id, at, who, text, voice, uid, t: -1e9 }));
  let have = null, asked = false, cur = null, next = 0, iv = 0;
  function load() { if (asked) return; asked = true; fetch(DIR + 'list.json?v=' + V, { cache: 'no-cache' }).then(r => r.ok ? r.json() : null).then(j => { have = new Set((j && j.have) || []); }).catch(() => { have = new Set(); }); }
  const off = () => { try { return document.hidden || typeof AUD === 'undefined' || AUD.muted || !AUD.mode || localStorage.getItem('r227_vo_off') === '1'; } catch (e) { return true; } };
  const quiet = () => { try { return !!(battle || dialog || choice || sysPanel || S.menu || S.scene !== drawMap || S.hud === false || world.locked || (window.MAP_LOADING && MAP_LOADING()) || (window.LOADING_SHOWN && LOADING_SHOWN()) || (window.R379 && R379.ff)); } catch (e) { return true; } };
  const deep = () => { try { return (S.flags || {}).qz_shi === '子'; } catch (e) { return false; } };   // 子夜收摊
  const pos = c => { if (c.at) return c.at; try { const p = R60_MARKET.actors().find(p => p.uid === c.uid); return p && p.anchor; } catch (e) { return null; } };
  const NEAR = 260, FAR = 760, dist = c => { const a = pos(c), p = world.player; return a && p ? Math.hypot(a[0] - p.x, (a[1] - p.y) * 1.25) : 1e9; };
  const vol = d => Math.max(0, Math.min(1, (FAR - d) / (FAR - NEAR))) ** 1.4 * .5;
  function stop(ms) { if (!cur) return; const a = cur.a, v0 = a.volume, t0 = performance.now(); cur = null; const f = setInterval(() => { const k = 1 - (performance.now() - t0) / (ms || 250); if (k <= 0) { clearInterval(f); try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {} } else a.volume = v0 * k; }, 40); }
  function shout(c) {
    const a = new Audio(DIR + c.id + '.mp3?v=' + V); a.volume = vol(dist(c)); cur = { a, c }; c.t = performance.now();
    a.addEventListener('ended', () => { if (cur && cur.a === a) cur = null; }); a.addEventListener('error', () => { have.delete(c.id); if (cur && cur.a === a) cur = null; });
    const p = a.play(); if (p && p.catch) p.catch(() => { if (cur && cur.a === a) cur = null; });
    try { const at = pos(c), who = (world.actors || []).find(q => q.npc && !q.hidden && (q.npc.name === c.who || q.npc.r60 && Math.hypot(q.x - at[0], q.y - at[1]) < 70)); if (who && window.mapBubble) mapBubble(who, c.text, 3000); } catch (e) {}
  }
  function tick() {
    if (world.mapName !== ID) { clearInterval(iv); iv = 0; stop(); return; }
    const now = performance.now(); if (cur) { if (off() || quiet()) return stop(); cur.a.volume = vol(dist(cur.c)); return; }
    if (!have || !have.size || off() || quiet() || deep()) { next = Math.max(next, now + 2500); return; } if (now < next) return;
    const C = L.filter(c => have.has(c.id) && now - c.t > 50000 && dist(c) < FAR - 60); if (!C.length) { next = now + 1500; return; }
    C.sort((a, b) => dist(a) - dist(b)); shout(C[Math.random() < .65 ? 0 : Math.floor(Math.random() * C.length)]); next = now + 7000 + Math.random() * 7000;
  }
  tileSetMap = (o => function (name) { const r = o.apply(this, arguments); if (name === ID) { load(); next = performance.now() + 2500; if (!iv) iv = setInterval(tick, 200); } return r; })(tileSetMap);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(60); });
  window.CRY1223 = { L, dist, vol, get have() { return have; }, get cur() { return cur; }, tick };
})();
