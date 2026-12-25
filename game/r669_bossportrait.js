// ================= R669 · 五、六层首领说话时的表情立绘：负城庙祝（Codex R648 03_对话立绘 四相）/ 殷无赦（Codex R639 返修2 07_剧情立绘 五张）（只进测试版）=================
// 图在 r669/p_*.webp（512×768，和林雪 / 云霆 / r653 那一套同尺寸）：
//   负城庙祝：mz_lengmo 冷漠 / mz_nu 怒 / mz_bei 悲 / mz_fushang 负伤（化成负城山神后也用这一套，同一个人）
//   殷无赦：yws_lengmo 冷漠 / yws_qingmie 轻蔑笑 / yws_nu 怒 / yws_fushang 负伤 / yws_shou 狂暴兽首（P3 九首冥蛇、P4 九首冥龙时说话用）
// 两处说话都管：
//   1) 对话框 say('殷无赦' / '负城庙祝', …)：对话框第一次画出来时按台词挑表情，换掉 dialog.p（r653 给殷无赦补的默认立绘就不用了）；
//   2) 首领战里的喊话字幕（r657 的 R657.SUB，r666 的机制台词也写进它）：字幕亮着时，在左下角滑出对应表情的立绘，跟字幕一起淡入淡出。
// 表情按台词挑（下面 RULES 从上往下，先中先用，都不中用冷漠）；殷无赦在 P3 / P4 兽形时一律用兽首。
// 不改 r651 / r654 / r657 / r666 的代码，只在外面包 drawDialog / drawBattle。测试面板可关。
// 12-10 R670：殷无赦换成 Codex R670 斜身四套（旧五张挪到 r669/旧_r669/ 备份），按当前形态 ywsForm() 选套：
//   0、1（P1 托玺、P2 御剑）和不在战斗里的剧情对话 → 人形 ren（lengmo / zixin / nu / fushang；R674 起轻蔑也用 zixin）
//   2（P3 九首冥蛇）→ she，3（P4 九首冥龙）→ long（weiya / nuhou / fushang：冷漠、轻蔑 → weiya，怒 → nuhou）
//   4（P5 帝君真身）→ dijun（lengmo / qingmie / nu / fushang / tuxue；R674 起轻蔑、自信 → qingmie）
//   吐血 tuxue（只帝君）：台词带「呕 / 吐血 / 噗 / 咳 / 伤朕 / 竟伤」先判；或本来要用负伤、且 P5 这一段血量已不到 25% → 吐血。
//   庙祝照旧四相（图换成 R670 斜身版，文件名不变）。
// 12-10 R674 柔和版作者意见：
//   帝君「冷怒」图看着更像轻蔑 → 复制成 dijun_qingmie，帝君的轻蔑 / 自信类台词都用它（不再借 lengmo）；
//   人形「轻蔑」图更像不以为意、很自信 → 复制成 ren_zixin；新增「自信」类 zixin（算你识得朕意 / 天理 / 不过如此 / 也配…），人形的轻蔑也先用 zixin；
//   蛇、龙两套没有这两种 → weiya。「怒」两套 Codex 在重画：先用现在的 nu 文件，新图到了直接替换 p_yws_ren_nu / p_yws_dijun_nu 即可（记得 V +1）。
//   帝君负伤 / 吐血规则不变。
// 12-11：龙形（P4 三头冥龙）喊话不再滑出立绘（作者嫌难看），只显示字幕「殷无赦：台词」；对话框 / 其他形态不变。
// 战斗字幕立绘不再盖住左下角「五行」钮（r419，圆心 (54,606) 半径 40）：立绘往右让出按钮那一列，按钮亮着时再在立绘之上补画一次按钮。
(function () {
  if (window.R669 || typeof drawDialog !== 'function') return;
  const V = '?v=7';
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
      ['nu', /放肆|玺裂了|好大的胆子|谁准|朕的玺……|三次|一怒|拿命|不应|斩[。！]|跪者|趴下|还给你们|不散|该退下|无一人可站|退下|叩首|跪[。！]|万魂归朝|冢|^去。|烧。|都是朕的|都给朕跪下/],
      // 自信 / 从容 / 不屑一顾（R674 新增，排在轻蔑前面）
      ['zixin', /算你|识得朕意|便是此间的天理|不过如此|也配|比你们的命多|一层皮|看见了么|伤不得|一笔勾销|不必留|尽归朕手|穿腻了|这才是朕|平身|玺在朕手|朕便不死|朕便不伤|流不干|没人敢不听|向来如此|一剑足矣|从不赦人|皆是朕所赐|这月便有多重|朕八百年的冥光/],
      ['qingmie', /斩得完么|急什么|别挣扎了|倒要看看|敢么|缚得住朕么|可答得上来|第一个站着|不必再讲规矩|互相扶|护着谁|同袍之义|朕收下了|快满了|朕换个法子|再跪一次|记下了|不爱听|你们打算/],
    ],
  };
  const DEF = { mz: 'lengmo', yws: 'lengmo' };
  const TUXUE = /呕|吐血|噗|咳|伤朕|竟伤/;
  // 殷无赦各套：通用表情（lengmo / zixin / qingmie / nu / fushang）→ 这一套的图
  const YSET = { ren: { lengmo: 'lengmo', zixin: 'zixin', qingmie: 'zixin', nu: 'nu', fushang: 'fushang' },
    she: { lengmo: 'weiya', zixin: 'weiya', qingmie: 'weiya', nu: 'nuhou', fushang: 'fushang' },
    long: { lengmo: 'weiya', zixin: 'weiya', qingmie: 'weiya', nu: 'nuhou', fushang: 'fushang' },
    dijun: { lengmo: 'lengmo', zixin: 'qingmie', qingmie: 'qingmie', nu: 'nu', fushang: 'fushang', tuxue: 'tuxue' } };
  const setOf = f => f === 2 ? 'she' : f === 3 ? 'long' : f === 4 ? 'dijun' : 'ren';
  const ALL = ['mz_lengmo', 'mz_nu', 'mz_bei', 'mz_fushang'];
  for (const st in YSET) for (const e of new Set(Object.values(YSET[st]))) ALL.push('yws_' + st + '_' + e);
  const IMK = k => 'r669_p_' + k, REQ = {};
  function load(k) { if (REQ[k]) return REQ[k]; const im = new Image(); REQ[k] = im; im.decoding = 'async'; im.onload = () => { try { IMG[IMK(k)] = im; } catch (e) {} }; im.src = 'r669/p_' + k + '.webp' + V; return im; }
  const ok = k => { const im = load(k); return im.complete && im.naturalWidth ? im : null; };
  setTimeout(() => ALL.forEach((k, i) => setTimeout(() => load(k), 150 * i)), 5000);
  const base = w => { const s = String(w || '').trim(); if (WHO[s]) return WHO[s]; const b = s.split('·').pop().trim(); return WHO[b] || (/殷无赦/.test(s) ? 'yws' : /庙祝|山神/.test(s) ? 'mz' : null); };
  // 殷无赦当前形态（0 起：P1 托玺、P2 御剑、P3 九首冥蛇、P4 九首冥龙、P5 帝君真身）
  function ywsUnit() { try { const b = typeof battle !== 'undefined' && battle; if (!b || !b.enemies || !window.R651) return null;
      return b.enemies.find(e => e && e.side === 'enemy' && (e._yws || (e._mkP && /^yinwushe_f/.test(e._mkP[0] || '')))) || null; } catch (e) { return null; } }
  function ywsForm() { try { const u = ywsUnit(); return u ? R651.st(u).form : -1; } catch (e) { return -1; } }
  // 当前这一形态那一段血还剩几成（r651 把总血五等分，一段一形态）
  function ywsSegLeft(f) { try { const u = ywsUnit(); if (!u || !u.maxhp) return 1; return Math.max(0, Math.min(1, (u.hp / u.maxhp) * 5 - (4 - f))); } catch (e) { return 1; } }
  function pick(who, text, form) { const c = base(who); if (!c) return null; const raw = String(text || ''), t = raw.replace(/（[^）]*）/g, '');
    let emo = DEF[c]; for (const [e, re] of RULES[c]) if (re.test(t)) { emo = e; break; }
    if (c !== 'yws') return c + '_' + emo;
    const f = typeof form === 'number' ? form : ywsForm(), st = setOf(f);   // form 只给测试脚本用
    if (st === 'dijun' && (TUXUE.test(raw) || (emo === 'fushang' && ywsSegLeft(f) < .25))) emo = 'tuxue';
    return 'yws_' + st + '_' + (YSET[st][emo] || YSET[st].lengmo); }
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
  // 保险：轮到我方、按钮该亮时，在立绘之上再补画一次「五行」钮（和 r419 同图同位置；点按仍由 r419 管）
  function reBtn() { try { const b = typeof battle !== 'undefined' && battle; if (!b || !(b.state === 'menu' || b.state === 'pick')) return; if (typeof sysPanel !== 'undefined' && sysPanel) return;
      if (!window.WXBOOK || WXBOOK.isOpen()) return; const im = WXBOOK.art('btn_wx'); if (!im) return;
      ctx.save(); ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = 10; ctx.drawImage(im, 14, 566, 80, 80); ctx.restore(); } catch (e) {} }
  if (typeof drawBattle === 'function') drawBattle = (o => function () { const r = o.apply(this, arguments);
    try { if (!on) return r; const U = window.R657 && R657.SUB; if (!U || !U.text) return r;
      const n = performance.now() / 1000, el = n - U.t0; if (el < 0 || el >= U.dur) return r;
      if (typeof dialog !== 'undefined' && dialog) return r;
      if (CUR.text !== U.text || CUR.t0 !== U.t0) { CUR.text = U.text; CUR.t0 = U.t0; CUR.key = pick(U.who, U.text); CUR.cut = null; if (CUR.key) log('sub', U.who, U.text, CUR.key); }
      if (!CUR.key) return r;
      // 12-12 主会话：殷无赦变身（r651 s.trans，含变身后台词停留那 1.3 秒）期间不出立绘——0.25 秒淡出，别挡变身画面；
      //   被变身打断的这句台词，变身完也不再滑回来（下一句新台词照常出）
      const yu = ywsUnit(), ytr = !!(yu && R651.st(yu).trans);
      if (ytr && CUR.cut == null) { CUR.cut = n; log('cut', U.text); }
      const cutA = CUR.cut == null ? 1 : ytr ? Math.max(0, 1 - (n - CUR.cut) * 4) : 0; if (cutA <= 0) return r;
      if (/^yws_long_/.test(CUR.key)) return r;   // 12-11 作者：龙形（P4 三头冥龙）说话不出立绘，只留 r657 的「殷无赦：台词」字幕（原位置）；其他阶段照旧
      const im = ok(CUR.key); if (!im) return r;
      const a = cutA * Math.max(0, Math.min(1, el * 4, (U.dur - el) * 3)), slide = 1 - Math.pow(1 - Math.min(1, el * 4), 3);
      // 让开左下角「五行」钮那一列（r419 BTN：圆心 x 54、半径 40 → 右沿 94），立绘从 x≈104 起
      // 12-11：殷无赦 P1（托玺，人站在左侧）说话时，原尺寸立绘会盖住首领下半身 → 缩到 0.42 屏高、贴最左（首领身体左沿约 x=200，立绘宽约 200，不再压到首领）；按钮亮着时 reBtn 照旧补画在上面
      // 12-12：P2（御驾亲征，人形持剑，也站在左侧）同样缩小贴最左，不压首领下半身
      const p1L = /^yws/.test(CUR.key) && yu && yu.alive && yu.x < W / 2 && ywsForm() <= 1;
      const ph = Math.round(H * (p1L ? .42 : .56)), pw = ph * im.width / im.height, L0 = p1L ? 0 : 104, x = L0 - pw * .35 * (1 - slide), y = H - ph - 4;
      ctx.save(); ctx.globalAlpha = a;
      const g = ctx.createLinearGradient(L0 - 6, 0, L0 + pw * 1.1, 0); g.addColorStop(0, 'rgba(10,4,18,.55)'); g.addColorStop(1, 'rgba(10,4,18,0)');
      ctx.fillStyle = g; ctx.fillRect(L0 - 6, y + ph * .25, pw * 1.1, ph * .75);
      ctx.beginPath(); ctx.rect(L0 - 6, 0, p1L ? pw + 6 : W, H); ctx.clip();   // 滑入时也不越过按钮那一列
      ctx.drawImage(im, x, y, pw, ph); ctx.restore();
      reBtn();
    } catch (e) {}
    return r; })(drawBattle);
  window.R669 = { pick, ywsForm, ywsSegLeft, LOG, load, get on() { return on; }, set(v) { on = !!v; try { localStorage.setItem('r669_off', on ? '0' : '1'); } catch (e) {} } };
  // 测试面板
  try { const add = () => { const p = document.getElementById('dbgPanel'); if (!p || p.querySelector('[data-r669]')) return;
      const h = document.createElement('h4'); h.textContent = '12-10 · 五六层首领说话立绘（R669/R670/R674：负城庙祝四相 / 殷无赦人形·蛇·龙·帝君四套）'; h.setAttribute('data-r669', '1');
      const row = document.createElement('div'); row.className = 'row'; const b = document.createElement('button');
      const lab = () => { b.textContent = on ? '首领说话立绘：开（点一下关）' : '首领说话立绘：关（点一下开）'; }; lab();
      b.onclick = () => { R669.set(!on); lab(); }; row.appendChild(b); p.appendChild(h); p.appendChild(row); };
    if (document.getElementById('dbgPanel')) add(); else { const mo = new MutationObserver(() => { if (document.getElementById('dbgPanel')) { add(); mo.disconnect(); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}
})();
