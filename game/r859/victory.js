// ================= R859 · 战斗胜利 · 「A 米白」（作者 12-18 定 R845 A01–A05；神乐用 R845 新立绘「玉笛」）=================
// 底板 / 标题 / 确定 / 升级小牌 / 头像框 / 掉落格 / 翻页钮：r859/*.webp，全部由 R845 制作脚本（Codex 原件）按原尺寸导出，不是代码画的。
// 合照 r859/group_N(_K).webp：R845 合照脚本原样导出（2 倍分辨率，640×660 位置），1–5 人各一张，另有 2 人、3 人的其他阵容。
// 文字位置、字号、颜色照 R845 A845.js / panel.js 的 panel() 和 loot() 原样搬过来（1280×720 坐标）。
// 素材没载完 / 出错时退回 R164 的旧结算页。
(function () {
  if (typeof S === 'undefined' || typeof showPanel !== 'function') return;
  const ORDER = ['hero', 'yunting', 'linxue', 'luochen', 'shenle'];
  const NAME = { hero: '叶孤星', yunting: '云霆', linxue: '林雪', luochen: '洛尘', shenle: '神乐' };
  const CROP = { hero: [84, 36, 220], linxue: [66, 33, 220], luochen: [69, 32, 220], shenle: [94, 28, 220], yunting: [5, 47, 226] };
  // 合照：哪张图里有哪些队友（叶孤星每张都在）
  const GROUPS = { group_1: [], group_2: ['yunting'], group_2_4: ['linxue'], group_2_5: ['shenle'], group_2_6: ['luochen'],
    group_3: ['yunting', 'linxue'], group_3_2: ['luochen', 'shenle'], group_4: ['yunting', 'linxue', 'luochen'], group_5: ['yunting', 'linxue', 'luochen', 'shenle'] };
  const UI = { frame: 'r859/frame.webp', btn: 'r859/btn.webp', up_l: 'r859/up_l.webp', up_m: 'r859/up_m.webp', up_s: 'r859/up_s.webp', rim: 'r859/rim.webp', slot: 'r859/slot.webp', arrow: 'r859/arrow.webp',
    xp_track: 'r155/xp_track.webp', xp_fill: 'r155/xp_fill.webp', stone: 'r155/spirit_stone.webp', divider: 'lvp/row_divider.webp', star: 'igf2/divider_star_cloud.webp' };
  for (const k of ORDER) UI['portrait_' + k] = 'lvp/portrait_' + k + '.webp';
  const IM = {}, GR = {};
  const img = src => new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = () => rej(src); im.src = src + '?v=1'; });
  let uiP = null;
  const loadUI = () => uiP || (uiP = Promise.all(Object.entries(UI).map(([k, s]) => img(s).then(im => { IM[k] = im; }))).catch(e => { console.warn('R859 载入失败', e); uiP = null; throw e; }));
  const loadGroup = k => GR[k] ? Promise.resolve(GR[k]) : (GR[k] = img('r859/' + k + '.webp').catch(e => { delete GR[k]; throw e; }));
  const ink = '#283445', brass = '#895626', muted = '#705d49', sea = '#0f655d', snow = '#fff0c9';
  const NUMF = '"Times New Roman",serif';
  const fontF = () => (typeof FONT === 'string' ? FONT : 'serif'), fontB = () => (typeof BRUSH === 'string' ? BRUSH : 'serif');

  function pickGroup(roles) {
    const allies = roles.filter(r => r !== 'hero');
    let best = 'group_1', sc = -Infinity;
    for (const [k, set] of Object.entries(GROUPS)) {
      const hit = set.filter(a => allies.includes(a)).length, miss = set.length - hit, extra = allies.length - hit;
      // 12-18：合照里不能出现没上场的人（原来 叶孤星+林雪+洛尘+神乐 会挑到五人合照、多出云霆）→ 宁可合照少画一个，也不多画一个
      const s = hit * 10 - miss * 40 - extra * 2 - (set.length !== allies.length ? 1 : 0);
      if (s > sc) { sc = s; best = k; }
    }
    return best;
  }
  const rolesOf = b => {
    const list = (b && (b.heroes || [b.P]) || []).filter(Boolean).map(u => (u === b.main || !u.ally) ? 'hero' : u.ally).filter(k => NAME[k]);
    const uniq = [...new Set(list)]; if (!uniq.includes('hero') && !uniq.length) uniq.push('hero');
    return uniq.sort((a, c) => ORDER.indexOf(a) - ORDER.indexOf(c)).slice(0, 5);
  };

  // ---------- 画 ----------
  function mk(C) {
    const raw = (...a) => C.drawImage(...a);
    const ctr = (x, y, w, h = w) => [x - w / 2, y - h / 2, w, h];
    function t(str, x, y, sz, color = ink, font = fontF(), w = 500, align = 'center', bold = 600) {
      C.save(); C.font = bold + ' ' + sz + 'px ' + font; C.textBaseline = 'alphabetic'; C.textAlign = align; C.fillStyle = color;
      { const w0 = C.measureText(str).width; if (w0 > w) C.font = bold + ' ' + Math.max(sz * .7, sz * w / w0).toFixed(1) + 'px ' + font; }   // 放不下先整体缩小字号（最多缩到七成），不把字横向压扁
      const m = C.measureText(str), dy = (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
      if (color === snow) { C.shadowColor = '#040e1b'; C.shadowBlur = 3; C.shadowOffsetY = 1; }
      C.fillText(str, x, Math.round(y + dy), w); C.restore();
    }
    const call = (s, x, y, size, color = ink, w = 510) => t(s, x, y, size, color, fontB(), w, 'center', 400);
    const num = (s, x, y, size, col = ink, align = 'center') => t(s, x, y, size, col, NUMF, 246, align, 700);
    const line = (x, y, w, op = .8) => { C.save(); C.globalAlpha *= op; raw(IM.divider, x - w / 2, y - 2, w, 4); C.restore(); };
    const star = (x, y, w = 190) => raw(IM.star, ...ctr(x, y, w, 18));
    // 升级小牌（导出时四周各留 10px）
    const up = (k, x, y, w, h) => raw(IM[k], x - w / 2 - 10, y - h / 2 - 10, w + 20, h + 20);
    function face(role, x, y, r) {
      const [sx, sy, l] = CROP[role] || CROP.hero;
      C.save(); C.beginPath(); C.arc(x, y, r, 0, Math.PI * 2); C.clip();
      const gl = C.createRadialGradient(x, y - r * .2, r * .2, x, y, r); gl.addColorStop(0, '#f8e7c6'); gl.addColorStop(1, '#c8a476');
      C.fillStyle = gl; C.fillRect(x - r, y - r, 2 * r, 2 * r);
      const im = IM['portrait_' + role] || IM.portrait_hero; if (im) raw(im, sx, sy, l, l, ...ctr(x, y, r * 2)); C.restore();
      raw(IM.rim, ...ctr(x, y - 1, r * 2.55, r * 2.54));
    }
    function progress(f, x, y, w, h) {
      f = Math.max(0, Math.min(1, f || 0));
      raw(IM.xp_track, x - w / 2, y - h / 2, w, h);
      if (f > 0) raw(IM.xp_fill, 0, 0, IM.xp_fill.naturalWidth * f, IM.xp_fill.naturalHeight, x - w / 2 + 2, y - h / 2 + 2, (w - 4) * f, h - 4);
    }
    return { raw, ctr, t, call, num, line, star, up, face, progress };
  }

  // 静态部分（底板 + 合照 + 修为/经验）画进一张缓存画布，每帧只贴一次
  function buildBase(d, k) {
    const c = document.createElement('canvas'); c.width = Math.round(1280 * k); c.height = Math.round(720 * k);
    const C = c.getContext('2d'); C.scale(k, k); C.imageSmoothingEnabled = true; C.imageSmoothingQuality = 'high';
    const D = mk(C), { raw, call, t, num, line, star, up, face, progress } = D;
    raw(IM.frame, 0, 0, 1280, 720);
    if (d.group) { C.save(); C.shadowColor = 'rgba(71,44,23,.26)'; C.shadowOffsetY = 4; C.shadowBlur = 10; raw(d.group, 0, 0, 640, 660); C.restore(); }
    const team = d.members, n = team.length, v = team[0];
    if (n === 1) {
      line(745, 148, 151, .92); line(1087, 148, 151, .92); star(797, 148, 113); star(1035, 148, 113);
      call('修为精进', 916, 148, 28, brass);
      face(v.role, 741, 241, 52);
      call(v.name, 866, 218, 36);
      if (v.up) up('up_l', 977, 218, 94, 43);
      // 「16 → 17 级 · 凝丹七重」：按实际宽度从 826 往右排，境界名跟在后面
      C.save(); C.font = '600 22px ' + fontF(); let x = 816;
      const seg = (s, sz, col, brush) => { C.font = (brush ? '400 ' : '600 ') + sz + 'px ' + (brush ? fontB() : fontF()); const w = C.measureText(s).width; (brush ? call : t)(s, x + w / 2, 269, sz, col); x += w + 8; };
      if (d.lv0 < d.lv) { seg(String(d.lv0), 21, muted); seg('→', 23, brass); }
      seg(d.lv + ' 级', 22, ink); seg('·', 20, brass); if (d.realm) seg(d.realm, 22, brass, true);
      C.restore();
      call('本场经验', 1111, 214, 22, brass);
      num('+' + v.gain, 1111, 263, 43, sea);
      if (d.jy) t('经验加成 +' + d.jy.pct + '%', 1111, 300, 16, brass);
      line(916, 323, 504, .55);
      call('升级进度', 721, 353, 23, brass);
      if (d.text) { t(d.text, 916, 353, 21, ink, fontF(), 280); }
      else { num(d.cur + ' / ' + d.need, 915, 353, 24); t('距 ' + (d.lv + 1) + ' 级还差 ' + Math.max(0, d.need - d.cur), 1162, 353, 17, muted, fontF(), 175, 'right'); }
      progress(d.frac, 916, 388, 488, 16);
    } else {
      [['出战角色', 752], ['本场经验', 933], ['升级进度', 1090]].forEach(([s, x]) => call(s, x, 142, 22, brass));
      line(917, 164, 520);
      const pitch = 264 / n, r = [0, 0, 35, 29, 23, 18.5][n], big = n <= 3;
      team.forEach((m, j) => {
        const y = 296 + pitch * (j - (n - 1) / 2);
        face(m.role, 662 + 1.2 * r, y, r);
        if (big) {
          const x = n === 2 ? 819 : 812;
          if (m.up) { call(m.name, x, y - 15, n === 2 ? 30 : 27); up('up_m', x, y + 19, 83, 36); }
          else call(m.name, x, y, n === 2 ? 30 : 27);
        } else {
          if (m.up) { call(m.name, 764, y, 23); up('up_s', 843, y, 76, 34); }
          else call(m.name, 790, y, 23);
        }
        num('+' + m.gain, 933, m.pct > 0 ? y - 8 : y, [0, 0, 32, 28, 24, 23][n], sea);
        if (m.pct > 0) t('经验加成 +' + m.pct + '%', 933, y + (big ? 20 : 15), big ? 14 : 12, brass);   // 各人自己的
        const own = m.lv != null && (m.lv !== d.lv || m.cur !== d.cur);   // 队友等级跟叶孤星不一样时，进度条写他自己的
        if (d.text && !own) t(d.text, 1089, y - (big ? 10 : 7), [0, 0, 18, 17, 16, 15][n], ink, fontF(), 170);
        else if (own) num(m.lv + '级 ' + m.cur + ' / ' + m.need, 1089, y - (big ? 10 : 7), [0, 0, 20, 19, 18, 17][n]);
        else num(d.cur + ' / ' + d.need, 1089, y - (big ? 10 : 7), [0, 0, 24, 22, 20, 20][n]);
        progress(own ? m.frac : d.frac, 1089, y + (big ? 17 : 13), 166, big ? 12 : 10);
        if (j < n - 1) line(917, y + pitch / 2, 506, .58);
      });
    }
    // 掉落栏的抬头（翻页时不变）
    line(916, 428, 518);
    call(d.drops.length ? '掉落物品' : '本场无掉落', 723, 452, 23, brass);
    if (d.drops.length) t('共 ' + d.total + ' 件', 818, 453, 17, muted);
    star(924, 452, 119);
    raw(IM.stone, ...D.ctr(1032, 453, 28)); t('灵石', 1070, 453, 18, muted); num('+' + d.gold, 1131, 453, 21, sea);
    return c;
  }

  let cur = null;
  window.R859_OPEN = () => !!cur;
  const PER = 4;
  function draw() {
    const c = cur; if (!c) return; const d = c.d, now = performance.now(), e = 1 - Math.pow(1 - Math.min(1, (now - c.t0) / 320), 3);
    ctx.save(); ctx.globalAlpha = .62 * e; ctx.fillStyle = 'rgb(3,12,23)'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = e;
    ctx.translate(640, 360); ctx.scale(.94 + .06 * e, .94 + .06 * e); ctx.translate(-640, -360);
    try {
      ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(c.base, 0, 0, 1280, 720);
      const D = mk(ctx), pages = Math.max(1, Math.ceil(d.drops.length / PER));
      d.drops.slice(PER * c.page, PER * c.page + PER).forEach((it, i) => {
        const x = 748 + i * 112, y = 507;
        D.raw(IM.slot, ...D.ctr(x, y, 77, 66));
        if (it.id && typeof itemIcon === 'function') { ctx.save(); try { itemIcon(it.id, x, y, 22); } catch (er) {} ctx.restore(); }
        else D.call(String(it.name).replace(/[（(].*$/, '').slice(0, 1), x, y + 1, 30, snow, 60);   // 剧情战送的东西在物品表里查不到 → 格子里写名字头一个字，不留空格子
        D.t(it.name + ' ×' + it.n, x, 552, 17, ink, fontF(), 104);
      });
      if (pages > 1) {
        for (const j of [0, 1]) {
          const x = j ? 1168 : 664, on = j ? c.page < pages - 1 : c.page > 0;
          ctx.save(); ctx.globalAlpha *= on ? 1 : .41; if (on && c.pressed === (j ? 'next' : 'prev')) ctx.translate(0, 1);
          D.raw(IM.arrow, ...D.ctr(x, 511, 44, 46)); D.t(j ? '›' : '‹', x, 511, 32, snow, NUMF, 35);
          ctx.restore();
        }
        D.num((c.page + 1) + ' / ' + pages, 916, 579, 17, muted);
      }
      const pr = c.pressed === 'ok';
      ctx.save(); if (pr) { ctx.filter = 'brightness(.88)'; ctx.translate(0, 1); }
      D.raw(IM.btn, 925 - 147, 620 - 49, 294, 98); ctx.restore();
    } catch (err) { console.warn('R859 draw', err); ctx.restore(); close(); return; }
    ctx.restore();
  }
  // R1219 物品详情点击（作者 12-19「战斗掉落的物品点一下能看详情」）：点掉落格弹详情（REWTIP → R477 乌木详情框；装备照旧整套属性），
  //   点框外 / 再点一下 / 点「关闭」收起，收起那一下不算点结算页（不会顺手点到「确定」）
  const slotR = i => ({ x: 748 + i * 112 - 42, y: 507 - 40, w: 84, h: 98 });
  const tipBusy = () => !!(window.REWTIP && REWTIP.busy());
  function dropTip(i) { const it = cur && cur.d.drops[PER * cur.page + i]; if (!it || !it.id || !window.REWTIP) return; try { REWTIP.open(it.id, slotR(i), it.n); } catch (e) { console.warn('R859 droptip', e); } }
  function close() { const c = cur; cur = null; try { if (window.GEAR_TIP && GEAR_TIP.isOpen()) GEAR_TIP.close(); } catch (e) {} if (c) { c.base.width = c.base.height = 0; c.res(true); } }
  if (typeof frameInner === 'function') frameInner = (o => function () { const r = o.apply(this, arguments); if (cur) { ctx.save(); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); ctx.globalAlpha = 1; draw(); if (window.GEAR_TIP && GEAR_TIP.isOpen()) { ctx.globalAlpha = 1; GEAR_TIP.drawTop(); } ctx.restore(); } return r; })(frameInner);
  if (window.GEAR_TIP) GEAR_TIP.late = () => !!cur;
  const hit = (x, y) => {
    if (!cur) return null;
    if (x >= 925 - 133 && x <= 925 + 133 && y >= 620 - 36 && y <= 620 + 36) return 'ok';
    if (cur.pages > 1 && y >= 511 - 30 && y <= 511 + 30) { if (Math.abs(x - 664) <= 30) return 'prev'; if (Math.abs(x - 1168) <= 30) return 'next'; }
    const n = Math.min(PER, cur.d.drops.length - PER * cur.page);
    for (let i = 0; i < n; i++) { const r = slotR(i); if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return 'drop' + i; }
    return null;
  };
  function act(a) {
    if (!cur || performance.now() - cur.t0 < 500 || !a) return;
    if (a.startsWith('drop')) { dropTip(+a.slice(4)); return; }
    if (a === 'ok') { try { playSnd('ui_click'); } catch (e) {} close(); return; }
    const np = Math.max(0, Math.min(cur.pages - 1, cur.page + (a === 'next' ? 1 : -1)));
    if (np !== cur.page) { cur.page = np; try { playSnd('ui_click'); } catch (e) {} }
  }
  consumeTap = (o => function () { if (cur) { o(); return null; } return o(); })(consumeTap);
  if (typeof menuUpdate === 'function') menuUpdate = (o => function () { if (cur) { input.tapped = null; return; } return o.apply(this, arguments); })(menuUpdate);
  cv.addEventListener('pointerup', e => { if (!cur || tipBusy()) return; try { const p = toLogical(e); act(hit(p.x, p.y)); } catch (err) {} });
  window.addEventListener('keydown', e => { if (!cur || tipBusy()) return; if (e.key === ' ' || e.key === 'Enter') act('ok'); else if (e.key === 'ArrowRight') act('next'); else if (e.key === 'ArrowLeft') act('prev'); });
  (function tick() { if (cur) { cur.pressed = input.down && !tipBusy() ? hit(input.x, input.y) : null; input.tapped = null; } requestAnimationFrame(tick); })();

  // 进游戏后空闲时先把界面图载好（不占开场加载），打第一场时就不用等
  setTimeout(() => { try { loadUI().catch(() => {}); } catch (e) {} }, 6000);
  // ---------- 接管「战斗胜利」 ----------
  startBattle = (orig => function () {
    const r = orig.apply(this, arguments);
    try { if (battle) battle._lv859 = S.hero.lv; } catch (e) {}
    setTimeout(() => { try { loadUI().catch(() => {}); if (battle) loadGroup(pickGroup(rolesOf(battle))).catch(() => {}); } catch (e) {} }, 0);
    return r;
  })(startBattle);
  const idOf = name => { try { for (const [id, it] of Object.entries(ITEM_DB)) if (it && it.name === name) return id; } catch (e) {} return null; };
  const timeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej('timeout'), ms))]);
  showPanel = (orig => function (title, lines) {
    if (String(title) !== '战斗胜利' || typeof battle === 'undefined' || !battle) return orig.apply(this, arguments);
    const self = this, args = arguments, b = battle;
    try {
      const Ls = (lines || []).filter(Boolean).map(String), numOf = re => { const l = Ls.find(x => re.test(x)); const m = l && l.match(/\+\s*(\d+)/); return m ? +m[1] : 0; };
      const exp = numOf(/经验/), gold = numOf(/灵石/), lv = S.hero.lv, lv0 = Math.min(lv, b._lv859 || lv), up = lv > lv0;
      const need = typeof expNeed === 'function' ? expNeed(lv) : 0, cur0 = Math.max(0, Math.round(S.hero.exp || 0));
      let text = '', frac = need > 0 ? cur0 / need : 1;
      try { const lab = window.R854 ? String(R854.label()) : ''; if (/暂存|圆满/.test(lab)) { text = lab; frac = 1; } } catch (e) {}
      const roles = rolesOf(b), members = roles.map(k => { const m = { role: k, name: NAME[k], gain: exp, up };   // 12-20 02:17：每人算自己的经验加成，队友等级可能跟叶孤星不同
        try { const J = window.R1219JY && R1219JY.member(k, b); if (J) { m.pct = J.pct; if (k !== 'hero') { m.gain = J.gain; m.up = J.lv > J.lv0; m.lv = J.lv; m.cur = J.cur; m.need = J.need; m.frac = J.need > 0 ? J.cur / J.need : 1; } } } catch (e) {}
        return m; });
      const cnt = new Map();
      for (const l of Ls) { const m = l.match(/^!?(?:掉落|获得)[：:](.*)$/); if (!m) continue;
        for (const raw of m[1].split(/[、，,]/)) { const nm = raw.trim(); if (!nm) continue; const q = +((nm.match(/[×x]\s*(\d+)$/) || [])[1] || 1), base = nm.replace(/[×x]\s*\d+$/, '').trim(); cnt.set(base, (cnt.get(base) || 0) + q); } }
      const drops = [...cnt].map(([name, n]) => ({ name, n, id: idOf(name) }));
      const gk = pickGroup(roles);
      let realm = ''; try { realm = typeof realmOf === 'function' ? realmOf(lv) : ''; } catch (e) {}
      // 12-18 续做：慢手机上 2.5 秒载不完就退回了旧 R164 页 → 不再按秒数退：图没到就一直等（载失败自动重试 4 次）；合照载不出来也照样出米白页（只缺合照）。
      //   只有界面图重试完还载不出、或者等满 90 秒（网络彻底断了）才退旧页，免得卡死在战场上
      const want = () => Promise.all([loadUI(), loadGroup(gk).catch(() => null)]);
      const tries = n => want().catch(e => n > 0 ? new Promise(r => setTimeout(r, 700)).then(() => tries(n - 1)) : Promise.reject(e));
      return timeout(tries(4), 90000).then(([, group]) => {
        const k = Math.max(1, Math.min(2, cv.width / W));
        const J = window.R1219JY && R1219JY.last, jy = J && J.b === b && J.pct > 0 ? J : null;   // R1219JY：叶孤星兵器的经验加成
        const d = { jy, members, drops, gold, total: drops.reduce((s, x) => s + x.n, 0), lv, lv0, realm, need, cur: cur0, frac, text, group };
        const base = buildBase(d, k);
        for (const g in GR) if (g !== gk) delete GR[g];   // 别的合照不留在内存里
        return new Promise(res => { cur = { d, base, page: 0, pages: Math.max(1, Math.ceil(drops.length / PER)), t0: performance.now(), pressed: null, res, group: gk }; });
      }).catch(e => { console.warn('R859 victory → R164', e); return orig.apply(self, args); });
    } catch (e) { console.warn('R859 victory', e); }
    return orig.apply(this, arguments);
  })(showPanel);
  window.R859_TEST = (roles, drops) => { const b = { heroes: (roles || ['hero']).map(k => k === 'hero' ? { name: '叶孤星' } : { ally: k }), _lv859: S.hero.lv - 1 }; b.main = b.heroes[0]; const old = battle; battle = b;
    const p = showPanel('战斗胜利', ['经验 +260（' + (window.R854 ? R854.label() : '') + '）', '灵石 +120', '!掉落：' + (drops || '兽皮、剥灵砂、烈焰晶、银纹狼牙、回春丹')]); battle = old; return p; };
})();
