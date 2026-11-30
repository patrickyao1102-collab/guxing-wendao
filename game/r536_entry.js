// ================= R536 · 系统入口看得见（只进测试版）=================
// 作者 12-01 07:14：「叶孤星那个星纹，我找了半天也不知道在哪里调整。还有我们做的那个装备栏，我也不知道在哪里……很多东西我这个创作者都不知道在哪里。」
// 原来：全身装备面板只能「点左上角头像」打开，没有任何提示；星纹只能在战斗里轮到叶孤星时点剑旁那枚小圆盘换。
// 现在：
//   1) 左上角每个头像右上角常驻一枚小「装」签，第一次打开之前头像外圈一直轻轻闪；
//   2) 第一次有了能换的装备（或者拿到星痕剑），等画面静下来星旋说一句：点头像看身上穿戴、换装备；
//   3) 全身装备面板里，叶孤星拿着星痕剑时，左下「眼下出手」旁边列出已经点亮的星纹，点一下就换，平时就能定好出手的五行（战斗里照样能换）。
(function () {
  if (typeof cv === 'undefined' || typeof partyList !== 'function' || !window.R389 || !window.WX5) return;
  const F = () => (S.flags = S.flags || {});
  const AV = i => ({ x: 192 + i * 64, y: 42, r: 30 });   // 和 r389_panel.js 里头像的位置一致
  const hudOn = () => world.map && S.scene === drawMap && S.hud && !world.locked && !dialog && !choice && !sysPanel && !S.menu && !(typeof battle !== 'undefined' && battle) && !R389.isOpen() && !(window.R386 && R386.isOpen && R386.isOpen());
  const FONT0 = typeof FONT !== 'undefined' ? FONT : 'serif';

  // ---------- 1) 头像上的「装」签 ----------
  try { S.overlay.push({ draw() { try {
    if (!hudOn()) return; const pl = partyList(), now = performance.now(), fresh = !F().r536_opened;
    for (let i = 0; i < pl.length; i++) { const a = AV(i);
      if (fresh) { const k = .5 + .5 * Math.sin(now / 320); ctx.save(); ctx.strokeStyle = `rgba(255,214,120,${.35 + .45 * k})`; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(a.x, a.y, a.r + 3 + k * 2, 0, 7); ctx.stroke(); ctx.restore(); }
      const bx = a.x + a.r * .74, by = a.y - a.r * .62; ctx.save(); ctx.fillStyle = 'rgba(120,28,18,.95)'; ctx.strokeStyle = 'rgba(255,220,150,.9)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(bx, by, 10, 0, 7); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#ffe9b8'; ctx.font = `700 12px ${FONT0}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('装', bx, by + .5); ctx.restore(); }
  } catch (e) {} } }); } catch (e) {}
  R389.open = (o => function () { try { F().r536_opened = 1; } catch (e) {} return o.apply(this, arguments); })(R389.open);
  // 头像点击是 r389 自己在 pointerdown 里直接调内部 open 的，这里另听一下，只为记「打开过」
  try { cv.addEventListener('pointerdown', e => { try { if (!hudOn()) return; const p = toLogical(e), pl = partyList(); for (let i = 0; i < pl.length; i++) { const a = AV(i); if (Math.hypot(p.x - a.x, p.y - a.y) <= a.r + 4) { F().r536_opened = 1; return; } } } catch (er) {} }, true); } catch (e) {}

  // ---------- 2) 第一次有东西可换：星旋提一句 ----------
  const spare = () => { try { const b = S.hero.bag || {}; for (const id in b) { const it = typeof ITEM_DB !== 'undefined' && ITEM_DB[id]; if (it && /weapon|armor|shoe|acc|wrist/.test(it.slot || it.kind || it.type || '')) return true; } } catch (e) {} return false; };
  setInterval(() => { try { const f = F(); if (f.r536_said || f.r536_opened || !window.SAY_LATER || !S.started) return; const xh = WX5.isXH(S.hero && S.hero.equip && S.hero.equip.weapon);
      if (!(xh || spare())) return; f.r536_said = 1;
      SAY_LATER(async () => { await say('星旋', '对了小子——左上角你们几个的头像，点一下就是全身的穿戴：武器、衣甲、护腕、靴子、饰品都在那儿换，新打的、新捡的也从那儿穿上。'); if (xh) await say('星旋', '星痕剑的星纹也在那儿挑。剑出什么五行，就克什么妖兽——出门前先定好，打起来再换也行。'); });
    } catch (e) {} }, 2500);

  // ---------- 3) 装备面板里换星纹 ----------
  const CH = () => { const o = WX5.XH(); return WX5.ORDER.filter(k => o.own[k]); };
  const chipR = (i, n) => ({ x: 484 - (n - i) * 31, y: 620, w: 28, h: 28 });
  const show = () => { try { const U = R389.UI; return R389.isOpen() && U.who === 'hero' && WX5.isXH(S.hero.equip.weapon) && CH().length >= 2; } catch (e) { return false; } };
  try { S.overlay.push({ draw() { try { if (!show()) return; const own = CH(), cur = WX5.XH().cur, WX = WX5.WX;
      ctx.save(); ctx.font = `600 13px ${FONT0}`; ctx.textAlign = 'right'; ctx.textBaseline = 'middle'; ctx.fillStyle = '#cdbf9c'; ctx.fillText('星纹', chipR(0, own.length).x - 5, 634);
      own.forEach((k, i) => { const r = chipR(i, own.length), on = k === cur; ctx.fillStyle = on ? 'rgba(90,60,20,.95)' : 'rgba(14,18,22,.85)'; ctx.strokeStyle = on ? '#ffd98a' : 'rgba(200,180,140,.55)'; ctx.lineWidth = on ? 2 : 1.2;
        ctx.beginPath(); ctx.roundRect ? ctx.roundRect(r.x, r.y, r.w, r.h, 6) : ctx.rect(r.x, r.y, r.w, r.h); ctx.fill(); ctx.stroke();
        ctx.fillStyle = WX[k].c || '#fff'; ctx.font = `700 15px ${FONT0}`; ctx.textAlign = 'center'; ctx.fillText(WX[k].n, r.x + r.w / 2, r.y + r.h / 2 + 1); });
      ctx.restore(); } catch (e) {} } }); } catch (e) {}
  // r389 打开时在 canvas 的捕获阶段吞掉点击、自己排队处理；这里挂在 window 捕获阶段，比它先一步看是不是点在星纹签上
  try { window.addEventListener('pointerdown', e => { try { if (!show() || e.target !== cv) return; const p = toLogical(e), own = CH();
      for (let i = 0; i < own.length; i++) { const r = chipR(i, own.length); if (p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h) { e.stopImmediatePropagation(); e.preventDefault(); WX5.XH().cur = own[i]; try { playSnd('ui_confirm', .6); } catch (er) {} return; } } } catch (er) {} }, true); } catch (e) {}
})();
