// ================= R1228 · 队友入队弹窗（作者 12-17 定的「玉环头像」版，一直没接进来）=================
// 作者 12-17：入队要像网游的通告——「某某加入队伍」+ 他会的招式；头像在上、招式单在下，一次露三条、往下拖看全部，不要省略号，不要诗句台词；
//   框要深色。这里用现成的手绘件：R882 乌木切图（传功堂那套）+ R193J 手绘圆框 + 立绘头像，不用代码画框。
//   专属头像框五枚是 Codex R1045（星斗 / 雷 / 雪 / 日月 / 音律）。素材没到齐就退回原来的提示框。网址加 ?join0 关掉。
(() => {
  'use strict';
  if (/[?&]join0\b/.test(location.search) || typeof showPanel !== 'function' || !window.SKT) return;
  const KEY = { 云霆: 'yunting', 林雪: 'linxue', 神乐: 'shenle', 洛尘: 'luochen' };
  const SECT = { yunting: '天剑宗', linxue: '天剑宗', shenle: '天音宗 · 圣女', luochen: '' };
  const IDS = { yunting: ['dianxing', 'qunxing', 'shaxing', 'qianggong', 'jifeng', 'boming', 'fengmai', 'yunlei', 'ult'],
    linxue: ['dianxing', 'qunxing', 'shaxing', 'shuangjia', 'bingxin', 'bingdun', 'bingfeng', 'ult'],
    shenle: ['qingxin', 'qxq', 'yinzhang', 'shenfa', 'jiuyinhe', 'ult'], luochen: ['guangming', 'heian', 'riyue', 'xuemai', 'ult'] };
  const GF = () => window.R1219CG && R1219CG.gfx;
  const RING = {}; for (const k of Object.values(KEY)) { const im = RING[k] = new Image(); im.decoding = 'async'; im.src = 'r1228fb/ring_' + k + '.webp?v=1'; }   // Codex R1045：每人一枚专属头像框，512×512，中间圆洞直径 300
  const P = { x: 390, y: 28, w: 500, h: 664 }, LIST = { x: P.x + 26, y: 322, w: P.w - 52, h: 270 }, RH = 90, OK = { x: 640 - 104, y: 612, w: 208, h: 52 };
  const U = { open: false, k: '', rows: [], sub: '', sc: 0, t0: 0, drag: null, done: null, down: 0 };
  const inR = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  const book = k => { try { return R818.book.portraits[k]; } catch (e) { return null; } };
  const ready = k => { const g = GF(), b = book(k), im = b && b[b.length - 1]; return !!(g && RING[k] && RING[k].naturalWidth && im && im.complete && im.naturalWidth && g.ready()); };
  const kind = (id, n, I) => id === 'ult' ? '必杀' : ['yunlei', 'bingfeng', 'shenfa', 'jiuyinhe'].includes(id) ? '秘传' : ['qianggong', 'jifeng', 'boming', 'fengmai', 'shuangjia', 'bingxin', 'bingdun', 'yinzhang'].includes(id) ? '辅助' : '仙术';
  function rowsOf(k) { const out = [];
    for (const id of IDS[k] || []) { let n = null, I = null; try { n = SKT.nodeOf(k, id); I = n && SKT.info(k, n); } catch (e) {} if (!n || !I || !I.learned) continue;
      let d = ''; try { d = String((SKT.tiersOf(id, k) || [])[0] || ''); } catch (e) {} if (!d || id === 'ult') d = String(I.desc || n.desc || '');
      out.push({ id, n, name: I.name || n.short, cost: String(I.cost == null ? '' : I.cost), kind: kind(id), desc: d.replace(/^第.重[：:]/, '') }); }
    return out; }
  const maxS = () => Math.max(0, U.rows.length * RH - LIST.h);
  function draw() {
    if (!U.open) return; const g = GF(); if (!g) return; const k = U.k, a = Math.min(1, (performance.now() - U.t0) / 220), C = '#fff0d4', soft = '#dec5a2', gold = '#ffdb96';
    ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = 'rgba(6,3,1,.6)'; ctx.fillRect(0, 0, W, H);
    g.draw('frame', P.x, P.y, P.w, P.h);
    // 头像：立绘头像 + 手绘圆框
    const b = book(k), im = b[b.length - 1], u = im.width * b[3], cx = 640, cy = 122, R = 56;
    ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.clip(); ctx.drawImage(im, im.width * b[1] - u / 2, im.height * b[2] - u / 2, u, u, cx - R, cy - R, R * 2, R * 2); ctx.restore();
    { const D = R * 2 * 512 / 300 * .985; ctx.drawImage(RING[k], cx - D / 2, cy - D / 2, D, D); }
    g.text(U.name + '　加入队伍', cx, 226, 34, gold, { al: 'center', brush: true, w: '400' });
    g.text(U.sub, cx, 262, 18, soft, { al: 'center', max: P.w - 80 });
    g.text('会的招式 · ' + U.rows.length, LIST.x + 4, 300, 17, soft); if (maxS() > 0) g.text(U.sc < maxS() - 4 ? '往下拖，还有' : '到底了', LIST.x + LIST.w - 4, 300, 15, '#9a8a72', { al: 'right' });
    ctx.save(); ctx.beginPath(); ctx.rect(LIST.x, LIST.y, LIST.w, LIST.h); ctx.clip();
    U.rows.forEach((r, i) => { const y = LIST.y + i * RH - U.sc; if (y > LIST.y + LIST.h || y + RH < LIST.y) return;
      g.draw('row', LIST.x, y + 3, LIST.w - 8, RH - 8);
      const ic = (r.n && r.n.icon) || r.id; try { if (window.UI_ICONS && UI_ICONS.has(UI_ICONS.key ? UI_ICONS.key(ic) : ic)) UI_ICONS.draw(UI_ICONS.key ? UI_ICONS.key(ic) : ic, LIST.x + 48, y + RH / 2, 28, false); else if (window.SKILL_ICON) SKILL_ICON(ic, LIST.x + 48, y + RH / 2, 28, {}); } catch (e) {}
      g.text(r.name, LIST.x + 92, y + 30, 22, C, { max: 220 }); g.text(r.kind, LIST.x + LIST.w - 26, y + 30, 15, r.kind === '必杀' ? '#ffb27a' : r.kind === '秘传' ? '#d2b2ff' : r.kind === '辅助' ? '#9ae3bb' : gold, { al: 'right' });
      g.text(r.desc, LIST.x + 92, y + 60, 15, soft, { max: LIST.w - 122 }); });
    ctx.restore();
    if (maxS() > 0) { const hh = Math.max(44, LIST.h * LIST.h / (U.rows.length * RH)), yy = LIST.y + (LIST.h - hh) * (U.sc / maxS()); ctx.fillStyle = 'rgba(222,197,162,.45)'; ctx.fillRect(LIST.x + LIST.w - 4, yy, 4, hh); }
    g.draw(performance.now() < U.down ? 'btnGoDown' : 'btnGo', OK.x, OK.y, OK.w, OK.h); g.text('确　定', cx, OK.y + 27, 22, '#2c1907', { al: 'center', flat: true });
    ctx.restore();
  }
  const layer = { draw() { try { draw(); } catch (e) { console.warn('R1228 join', e); } } };
  function close() { if (!U.open) return; U.open = false; try { S.hud = U.hud0; world.locked = U.lock0; } catch (e) {} const i = S.overlay.indexOf(layer); if (i >= 0) S.overlay.splice(i, 1); try { input.tapped = null; } catch (e) {} try { playSnd('ui_confirm'); } catch (e) {} const f = U.done; U.done = null; if (f) f(); }
  async function open(k, sub) {
    const n = Object.keys(KEY).find(x => KEY[x] === k); if (!n || U.open) return false;
    try { if (window.R1219CG) for (const a in R1219CG.ART) R1219CG.gfx.draw(a, -9000, -9000, 40, 40); } catch (e) {}   // 催一下图
    for (let i = 0; i < 40 && !ready(k); i++) await sleep(100);
    if (!ready(k)) return false; const rows = rowsOf(k); if (!rows.length) return false;
    let mi = {}; try { mi = memberInfo(k); } catch (e) {}
    Object.assign(U, { open: true, k, name: n, rows, sc: 0, t0: performance.now(), drag: null, sub: [SECT[k], mi.realm || ''].filter(Boolean).join(' · ') });
    try { input.tapped = null; U.hud0 = S.hud; U.lock0 = world.locked; S.hud = false; world.locked = true; } catch (e) {} S.overlay.push(layer);   // 弹窗开着时收起任务栏那些，不然会压在弹窗上
    return new Promise(r => { U.done = () => r(true); });
  }
  const at = e => { try { return toLogical(e); } catch (er) { return null; } };
  cv.addEventListener('pointerdown', e => { if (!U.open) return; e.stopImmediatePropagation(); e.preventDefault(); try { input.tapped = null; } catch (er) {} const p = at(e); if (!p) return; U.drag = { p, s: U.sc, ok: inR(p, OK) }; if (U.drag.ok) U.down = performance.now() + 160; }, true);
  cv.addEventListener('pointermove', e => { if (!U.open || !U.drag || U.drag.ok) return; const p = at(e); if (p) U.sc = Math.max(0, Math.min(maxS(), U.drag.s - (p.y - U.drag.p.y))); }, true);
  window.addEventListener('pointerup', e => { if (!U.open || !U.drag) return; const d = U.drag; U.drag = null; e.stopImmediatePropagation(); if (d.ok && performance.now() - U.t0 > 350) setTimeout(close, 90); }, true);
  cv.addEventListener('wheel', e => { if (!U.open) return; e.preventDefault(); e.stopImmediatePropagation(); U.sc = Math.max(0, Math.min(maxS(), U.sc + e.deltaY * .6)); }, { passive: false, capture: true });
  window.addEventListener('keydown', e => { if (U.open && (e.key === ' ' || e.key === 'Enter' || e.key === 'Escape')) { e.stopImmediatePropagation(); if (performance.now() - U.t0 > 350) close(); } }, true);
  showPanel = (o => async function (title) {
    const m = /^(云霆|林雪|神乐|洛尘) 加入队伍$/.exec(String(title || '').trim());
    if (m) { try { if (await open(KEY[m[1]])) return; } catch (e) { console.warn('R1228 join', e); } }
    return o.apply(this, arguments);
  })(showPanel);
  window.R1228JOIN = { open, close, rowsOf, get isOpen() { return U.open; } };
})();
