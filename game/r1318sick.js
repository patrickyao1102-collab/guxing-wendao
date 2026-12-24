// ================= R1318 · 躺在床上养伤的人 =================
// 12-25：林府东厢、内院厢房换成拼接新图以后，床换了编号，原来「云霆 / 林雪躺在床上」那两张画再也画不出来——旁白说人重伤昏迷，床上却是空的
//   （第二章剿匪回来、第七章取冰魄玄果前后）；内院厢房还多补了一个站着的林雪（老图里那个人物本来就一直藏着，不该露面）。
// → 养伤那几段把新床换成原来画好的「人躺在床上」，大小、落地的地方跟着新床；夜里压暗；站着的那个不画。
(function () {
  if (typeof drawBaked !== 'function') return;
  const F = () => (typeof S !== 'undefined' && S.flags) || {}, night = () => { try { return typeof TOD === 'function' && TOD() === 'night'; } catch (e) { return false; } };
  // 新床编号 → [取图框, 什么时候躺着, 左右翻（东厢床左边立着屏风，头朝右才看得见人）, 比新床宽多少]
  const BED = { r646_lin_guest_east_24: [[960, 0, 464, 422], () => (F().fz >= 2 && !F().fz_yun) || !!F().yt_sick2, 1, 1.12], r646_lin_guest_xue_25: [[1424, 0, 464, 422], () => F().fz >= 2 && !F().fz_lin, 0, 1] };
  let im = null; const NG = {};
  const pic = () => { if (!im) { im = new Image(); im.src = 'ly/chars2.webp'; } if (!im.naturalWidth) try { IMG_GUARD.bump(im); } catch (e) {} return im.complete && im.naturalWidth ? im : null; };
  const dark = (u, p, r) => { let c = NG[u]; if (!c) { c = NG[u] = document.createElement('canvas'); c.width = r[2]; c.height = r[3]; const g = c.getContext('2d'); g.drawImage(p, ...r, 0, 0, r[2], r[3]); g.globalCompositeOperation = 'source-atop'; g.fillStyle = 'rgba(16,16,40,.48)'; g.fillRect(0, 0, r[2], r[3]); } return c; };
  drawBaked = (o => function (b) { const u = b && b.uid;
    if (u === 'r646x_lin_guest_xue_0') return;
    const q = u && BED[u];
    if (q && q[1]()) { const p = pic(); if (p) { const r = q[0], n = night(), w = b.w * q[3], h = w * r[3] / r[2], x = b.x + b.w / 2 - w / 2, y = b.y + b.h - h;
      ctx.save(); if (q[2]) { ctx.translate(2 * x + w, 0); ctx.scale(-1, 1); } if (n) ctx.drawImage(dark(u, p, r), x, y, w, h); else ctx.drawImage(p, ...r, x, y, w, h); ctx.restore(); return; } }
    return o.apply(this, arguments); })(drawBaked);
  // 看望、喂药的那个点原来在屋子当中（老图的床在那边），挪到新床跟前：感叹号就在躺着的人头上
  if (typeof TMAPS !== 'undefined') for (const [m, nm, x, y] of [['lin_guest_east', '云霆', 893, 398], ['lin_guest_xue', '林雪', 854, 392]]) for (const n of (TMAPS[m] || {}).npcs || []) if (n.name === nm && n.hidden) { n.c = x / 64 - .5; n.r = y / 64 - .8; }
  // 快到这两间之前先把画下好
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (m) { try { if (/^lin_(manor|court|guest_)/.test(m) || m === 'hf_camp') pic(); } catch (e) {} return o.apply(this, arguments); })(tileSetMap);
})();
