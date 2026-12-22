// ================= R1231 · 纠错反馈（作者 12-21：边玩边记问题——一键截图、自动带位置、语音说、圈出来、一键导出发给 Claude）=================
// 纯净版、测试版都有（上架前把 index.html 里这一行 <script> 去掉）。
// 存在本机 IndexedDB（gxfb），不占存档；导出成一个 html 文件：每条 = 截图（带红圈）+ 文字 + 位置信息，末尾附机器可读的 JSON。
(() => {
  if (window.R1231FB) return;
  const DB = 'gxfb', ST = 'items';
  const db = () => new Promise((ok, no) => { const r = indexedDB.open(DB, 1); r.onupgradeneeded = () => r.result.createObjectStore(ST, { keyPath: 'id' }); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const tx = async (mode, fn) => { const d = await db(); return new Promise((ok, no) => { const t = d.transaction(ST, mode), s = t.objectStore(ST); const r = fn(s); t.oncomplete = () => ok(r && r.result); t.onerror = () => no(t.error); }); };
  const all = async () => { const d = await db(); return new Promise(ok => { const r = d.transaction(ST).objectStore(ST).getAll(); r.onsuccess = () => ok((r.result || []).sort((a, b) => a.id - b.id)); r.onerror = () => ok([]); }); };
  const put = it => tx('readwrite', s => s.put(it));
  const del = id => tx('readwrite', s => s.delete(id));
  const clearAll = () => tx('readwrite', s => s.clear());
  const pad = n => String(n).padStart(2, '0');
  const stamp = t => { const d = new Date(t); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  // ---------- 现场信息 ----------
  function where() {
    const o = {};
    const g = f => { try { return f(); } catch (e) { return undefined; } };
    o.map = g(() => world.mapName || (world.map && world.map.name));
    o.mapTitle = g(() => (typeof TMAPS === 'object' && TMAPS[o.map] && (TMAPS[o.map].title || TMAPS[o.map].name)) || (world.map && world.map.title));
    o.pos = g(() => world.player ? [Math.round(world.player.x), Math.round(world.player.y)] : null);
    o.quest = g(() => S.quest);
    o.lv = g(() => S.hero.lv); o.realm = g(() => S.hero.realm);
    o.party = g(() => (S.party || []).slice());
    o.battle = g(() => (typeof battle !== 'undefined' && battle) ? { title: battle.title, enemies: (battle.enemies || []).map(e => e.name + (e.alive === false ? '(倒)' : '') + ' ' + Math.round(e.hp) + '/' + e.maxhp), round: battle.round } : null);
    o.dialog = g(() => (typeof dialog !== 'undefined' && dialog) ? (dialog.who || '') + '：' + String(dialog.text || '').slice(0, 60) : null);
    o.flags = g(() => { const f = S.flags || {}, k = {}; for (const n of ['ch1', 'ch2', 'ch3', 'ch4', 'ch4s', 'ch5', 'ly', 'fz', 'ch8', 'r779_end']) if (f[n] != null) k[n] = f[n]; return k; });
    o.ver = g(() => (window.GuxingApp && GuxingApp.version && GuxingApp.version()) || '');
    o.kind = window.GX_RELEASE ? '纯净版' : '测试版';
    o.screen = innerWidth + 'x' + innerHeight;
    return o;
  }
  function snap() {
    try {
      const c = (typeof cv !== 'undefined' && cv instanceof HTMLCanvasElement) ? cv : [...document.querySelectorAll('canvas')].filter(c => !pan.contains(c)).sort((a, b) => b.width * b.height - a.width * a.height)[0];
      const w = 1280, h = Math.round(1280 * c.height / c.width), o = document.createElement('canvas'); o.width = w; o.height = h;
      o.getContext('2d').drawImage(c, 0, 0, w, h); return o;
    } catch (e) { const o = document.createElement('canvas'); o.width = 1280; o.height = 720; return o; }
  }

  // ---------- 界面 ----------
  const css = `
  #fbBtn{position:fixed;right:8px;top:46%;z-index:10000;padding:7px 10px;border-radius:14px;border:1px solid #c9a35a;background:rgba(30,20,10,.72);color:#f5e6c4;font:600 13px sans-serif;opacity:.72;writing-mode:vertical-rl;letter-spacing:2px}
  #fbBtn b{display:inline-block;min-width:16px;margin-top:4px;border-radius:8px;background:#b8432f;color:#fff;font-size:11px;writing-mode:horizontal-tb;text-align:center}
  #fbPan{position:fixed;inset:0;z-index:10001;background:rgba(12,8,4,.94);color:#f5e6c4;font:15px sans-serif;display:flex;flex-direction:column}
  #fbPan[hidden]{display:none}
  #fbPan .bar{display:flex;gap:8px;align-items:center;padding:8px 10px;border-bottom:1px solid #5a4220}
  #fbPan .bar .t{flex:1;font-weight:700;color:#ffd98a}
  #fbPan button{padding:7px 12px;border-radius:8px;border:1px solid #7a5a2a;background:#3a2812;color:#f5e6c4;font:600 14px sans-serif}
  #fbPan button.hi{background:#8a5a14;border-color:#ffd98a}
  #fbPan button.red{background:#5a1e14;border-color:#b8432f}
  #fbPan .body{flex:1;display:flex;gap:10px;padding:10px;min-height:0}
  #fbPan .shot{flex:0 0 62%;min-width:0;display:flex;flex-direction:column;gap:6px}
  #fbPan .shot canvas{position:static!important;inset:auto!important;transform:none!important;display:block!important;width:100%!important;height:auto!important;max-height:calc(100vh - 130px);object-fit:contain;border:1px solid #5a4220;touch-action:none;background:#000}
  #fbPan .side{flex:1 1 0;display:flex;flex-direction:column;gap:8px;min-width:0}
  #fbPan textarea{flex:1;min-height:90px;resize:none;border-radius:8px;border:1px solid #7a5a2a;background:#1d140a;color:#f5e6c4;font:16px sans-serif;padding:8px}
  #fbPan .ctx{font-size:12px;color:#b9a27a;line-height:1.5;max-height:30vh;overflow:auto}
  #fbPan .list{flex:1;overflow:auto;padding:10px;display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px}
  #fbPan .card{border:1px solid #5a4220;border-radius:8px;padding:6px;background:#1d140a;display:flex;flex-direction:column;gap:4px}
  #fbPan .card img{width:100%;border-radius:4px}
  #fbPan .card .n{color:#ffd98a;font-weight:700}
  #fbPan .card .x{font-size:12px;color:#b9a27a}
  #fbPan .card .row{display:flex;gap:6px}
  #fbPan .tip{font-size:12px;color:#b9a27a}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const btn = document.createElement('button'); btn.id = 'fbBtn'; btn.innerHTML = '反馈<b id="fbN" hidden></b>';
  const pan = document.createElement('div'); pan.id = 'fbPan'; pan.hidden = true;
  const mount = () => document.body.append(btn, pan);
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  for (const el of [btn, pan]) for (const ev of ['pointerdown', 'pointerup', 'pointermove', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'touchmove', 'click', 'keydown', 'keyup', 'wheel']) el.addEventListener(ev, e => e.stopPropagation());
  const count = async () => { try { const n = (await all()).length, b = document.getElementById('fbN'); if (b) { b.hidden = !n; b.textContent = n; } } catch (e) {} };
  setTimeout(count, 1500);
  let wasLocked = null;
  const pauseGame = on => { try { if (on) { wasLocked = world.locked; world.locked = true; } else if (wasLocked !== null) { world.locked = wasLocked; wasLocked = null; } } catch (e) {} };

  // 画圈：截图底图 + 红色笔迹（存两份：原图、带圈图）
  let cur = null;   // 正在编辑的一条 { id, t, base(canvas), strokes:[[x,y]...], text, ctx }
  function drawShot(cv) {
    const g = cv.getContext('2d'); g.drawImage(cur.base, 0, 0);
    g.lineCap = g.lineJoin = 'round'; g.strokeStyle = '#ff3b2f'; g.lineWidth = 7; g.shadowColor = 'rgba(0,0,0,.6)'; g.shadowBlur = 4;
    for (const s of cur.strokes) { if (s.length < 2) continue; g.beginPath(); g.moveTo(s[0][0], s[0][1]); for (const p of s) g.lineTo(p[0], p[1]); g.stroke(); }
    g.shadowBlur = 0;
  }
  function ctxText(c) {
    const a = [];
    if (c.mapTitle || c.map) a.push('地图：' + (c.mapTitle ? c.mapTitle + '（' + c.map + '）' : c.map) + (c.pos ? ' 坐标 ' + c.pos.join(',') : ''));
    if (c.battle) a.push('战斗：' + (c.battle.title || '') + ' 第' + (c.battle.round || '?') + '回合 · ' + c.battle.enemies.join('、'));
    if (c.dialog) a.push('对话：' + c.dialog);
    if (c.quest) a.push('任务：' + c.quest);
    a.push('等级 ' + (c.lv ?? '?') + (c.realm ? ' · ' + c.realm : '') + (c.party && c.party.length ? ' · 队伍 ' + c.party.join('、') : ''));
    if (c.flags && Object.keys(c.flags).length) a.push('进度：' + Object.entries(c.flags).map(([k, v]) => k + '=' + v).join(' '));
    a.push(c.kind + (c.ver ? ' · ' + c.ver : '') + ' · ' + c.screen);
    return a;
  }
  function editView() {
    pan.innerHTML = `<div class="bar"><span class="t">记一条问题</span><button data-a="list">问题清单</button><button data-a="cancel">取消</button><button class="hi" data-a="save">保存</button></div>
      <div class="body"><div class="shot"><canvas width="${cur.base.width}" height="${cur.base.height}"></canvas>
      <div class="row" style="display:flex;gap:8px;align-items:center"><button data-a="undo">撤销一笔</button><button data-a="wipe">清掉笔迹</button><span class="tip">在截图上用手指圈出有问题的地方</span></div></div>
      <div class="side"><textarea placeholder="说说哪里有问题。点输入法上的麦克风就能语音输入，说完可以再改。"></textarea>
      <div class="ctx">${ctxText(cur.ctx).map(esc).join('<br>')}</div></div></div>`;
    const cv = pan.querySelector('canvas'), ta = pan.querySelector('textarea'); ta.value = cur.text || '';
    drawShot(cv);
    let drawing = null;
    const pt = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * cv.width / r.width, (e.clientY - r.top) * cv.height / r.height]; };
    cv.addEventListener('pointerdown', e => { e.preventDefault(); cv.setPointerCapture(e.pointerId); drawing = [pt(e)]; cur.strokes.push(drawing); });
    cv.addEventListener('pointermove', e => { if (!drawing) return; drawing.push(pt(e)); drawShot(cv); });
    const end = () => { drawing = null; };
    cv.addEventListener('pointerup', end); cv.addEventListener('pointercancel', end);
    pan.onclick = async e => {
      const a = e.target.closest('[data-a]')?.dataset.a; if (!a) return;
      cur.text = ta.value;
      if (a === 'undo') { cur.strokes.pop(); drawShot(cv); }
      else if (a === 'wipe') { cur.strokes = []; drawShot(cv); }
      else if (a === 'cancel') { cur = null; close(); }
      else if (a === 'list') { listView(); }
      else if (a === 'save') {
        if (!cur.text.trim() && !cur.strokes.length) { ta.placeholder = '写一句或圈一下再保存。'; ta.focus(); return; }
        const marked = document.createElement('canvas'); marked.width = cur.base.width; marked.height = cur.base.height; drawShot(marked);
        await put({ id: cur.id, t: cur.t, text: cur.text.trim(), ctx: cur.ctx, img: marked.toDataURL('image/jpeg', .8), raw: cur.raw || cur.base.toDataURL('image/jpeg', .8), strokes: cur.strokes });
        cur = null; await count(); toastHere('已记下'); close();
      }
    };
    setTimeout(() => { try { ta.focus(); } catch (e) {} }, 200);
  }
  async function listView() {
    const items = await all();
    pan.innerHTML = `<div class="bar"><span class="t">问题清单 · ${items.length} 条</span><button data-a="back">回游戏</button><button class="red" data-a="clear">全部清空</button><button class="hi" data-a="export">导出发给 Claude</button></div>
      <div class="list">${items.length ? items.map((it, i) => `<div class="card"><span class="n">${i + 1}. ${esc(stamp(it.t))}</span><img src="${it.img}"><div>${esc(it.text) || '<i>（没写字）</i>'}</div><div class="x">${ctxText(it.ctx).slice(0, 2).map(esc).join('<br>')}</div>
        <div class="row"><button data-a="edit" data-id="${it.id}">修改</button><button class="red" data-a="del" data-id="${it.id}">删除</button></div></div>`).join('') : '<div class="tip">还没有记问题。玩的时候点右边的「反馈」。</div>'}</div>`;
    pan.onclick = async e => {
      const el = e.target.closest('[data-a]'); if (!el) return; const a = el.dataset.a, id = +el.dataset.id;
      if (a === 'back') close();
      else if (a === 'del') { if (confirmHere(el, '再点一次删除')) { await del(id); await count(); listView(); } }
      else if (a === 'clear') { if (confirmHere(el, '再点一次：全部清空（先导出！）')) { await clearAll(); await count(); listView(); } }
      else if (a === 'export') { el.textContent = '正在打包…'; await exportAll(items); el.textContent = '导出发给 Claude'; }
      else if (a === 'edit') { const it = items.find(x => x.id === id); if (!it) return; const im = new Image(); im.onload = () => { const b = document.createElement('canvas'); b.width = im.width; b.height = im.height; b.getContext('2d').drawImage(im, 0, 0); cur = { id: it.id, t: it.t, base: b, raw: it.raw, strokes: it.strokes || [], text: it.text, ctx: it.ctx }; editView(); }; im.src = it.raw || it.img; }
    };
  }
  function confirmHere(el, txt) { if (el.dataset.armed) return true; el.dataset.armed = 1; const o = el.textContent; el.textContent = txt; setTimeout(() => { delete el.dataset.armed; el.textContent = o; }, 2500); return false; }
  function toastHere(s) { try { if (typeof toast === 'function') toast(s, 1400); } catch (e) {} }
  function open() {
    if (!pan.hidden) return;
    const base = snap();
    cur = { id: Date.now(), t: Date.now(), base, strokes: [], text: '', ctx: where() };
    pauseGame(true); pan.hidden = false; editView();
  }
  function close() { pan.hidden = true; pan.innerHTML = ''; pauseGame(false); }
  btn.addEventListener('click', () => open());

  // ---------- 导出 ----------
  async function exportAll(items) {
    if (!items.length) { toastHere('还没有问题可以导出'); return; }
    const t = new Date(), name = '孤星问道反馈_' + t.getFullYear() + pad(t.getMonth() + 1) + pad(t.getDate()) + '_' + pad(t.getHours()) + pad(t.getMinutes()) + '.html';
    const rows = items.map((it, i) => `<section><h2>${i + 1}. ${esc(stamp(it.t))}</h2><img src="${it.img}"><p class="txt">${esc(it.text) || '（没写字）'}</p><p class="ctx">${ctxText(it.ctx).map(esc).join('<br>')}</p></section>`).join('\n');
    const data = items.map((it, i) => ({ n: i + 1, t: stamp(it.t), text: it.text, ctx: it.ctx }));
    const html = `<!DOCTYPE html><html lang="zh"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(name)}</title>
<style>body{font:16px sans-serif;background:#f6f1e7;color:#222;max-width:960px;margin:auto;padding:12px}section{background:#fff;border-radius:8px;padding:10px;margin:12px 0;box-shadow:0 1px 3px #0002}img{width:100%;border-radius:4px}.txt{font-size:17px;white-space:pre-wrap}.ctx{font-size:13px;color:#666}</style></head>
<body><h1>孤星问道 · 试玩问题反馈（${items.length} 条）</h1>${rows}
<script type="application/json" id="gxfb-data">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>
<script type="application/json" id="gxfb-hgt">${JSON.stringify(window.HGT_EXPORT ? HGT_EXPORT() : null).replace(/</g, '\\u003c')}</script></body></html>`;   // 12-23：人物身高自检记录（r1219height）跟着反馈一起导出
    try {
      if (window.GuxingApp && GuxingApp.saveShare) {   // 安卓 App：存到「下载」并弹出分享
        const b64 = btoa(unescape(encodeURIComponent(html)));
        const r = GuxingApp.saveShare(name, b64); toastHere(r ? '已存到：' + r : '已导出'); return;
      }
      const file = new File([html], name, { type: 'text/html' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { await navigator.share({ files: [file], title: name }); return; }
      const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; document.body.appendChild(a); a.click(); setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 4000);
      toastHere('已下载：' + name);
    } catch (e) { toastHere('导出失败：' + (e && e.message || e)); }
  }
  window.R1231FB = { open, list: () => { pauseGame(true); pan.hidden = false; listView(); }, all, exportAll };
})();
