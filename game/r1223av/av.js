// ================= R1223 · 所有首领名牌左头换成首领本人的圆头像（只进测试版）=================
// 作者多次：首领头顶名牌（r375 / r370 的 boss_plate，万妖塔是 r482 的 twbar）左端那个通用饕餮兽面很难看 → 每个首领用自己的脸。
// 做法照 r687 殷无赦那套：画名牌那一笔把左头兽面那块盖掉，画圆形头像 + 金边；按形态 / 阶段换头像（Codex R932 交的 63 张，放 r1223av/）。
// 殷无赦仍由 r687 自己画（这里一律让开）。对照表里没有的首领：从它的战斗图自动裁一张脸兜底，不再显示兽面。
// 只换名牌头像，不动任何技能和首领战斗逻辑。
(function () {
  if (window.R1223AV || typeof ctx === 'undefined') return;
  const V = '?v=1', DIR = 'r1223av/av_';
  const B = () => (typeof battle !== 'undefined' && battle) || null;
  const isYws = u => u && (u._yws || (u._mkP && /^yinwushe_f/.test(u._mkP[0] || '')));
  const isMz = u => u && (u._r654 || u._mk === 'tw_miaozhu' || (u._mkP && /miaozhu|shanshen/.test(u._mkP.join(','))));

  // ---------- 头像图 ----------
  const AV = {};
  const av = k => { let im = AV[k]; if (!im) { im = AV[k] = new Image(); im.onerror = () => { im._bad = 1; }; im.src = DIR + k + '.webp' + V; }
    if (im.__q && window.IMG_GUARD && IMG_GUARD.bump) try { IMG_GUARD.bump(im); } catch (e) {}
    return im.complete && im.naturalWidth ? im : null; };

  // ---------- 认首领 + 形态 → 头像名 ----------
  const YW = { boar: 'boar', wolf: 'wolf', leopard: 'leopard', spider: 'spider', treant: 'treant', rhino: 'rhino', xingwolf: 'xingwolf',
    chuanshanjia: 'chuanshanjia', songxiao: 'laosongxiao', r427_xinmo: 'xinmo', r427_huwei19: 'huwei19' };
  const R850 = { r850_e0: 'tieji', r850_e1: 'xueban', r850_e2: 'qingwu', r850_e3: 'hujiaowang_p1', r850_e4: 'hujiaowang_p2', r850_e5: 'hujiaowang_p3' };
  // [名字正则, 战斗图 key 正则, 头像名]（按顺序，先中先用）
  const RULES = [
    [/周虎|^黑风寨主/, /^e_zhouhu/, 'zhouhu'], [/方烈/, /^e_fanglie/, 'fanglie'], [/温既白/, /^e_wenjibai/, 'wenjibai'],
    [/炼魂谷长老.*引魂/, /^e_elder2/, 'elder2'], [/炼魂谷长老/, /^e_elder$/, 'elder'], [/邪修弟子/, null, 'dizi'],
    [/行商/, null, 'lhg_anzhuang'], [/挑夫/, null, 'shiling_anzhuang'], [/庄家/, null, 'dealer'], [/执事/, null, 'zhishi'], [/接引使/, null, 'jieyinshi'],
    [/雷大勇|雷老七/, null, 'lei'], [/炼魂谷头目/, /^e_xxboss/, 'toumu'], [/蒙面/, null, 'mask'], [/赵师弟/, /^b_zhao/, 'zhao'],
    [/岩甲龙犀/, null, 'yanjialongxi'], [/铁鳞魔虎/, /^e_tiger/, 'tiger'], [/赤焰魔狮/, /^e_ly_lion/, 'lion'], [/银翼天鹏/, /^e_ly_roc/, 'roc'],
    [/灰衣男魂/, /^e_yyq_m/, 'ghostm'], [/紫衣女魂/, /^e_yyq_f/, 'ghostf'], [/心魔/, null, 'xinmo'], [/虎卫十九/, null, 'huwei19'],
    [/铁脊/, null, 'tieji'], [/血斑/, null, 'xueban'], [/青雾/, null, 'qingwu'], [/虎蛟王/, null, 'hujiaowang_p1'],
    [/荆棘妖姬/, /^e_treant/, 'treant_trial'], [/尸傀/, /^e_corpse/, 'corpse'], [/炼魂谷邪修/, /^e_xiexiu/, 'xie'],
    [/烈焰妖豹/, /^e_leopard/, 'leopard_story'], [/黑甲犀/, /^e_rhino/, 'yanjialongxi'],
  ];
  function pick(e) {
    if (!e) return null; if (isYws(e)) return '-';
    const n = String(e.name || ''), k = String(e.key || '');
    const T = e._tw;
    if (T && typeof T === 'object') { const tn = String(T.name || '') + n;
      if (/绛蘅/.test(tn) || T.n === 1) return e._p3 ? (e._weak ? 'jiangheng_wilt' : 'jiangheng_p3') : e._ph2 ? 'jiangheng_huazhong' : 'jiangheng';
      if (/玄锋/.test(tn)) return e._p3 ? 'xuanfeng_sha' : e._bh ? 'xuanfeng_bh2' : e._ph2 ? 'xuanfeng_baihu' : 'xuanfeng';
      if (/霁月/.test(tn)) return e._ph2 ? 'jiyue_dragon' : 'jiyue';
      if (/焚羽/.test(tn)) return e._ph2 ? 'fenyu_phoenix' : 'fenyu'; }
    if (isMz(e)) { let f = 0; try { f = (e._r654s && e._r654s.form) || 0; } catch (er) {} return f ? 'shanshen' : 'miaozhu'; }
    if (/^寒蛟/.test(n)) { const half = e.hp < e.maxhp * .5; return /受制/.test(n) ? (half ? 'hanjiao_bound' : 'hanjiao_seal') : (half ? 'hanjiao_rage' : 'hanjiao'); }
    if (R850[k]) return R850[k];
    if (k === 'e_mozu2' || e.trueForm) return 'mozu_true'; if (k === 'e_mozu' || /魔族|神秘高手/.test(n)) return 'mozu_cloak';
    const y = e._yw; if (y && typeof y === 'object' && y.id && YW[y.id]) return YW[y.id];
    for (const [rn, rk, a] of RULES) if (rn.test(n) || (rk && rk.test(k))) return a;
    return null; }

  // ---------- 兜底：对照表里没有的首领，从战斗图裁脸 ----------
  const AUTO = {}, MISS = window.R1223_MISS = {};
  function srcOf(e) { try { const im = typeof IMG !== 'undefined' && IMG[e.key]; if (im && (im.naturalWidth || im.width) > 40) return im; } catch (er) {} return null; }
  const bgC = q => { const bg = q.createRadialGradient(80, 70, 10, 80, 80, 90); bg.addColorStop(0, '#4a3240'); bg.addColorStop(1, '#140a10'); q.fillStyle = bg; q.fillRect(0, 0, 160, 160); };
  // 先找它的对话立绘（MEDAL_FACE 记着脸在立绘里的位置，同对话框小圆头像那套）
  function fromPortrait(e) { try { const nm = String(e.name || '').replace(/\s*Lv\d+$/, '').replace(/（.*$/, '');
      const sp = typeof SPEAKERS !== 'undefined' && SPEAKERS[nm], key = e.portrait || (sp && sp.p); const im = key && typeof IMG !== 'undefined' && IMG[key];
      if (!im || !(im.naturalWidth || im.width)) return null; const F = (typeof MEDAL_FACE !== 'undefined' && MEDAL_FACE[key]) || {}, w = im.naturalWidth || im.width, h = im.naturalHeight || im.height;
      const side = w * (F.span || .42), cx = w * (F.fx ?? .5), cy = h * (F.fy ?? .2); const c = document.createElement('canvas'); c.width = c.height = 160; const q = c.getContext('2d'); bgC(q);
      q.drawImage(im, cx - side / 2, cy - side / 2, side, side, 0, 0, 160, 160); return c; } catch (er) { return null; } }
  function autoFace(e) { const id = String(e.key || '') + '|' + String(e.name || '').replace(/\s*Lv\d+$/, ''); let c = AUTO[id];
    if (c !== undefined) return c || null; MISS[id] = 1;
    const pc = fromPortrait(e); if (pc) return AUTO[id] = pc;
    const im = srcOf(e); if (!im) { AUTO[id] = null; setTimeout(() => { if (AUTO[id] === null) delete AUTO[id]; }, 1500); return null; }
    try { const w = im.naturalWidth || im.width, h = im.naturalHeight || im.height, k = Math.min(1, 300 / h), sw = Math.max(1, Math.round(w * k)), sh = Math.max(1, Math.round(h * k));
      const t = document.createElement('canvas'); t.width = sw; t.height = sh; const g = t.getContext('2d'); g.drawImage(im, 0, 0, sw, sh);
      const d = g.getImageData(0, 0, sw, sh).data, A = (x, y) => d[(y * sw + x) * 4 + 3] > 110;
      let top = -1, bot = -1; for (let y = 0; y < sh && top < 0; y++) { let c2 = 0; for (let x = 0; x < sw; x++) if (A(x, y)) c2++; if (c2 >= 3) top = y; }
      for (let y = sh - 1; y >= 0 && bot < 0; y--) { let c2 = 0; for (let x = 0; x < sw; x++) if (A(x, y)) c2++; if (c2 >= 3) bot = y; }
      if (top < 0) throw 0; const fh = Math.max(20, bot - top);
      // 半身像：取整个身形不透明像素的横向中位数作中线，从头顶往下截身高 36% 的正方形（头一定在里面；刀、幡挡不住）
      const cols = new Array(sw).fill(0); for (let y = top; y <= bot; y++) for (let x = 0; x < sw; x++) if (A(x, y)) cols[x]++;
      const tot = cols.reduce((p2, v) => p2 + v, 0); let acc = 0, cx = sw / 2; for (let x = 0; x < sw; x++) { acc += cols[x]; if (acc >= tot / 2) { cx = x; break; } }
      const side = Math.max(24, fh * .36), cy = top + side * .5;
      c = document.createElement('canvas'); c.width = c.height = 160; const q = c.getContext('2d');
      bgC(q);
      q.drawImage(t, cx - side / 2, cy - side / 2, side, side, 0, 0, 160, 160); AUTO[id] = c; return c; } catch (er) { AUTO[id] = false; return null; } }

  const faceOf = e => { const k = pick(e); if (k === '-') return { skip: 1 }; if (k) { const im = av(k); return { im, k }; } return { im: autoFace(e), k: 'auto' }; };

  // ---------- 圆头像 + 金边（照 r687） ----------
  function drawFace(im, di, cx, cy, r) { ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 8; ctx.fillStyle = '#1a0e14'; ctx.beginPath(); ctx.arc(cx, cy, r + 3, 0, 7); ctx.fill(); ctx.shadowBlur = 0;
    if (im) { ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip(); di.call(ctx, im, cx - r, cy - r, r * 2, r * 2); ctx.restore(); }
    const g = ctx.createLinearGradient(0, cy - r, 0, cy + r); g.addColorStop(0, '#fff0b8'); g.addColorStop(.5, '#c9a35a'); g.addColorStop(1, '#7a5418');
    ctx.strokeStyle = g; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, r + 1, 0, 7); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,240,190,.7)'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, r - 3, 0, 7); ctx.stroke();
    ctx.strokeStyle = '#5a3a10'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, r + 4.5, 0, 7); ctx.stroke(); ctx.restore(); }

  // 名牌这一帧是给谁画的：r370 画 battle._yw（妖王 / 塔主）；没有妖王时 r375 画血最厚的首领（同 r375 mainBoss）
  const mainBoss = b => { let best = null; for (const u of (b && b.enemies) || []) if (u && u.alive && u.boss && !u._yw && !u.eye && (!best || (u.maxhp || 0) > (best.maxhp || 0))) best = u; return best; };
  const subj = () => { const b = B(); if (!b) return null; return b._yw ? (b._yw.alive ? b._yw : null) : mainBoss(b); };

  // ---------- ① boss_plate：画名牌那一笔（680×96 本地坐标）换成「去掉左头 + 圆头像」 ----------
  let busy = 0, TW = null, last = null;
  const di0 = ctx.drawImage;
  ctx.drawImage = function (im) {
    if (!busy && im && arguments.length === 5) { try {
      if (TW) { if (arguments[1] === 26 && arguments[2] === 11 && arguments[3] === 98) return; }   // 万妖塔血条的纹章：先不画，血条画完盖头像
      else { const pl = window.R370_ART && R370_ART('boss_plate');
        if (pl && im === pl && arguments[3] === 680 && arguments[4] === 96) { const e = subj(), F = e && faceOf(e);
          if (F && !F.skip) { busy = 1; try { const x = arguments[1], y = arguments[2]; ctx.save(); ctx.translate(x, y);
              di0.call(this, pl, 244, 0, pl.width - 244, pl.height, 122, 0, 680 - 122, 96); drawFace(F.im, di0, 66, 48, 44); ctx.restore(); last = { e: e.name, k: F.k, ok: !!F.im }; } finally { busy = 0; } return; } } } } catch (er) { busy = 0; } }
    return di0.apply(this, arguments); };
  if (ctx.drawImage === di0) console.warn('R1223AV: drawImage hook failed');

  // ---------- ② 万妖塔首领血条（r482 twbar）：左端纹章换成头像（纹章圆心 75,60 半径约 48） ----------
  function hookTw() { const f0 = window.R482_TWBAR; if (typeof f0 !== 'function' || f0.__r1223) return !!f0;
    const f = function (e) { const F = e && faceOf(e); if (!F || F.skip) return f0.apply(this, arguments);
      let m = null; const tr = ctx.drawImage, own = Object.getOwnPropertyDescriptor(ctx, 'drawImage');
      TW = 1; ctx.drawImage = function () { if (!m) try { m = ctx.getTransform(); } catch (er) {} return tr.apply(this, arguments); };
      let r; try { r = f0.apply(this, arguments); } finally { TW = null; if (own) Object.defineProperty(ctx, 'drawImage', own); else delete ctx.drawImage; }
      if (r && m) { busy = 1; try { ctx.save(); ctx.setTransform(m); drawFace(F.im, di0, 75, 60, 44); ctx.restore(); last = { e: e.name, k: F.k, ok: !!F.im, tw: 1 }; } finally { busy = 0; } }
      return r; };
    f.__r1223 = 1; window.R482_TWBAR = f; return true; }
  { let k = 0; const iv = setInterval(() => { if (hookTw() || ++k > 120) clearInterval(iv); }, 500); hookTw(); }

  window.R1223AV = { pick, faceOf, av, get last() { return last; }, miss: MISS, RULES, YW };
})();
