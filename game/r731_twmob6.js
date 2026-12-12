// ================= R731 · 六层小怪新战斗素材：铜灯俑（Codex R728B）+ 执戈阴兵 v3（Codex R728）——只进测试版 =================
// 素材：Codex交付/R728B_铜灯俑/定稿（第3批图集拆格）→ r731/dy/；Codex交付/R728_六层小怪华丽化/定稿 → r731/yb/（按游戏显示大小缩好；光层黑底 jpg、lighter 叠加）。
//   铜灯俑：本体按 350 显示（铜身反光已烘进本体）；灯芯 / 灯口罩环 / 飞行火环 / 罩身灯笼 / 余焰 / 爆开 / 续烧 / 普攻火弹 / 命中 九套光层按 Codex 播放.json 的时间轴、挂点、飞行曲线播。
//   执戈阴兵：本体 1:1；身后冥火 + 盔与戈光合成一张（冥火按本体透明度遮掉），本体之后 lighter；戈影按「当帧戈尖 → 目标胸口」旋转等比贴；命中光挂目标胸口 / 脚底；推进霜裂 / 冥火横扫按施法者位移平移。
// 出手：两只都由这里接管（e.ai），每三手放一次招牌技（同 r461 规矩）：铜灯俑「长明引魂」、执戈阴兵「阴戈破阵」，出招时屏幕中间亮招名（R370_H.big，同 r461 / r370）。
//   伤害照素材命中帧结算：铜灯俑普攻 38 帧；长明引魂 61 帧命中 + 76 / 84 / 90 三次灼烧；阴兵普攻 19 帧；阴戈破阵三刺打主目标（33 / 41 / 48），横扫按站位打全队（61 / 63 / 65）。
// 画：这两只的本体由这里画（r627 的旧模型不画，原链照跑血条 / 名字 / 五行徽记）。
// 测试：window.R731M.force = 'skill' → 下一手放招牌技；R731M.OFF = true → 关掉（回到 r627 旧模型）。
(function () {
  if (window.R731M || typeof drawUnit !== 'function' || typeof enemyAct !== 'function') return;
  const V = '?v=1', FPS = 24, nowS = () => performance.now() / 1000, p3 = n => String(n).padStart(3, '0');
  const B = () => (typeof battle !== 'undefined' && battle) || null;
  const IM = {}; const img = (p, mk = true) => { let im = IM[p]; if (!im && mk) { im = IM[p] = new Image(); im.decoding = 'async'; im.src = 'r731/' + p + V; } return im && im.complete && im.naturalWidth ? im : null; };
  let DY = null, YB = null;
  fetch('r731/dy/meta.json' + V).then(r => r.json()).then(j => { DY = j; }).catch(() => {});
  fetch('r731/yb/meta.json' + V).then(r => r.json()).then(j => { YB = j; }).catch(() => {});
  const KIND = u => { if (!u || u.side !== 'enemy' || R731M.OFF) return null; const k = u._mk || String(u.key || '').replace(/^e_/, ''); return k === 'tw_dengyong' && DY ? 'dy' : k === 'tw_yinbing' && YB ? 'yb' : null; };
  const WXK = { dy: 'huo', yb: 'shui' }, NAME = { dy: '长明引魂', yb: '阴戈破阵' };
  const heroes = b => (b.heroes || [b.P]).filter(u => u && u.alive);
  const feet = u => [u.x + (u.ox || 0), u.y + (u.oy || 0)];
  const chest = (u, r) => [u.x + (u.ox || 0), Math.round(u.y + (u.oy || 0) - (u.h || 230) * r)];
  const REVIEW = [[975, 615], [1115, 490], [1180, 640]];   // Codex 审看站位：叶孤星 / 云霆 / 林雪
  const slotOrder = b => { const hs = heroes(b), out = []; for (const f of REVIEW) { let bi = null, bd = 1e9; for (const h of hs) { if (out.includes(h)) continue; const d = Math.hypot(h.x - f[0], h.y - f[1]); if (d < bd) { bd = d; bi = h; } } if (bi) out.push(bi); } return out; };

  // ---------- 预载 ----------
  const PRE = {};
  function wantDY() { const L = []; for (const a in DY.acts) for (let i = 0; i < DY.acts[a].n; i++) L.push('dy/b/' + a + '/' + p3(i) + '.webp'); for (const k in DY.seq) for (let i = 0; i < DY.seq[k].n; i++) L.push('dy/l/' + k + '/' + p3(i) + '.jpg'); return L; }
  function wantYB() { const L = []; for (const c in YB.clips) { const C = YB.clips[c]; for (let i = 0; i < C.n; i++) { L.push('yb/' + c + '/b/' + p3(i) + '.webp'); L.push('yb/' + c + '/l/' + p3(i) + '.jpg'); } for (const e of C.extra) for (let i = 0; i < e.n; i++) L.push('yb/' + e.dir + '/' + p3(i) + '.jpg'); } return L; }
  function preload(kind) { if (PRE[kind]) return; PRE[kind] = 1; for (const p of (kind === 'dy' ? wantDY() : wantYB())) img(p); }
  const pending = kind => (kind === 'dy' ? wantDY() : wantYB()).filter(p => !img(p)).length;

  // ---------- 状态 ----------
  const ST = u => u._r731 || (u._r731 = { clip: 'idle', t0: nowS() - Math.random() * 2, last: null });
  const play = (u, clip) => { const s = ST(u); s.clip = clip; s.t0 = nowS(); };
  const FXL = [];   // 进行中的光层：{ kind, u, clip, t0, tgt, sweep }

  // ---------- 铜灯俑 ----------
  const DYCLIP = { idle: 'idle', attack: 'attack', skill: 'spell', hit: 'hurt', death: 'death' };
  function dyFrame(u) { const s = ST(u), a = DYCLIP[s.clip] || 'idle', A = DY.acts[a]; let f = Math.floor((nowS() - s.t0) * FPS + 1e-6);
    if (a === 'idle') return { a, f: ((f % A.n) + A.n) % A.n };
    if (a === 'death') return { a, f: Math.min(A.n - 1, Math.max(0, f)) };
    if (f >= A.n) { s.clip = 'idle'; s.t0 = s.t0 + A.n / FPS; return { a: 'idle', f: ((Math.floor((nowS() - s.t0) * FPS) % 24) + 24) % 24 }; }
    return { a, f: Math.max(0, f) }; }
  const mouthAt = (u, a, f) => { const m = DY.acts[a].mouth[Math.min(f, DY.acts[a].n - 1)], [x, y] = feet(u); return [x + m[0], y + m[1]]; };
  function seqDraw(k, i, x, y, a = 1, anc) { const Q = DY.seq[k]; if (!Q || i < 0 || i >= Q.n) return; const im = img('dy/l/' + k + '/' + p3(i) + '.jpg'); if (!im) return;
    const an = anc || (Q.anchorPF ? Q.anchorPF[i] : Q.anchor); ctx.save(); ctx.globalCompositeOperation = Q.blend === 'screen' ? 'screen' : 'lighter'; ctx.globalAlpha *= a; ctx.drawImage(im, x - an[0], y - an[1], Q.size, Q.size); ctx.restore(); }
  function dyBody(u) { const { a, f } = dyFrame(u), A = DY.acts[a]; let im = img('dy/b/' + a + '/' + p3(f) + '.webp'); const s = ST(u);
    if (im) s.last = { im, a }; else if (s.last) im = s.last.im; if (!im) return false; const bx = (s.last && s.last.a) || a, box = DY.acts[bx].box, [x, y] = feet(u);
    ctx.save(); if (u.hurt > .5) ctx.filter = 'brightness(1.6)'; ctx.drawImage(im, x + box[0], y + box[1], box[2], box[3]); ctx.restore();
    // 灯芯（随本体）：各动作的可见段
    const L = A.layers.find(l => l.sequence === 'wick'); if (L && L.visibleBodyFrameRanges.some(([p, q]) => f >= p && f < q)) { const [mx, my] = mouthAt(u, a, f); seqDraw('wick', f % 24, mx + L.offsetScreenPx[0], my + L.offsetScreenPx[1]); }
    return true; }
  const ease = { 'power1.13': u => Math.pow(u, 1.13), mixedSmoothstep: u => .24 * u + .76 * u * u * (3 - 2 * u) };
  function irisOf(F) { const P = F.tgt, D = DY.space.descendIrisAtFrameZero, s = DY.space.descendScale, an = DY.seq.descend.anchor, [x, y] = feet(P);
    return [x + D.irisPxInCel[0] * s - an[0], y - D.hoverPx + D.irisPxInCel[1] * s - an[1]]; }
  function dyFx(F) { const A = DY.acts[F.clip], t = Math.floor((nowS() - F.t0) * FPS + 1e-6); if (t >= A.tl) return false; const P = F.tgt;
    for (const L of A.layers) { if (L.sequence === 'wick') continue; const i = t - L.startFrame; if (i < 0 || i >= L.frameCount) continue; let x, y;
      if (L.attachTo === 'casterLampMouth') [x, y] = mouthAt(F.u, F.clip, Math.min(t, A.n - 1));
      else if (L.attachTo === 'targetFeet') { [x, y] = feet(P); if (L.hoverKeyframesPx) { const K = L.hoverKeyframesPx; let h = 0; for (let j = 0; j < K.length - 1; j++) if (i >= K[j][0] && i <= K[j + 1][0]) h = K[j][1] + (K[j + 1][1] - K[j][1]) * (i - K[j][0]) / (K[j + 1][0] - K[j][0]); y -= h; } }
      else if (L.attachTo === 'targetChest') { [x, y] = chest(P, -DY.space.targetChest.yOffsetInTargetHeight); }
      else if (L.attachTo === 'descendIrisAtFrameZero') [x, y] = irisOf(F);
      else if (L.attachTo === 'flight') { const fr = L.path.from, m = mouthAt(F.u, F.clip, fr.bodyFrame), p0 = [m[0] + fr.offsetScreenPx[0], m[1] + fr.offsetScreenPx[1]];
        let p1; if (L.path.to.attachTo === 'descendIrisAtFrameZero') p1 = irisOf(F); else { p1 = chest(P, -DY.space.targetChest.yOffsetInTargetHeight); const o = L.path.to.offsetScreenPx || [0, 0]; p1 = [p1[0] + o[0], p1[1] + o[1]]; }
        const uu = Math.max(0, Math.min(1, i / (L.frameCount - 1))), q = ease[L.path.progress](uu); x = p0[0] + (p1[0] - p0[0]) * q; y = p0[1] + (p1[1] - p0[1]) * q - L.path.arcLiftPx * Math.sin(Math.PI * q); }
      if (x == null) continue; if (L.offsetScreenPx && L.attachTo !== 'flight') { x += L.offsetScreenPx[0]; y += L.offsetScreenPx[1]; }
      seqDraw(L.sequence, i, x, y); }
    return true; }

  // ---------- 执戈阴兵 ----------
  const YBCLIP = { idle: 'i', attack: 'a', skill: 's', hit: 'h', death: 'd' };
  function ybFrame(u) { const s = ST(u), c = YBCLIP[s.clip] || 'i', C = YB.clips[c]; let f = Math.floor((nowS() - s.t0) * FPS + 1e-6);
    if (c === 'i') return { c, f: ((f % C.n) + C.n) % C.n };
    if (c === 'd') return { c, f: Math.min(C.n - 1, Math.max(0, f)) };
    if (f >= C.n) { s.clip = 'idle'; s.t0 = s.t0 + C.n / FPS; return { c: 'i', f: ((Math.floor((nowS() - s.t0) * FPS) % 32) + 32) % 32 }; }   // 收势：待机接着播（Codex：沿用待机前 3 帧再接第 4 帧，等同从 0 起）
    return { c, f: Math.max(0, f) }; }
  function ybBody(u) { const { c, f } = ybFrame(u), C = YB.clips[c], s = ST(u), [x, y] = feet(u);
    let im = img('yb/' + c + '/b/' + p3(f) + '.webp'), li = img('yb/' + c + '/l/' + p3(f) + '.jpg'), bc = c;
    if (im && li) s.last = { im, li, c }; else if (s.last) { ({ im, li } = s.last); bc = s.last.c; } if (!im) return false; const CC = YB.clips[bc];
    ctx.save(); if (u.hurt > .5) ctx.filter = 'brightness(1.5)'; ctx.drawImage(im, x + CC.body[0], y + CC.body[1], CC.body[2], CC.body[3]); ctx.restore();
    if (li) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(li, x + CC.light[0], y + CC.light[1], CC.light[2], CC.light[3]); ctx.restore(); }
    void C; return true; }
  function ybFx(F) { const C = YB.clips[F.clip], t = Math.floor((nowS() - F.t0) * FPS + 1e-6) + 1; if (t > C.play + 20) return false;   // 帧号从 1 起
    const [cx, cy] = feet(F.u), R = YB.review.casterFeet;
    for (const e of C.extra) { const i = t - e.start; if (i < 0 || i >= e.n) continue; const im = img('yb/' + e.dir + '/' + p3(i) + '.jpg'); if (!im) continue;
      ctx.save(); ctx.globalCompositeOperation = 'lighter';
      if (e.type === 'bladeToTargetChest') { const P = F.tgt; if (!P) { ctx.restore(); continue; } const ia = e.ia[i], cb = e.cb[i], bx = cx + cb[0], by = cy + cb[1], last = e.ia[e.n - 1];
        const base = [e.tip[0] - last[0], e.tip[1] - last[1]], [tx, ty] = chest(P, e.chest), tv = [tx - bx, ty - by];
        const ang = Math.atan2(tv[1], tv[0]) - Math.atan2(base[1], base[0]), sc = Math.hypot(tv[0], tv[1]) / Math.max(1, Math.hypot(base[0], base[1]));
        ctx.translate(bx, by); ctx.rotate(ang); ctx.scale(sc, sc); ctx.drawImage(im, -ia[0], -ia[1], e.size[0], e.size[1]); }
      else if (e.type === 'battlefieldCanvas') { ctx.drawImage(im, e.pt[0] + e.box[0] + cx - R[0], e.pt[1] + e.box[1] + cy - R[1], e.box[2], e.box[3]); }
      else { const P = e.target && e.target.kind === 'sweepTarget' ? F.sweep[e.target.slot] : F.tgt; if (P) { const [x, y] = e.type === 'targetChest' ? chest(P, e.chest || .61) : feet(P); ctx.drawImage(im, x + e.box[0], y + e.box[1], e.box[2], e.box[3]); } }
      ctx.restore(); }
    return true; }

  // ---------- 画 ----------
  drawUnit = (orig => function (u) { const k = KIND(u); if (!k) return orig.apply(this, arguments);
    preload(k); if (u._wx === undefined) u._wx = WXK[k];
    const s = ST(u); if (!u.alive && !s.dead) { s.dead = 1; play(u, 'death'); } if (u.alive) { s.dead = 0; if (u.hurt > .6 && s.clip === 'idle') play(u, 'hit'); }
    const dt = !u.alive ? nowS() - s.t0 : 0, D = k === 'dy' ? DY.acts.death.n : YB.clips.d.n; if (!u.alive && dt > D / FPS + .1) return;   // 消散播完隐藏
    const key = u.key, mk = u._mk; if (u.alive) { u.key = '__r627m_none'; u._mk = null; try { orig.apply(this, arguments); } finally { u.key = key; u._mk = mk; } }
    if (!(k === 'dy' ? dyBody(u) : ybBody(u)) && u.alive) { /* 素材还没到：先空着（血条已画） */ } })(drawUnit);
  if (typeof drawFx === 'function') drawFx = (orig => function (layer) { const r = orig.apply(this, arguments);
    try { if ((layer || 0) === 1 && FXL.length) { const b = B(); for (let i = FXL.length - 1; i >= 0; i--) { const F = FXL[i]; if (F.b !== b || !(F.kind === 'dy' ? dyFx(F) : ybFx(F))) FXL.splice(i, 1); } } } catch (er) { console.warn('R731M fx', er); }
    return r; })(drawFx);

  // ---------- 出手 ----------
  const sleepF = async t => { while (nowS() < t) await nextFrame(); };
  function hurt(e, P, mult) { if (!P || !P.alive) return; let { d, crit } = dmgCalc(e, P, mult, .08);
    if (P.buffs && P.buffs.def) { d = Math.round(d * .4); delete P.buffs.def; floatText(P.x, P.y - P.h - 10, '格挡', '#9fd3ff', 36); } else if (P.buffs && P.buffs.shield) { d = Math.round(d * .5); P.buffs.shield--; if (!P.buffs.shield) delete P.buffs.shield; }
    applyDamage(P, d, crit); try { if (typeof playSnd === 'function') playSnd('sfx_hurt', .6); } catch (er) {} }
  const H = () => window.R370_H;
  async function act(e, b) { const k = KIND(e); if (!k) return false; const hs = heroes(b); if (!hs.length) return true;
    for (let t0 = nowS(); pending(k) && nowS() - t0 < 3;) await nextFrame();   // 素材到齐再出手（最多等 3 秒）
    e._r731n = (e._r731n || 0) + 1; const sk = R731M.force ? R731M.force === 'skill' : e._r731n % 3 === 0; R731M.force = null;
    const P = hs[Math.floor(Math.random() * hs.length)], t0 = nowS() + .5 / FPS, clip = sk ? 'skill' : 'attack';
    play(e, clip); ST(e).t0 = t0; e.pose = 'cast';
    const F = { kind: k, u: e, b, t0, tgt: P, sweep: slotOrder(b) };
    if (k === 'dy') { F.clip = sk ? 'spell' : 'attack'; } else { F.clip = sk ? 's' : 'a'; }
    FXL.push(F); R731M.LOG.push([k, clip, P.name]);
    if (sk) { try { if (H() && H().big) H().big(NAME[k], '#ffb04a', 64); else floatText(W / 2, 300, NAME[k], '#ffb04a', 64, 1.5, BRUSH); } catch (er) {} try { playSnd('sfx_charge', .6); } catch (er) {} }
    else { try { playSnd(k === 'dy' ? 'magic' : 'slash', .5); } catch (er) {} }
    // 命中表：[帧（从 t0 起算的秒）, 目标, 倍数]
    const T = []; const at = f => t0 + f / FPS;
    if (k === 'dy') { if (sk) { T.push([at(61), P, 1.25, 1]); for (const f of [76, 84, 90]) T.push([at(f), P, .15, 0, '灼烧']); } else T.push([at(38), P, 1, 1]); }
    else { if (sk) { for (const f of [33, 41, 48]) T.push([at(f - 1), P, .42, 1]); [61, 63, 65].forEach((f, i) => { const Q = F.sweep[i]; if (Q) T.push([at(f - 1), Q, .55, 1]); }); } else T.push([at(19 - 1), P, 1, 1]); }
    for (const [t, Q, m, big, tag] of T) { await sleepF(t); if (B() !== b || !e.alive) break; if (!Q.alive) continue; hurt(e, Q, m); if (tag) floatText(Q.x, Q.y - Q.h - 30, tag, '#ff8a3a', 30); S.shake = Math.max(S.shake || 0, big ? (sk ? 12 : 8) : 4); if (big) try { playSnd('sfx_boom', .45); } catch (er) {} }
    const end = k === 'dy' ? DY.acts[F.clip].n : YB.clips[F.clip].n; await sleepF(t0 + end / FPS); e.pose = null; await sleep(150); return true; }
  enemyAct = (orig => async function (e) { try { if (e && KIND(e) && !(e.ai && e.ai.__r731)) { const w = async (en, bb) => act(en, bb || B()); w.__r731 = 1; e.ai = w; } } catch (er) {}
    return orig.apply(this, arguments); })(enemyAct);
  const R731M = window.R731M = { OFF: false, force: null, LOG: [], DY: () => DY, YB: () => YB, pending, preload, FXL };
})();
