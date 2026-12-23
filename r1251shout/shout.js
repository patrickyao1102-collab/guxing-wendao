// ================= R1235 · 首领放招喊话（作者 12-23：「技能应该有喊话吧？」）=================
// 老松魈、心魔喊话，赤焰狼王只吼不说话。台词 Gemini 12-23 定稿，一字不改；编号就是声音文件名：r1251shout/vo/<编号>.mp3。
//   · 谁在什么时候喊：跟着招式名走（R370_H.big 亮出「松针暴雨」的那一刻就是喊的那一刻），招式脚本不用改；
//     只有老松魈的普攻不亮名，r1225ls/ls.js 里加了一句 R1235.say('sx_atk', e)。
//   · 不是每次都喊：平常的招，上一招喊过这一招就不喊；大招（松针暴雨 / 断碑）每次都喊；狼王每次出大招都吼，变阶段、战败一定吼。
//   · 同一招两句轮着来。不会两句叠着：前一句没说完，平常的招就不喊，大招等它说完（最多 1.5 秒），变阶段才顶掉前一句。我方刚喊完招名也让开。
//   · 从不等声音，不拖出手。声音没到、关了配音、静音，就只出头顶那行字。字的样子照绛蘅、玄锋变身时喊的那种。
(function () {
  'use strict';
  if (window.R1235) return;
  const T = {
    sx_atk:  ['嘿嘿，小娃娃，吃老夫一拐！', '站稳喽，敲碎你这脆骨头！'],
    sx_bind: ['往哪跑呀，树根底下多暖和！', '嘿嘿，缠住脚了，可别乱蹬！'],
    sx_rain: ['小娃娃，接着老夫的松针雨！', '嘿嘿嘿，把你们全扎成筛子！'],
    sx_root: ['歇会儿，吸口地气再陪你玩！', '嘿嘿，老树扎根，你劈不动！'],   // 老松魈现在没有「扎根回血」这一招，先放着
    // 狼王不说人话（作者 12-23：「用兽吼或者那种就是狼的声音比较好」）：只响吼声，不出字
    lw_pu: [], lw_ph2: [], lw_sao: [], lw_ph3: [], lw_yun: [], lw_die: [],
    xm_ci:   ['当年若这么快，我还会死？', '第一剑慢，第二剑乱，再接！'],
    xm_fen:  ['你顾得了自己，顾得了他们？', '看看谁先替你挡下这一剑。'],
    xm_man:  ['眼神又偏了，真身在背后。', '当年你也这样，看错了剑。'],
    xm_xu:   ['我的断碑在这，你敢抬头看？', '慢了半寸的债，今天算清。'],
    xm_bei:  ['这一剑，你还是慢了半寸！', '接不住，就下来陪我吧。'],
  };
  const AB = { lw_ph2: 1, lw_ph3: 1 };   // 这两组的编号是 a / b，别的是 1 / 2
  const idOf = (k, i) => k + (AB[k] ? 'ab'[i] : i + 1);
  // 每句多长（秒），字幕跟着留多久。没有时长的就是还没录：整组不喊，也不出字
  const DUR = { sx_atk1: 3.7, sx_atk2: 2.9, sx_bind1: 3.4, sx_bind2: 3.2, sx_rain1: 3.6, sx_rain2: 3.8, sx_root1: 3.4, sx_root2: 3.6, xm_ci1: 2.6, xm_ci2: 2.8, xm_fen1: 2.3, xm_fen2: 3.3, xm_man1: 2.7, xm_man2: 2.3, xm_xu1: 2.3, xm_xu2: 2.7, xm_bei1: 2.3, xm_bei2: 2.3,
    lw_pu1: 1.6, lw_pu2: 1.6, lw_ph2a: 3.4, lw_ph2b: 3.5, lw_sao1: 1.9, lw_sao2: 1.8, lw_ph3a: 4.1, lw_ph3b: 4.1, lw_yun1: 3.5, lw_yun2: 4.1, lw_die1: 4.1, lw_die2: 4.0 };
  // 招式名 → 哪一组；FORCE 一定喊，BIG 每次喊，其余隔一招喊一次
  const BIGN = { '盘根缚': 'sx_bind', '松针暴雨': 'sx_rain', '赤焰扑': 'lw_pu', '鬃火焚身': 'lw_ph2', '赤焰燎野': 'lw_sao', '衔星陨': 'lw_ph3', '陨星坠': 'lw_yun', '如影随形': 'xm_ci', '分光化影': 'xm_fen', '慢了半寸': 'xm_man', '剑影凝碑': 'xm_xu', '断碑': 'xm_bei' };
  const FORCE = { lw_ph2: 1, lw_ph3: 1, lw_die: 1 }, BIG = { sx_rain: 1, xm_bei: 1 };
  const DIR = 'r1251shout/vo/', VER = '?v=1', VOL = .9, BAD = new Set(), AU = {}, NEXT = {}, LOG = [];
  const now = () => performance.now() / 1000, B = () => (typeof battle !== 'undefined' ? battle : null);
  const mute = fx => { try { if (typeof AUD !== 'undefined' && (AUD.muted || !AUD.mode)) return true; } catch (e) {} if (fx) return false; try { return localStorage.getItem('r227_vo_off') === '1'; } catch (e) { return false; } };
  function audio(id) { if (BAD.has(id)) return null; let a = AU[id]; if (!a) { a = AU[id] = new Audio(); a.preload = 'auto'; a.src = DIR + id + '.mp3' + VER; a.volume = VOL; a.onerror = () => { BAD.add(id); delete AU[id]; }; } return a; }
  let cur = null, curT = 0, wait = 0, quiet = 0;   // quiet = 上一招没喊
  const talking = () => { try { return !!cur && !cur.paused && !cur.ended && now() - curT < 5; } catch (e) { return false; } };
  function show(e, text, sec) {
    if (!e || typeof floatText !== 'function') return;
    // 头顶那一行：首领在左边，左头让开屏幕边；上头让开左上角血条，下头让开屏幕中间的招式名
    const w = text.length * 34 / 2 + 16, x = Math.max(w, (e.x || 300) + 20), y = Math.max(208, Math.min(246, (e.y || 600) - (e.h || 300) - 40));
    floatText(x, y, text, '#ffd9c0', 34, Math.max(2.2, sec * 1.2), typeof BRUSH !== 'undefined' ? BRUSH : undefined); }
  function out(k, e) {
    const L = T[k], i = NEXT[k] == null ? (Math.random() < .5 ? 0 : 1) : NEXT[k]; NEXT[k] = 1 - i; const id = idOf(k, i);
    LOG.push([id, +now().toFixed(2)]); if (LOG.length > 60) LOG.shift();
    if (L[i]) show(e, L[i], DUR[id] || 2);
    try { if (cur) cur.pause(); } catch (er) {} cur = null;
    if (mute(k[0] === 'l')) return id; const a = audio(id);   // 狼吼算音效，关了配音也照响
    if (!a) return id;
    try { a.currentTime = 0; } catch (er) {} cur = a; curT = now(); try { const p = a.play(); if (p && p.catch) p.catch(() => {}); } catch (er) {}
    return id; }
  const ours = () => { try { const v = window.VOICE29_LAST; return !!v && performance.now() - v.t < 1500; } catch (e) { return false; } };   // 我方刚开口喊招名
  function say(k, e) { try {
      if (!T[k] || !(DUR[idOf(k, 0)] && DUR[idOf(k, 1)])) return null; const n = ++wait;
      if (FORCE[k]) { quiet = 0; return out(k, e); }
      if (k[0] === 'l') return talking() ? null : out(k, e);   // 狼王：每次出大招都吼，上一声没完就不叠
      if (!BIG[k]) { if (!quiet || talking() || ours()) { quiet = 1; return null; } quiet = 0; return out(k, e); }
      quiet = 0; if (!talking()) return out(k, e);
      const t0 = now(), b = B(); const go = () => { if (wait !== n || B() !== b || (e && !e.alive)) return; if (!talking()) return void out(k, e); if (now() - t0 < 1.5) setTimeout(go, 100); }; setTimeout(go, 100); return 'wait';
    } catch (er) { return null; } }
  // 狼王那声老的狼嚎（sfx_wolf_howl）：正在吼的时候不再叠一声
  if (typeof playSnd === 'function') playSnd = (o => function (n) { if (n === 'sfx_wolf_howl' && lwNow()) return; return o.apply(this, arguments); })(playSnd);
  const lwNow = () => talking() && /\/lw_/.test(cur.src || '');
  const who = p => { const b = B(); return b && (b.enemies || []).find(u => u && WHO[u._id] === p) || null; };
  if (window.R370_H && typeof R370_H.big === 'function') R370_H.big = (o => function (name) { const r = o.apply(this, arguments);
    try { const k = BIGN[name], e = k && who(k.slice(0, 2)); if (e && e.alive) say(k, e); } catch (er) {} return r; })(R370_H.big);
  if (typeof applyDamage === 'function') applyDamage = (o => function (t) { const a = t && t.alive, r = o.apply(this, arguments); try { if (a && !t.alive && WHO[t._id] === 'lw') say('lw_die', t); } catch (er) {} return r; })(applyDamage);
  // 开打先把这只的几句下好，喊的时候不等网
  const WHO = { songxiao: 'sx', xingwolf: 'lw', r427_xinmo: 'xm' };
  function warm(p) { if (mute(p === 'lw')) return; for (const k in T) if (k.startsWith(p + '_') && k !== 'sx_root') for (const i of [0, 1]) if (DUR[idOf(k, i)]) { const a = audio(idOf(k, i)); try { if (a && a.readyState === 0) a.load(); } catch (e) {} } }
  if (typeof startBattle === 'function') startBattle = (o => function (cfg) { const r = o.apply(this, arguments);
    try { wait++; quiet = 1; try { if (cur) cur.pause(); } catch (e) {} cur = null; const es = (battle && battle.enemies) || []; for (const u of es) { const p = WHO[u && u._id]; if (p) { warm(p); break; } } } catch (e) {} return r; })(startBattle);
  // 控制台试听：R1235.demo('lw') 把狼王的十二句挨个放一遍（sx 老松魈 / xm 心魔）
  async function demo(p) { for (const k in T) if (k.startsWith(p)) for (const i of [0, 1]) { NEXT[k] = i; const b = B(), e = b && b.enemies.find(u => WHO[u._id] === p) || { x: 300, y: 620, h: 300, alive: true }; out(k, e); await new Promise(r => setTimeout(r, 4300)); } return '放完了'; }
  window.R1235 = { T, say, demo, LOG, BAD, idOf, get cur() { return cur; } };
})();
