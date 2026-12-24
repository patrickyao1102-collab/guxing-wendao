// ================= R1311 · 窄屋子撑满屏幕 =================
// 作者 12-24：「边框不用那么多，整体可以放大一点，左右拉长一点」
// ① 比屏幕窄的屋子镜头推近，直到左右铺满（人跟着放大，但最多比外面大一成多）；② 推得太近不好看的（客房、林府、花婆家、苍月城府几间），镜头推一半，
// 剩下的两边把墙和地接长（r1311wide/<图>.webp：左条 + 右条，画在地图左右两头外面）。坐标、碰撞、出口一格没动。
// ③ 六大户的十二间，家具比人大一截：镜头拉远到刚好铺满左右（和刘府一个办法，人在屏幕上大小不变）。关掉：网址加 ?r1311wideoff
(() => {
  'use strict';
  if (window.R1311WIDE || typeof VZ !== 'function' || typeof CZ !== 'function' || new URLSearchParams(location.search).has('r1311wideoff')) return;
  // 接长的：[镜头, 每边接长多少, 图盖进屋里多少, 有没有夜里那套]
  const X = {"lin_guest_west":[1.1,76,90,1],"lin_guest_xue":[1.1,76,90,1],"lin_study":[1.1,76,90,1],"lin_yi_room":[1.1,76,90,1],"lin_service":[1.1,76,90,1],"lin_teahouse":[1.1,76,90,1],"lin_servants":[1.1,76,90,1],"lin_guest_east":[1.1,76,90,1],"ml_huapo":[1.2,60,0,1],"qy_inn_s1":[0.93,62,24,0],"qy_inn_s2":[0.93,62,60,0],"qy_inn_s3":[0.93,62,60,0],"xt_inn_room3":[0.93,62,60,0],"m_cy_study":[0.9,100,30,0],"m_cy_bedroom":[0.9,190,30,0],"m_cy_kitchen":[0.9,242,30,0],"m_cy_guest":[0.9,200,30,0],"m_cy_guiying":[0.9,190,30,0]};
  const FIT = new Set(["m_cy_council", "qy_herb", "qy_smith", "qy_tea", "qy_house", "qy_grocery", "qy_treasure", "xt_manor_hall", "xt_manor_recovery", "xt_manor_treasury", "xt_auction_vip", "qy_yicui_2f", "qy_changle_2f", "ml_yamen", "ml_morgue", "ml_jail", "ml_archive", "ml_secret", "ml_cellar", "dx_east", "dx_kitchen", "dx_mainroom", "xt_chengyi", "xt_caifeng", "xt_yanzhi", "r718_hall", "r718_master", "r718_heng", "r718_secret", "xt_home_zhou", "xt_home_shen", "xt_home_xu", "xt_home_luo", "xt_home_liang", "xt_home_liu", "xt_home_feng", "xt_home_qian", "xt_home_he", "qy_home_li", "qy_home_wang", "qy_home_chen", "qy_home_sun"]), OUT = new Set(["dh_fang", "dh_fang_in", "dh_han", "dh_han_in", "dh_song", "dh_song_in", "dh_tang", "dh_tang_in", "dh_xie", "dh_xie_in", "dh_zheng", "dh_zheng_in"]);
  const T0 = () => { try { return world.map && world.map.T; } catch (e) { return null; } }, now = () => { try { return world.mapName; } catch (e) { return null; } };
  const vz0 = VZ, cz0 = CZ; let raw = 0;
  const aim = z => { const m = now(), T = T0(); if (!m || !T || !T.mw) return z; if (X[m]) return Math.max(z, X[m][0]); if (OUT.has(m)) return Math.min(z, W / T.mw); return FIT.has(m) ? Math.max(z, W / T.mw) : z; };
  VZ = function () { const z = vz0.apply(this, arguments); return raw ? z : aim(z); };
  CZ = function () { raw++; let c, z; try { c = cz0.apply(this, arguments); z = vz0(); } finally { raw--; } const t = aim(z); if (!(t > z)) return c;
    const top = 1.14 * ((window.HGT_VIEW && HGT_VIEW.char) || 1);   /* 手机、电脑平时镜头已经是同一档（r379_world），这里不再另乘手机倍数 */ return Math.max(c, Math.min(c * t / z, top)); };
  const IM = {};
  const pic = f => { let e = IM[f]; if (!e) { const im = new Image(); e = IM[f] = { im, ok: false }; im.onload = () => { e.ok = true; }; im.src = 'r1311wide/' + f + '.webp?v=1'; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (x) {} } return e.ok ? e.im : null; };
  const isN = () => { try { const g = IMG[world.map.def.baked.ground]; return /_n\.webp/.test((g && g.src) || ''); } catch (e) { return false; } };
  if (typeof drawGroundVis === 'function') drawGroundVis = (o => function () { const r = o.apply(this, arguments);
    try { const m = now(), q = X[m], T = T0(); if (q && T) { const im = pic(m + (q[3] && isN() ? '_n' : '')) || (q[3] && pic(m)); if (im) { const w = im.naturalWidth / 2, h = im.naturalHeight, L = q[1] + q[2], g = Math.min(4, q[2] * w / L / 2), k = L / w; /* 两条拼在一张图里：中缝各让开几个像素，免得缩放时沾到另一条的颜色，露出一条线 */ ctx.drawImage(im, 0, 0, w - g, h, -q[1], 0, L - g * k, T.mh); ctx.drawImage(im, w + g, 0, w - g, h, T.mw - q[2] + g * k, 0, L - g * k, T.mh); } } } catch (e) {}
    return r; })(drawGroundVis);
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (m) { try { for (const f in IM) if (!f.startsWith(m)) { IM[f].im.src = ''; delete IM[f]; } if (X[m]) pic(m + (X[m][3] && typeof TOD === 'function' && TOD() === 'night' ? '_n' : '')); } catch (e) {} return o.apply(this, arguments); })(tileSetMap);
  window.R1311WIDE = { X, FIT, OUT };
})();
