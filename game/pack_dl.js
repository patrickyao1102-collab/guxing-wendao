// ================= 12-19 · 分包按需下载（只在纯净版里挂：tools/build_release.py 在正式版 index.html 末尾加这个脚本标签）=================
// 纯净版安装包压在 2GB 以内：万妖塔第一层（塔下荒原、悬剑台入塔、彼岸花海三苑、首领绛蘅）的图 / 声音 / 视频约 850MB 不进包，
// 打成分包 tower1 放在 GitHub Release。玩家第一次进万妖塔时弹 F 套确认框「下载万妖塔一层素材？」→ 安卓壳下载、解到手机本地
// （PackLoader.java，和热更新同一个目录，Client.java 读文件时先找那里）→ 下完直接进塔，之后不联网也能玩。
// 测试版（/play/）不挂这个脚本，万妖塔照常直接能进。没有安卓壳的网页里（没有 GuxingApp）什么都不做。
(() => {
  'use strict';
  const P = window.GX_PACKS, A = window.GuxingApp;
  if (!P || !P.tower1 || !A || window.PACK_DL) return;
  const NAME = { tower1: '万妖塔一层' };
  const TOWER_MAP = /^wyt_(base|f1[abc]?)$/;   // 塔下荒原 + 第一层三苑
  const inst = k => { try { return String(A.packInfo(k) || ''); } catch (e) { return ''; } };
  const ok = k => !!inst(k);   // 装过（版本旧了也能玩；有新版时进塔前问一句）
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const ask = (o) => (window.F_CONFIRM && F_CONFIRM.ask) ? F_CONFIRM.ask(o) : choose(o.text, o.options);
  const mb = b => (b / 1048576).toFixed(0);
  const FONTS = String(typeof FONT !== 'undefined' ? FONT : 'serif').replace(/"/g, "'"), BR = String(typeof BRUSH !== 'undefined' ? BRUSH : FONTS).replace(/"/g, "'");   // 要写进 style="…"，双引号换成单引号

  // ---- 下载进度面板（DOM，盖在画布上；用 F 套确认框的面板和按钮原图）----
  let box = null;
  function panel() {
    if (box) return box;
    const d = document.createElement('div');
    d.style.cssText = 'position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;background:rgba(4,6,12,.62);touch-action:none;user-select:none;-webkit-user-select:none';
    d.innerHTML = '<div id="pk_p" style="position:relative;width:min(86vw,692px);aspect-ratio:692/373;background:url(r1219ui/f_confirm_panel.webp) center/100% 100% no-repeat">'
      + '<div id="pk_t" style="position:absolute;left:0;right:0;top:7.5%;text-align:center;font:min(4vw,28px) ' + BR + ';color:#f6e6bd">万妖塔 · 一层</div>'
      + '<div id="pk_m" style="position:absolute;left:10%;right:10%;top:31%;text-align:center;font:600 min(4vw,28px) ' + FONTS + ';color:#4b3018">正在下载素材…</div>'
      + '<div style="position:absolute;left:14%;right:14%;top:50%;height:6%;border:2px solid #8a6a3c;border-radius:9px;background:rgba(80,55,25,.15);overflow:hidden"><div id="pk_bar" style="height:100%;width:0;background:linear-gradient(90deg,#1f5f5a,#3f8f84);transition:width .3s"></div></div>'
      + '<div id="pk_s" style="position:absolute;left:8%;right:8%;top:61%;text-align:center;font:600 min(3vw,20px) ' + FONTS + ';color:#7a5a38"></div>'
      + '<div id="pk_b" style="position:absolute;left:0;right:0;top:72%;height:22%;display:none;justify-content:center;gap:4%"></div></div>';
    document.body.appendChild(d);
    for (const ev of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click']) d.addEventListener(ev, e => e.stopPropagation());
    box = { el: d, t: d.querySelector('#pk_t'), m: d.querySelector('#pk_m'), bar: d.querySelector('#pk_bar'), s: d.querySelector('#pk_s'), b: d.querySelector('#pk_b') };
    return box;
  }
  function close() { if (box) { box.el.remove(); box = null; } }
  function buttons(list) {   // [[文字, 深青?], …] → Promise<下标>
    const b = panel().b; b.innerHTML = ''; b.style.display = 'flex';
    return new Promise(res => list.forEach(([t, teal], i) => {
      const e = document.createElement('div');
      e.textContent = t;
      e.style.cssText = 'width:36%;height:100%;display:flex;align-items:center;justify-content:center;cursor:pointer;background:url(r1219ui/' + (teal ? 'f_btn_teal' : 'f_btn_ivory') + '.webp) center/contain no-repeat;font:600 min(3.6vw,26px) ' + FONTS + ';color:' + (teal ? '#f7e8c4' : '#5b3a1c');
      e.addEventListener('click', ev => { ev.stopPropagation(); b.style.display = 'none'; res(i); });
      b.appendChild(e);
    }));
  }

  let busy = null;
  async function download(k) {
    const p = P[k], ui = panel(); ui.t.textContent = (NAME[k] || k) + ' · 素材';
    for (;;) {
      ui.m.textContent = '正在下载素材…'; ui.s.textContent = ''; ui.bar.style.width = '0';
      try { A.packStart(k, p.url); } catch (e) {}
      let st = null, idle = 0, lastGot = -1;
      for (;;) {
        await sleep(400);
        try { st = JSON.parse(A.packStatus(k)); } catch (e) { st = { st: 'err', msg: '下载出错' }; }
        if (st.st === 'done' || st.st === 'err') break;
        if (st.st === 'none' && ++idle > 25) { st = { st: 'err', msg: '没能开始下载' }; break; }
        const tot = st.total || p.mb * 1048576, got = st.got || 0, pc = Math.min(100, got / tot * 100);
        ui.bar.style.width = pc.toFixed(1) + '%';
        ui.m.textContent = (st.msg && st.msg !== '正在下载' ? st.msg : '正在下载素材…') + '　' + pc.toFixed(0) + '%';
        ui.s.textContent = mb(got) + ' / ' + mb(tot) + ' MB' + (st.parts ? '　第 ' + st.part + ' / ' + st.parts + ' 卷' : '') + '　请保持联网，别关游戏';
        if (got !== lastGot) lastGot = got;
      }
      if (st.st === 'done') { ui.bar.style.width = '100%'; ui.m.textContent = '下载完成'; ui.s.textContent = '之后不联网也能进万妖塔'; await sleep(900); close(); return true; }
      ui.m.textContent = '下载没有完成'; ui.s.textContent = (st.msg || '网络连接失败') + '（已下好的部分会保留，重试接着下）';
      const i = await buttons([['重试', 1], ['取消', 0]]);
      if (i !== 0) { close(); return false; }
    }
  }
  async function ensure(k) {
    const p = P[k]; if (!p) return true;
    const have = inst(k);
    if (have === p.v) return true;
    if (busy) return busy;
    busy = (async () => {
      const lock = typeof world !== 'undefined' && world ? world.locked : null;
      try {
        if (typeof world !== 'undefined' && world) world.locked = true;
        if (typeof A.packStart !== 'function') {   // 老安装包的壳没有下载功能
          if (have) return true;
          await ask({ title: '提示', text: '要先更新安装包', sub: '万妖塔一层需要新版纯净版安装包，请重新下载安装', map: 'wyt_base', options: ['知道了', '返回'] });
          return false;
        }
        const i = await ask({ title: have ? '素材更新' : '下载素材', text: have ? '万妖塔一层素材有更新，是否下载？' : '是否下载万妖塔一层素材？',
          sub: '约 ' + p.mb + ' MB' + (have ? '　不下也能用旧的' : '　下一次，之后不联网也能玩'), map: 'wyt_base', options: ['下载', have ? '先用旧的' : '暂不下载'] });
        if (i !== 0) return !!have;
        return await download(k);
      } finally { busy = null; if (typeof world !== 'undefined' && world) world.locked = lock === null ? false : lock; }
    })();
    return busy;
  }
  window.PACK_DL = { ensure, ok, inst, ver: 1, _panel: panel };

  // ---- 挂到进塔的地方：TOWER.enter（演武广场守剑长老「进万妖塔」，悬剑台入塔演出也在它里面）和 goMap（塔下荒原 / 一层三苑）----
  const mark = '__packdl';
  function wrapEnter() {
    if (!window.TOWER || typeof TOWER.enter !== 'function' || TOWER.enter[mark]) return;
    const e0 = TOWER.enter;
    const f = async function () { if (!(await ensure('tower1'))) return false; return e0.apply(this, arguments); };
    f[mark] = 1; TOWER.enter = f;
  }
  function wrapGo() {
    if (typeof goMap !== 'function' || goMap[mark]) return;
    const g0 = goMap;
    const f = async function (name) { if (TOWER_MAP.test(String(name || '')) && !(await ensure('tower1'))) return; return g0.apply(this, arguments); };
    for (const key of Object.keys(g0)) { try { f[key] = g0[key]; } catch (e) {} }
    f[mark] = 1; goMap = f;
  }
  wrapEnter(); wrapGo();
  setInterval(() => { wrapEnter(); wrapGo(); }, 2000);   // 别的脚本晚一步再包一层时，重新包在最外面
})();
