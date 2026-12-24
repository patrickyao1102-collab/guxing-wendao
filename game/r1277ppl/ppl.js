// ================= R1277 · 重画的街坊邻里（作者 12-24：「检查有没有画风特别老的那个丑八怪，写实风特别强的，重做一下」）=================
// 身份、年纪、手里的活都不变，只换画风（Codex R1090）：采药老人（采药人、沈老郎中同一张）、王婆婆、货郎、守林老人；扫地杂役（R1088，走路 + 扫地）；老汉（R1093）。
// 作者定的规矩：青竹小院一带的人保留原形象 → 竹林归径「扫竹叶的杂役」不换。
// 走路图 7 列 × 3 行（下 / 上 / 左，右 = 左镜像），每格 160×240，脚底 y=232；第 0 列站立，1～6 列走路。
// 站着时很轻地呼吸；有人找他说话就转向对方。身高由外层 r1219height 统一量。关掉：网址加 ?r1277off
(function () {
  if (window.R1277 || typeof drawActorT !== 'function' || new URLSearchParams(location.search).has('r1277off')) return;
  const V = '?v=1', W = { herbalist: 'caiyao', granny_wang: 'wangpo', peddler_goods: 'huolang', forest_elder: 'shoulin', groundskeeper: 'zayi', villager_m: 'laohan', porter: 'tiaofu', fang: 'fang', han: 'han', xie: 'xie', tang: 'tang', zahuo: 'zahuo', jubao: 'jubao', zuixian: 'zuixian', song: 'song', qinlao: 'qinlao' }, IM = {};
  // 不换的：扫竹叶的杂役；villager_m 这个编号很多人挂着，但各有各的图，只有这四位真的共用那张老汉（R1093 重画）
  const KEEP = { test: (nm, k) => /扫竹叶/.test(nm) || k === 'villager_m' && !/^(老汉|陈老汉|冯木匠|罗石匠|挑夫)$/.test(nm) };
  const NM = { 方员外: 'fang', 韩员外: 'han', 谢老爷: 'xie', 唐镖头: 'tang', 杂货铺老板: 'zahuo', 聚宝斋掌柜: 'jubao', 醉仙楼掌柜: 'zuixian', 宋老板: 'song', 秦老: 'qinlao' };   // 秦老：12-25 换成和聚宝斋掌柜一套画法的靛蓝袍（原来那张发黑）   // 12-24 Codex R1151：玄天城四大户、R1152 青阳镇三位掌柜：原来七个人共用一个掌柜小人，各画各的
  const pick = n => NM[n.name] || (n.cx === 'villager_m' && n.name === '挑夫' ? 'porter' : n.cx);   // 玄天城的挑夫：原来和老汉同一张、手里没有担子 → 用挑菜担的那位（R1092）
  // 守林老人原来借用扫地杂役的小人，和他自己的立绘对不上 → 用他自己的
  for (const m in TMAPS) for (const n of (TMAPS[m] && TMAPS[m].npcs) || []) if (n && n.name === '守林老人') n.cx = 'forest_elder';
  const get = k => { let o = IM[k]; if (!o) { o = IM[k] = { im: new Image(), ok: false }; o.im.onload = () => { o.ok = true; }; o.im.src = 'r1277ppl/walk_' + W[k] + '.webp' + V; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(o.im); } catch (e) {} } return o.ok ? o.im : null; };
  const S = .53;   // 起始大小，外层会按身高再校准
  const SW = new Image(); let swOk = false; SW.onload = () => { swOk = true; };   // 扫地：8 列 × 3 行，同样的格子
  try { const pi = new Image(); pi.onload = () => { IMG.p_r1277_zayi = pi; }; pi.src = 'r1277ppl/p_zayi.webp' + V; for (const w of ['杂役', '扫地杂役']) SPEAKERS[w] = Object.assign({ color: '#ffe9b0' }, SPEAKERS[w] || {}, { p: 'p_r1277_zayi' }); } catch (e) {}
  const sweeping = a => a.home && !a.moving && !a.tx && !a.talking && !(typeof dialog !== 'undefined' && dialog && dialog.who === a.npc.name);
  drawActorT = (o => function (a, now) {
    const n = a && a.npc, k = n && pick(n); if (!k || !W[k] || a.hidden || !NM[n.name] && KEEP.test(n.name || '', n.cx)) return o.apply(this, arguments);
    const im = get(k); if (!im) return o.apply(this, arguments);
    if (k === 'groundskeeper') { if (!SW.src) SW.src = 'r1277ppl/sweep_zayi.webp' + V;
      if (swOk && sweeping(a)) { const r = a._row ?? 0, f = Math.floor(now * 7.5 + (a.x * .013 % 1) * 8) % 8;
        ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.30)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 22, 7, 0, 0, 7); ctx.fill();
        ctx.globalAlpha *= a.alpha ?? 1; ctx.translate(a.x, a.y); if (a._flip) ctx.scale(-1, 1); ctx.scale(S, S); ctx.drawImage(SW, f * 160, r * 240, 160, 240, -80, -232, 160, 240); ctx.restore(); return; } }
    let dx = (a.tx ?? a.x) - a.x, dy = (a.ty ?? a.y) - a.y;
    if (a._lx != null && Math.hypot(a.x - a._lx, a.y - a._ly) > .2) { dx = a.x - a._lx; dy = a.y - a._ly; }
    a._lx = a.x; a._ly = a.y;
    let row = a._row ?? 0, flip = !!a._flip;
    if (a.moving) { if (Math.abs(dx) + Math.abs(dy) > .01) { if (Math.abs(dx) > Math.abs(dy) * .8) { row = 2; flip = dx > 0; } else { row = dy < 0 ? 1 : 0; flip = false; } } }
    else if (a.talking && world.player) { const px = world.player.x - a.x, py = world.player.y - a.y; if (Math.abs(px) > Math.abs(py) * .7) { row = 2; flip = px > 0; } else { row = py < 0 ? 1 : 0; flip = false; } if (row === 1) row = 0; }   // 说话时不拿后脑勺对着镜头
    else { const f = a.face || n.face || 'down'; row = f === 'left' || f === 'right' ? 2 : 0; flip = f === 'right'; }
    a._row = row; a._flip = flip;
    const col = a.moving ? 1 + Math.floor(now * 8 + (a.x * .013 % 1) * 6) % 6 : 0, br = a.moving ? 0 : Math.sin(now * 1.8 + a.x * .013);
    ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.30)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 22, 7, 0, 0, 7); ctx.fill();
    ctx.globalAlpha *= a.alpha ?? 1; ctx.translate(a.x, a.y); if (flip) ctx.scale(-1, 1); ctx.scale(S * (1 - .003 * br), S * (1 + .006 * br));
    ctx.drawImage(im, col * 160, row * 240, 160, 240, -80, -232, 160, 240); ctx.restore();
  })(drawActorT);
  // 进有他们的图先下图
  const HAVE = {}; for (const m in TMAPS) for (const n of (TMAPS[m] && TMAPS[m].npcs) || []) if (n && (NM[n.name] || W[n.cx] && !KEEP.test(n.name || '', n.cx))) (HAVE[m] = HAVE[m] || new Set()).add(pick(n));
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (name) { const r = o.apply(this, arguments); try { for (const k of HAVE[name] || []) get(k); } catch (e) {} return r; })(tileSetMap);
  window.R1277 = { W, HAVE, get };
})();
