// R1257 · 剑尘长老 · 记功簿 ＋ 记功执事 · 悬赏日常（作者 12-23：「剑尘长老是管那种比较大的奖励，就是主线、支线、万妖塔；记功执事就是管悬赏，还有一些生活中突发的小东西」）
//   依据原著第六十四章：剑尘长老坐在大殿里，翻着宗门任务的记录册子，逐项核功。戒律长老撤掉，那个位置换他。
//   剑尘长老：说一句 → 记功簿三页（主线 / 支线 / 万妖塔），点一条带路，办够了在这儿领。
//   记功执事：原来两句里轮着说一句 → 悬赏榜那份菜单（r1256board）；菜单最上面「累计领赏」打开这里的单页「悬赏日常」。各处悬赏榜的菜单都带这一条，在哪领都行。
//   数据都从原处取：主线、支线 R287.all()，带路 R140Q，万妖塔 tw_clear_n + R968 + R511，悬赏 r852 / r1219xs，日常 r986。这里不另记进度，只记「领过哪几份」和两样会被清掉的次数。
//   通层赏、镇妖俸禄跟守剑长老共用 S.flags.r511_rw / r511_pay，在哪边领了另一边就没了。
//   版面：玉佩页（r1220yp）那套乌木件，底图去掉了写死的字。剑尘长老的站姿待机、半身像是 Codex 12-23 画的。
//   存档只加 S.flags.r1257，老存档没有就当一份都没领过。关掉：网址加 ?r1257off
(function () {
  'use strict';
  if (window.R1257 || new URLSearchParams(location.search).has('r1257off') || !window.R386_KIT || !window.R287 || !window.R140Q || !window.R854 || typeof TMAPS === 'undefined' || !TMAPS.tj_hall || typeof updateMap !== 'function') return;
  const WHO = '剑尘长老', CLERK = '记功执事', MAP = 'tj_hall', K = R386_KIT, { KAI, BR, NUM, inR } = K, CN = '一二三四五六七八九';
  const F = () => (S.flags = S.flags || {}), H = () => S.hero || {}, has = id => !!ITEM_DB[id];
  const J = () => { const f = F(), j = f.r1257 && typeof f.r1257 === 'object' ? f.r1257 : (f.r1257 = {}); for (const k of ['ch', 'sq', 'xs', 'n', 'rc', 'told']) if (!j[k] || typeof j[k] !== 'object') j[k] = {}; return j; };
  const snd = (n, v) => { try { playSnd(n, v || .6); } catch (e) {} }, limit = () => { try { return !!R779Limit(); } catch (e) { return false; } };

  // 台词：Gemini 12-23 12:36 定稿（剑尘长老_铸剑师_台词.md 第一部分），一字未改
  const L1 = [['叶孤星', '剑尘长老，我刚琢磨出点剑法门路，想接些宗门差事练练手。'], [WHO, '哟，孤星今天气色真不错！肯下山历练，老夫看着高兴。'],
    ['叶孤星', '可我眼下才练气境，长老挑些我能干的活儿就行。'], [WHO, '练剑哪有一步登天的，从手头小事磨起，反倒根基最稳。'],   // 这两句只在练气境说
    [WHO, '往后帮同门办事、闯万妖塔，或是揭了悬赏榜，办妥都来找我。'],   // 没下山先不说这句
    [WHO, '宗门册子在我手里记着，你的功劳一笔不漏，赏赐也全在这儿领。']];
  // 每句后面是「什么时候能说」：0 随时　1 拿了残本　2 下了山（没下山先不提万妖塔、山门外）
  const IDLE = [['孤星来啦？先坐着歇口气，大殿的茶还热着呢。', 0], ['你近来出剑稳了不少，照这势头练下去，前途不可限量。', 1], ['整日闷在屋里苦修容易钻牛角尖，多出去走动，剑意才活。', 0],
    ['这本功劳册子厚归厚，写你名字的那几页，我总爱多看两眼。', 2], ['在外面要是遇上难啃的硬骨头，别硬撑，回大殿来，老夫给你拆拆招。', 2], ['从小看你攥着木剑满山跑，转眼都能替宗门独当一面了。', 2]];
  const PAY = ['来得正好，册子上刚给你记了功劳，赏赐我早就备好了。', '这趟差事办得漂亮！来，把你应得的赏赐收好。', '干得不错，孤星！功劳我都核完了，这就把赏赐点给你。'];
  const NONE = [['册子上这会儿还没新功劳，去集市和山门外转转吧，常有同门和乡亲缺人搭把手。', 2], ['眼下没赏可领咯，要是手痒，不如去万妖塔里试几剑？', 2], ['这儿暂时空着呢，外面悬赏榜刚贴了不少新单子，去挑几个趁手的接吧。', 1]];
  const TOWER1 = '好小子！万妖塔一层你真给镇下来了，这份剑胆，连老夫都得夸一句！', TOWER2 = '这笔功劳我重重记上了，赏赐收好，塔里往后可还有更硬的仗呢。';

  // ================= 一、赏格（作者要改就改这里）=================
  const CH = [
    ['天煞孤星', 800, [['q_sha', 3], ['p_small', 5]]], ['下山历练', 950, [['q_sha', 5]]], ['剑心冰封', 1100, [['q_jing', 2]]],
    ['苍月炼魂', 1250, [['q_jing', 3]]], ['玄天风云', 1400, [['q_jing', 4]]], ['落云岭', 1550, [['q_yu', 1]]],
    ['返宗', 1700, [['q_yu', 2]]], ['引魂', 1850, [['q_yu', 2]]], ['万宝谷', 2000, [['q_yu', 3]]] ];
  const SIDE = [[600, [['q_sha', 3]]], [900, [['q_sha', 5]]], [1200, [['q_jing', 2]]], [1500, [['q_jing', 3]]], [1800, [['q_jing', 4]]], [2100, [['q_yu', 1]]]];   // 满 5、10、15……件；再往后每 5 件灵石加 300，淬灵玉 2
  const sideRW = k => SIDE[k - 1] || [600 + 300 * (k - 1), [['q_yu', 2]]];
  const XS = [[10, 800, [['q_jing', 2]]], [30, 2000, [['q_yu', 1]]], [60, 4000, [['q_yu', 3]]]];

  // ================= 二、数据 =================
  const chNow = () => { try { return R854.chapter(); } catch (e) { return 1; } };
  const chMax = () => limit() ? 6 : 9;
  const chPast = n => { const f = F(); return chNow() > n || (n === 6 && !!f.r779_end) || (n === 9 && (f.c9 || 0) >= 7); };
  const isSide = it => it.kind !== 'main' && !/^(xs_|rc_)/.test(it.id);
  let AC = null, AT = -1e9;
  const all = force => { const t = performance.now(); if (force || !AC || t - AT > 1200) { AC = R287.all(); AT = t; } return AC; };
  const sides = () => { const a = all(), rk = { ready: 0, doing: 1, avail: 2, done: 3 }; return a.doing.concat(a.avail, a.done).filter(isSide).map((it, i) => [it, i]).sort((x, y) => rk[x[0].status] - rk[y[0].status] || x[1] - y[1]).map(x => x[0]); };
  const sideDone = () => all().done.filter(isSide).length;
  const mains = () => { const L = all().doing.filter(it => it.kind === 'main'), a = L.find(it => it.id === '__main'); return a ? [a].concat(L.filter(it => it !== a)) : L; };   // 当前主线在前，同时还开着的主线案子在后
  // 万妖塔：下山以前谁都不提塔（作者 12-23），这一页也先收着
  const towerOn = () => { const f = F(); return !!(f.ch2_depart || f.ch3 || chNow() > 2 || f.r502_met || f.tw_clear_1); };
  const floors = () => limit() ? [1] : [1, 2, 3, 4, 5, 6].filter(n => { try { return !!TOWER.BOSS[n]; } catch (e) { return n === 1; } });
  const flName = n => { const t = TMAPS['wyt_f' + n + 'a'] || TMAPS['wyt_f' + n], s = String((TMAPS['wyt_f' + n] || t || {}).title || '').split(' · ').filter(x => !/^万妖塔$|^第.层$/.test(x)); return s[0] || ''; };
  const flDue = n => { try { return floors().includes(n) && R511.pend().includes(n); } catch (e) { return false; } };
  const payDue = () => { try { return R511.payDue ? R511.payDue() : 0; } catch (e) { return 0; } };
  // 悬赏、日常：头目悬赏留在任务记录里，直接数；每日悬赏隔天就换、日常隔天清零，办妥的时候记一笔（老存档补今天还看得见的）
  const nBoss = () => { const q = F().sq || {}; let n = 0; for (const k in q) if (/^xs_/.test(k) && q[k] && q[k].s === 3) n++; return n; };
  function tally() { const f = F(), j = J(), d = f.r852bty, r = f.r986d, q = f.sq || {};
    if (d) for (const b of ((d.day && d.day.list) || []).concat(Object.values(d.chap || {}))) if (b && b.st === 3 && !b.r1257) { b.r1257 = 1; j.n.d = (j.n.d || 0) + 1; }
    if (r && r.day) for (const k in q) if (/^rc_/.test(k) && q[k] && q[k].s === 3 && j.rc[k] !== r.day) { j.rc[k] = r.day; j.n.r = (j.n.r || 0) + 1; } }
  const nDay = () => J().n.d || 0, nRc = () => J().n.r || 0, nAll = () => nDay() + nBoss() + nRc();

  // 能领的：[{ key, tab, name, gold, items, take }]
  function due() { const j = J(), o = [];
    for (let n = 1; n <= chMax(); n++) if (chPast(n) && !j.ch[n]) o.push({ key: 'ch' + n, tab: 0, name: '第' + CN[n - 1] + '章 · ' + CH[n - 1][0], gold: CH[n - 1][1], items: CH[n - 1][2], take: () => { j.ch[n] = 1; } });
    const sd = sideDone(); for (let m = 5; m <= sd; m += 5) if (!j.sq[m]) { const r = sideRW(m / 5); o.push({ key: 'sq' + m, tab: 1, name: '支线满 ' + m + ' 件', gold: r[0], items: r[1], take: () => { j.sq[m] = 1; } }); }
    if (towerOn()) { for (const n of floors()) if (flDue(n)) o.push({ key: 'tw' + n, tab: 2, name: '万妖塔第' + CN[n - 1] + '层', gold: R511.RW[n].gold, items: R511.RW[n].items, take: () => { (F().r511_rw = F().r511_rw || {})[n] = 1; } });
      const p = payDue(); if (p) o.push({ key: 'pay' + (R511.payDay ? R511.payDay() : ''), tab: 2, name: '镇妖俸禄', gold: R511.PAY * p, items: [], take: () => { F().r511_pay = R511.payDay(); } }); }
    const t = nAll(); for (const [m, g, it] of XS) if (t >= m && !j.xs[m]) o.push({ key: 'xs' + m, tab: 3, name: '悬赏日常满 ' + m + ' 件', gold: g, items: it, take: () => { j.xs[m] = 1; } });
    return o; }

  const big = () => due().filter(d => d.tab < 3), small = () => due().filter(d => d.tab === 3);   // 大赏归剑尘长老，悬赏日常归记功执事

  // ================= 三、画 =================
  const IM = {}, im = p => { let o = IM[p]; if (!o) { o = IM[p] = new Image(); o.src = p; try { window.IMG_GUARD && IMG_GUARD.bump(o); } catch (e) {} } return o.complete && o.naturalWidth ? o : null; };
  const yp = n => im('r1220yp/' + n + '.webp?v=2'), my = n => im('r1257ji/' + n + '.webp?v=1');
  const NEED = () => [my(UI.xs ? 'bg1' : 'bg'), my('tab_on'), my('i_scroll'), my('i_sword'), ...['row_n', 'row_s', 'box_n', 'btn_g', 'btn_big', 'btn_d', 'tab_n', 'tab_s', 'tabline', 'bar_e', 'bar_f', 'badge', 'slot'].map(yp)].every(Boolean);
  const TI = [['主线', () => my('i_scroll')], ['支线', () => im('r1220ic/k_ml_letter.webp?v=1')], ['万妖塔', () => my('i_sword')]];
  const E = { title: '#FFE3A8', text: '#F6E8CB', sub: '#CDB48C', dim: '#96846A', green: '#9BE3A6', dark: '#2A1606', gold: '#FFD77E', red: '#FF9F83' };
  const K15 = 1 / 1.5, NN = { row_n: [40, 0], row_s: [40, 0], badge: [24, 0], bar_f: [26, 0], bar_e: [26, 0], btn_g: [42, 0], btn_big: [52, 0], btn_d: [46, 0], tab_n: [38, 0], tab_s: [38, 0], box_n: [30, 30], tabline: [12, 0] };
  function N(n, x, y, w, h) { const i = yp(n); if (!i) return; const [l, t] = NN[n]; let dl = l * K15, dt = t * K15; if (dl * 2 > w) dl = w / 2; if (dt * 2 > h) dt = h / 2; const sw = i.width, sh = i.height, SX = [0, l, sw - l, sw], SY = [0, t, sh - t, sh], X = [x, x + dl, x + w - dl, x + w], Y = [y, y + dt, y + h - dt, y + h];
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const p = SX[a + 1] - SX[a], q = SY[b + 1] - SY[b], u = X[a + 1] - X[a], v = Y[b + 1] - Y[b]; if (p > 0 && q > 0 && u > 0 && v > 0) ctx.drawImage(i, SX[a], SY[b], p, q, X[a], Y[b], u, v); } }
  function T(s, x, y, z, c, o = {}) { s = String(s); ctx.save(); const f = o.brush ? BR() : o.num ? NUM() : KAI(), wt = o.w || (o.brush ? 400 : 600); ctx.font = wt + ' ' + z + 'px ' + f; if (o.max) { if (ctx.measureText(s).width > o.max) { while (s.length > 1 && ctx.measureText(s + '…').width > o.max) s = s.slice(0, -1); s += '…'; } } ctx.textAlign = o.al || 'left'; ctx.textBaseline = 'middle'; if (!o.flat) { ctx.shadowColor = 'rgba(0,0,0,.85)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 1; } ctx.fillStyle = c; ctx.fillText(s, x, y); const w = ctx.measureText(s).width; ctx.restore(); return w; }
  function para(s, x, y, w, z, c, lh, max) { ctx.save(); ctx.font = '600 ' + z + 'px ' + KAI(); const L = []; let t = ''; for (const ch of String(s || '')) { if (ctx.measureText(t + ch).width > w && t && !/[，。、；：！？」）…]/.test(ch)) { L.push(t); t = ch; } else t += ch; } if (t) L.push(t); ctx.restore(); if (L.length > max) { L.length = max; L[max - 1] = L[max - 1].slice(0, -1) + '…'; } L.forEach((l, i) => T(l, x, y + i * lh, z, c)); return L.length; }
  const UI = { open: false, xs: false, tw1: 0, hide: false, under: false, taps: [], tab: 0, pg: [0, 0, 0], reg: '全部', hits: [], msg: '', msgT: 0, press: null, pressT: 0 };
  const hit = (r, fn) => UI.hits.push({ r, fn });
  // kind：go 金 / dim 暗 / ink 乌木（可点）
  // 金钮原图四角带黑底，照牌形裁掉
  function notch(r) { const x = r.x + 2, y = r.y + 1.5, X = r.x + r.w - 2, Y = r.y + r.h - 1.5, c = 11.5, q = 8; ctx.beginPath(); ctx.moveTo(x + c, y); ctx.lineTo(X - c, y); ctx.quadraticCurveTo(X - q, y + q, X, y + c); ctx.lineTo(X, Y - c); ctx.quadraticCurveTo(X - q, Y - q, X - c, Y); ctx.lineTo(x + c, Y); ctx.quadraticCurveTo(x + q, Y - q, x, Y - c); ctx.lineTo(x, y + c); ctx.quadraticCurveTo(x + q, y + q, x + c, y); ctx.closePath(); ctx.clip(); }
  function btn(r, label, kind, fn, z) { const down = UI.press && UI.press.x === r.x && UI.press.y === r.y && performance.now() < UI.pressT; ctx.save(); if (down) ctx.globalAlpha *= .75; if (kind === 'go') notch(r); N(kind === 'go' ? (r.w > 170 ? 'btn_big' : 'btn_g') : 'btn_d', r.x, r.y, r.w, r.h); ctx.restore(); T(label, r.x + r.w / 2, r.y + r.h / 2 + 1, z || 22, kind === 'go' ? E.dark : kind === 'ink' ? E.title : E.dim, { al: 'center', w: 700, flat: kind === 'go' }); if (fn) hit(r, fn); }
  // 赏：格子 + 数。点格子看说明
  function rew(gold, items, x, y, dim) { ctx.save(); if (dim) ctx.globalAlpha *= .45; const L = [['$gold', gold]].concat(items.filter(([k]) => has(k))); for (const [k, n] of L) { const sl = yp('slot'); if (sl) ctx.drawImage(sl, x, y - 24, 47, 48); if (k === '$gold') { const st = im('r155/spirit_stone.webp'); if (st) ctx.drawImage(st, x + 9, y - 15, 29, 29); } else try { const m = window.R1240MAT; if (!(m && m.pic(ctx, k, x + 23.5, y, 34))) itemIcon(k, x + 23.5, y, 17); } catch (e) {}
      const r = { x, y: y - 24, w: 47, h: 48 }; hit(r, () => { try { snd('ui_click'); REWTIP.open(k, r, n); } catch (e) {} }); x += 55; x += T(k === '$gold' ? n : '×' + n, x, y + 1, 22, k === '$gold' ? E.gold : E.text, { num: 1 }) + 20; } ctx.restore(); return x; }
  function bar(x, y, w, k) { ctx.save(); ctx.beginPath(); ctx.moveTo(x, y + 11); ctx.lineTo(x + 8, y + 2.5); ctx.lineTo(x + w - 8, y + 2.5); ctx.lineTo(x + w, y + 11); ctx.lineTo(x + w - 8, y + 19.5); ctx.lineTo(x + 8, y + 19.5); ctx.closePath(); ctx.clip(); N('bar_e', x, y, w, 22); if (k > 0) { ctx.save(); ctx.beginPath(); ctx.rect(x, y - 2, 8 + (w - 16) * Math.min(1, k), 28); ctx.clip(); N('bar_f', x, y, w, 22); ctx.restore(); } ctx.restore(); }
  function pager(i, n, y) { if (n < 2) return; const a = { x: 1046, y, w: 60, h: 42 }, b = { x: 1172, y, w: 60, h: 42 }; btn(a, '‹', UI.pg[i] > 0 ? 'ink' : 'dim', () => { if (UI.pg[i] > 0) { UI.pg[i]--; snd('ui_click'); } }, 26); btn(b, '›', UI.pg[i] < n - 1 ? 'ink' : 'dim', () => { if (UI.pg[i] < n - 1) { UI.pg[i]++; snd('ui_click'); } }, 26); T((UI.pg[i] + 1) + ' / ' + n, 1139, y + 22, 20, E.sub, { al: 'center', num: 1 }); }
  let X0 = 237, BX = 237 + 993 - 162; const W0 = 993, bR = (y, h) => ({ x: BX, y: y + (h - 52) / 2, w: 142, h: 52 });
  const claimBtn = (d, y, h, else_) => d ? btn(bR(y, h), '领　取', 'go', () => claim([d])) : T(else_, BX + 71, y + h / 2 + 1, 21, E.dim, { al: 'center' });

  function page0(D) { const [m, m2] = mains(), c = Math.min(9, chNow());   // 主线
    N('box_n', X0, 124, W0, 150); T('第' + CN[c - 1] + '章 · ' + CH[c - 1][0], X0 + 28, 158, 32, E.title, { brush: 1 });
    if (m) { para(m.step, X0 + 28, 200, 740, 23, E.text, 32, m.where ? 1 : 2); if (m.where) T('在 ' + m.where, X0 + 28, 240, 20, E.sub, { max: 740 }); btn({ x: X0 + W0 - 206, y: 170, w: 182, h: 60 }, '带我去', 'go', () => leave(() => m.id === '__main' ? R140Q.goMain() : R140Q.goSide(m.id)), 25); }
    else T('主线暂时告一段落', X0 + 28, 206, 23, E.sub);
    T('过一章，来领一份', X0 + 6, 306, 22, E.sub); if (m2) btn({ x: X0 + 330, y: 283, w: 400, h: 44 }, '还有一件：' + String(m2.name).slice(0, 10), 'ink', () => leave(() => R140Q.goSide(m2.id)), 20); const np = Math.ceil(chMax() / 3); UI.pg[0] = Math.min(UI.pg[0], np - 1); pager(0, np, 284);
    for (let i = 0; i < 3; i++) { const n = UI.pg[0] * 3 + i + 1, y = 336 + i * 98, h = 88; if (n > chMax()) break; const d = D.find(q => q.key === 'ch' + n), got = J().ch[n], cur = n === c && !chPast(n); N(d ? 'row_s' : 'row_n', X0, y, W0, h);
      T('第' + CN[n - 1] + '章', X0 + 28, y + 45, 21, E.sub); T(n > c ? '？？？' : CH[n - 1][0], X0 + 118, y + 45, 27, n > c ? E.dim : E.title, { brush: 1 }); rew(CH[n - 1][1], CH[n - 1][2], X0 + 330, y + 44, got); claimBtn(d, y, h, got ? '已领' : cur ? '进行中' : '还没到'); } }

  const RG = ['全部', '天剑宗', '青阳镇', '玄天城', '野外'], STC = { ready: ['可交付', E.gold], doing: ['进行中', E.green], avail: ['可接', E.title], done: ['已办完', E.dim] };
  const place = it => { const w = String(it.where || it.region).replace(/^天剑宗 · /, ''), k = w.split(' · '); return w.length > 15 && k.length > 2 ? k.slice(0, -1).join(' · ') : w; };   // 太长就不带人名，下一行已经写了找谁
  function page1(D) { const L = sides(), n = sideDone(), d = D.find(q => q.tab === 1), nx = d ? +d.key.slice(2) : (Math.floor(n / 5) + 1) * 5, r = sideRW(nx / 5);   // 支线
    N(d ? 'row_s' : 'box_n', X0, 124, W0, 92); T('办完 ' + n + ' 件', X0 + 28, 153, 26, E.title, { w: 700 }); bar(X0 + 26, 178, 210, d ? 1 : (n % 5) / 5); T(d ? '满 ' + nx + ' 件' : '满 ' + nx + ' 件领赏，还差 ' + (nx - n) + ' 件', X0 + 262, 171, 20, E.sub, { max: 216 }); rew(r[0], r[1], X0 + 494, 170); claimBtn(d, 124, 92, '还差 ' + (nx - n) + ' 件');
    let x = X0; RG.forEach(g => { const a = L.filter(it => g === '全部' || it.region === g), on = UI.reg === g, q = { x, y: 230, w: 148, h: 46 }; N(on ? 'tab_s' : 'tab_n', q.x, q.y, q.w, q.h); T(g + ' ' + a.filter(it => it.status === 'done').length + '/' + a.length, q.x + q.w / 2, q.y + 25, 20, on ? '#FFEBC0' : E.sub, { al: 'center' }); hit(q, () => { UI.reg = g; UI.pg[1] = 0; snd('ui_click'); }); x += 154; });
    N('tabline', X0, 276, W0, 5); const l = L.filter(it => UI.reg === '全部' || it.region === UI.reg), np = Math.max(1, Math.ceil(l.length / 4)); UI.pg[1] = Math.min(UI.pg[1], np - 1); pager(1, np, 230);
    if (!l.length) T('这一带眼下没有支线', X0 + W0 / 2, 440, 24, E.sub, { al: 'center' });
    l.slice(UI.pg[1] * 4, UI.pg[1] * 4 + 4).forEach((it, i) => { const y = 290 + i * 85, h = 77, [s, c] = STC[it.status], end = it.status === 'done'; N(it.status === 'ready' ? 'row_s' : 'row_n', X0, y, W0, h); N('badge', X0 + 20, y + 19, 88, 39); T(s, X0 + 64, y + 40, 19, c, { al: 'center' });
      T(it.name, X0 + 128, y + 25, 25, end ? E.dim : E.title, { max: 375, w: 700 }); T(end ? (it.giverWhere || it.where || it.region) : it.step, X0 + 128, y + 55, 19, end ? E.dim : E.text, { max: 660 }); if (!end) { T(place(it), X0 + 790, y + 25, 19, E.sub, { al: 'right', max: 275 }); const go = () => goSide(it); hit({ x: X0, y, w: W0 - 170, h }, go); btn({ x: BX, y: y + 13, w: 142, h: 50 }, it.status === 'avail' ? '去　接' : it.status === 'ready' ? '去　交' : '带我去', it.status === 'ready' ? 'go' : 'ink', go, 21); } }); }

  function page2(D) { const f = F();   // 万妖塔
    if (!towerOn()) { T('还没到时候', X0 + W0 / 2, 330, 34, E.title, { brush: 1, al: 'center' }); T('先下山历练，回来再看这一页', X0 + W0 / 2, 382, 22, E.sub, { al: 'center' }); return; }
    const fs = floors(), top = fs.filter(n => f['tw_clear_' + n]).length, p = D.find(q => /^pay/.test(q.key)); N(p ? 'row_s' : 'box_n', X0, 124, W0, 96); T('镇妖俸禄', X0 + 28, 154, 27, E.title, { brush: 1 }); T(top ? '已镇 ' + top + ' 层，每天一份' : '镇下第一层，每天都有一份', X0 + 28, 191, 20, E.sub); rew((R511.PAY || 200) * Math.max(1, top), [], X0 + 494, 172, !p); claimBtn(p, 124, 96, top ? (f.r502_met ? '今天领了' : '先见守剑长老') : '还没有');
    const np = Math.max(1, Math.ceil(fs.length / 3)); UI.pg[2] = Math.min(UI.pg[2], np - 1); T('一层一份通层赏，跟守剑长老那里是同一份', X0 + 6, 254, 21, E.sub); pager(2, np, 232); const big = fs.length === 1, h = big ? 168 : 110;
    fs.slice(UI.pg[2] * 3, UI.pg[2] * 3 + 3).forEach((n, i) => { const y = 284 + i * 119, cl = !!f['tw_clear_' + n], d = D.find(q => q.key === 'tw' + n), got = cl && !d, open = n === 1 || f['tw_clear_' + (n - 1)]; let B = null; try { B = R968.B[n]; } catch (e) {} N(big ? 'box_n' : d ? 'row_s' : 'row_n', X0, y, W0, h);
      T('第' + CN[n - 1] + '层' + (flName(n) ? ' · ' + flName(n) : ''), X0 + 28, y + 34, 28, open ? E.title : E.dim, { brush: 1, max: 440 }); let s = open ? '还没镇下' : '先镇下第' + CN[n - 2] + '层', c = open ? E.text : E.dim; if (cl) { s = '已镇'; c = E.green; try { if (R968.won(n)) s = R968.back(n) ? (R968.backText ? R968.backText(n) : B.name + '归来了，可以再战') : B.name + ' · ' + R968.leftText(n); if (R968.back(n) && R968.won(n)) c = E.gold; } catch (e) {} } T(s, X0 + 28, y + 76, 21, c, { max: 450 });
      if (big) { let L = null; try { L = R511.LOG()[n]; } catch (e) {} T(L && L.tries ? '交手 ' + L.tries + ' 回　镇下 ' + (L.wins || 0) + ' 回' : cl ? '' : '还没交过手', X0 + 28, y + 118, 21, E.sub); if (L && L.first) T('首镇 ' + L.first, X0 + 28, y + 147, 19, E.dim); }
      const R = R511.RW[n]; const ry = big ? y + 84 : y + h / 2; rew(R.gold, R.items, X0 + 494 - (R.items.length > 2 ? 60 : 0), ry, got); if (d) claimBtn(d, y, h); else if (!cl && open) btn(bR(y, h), '带我去', 'ink', () => leave(() => goTo('tj_front', '守剑长老')), 21); else T(got ? '已领' : '未开', BX + 71, y + h / 2 + 1, 21, E.dim, { al: 'center' }); }); }

  function page3(D) { const t = nAll();   // 悬赏与日常
    N('box_n', X0, 124, W0, 150); T('办妥 ' + t + ' 件', X0 + 28, 160, 32, E.title, { brush: 1 }); [['每日悬赏', nDay()], ['头目悬赏', nBoss()], ['宗门日常', nRc()]].forEach(([a, n], i) => { const x = X0 + 28 + i * 238; T(a, x, 226, 22, E.sub); T(n, x + 102, 226, 28, E.gold, { num: 1 }); }); btn({ x: X0 + W0 - 206, y: 170, w: 182, h: 60 }, '看悬赏榜', 'go', () => leave(() => window.R1256B ? R1256B.menu() : R1219XS.open()), 25);
    T('办够件数，来领一份', X0 + 6, 306, 22, E.sub);
    XS.forEach(([m, g, it], i) => { const y = 336 + i * 98, h = 88, d = D.find(q => q.key === 'xs' + m), got = J().xs[m]; N(d ? 'row_s' : 'row_n', X0, y, W0, h); T('满 ' + m + ' 件', X0 + 28, y + 30, 25, got ? E.dim : E.title, { w: 700 }); bar(X0 + 26, y + 52, 210, Math.min(1, t / m)); T(Math.min(t, m) + ' / ' + m, X0 + 252, y + 63, 20, E.sub, { num: 1 }); rew(g, it, X0 + 390, y + 44, got); claimBtn(d, y, h, got ? '已领' : '还差 ' + (m - t) + ' 件'); }); }
  const HINT = ['点「带我去」，直接带路', '点一条，带你过去', '每层首领镇下以后会归来，归来了可以再战', '悬赏、日常每办妥一件都算数'];
  const PAGES = [page0, page1, page2];

  function render() { S.hud = false; world.locked = true; UI.hits.length = 0; ctx.save(); try { ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.fillStyle = '#120b07'; ctx.fillRect(0, 0, W, H); if (!NEED()) { T('稍等……', 640, 360, 24, E.sub, { al: 'center' }); return; }
      const D = UI.xs ? small() : big(), now = performance.now(); X0 = UI.xs ? 237 - 143 / 1.5 : 237; BX = X0 + W0 - 162; ctx.drawImage(my(UI.xs ? 'bg1' : 'bg'), 0, 0, 1280, 720); ctx.save(); ctx.font = '400 46px ' + BR(); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const g = ctx.createLinearGradient(0, 26, 0, 72); g.addColorStop(0, '#fff3c9'); g.addColorStop(.55, '#f3cf7f'); g.addColorStop(1, '#c08b45'); ctx.shadowColor = '#000'; ctx.shadowBlur = 5; ctx.shadowOffsetY = 2; ctx.fillStyle = g; ctx.fillText(UI.xs ? '记功执事 · 悬赏日常' : '剑尘长老 · 记功簿', 640, 49); ctx.restore();
      const gs = (H().gold || 0).toLocaleString('en-US'), st = im('r155/spirit_stone.webp'); const gw = T(gs, 1156, 50, 23, E.gold, { al: 'right', num: 1 }); if (st) ctx.drawImage(st, 1156 - gw - 32, 37, 26, 26); hit({ x: 1160, y: 18, w: 110, h: 60 }, () => 'close');
      if (!UI.xs) TI.forEach(([t, ic], i) => { const cy = 164 + i * 74.7, on = UI.tab === i, k = ic(), n = D.filter(q => q.tab === i).length; if (on) ctx.drawImage(my('tab_on'), 14.7, cy - 34, 181.3, 68); if (k) { const s = Math.min(42 / k.width, 42 / k.height); ctx.drawImage(k, 52 - k.width * s / 2, cy - k.height * s / 2, k.width * s, k.height * s); } T(i === 2 && !towerOn() ? '？？？' : t, 82, cy + 1, 23, on ? '#FFEFC9' : E.text, { w: 700 }); if (n) { ctx.save(); ctx.font = '900 34px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; textOutline('!', 181, cy - 14, '#ffd34a', '#5a2a00', 5); ctx.restore(); } hit({ x: 14, y: cy - 36, w: 182, h: 72 }, () => { if (UI.tab !== i) { UI.tab = i; snd('ui_click'); } }); });
      (UI.xs ? page3 : PAGES[UI.tab])(D); const msg = now < UI.msgT; T(msg ? UI.msg : UI.xs ? HINT[3] : UI.tab === 2 && !towerOn() ? '' : HINT[UI.tab], X0 + 6, 683, 21, msg ? E.green : E.sub, { max: 760 }); if (D.length > 1) btn({ x: X0 + W0 - 212, y: 653, w: 224, h: 54 }, '全部领取（' + D.length + '）', 'go', () => claim(D), 22);
    } finally { ctx.restore(); } }
  const layer = { draw() { if (!UI.open || UI.hide && !UI.under) return; try { render(); } catch (e) { console.warn('R1257', e); } } };

  // ================= 四、领、带路 =================
  async function claim(L) { let gold = 0; const got = {}, ok = [];
    const now = due(); for (const d of L) { const q = now.find(x => x.key === d.key); if (!q) continue; q.take(); if (q.key === 'tw1') UI.tw1 = 1; ok.push(q.name); gold += q.gold; for (const [k, n] of q.items) if (has(k)) got[k] = (got[k] || 0) + n; J().told[q.key] = 1; } if (!ok.length) return;
    H().gold = (H().gold || 0) + gold; for (const k in got) addItem(k, got[k]); try { typeof saveGame === 'function' && saveGame(); } catch (e) {}
    UI.msg = ok.length > 1 ? ok.length + ' 份都领了' : ok[0] + '，领了'; const items = [{ icon: window.LINGSHI_ICON ? LINGSHI_ICON(gold) : 'gold', name: '灵石', count: '×' + gold, desc: '' }].concat(Object.keys(got).map(k => ({ icon: 'item:' + k, id: k, name: ITEM_DB[k].name, count: '×' + got[k], desc: ITEM_DB[k].desc || '' })));
    if (window.itemGet) { UI.hide = true; const li = S.overlay.indexOf(layer); if (li >= 0) S.overlay.splice(li, 1); const gi = S.overlay.findIndex(o => o && o.draw && /IG\.items|itemget_frame/.test(String(o.draw))); if (gi >= 0) { S.overlay.splice(gi, 0, layer); UI.under = true; } try { input.tapped = null; await itemGet(items, ok.length > 1 ? '记功 · ' + ok.length + ' 份' : '记功 · ' + ok[0]); } catch (e) {} const i2 = S.overlay.indexOf(layer); if (i2 >= 0) S.overlay.splice(i2, 1); if (UI.open) S.overlay.push(layer); UI.hide = UI.under = false; UI.taps.length = 0; try { input.tapped = null; } catch (e) {} }
    UI.msgT = performance.now() + 3200; }
  let AFTER = null; const leave = fn => { AFTER = fn; return 'close'; };
  const goTo = (map, pick) => { window.QNAV_GOAL = () => ({ side: true, map, pick }); try { QUEST_NAV.start(); } catch (e) { console.warn('R1257 nav', e); } };
  function goSide(it) { const f = F(); return leave(() => { if (it.status === 'avail') { (f.qt_board = f.qt_board || {})[it.id] = 1; } if (!Array.isArray(f.qt_track)) f.qt_track = []; const t = f.qt_track, i = t.indexOf(it.id); if (i >= 0) t.splice(i, 1); t.unshift(it.id); if (t.length > 2) t.length = 2; R140Q.goSide(it.id); }); }

  async function open(tab, xs) { if (UI.open) return; tally(); all(true); UI.xs = !!xs; UI.tw1 = 0; const D = xs ? small() : big(); NEED(); TI.forEach(t => t[1]()); const c = Math.min(chMax(), chNow()), d0 = D.find(q => q.tab === 0); Object.assign(UI, { open: true, hide: false, under: false, tab: xs ? 0 : tab != null ? tab : D.length ? D[0].tab : 0, reg: '全部', pg: [Math.floor(((d0 ? +d0.key.slice(2) : c) - 1) / 3), 0, 0], msg: '', msgT: 0 }); AFTER = null; UI.taps.length = 0;
    const l0 = world.locked, h0 = S.hud; world.path = null; if (world.player) world.player.moving = false; S.overlay.push(layer); try { input.tapped = null; } catch (e) {} snd('ui_open');
    try { for (;;) { await nextFrame(); if (UI.hide) continue; const p = UI.taps.shift(); if (!p) continue; let h = null; for (let i = UI.hits.length - 1; i >= 0; i--) if (inR(p, UI.hits[i].r)) { h = UI.hits[i]; break; } if (!h) continue; UI.press = h.r; UI.pressT = performance.now() + 130; if (await h.fn() === 'close') break; } }
    finally { UI.open = false; const i = S.overlay.indexOf(layer); if (i >= 0) S.overlay.splice(i, 1); world.locked = l0; if (S.hud === false) S.hud = h0 === false ? true : h0; try { input.tapped = null; } catch (e) {} snd('ui_click'); }
    const fn = AFTER; AFTER = null; if (fn) UI.tw1 = 0; if (fn) setTimeout(() => { Promise.resolve().then(fn).catch(e => console.warn('R1257 after', e)); }, 60); }
  const tipOn = () => { try { return !!(window.REWTIP && REWTIP.busy()); } catch (e) { return false; } };
  cv.addEventListener('pointerdown', e => { if (!UI.open || UI.hide || tipOn()) return; e.stopImmediatePropagation(); e.preventDefault(); UI.taps.push(toLogical(e)); try { input.tapped = null; } catch (e2) {} }, true);

  // ================= 五、剑尘长老常驻大殿，记功执事只引路 =================
  const HALL = () => TMAPS[MAP].npcs || [];
  // 点他：头一次说第一段；以后有赏先说一句有赏，没赏就「平时随口」「暂时没赏」轮着来；说完打开簿子
  const stage = () => { const f = F(); return f.ch2_depart || f.ch3 || chNow() > 2 ? 2 : f.lib_taken || f.ch2_roam ? 1 : 0; };
  let last = ''; const pick = L => { const a = L.length > 1 ? L.filter(t => t !== last) : L; return last = a[Math.floor(Math.random() * a.length)] || ''; };
  const mine = async function () { tally(); all(true); const j = J(), st = stage(), D = big(), ok = L => L.filter(q => q[1] <= st).map(q => q[0]);
    if (st && !j.met) { const qi = /^练气/.test(String(H().realm || '')); for (let i = 0; i < L1.length; i++) if ((qi || (i !== 2 && i !== 3)) && (st > 1 || i !== 4)) await say(L1[i][0], L1[i][1]); j.met = 1; }
    else if (D.length) await say(WHO, D.some(d => d.key === 'tw1') ? TOWER1 : pick(PAY));
    else { j.turn = j.turn ? 0 : 1; const a = ok(NONE), t = pick(!j.turn && a.length ? a : ok(IDLE)); if (t) await say(WHO, t); }
    await open(); if (UI.tw1) { UI.tw1 = 0; await say(WHO, TOWER2); } };
  const CLK = ['任务完成之后，回大殿来记功。', '贡献点可以换丹药、功法，也能换灵石。'];   // index.html 里他原来的两句
  const clerk = async function () { const j = J(); j.ck = j.ck ? 0 : 1; await say(CLERK, CLK[j.ck ? 0 : 1]); await (window.R1256B ? R1256B.menu() : open(0, true)); };
  let NPC = null, CK = null;
  function hook() { let n = HALL().find(q => q.name === WHO);
    if (!n && (n = HALL().find(q => q.name === '戒律长老'))) Object.assign(n, { name: WHO, cx: 'ly_jianchen', random: false });   // index.html 那一行没换的话，在这里换
    if (n) { NPC = n; if (n.talk !== mine) n.talk = mine; }
    const c = HALL().find(q => q.name === CLERK && !q.hidden); if (c) { CK = c; if (c.talk !== clerk) c.talk = clerk; } }
  // 剧情里另放一个剑尘在殿里时（第七章返宗、第九章核账），常驻的这位先不在场，免得殿里两个剑尘
  let ME = null; function solo() { if (world.mapName !== MAP || !NPC) { ME = null; return; } const A = world.actors || [], me = A.find(a => a.npc === NPC); if (me) ME = me;
    const away = (F().c9 || 0) === 1 || (F().fz || 0) === 9 || A.some(a => a.npc && a.npc !== NPC && a.npc.cx === 'ly_jianchen');
    if (away) { if (me) A.splice(A.indexOf(me), 1); } else if (!me && ME) A.push(ME); }
  if (typeof tileSetMap === 'function') tileSetMap = (o => function () { hook(); ME = null; const r = o.apply(this, arguments); try { hook(); if (world.mapName === MAP) { if (!(world.actors || []).some(a => a.npc === NPC) && NPC) ME = null; solo(); } } catch (e) { console.warn('R1257 map', e); } return r; })(tileSetMap);
  hook();
  const calm = () => S.started && S.scene === drawMap && !world.locked && !S.menu && S.hud !== false && !((S.fade || 0) > .05) && !(typeof battle !== 'undefined' && battle) && !(typeof dialog !== 'undefined' && dialog) && !(typeof choice !== 'undefined' && choice) && !(typeof sysPanel !== 'undefined' && sysPanel) && !(window.MAP_LOADING && MAP_LOADING()) && !(window.LOADING_SHOWN && LOADING_SHOWN()) && !(window.ITEMGET_ACTIVE && ITEMGET_ACTIVE());
  let acc = 0, DUE = 0, DUX = 0, DUT = 0, quiet = 0; updateMap = (o => function (dt) { const r = o.apply(this, arguments); try { solo(); } catch (e) {} acc += dt || 0; if (acc > .6) { acc = 0; try { hook(); tally(); const D = due(); DUX = D.filter(d => d.tab === 3).length; DUE = D.length - DUX; DUT = F().r502_met && (R511.pend().length || payDue()) ? 1 : 0; quiet = calm() ? quiet + 1 : 0;
      if (quiet >= 4) { const told = J().told, nw = D.filter(d => !told[d.key]); if (nw.length) { const xs = nw[0].tab === 3; nw.filter(d => (d.tab === 3) === xs).forEach(d => { told[d.key] = 1; }); for (const k in told) if (/^pay/.test(k) && !D.some(d => d.key === k)) delete told[k]; toast((xs ? CLERK : WHO) + '有赏', 2600); quiet = -2; } } } catch (e) { console.warn('R1257 tick', e); } } return r; })(updateMap);   // 两边都有新赏就分两次说，不叠在一起
  // 头上的金色「!」：大赏亮在剑尘长老头上，悬赏累计亮在记功执事头上；守剑长老有赏没领原来只亮小地图，头上也补一个（作者 12-23）
  const gold = n => !!n && (n === NPC ? DUE > 0 : n === CK ? DUX > 0 : !!n.r502 && DUT > 0);
  if (typeof tileAmbientHigh === 'function') tileAmbientHigh = (o => function (TT, cam, now) { const r = o.apply(this, arguments);
    try { if ((DUE || DUX || DUT) && !UI.open) for (const a of world.actors || []) if (!a.hidden && a.npc && gold(a.npc)) { const p = world.player, near = p ? Math.max(0, Math.min(1, (230 - Math.hypot(p.x - a.x, p.y - a.y)) / 60)) : 0, y = a.y - (a.h || 108) - 64 - near * 46 + Math.sin(now * 4) * 5; ctx.save();   /* 走近了头顶会出名字，「!」往上让开 */ const g = ctx.createRadialGradient(a.x, y, 2, a.x, y, 46); g.addColorStop(0, 'rgba(255,205,90,.5)'); g.addColorStop(1, 'rgba(255,205,90,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(a.x, y, 46, 0, 7); ctx.fill(); ctx.font = '900 68px ' + FONT; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; textOutline('!', a.x, y, '#ffd34a', '#5a2a00', 9); ctx.restore(); } } catch (e) {}
    return r; })(tileAmbientHigh);
  { const M0 = window.SQ_MARK; window.SQ_MARK = function (n) { try { if (n && (n === NPC || n === CK) && gold(n)) return ['!', '#ffd34a']; } catch (e) {} return typeof M0 === 'function' ? M0.apply(this, arguments) : null; }; }

  // ================= 六、剑尘长老的站姿待机和半身像（Codex 12-23：16 帧 8 列 2 行，每格 240×360，脚底 120,348；接法照 r986/court.js 两院管事）=================
  //   常驻的、第七章返宗和第九章核账另放的、青阳镇救人那张图里的，都是同一个人；走动的时候还用原来的画。身高由 r1219height 统一拉平。
  function stand(x, y, h) { const m = my('jianchen_idle'); if (!m) return false; const f = Math.floor(performance.now() / 150) % 16, s = h / 337; ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.3)'; ctx.beginPath(); ctx.ellipse(x, y, 24, 7.5, 0, 0, 7); ctx.fill(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(m, f % 8 * 240, (f >> 3) * 360, 240, 360, x - 120 * s, y + 2 - 348 * s, 240 * s, 360 * s); ctx.restore(); return true; }
  drawActorT = (o => function (a) { if (a && a.npc && a.npc.cx === 'ly_jianchen' && !a.hidden && !a.moving) { ctx.save(); ctx.globalAlpha *= a.alpha ?? 1; const k = stand(a.x, a.y, 104); ctx.restore(); if (k) return; } return o.apply(this, arguments); })(drawActorT);
  if (typeof drawBaked === 'function') drawBaked = (o => function (b) { if (b && b.tag === 'jianchen' && b.id === 'jianchen' && (!window.FZ_VIS || FZ_VIS('jianchen')) && stand(b.ax != null ? b.ax : b.x + b.w / 2, b.sy, 129)) return; return o.apply(this, arguments); })(drawBaked);
  for (const n of [WHO, '剑尘']) try { const key = 'p_r1257_jianchen'; if (!Object.getOwnPropertyDescriptor(IMG, key)) Object.defineProperty(IMG, key, { configurable: true, get() { return my('jianchen_portrait') || undefined; } }); SPEAKERS[n] = Object.assign({}, SPEAKERS[n] || {}, { p: key, name: n }); } catch (e) { console.warn('R1257 portrait', e); }
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (name) { if (name === MAP || name === 'qy_rescue' || name === 'qingzhu_court') { my('jianchen_idle'); my('jianchen_portrait'); } return o.apply(this, arguments); })(tileSetMap);

  window.R1257 = { open, openXS: () => open(0, true), nXS: () => small().length, big, small, due, tally, UI, CH, SIDE, sideRW, XS, sides, sideDone, nAll, claim, hook };
})();
