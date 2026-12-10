// ================= R669 · 五、六层首领说话时的表情立绘：负城庙祝（Codex R648 03_对话立绘 四相）/ 殷无赦（Codex R639 返修2 07_剧情立绘 五张）（只进测试版）=================
// 图在 r669/p_*.webp（512×768，和林雪 / 云霆 / r653 那一套同尺寸）：
//   负城庙祝：mz_lengmo 冷漠 / mz_nu 怒 / mz_bei 悲 / mz_fushang 负伤（化成负城山神后也用这一套，同一个人）
//   殷无赦：yws_lengmo 冷漠 / yws_qingmie 轻蔑笑 / yws_nu 怒 / yws_fushang 负伤 / yws_shou 狂暴兽首（P3 九首冥蛇、P4 九首冥龙时说话用）
// 两处说话都管：
//   1) 对话框 say('殷无赦' / '负城庙祝', …)：对话框第一次画出来时按台词挑表情，换掉 dialog.p（r653 给殷无赦补的默认立绘就不用了）；
//   2) 首领战里的喊话字幕（r657 的 R657.SUB，r666 的机制台词也写进它）：字幕亮着时，在左下角滑出对应表情的立绘，跟字幕一起淡入淡出。
// 表情按台词挑（下面 RULES 从上往下，先中先用，都不中用冷漠）；殷无赦在 P3 / P4 兽形时一律用兽首。
// 不改 r651 / r654 / r657 / r666 的代码，只在外面包 drawDialog / drawBattle。测试面板可关。
(function () {
  if (window.R669 || typeof drawDialog !== 'function') return;
  const V = '?v=1';
  let on = true; try { on = localStorage.getItem('r669_off') !== '1'; } catch (e) {}
  const WHO = { '负城庙祝': 'mz', '负城山神': 'mz', '庙祝': 'mz', '殷无赦': 'yws', '幽冥帝君': 'yws', '幽冥帝君 · 殷无赦': 'yws' };
  const RULES = {
    mz: [
      ['fushang', /背不动|撑不住|咳|血/],
      ['bei', /放下|都回来吧|送你们走|香火不能断|压在我背上|万家烟火|千灯引路|终于/],
      ['nu', /[！!]|起|封城|翻身|压下来|叩/],
    ],
    yws: [
      ['fushang', /伤朕|剑意……不错|散了吧|原来站着的人|剑……散了|解了|锁不住|落不下来|挡住了|烧住了|长不回来|竟/],
      ['nu', /放肆|玺裂了|好大的胆子|谁准|也配|三次|一怒|拿命|不应|斩[。！]|跪者|趴下|还给你们|不散|谁的剑最准|该退下|无一人可站|退下|叩首|跪[。！]|万魂归朝|冢|^去。|烧。|都是朕的/],
      ['qingmie', /算你|识得朕意|斩得完么|比你们的命多|急什么|看见了么|一层皮|别挣了|倒要看看|敢么|缚得住朕么|可答得上来|平身|第一个站着|伤不得|一笔勾销|不必留|不必再讲规矩|穿腻了|这才是朕|互相扶|护着谁|同袍之义|朕收下了|快满了|朕换个法子|再跪一次|记下了/],
    ],
  };
  const DEF = { mz: 'lengmo', yws: 'lengmo' };
  const ALL = ['mz_lengmo', 'mz_nu', 'mz_bei', 'mz_fushang', 'yws_lengmo', 'yws_qingmie', 'yws_nu', 'yws_fushang', 'yws_shou'];
  const IMK = k => 'r669_p_' + k, REQ = {};
  function load(k) { if (REQ[k]) return REQ[k]; const im = new Image(); REQ[k] = im; im.decoding = 'async'; im.onload = () => { try { IMG[IMK(k)] = im; } catch (e) {} }; im.src = 'r669/p_' + k + '.webp' + V; return im; }
  const ok = k => { const im = load(k); return im.complete && im.naturalWidth ? im : null; };
  setTimeout(() => ALL.forEach((k, i) => setTimeout(() => load(k), 150 * i)), 5000);
  const base = w => { const s = String(w || '').trim(); if (WHO[s]) return WHO[s]; const b = s.split('·').pop().trim(); return WHO[b] || (/殷无赦/.test(s) ? 'yws' : /庙祝|山神/.test(s) ? 'mz' : null); };
  // 殷无赦当前形态（0 起：P1 托玺、P2 御剑、P3 九首冥蛇、P4 九首冥龙、P5 帝君真身）
  function ywsForm() { try { const b = typeof battle !== 'undefined' && battle; if (!b || !b.enemies || !window.R651) return -1;
      const u = b.enemies.find(e => e && e.side === 'enemy' && (e._yws || (e._mkP && /^yinwushe_f/.test(e._mkP[0] || '')))); return u ? R651.st(u).form : -1; } catch (e) { return -1; } }
  function pick(who, text) { const c = base(who); if (!c) return null; const t = String(text || '').replace(/（[^）]*）/g, '');
    if (c === 'yws') { const f = ywsForm(); if (f === 2 || f === 3) return 'yws_shou'; }
    for (const [emo, re] of RULES[c]) if (re.test(t)) return c + '_' + emo;
    return c + '_' + DEF[c]; }
  const LOG = [];
  const log = (where, who, text, k) => { LOG.push([where, who, String(text || '').slice(0, 16), k]); if (LOG.length > 60) LOG.shift(); };
  // ---------- 1) 对话框 ----------
  const seen = new WeakSet();
  drawDialog = (o => function () {
    try { const d = typeof dialog !== 'undefined' && dialog;
      if (d && on && !seen.has(d) && d.who && base(d.who)) { const k = pick(d.who, d.text);
        if (k) { if (ok(k)) { seen.add(d); d._r669 = { from: d.p, to: IMK(k) }; d.p = IMK(k); log('dlg', d.who, d.text, k); } else if (!d.p) { /* 图还没读好：下一帧再看 */ } } } } catch (e) {}
    return o.apply(this, arguments); })(drawDialog);
  // ---------- 2) 首领战喊话字幕 ----------
  const CUR = { key: null, t0: 0, text: '' };
  if (typeof drawBattle === 'function') drawBattle = (o => function () { const r = o.apply(this, arguments);
    try { if (!on) return r; const U = window.R657 && R657.SUB; if (!U || !U.text) return r;
      const n = performance.now() / 1000, el = n - U.t0; if (el < 0 || el >= U.dur) return r;
      if (typeof dialog !== 'undefined' && dialog) return r;
      if (CUR.text !== U.text || CUR.t0 !== U.t0) { CUR.text = U.text; CUR.t0 = U.t0; CUR.key = pick(U.who, U.text); if (CUR.key) log('sub', U.who, U.text, CUR.key); }
      if (!CUR.key) return r; const im = ok(CUR.key); if (!im) return r;
      const a = Math.max(0, Math.min(1, el * 4, (U.dur - el) * 3)), slide = 1 - Math.pow(1 - Math.min(1, el * 4), 3);
      const ph = Math.round(H * .56), pw = ph * im.width / im.height, x = -pw * .35 * (1 - slide) + 6, y = H - ph - 4;
      ctx.save(); ctx.globalAlpha = a;
      const g = ctx.createLinearGradient(0, 0, pw * 1.1, 0); g.addColorStop(0, 'rgba(10,4,18,.55)'); g.addColorStop(1, 'rgba(10,4,18,0)');
      ctx.fillStyle = g; ctx.fillRect(0, y + ph * .25, pw * 1.1, ph * .75);
      ctx.drawImage(im, x, y, pw, ph); ctx.restore();
    } catch (e) {}
    return r; })(drawBattle);
  window.R669 = { pick, LOG, load, get on() { return on; }, set(v) { on = !!v; try { localStorage.setItem('r669_off', on ? '0' : '1'); } catch (e) {} } };
  // 测试面板
  try { const add = () => { const p = document.getElementById('dbgPanel'); if (!p || p.querySelector('[data-r669]')) return;
      const h = document.createElement('h4'); h.textContent = '12-10 · 五六层首领说话立绘（R669：负城庙祝四相 / 殷无赦五相）'; h.setAttribute('data-r669', '1');
      const row = document.createElement('div'); row.className = 'row'; const b = document.createElement('button');
      const lab = () => { b.textContent = on ? '首领说话立绘：开（点一下关）' : '首领说话立绘：关（点一下开）'; }; lab();
      b.onclick = () => { R669.set(!on); lab(); }; row.appendChild(b); p.appendChild(h); p.appendChild(row); };
    if (document.getElementById('dbgPanel')) add(); else { const mo = new MutationObserver(() => { if (document.getElementById('dbgPanel')) { add(); mo.disconnect(); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}
})();
