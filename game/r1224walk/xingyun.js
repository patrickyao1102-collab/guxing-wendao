// R1224 叶孤星新行走「06 行云」（Codex 12-19 交付）· 只进测试版
// 作者 12-20：衣服和背影对了，要接进测试版亲自试走。r97_walk8.js 一行不动（第 17 行 useSongfeng 保持 false）。
// 做法：在 WalkLab.draw 最外层包一层。开关开着、穿白袍正蓝（orig / baipao）、八向行走开着、画的是叶孤星时，
//   用 r1224walk/xingyun_walk.webp 自己画（同 r97 规格：5 行 9 列 224×240，脚底 (112,232)，行序 下/左下/左/左上/上，右侧镜像，前 8 列走、第 9 列站）。
// 步频：这套图一轮 8 帧 = 0.72 秒（Codex 按地图满速 146×AZ 设计，一轮走 238.9 张图像素）。
//   测试版按真走出去的路程切帧：每走「29.87 × 人物倍率」切一帧 —— 满速时正好 90ms 一帧，走慢/贴墙脚跟着慢，不滑步。
//   起步从第 3 帧（迈步）开始；斜向/正向换脚时补半轮，转身不错脚（和 Codex 试走页同一套）。
// 以后 Codex 交修好袖子的新版：只需把新「行走.webp」改名 xingyun_walk.webp 覆盖本目录同名文件（尺寸必须 2016×1200），再把 index.html 里本文件的 ?v= 加 1。
// 测试面板「叶孤星 · 行云行走（测试）」开关，存 localStorage 'walk_xingyun'（默认关＝原版八向；'1' = 开行云）。
(() => {
  'use strict';
  if (window.GX_RELEASE) return;
  const KEY = 'walk_xingyun', SRC = 'r1224walk/xingyun_walk.webp?v=1';
  let on = false; try { on = localStorage.getItem(KEY) === '1'; } catch (e) {}   // 作者 12-20 06:31：默认还是原版行走，行云只在测试面板手动打开
  const im = new Image(); im.ok = false;
  im.onload = () => { im.ok = im.naturalWidth === 2016 && im.naturalHeight === 1200; };
  im.src = SRC;
  const white = () => !window.YEGX_OUTFIT || ['orig', 'baipao'].includes(YEGX_OUTFIT.get());
  const ROW = { down: [0, 0], down_left: [1, 0], left: [2, 0], up_left: [3, 0], up: [4, 0], right: [2, 1], down_right: [1, 1], up_right: [3, 1] };
  // Codex 试走页的方向序（上=0 顺时针）与各向先迈哪只脚
  const IDX = { up: 0, up_right: 1, right: 2, down_right: 3, down: 4, down_left: 5, left: 6, up_left: 7 };
  const LEAD = [1, 0, 1, 1, 0, 0, 0, 1];
  const FRAME_MS = 90, STRIDE = 238.93 / 8;   // 一帧走多少张图像素
  const st = { t0: 0, was: false, last: 0, acc: 0, x: null, y: null, s: 0, start: 4 };
  let hits = 0;
  function raw(c, dir, moving, x, y, height) {
    const r = ROW[dir] || ROW.down, now = performance.now(), sc = 0.44 * height / 95;
    const begin = moving && (!st.was || now - st.last > 300);
    if (begin) { st.t0 = now; st.acc = 0; st.start = IDX[dir] ?? 4; }
    st.last = now;
    if (moving && !begin && now - st.t0 < 160) st.start = IDX[dir] ?? st.start;   // 起步头几帧朝向还没转过来：以真走的方向定先迈哪只脚
    const off = 2 + 4 * (LEAD[st.start] ^ LEAD[IDX[dir] ?? 4]);
    let f = moving ? (Math.floor((now - st.t0) / FRAME_MS) + off) % 8 : 8;
    const pl = typeof world !== 'undefined' && world.player;
    if (window.R535 && R535.on && pl) {
      if (!moving) { st.acc = 0; st.x = pl.x; st.y = pl.y; st.s = 0; f = 8; }
      else {
        if (st.x == null || begin) { st.x = pl.x; st.y = pl.y; }
        const d = Math.min(40, Math.hypot(pl.x - st.x, pl.y - st.y)); st.x = pl.x; st.y = pl.y;
        const per = STRIDE * sc * (typeof AZ === 'function' ? AZ() : 1);
        st.acc += d / Math.max(1, per); f = (Math.floor(st.acc) + off) % 8;
        if (d < .05) { if (!st.s) st.s = now; if (now - st.s > 150) f = 8; } else st.s = 0;   // 顶墙走不动：站好
      }
    }
    st.was = !!moving;
    c.save(); c.translate(x, y); if (r[1]) c.scale(-1, 1); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
    c.drawImage(im, f * 224, r[0] * 240, 224, 240, -112 * sc, -232 * sc, 224 * sc, 240 * sc); c.restore(); hits++;
    return { frame: f };
  }
  const use = kind => on && im.ok && kind === 'guxing' && white() && (!window.WALK8 || WALK8.on) &&
    !(window.R1218A_WALK && R1218A_WALK.get() === 'songfeng');   // 在 r1218a 面板里特意选了松风03 就让给它
  const wrap = n => {
    if (typeof WalkLab === 'undefined' || !WalkLab.draw || !window.WALK8) { if ((n || 0) < 200) setTimeout(() => wrap((n || 0) + 1), 300); return; }
    const od = WalkLab.draw;
    const nd = function (c, id, kind, dir, phase, moving, x, y, height) {
      if (c && ROW[dir] && use(kind)) return raw(c, dir, moving, x, y, height);
      return od.apply(this, arguments);
    };
    nd.__xy = 1; nd.__r1218a = 1;   // r1218a 会轮询把自己套到最外层，这里打上它的记号免得两层来回套
    WalkLab.draw = nd;
  };
  setTimeout(wrap, 0);
  let tries = 0; const keep = setInterval(() => { tries++; try { if (typeof WalkLab !== 'undefined' && WalkLab.draw && !WalkLab.draw.__xy && window.WALK8) wrap(); } catch (e) {} if (tries > 90) clearInterval(keep); }, 1000);
  const set = v => { on = !!v; try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {} };
  window.XINGYUN_WALK = { get on() { return on; }, get ready() { return im.ok; }, get hits() { return hits; }, get active() { return use('guxing'); }, set, img: im };
  (function addBtn(n) {
    const pan = document.getElementById('dbgPanel'); if (!pan) { if ((n || 0) < 40) setTimeout(() => addBtn((n || 0) + 1), 500); return; }
    const h = document.createElement('h4'); h.textContent = '叶孤星 · 行云行走（测试）';
    const row = document.createElement('div'); row.className = 'row';
    const b = document.createElement('button');
    const lab = () => { b.textContent = on ? '行云行走：开 · 点一下换回原版' : '行云行走：关（原版）· 点一下开'; };
    b.onclick = () => { set(!on); lab(); pan.hidden = true;
      try { toast(on ? (white() ? '叶孤星行走 · 行云' : '已开行云 · 换成白袍正蓝才生效') : '叶孤星行走 · 原版', 2000); } catch (e) {} };
    lab(); row.appendChild(b);
    const put = () => { if (!pan.contains(row)) { lab(); pan.prepend(h, row); } };
    put(); new MutationObserver(put).observe(pan, { childList: true });
  })();
})();
