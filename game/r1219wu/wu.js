// ================= R887 · 领悟技能弹窗（12-19 作者选定 R906 方案 B「剑气归心」）=================
// 全部用 Codex 手绘件（r1219wu/b_*.webp）：场景压暗、落光逐帧（共用 6 帧）、剑气旋开逐帧（4×4 图集 16 帧，24fps）、
// 横排乌木面板 +「领悟」匾 + 技能外圈 + 空标签（b_base1~4，按 1~4 招各一张，原图 1280×720 坐标）、「知道了」按钮（常态 / 按下）。
// 代码只写字、放技能图标（游戏原有图标，裁成圆放进外圈里），不画框、不画光。
// 一次领悟超过 4 招按 4 招一页。标签：主动/被动 · 群体/单体 · 消耗灵力 N，从技能数据里取。退回旧版（F875 领悟窗）：网址加 ?wu1219off
(function () {
  'use strict';
  if (window.WU1219) return;
  if (/[?&]wu1219off/.test(location.search)) return;
  const V = 'r906b1';
  const NAMES = ['b_base1', 'b_base2', 'b_base3', 'b_base4', 'b_dim', 'b_ack', 'b_ack_down', 'b_fall', 'b_swirl'], IM = {};
  for (const n of NAMES) { const im = new Image(); im.onload = () => { IM[n] = im; }; im.src = 'r1219wu/' + n + '.webp?v=' + V; }
  const ready = () => NAMES.every(n => IM[n]);
  const waitReady = async () => { for (let i = 0; i < 40 && !ready(); i++) await new Promise(r => setTimeout(r, 100)); return ready(); };

  const SANS = '"PingFang SC","Hiragino Sans GB","Noto Sans SC","Noto Sans CJK SC","Source Han Sans SC","Microsoft YaHei",sans-serif';
  const KAI = '"GuxingKai","LXGW WenKai","STKaiti","KaiTi",serif';
  const C = { name: '#f7d58c', desc: '#efe3c9', red: '#fbe9d2', blue: '#e3ecf8', cost: '#eadcc0' };
  // 底板在全屏 1280×720 里的位置（b_baseN 是 Codex 组合图裁掉透明边后的部分）
  const BASE = { 1: [181, 139], 2: [291, 89], 3: [169, 89], 4: [79, 89] };
  // 每种排版：外圈中心、外圈内圆直径（图标就放这么大）、文字位置（照 B_剑气归心_单技能 / 四技能 预览量出来的）
  const LAY = {
    1: { icons: [[364.5, 340.5]], d: 173, land: [640, 340], btnY: 489, swirl: 1, single: true },
    2: { icons: [481.5, 797.5].map(x => [x, 264.5]), sp: 316 },
    3: { icons: [348.5, 639.5, 930.5].map(x => [x, 264.5]), sp: 291 },
    4: { icons: [243.5, 507.5, 771.5, 1035.5].map(x => [x, 264.5]), sp: 264 },
  };
  for (const n of [2, 3, 4]) Object.assign(LAY[n], { d: 108, btnY: 541, swirl: .63 });
  const FPS = 24, STAG = 2;   // 多招时每招落光错开 2 帧

  // ---------- 文字 ----------
  function font(z, fam, wt) { return (wt ? wt + ' ' : '') + z + 'px ' + fam; }
  function spaced(s) { return String(s || '').replace(/^!/, '').trim().replace(/\s*[·・]\s*/g, '·'); }
  function setLS(px) { try { if ('letterSpacing' in ctx) ctx.letterSpacing = px + 'px'; } catch (e) {} }
  function fitName(s, z, maxW, min, ls) { setLS(Math.round(z * ls)); let f = z; ctx.font = font(f, KAI, 700); while (f > min && ctx.measureText(s).width > maxW) { f--; setLS(Math.round(f * ls)); ctx.font = font(f, KAI, 700); } return f; }
  function fitText(s, z, maxW, min, fam, wt) { let f = z; ctx.font = font(f, fam, wt); while (f > min && ctx.measureText(s).width > maxW) { f--; ctx.font = font(f, fam, wt); } return f; }
  function wrap(s, maxW) { const out = []; let line = ''; for (const ch of String(s)) { if (ctx.measureText(line + ch).width > maxW && line && !/[，。、；：！？）」』》%,.]/.test(ch)) { out.push(line); line = ch; } else line += ch; } if (line) out.push(line); return out; }
  // 说明：最多两行，优先在逗号处断开（照预览「天璇剑芒结成剑阵，/ 横扫群敌并护身。」），太长先缩字再在标点处截短
  function fitDesc(s, z, maxW, lines, min) {
    s = String(s || '').replace(/\s+/g, ' ').trim(); if (!s) return { z, L: [] };
    for (let f = z; f >= min; f--) { ctx.font = font(f, SANS, 500);
      const comma = lines >= 2 && s.length >= 10 && /[，；]/.test(s.slice(1, -1));   // 照预览：有逗号就在逗号处分两行
      if (!comma && ctx.measureText(s).width <= maxW) return { z: f, L: [s] };
      if (lines >= 2) {
        let best = null; [...s].forEach((ch, i) => { if (!/[，；。、]/.test(ch) || i >= s.length - 1) return; const a = s.slice(0, i + 1), b = s.slice(i + 1), w = Math.max(ctx.measureText(a).width, ctx.measureText(b).width);
          if (w <= maxW && (!best || w < best.w)) best = { w, L: [a, b] }; });
        if (best) return { z: f, L: best.L };
        if (ctx.measureText(s).width <= maxW) return { z: f, L: [s] };
        const L = wrap(s, maxW); if (L.length <= lines) { const tw = ctx.measureText(s).width, L2 = wrap(s, Math.min(maxW, Math.ceil(tw / 2) + f * 1.5)); return { z: f, L: L2.length === 2 ? L2 : L }; } } }
    ctx.font = font(min, SANS, 500); const L = wrap(s, maxW).slice(0, lines); let last = L[lines - 1] || '';
    const cut = Math.max(last.lastIndexOf('，'), last.lastIndexOf('。'), last.lastIndexOf('；'));
    if (cut > last.length * .5) last = last.slice(0, cut) + '。'; else { while (last.length > 1 && ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1); last += '…'; }
    L[lines - 1] = last; return { z: min, L };
  }
  function text(s, x, y, f, col, align) { ctx.font = f; ctx.fillStyle = col; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); }

  // ---------- 技能数据 → 标签（主动/被动 · 群体/单体 · 消耗）----------
  const WHO = { 叶孤星: 'hero', 云霆: 'yunting', 林雪: 'linxue', 神乐: 'shenle', 洛尘: 'luochen' };
  function metaOf(s, whoName) {
    const k = s.k, who = WHO[whoName] || 'hero', K = window.SKT; let I = null, col = '', tier0 = '';
    try { if (K && k) { const n = K.nodeOf(who, k) || K.nodeOf('hero', k); if (n) { I = K.info(K.nodeOf(who, k) ? who : 'hero', n); col = K.colOf(who, k) || K.colOf('hero', k) || ''; } try { tier0 = String((K.tiersOf(k, who) || [])[0] || ''); } catch (e) {} } } catch (e) {}
    const db = (typeof SKILL_DB !== 'undefined' && k && SKILL_DB[k]) || {};
    const all = [s.meta, col, I && I.type, s.desc, db.desc].filter(Boolean).join(' ');
    const passive = !!(s.passive || (I && I.passive) || db.passive || /被动/.test(String(s.meta || '') + col + (I && I.type || '')));
    let tgt = (K && K.TGT && K.TGT[k]) || ((tier0.match(/^(单体|群体|全体|己方全体|己方单体|自身|全队|双目标|三目标)/) || [])[1]) || '';
    if (!tgt) tgt = /全体|群|全队|所有|众|多个/.test(all) ? '群体' : '单体';
    tgt = /全体|全队|群|双目标|三目标/.test(tgt) ? '群体' : /自身/.test(tgt) ? '自身' : '单体';
    let costRaw = (I && I.cost != null && I.cost !== '') ? I.cost : (db.cost != null ? db.cost : (String(s.meta || '').match(/(怒气|灵力)[^0-9]{0,4}(\d+)/) || [])[0]);
    let cost = '无消耗';
    if (costRaw != null && costRaw !== '' && costRaw !== '—') { const str = String(costRaw), num = (str.match(/\d+/) || [])[0]; if (num) cost = (/怒气/.test(str) ? '消耗怒气 ' : '消耗灵力 ') + num; }
    return { type: passive ? '被动' : '主动', tgt, cost };
  }

  // ---------- 图标：游戏原有技能图标裁圆，放进外圈的内圆里（外圈是底板里画好的）----------
  function iconKey(k) { try { if (window.UI_ICONS) { const kk = UI_ICONS.key(k); if (UI_ICONS.has(kk)) return kk; } } catch (e) {} return null; }
  function drawIcon(k, cx, cy, D) {
    ctx.save(); ctx.imageSmoothingEnabled = true; try { ctx.imageSmoothingQuality = 'high'; } catch (e) {}
    ctx.beginPath(); ctx.arc(cx, cy, D / 2, 0, Math.PI * 2); ctx.clip();
    const kk = k && iconKey(k);
    if (kk) { const cell = D * 160 / 149 * 1.04, r = cell * 470 / 1024; UI_ICONS.draw(kk, cx, cy, r, false); }
    else if (k && window.SKILL_ICON) { try { SKILL_ICON(k, cx, cy, D / 2, { glow: false }); } catch (e) {} }
    ctx.restore();
  }
  // 落光：b_fall 6 帧横排，每帧 200×512，光柱落点在 (100,450)
  function drawFall(fr, x, y) { if (fr < 0 || fr > 5) return; const k = y / 450, w = 200 * k, h = 512 * k; ctx.drawImage(IM.b_fall, fr * 200, 0, 200, 512, x - 100 * k, y - 450 * k, w, h); }
  // 剑气旋开：b_swirl 4×4 图集，每格 400（压成 webp 后仍按 1/4 宽算）
  function drawSwirl(fr, x, y, sc) { if (fr < 0 || fr > 15) return; const c = IM.b_swirl.width / 4, s = 400 * sc; ctx.drawImage(IM.b_swirl, (fr % 4) * c, Math.floor(fr / 4) * c, c, c, x - s / 2, y - s / 2, s, s); }
  const ease = t => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 3);

  // ---------- 弹窗 ----------
  let P = null;
  function introEnd(n) { return 24 + (n - 1) * STAG; }   // 帧数：到这一帧整窗落定
  function draw() {
    const p = P, n = p.list.length, L = LAY[n], f = (performance.now() - p.t0) / 1000 * FPS, end = introEnd(n);
    p.settled = f >= end;
    ctx.save();
    ctx.globalAlpha = ease(f / 6); ctx.imageSmoothingEnabled = true; ctx.drawImage(IM.b_dim, 0, 0, W, H);   // 场景压暗（手绘件 13_场景压暗）
    // 面板：第 14 帧起淡入，8 帧落定
    const pa = ease((f - 14) / 8);
    if (pa > 0) {
      ctx.globalAlpha = pa; const z = .96 + .04 * pa, [bx, by] = BASE[n], im = IM['b_base' + n];
      ctx.save(); ctx.translate(640, 330); ctx.scale(z, z); ctx.translate(-640, -330 + (1 - pa) * 12);
      ctx.drawImage(im, bx, by);
      ctx.restore();
      const b = p.pressed ? IM.b_ack_down : IM.b_ack; ctx.drawImage(b, 512, L.btnY, 256, 96);
    }
    // 每招：落光 → 剑气旋开 → 图标浮出 →（单招）滑进左边外圈
    p.list.forEach((s, i) => {
      const g = f - i * STAG; let [x, y] = L.icons[i];
      if (L.single) { const m = ease((g - 15) / 9), [lx, ly] = L.land; x = lx + (x - lx) * m; y = ly + (y - ly) * m; }
      ctx.globalAlpha = 1;
      drawFall(Math.floor(g), x, y);
      const ia = ease((g - 8) / 6);
      if (ia > 0) { const zs = .25 + .75 * ia; ctx.globalAlpha = ia; drawIcon(s.k, x, y, L.d * zs); }
      ctx.globalAlpha = 1; drawSwirl(Math.floor(g - 4), x, y, L.swirl);
    });
    // 文字跟面板一起淡入
    if (pa > 0) {
      ctx.globalAlpha = pa; ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.65)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 1;
      p.list.forEach((s, i) => {
        const [ix] = L.icons[i], m = s.m, nm = spaced(s.name);
        if (L.single) {
          const nz = fitName(nm, 40, 395, 24, .06); text(nm, 553, 258, font(nz, KAI, 700), C.name, 'left'); setLS(0);
          text(m.type, 587, 310.5, font(18, SANS, 600), C.red); text(m.tgt, 665, 310.5, font(18, SANS, 600), C.blue);
          text(m.cost, 780.5, 310.5, font(fitText(m.cost, 18, 128, 13, SANS, 500), SANS, 500), C.cost);
          const D = fitDesc(s.desc, 22, 392, 2, 18), y0 = D.L.length > 1 ? 383 : 398;
          D.L.forEach((l, j) => text(l, 555, y0 + j * 31, font(D.z, SANS, 500), C.desc, 'left'));
        } else {
          const w = Math.min(250, L.sp - 26), nz = fitName(nm, 26, w, 16, .04); text(nm, ix, 368, font(nz, KAI, 700), C.name); setLS(0);
          text(m.type, ix - 89.5, 413, font(15, SANS, 600), C.red); text(m.tgt, ix - 31, 413, font(15, SANS, 600), C.blue);
          text(m.cost, ix + 58.5, 413, font(fitText(m.cost, 15, 104, 11, SANS, 500), SANS, 500), C.cost);
          const D = fitDesc(s.desc, 18, Math.min(236, L.sp - 28), 2, 14), y0 = D.L.length > 1 ? 456 : 470;
          D.L.forEach((l, j) => text(l, ix, y0 + j * 28, font(D.z, SANS, 500), C.desc));
        }
      });
      ctx.restore();
    }
    ctx.restore();
  }
  const safeDraw = () => { if (!P) return; try { draw(); } catch (e) { console.warn('WU1219', e); const r = P.res; P = null; r(true); } };
  let menuDrawn = 0;
  S.overlay.push({ draw() { if (!(S.menu && performance.now() - menuDrawn < 200)) safeDraw(); } });
  if (typeof drawMenu === 'function') drawMenu = (o => function () { const r = o.apply(this, arguments); menuDrawn = performance.now(); safeDraw(); return r; })(drawMenu);
  // 演出没放完时点一下＝直接落定；落定后点「知道了」先换按下底图停 0.14 秒再关
  consumeTap = (o => function () { if (P) { const t = o(); if (t && !P.closing) { const q = P;
    if (!q.settled) { q.t0 = performance.now() - introEnd(q.list.length) / FPS * 1000; return null; }
    if (performance.now() - (q.tSet || 0) < 250) return null;
    q.closing = 1; q.pressed = true; try { playSnd('ui_click'); } catch (er) {} setTimeout(() => { if (P === q) { P = null; q.res(true); } }, 140); } return null; } return o(); })(consumeTap);
  (function tick() { if (P) { if (P.settled && !P.tSet) P.tSet = performance.now(); P.pressed = (!!input.down && P.settled) || !!P.closing; if (input.tapped) consumeTap(); } requestAnimationFrame(tick); })();
  const open = o => new Promise(res => { const go = () => { P = Object.assign({ t0: performance.now(), res, pressed: false }, o); };
    if (P) { const prev = P.res; P.res = v => { prev(v); setTimeout(go, 60); }; } else go(); });

  const QKEY = { 云霆: '云霆', 林雪: '林雪', 洛尘: '洛尘', 神乐: '神乐' };
  const whoOf = note => { const m = /^(云霆|林雪|神乐|洛尘)/.exec(String(note || '')); return m ? QKEY[m[1]] : '叶孤星'; };
  const keyOf = name => { try { return window.SKWIN && SKWIN.keyOf ? SKWIN.keyOf(name) : null; } catch (e) { return null; } };
  // 一次领悟多招：list = [{k,name,desc,meta}]，超过 4 招按 4 招一页
  async function learnMany(list, whoName) {
    list = (list || []).filter(s => s && s.name); if (!list.length) return true;
    if (!(await waitReady())) return false;
    whoName = whoName || '叶孤星';
    try { playSnd('sfx_sword_ring'); } catch (e) {}
    for (let i = 0; i < list.length; i += 4) await open({ list: list.slice(i, i + 4).map(s => { const o = { k: s.k || keyOf(s.name), name: s.name, desc: s.desc || '', meta: s.meta || '' }; o.m = metaOf(o, whoName); return o; }), whoName });
    return true;
  }

  // fix1222g（12-22）：同一招只弹一次；剑典教学那一夜（连升三级会把天璇、追魂一起塞进 learnQ）由剧情教到哪招弹哪招；
  //   补技能（跳级 / 老档 / 前置练成）最多一张窗，60 秒内再补的、超过 4 招的改成一行提示；战斗里不弹，回到地图再说。
  const SEEN = () => { const f = (S.flags = S.flags || {}); if (!f.wuSeen) { f.wuSeen = {}; if (f.res_fixed || f.res_trained) f.wuSeen['叶孤星:天璇'] = 1; if (f.res_trained) f.wuSeen['叶孤星:追魂'] = 1; } return f.wuSeen; };   // 老存档没有这份记录：按剧情进度补上，已经教过的不再弹
  const sk = (name, who) => (who || '叶孤星') + ':' + spaced(name).split('·').pop();
  let lastPop = -1e9;

  // 单招领悟（剧情面板、技能栏参悟等都走 SKWIN.learn）——包在最外层；图没下完就照旧走 F875
  if (window.SKWIN) { const L0 = SKWIN.learn;
    SKWIN.learn = function (o = {}) { const self = this, a = arguments; const id = o.name ? sk(o.name, whoOf(o.note)) : ''; if (id && SEEN()[id]) return Promise.resolve(true); if (id) SEEN()[id] = 1; if (!ready()) return L0.apply(self, a);
      return learnMany([{ k: o.k, name: o.name, desc: o.desc, meta: o.meta }], whoOf(o.note)).then(ok => ok ? true : L0.apply(self, a)); }; }
  // 升级后领悟剑诀（learnQ）：一次领悟几招就一张窗里排几招
  if (typeof showLearns === 'function') showLearns = (orig => async function () {
    const h = S.hero; if (!h || !h.learnQ || !h.learnQ.length) return orig.apply(this, arguments);
    const f = S.flags || {}, teach = !!(f.res_ch1 && !f.res_trained), Q = h.learnQ;
    for (let i = Q.length - 1; i >= 0; i--) { const s = SKILL_DB[Q[i]]; if (!s || SEEN()[sk(s.name)] || Q.indexOf(Q[i]) !== i || (teach && (Q[i] === 'pojun' || Q[i] === 'tanlang'))) Q.splice(i, 1); }
    if (!Q.length) return;
    if (!(await waitReady())) return orig.apply(this, arguments);
    if (typeof battle !== 'undefined' && battle) return;   // 等的这一会儿开打了：留在 learnQ 里，回到地图再弹
    const list = []; while (h.learnQ.length) { const k = h.learnQ.shift(), s = SKILL_DB[k]; if (s) { list.push({ k, name: s.name, desc: s.desc }); SEEN()[sk(s.name)] = 1; } }
    if (!list.length) return;
    if (performance.now() - lastPop < 60000) { toast(list.length === 1 ? '领悟：' + spaced(list[0].name) : '又领悟 ' + list.length + ' 招 · 见问道录', 2600); return; }
    const more = list.length - 4; await learnMany(list.slice(-4), '叶孤星'); lastPop = performance.now();
    if (more > 0) toast('另有 ' + more + ' 招已学会 · 见问道录', 2600);
  })(showLearns);

  window.WU1219 = {
    learnMany, open: () => !!P, ready, settled: () => !!(P && P.settled), metaOf,
    test: async (n = 1) => { const ks = ['pojun', 'tanlang', 'xingluo', 'jueying'];
      return learnMany(ks.slice(0, n).map(k => ({ k, name: SKILL_DB[k].name, desc: SKILL_DB[k].desc })), '叶孤星'); },
  };
})();
