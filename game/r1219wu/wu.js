// ================= R887 · 领悟技能弹窗（12-19 换成 R900 A「星河垂曜」仙门锦旗底板，排版坐标与 R887 v8 相同）=================
// 只用 Codex 交付的透明组合底板（r1219wu/base_1~4.webp，2 倍图 1280×1360，按 640×680 画在 (320,20)），
// 底板已含双剑、旗面、标题、背光、分隔线和姓名边饰；这里只在上面写角色名、技能图标（游戏原有图标 + skill_ring）、技能名、说明和「知道了」按钮。
// 排版坐标照 Codex 05_组合底板与排版坐标.png：1 个居中、2 个并排、3 / 4 个竖排；一次领悟超过 4 个按 4 个一页分页。
// 不用代码画框或光效。退回旧版（F875 领悟窗）：网址加 ?wu1219off
(function () {
  'use strict';
  if (window.WU1219) return;
  if (/[?&]wu1219off/.test(location.search)) return;
  const NAMES = ['base_1', 'base_2', 'base_3', 'base_4', 'ack', 'ack_down', 'ring'], IM = {};
  for (const n of NAMES) { const im = new Image(); im.onload = () => { IM[n] = im; }; im.src = 'r1219wu/' + n + '.webp?v=r900a'; }
  const ready = () => NAMES.every(n => IM[n]);
  const waitReady = async () => { for (let i = 0; i < 40 && !ready(); i++) await new Promise(r => setTimeout(r, 100)); return ready(); };

  const OX = 320, OY = 20;   // 底板 640×680 在全屏 1280×720 里的左上角
  const SANS = '"PingFang SC","Hiragino Sans GB","Noto Sans SC","Noto Sans CJK SC","Source Han Sans SC","Microsoft YaHei",sans-serif';
  const KAI = '"GuxingKai","LXGW WenKai","STKaiti","KaiTi",serif';
  const C = { who: '#ecd7ae', name: '#f3c87e', desc: '#f1e2c4' };
  // 每种排版（底板内坐标）：who 角色名中心；icon 图标中心与可见直径；name / desc 字号与位置
  const LAY = {
    1: { who: [320, 385], icons: [[320, 280]], d: 162, nz: 32, dz: 20, nameAt: (i) => [320, 419, 'center'], descAt: (i) => [320, 458, 'center'], dw: 330, dl: 2, dlh: 28, nw: 400 },
    2: { who: [320, 222], icons: [[223, 331], [417, 331]], d: 141, nz: 24, dz: 18, nameAt: (i) => [i ? 417 : 223, 435, 'center'], descAt: (i) => [i ? 417 : 223, 470, 'center'], dw: 178, dl: 2, dlh: 23, nw: 184 },
    3: { who: [320, 207], icons: [0, 1, 2].map(i => [209, 270 + 89 * i]), d: 76, nz: 25, dz: 18, nameAt: (i) => [262, 270 + 89 * i - 14, 'left'], descAt: (i) => [262, 270 + 89 * i + 17, 'left'], dw: 225, dl: 1, nw: 225 },
    4: { who: [320, 200], icons: [0, 1, 2, 3].map(i => [206, 254 + 70 * i]), d: 60, nz: 23, dz: 17, nameAt: (i) => [255, 254 + 70 * i - 13, 'left'], descAt: (i) => [255, 254 + 70 * i + 14, 'left'], dw: 228, dl: 1, nw: 228 },
  };
  const BTN = { cx: 320, cy: 543, w: 198, h: 62 };

  // ---------- 文字 ----------
  function font(z, fam, wt) { return (wt ? wt + ' ' : '') + z + 'px ' + fam; }
  function spaced(s) { return String(s || '').replace(/^!/, '').trim().replace(/\s*[·・]\s*/g, ' · '); }
  function setLS(px) { try { if ('letterSpacing' in ctx) ctx.letterSpacing = px + 'px'; } catch (e) {} }
  function fitName(s, z, maxW, min, ls) { setLS(Math.round(z * ls)); let f = z; ctx.font = font(f, KAI, 700); while (f > min && ctx.measureText(s).width > maxW) { f--; setLS(Math.round(f * ls)); ctx.font = font(f, KAI, 700); } return f; }
  function wrap(s, maxW) { const out = []; let line = ''; for (const ch of String(s)) { if (ctx.measureText(line + ch).width > maxW && line && !/[，。、；：！？）」』》%,.]/.test(ch)) { out.push(line); line = ch; } else line += ch; } if (line) out.push(line); return out; }
  // 说明：先按原字号排，超出就缩字，再不够就在标点处截短（不出框、不叠字）
  function fitDesc(s, z, maxW, lines, min) {
    s = String(s || '').replace(/\s+/g, ' ').trim(); if (!s) return { z, L: [] };
    for (let f = z; f >= min; f--) { ctx.font = font(f, SANS, 500);
      if (lines >= 2) {   // 两行时优先在逗号处断开（照预览：「剑阵护体，横扫群敌 / 对护盾类敌人有三倍破盾效果」）
        let best = null; [...s].forEach((ch, i) => { if (!/[，；。]/.test(ch) || i >= s.length - 1) return; const a = s.slice(0, i), b = s.slice(i + 1), w = Math.max(ctx.measureText(a).width, ctx.measureText(b).width);
          if (ctx.measureText(s).width > maxW && w <= maxW && (!best || w < best.w)) best = { w, L: [a, b] }; });
        if (best) return { z: f, L: best.L }; }
      const L = wrap(s, maxW); if (L.length <= lines) {
      if (L.length === 2) { const tw = ctx.measureText(s).width, L2 = wrap(s, Math.min(maxW, Math.ceil(tw / 2) + f * 1.5)); if (L2.length === 2) return { z: f, L: L2 }; }   // 两行时上下均分
      return { z: f, L }; } }
    ctx.font = font(min, SANS, 500); const L = wrap(s, maxW).slice(0, lines); let last = L[lines - 1];
    const cut = Math.max(last.lastIndexOf('，'), last.lastIndexOf('。'), last.lastIndexOf('；'));
    if (cut > last.length * .5) last = last.slice(0, cut); else { while (last.length > 1 && ctx.measureText(last + '…').width > maxW) last = last.slice(0, -1); last += '…'; }
    L[lines - 1] = last; return { z: min, L };
  }
  function text(s, x, y, f, col, align) { ctx.font = f; ctx.fillStyle = col; ctx.textAlign = align || 'center'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); }

  // ---------- 图标：游戏原有技能图标（Codex 图集，自带细金边）等比放进圆框，外面套 skill_ring ----------
  function iconKey(k) { try { if (window.UI_ICONS) { const kk = UI_ICONS.key(k); if (UI_ICONS.has(kk)) return kk; } } catch (e) {} return null; }
  function drawIcon(k, cx, cy, D) {
    ctx.save(); ctx.imageSmoothingEnabled = true; try { ctx.imageSmoothingQuality = 'high'; } catch (e) {}
    const kk = k && iconKey(k);
    if (kk) {   // 图集每格 160，画面圆约 149 → 让画面圆正好等于 D
      const cell = D * 160 / 149, r = cell * 470 / 1024;
      ctx.beginPath(); ctx.arc(cx, cy, D / 2 + .5, 0, Math.PI * 2); ctx.clip();
      UI_ICONS.draw(kk, cx, cy, r, false);
    } else if (k && window.SKILL_ICON) { try { SKILL_ICON(k, cx, cy, D / 2 - 1, { glow: false }); } catch (e) {} }
    ctx.restore();
    const rs = D * 400 / 392; ctx.drawImage(IM.ring, cx - rs / 2, cy - rs / 2, rs, rs);
  }

  // ---------- 弹窗 ----------
  let P = null;
  function draw() {
    const p = P, n = p.list.length, L = LAY[n], now = performance.now(), t = (now - p.t0) / 1000, e = 1 - Math.pow(1 - Math.min(1, t / .28), 3);
    ctx.save();
    ctx.globalAlpha = .5 * e; ctx.fillStyle = '#0b0705'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = e;   // 背景压暗（照预览）
    ctx.translate(640, 360); const z = .95 + .05 * e; ctx.scale(z, z); ctx.translate(-640, -360 + (1 - e) * 18);
    ctx.translate(OX, OY);
    ctx.drawImage(IM['base_' + n], 0, 0, 640, 680);
    ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 3; ctx.shadowOffsetY = 1;
    text(p.whoName, L.who[0], L.who[1], font(22, SANS, 500), C.who);
    p.list.forEach((s, i) => {
      const [ix, iy] = L.icons[i]; drawIcon(s.k, ix, iy, L.d);
      const nm = spaced(s.name), [nx, ny, na] = L.nameAt(i), nz = fitName(nm, L.nz, L.nw, 15, n === 1 ? .12 : 0);
      text(nm, nx, ny, font(nz, KAI, 700), C.name, na); setLS(0);
      const [dx, dy, da] = L.descAt(i), D = fitDesc(s.desc, L.dz, L.dw, L.dl, L.dz - 2);
      D.L.forEach((l, j) => text(l, dx, dy + j * (L.dlh || 0), font(D.z, SANS, 500), C.desc, da));
    });
    ctx.restore();
    const b = p.pressed ? IM.ack_down : IM.ack; ctx.drawImage(b, BTN.cx - BTN.w / 2, BTN.cy - BTN.h / 2, BTN.w, BTN.h);
    ctx.restore();
  }
  const safeDraw = () => { if (!P) return; try { draw(); } catch (e) { console.warn('WU1219', e); const r = P.res; P = null; r(true); } };
  let menuDrawn = 0;
  S.overlay.push({ draw() { if (!(S.menu && performance.now() - menuDrawn < 200)) safeDraw(); } });
  if (typeof drawMenu === 'function') drawMenu = (o => function () { const r = o.apply(this, arguments); menuDrawn = performance.now(); safeDraw(); return r; })(drawMenu);
  // 点下去先换「按下」底图停 0.14 秒再关，按下态看得见
  consumeTap = (o => function () { if (P) { const t = o(); if (t && !P.closing && performance.now() - P.t0 > 500) { const q = P; q.closing = 1; q.pressed = true; try { playSnd('ui_click'); } catch (er) {} setTimeout(() => { if (P === q) { P = null; q.res(true); } }, 140); } return null; } return o(); })(consumeTap);
  (function tick() { if (P) { P.pressed = !!input.down || !!P.closing; if (input.tapped) consumeTap(); } requestAnimationFrame(tick); })();
  const open = o => new Promise(res => { const go = () => { P = Object.assign({ t0: performance.now(), res, pressed: false }, o); };
    if (P) { const prev = P.res; P.res = v => { prev(v); setTimeout(go, 60); }; } else go(); });

  const QKEY = { 云霆: '云霆', 林雪: '林雪', 洛尘: '洛尘', 神乐: '神乐' };
  const whoOf = note => { const m = /^(云霆|林雪|神乐|洛尘)/.exec(String(note || '')); return m ? QKEY[m[1]] : '叶孤星'; };
  const keyOf = name => { try { return window.SKWIN && SKWIN.keyOf ? SKWIN.keyOf(name) : null; } catch (e) { return null; } };
  // 一次领悟多招：list = [{k,name,desc}]，超过 4 招按 4 招一页
  async function learnMany(list, whoName) {
    list = (list || []).filter(s => s && s.name); if (!list.length) return true;
    if (!(await waitReady())) return false;
    try { playSnd('sfx_sword_ring'); } catch (e) {} S.flash = .4; S.flashColor = '#cfe6ff';
    for (let i = 0; i < list.length; i += 4) await open({ list: list.slice(i, i + 4).map(s => ({ k: s.k || keyOf(s.name), name: s.name, desc: s.desc || '' })), whoName: whoName || '叶孤星' });
    return true;
  }

  // 单招领悟（剧情面板、技能栏参悟等都走 SKWIN.learn）——包在最外层；底板没下完就照旧走 F875
  if (window.SKWIN) { const L0 = SKWIN.learn;
    SKWIN.learn = function (o = {}) { const self = this, a = arguments; if (!ready()) return L0.apply(self, a);
      return learnMany([{ k: o.k, name: o.name, desc: o.desc }], whoOf(o.note)).then(ok => ok ? true : L0.apply(self, a)); }; }
  // 升级后领悟剑诀（learnQ）：一次领悟几招就一张窗里排几招
  if (typeof showLearns === 'function') showLearns = (orig => async function () {
    const h = S.hero; if (!h || !h.learnQ || !h.learnQ.length || !(await waitReady())) return orig.apply(this, arguments);
    const list = []; while (h.learnQ.length) { const k = h.learnQ.shift(), s = SKILL_DB[k]; if (s) list.push({ k, name: s.name, desc: s.desc }); }
    await learnMany(list, '叶孤星');
  })(showLearns);

  window.WU1219 = {
    learnMany, open: () => !!P, ready,
    test: async (n = 1) => { const all = [['pojun', '破军剑意·天璇', '剑阵护体，横扫群敌，对护盾类敌人有三倍破盾效果'], ['tanlang', '贪狼剑意·追魂', '剑意爆发，贯穿单体'], ['xingluo', '破军剑阵·星罗', '星罗剑雨，多段群攻'], ['jueying', '贪狼剑意·绝影', '跨越境界，重创单体']];
      return learnMany(all.slice(0, n).map(([k, name, desc]) => ({ k, name, desc })), '叶孤星'); },
  };
})();
