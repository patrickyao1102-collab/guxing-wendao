// ================= R1220 · 测试跳关台（作者 12-20：「测试版本好累，每次都要从头开始」）=================
// 只在测试版出现：纯净版 / 正式包打包时 index.html 里会写 window.GX_RELEASE（tools/build_release.py strip_test_panel），这里看到就整段不加载。
// 一、左下「测试」按钮上方多一个「跳关」：点开乌木描金面板，列出剧情节点。点一个 → 确认 → 跳过去。
//     每个节点的存档是用无头浏览器从「初入仙途」真实玩到那一刻、由游戏自己的自动存档写下来的（S.flags / 等级 / 装备 / 行囊 / 任务 / 队伍全是游戏自己发的，
//     没有凭空造数值），数据在 r1220tj/presets.js。跳关 = 把这份存档交给游戏原来的读档（r768hs/r145_save.js 的 loadGame('auto')），所以老存档的各种修补照样会跑。
//     跳之前把你现在的自动存档另存一份（gx_save_auto_prejump），面板里「回到跳关前的进度」随时能回来；手动存档 1/2/3 一概不碰。
//     为了干净，跳关会重新载入页面（旧剧情脚本、计时器全部清掉），在标题画面那一刻直接读档进图。
// 二、测试版打开游戏：不再停在标题从头开始——直接读最近的存档（自动 / 1 / 2 / 3 里时间最新的那份）接着玩。
//     想看标题、重新开始：行囊里「返回主界面」（那一次不会自动接档），或跳关台里「全新开局」。
// 三、测试版里任务一变、人能自由走动时顺手自动存一次档（原来只有每 20 秒滚动一次），手机被杀后台也丢不了多少进度。
(() => {
  'use strict';
  if (window.GX_RELEASE || window.TJ1220) return;
  const P = window.TJ1220_PRESETS || [];
  const SS = { get: k => { try { return sessionStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { sessionStorage.setItem(k, v); } catch (e) {} }, del: k => { try { sessionStorage.removeItem(k); } catch (e) {} } };
  const LS = { get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } }, set: (k, v) => { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } } };
  const AUTO = 'gx_save_auto', PRE = 'gx_save_auto_prejump', SLOTS = ['gx_save_auto', 'gx_save_1', 'gx_save_2', 'gx_save_3'];
  const read = k => { try { const d = JSON.parse(LS.get(k) || 'null'); return d && d.hero ? d : null; } catch (e) { return null; } };
  const T = (s, ms) => { try { toast(s, ms || 2200); } catch (e) {} };

  // ---------- 跳关后把人放到节点要的位置（站到某个 NPC 跟前 / 某张图的入口）----------
  function spot(tp) {
    if (!tp) return;
    let n = 0;
    const iv = setInterval(() => {
      try {
        if (++n > 120) return clearInterval(iv);
        if (world.mapName !== tp.map || !world.player || !world.map || (typeof MAP_LOADING === 'function' && MAP_LOADING())) return;
        const pl = world.player, T0 = world.map.T, ok = (x, y) => { try { return typeof canStand !== 'function' || canStand(T0, x, y); } catch (e) { return true; } };
        if (tp.near) {
          const a = (world.actors || []).find(a => a.npc && a.npc.name === tp.near && !a.hidden);
          if (!a) return;   // NPC 还没摆出来：再等等
          for (const [dx, dy] of [[0, 70], [0, 90], [60, 60], [-60, 60], [0, -70], [80, 0], [-80, 0]]) if (ok(a.x + dx, a.y + dy)) { pl.x = a.x + dx; pl.y = a.y + dy; break; }
          pl.face = 'up';
        }
        world.cam = null; world.path = null; world.walkTarget = null; clearInterval(iv);
      } catch (e) { clearInterval(iv); }
    }, 100);
  }

  // ---------- 万妖塔各层：读完档，等人能动了，走镇妖碑那条正路进那一层 ----------
  function upTower(n) {
    let k = 0;
    const iv = setInterval(async () => {
      try {
        if (++k > 300) { clearInterval(iv); return T('没进得去塔，去塔下荒原点镇妖碑试试', 2600); }
        if (!S.started || !world.player || !world.map || world.locked || S.fade > .05 || (typeof MAP_LOADING === 'function' && MAP_LOADING()) || !window.R472 || !window.R469) return;
        clearInterval(iv); await R472.enterFloor(n);
      } catch (e) { clearInterval(iv); console.warn('跳关进塔', e); }
    }, 150);
  }

  // ---------- 标题画面那一刻：跳关 / 接档（包在 r145 的 GX_RESUME 外面；标题会等它）----------
  // r768hs/r145_save.js 的 GX_RESUME（标题一开就调）在测试版会等整页脚本载完再调这里；原来的「意外重载接档」用 GX_RESUME(true) 照旧跑
  window.GX_RESUME_TJ = async function () {
    const R0 = () => window.GX_RESUME ? window.GX_RESUME(true) : false;
    const jump = SS.get('tj1220_jump'); SS.del('tj1220_jump');
    const home = SS.get('gx_home');
    if (jump) {
      SS.del('gx_alive'); SS.del('gx_home');
      if (jump === '__home') return false;   // 全新开局：停在标题
      try { await fadeOut(250); } catch (e) {}
      if (!window.loadGame || !loadGame('auto')) { S.fade = 0; T('跳关失败：存档读不出来', 2600); return false; }
      const p = P.find(p => p.id === jump);
      if (p) { spot(p.tp); if (p.floor) upTower(p.floor); setTimeout(() => T(('跳关：' + p.name).slice(0, 19), 2600), 900); }
      else if (jump === '__back') setTimeout(() => T('已回到跳关前的进度', 2400), 900);
      return true;
    }
    let r = false; try { r = await R0(); } catch (e) {}
    if (r || home) return r;
    // 测试版：直接接着最近的存档玩
    let best = null; for (const k of SLOTS) { const d = read(k); if (d && (!best || (d.t || 0) > (best.d.t || 0))) best = { k, d }; }
    if (!best || !window.loadGame) return false;
    try { await fadeOut(250); } catch (e) {}
    const slot = best.k === AUTO ? 'auto' : best.k.slice(-1);
    if (!loadGame(slot)) { S.fade = 0; return false; }
    setTimeout(() => T('测试版：已接着最近存档继续', 2600), 900);   // 20 字以内（再长会变成星旋对话框）。要重开：行囊 →「返回主界面」，或跳关台「全新开局」
    return true;
  };

  // ---------- 任务一变就自动存一次（自由走动时）----------
  let lastQ = null;
  setInterval(() => {
    try {
      if (!S.started || !world.map || !world.player) return;
      const q = S.quest || ''; if (q === lastQ) return;
      if (world.locked || dialog || choice || (typeof battle !== 'undefined' && battle) || (typeof sysPanel !== 'undefined' && sysPanel) || S.menu || window.CINE_PAUSE) return;
      if (lastQ !== null && window.saveGame) window.saveGame();
      lastQ = q;
    } catch (e) {}
  }, 1500);

  // ---------- 跳 ----------
  function go(id) {
    const now = Date.now();
    if (id === '__home') { SS.set('tj1220_jump', '__home'); location.reload(); return; }
    if (id === '__back') {
      const b = read(PRE); if (!b) { T('没有跳关前的进度'); return; }
      b.t = now; if (!LS.set(AUTO, JSON.stringify(b))) { T('存档写不进去（手机存储满了？）'); return; }
      SS.set('tj1220_jump', '__back'); location.reload(); return;
    }
    const p = P.find(p => p.id === id); if (!p) return;
    // 当前进度先另存（只在第一次跳之前存：连跳几次，备份的仍是最早那份真进度）
    try { if (!read(PRE) || !SS.get('tj1220_jumped')) { const cur = LS.get(AUTO); if (cur && !(JSON.parse(cur).tj1220)) LS.set(PRE, cur); } } catch (e) {}
    const d = JSON.parse(JSON.stringify(p.save)); d.t = now; d.tj1220 = p.id;
    if (p.tp && p.tp.map && p.tp.x != null) { d.map = p.tp.map; d.x = p.tp.x; d.y = p.tp.y; d.face = p.tp.face || 'down'; }
    else if (p.tp && p.tp.map && p.tp.map !== d.map) { const v = (TMAPS[p.tp.map] && (TMAPS[p.tp.map].start || Object.values(TMAPS[p.tp.map].arrive || {})[0])); if (v) { d.map = p.tp.map; d.x = Math.round((v[0] + .5) * 64); d.y = Math.round((v[1] + .8) * 64); } }
    if (!LS.set(AUTO, JSON.stringify(d))) { T('存档写不进去（手机存储满了？）'); return; }
    LS.set('gx_tj_full', '1');   // 用过跳关台 = 在测后面的内容：网址没带 full=1 也不按试玩版拦
    SS.set('tj1220_jumped', '1'); SS.set('tj1220_jump', p.id); SS.del('gx_alive');
    location.reload();
  }
  window.TJ1220 = { go, presets: P };

  // ---------- 界面：乌木描金（r505ui 的 Codex 手绘框 / 选项条）----------
  const css = `
  #tjBtn{position:fixed;left:8px;bottom:50px;z-index:9999;padding:6px 14px;border-radius:16px;border:1px solid #c9a35a;background:linear-gradient(#2b1c10,#170e07);color:#f3dfae;font:600 14px "GuxingWKB","Noto Serif SC",serif;letter-spacing:2px;cursor:pointer;opacity:.85;box-shadow:0 2px 8px rgba(0,0,0,.5)}
  #tjPan{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:10000;width:min(760px,calc(100vw - 16px));max-height:calc(100vh - 16px);box-sizing:border-box;display:flex;flex-direction:column;
    border:solid transparent;border-width:40px 44px;border-image:url(r505ui/panel.webp?v=1) 96 96 96 96 fill / 40px 44px stretch;color:#f1e2bf;font:15px "Noto Serif SC","Songti SC",serif;filter:drop-shadow(0 8px 24px rgba(0,0,0,.6))}
  #tjPan[hidden]{display:none}
  #tjPan .hd{display:flex;align-items:center;justify-content:center;position:relative;margin:-22px 0 6px}
  #tjPan .ttl{padding:8px 46px;border:solid transparent;border-width:0 40px;border-image:url(r505ui/panel_title.webp?v=1) 0 96 fill / 0 40px stretch;font:28px "GuxingDF","Ma Shan Zheng","STKaiti",serif;color:#ffe3a2;text-shadow:0 2px 3px #000;letter-spacing:6px}
  #tjPan .x{position:absolute;right:-18px;top:-6px;width:40px;height:40px;border-radius:50%;border:1px solid #b8893a;background:radial-gradient(#3a2614,#1a0f07);color:#f0d496;font:22px serif;cursor:pointer;line-height:36px;text-align:center}
  #tjPan .tip{color:#cdb68a;font-size:13px;text-align:center;margin:0 0 6px;line-height:1.5}
  #tjPan .ls{overflow:auto;padding:2px 4px;flex:1;min-height:0}
  #tjPan .it{display:flex;align-items:center;gap:10px;min-height:62px;margin:6px 0;padding:6px 64px;box-sizing:border-box;border:solid transparent;border-width:0 64px;border-image:url(r505ui/choice_btn.webp?v=1) 0 140 fill / 0 64px stretch;cursor:pointer}
  #tjPan .it:active,#tjPan .it.on{border-image-source:url(r505ui/choice_btn_on.webp?v=1)}
  #tjPan .no{flex:0 0 auto;width:30px;height:30px;border-radius:50%;border:1px solid #c9a35a;color:#ffd98a;font:600 15px serif;display:flex;align-items:center;justify-content:center;background:#1d1209;margin-left:-40px}
  #tjPan .nm{font:20px "GuxingWKB","Noto Serif SC",serif;color:#fbe9c2;letter-spacing:1px}
  #tjPan .ds{font-size:12.5px;color:#c8b088;margin-top:2px;line-height:1.35}
  #tjPan .ft{display:flex;gap:10px;justify-content:center;margin-top:8px;flex-wrap:wrap}
  #tjPan .bt{min-width:150px;padding:9px 18px;border-radius:6px;border:1px solid #b8893a;background:linear-gradient(#3a2613,#1c1108);color:#f6e2b0;font:16px "GuxingWKB","Noto Serif SC",serif;cursor:pointer;box-shadow:inset 0 0 0 1px rgba(255,220,150,.15)}
  #tjPan .bt[disabled]{opacity:.4}
  #tjPan .cf{display:none;text-align:center;padding:6px 0}
  #tjPan.ask .cf{display:block} #tjPan.ask .ls,#tjPan.ask .ft{display:none}
  #tjPan .cf .q{font:22px "GuxingWKB","Noto Serif SC",serif;color:#ffe3a2;margin:8px 0}
  #tjPan .cf .s{color:#cdb68a;font-size:13.5px;margin-bottom:12px;line-height:1.6}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const btn = document.createElement('button'); btn.id = 'tjBtn'; btn.textContent = '跳关';
  const pan = document.createElement('div'); pan.id = 'tjPan'; pan.hidden = true;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  let pick = null;
  function render() {
    const back = read(PRE);
    pan.className = pick ? 'ask' : '';
    const p = pick && P.find(p => p.id === pick);
    pan.innerHTML = `<div class="hd"><div class="ttl">测试跳关台</div><div class="x" data-a="x">×</div></div>
      <div class="tip">点一个节点，就把剧情进度、等级、装备、任务设到那一刻并传送过去（只有测试版有）</div>
      <div class="ls">${P.map((p, i) => `<div class="it" data-id="${p.id}"><div class="no">${i + 1}</div><div><div class="nm">${esc(p.name)}</div><div class="ds">${esc(p.desc)}</div></div></div>`).join('')}</div>
      <div class="ft"><button class="bt" data-a="__home">全新开局（回标题）</button><button class="bt" data-a="__back"${back ? '' : ' disabled'}>回到跳关前的进度</button></div>
      <div class="cf"><div class="q">${p ? '跳到「' + esc(p.name) + '」？' : ''}</div><div class="s">你现在的进度会先另存一份，随时能点「回到跳关前的进度」回来。<br>手动存档 1 / 2 / 3 不受影响。跳关会重新载入一次画面。</div>
        <div class="ft" style="display:flex"><button class="bt" data-a="yes">跳过去</button><button class="bt" data-a="no">再想想</button></div></div>`;
  }
  const mount = () => { document.body.append(btn, pan); };
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  for (const el of [btn, pan]) for (const ev of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click']) el.addEventListener(ev, e => e.stopPropagation());
  btn.addEventListener('click', () => { pick = null; pan.hidden = !pan.hidden; if (!pan.hidden) { render(); const d = document.getElementById('dbgPanel'); if (d) d.hidden = true; } });
  pan.addEventListener('click', e => {
    const it = e.target.closest('[data-id]'), a = e.target.closest('[data-a]');
    if (it) { pick = it.dataset.id; render(); return; }
    if (!a) return; const k = a.dataset.a;
    if (k === 'x') { pan.hidden = true; return; }
    if (k === 'no') { pick = null; render(); return; }
    if (k === 'yes' && pick) { const id = pick; pick = null; pan.hidden = true; go(id); return; }
    if (k === '__home') { pan.hidden = true; go('__home'); return; }
    if (k === '__back' && !a.disabled) { pan.hidden = true; go('__back'); return; }
  });
  // 对话框开着的时候把左下角的测试按钮收起来，免得压住字
  const hs = document.createElement('style'); hs.textContent = 'body.gxTalk #tjBtn,body.gxTalk #r640b,body.gxTalk #todBtn,body.gxTalk #dbgBtn{display:none!important}'; document.head.appendChild(hs);
  setInterval(() => { try { document.body.classList.toggle('gxTalk', typeof dialog !== 'undefined' && !!dialog); } catch (e) {} }, 200);
})();
