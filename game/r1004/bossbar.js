// ================= R1004 · 所有首领战统一用「左上角 + 本人头像」的长血条（作者 12-23 01:23）=================
// 作者：「魔族高手还有各种 BOSS，我们不是做了 BOSS 专属血量条跟头像吗？左上的位置为什么没有放进去？」
// 查出来原来有三套各画各的：
//   · 万妖塔首领（enemy._tw）→ r482 的 twbar，左上角、本人头像（作者说这个是对的）；
//   · 妖王 / 头目（battle._yw：烈焰妖豹、苍狼妖将、赤焰狼王、老松魈……）→ r370 画死在屏幕中间 (452,148) 的旧金框名牌；
//   · 剧情首领（enemy.boss：周虎、方烈、魔族高手、魔族真身……）→ r375 同样画在中间；r655/r687 把它挪到左上只认「有战斗模型包 _mkP 的首领」，这些首领没有，所以一直没挪。
// 现在一条规则：凡是首领战都画这一条——同万妖塔的框和血条、同一个位置（r482 barAt：左上角，在「谁在行动」下面，右边让开我方状态卡，装了法宝时让开法宝钮），左头是首领本人头像（r1223av）。
//   殷无赦例外：他的灵潮条挂在自己的名牌下面，照旧用 r687 那条（本来就在左上角、有头像）。
// 蓄力警示、护盾、力竭（紫条）、掉血残影都保留。回退：网址加 ?bar1004off
(function () {
  'use strict';
  if (/[?&]bar1004off/.test(location.search) || typeof ctx === 'undefined') return;
  const TX = 136, TY = 52, TW = 858, TH = 34;
  const get = n => { try { return window.R482_ICON ? R482_ICON(n) : null; } catch (e) { return null; } };
  const isYws = u => u && (u._yws || (u._mkP && /^yinwushe_f/.test(u._mkP[0] || '')));
  let brkC = null; const fillBreak = f => { if (brkC) return brkC; const c = document.createElement('canvas'); c.width = f.width; c.height = f.height; const g = c.getContext('2d'); g.drawImage(f, 0, 0); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(150,80,240,.62)'; g.fillRect(0, 0, c.width, c.height); return brkC = c; };
  // 名字：去掉末尾的「Lv12」和括号里的境界（境界写在右边）
  const REALM = /(练气|凝丹|引魂|纳月|筑基|金丹|半步|重$|境$|巅峰)/;
  function label(e) {
    if (e._yw && e._yw.name) return [(e._ep || e._yw.ep || '') + ' · ' + e._yw.name, 'Lv' + (e.lv || e._yw.lv || '')];
    let s = String(e.name || ''), sub = ''; const lv = s.match(/\s*Lv\s*(\d+)$/); if (lv) { s = s.slice(0, lv.index); sub = 'Lv' + lv[1]; }
    let m = s.match(/^(.+?)（(.+?)）$/); if (m) { if (REALM.test(m[2])) sub = sub || m[2]; s = m[1]; } else { m = s.match(/^(.+?)\s*·\s*(.+)$/); if (m && REALM.test(m[2])) { s = m[1]; sub = sub || m[2]; } }
    return [s, sub || (e.lv ? 'Lv' + e.lv : '首领')]; }
  function face(im, cx, cy, r) { ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 8; ctx.fillStyle = '#1a0e14'; ctx.beginPath(); ctx.arc(cx, cy, r + 3, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    if (im) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip(); ctx.drawImage(im, cx - r, cy - r, r * 2, r * 2); ctx.restore(); }
    const g = ctx.createLinearGradient(0, cy - r, 0, cy + r); g.addColorStop(0, '#fff0b8'); g.addColorStop(.5, '#c9a35a'); g.addColorStop(1, '#7a5418');
    ctx.strokeStyle = g; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, r + 1, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,190,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, r - 3, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#5a3a10'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, r + 4.5, 0, 7); ctx.stroke(); ctx.restore(); }
  let last = null;
  function draw(e, k, brk) {
    if (!e || isYws(e)) return false; const fr = get('twbar_frame'), f = get('twbar_fill'); if (!fr || !f || !window.R482_BAR_AT) return false;
    const now = performance.now() / 1000, at = R482_BAR_AT(); k = Math.max(0, Math.min(1, k)); const show = Math.max(k, e._hpShow == null ? k : e._hpShow);
    ctx.save(); ctx.translate(at.x, at.y); ctx.scale(at.s, at.s); ctx.drawImage(fr, 0, 0);
    ctx.fillStyle = 'rgba(255,230,160,.5)'; ctx.fillRect(TX, TY, TW * show, TH);
    const fi = brk ? fillBreak(f) : f; if (k > 0) ctx.drawImage(fi, 0, 0, f.width * k, f.height, TX, TY, TW * k, TH);
    if (e.shield > 0 && e.shieldMax) { ctx.fillStyle = 'rgba(255,211,74,.92)'; ctx.fillRect(TX, TY, TW * Math.min(1, e.shield / e.shieldMax), 8); }
    let F = null; try { F = window.R1223AV && R1223AV.faceOf(e); } catch (er) {} face(F && F.im, 75, 60, 44);
    const [nm, sub] = label(e), fk = Math.min(1.42, .58 / at.s); ctx.textBaseline = 'middle';
    ctx.font = `600 ${Math.round(22 * fk)}px ${FONT}`; const sw = ctx.measureText(sub).width;
    let z = Math.round(25 * fk); ctx.font = `700 ${z}px ${FONT}`; while (z > 16 && ctx.measureText(nm).width > TW - 60 - sw) { z--; ctx.font = `700 ${z}px ${FONT}`; }
    ctx.textAlign = 'left'; textOutline(nm, TX + 18, TY + TH / 2 + 1, '#ffeccc', '#1a0402', 6);
    ctx.textAlign = 'right'; ctx.font = `600 ${Math.round(22 * fk)}px ${FONT}`; textOutline(sub, TX + TW - 16, TY + TH / 2 + 1, '#ffd9a0', '#1a0402', 5);
    ctx.restore(); last = { name: e.name, face: F && F.k, ok: !!(F && F.im), at }; return true; }
  // 没有 battle._yw 的首领战（剧情首领、案子里的首领……）：套在 r375 那层最外面，画得了就不走旧名牌
  const mainBoss = b => { let best = null; for (const u of (b && b.enemies) || []) if (u && u.alive && u.boss && !u._yw && !u.eye && (!best || (u.maxhp || 0) > (best.maxhp || 0))) best = u; return best; };
  function hook() {
    const L = S.overlay && S.overlay.find(l => l && l._r655 && l._r687 && typeof l.draw === 'function'); if (!L) return false; if (L._r1004) return true; L._r1004 = 1;
    L.draw = (o => function () {
      const b = typeof battle !== 'undefined' && battle; if (b && b.state !== 'end' && !b._yw) { const e = mainBoss(b);
        if (e && !isYws(e)) { const k = Math.max(0, Math.min(1, e.hp / e.maxhp)), h0 = e._hpShow; e._hpShow = h0 == null ? k : h0 + (k - h0) * .12;
          let ok = false; try { ok = draw(e, k, e._break > 0); } catch (er) { console.warn('R1004 bar', er); }
          if (ok) { for (const u of b.enemies || []) if (u !== e && u._plate) u._plate = 0; e._plate = 1; return; } e._hpShow = h0; } }
      return o.apply(this, arguments); })(L.draw);
    return true; }
  // 底下行动条上首领的小头像：原来从战斗图正中硬裁一块，周虎、魔族真身裁到空的地方 → 只剩一个红圆。首领一律换成同一张本人头像
  if (typeof drawBattleHud === 'function') drawBattleHud = (o => function () { const r = o.apply(this, arguments);
    if (typeof battle !== 'undefined' && battle && battle._cineHide) return r;   // 大招演出收起行动条时，头像也一起收（原来孤零零剩一个圆头）
    try { const b = battle, y = H - 38, x0 = 110, x1 = W - 120, R = 20; for (const u of b.units || []) { if (!u.alive || u.side === 'hero' || !(u.boss || u._yw) || !window.R1223AV) continue; const F = R1223AV.faceOf(u); if (!F || !F.im) continue; const px = x0 + (x1 - x0) * Math.min(1, u.gauge / 100);
      ctx.save(); ctx.beginPath(); ctx.arc(px, y, R, 0, 7); ctx.fillStyle = '#1a0e14'; ctx.fill(); ctx.clip(); ctx.drawImage(F.im, px - R, y - R, R * 2, R * 2); ctx.restore(); ctx.save(); ctx.beginPath(); ctx.arc(px, y, R, 0, 7); ctx.lineWidth = 3; ctx.strokeStyle = '#ff7a5a'; ctx.stroke(); ctx.beginPath(); ctx.arc(px, y, R + 3, 0, 7); ctx.lineWidth = 1; ctx.strokeStyle = '#d9b36a'; ctx.stroke(); ctx.restore(); } } catch (e) {}
    return r; })(drawBattleHud);
  { let n = 0; const iv = setInterval(() => { if (hook() || ++n > 240) clearInterval(iv); }, 500); }
  window.R1004_BAR = { draw, label, get last() { return last; }, get hooked() { return !!(S.overlay && S.overlay.find(l => l && l._r1004)); } };
})();
