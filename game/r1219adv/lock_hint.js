// ================= R1219 · 剧情还没开放的出口 / 传送阵：踩上去给一句短提示 =================
// 作者 12-19：比如后山崖顶 → 星湖，剧情没到时踩上法阵什么反应都没有，像是坏了。
// 引擎里（index.html tileUpdate「门、出口」）出口带 cond 时，cond 不成立就跳过；有 msg 的会 toast 一句，没写 msg 的就什么都不发生。
// 这里只管「cond 不成立、又没写 msg」的那些：叶孤星走着踩进去的那一下，屏幕下方浮一条乌木描金短签（r505ui/toast.webp，Codex 手绘原件，
//   三段切拉伸，不用代码画框和光），约 1.8 秒淡出。同一处站着不动不会重复弹，走开再踩会再提示。不改引擎原文件、不改任何出口数据。
(function () {
  'use strict';
  if (window.LOCK_HINT || typeof tileUpdate !== 'function' || typeof cellOf !== 'function') return;
  const TEXT = '此路暂未开启';   // 台词待 Gemini 定稿
  const IM = new Image(); let ok = false; IM.onload = () => { ok = true; }; IM.src = 'r505ui/toast.webp?v=1';
  let lastT = null, inside = new Set(), cur = null, coolT = 0;
  const hitOf = (d, p, pc, pr) => d.rect ? (Math.abs(p.x - d.rect[0]) < d.rect[2] && Math.abs(p.y - d.rect[1]) < d.rect[3])
    : d.edge ? (pc >= d.x && pc < d.x + (d.w || 1) && pr >= d.y && pr < d.y + (d.h || 1)) : (pc === d.c && pr === d.r);
  function check() {
    const T = world.map && world.map.T, p = world.player; if (!T || !p || !T.doors) return;
    const [pc, pr] = cellOf(p.x, p.y), now = new Set(); let shut = null, open = false;
    for (const d of T.doors) { if (!d || !hitOf(d, p, pc, pr)) continue; now.add(d);
      let pass = true; try { pass = !d.cond || !!d.cond(); } catch (e) {}
      if (pass) open = true; else if (!d.msg && !shut) shut = d; }
    if (T !== lastT) { lastT = T; inside = now; return; }   // 刚换图就站在出口上：不算踩进去
    const free = !world.locked && !dialog && !choice && !sysPanel && !S.menu && S.scene === drawMap && !(typeof battle !== 'undefined' && battle);
    const t = performance.now();
    if (free && p.moving && shut && !open && !inside.has(shut) && t > coolT) { cur = { text: TEXT, t0: t }; coolT = t + 2200; }
    inside = now;
  }
  const prev = tileUpdate;
  tileUpdate = function () { const r = prev.apply(this, arguments); try { check(); } catch (e) { console.warn('LOCK_HINT', e); } return r; };
  for (const k of Object.keys(prev)) { try { tileUpdate[k] = prev[k]; } catch (e) {} }
  const BODY = () => '"GuxingWKB",' + FONT;
  S.overlay.push({ draw() {
    if (!cur) return; const age = (performance.now() - cur.t0) / 1000, life = 1.8;
    if (age > life || S.scene !== drawMap) { cur = null; return; }
    if (!ok) return;
    const a = Math.min(1, age / .15) * Math.min(1, (life - age) / .35), h = 54, cap = 40;
    ctx.save(); ctx.font = '600 26px ' + BODY(); const w = Math.max(360, ctx.measureText(cur.text).width + 150), x = (W - w) / 2, y = H - 214 - (1 - Math.min(1, age / .15)) * 8;
    ctx.globalAlpha = a;
    ctx.drawImage(IM, 0, 0, 60, IM.height, x, y, cap, h);
    ctx.drawImage(IM, 60, 0, IM.width - 120, IM.height, x + cap, y, w - cap * 2, h);
    ctx.drawImage(IM, IM.width - 60, 0, 60, IM.height, x + w - cap, y, cap, h);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (typeof textOutline === 'function') textOutline(cur.text, W / 2, y + h / 2 + 1, '#F5ECD9', 'rgba(0,0,0,.6)', 3); else { ctx.fillStyle = '#F5ECD9'; ctx.fillText(cur.text, W / 2, y + h / 2 + 1); }
    ctx.restore(); } });
  window.LOCK_HINT = { TEXT, cur: () => cur && cur.text, show: s => { cur = { text: s || TEXT, t0: performance.now() }; } };
})();
