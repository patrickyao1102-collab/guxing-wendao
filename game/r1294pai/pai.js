// ================= R1294 · 玄元拍卖场，真的能竞拍（作者 12-24 13:11：「这个拍卖动画能不能做成上面的物品，我们玩家真的可以拍卖」）=================
// 主线那场拍卖演完以后，每天开一场：五件拍品轮着上台，六位常客各有各的底价和脾气，跟玩家抢。抢到了扣灵石，东西进乾坤袋。
// 台上、宾客、女拍卖师、拍品台都是现成的（index.html 的 AUC、r1288room），这里只管：今天拍什么、谁跟你抢、三槌成交、竞拍界面。画：Codex R1139。关掉：网址加 ?r1294off
(function () {
  'use strict';
  if (window.R1294 || typeof AUC === 'undefined' || typeof TMAPS === 'undefined' || !TMAPS.xt_auction || !window.R386_KIT || new URLSearchParams(location.search).has('r1294off')) return;
  const DIR = 'r1294pai/', V = '?v=1', F = () => S.flags || (S.flags = {}), kit = () => window.R1290 && R1290.kit, { BR, NUM } = R386_KIT;
  const wait = ms => new Promise(r => setTimeout(r, ms)), snd = (n, v) => { try { playSnd(n, v || .7); } catch (e) {} }, now = () => performance.now();
  const pick = a => a[Math.floor(Math.random() * a.length)], rr = (a, b) => a + Math.random() * (b - a), r100 = n => Math.max(100, Math.round(n / 100) * 100);
  const day = () => new Date().toDateString(), rec = () => F().r1294 || (F().r1294 = {});
  const open_ = () => (F().auc || 0) >= 3;   // 主线那场演完才有
  const left = () => open_() && !(rec().day === day() && rec().i >= 5);

  // ---------- 价钱念出来：2300 → 两千三 ----------
  const D = '零一二三四五六七八九';
  function cn(n) { n = Math.round(n / 100) * 100; const w = Math.floor(n / 10000), q = Math.floor(n % 10000 / 1000), b = Math.floor(n % 1000 / 100), d = x => x === 2 ? '两' : D[x]; let s = '';
    if (w) s += (w < 10 ? d(w) : w === 10 ? '十' : w < 20 ? '十' + D[w % 10] : D[Math.floor(w / 10)] + '十' + (w % 10 ? D[w % 10] : '')) + '万'; if (q) s += (w ? D[q] : d(q)) + '千'; else if (w && b) s += '零'; if (b) s += q || w ? D[b] + (w && !q ? '百' : '') : d(b) + '百'; return s || '零'; }
  const fm = n => String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ',');

  // ---------- 六位常客 ----------
  // like：看重哪一类（倍数是愿意出到公道价的几成）；face：被压一头还肯硬跟的机会；t：想多久
  const WHO = [
    { k: 1, n: '白须丹师', like: { fang: [1, 1.36], herb: [1, 1.4], mat: [.7, .95] }, t: [1300, 2300], up: ['{p}。', '老夫出{p}。', '{p}。好料落到外行手里，可惜了。', '{p}，再添一点也无妨。'], quit: ['罢了，让给年轻人。', '再往上，就不是药钱了。'], win: ['呵呵，承让。'] },
    { k: 2, n: '面纱女子', like: { gem: [.95, 1.35], gear: [.8, 1.15], fang: [.7, 1] }, t: [900, 1700], up: ['{p}。', '{p}。别停。', '{p}，继续。'], quit: ['……没意思了。', '让你。'], win: ['包好，送到雅间来。'] },
    { k: 3, n: '落云宗少主', like: { gear: [.9, 1.28], mat: [.85, 1.2], gem: [.8, 1.15], fang: [.7, 1.05] }, face: .4, t: [700, 1500], up: ['{p}！', '{p}！这件，本少主要定了。', '{p}！还有谁？', '跟本少主抢？{p}！'], quit: ['哼，本少主就是看个热闹。', '拿去拿去，本少主不稀罕。'], win: ['早说了，跟我抢没用。'] },
    { k: 4, n: '外地富商', like: { gem: [.75, 1.05], mat: [.7, 1], herb: [.7, 1], fang: [.65, .95], gear: [.65, .9] }, t: [1000, 2000], up: ['{p}，图个吉利。', '{p}。做买卖嘛，和气生财。', '我添一点，{p}。'], quit: ['再高就没赚头喽。', '不跟了不跟了，回家要挨骂的。'], win: ['哎哟，这一趟没白跑！'] },
    { k: 5, n: '背剑散修', like: { gear: [.8, 1.2], mat: [.85, 1.15] }, t: [1100, 2100], up: ['{p}……', '{p}！我攒了两年呢。', '再加一点，{p}！'], quit: ['唉，真没了。', '算了，回去再攒攒。'], win: ['拿下了！今晚不睡了！'] },
    { k: 6, n: '黑袍客', like: { gem: [.8, 1.3], mat: [.8, 1.25], fang: [.8, 1.25], gear: [.75, 1.2] }, big: 1, t: [1500, 2600], up: ['{p}。', '加。{p}。', '……{p}。这一件，我要了。'], quit: ['哼。'], win: ['归我。'] }];

  // ---------- 配音（作者 12-24 14:29 点头的这几句；只念不带价钱的半句，价钱看字）----------
  // 台上一路、宾客一路：有人加价，台上那声「一次、两次」就断；退出的不抢正在喊价的。人声音量和总开关归 r1274sys 管（按 vo/ 文件夹认）。
  const VO = [['这件，本少主要定了', 'sz1'], ['还有谁', 'sz2'], ['跟本少主抢', 'sz3'], ['哼，本少主就是看个热闹', 'sz4'], ['拿去拿去，本少主不稀罕', 'sz5'], ['早说了，跟我抢没用', 'sz6'],
    ['好料落到外行手里，可惜了', 'ds1'], ['再添一点也无妨', 'ds2'], ['罢了，让给年轻人', 'ds3'], ['再往上，就不是药钱了', 'ds4'], ['呵呵，承让', 'ds5'],
    ['别停', 'ms1'], ['继续', 'ms2'], ['没意思了', 'ms3'], ['让你', 'ms4'], ['包好，送到雅间来', 'ms5'],
    ['图个吉利', 'fs1'], ['做买卖嘛，和气生财', 'fs2'], ['我添一点', 'fs3'], ['再高就没赚头喽', 'fs4'], ['不跟了不跟了，回家要挨骂的', 'fs5'], ['哎哟，这一趟没白跑', 'fs6'],
    ['我攒了两年呢', 'sx1'], ['再加一点', 'sx2'], ['唉，真没了', 'sx3'], ['算了，回去再攒攒', 'sx4'], ['拿下了！今晚不睡了', 'sx5'], ['归我', 'hp1'], ['哼', 'hp2'], ['加', 'hp3'], ['这一件，我要了', 'hp4']],
    HO = [['诸位来得早。今晚五件，都是刚收上来的', 'h_open'], ['第一件', 'h_1'], ['第二件', 'h_2'], ['第三件', 'h_3'], ['第四件', 'h_4'], ['第五件', 'h_5'], ['没有人出价', 'h_none'], ['最后问一次', 'h_last'], ['一次', 'h_once'], ['两次', 'h_twice'], ['成交', 'h_sold'], ['没有人要，先收回去', 'h_back'], ['今晚到此。明日还是这个时辰，诸位慢走', 'h_end'], ['欢迎诸位来到玄元拍卖场！今晚拍卖之物，皆是精挑细选的珍品', 'h_story1'], ['七千灵石一次……两次……成交', 'h_story2']];
  const plain = t => String(t || '').replace(/[^\u4e00-\u9fff]/g, ''), VOK = [VO, HO].map(L => L.map(([t, f]) => [plain(t), f]).sort((a, b) => b[0].length - a[0].length)), lane = {};
  const mute = () => { try { return document.hidden || typeof AUD === 'undefined' || AUD.muted || !AUD.mode || !!(window.R379 && R379.ff); } catch (e) { return true; } };
  function hush(k) { const a = lane[k]; if (!a) return; lane[k] = null; try { a.pause(); } catch (e) {} }
  function voice(k, t, soft) { const s = plain(t), hit = s && VOK[k === 'h' ? 1 : 0].find(q => s.includes(q[0])); if (soft && lane[k]) return; hush(k); if (!hit || mute() || k === 'h' && window.GXSYS && GXSYS.st.off['女拍卖师']) return; const a = new Audio(DIR + 'vo/' + hit[1] + '.mp3?v=1'), end = () => { if (lane[k] === a) lane[k] = null; }; a.volume = k === 'h' ? .95 : .82; a.call = /once|twice|none|last/.test(hit[1]); lane[k] = a; a.addEventListener('ended', end); a.addEventListener('error', end); try { const p = a.play(); if (p && p.catch) p.catch(end); } catch (e) { end(); } }
  { let last = null; setInterval(() => { let d = null; try { d = typeof dialog !== 'undefined' ? dialog : null; } catch (e) {} if (d === last) return; last = d; if (d && String(d.who || '').split('·')[0] === '女拍卖师' && !(window.N3VO && N3VO.find(d.who, d.text))) voice('h', d.text); else if (!P.on) hush('h'); }, 50); }   // 主线那场拍卖会里她开口的两句


  // ---------- 今天拍什么 ----------
  const ELS = ['jin', 'mu', 'shui', 'huo', 'tu'], tier = () => Math.min(3, Math.max(1, Math.ceil(((S.hero || {}).lv || 1) / 10)));
  const FW = { peiyuan: 1600, jifeng: 1600, qingxin: 1600, juling: 1600, xunzhen: 1800, dinghun: 1400, huihun: 2600, jingang: 3000, bingxin: 3000, shengling: 3200, cuihun: 4200, tianyuan: 5200, tongxin: 0, jiuzhuan: 7800 };
  function draw5() { const T = tier(), out = [], CR = window.CRAFT, mats = g => Object.keys(CR.MAT).filter(id => ITEM_DB[id] && CR.MAT[id].g === g && CR.MAT[id].c), used = new Set();
    const add = o => { if (!o || !ITEM_DB[o.id] || used.has(o.id)) return false; used.add(o.id); out.push(o); return true; };
    const mat = () => { const id = pick(mats(Math.min(2, T))), n = pick([4, 5, 6]); return { id, n, kind: 'mat', worth: (T === 1 ? 110 : 190) * n }; };
    const rare = () => { const id = pick([...mats(3), 'm_neidan', 'm_xcsha']); return { id, n: pick([1, 1, 2]), kind: 'mat', worth: 0 }; };
    const herb = () => { const H = Object.keys(ITEM_DB).filter(k => /^h957_/.test(k) && ITEM_DB[k].cat === '药材'), id = H.length && pick(H); return id && { id, n: pick([5, 6, 8]), kind: 'herb', worth: 700 }; };
    const gem = () => { const lv = T === 3 ? pick([2, 3, 3]) : T === 2 ? pick([2, 2, 3]) : pick([1, 2]); return { id: CR.gemId(pick(ELS), lv), n: 1, kind: 'gem', worth: [0, 600, 1300, 2800][lv] }; };
    const q = () => ({ id: ['', 'q_sha', 'q_jing', 'q_yu'][T], n: pick([5, 8, 10]), kind: 'mat', worth: 0 });
    const fang = () => { const Z = window.R957; if (!Z) return null; const L = Z.RECIPES.filter(r => FW[r.id] && !Z.known(r) && !((S.hero.bag || {})[r.fang] > 0) && (T >= 3 || FW[r.id] < 3000)); if (!L.length) return null; const r = pick(L); return { id: r.fang, n: 1, kind: 'fang', worth: FW[r.id] }; };
    const gear = p => { const G = window.R852Gear; if (!G || !G.make) return null; const id = G.make(T, null, null, p ? 'purple' : 'blue'); return id && { id, n: 1, kind: 'gear', worth: (p ? [0, 1500, 3600, 6200] : [0, 800, 2200, 4200])[T], xid: 1, purple: p }; };
    add(mat()); add(Math.random() < .5 ? herb() : q()); if (!add(fang())) add(gem()); add(gear(false)); let k = 0; while (out.length < 5 && k++ < 20) add(Math.random() < .4 ? gear(true) : Math.random() < .5 ? rare() : gem()); while (out.length < 5 && k++ < 40) add(mat());
    for (const o of out) { if (o.kind === 'mat' && !o.worth) o.worth = /^q_/.test(o.id) ? ({ q_sha: 60, q_jing: 180, q_yu: 420 })[o.id] * o.n : 1500 * o.n; o.worth = r100(o.worth * rr(.92, 1.1)); }
    out.sort((a, b) => a.worth - b.worth); return out.map(o => ({ ...o, base: r100(o.worth * rr(.42, .6)) })); }
  function today() { const r = rec(); if (r.day !== day() || !Array.isArray(r.lots)) { for (const o of r.lots || []) drop(o); r.day = day(); r.i = 0; r.lots = draw5(); r.res = []; } return r; }
  function drop(o) { try { if (o && o.xid && !o.won) { const h = S.hero; if (!(h.bag || {})[o.id] && h.fg) delete h.fg[o.id]; } } catch (e) {} }   // 没拍到的那件成品，不留在存档里
  const name = o => (ITEM_DB[o.id] || {}).name || '拍品', desc = o => { const it = ITEM_DB[o.id] || {}; if (o.kind === 'gear') { const T = ['', '练气', '凝丹', '引魂'][tier()], s = { weapon: '兵器', wrist: '护腕', armor: '衣甲', shoe: '鞋履', acc: '饰品' }[it.slot] || '装备'; return T + '境的' + s + (o.purple ? '，四条属性两个孔' : '，三条属性一个孔'); }
    if (o.kind === 'fang') return '丹方，参悟以后自己就能炼'; if (o.kind === 'gem') return '镶在装备上的灵珠'; if (o.kind === 'herb') return '炼丹的药材'; if (/^q_/.test(o.id)) return '强化装备用的'; return '打造、合成用的料'; };

  // ---------- 位置（1280×720，照 R1139 的 layout.json）----------
  const L = {};
  const I = {}, one = async n => { if (I[n]) return; const im = new Image(); im.src = DIR + n + '.webp' + V; try { window.IMG_GUARD && IMG_GUARD.bump && IMG_GUARD.bump(im); } catch (e) {} await im.decode(); I[n] = im; };
  const P = { on: false, phase: '', lot: null, price: 0, who: null, ham: 0, hamT: 0, pass: false, calls: [], taps: [], press: null, msg: '', res: [], winT: 0, quitT: {}, cloth: 0, flash: 0 };

  // ---------- 一件一件拍 ----------
  const side = w => w === 0 ? 0 : w < 4 ? 1 : 2;   // 同一边一次只冒一句：喊价的压过退出的，免得话框叠在一起
  const say_ = (w, t, d, quit) => { const n = now(); if (quit && P.calls.some(c => side(c.w) === side(w) && !c.quit && n - c.t0 < 1500)) return; P.calls = P.calls.filter(c => side(c.w) !== side(w)); P.calls.push({ w, t, t0: n, d: d || 2100, quit }); if (w) voice('g', t, quit); if (!quit && lane.h && lane.h.call) hush('h'); if (!quit && P.phase === 'bid') P.msgD = Math.min(P.msgD, n - P.msgT + 260); };
  const host = (t, d) => { P.msg = t; P.msgT = now(); P.msgD = d || 2400; voice('h', t); };
  const step = p => p < 1000 ? 100 : p < 3000 ? pick([100, 100, 200]) : p < 8000 ? pick([200, 300, 500]) : pick([500, 1000]);
  const can = n => (S.hero.gold || 0) >= P.price + (P.who != null || n > 100 ? n : 0);
  function mine(n) { if (P.phase !== 'bid' || P.pass || P.who === 0 || !can(n)) { snd('ui_cancel'); return; } if (P.who != null || n > 100) P.price += n; P.who = 0; P.ham = 0; P.hamT = now() + 1500; P.flash = now(); snd('ui_confirm'); say_(0, cn(P.price) + '。', 1700);
    for (const b of P.in) if (!b.out && b.w.face && b.lim < P.price && b.pushed < 2 && Math.random() < b.w.face) { b.lim = P.price + r100(P.lot.worth * rr(.06, .2)); b.pushed++; } }
  async function auction(o, no) {
    Object.assign(P, { lot: o, price: o.base, who: null, ham: 0, pass: false, phase: 'show', cloth: now(), calls: [], flash: 0 }); AUC.lot = null; snd('ui_open', .6);
    P.in = WHO.filter(w => w.like[o.kind]).map(w => ({ w, lim: r100(o.worth * rr(...w.like[o.kind])), out: false, pushed: 0, next: 0 })); if (P.in.length > 2 && Math.random() < .3) P.in.sort(() => Math.random() - .5).splice(2);   // 有时候没几个人要
    host('第' + '一二三四五'[no] + '件，' + name(o) + (o.n > 1 ? '，一共' + (o.n === 2 ? '两' : D[o.n] || o.n) + '份' : '') + '。底价' + cn(o.base) + '，每次加价不少于一百。', 3600); await pause(2400); P.phase = 'bid'; P.hamT = now() + 2600; for (const b of P.in) b.next = now() + rr(...b.w.t);
    for (;;) { await nextFrame(); if (P.leave) return 'leave'; const t = now(), k = P.pass ? .45 : 1;
      const c = P.in.filter(b => !b.out && P.who !== b.w.k); for (const b of c) { const need = P.price + (P.who == null ? 0 : 100); if (b.lim < need) { b.out = true; if (P.who === 0 || Math.random() < .5) say_(b.w.k, pick(b.w.quit), 1800, true); } }
      const g = c.filter(b => !b.out && t >= b.next).sort(() => Math.random() - .5)[0];
      if (g) { const need = P.price + (P.who == null ? 0 : 100), s = P.who == null ? 0 : g.w.big && Math.random() < .5 ? 500 : step(P.price); let p = Math.min(g.lim, P.price + s); if (p < need) p = need; P.price = p; P.who = g.w.k; P.ham = 0; P.hamT = t + 1700 * k; P.flash = t; snd('ui_click'); say_(g.w.k, pick(g.w.up).replace('{p}', cn(p)), 2000);
        for (const b of P.in) b.next = t + rr(...b.w.t) * k * (b === g ? 2 : 1); continue; }
      if (t >= P.hamT) { P.ham++; snd('sfx_hit', .35); P.hamA = t; if (P.ham >= 3) break; host(P.who == null ? (P.ham === 1 ? '没有人出价？' : '最后问一次。') : cn(P.price) + (P.ham === 1 ? '，一次。' : '，两次。'), 1500); P.hamT = t + 1700 * k; for (const b of P.in) if (!b.out && b.next < t + 300) b.next = t + rr(500, 1500) * k; } }
    P.phase = 'end'; if (P.who == null) { host('没有人要，先收回去。', 2200); await pause(mute() ? 1500 : 2100); return null; }
    host('成交！', 1800); P.sold = now(); if (P.who === 0) { S.hero.gold -= P.price; o.won = 1; if (o.xid) S.hero.bag[o.id] = (S.hero.bag[o.id] || 0) + 1; else addItem(o.id, o.n); snd('jingle_levelup', .5); await pause(700); P.phase = 'win'; P.winT = now(); while (P.phase === 'win') await nextFrame(); }
    else { await pause(750); say_(P.who, pick(WHO[P.who - 1].win), 2000); drop(o); await pause(1700); }
    return P.who; }
  async function pause(ms) { const t = now(); while (now() - t < ms && !P.leave) await nextFrame(); }

  async function show() { if (P.on || !left() || (typeof battle !== 'undefined' && battle)) return; const r = today(); P.on = true; world.locked = true; world.path = null; const hud0 = S.hud;
    try { await fadeOut(400); await load(); const f = F(), a0 = f.auc, n0 = f.auc_night; f.auc = 2; f.auc_night = 1; try { tileSetMap('xt_auction', 800 / 64 - .5, 560 / 64 - .8, 'up'); } finally { f.auc = a0; f.auc_night = n0; }
      S.scene = drawMap; S.hud = false; world.banner = null; AUC.view = true; AUC.live = true; AUC.t0 = now() / 1000 - 30; for (const a of world.followers || []) a.hidden = true; world.player.hidden = true; world.player.x = 800; world.player.y = 560; world.cam = null; if (world.map && world.map.T) { world.map.T.doors = []; world.map.T.objs = world.map.T.objs.filter(q => q.id !== 'ningshuang-lot'); }   // 台上那把剑架撤下
      Object.assign(P, { leave: false, lot: null, phase: '', taps: [], res: r.res = r.res || [], calls: [], ui: now() }); S.overlay.push(layer); await fadeIn(500); if (!r.i) { host('诸位来得早。今晚五件，都是刚收上来的。', mute() ? 2600 : 4700); await pause(mute() ? 2400 : 4600); }
      for (; r.i < 5;) { const w = await auction(r.lots[r.i], r.i); if (w === 'leave') break; r.res[r.i] = w == null ? 'x' : w; r.i++; P.lot = null; if (r.i < 5) await pause(500); }
      if (!P.leave) { host('今晚到此。明日还是这个时辰，诸位慢走。', mute() ? 2600 : 5600); await pause(mute() ? 2300 : 5500); }
      await fadeOut(400); }
    finally { { const i = S.overlay.indexOf(layer); if (i >= 0) S.overlay.splice(i, 1); } P.on = false; hush('g'); hush('h'); AUC.view = false; AUC.live = false; AUC.lot = null; for (const a of world.followers || []) a.hidden = false; if (world.player) world.player.hidden = false; tileSetMap('xt_auction', 800 / 64 - .5, 900 / 64 - .8, 'up'); S.scene = drawMap; S.hud = hud0; world.locked = false; for (const k in I) delete I[k]; await fadeIn(400); try { window.saveAuto && saveAuto(); } catch (e) {} } }

  const R = { top: [291, 0, 698, 104], lot: [342, 5, 94, 88], box: [519, 85, 242, 44], ham: [[557, 81], [609, 81], [662, 81]], bar: [0, 584, 1280, 136], hero: [12, 580, 147, 140], B1: [316, 595, 180, 122], B5: [488, 595, 180, 122], BN: [660, 595, 180, 122], cell: i => [858 + 79 * i, 611, 87, 84], npc: { 1: [45, 306], 2: [147, 306], 3: [247, 304], 4: [888, 305], 5: [992, 305], 6: [1095, 305] }, deal: [916, 2, 159, 121], plate: [215, 357, 850, 210], take: [484, 576, 312, 101], win: [256, 112, 768, 326], leave: [1166, 12, 104, 40] };
  Object.assign(L, R);
  const ART = ['anim_hammer', 'bar', 'bid1_n', 'bid1_p', 'bid1_d', 'bid5_n', 'bid5_p', 'bid5_d', 'pass_n', 'pass_p', 'pass_d', 'bubble', 'cell_n', 'cell_s', 'cloth', 'cloth_open', 'deal', 'got', 'lost', 'hammer_box', 'hammer_on', 'hammer_off', 'hero', 'lot', 'name_plate', 'take_n', 'take_p', 'top', ...[1, 2, 3, 4, 5, 6].flatMap(i => ['npc_' + i + '_n', 'npc_' + i + '_s'])];
  const load = async () => { await Promise.all(ART.map(one)); one('anim_win').catch(() => {}); };
  const GO = '#ffe2a0', CR_ = '#fff3d6', SO = '#e6c89a', kd = n => P.press && P.press.n === n && now() - P.press.t < 160;
  // ---------- 画 ----------
  function draw() { const k = kit(), t = now(); if (!k || !I.bar) return; const { put, txt, num, pic } = k, o = P.lot, a0 = Math.min(1, (t - P.ui) / 350);
    ctx.save(); try { ctx.globalAlpha *= a0; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.shadowColor = 'transparent';
      ctx.drawImage(dusk(), 0, 0, 1280, 720);   // 四周压暗，光打在台子上
      // 台上那件：盖着绒布端上来，掀开
      if (o) { const c = t - P.cloth, z = P.phase === 'win' ? 0 : 1, X = 640, Y = 196, bob = Math.sin(t / 700) * 4; if (z) { if (c > 380) { const g = ctx.createRadialGradient(X, Y + 6, 4, X, Y + 6, 120); g.addColorStop(0, 'rgba(255,232,170,.42)'); g.addColorStop(1, 'rgba(255,232,170,0)'); ctx.fillStyle = g; ctx.fillRect(X - 130, Y - 130, 260, 260); pic(o.id, [X - 62, Y - 66 + bob, 124, 124]); } const fr = Math.floor((c - 300) / 90); if (fr < 8) { const f = Math.max(0, fr); ctx.drawImage(I.cloth_open, (f % 4) * 120, Math.floor(f / 4) * 122, 120, 122, X - 100, Y - 104, 200, 203); } } }
      // 六位常客
      for (const w of WHO) { const [x, y] = R.npc[w.k], lead = P.who === w.k && P.phase !== 'win', b = P.in && P.in.find(q => q.w.k === w.k), off = !o || !b || b.out; put(I['npc_' + w.k + (lead ? '_s' : '_n')], [x, y, 140, 148]); if (off && !lead) { ctx.fillStyle = 'rgba(16,6,26,.6)'; ctx.beginPath(); ctx.arc(x + 71, y + 60, 41, 0, 7); ctx.fill(); } }
      // 冒话
      P.calls = P.calls.filter(c => t - c.t0 < c.d); for (const c of P.calls) { const al = Math.min(1, (t - c.t0) / 120, (c.d - (t - c.t0)) / 260); ctx.save(); ctx.globalAlpha *= Math.max(0, al); const right = c.w >= 4, me = c.w === 0, w = Math.max(96, k.txt('', [0, 0, 1, 1], 21, '#fff') || 0, meas(c.t, 21) + 62); bubble(c, w, me, right, txt); ctx.restore(); }
      // 顶上：拍品牌、三枚木槌
      put(I.top, R.top); if (o) { put(I.lot, R.lot); pic(o.id, [R.lot[0] + 11, R.lot[1] + 9, 72, 70]); txt(name(o) + (o.n > 1 ? ' ×' + o.n : ''), [446, 8, 226, 44], 32, GO, { f: BR(), wt: 400 }); txt(desc(o), [444, 52, 230, 34], 19, CR_); const fl = t - P.flash < 260 ? 1 + .12 * (1 - (t - P.flash) / 260) : 1; ctx.save(); ctx.translate(826, 30); ctx.scale(fl, fl); txt(fm(P.price) + ' 灵石', [-132, -22, 264, 44], 34, '#ffd977', { f: NUM(), wt: 700 }); ctx.restore(); txt(P.who == null ? '底价' : '最高出价 · ' + (P.who === 0 ? '你' : WHO[P.who - 1].n), [692, 52, 268, 34], 19, P.who === 0 ? '#c4f29a' : CR_); }
      put(I.hammer_box, R.box); for (let i = 0; i < 3; i++) { const [x, y] = R.ham[i], on = P.ham > i, el = t - (P.hamA || 0); if (on && i === P.ham - 1 && el < 600) { const f = Math.min(11, Math.floor(el / 50)); ctx.drawImage(I.anim_hammer, (f % 4) * 56, Math.floor(f / 4) * 52, 56, 52, x, y, 56, 52); } else put(I[on ? 'hammer_on' : 'hammer_off'], [x, y, 56, 52]); }
      // 拍卖师说话
      if (P.msg && t - P.msgT < P.msgD) { const al = Math.min(1, (t - P.msgT) / 150, (P.msgD - (t - P.msgT)) / 300); ctx.save(); ctx.globalAlpha *= Math.max(0, al); const w = Math.min(500, meas(P.msg, 22) + 66), lg = w > 340, x = lg ? 1262 - w : 896, y = lg ? 97 : 146; three(I.bubble, [x, y, w, 52], 40, 1); txt(P.msg, [x + 26, y, w - 48, 50], 22, CR_); ctx.restore(); }
      // 底下：竞拍台
      put(I.bar, R.bar); put(I.hero, R.hero); txt('我的灵石', [166, 612, 140, 34], 23, SO); num(fm(S.hero.gold || 0), [166, 646, 146, 44], 33, GO, 'center');
      const bid = P.phase === 'bid' && !P.pass && P.who !== 0, b1 = bid && can(100), b5 = bid && can(500), bn = P.phase === 'bid' && !P.pass;
      for (const [n, r, f, on, s] of [['b1', R.B1, 'bid1', b1, P.who == null && P.phase === 'bid' ? '底价要了' : '加一百'], ['b5', R.B5, 'bid5', b5, '加五百'], ['bn', R.BN, 'pass', bn, P.pass ? '不跟了' : '不 跟']]) { put(I[f + (!on ? '_d' : kd(n) ? '_p' : '_n')], r); txt(s, [r[0] + 20, r[1] + 13 + (kd(n) ? 2 : 0), r[2] - 40, 52], 30, on ? n === 'b5' ? '#fffbe6' : GO : '#a99a8c', { f: BR(), wt: 400 }); }
      const T = rec().lots || []; T.forEach((q, i) => { const r = R.cell(i), c = [r[0] + 9, r[1] + 8, 69, 67], cur = o && i === rec().i, done = i < rec().i; put(I[cur ? 'cell_s' : 'cell_n'], r); if (cur || done) { pic(q.id, c, done && P.res[i] !== 0); if (done) { const g = P.res[i] === 0; put(I[g ? 'got' : 'lost'], [r[0], r[1] + 26, 86, 55]); ctx.save(); ctx.translate(r[0] + 43, r[1] + 53); ctx.rotate(-.33); txt(g ? '已得' : P.res[i] === 'x' ? '流拍' : '让了', [-34, -14, 68, 28], 21, g ? '#ffe9a8' : '#d8d2c8', { f: BR(), wt: 400 }); ctx.restore(); } } else put(I.cloth, [r[0] + 5, r[1] + 11, 76, 62]); });
      if (P.phase !== 'win') { three(I.pass_n ? I.hammer_box : null, R.leave, 40, R.leave[3] / 44); txt('离 席', R.leave, 22, SO, { f: BR(), wt: 400 }); }
      // 成交
      if (o && P.sold && t - P.sold < 60000 && (P.phase === 'end' || P.phase === 'win') && P.who != null) { const e = Math.min(1, (t - P.sold) / 180), z = 1.7 - .7 * e; ctx.save(); ctx.globalAlpha *= e; ctx.translate(R.deal[0] + 80, R.deal[1] + 60); ctx.scale(z, z); ctx.drawImage(I.deal, -80, -60, 159, 121); ctx.restore(); }
      if (P.phase === 'win' && o) { const e = Math.min(1, (t - P.winT) / 420), q = 1 - (1 - e) * (1 - e), y = 196 + (268 - 196) * q, z = 124 + 90 * q; ctx.save(); ctx.globalAlpha *= .5 * e; ctx.fillStyle = '#0a0410'; ctx.fillRect(0, 0, 1280, 720); ctx.restore(); put(I.top, R.top); put(I.lot, R.lot); pic(o.id, [R.lot[0] + 11, R.lot[1] + 9, 72, 70]); txt(name(o), [446, 8, 226, 44], 32, GO, { f: BR(), wt: 400 }); txt(desc(o), [444, 52, 230, 34], 19, CR_); txt(fm(P.price) + ' 灵石', [694, 8, 264, 44], 34, '#ffd977', { f: NUM(), wt: 700 }); txt('最高出价 · 你', [692, 52, 268, 34], 19, '#c4f29a'); ctx.save(); ctx.translate(R.deal[0] + 80, R.deal[1] + 60); ctx.drawImage(I.deal, -80, -60, 159, 121); ctx.restore();
        ctx.save(); ctx.globalAlpha *= q; put(I.name_plate, R.plate); ctx.restore(); pic(o.id, [640 - z / 2, y - z / 2, z, z]); if (I.anim_win) { const f = Math.floor((t - P.winT) / 62.5) % 24; ctx.drawImage(I.anim_win, (f % 6) * 768, Math.floor(f / 6) * 326, 768, 326, ...R.win); }
        ctx.save(); ctx.globalAlpha *= q; txt(name(o) + (o.n > 1 ? ' ×' + o.n : '') + '　归你了', [270, 404, 740, 84], 60, '#ffe08a', { f: BR(), wt: 400 }); txt('花了 ' + fm(P.price) + ' 灵石', [400, 490, 480, 40], 27, CR_); put(I[kd('take') ? 'take_p' : 'take_n'], R.take); txt('收 下', [R.take[0] + 40, R.take[1] + 10 + (kd('take') ? 2 : 0), R.take[2] - 80, 80], 42, '#fff8df', { f: BR(), wt: 400 }); ctx.restore(); }
    } finally { ctx.restore(); }
    if (P.on) while (P.taps.length) tap(P.taps.shift()); }
  let DK = null; const dusk = () => { if (DK) return DK; DK = document.createElement('canvas'); DK.width = 320; DK.height = 180; const g = DK.getContext('2d'), a = g.createRadialGradient(160, 56, 34, 160, 62, 196); a.addColorStop(0, 'rgba(18,6,30,0)'); a.addColorStop(.42, 'rgba(18,6,30,.2)'); a.addColorStop(1, 'rgba(18,6,30,.62)'); g.fillStyle = a; g.fillRect(0, 0, 320, 180); return DK; };
  const meas = (s, z) => { ctx.font = `600 ${z}px ${R386_KIT.KAI()}`; return ctx.measureText(s).width; };
  // 话框：两头不动，中间拉长；flip 时尖角在右
  function three(im, [x, y, w, h], c, z = 1, flip) { if (!im) return; const d = c * z, W = im.width, H = im.height; ctx.save(); if (flip) { ctx.translate(x + w, 0); ctx.scale(-1, 1); x = 0; } ctx.drawImage(im, 0, 0, c, H, x, y, d, h); ctx.drawImage(im, c, 0, W - 2 * c, H, x + d, y, w - 2 * d, h); ctx.drawImage(im, W - c, 0, c, H, x + w - d, y, d, h); ctx.restore(); }
  function bubble(c, w, me, right, txt) { let x, y; if (me) { x = 128; y = 534; } else { const n = R.npc[c.w]; y = n[1] + 46; x = right ? n[0] + 22 - w : n[0] + 118; if (x + w > 1272) x = 1272 - w; if (x < 8) x = 8; } three(I.bubble, [x, y, w, 52], 40, 1, right); txt(c.t, [x + (right ? 18 : 30), y, w - 50, 50], 21, me ? '#c4f29a' : '#fff3d6'); }
  // ---------- 点 ----------
  function tap(p) { const { hit } = kit(), t = now(), press = n => { P.press = { n, t }; }; if (P.phase === 'win') { if (t - P.winT > 500 && hit(p, R.take, 10)) { press('take'); snd('ui_confirm'); setTimeout(() => { P.phase = 'end'; P.sold = 0; }, 160); } return; }
    if (hit(p, R.leave, 8)) { snd('ui_click'); P.leave = true; if (P.lot && P.phase !== 'end') P.lot = null; return; }
    if (P.phase !== 'bid') return; if (hit(p, R.B1)) { press('b1'); mine(100); } else if (hit(p, R.B5)) { press('b5'); mine(500); } else if (hit(p, R.BN) && !P.pass) { press('bn'); P.pass = true; snd('ui_cancel'); } }
  const layer = { draw() { try { draw(); } catch (e) { console.warn('R1294', e); } } };
  try { cv.addEventListener('pointerdown', e => { if (!P.on) return; e.stopImmediatePropagation(); e.preventDefault(); P.taps.push(toLogical(e)); try { input.tapped = null; } catch (e2) {} }, true); } catch (e) {}


  // ---------- 找谁开拍 ----------
  async function ask(who) { const r = rec(); if (!left()) { await say(who, r.day === day() ? '今天的拍品都有主了。明日这个时辰，还是这儿。' : '拍卖会入夜开锤。贵客若有请柬，届时请早。'); return; }
    const n = r.day === day() && r.i ? 5 - r.i : 5, i = await choose(n < 5 ? '今天这一场还剩' + '零一二三四'[n] + '件，接着拍吗？' : '今天这一场五件拍品，正要开锤。', ['入席', '看看今天有什么', '改天再来']);
    if (i === 0) return show(); if (i === 1) { const L5 = today().lots.slice(r.i || 0); await say(who, '今天是' + L5.map(name).join('、') + '。贵客心里有个数，手就稳了。'); return ask(who); } }
  for (const n of TMAPS.xt_auction.npcs || []) if (n.name === '女拍卖师') { const old = n.talk; n.talk = function () { return open_() ? ask('女拍卖师') : typeof old === 'function' ? old.apply(this, arguments) : undefined; }; const m = Object.getOwnPropertyDescriptor(n, 'mark'); Object.defineProperty(n, 'mark', { configurable: true, get: () => left() || !!(m && (m.get ? m.get.call(n) : m.value)) }); }
  window.R1294 = { show, today, P, WHO, cn, left, mine, ask, R, draw5 };
})();
