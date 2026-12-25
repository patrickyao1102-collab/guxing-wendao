// ================= R92 叶孤星新八向行走（Codex 最初四向版 + 斜下第4帧摆臂衔接，160ms）=================
// 五个方向各 8 帧 + 1 张停步：下 / 左下 / 左 / 左上 / 上；右、右下、右上用镜像。
// 每格 224×240，脚底在 (112,232)；人物倍率按 Codex 实测 0.44（绘制高度 95 时）。整帧统一 160ms，一轮 1.28 秒。
// 默认开；测试面板「叶孤星 · 新八向行走」可关掉换回原来的走路图。只换叶孤星，云霆、林雪不变。
(function () {
  const LOC = window.FORCE_LOCAL || /^(localhost|127\.0\.0\.1|appassets\.local)$|\.github\.io$/.test(location.hostname) || location.protocol === 'file:';
  // 11-03 Codex 又给五套换装各画了一套八向行走：跟着「换装」走，原版劲装用最早那套
  const SHEETS = { changfu: ['yegx_walk8', '5a332df968af88119ab41a77711c40e7'], xin: ['yegx_xin8', ''], orig: ['yegx_walk8', '5a332df968af88119ab41a77711c40e7'], baipao: ['yegx_walk8', '5a332df968af88119ab41a77711c40e7'],   // 作者 11-04：默认还是最初那套行走，新画的不要替换
    heiyao: ['yegx_w5_heiyao', 'dd079c113bc2776825f96148be355185'],
    jiaoling: ['yegx_w5_jiaoling', '2cdfe941cf6d1ff0475e81f67a528807'], guxing: [window.GX_RELEASE ? 'yegx_baijin8' : 'yegx_baijin9', ''], guxing0: ['yegx_baijin8', ''], tianjian: ['yegx_w5_tianjian', '0a1e05eb218f471964f1e0a1480f30c2'], d25: ['yegx_d25b', ''], d18: ['yegx_w5_d18', ''], d20: ['yegx_w5_d20', ''], d21: ['yegx_w5_d21', ''], d22: ['yegx_w5_d22', ''], d23: ['yegx_w5_d23', ''], d24: ['yegx_w5_d24', ''], d26: ['yegx_w5_d26', ''] };   // 12-22 东宫御龙（测试版）
  const PICS = {};
  const pic = k => { if (!PICS[k]) { const m = new Image(); m.ok = false; m.onload = () => { m.ok = true; }; m.src = LOC ? 'walk8/' + SHEETS[k][0] + '.webp?v=957' : '/_blob/' + SHEETS[k][1]; PICS[k] = m; } return PICS[k]; };
  const im0 = pic('orig'); let ok = false; im0.addEventListener('load', () => { ok = true; });
  // R771 本机试走。仅替换白袍的八向贴图，保留原八向和更早的 WalkLab 开关。
  const localMap = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname) || location.protocol === 'file:';
  const white = () => !window.YEGX_OUTFIT || ['orig', 'baipao'].includes(YEGX_OUTFIT.get());
  let useSongfeng = false, songfeng = null;
  // 12-25 作者：换装重新打开，白袍正蓝两个样子自由切换——常服（老版，开局穿）/ 云山（新版）。只换地图走路，立绘和打架共用；记在这一局的存档里
  window.YEGX_BP = { on: () => { try { return !window.GX_NO_OUTFIT && (!window.GX_CF || YEGX_OUTFIT.get() === 'baipao') && !!(S.hero && S.hero.bpYun); } catch (e) { return false; } },
    set: v => { try { S.hero.bpYun = v ? 1 : 0; } catch (e) {} if (v) pic('xin'); }, pic: v => v ? pic('xin') : im0 };
  const curIm = () => {
    if (white() && YEGX_BP.on()) { const m = pic('xin'); if (m.ok) return m; }
    if (white()) return useSongfeng && songfeng && songfeng.ok ? songfeng : im0;
    const id = YEGX_OUTFIT.get(), m = SHEETS[id] && pic(id);
    return m && m.ok ? m : im0;
  };
  window.WALK5 = { sheets: SHEETS, pic };
  let on = true, hits = 0; try { on = localStorage.getItem('walk8') !== '0'; } catch (e) {}
  if (localMap) {
    const pref = 'r771.songfeng03';
    try { const saved = localStorage.getItem(pref); if (saved !== null) useSongfeng = saved === '1'; } catch (_) {}
    songfeng = new Image();
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.id = 'r771-walk';
    toggle.title = '白袍正蓝 · 按 V 或点击切换松风 03 和旧版八向';
    const update = () => {
      const state = !white() ? '请换白袍正蓝' : !on ? '八向已关' : !useSongfeng ? '旧版八向' :
        songfeng.ok ? '松风 03' : songfeng.complete ? '加载失败 · 旧版' : '加载中';
      const label = 'V　' + state;
      if (toggle.textContent !== label) toggle.textContent = label;
    };
    songfeng.onload = () => { songfeng.ok = songfeng.naturalWidth === 2016 && songfeng.naturalHeight === 1200; update(); };
    songfeng.onerror = update;
    songfeng.src = 'walk8/yegx_songfeng03.webp';
    const change = () => {
      if (!white()) { if (typeof toast === 'function') toast('请先在换装中选择白袍正蓝', 1800); return; }
      if (on) useSongfeng = !useSongfeng;
      else { setOn(true); useSongfeng = true; }
      try { localStorage.setItem(pref, useSongfeng ? '1' : '0'); } catch (_) {}
      update();
      if (typeof toast === 'function') toast('叶孤星行走 · ' + toggle.textContent.slice(2), 1300);
    };
    window.addEventListener('keydown', e => {
      if (e.code !== 'KeyV' || e.repeat || e.altKey || e.ctrlKey || e.metaKey || e.shiftKey ||
          e.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      change();
    });
    if (new URLSearchParams(location.search).get('part') === 'r771') {
      // 本机试走单独使用一次性场景，不读档、不设 S.started，不触发第二章剧情。
      on = true;
      setTimeout(() => {
        // 试走页的配乐按测试版等待上限处理。
        window.LOAD_MUSIC_WAIT = 4000;
        S.flags.ch2_town = 1;
        S.hud = true;
        tileSetMap('qy_town', 22.8, 15.4, 'up');
        S.scene = drawMap;
        world.locked = false;
        S.fade = 0;
      }, 100);
      toggle.style.cssText = 'position:fixed;z-index:9999;bottom:9px;left:84px;font:500 14px system-ui;color:#ffe7b6;background:#172933eb;border:1px solid #b29a71;border-radius:8px;padding:7px 15px;cursor:pointer';
      toggle.addEventListener('pointerdown', e => e.stopPropagation());
      toggle.onclick = () => { change(); toggle.blur(); };
      toggle.hidden = true;
      document.body.appendChild(toggle);
      update();
      setInterval(() => {
        toggle.hidden = !world.map || (typeof MAP_LOADING === 'function' && MAP_LOADING());
        update();
      }, 800);
    }
  }
  const ROW = { down: [0, 0], down_left: [1, 0], left: [2, 0], up_left: [3, 0], up: [4, 0], right: [2, 1], down_right: [1, 1], up_right: [3, 1] };
  const FRAME_MS = 160;
  let t0 = 0, wasMoving = false, lastCall = 0, wasMv = false; const D = { acc: 0, x: null, y: null };
  function raw(c, dir, moving, x, y, height) {
    const r = ROW[dir] || ROW.down, now = performance.now();
    if (moving && (!wasMoving || now - lastCall > 300)) t0 = now;   // 起步从第 1 帧开始；转向不重置
    wasMoving = !!moving; lastCall = now;
    let f = moving ? Math.floor((now - t0) / FRAME_MS) % 8 : 8;
    // 作者 12-01：手机上「还是滑」——走路帧按时间翻（160ms 一帧），人慢下来（摇杆推一半、起步加速、贴墙蹭着走）脚还按原速倒腾，像在冰上溜。
    // 测试版（手感改进开着时）：按真走出去的路程翻帧——全速时一帧 = 全速 0.16 秒走的距离，和原来一模一样；走慢了脚就跟着慢。
    if (window.R535 && R535.on) { const pl = typeof world !== 'undefined' && world.player;
      if (pl) { if (!moving) { D.acc = 0; D.x = pl.x; D.y = pl.y; f = 8; }
        else { if (D.x == null || !wasMv) { D.x = pl.x; D.y = pl.y; } const d = Math.min(40, Math.hypot(pl.x - D.x, pl.y - D.y)); D.x = pl.x; D.y = pl.y;
          const full = (typeof WALK_FINAL_SPEED !== 'undefined' ? WALK_FINAL_SPEED : 146) * (typeof AZ === 'function' ? AZ() : 1) * ((window.MAP_SPEED && MAP_SPEED[world.mapName]) || 1) * FRAME_MS / 1000;
          D.acc += d / Math.max(1, full); f = Math.floor(D.acc) % 8;
          if (d < .05) { if (!D.s) D.s = now; if (now - D.s > 150) f = 8; } else D.s = 0; } } }   // 顶着墙走不动：停步站好，不定格在半步上
    wasMv = !!moving;
    const sc = 0.44 * height / 95;
    c.save(); c.translate(x, y); if (r[1]) c.scale(-1, 1); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    const im = curIm(), z = im.naturalWidth / 2016 || 1;   // 新版的图 1.5 倍大（3024×1800），手机上脸才细
    c.drawImage(im, f * 224 * z, r[0] * 240 * z, 224 * z, 240 * z, -112 * sc, -232 * sc, 224 * sc, 240 * sc); c.restore(); hits++;
    return { frame: f };
  }
  const wrap = () => { if (typeof WalkLab === 'undefined' || !WalkLab.draw) return setTimeout(wrap, 300);
    const od = WalkLab.draw;
    WalkLab.draw = function (c, id, kind, dir, phase, moving, x, y, height) {
      if (on && ok && kind === 'guxing' && ROW[dir]) return raw(c, dir, moving, x, y, height);
      return od.apply(this, arguments);
    };
  };
  wrap();
  (function addBtn(n) {
    const pan = document.getElementById('dbgPanel'); if (!pan) { if ((n || 0) < 40) setTimeout(() => addBtn((n || 0) + 1), 500); return; }
    const h = document.createElement('h4'); h.textContent = '叶孤星 · 新八向行走'; const row = document.createElement('div'); row.className = 'row';
    const b = document.createElement('button'); const lab = () => { b.textContent = on ? '新八向行走：开 · 点一下换回原来的' : '新八向行走：关（原来的走路图）· 点一下开'; }; lab();
    b.onclick = () => { on = !on; try { localStorage.setItem('walk8', on ? '1' : '0'); } catch (e) {} lab(); pan.hidden = true;
      try { toast(on ? '已换成新八向行走' : '已换回原来的走路图', 2200); } catch (e) {} };
    row.appendChild(b);
    // 测试面板每次打开整块重画（innerHTML），按钮被冲掉就放回最上面
    const put = () => { if (!pan.contains(row)) { lab(); pan.prepend(h, row); } };
    put(); new MutationObserver(put).observe(pan, { childList: true });
  })();
  // 行囊「换装」页加切换：新版八向 / 原版行走（作者 11-03：给叶孤星设置一个切换行走）
  const setOn = v => { on = !!v; try { localStorage.setItem('walk8', on ? '1' : '0'); } catch (e) {} };
  (function addMenu(n) {
    if (typeof drawQuest !== 'function' || typeof menuUpdate !== 'function' || typeof MTABS === 'undefined' || !MTABS.includes('换装')) { if ((n || 0) < 60) setTimeout(() => addMenu((n || 0) + 1), 500); return; }
    const isTab = () => S.menu && MTABS[S.menu.tab] === '换装';
    const G = B => { const y = B.y + 384; return { y, a: { x: B.x + 14, y: y + 26, w: 150, h: 52 }, b: { x: B.x + 174, y: y + 26, w: 150, h: 52 } }; };
    drawQuest = (orig => function (B) { const r = orig.apply(this, arguments); if (!isTab()) return r;
      const g = G(B); ctx.save(); ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.font = `600 17px ${FONT}`; ctx.fillStyle = UI.text; ctx.fillText('行走动作', B.x + 18, g.y + 8);
      for (const [rc, lab, sel] of [[g.a, '新版八向', on], [g.b, '原版行走', !on]]) {
        roundRect(rc.x, rc.y, rc.w, rc.h, 12); ctx.fillStyle = sel ? (window.R201_IN ? 'rgba(198,150,72,.30)' : 'rgba(142,42,28,.32)') : UI.slot; ctx.fill(); ctx.lineWidth = sel ? 2.5 : 1; ctx.strokeStyle = sel ? UI.gold2 : UI.line; ctx.stroke();
        ctx.textAlign = 'center'; ctx.font = `600 17px ${FONT}`; ctx.fillStyle = sel ? (UI.gold2 || '#ffe08a') : UI.text; ctx.fillText(lab, rc.x + rc.w / 2, rc.y + rc.h / 2 + 1); }
      ctx.restore(); return r; })(drawQuest);
    menuUpdate = (orig => function () { const t = input.tapped;
      if (isTab() && t && !t.key) { const g = G(menuLayout().body); const ia = inR(t, g.a), ib = inR(t, g.b);
        if (ia || ib) { consumeTap(); setOn(ia); try { playSnd('ui_click'); } catch (e) {} try { toast(ia ? '叶孤星行走：新版八向' : '叶孤星行走：原版', 1400); } catch (e) {} return; } }
      return orig.apply(this, arguments); })(menuUpdate);
  })();
  window.WALK8 = { get on() { return on && ok; }, get ready() { return ok; }, drawRaw: raw, get hits() { return hits; }, set(v) { on = !!v; try { localStorage.setItem('walk8', on ? '1' : '0'); } catch (e) {} } };
})();
