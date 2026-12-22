// ================= 作者 11-07：获得物品框换成 Codex 定稿「素白 A·题签下落款孤星问道」（原暖绢旧金，拆件尺寸坐标完全一致，只换图和字色）=================
// 12-20 作者定 R909b「E 乌木描金」（原版格式换色）：拆件换到 igf3/（尺寸坐标与原版完全一致），字色改成乌木底上的米金色；
//   「收下」按钮用美术成品（字已画在图上）；物品格光晕用美术的 item_glow；图标右下角加放大镜，点这一行看详情
//   （装备 → GEAR_TIP 整套属性；丹药 / 材料 / 任务物品 / 灵石 → REWTIP 物品详情）。
// 拆件（2x 透明 PNG→webp）在 igf/；框顶 / 可平铺中段 / 框底 / 奖励条 / 星芒分隔 / 按钮按 layout.json 拼，1~6 行纵向拉长，
// 图标、名称、数量、按钮字由代码画。原来的 itemGet 调用链（音效、点击关闭）不动，只换掉画面。
(function () {
  if (typeof window.itemGet !== 'function' || !S || !S.overlay) return;
  const K = ['frame_top', 'frame_body_tile', 'frame_bottom', 'reward_row', 'divider_star_cloud', 'button_normal', 'button_pressed', 'magnifier', 'item_glow'], A = {};
  let ready = 0;
  K.forEach(k => { const im = new Image(); im.onload = () => { A[k] = im; ready++; }; im.src = 'igf3/' + k + '.webp?v=1'; });

  // 记录当前弹窗（最外层包一层，原链照走）
  let MY = null;
  window.ITEMGET_ACTIVE = () => !!MY;   // 11-11：别的引导层知道「获得物品」框正开着，先别画
  window.itemGet = (o => function (items, title) {
    const p = o.apply(this, arguments), me = { items: items || [], title: title || '获得物品', t0: performance.now() }; MY = me;
    try { prep(me); const tick = () => { if (MY !== me) return; prep(me); if (performance.now() - me.t0 < 3000) setTimeout(tick, 300); }; setTimeout(tick, 0); } catch (e) {}
    Promise.resolve(p).then(() => { if (MY === me) MY = null; });
    return p;
  })(window.itemGet);

  const rawIcon = (k, x, y, s) => {
    if (k && /^item:/.test(k)) { itemIcon(k.slice(5), x, y, s * .46); return; }
    if (k && IMG[k]) { const im = IMG[k], iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, r = Math.min(s / iw, s / ih); ctx.drawImage(im, x - iw * r / 2, y - ih * r / 2, iw * r, ih * r); return; }
    ctx.save(); ctx.translate(x, y); const z = s / 68; ctx.scale(z, z);
    if (k === 'gold') { for (let i = 0; i < 3; i++) { ctx.fillStyle = ['#c9a23a', '#e8c35a', '#ffe08a'][i]; ctx.beginPath(); ctx.ellipse(-8 + i * 8, 10 - i * 9, 20, 9, 0, 0, 7); ctx.fill(); ctx.strokeStyle = '#7a5a10'; ctx.lineWidth = 2; ctx.stroke(); } }
    else { const g = ctx.createRadialGradient(-6, -6, 2, 0, 0, 22); g.addColorStop(0, '#fff'); g.addColorStop(.4, '#ff9a8a'); g.addColorStop(1, '#a8322a'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(0, 0, 20, 0, 7); ctx.fill(); }
    ctx.restore();
  };
  // 12-19 作者：「破阵灵晶为什么图标变得这么小」——拾取时传的是地图上那张物件图（四周大片透明），按整张图缩进格子，晶体只剩四分之一。
  // 现在所有物品统一：先把图标在画布角落临时画一遍（存像素→画→量→原样还回去），量出不透明内容的包围盒，
  // 再按包围盒居中、最长边铺满图标格约 80%。物件图如果本身太小（放大会糊），且名字对得上背包物品，就改用该物品的正式图标。
  const BB = {}, CELL = 164, FILL = .8;
  let NAME2ID = null;
  const nameId = n => { if (!NAME2ID) { NAME2ID = {}; try { for (const k in ITEM_DB) if (ITEM_DB[k] && ITEM_DB[k].name && !(ITEM_DB[k].name in NAME2ID)) NAME2ID[ITEM_DB[k].name] = k; } catch (e) {} }
    n = String(n || ''); return NAME2ID[n] || NAME2ID[n.replace(/（.*?）|\(.*?\)/g, '').trim()] || null; };
  const scan = (d, Z, R) => { let x0 = Z, y0 = Z, x1 = -1, y1 = -1;
    for (let y = 0; y < Z; y++) for (let x = 0, i = y * Z * 4 + 3; x < Z; x++, i += 4) if (d[i] > 100) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    return x1 >= x0 && y1 >= y0 ? { cx: ((x0 + x1 + 1) / 2 - R) / R, cy: ((y0 + y1 + 1) / 2 - R) / R, m: Math.max(x1 - x0 + 1, y1 - y0 + 1) / R } : null; };
  let OFF = null;
  function measure(k) {
    const R = 200, Z = 2 * R;
    try {
      // 普通图片（地图物件图等）：在离屏小画布上量，不碰主画布
      if (k && !/^item:/.test(k) && IMG[k]) {
        const im = IMG[k], iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height; if (!iw || !ih) return null;
        if (!OFF) { OFF = document.createElement('canvas'); OFF.width = OFF.height = Z; }
        const g = OFF.getContext('2d', { willReadFrequently: true }), r = Math.min(R / iw, R / ih);
        g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, Z, Z); g.drawImage(im, R - iw * r / 2, R - ih * r / 2, iw * r, ih * r);
        return scan(g.getImageData(0, 0, Z, Z).data, Z, R);
      }
    } catch (e) { return null; }
    // item: 图标由一长串 itemIcon 包装画在主画布上：在主画布左上角临时画一遍（先存像素→清空→画→量→原样还回去）
    const c = ctx.canvas; if (!c || c.width < Z || c.height < Z) return null;
    let bak = null, out = null; ctx.save();
    try {
      ctx.setTransform(1, 0, 0, 1, 0, 0); bak = ctx.getImageData(0, 0, Z, Z); ctx.clearRect(0, 0, Z, Z);
      const e0 = ctx.getImageData(0, 0, Z, Z).data; let dirty = false; for (let i = 3; i < e0.length; i += 4 * 61) if (e0[i]) { dirty = true; break; }
      if (!dirty) {   // 主画布当时若有别的裁切区、清不干净，就不量（照旧画法兜底）
        ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.filter = 'none'; ctx.shadowBlur = 0;
        rawIcon(k, R, R, R); out = scan(ctx.getImageData(0, 0, Z, Z).data, Z, R);
      }
    } catch (e) { out = null; }
    ctx.restore(); if (bak) { try { ctx.putImageData(bak, 0, 0); } catch (e) {} }
    return out;
  }
  // 图片还没载完时量到的是兜底小圆，所以弹窗开着的头 3 秒里隔 0.3 秒重量一次，之后就不再量；绘制时只读结果
  const bbOf = k => { const now = performance.now(), e = BB[k]; if (e && (e.n >= 8 || now - e.t < 250)) return e.b; const b = measure(k); BB[k] = { b: b || (e && e.b) || null, t: now, n: e ? e.n + 1 : 1 }; return BB[k].b; };
  // 物件图（非 item:）若内容像素太少、放大会糊，换成同名物品的正式图标
  const pickKey = (it, sc) => {
    const k = it.icon; if (!k || /^item:/.test(k) || !IMG[k]) return k;
    const id = it.id && ITEM_DB[it.id] ? it.id : nameId(it.name); if (!id) return k;
    const b = bbOf(k), im = IMG[k], iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height;
    if (!b || !iw || !ih) return k;
    const srcPx = b.m * Math.max(iw, ih), need = CELL * FILL * sc * (c => c && W ? c.width / W : 1)(ctx.canvas);
    return srcPx < need * .8 ? 'item:' + id : k;
  };
  const prep = me => {
    try {
      const n = Math.max(1, Math.min(6, me.items.length)), h = 424 + 232 * n, cy = H / 2;
      const sc = Math.min(1, (W - 48) / 464, 2 * Math.min(cy - 24, H - 24 - cy) / (h / 2)) / 2;
      me.keys = me.keys || {}; me.items.slice(0, 6).forEach((it, i) => { const kk = pickKey(it, sc); me.keys[i] = kk; bbOf(kk); });
    } catch (e) { console.warn('itemget_frame prep', e); }
  };
  const drawIcon = (k, x, y, s) => {
    const b = BB[k] && BB[k].b;
    if (!b || !(b.m > .05)) return rawIcon(k, x, y, s);
    const z = s * FILL * CELL / 150 / b.m;   // s=150×pop 是原来的入参，换算成「内容最长边 = 格子 80%」
    rawIcon(k, x - b.cx * z, y - b.cy * z, z);
  };
  const ell = (t, max) => { t = String(t || ''); if (ctx.measureText(t).width <= max) return t; const c = [...t]; while (c.length && ctx.measureText(c.join('') + '…').width > max) c.pop(); return c.join('') + '…'; };
  const cnt = c => { if (c == null || c === '') return '×1'; c = String(c).trim(); return /^[×xX*]/.test(c) ? '×' + c.replace(/^[×xX*]\s*/, '') : /^\d+$/.test(c) ? '×' + c : c; };

  function draw() {
    const now = performance.now(), t = (now - MY.t0) / 1000, k = Math.min(1, t / .22), ek = 1 - Math.pow(1 - k, 3);
    const items = MY.items.slice(0, 6), n = Math.max(1, items.length);
    const w = 928, h = 424 + 232 * n, margin = 24, cx = W / 2, cy = H / 2;
    const fit = Math.min(1, (W - 2 * margin) / (w / 2), 2 * Math.min(cy - margin, H - margin - cy) / (h / 2));
    const sc = fit / 2 * (.94 + .06 * ek), bodyH = 232 * n - 40, bottomY = 274 + bodyH;
    MY.hits = [];
    ctx.save();
    ctx.globalAlpha = k * .55; ctx.fillStyle = '#05070d'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = k;
    ctx.translate(cx, cy + (1 - ek) * 18); ctx.scale(sc, sc); ctx.translate(-w / 2, -h / 2);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(A.frame_top, 0, 0, 928, 274);
    for (let y = 0; y < bodyH; y += 232) { const hh = Math.min(232, bodyH - y); ctx.drawImage(A.frame_body_tile, 0, 0, 928, hh, 0, 274 + y, 928, hh); }
    ctx.drawImage(A.frame_bottom, 0, bottomY, 928, 190);
    for (let i = 0; i < n - 1; i++) ctx.drawImage(A.divider_star_cloud, 312, 472 + i * 232, 316, 42);
    items.forEach((it, i) => {
      const x = 84, y = 274 + i * 232, d = t - .12 - i * .12, a = Math.min(1, Math.max(0, d / .25));
      ctx.save(); ctx.globalAlpha = k * a;
      ctx.drawImage(A.reward_row, x, y, 792, 202);
      // 图标：淡金光晕 + 弹一下
      ctx.save(); ctx.beginPath(); ctx.rect(x + 24, y + 20, 164, 164); ctx.clip();
      ctx.drawImage(A.item_glow, x + 14, y + 10, 184, 184);
      const pop = 1 + .22 * Math.max(0, 1 - d / .3); drawIcon((MY.keys && MY.keys[i]) || it.icon, x + 106, y + 102, 150 * pop); ctx.restore();
      ctx.fillStyle = '#FFD48A'; ctx.textBaseline = 'middle'; ctx.textAlign = 'right';
      const c = cnt(it.count); let cf = 50; ctx.font = `${cf}px ${FONT}`; while (cf > 30 && ctx.measureText(c).width > 120) { cf -= 4; ctx.font = `${cf}px ${FONT}`; }
      ctx.fillText(c, x + 742, y + 101); const cw = ctx.measureText(c).width;
      const maxN = Math.min(344, 742 - cw - 24 - 260);
      ctx.textAlign = 'left'; let nf = 58; ctx.font = `${nf}px ${BRUSH}`; while (nf > 40 && ctx.measureText(String(it.name)).width > maxN) { nf -= 4; ctx.font = `${nf}px ${BRUSH}`; }
      // 11-28 夜（测试版 r477）：装备那一行只写一句简介（红装 · 副属性 5 条 · 灵窍 3），点这一行弹统一的装备详情框
      const gid = window.GEAR_TIP ? (it.id || (/^item:/.test(String(it.icon || '')) ? String(it.icon).slice(5) : '')) : '', gear = gid && ITEM_DB[gid] && ITEM_DB[gid].slot;
      const rowR = { x: cx + (x - w / 2) * sc, y: cy + (1 - ek) * 18 + (y - h / 2) * sc, w: 792 * sc, h: 202 * sc };
      if (gear) GEAR_TIP.hot(gid, rowR, { tap: true });
      const tid = gear ? gid : tipId(it);   // 有详情可看：图标右下角画放大镜
      if (tid) { ctx.drawImage(A.magnifier, x + 141, y + 133, 68, 68); if (!gear && a >= 1) MY.hits.push({ id: tid, r: rowR, n: parseInt(String(it.count || '').replace(/[^\d]/g, '')) || 1 }); }
      const desc = gear ? GEAR_TIP.brief(gid) + '　点开看详情' : it.desc ? String(it.desc) : '';
      ctx.fillStyle = '#FFEBBF'; ctx.fillText(ell(it.name, maxN), x + 260, y + (desc ? 82 : 101));
      if (desc) { ctx.font = `500 ${GX_TOUCH && SCALE < .75 ? Math.max(28, Math.min(38, 10.05 / SCALE / sc)) : 28}px ${FONT}`; ctx.fillStyle = 'rgba(225,203,176,.92)'; ctx.fillText(ell(desc, 742 - 260), x + 262, y + 142); }
      ctx.restore();
    });
    const bx = 236, by = bottomY + 40, pressed = t > .6 && input && input.down;
    ctx.drawImage(pressed ? A.button_pressed : A.button_normal, bx, by, 458, 126);   // 「收下」两字在美术图上
    ctx.restore();
  }

  // 非装备物品点开详情：找得到 ITEM_DB 里的物品（id / item:图标 / 同名）或是灵石，就能看
  function tipId(it) {
    try { if (!window.REWTIP) return null;
      const k = String(it.icon || ''), id = (it.id && ITEM_DB[it.id] ? it.id : '') || (/^item:/.test(k) && ITEM_DB[k.slice(5)] ? k.slice(5) : '') || nameId(it.name);
      if (id) return id; if (/^灵石/.test(String(it.name || ''))) return '$gold'; } catch (e) {}
    return null; }
  // 先于 GEAR_TIP 收到按下：点在非装备那一行 → 弹详情，这一下不算「点击关闭」
  window.addEventListener('pointerdown', e => { if (!MY || !MY.hits || !MY.hits.length || e.button === 2) return;
    if (window.GEAR_TIP && GEAR_TIP.isOpen()) return; if (window.REWTIP && REWTIP.busy()) return;
    let p; try { p = toLogical(e); } catch (er) { return; }
    const h = MY.hits.find(q => p.x >= q.r.x && p.x <= q.r.x + q.r.w && p.y >= q.r.y && p.y <= q.r.y + q.r.h); if (!h) return;
    e.stopImmediatePropagation(); e.preventDefault(); try { REWTIP.open(h.id, h.r, h.n); playSnd && playSnd('ui_click'); } catch (er) { console.warn('itemget tip', er); } }, true);

  // 换掉原来那块 overlay 的画法（资源没载完前仍用旧框兜底）
  const hook = () => {
    const ov = S.overlay.find(o => o && o.draw && /IG\.items/.test(String(o.draw)));
    if (!ov) return false;
    const old = ov.draw;
    ov.draw = function () { if (MY && ready === K.length) { try { return draw(); } catch (e) { console.warn('itemget_frame', e); } } return old.apply(this, arguments); };
    return true;
  };
  if (!hook()) { let tries = 0; const iv = setInterval(() => { if (hook() || ++tries > 40) clearInterval(iv); }, 250); }
  window.ITEMGET_FRAME = { bb: () => BB, measure: k => measure(k), keys: () => MY && MY.keys, test: () => itemGet([{ icon: 'ic_hanxing', name: '寒星剑', count: '×1', desc: '溪边岩隙里沉睡多年的寒剑。' }, { icon: 'pill', name: '回春丹', count: '×2' }, { icon: 'gold', name: '灵石', count: '×80' }]) };
})();


