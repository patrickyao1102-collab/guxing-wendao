// R840 仅接管玄天城行人和临时入场者。沿用原有路线、人物图集、图层与脚点。
(() => {
  const sheets = window.R840Sheets;
  if (!sheets || typeof drawActorT !== 'function') return;
  const city = () => /^(?:xt_|ml_|dx_|dh_(?:zheng|song|fang|xie|tang)(?:_|$)|qy_(?:tavern|inn_room_[ab])$)/.test(world.mapName);
  const states = new WeakMap();
  const four = (image, scale, foot = 232) => ({ image, scale, foot, width: 160, height: 240, cols: 7, rows: 3, ms: 125 });
  const eight = (image, scale, ms) => ({ image, scale, foot: 232, width: 224, height: 240, cols: 9, rows: 5, ms });
  const direct = image => ({ image, scale: .5, foot: 464, width: 320, height: 480, cols: 4, rows: 4, ms: 160 });
  const request = token => window.IMG_GUARD?.bumpMatch?.([token]);
  function sheet(a) {
    const n = a.npc;
    if (a._r341) {
      const k = a._r341 + '_walk';
      request('r341/' + k + '.webp');
      return direct(() => sheets.memory?.[k]);
    }
    if (n._r336) {
      request('r336/' + n._r336 + '_walk.webp');
      return direct(() => sheets.brothers?.[n._r336]);
    }
    if (n.r66) {
      const k = n.r66.replace(/^visitor_/, '');
      // R649 原本只在天剑集市放行。只催当前角色，不预载全套。
      window.R256?.request?.(k);
      request('r253w/' + k + '.webp' + (/^(daniu|zhaopopo|laoqiaofu)$/.test(k) ? '?v=2' : ''));   // 12-24 Codex R1089 重画
      return eight(() => window.R256?.IM[k], () => R256.SC[k], 160);
    }
    if (n.w9) {
      const im = window.R295?.walk(n.w9);
      request('r295/w_' + n.w9 + '.webp');
      return eight(() => im, 116 / 220, 150);
    }
    // 专属站姿不能借用 cx 占位角色的走路图。
    if (n.pose295 || n.r371 || n.hx || n.cx2 || n._r262) return null;
    const role = window.R221?.WALK[n.name];
    if (role) {
      request('r221/' + role + '.webp');
      // 阿顺脚底 232，另四人的实画鞋底在 229～230。
      return four(() => R221.IMGS[role], R221.M[role].s, role === 'ashun_walk' ? 232 : 229);
    }
    if (n.ws) {
      request('r246/ws_' + n.ws + '.webp');
      return four(() => sheets.tea?.[n.ws], .5);
    }
    // 跨图借用的弟子有时只在 key 上登记了行走图。
    const k = n.cx || (n.key === 'c_d3' ? 'disciple_f' : n.key === 'c_d1' ? 'disciple_m' : null);
    if (k === 'disciple_m' || k === 'disciple_f') {
      const id = k === 'disciple_m' ? 'wk_r118_m' : 'wk_r118_f';
      request(id + '.webp');
      return four(() => IMG[id], k === 'disciple_m' ? .525 : .514);
    }
    if (Object.hasOwn(sheets.scale, k)) return four(() => sheets.get(k), sheets.scale[k]);
    return null;
  }
  function state(a) {
    if (!states.has(a)) {
      const spec = sheet(a);
      states.set(a, spec && { spec, x: a.x, y: a.y, face: a.face || a.npc?.face || 'down' });
    }
    return states.get(a);
  }
  function ready(a) {
    if (!city()) return true;
    const s = state(a);
    if (!s || s.im) return !!s;
    const d = s.spec, im = d.image();
    if (!im || im.naturalWidth !== d.cols * d.width || im.naturalHeight !== d.rows * d.height) return false;
    s.im = im;
    s.scale = typeof d.scale === 'function' ? d.scale() : d.scale;
    return true;
  }
  // 临时演员没有 home。按本段终点给出首帧方向，换图或图集不可用时不移动。
  const move = moveActor;
  moveActor = function (a, x, y) {
    if ((!a.npc && !a._r341) || a === world.player || !city()) return move.apply(this, arguments);
    return walk.apply(this, arguments);
  };
  async function walk(a, x, y) {
    const s = state(a);
    if (!s || s.failed || (x === a.x && y === a.y)) return;
    if (!ready(a)) {
      const map = world.map, until = performance.now() + 1800;
      while (map === world.map && !ready(a) && performance.now() < until) await new Promise(r => setTimeout(r, 32));
      if (map !== world.map || !ready(a)) { s.failed = true; return; }
    }
    s.target = [x, y];
    try { return await move.apply(this, arguments); }
    finally { s.target = null; }
  }

  const dirs = ['right', 'downright', 'down', 'downleft', 'left', 'upleft', 'up', 'upright'];
  const row8 = [2, 1, 0, 1, 2, 3, 4, 3];
  const row4 = [2, 2, 0, 2, 2, 2, 1, 2];
  const rowDirect = [3, 3, 0, 2, 2, 2, 1, 3];
  function draw(a, s, now) {
    const d = s.spec, n = a.npc;
    // 对话框和菜单可能暂停更新却保留 moving。坐标没动时收步，同一帧重复绘制不重置。
    const moved = s.x !== a.x || s.y !== a.y || (now === s.last && s.walking);
    const walking = a.moving && !a.talking && (moved || !!s.target);
    s.last = now;
    const path = n?._walkin ? null : n?._r504w?.pts;
    const goal = s.target || (path && a._r504w && path[a._r504w.i]);
    const dx = goal ? goal[0] - a.x : a.tx != null ? a.tx - a.x : a.x - s.x;
    const dy = goal ? goal[1] - a.y : a.tx != null ? a.ty - a.y : a.y - s.y;
    if (walking && (dx || dy)) {
      s.face = d.rows === 5 ? dirs[(Math.round(Math.atan2(dy, dx) * 4 / Math.PI) + 8) % 8] : faceOf(dx, dy);
    } else if (!walking && (n?._walkin || d.rows === 4 || a._r1285) && a.face) s.face = a.face;   // R1285：街上行人停下时会左右看、说话时面向玩家
    s.x = a.x; s.y = a.y;
    if (walking && !s.walking) s.start = now;
    s.walking = walking;
    const i = dirs.indexOf(s.face.replace('_', ''));
    const rows = d.rows === 5 ? row8 : d.rows === 4 ? rowDirect : row4;
    const row = rows[i] ?? 0;
    const mirror = d.rows !== 4 && (i === 0 || i === 1 || i === 7);
    const step = walking ? Math.floor(Math.max(0, now - s.start) * 1000 / d.ms) : 0;
    let col = 0;
    if (d.rows === 4) col = walking ? step % 4 : 1;
    else if (walking) col = 1 + step % (d.cols - 1);
    const w = d.width, h = d.height, sc = s.scale;
    // 风筝小孩第 5 格右端夹进另一人的残片。按行裁掉，绝不把剩下的部分拉宽。
    const sw = n?.cx === 'kite_kid' && col === 5 ? [105, 111, 104][row] : w;
    ctx.save();
    ctx.globalAlpha *= a.alpha ?? 1;
    ctx.translate(a.x, a.y);
    ctx.fillStyle = 'rgba(0,0,0,.28)';
    ctx.beginPath(); ctx.ellipse(0, 0, 20, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.scale(mirror ? -sc : sc, sc);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(s.im, col * w, row * h, sw, h, -w / 2, -d.foot - (a.hop || 0) / sc, sw, h);
    ctx.restore();
  }
  const actor = drawActorT;
  drawActorT = function (a, now) {
    const n = a?.npc;
    const scripted = n?.scripted && (n.cx === 'disciple_m' || n.cx === 'wandering_blade' || n.cx === 'maid');
    const mobile = n && (a.home || n._r504w || n._walkin || scripted);
    if (a && !a.hidden && (mobile || states.has(a)) && city() && ready(a)) {
      return draw(a, states.get(a), now);
    }
    return actor.apply(this, arguments);
  };
  // 借来的剧情副本只接受入场路线，不能再由杂役逻辑驱动闲逛。
  window.R840Walk = { ready, visitor: a => a.npc._walkin && city() };
})();
