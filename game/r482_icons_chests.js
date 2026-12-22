// ================= R482 · 接上两份早就交了的 Codex 图：R425 溯光镜碎片与奖励图标、R421 小宝箱与万妖塔首领血条（只进测试版）=================
// 两份图 11-27 傍晚就交了，作者没否决，但一直没接进游戏（核查报告 11-29）。图都在 r482/（PNG 转 webp，文件名照交付的）。
//   一、物品图标（R425）：溯光镜碎片一～九、照雪、霜纹护腕、千年寒铁。物品在 r427_towerside.js 里登记、首领也会掉，之前显示的是缺省的「带字圆」。
//       画法同 r406 / r368：深色圆底 + 外圈，图压在圆上。装备（照雪、霜纹护腕）的外圈用素铜色，颜色品级的框由 r467 罩在外面——
//       所以这个文件在 index.html 里必须放在 r467_gearfuse.js 前面（r467 包在外层，先画我们的图，再罩它的框和灵窍）。
//       背包、获得框（itemGet 的 item:<id>）、装备栏、详情框（r477）都走 itemIcon，一处挂上处处都对。
//       溯光镜整面的图标（suguangjing）和拼图位置图、大图也转好放在 r482/，等九层合成溯光镜的界面做了再用（R482_ICON('suguangjing') 可取）。
//   二、小宝箱（R421）：木 / 铜 / 金三档换成 Codex 新画的矮墩小箱子（关 / 开 / 发光三张）。r425_chests.js 第 ① 条说的「新的小箱子图 Codex 在画，到了再换」就是这个。
//       画多大照旧看 R425_CHEST_W（68 / 74 / 80，现在指箱子本身看得见的那一截宽，不含画布留白）；底边中点 (120,200) 落在格子底边上。
//       关着的：箱子上面叠一层各档自己的 _glow，慢慢呼吸；再隔一会儿闪一下星光（金箱的大一些）。开过的：换 _open，不发光。
//   三、万妖塔首领血条（R421）：塔里首领（battle._yw 带 _tw 的那只）不再用通用的「妖王」名牌，改画 twbar：外框 + 按血量裁切的血条 + 正中一枚封印钉（打到一半换形态）
//       + 左端圆位里放本层纹章。一层彼岸花（emblem_1）、二层白虎首（emblem_2）；三层以上 Codex 还没画，先放通用款（深色圆底 + 本层五行徽记）。
//       挂钩在 r370_core.js 画妖王名牌那一段（window.R482_TWBAR，返回 true 就不画老名牌）；蓄力警示、法宝钮照旧由 r370 画。
(function () {
  const IM = {}, get = n => { let o = IM[n]; if (!o) { o = IM[n] = { ok: false, im: new Image() }; o.im.onload = () => { o.ok = true; }; o.im.src = 'r482/' + n + '.webp?v=1'; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(o.im); } catch (e) {} } return o.ok ? o.im : null; };
  window.R482_ICON = get;
  const rgba = (c, a) => `rgba(${c[0]},${c[1]},${c[2]},${a})`;

  // ---------- 一、物品图标 ----------
  const ICON = {}; for (let i = 1; i <= 9; i++) ICON['f_suguang_' + i] = 'f_suguang_' + i;
  ICON.w_zhaoxue = 'w_zhaoxue'; ICON.r_shuangwen = 'r_shuangwen'; ICON.m_qnhantie = 'm_qnhantie';
  // 外圈：碎片是极品仙器的一片，金圈带光；寒铁是水性的料，跟 r406 的料一样按五行上色；装备素铜色（品级框 r467 另画）
  const ringOf = (id, it) => /^f_suguang_/.test(id) ? ['#f0b43a', true] : it.slot ? [window.GEAR_COL ? '#8a7a5a' : '#5f9cf0', false] : ['#6fb6ee', false];
  if (typeof itemIcon === 'function') itemIcon = (orig => function (id, x, y, r) {
    let it = typeof ITEM_DB === 'object' && ITEM_DB[id], k = ICON[id];
    if (!k && it && it.base && ICON[it.base]) k = ICON[it.base];   // 炉子里强化过分出来的独一份（名字牌带 ~ 的）看它的原型
    const im = k && get(k); if (!im) return orig.apply(this, arguments);
    const [c, halo] = ringOf(id, it || {}); ctx.save();
    const g = ctx.createRadialGradient(x, y - r * .2, r * .1, x, y, r); g.addColorStop(0, 'rgba(70,52,34,.9)'); g.addColorStop(1, 'rgba(18,12,8,.92)');
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = g; ctx.fill(); ctx.lineWidth = Math.max(1.5, r * .09); ctx.strokeStyle = c; ctx.stroke();
    if (halo) { ctx.globalAlpha = .35; ctx.lineWidth = r * .22; ctx.beginPath(); ctx.arc(x, y, r + r * .08, 0, 7); ctx.stroke(); ctx.globalAlpha = 1; }
    const s = r * 2.12; ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, x - s / 2, y - s / 2, s, s); ctx.restore();
    try { const gg = it && it.slot && window.WX5 && WX5.GEAR[it.base || id]; if (gg && r >= 13) WX5.emblem(gg, x + r * .72, y + r * .72, Math.max(7, r * .36), 1); } catch (e) {}   // 右下角的五行小徽记（同 r406）
  })(itemIcon);
  setTimeout(() => { try { for (const k in ICON) get(ICON[k]); } catch (e) {} }, 6000);   // 小图（每张 10 KB 上下），进游戏一会儿先拉下来，免得头一回打开行囊是带字的圆

  // ---------- 二、小宝箱 ----------
  // 箱子本身看得见的那一截（240×220 画布里）：左右边、上边；底边中点都在 (120,200)
  const BOX = { wood: [35, 205, 52], bronze: [27, 212, 39], gold: [20, 220, 26] };
  const GLOW = { wood: [255, 214, 140], bronze: [120, 235, 220], gold: [255, 220, 110] };
  const tierOf = ch => { try { let v = 0; for (const [id, n] of ch.items || []) { if (id === 'gold') v += n; else { const it = ITEM_DB[id] || {}; v += (it.slot || it.fabao ? 600 : it.book || /^juan/.test(id) ? 400 : (it.price || it.sell * 4 || 60)) * n; } } return v >= 600 ? 'gold' : v >= 240 ? 'bronze' : 'wood'; } catch (e) { return 'wood'; } };   // 同 r379 的分档
  const spark = i => { const k = 'sp' + i; let o = IM[k]; if (!o) { o = IM[k] = { ok: false, im: new Image() }; o.im.onload = () => { o.ok = true; }; o.im.src = 'r379/sparkle_' + i + '.webp?v=1'; } return o.ok ? o.im : null; };
  if (typeof drawObj === 'function' && typeof OBJDEF !== 'undefined') drawObj = (orig => function (o) {
    try { if (o && o.d && (o.d === OBJDEF.chest || o.d === OBJDEF.chest_open)) { const open = o.d === OBJDEF.chest_open, ch = (world.chests || []).find(c => c.c === o.c && c.r === o.r), tier = ch ? (ch._tier || (ch._tier = tierOf(ch))) : 'wood', im = get('chest_' + tier + (open ? '_open' : ''));
        if (im) { const B = BOX[tier], vw = (window.R425_CHEST_W || { wood: 68, bronze: 74, gold: 80 })[tier], k = vw / (B[1] - B[0]), w = 240 * k, h = 220 * k, x = (o.c + .5) * TS, y = (o.r + 1) * TS - 2, now = performance.now() / 1000;
          const L = x - 120 * k, T = y - 200 * k; ctx.save();
          ctx.fillStyle = 'rgba(0,0,0,.18)'; ctx.beginPath(); ctx.ellipse(x, y - 2, vw * .5, 7, 0, 0, 7); ctx.fill();   // 画里自带一小片投影，这里只再压一层淡的，让箱子坐实在地上
          if (!open) { const c = GLOW[tier], a = (tier === 'gold' ? .32 : tier === 'bronze' ? .24 : .16) + Math.sin(now * 2.2 + o.c) * .07, cy = y - (200 - B[2]) * k * .5, R = vw * .95;   // 地上一圈淡淡的光
            ctx.globalCompositeOperation = 'lighter'; const g = ctx.createRadialGradient(x, cy, 2, x, cy, R); g.addColorStop(0, rgba(c, a)); g.addColorStop(1, rgba(c, 0)); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, cy, R, 0, 7); ctx.fill(); ctx.globalCompositeOperation = 'source-over'; }
          ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; ctx.drawImage(im, L, T, w, h);
          if (!open) { const gl = get('chest_' + tier + '_glow'); if (gl) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .55 + .45 * (.5 + .5 * Math.sin(now * 2.2 + o.c)); ctx.drawImage(gl, L, T, w, h); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }   // 呼吸
            const ph = (now * .8 + o.c) % 1, sp = spark(1 + Math.min(3, Math.floor(ph * 8))); if (ph < .5 && sp) { ctx.globalCompositeOperation = 'lighter'; const s = tier === 'gold' ? 34 : 26; ctx.drawImage(sp, x + Math.sin(Math.floor(now * .8) * 2.1 + o.r) * vw * .32 - s / 2, T + (B[2] + 30) * k - s / 2, s, s); } }
          ctx.restore(); return; } } } catch (e) {}
    return orig.apply(this, arguments); })(drawObj);
  setTimeout(() => { try { for (const t of ['wood', 'bronze', 'gold']) for (const s of ['', '_open', '_glow']) get('chest_' + t + s); } catch (e) {} }, 4000);

  // ---------- 三、万妖塔首领血条 ----------
  // twbar_frame 1040×120：血槽 (136,52) 起 858×34；左端纹章圆心 (75,60)、圆半径约 48。画到屏幕上缩成 .58（约 600 宽）。
  // 最左边那枚会换表情的首领头像是 r473 画的（圆心 396,186、半径 50），血条整条挪到它右边、和它一样高，纹章紧挨着头像，不叠。
  // 12-22：原来 60,56 缩 .58，右头伸到 663，三人队时压住叶孤星的状态卡（左缘约 488）。改成和五、六层名牌（r687 place）同一个位置：贴左上，右边让到状态卡外；装了法宝时让开左上角的法宝钮。
  const barAt = () => { let x = 8; try { const id = S.hero.fabao && S.hero.fabao.on; if (id && ITEM_DB[id]) x = 142; } catch (e) {} let n = 3; try { n = Math.max(1, Math.min(3, (battle.heroes || []).length || 3)); } catch (e) {} const right = W - n * 264 - 8 - 8; return { x, y: 54, s: Math.min(.58, (right - x) / 1040) }; };   // R1004：按实际出战人数让右边（一两个人时血条就长一些）
  window.R482_BAR_AT = barAt;
  const TX = 136, TY = 52, TW = 858, TH = 34;
  const EMB = { 1: 'emblem_1', 2: 'emblem_2' };
  let brkC = null;   // 力竭（破绽）时血条染成紫色，染一次存着
  const fillBreak = f => { if (brkC) return brkC; const c = document.createElement('canvas'); c.width = f.width; c.height = f.height; const g = c.getContext('2d'); g.drawImage(f, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(150,80,240,.62)'; g.fillRect(0, 0, c.width, c.height); return brkC = c; };
  window.R482_TWBAR = function (e, k, brk) {
    const fr = get('twbar_frame'), f = get('twbar_fill'); if (!fr || !f || !e || !e._tw) return false;
    const B = e._tw, n = B.n, now = performance.now() / 1000; k = Math.max(0, Math.min(1, k)); const show = Math.max(k, e._hpShow == null ? k : e._hpShow);
    const at = barAt(); ctx.save(); ctx.translate(at.x, at.y); ctx.scale(at.s, at.s);
    ctx.drawImage(fr, 0, 0);
    ctx.fillStyle = 'rgba(255,230,160,.5)'; ctx.fillRect(TX, TY, TW * show, TH);   // 刚掉的那截先留一道浅色，慢慢收
    const fi = brk ? fillBreak(f) : f; if (k > 0) ctx.drawImage(fi, 0, 0, f.width * k, f.height, TX, TY, TW * k, TH);
    if (k > 0) { ctx.globalCompositeOperation = 'lighter'; const sx = TX + ((now * 140) % (TW + 160)) - 80; if (sx < TX + TW * k) { const g = ctx.createLinearGradient(sx - 60, 0, sx + 60, 0); g.addColorStop(0, 'rgba(255,120,100,0)'); g.addColorStop(.5, 'rgba(255,150,120,.22)'); g.addColorStop(1, 'rgba(255,120,100,0)'); ctx.fillStyle = g; ctx.fillRect(Math.max(TX, sx - 60), TY, Math.min(120, TX + TW * k - Math.max(TX, sx - 60)), TH); } ctx.globalCompositeOperation = 'source-over'; }   // 血条里一道慢慢流过去的光
    // 正中的封印钉：还没换形态时亮着；换过了暗下去
    const nt = get('twbar_notch'); if (nt) { ctx.globalAlpha = e._ph2 ? .45 : 1; ctx.drawImage(nt, TX + TW / 2 - 15, TY + TH / 2 - 28); ctx.globalAlpha = 1; }
    // 纹章
    const em = EMB[n] && get(EMB[n]); if (em) ctx.drawImage(em, 75 - 49, 60 - 49, 98, 98);
    else { const g = ctx.createRadialGradient(75, 52, 6, 75, 60, 46); g.addColorStop(0, 'rgba(40,58,54,1)'); g.addColorStop(1, 'rgba(8,16,15,1)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(75, 60, 45, 0, 7); ctx.fill();
      try { if (window.WX5 && WX5.emblem && B.wx) WX5.emblem(B.wx, 75, 60, 34); else throw 0; } catch (er) { ctx.font = `700 48px ${typeof BRUSH !== 'undefined' ? BRUSH : 'serif'}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; textOutline('一二三四五六七八九'[n - 1] || '塔', 75, 62, '#f0dca0', '#0a0604', 5); } }
    // 名字写在血槽里（框上没有留写字的地方）：左边名号，右边等级
    const fk = Math.min(1.42, .58 / at.s);   /* 条缩小了，字不跟着缩那么多 */ ctx.textBaseline = 'middle'; ctx.font = `700 ${Math.round(25 * fk)}px ${FONT}`; ctx.textAlign = 'left';
    textOutline(B.ep + ' · ' + B.name + (e._ph2 && B.f2name ? '「' + B.f2name + '」' : ''), TX + 18, TY + TH / 2 + 1, '#ffeccc', '#1a0402', 6);
    ctx.textAlign = 'right'; ctx.font = `600 ${Math.round(22 * fk)}px ${FONT}`; textOutline('Lv' + (e.lv || B.lv), TX + TW - 16, TY + TH / 2 + 1, '#ffd9a0', '#1a0402', 5);
    ctx.restore(); return true; };
  setTimeout(() => { try { for (const n of ['twbar_frame', 'twbar_fill', 'twbar_notch', 'emblem_1', 'emblem_2']) get(n); } catch (e) {} }, 7000);
})();
