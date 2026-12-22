// ================= R145 · 存档 / 读档（作者 11-07：给读者朋友试玩的正式版，要能存能读）=================
// 存的是游戏进度本身：S.flags（全部剧情进度）+ S.hero（属性 / 背包 / 装备 / 灵石 / 技能）+ 队伍 + 技能重数 + 当前地图和位置。
// 只在「地图上自由走动」这种安全点存档；读档就带着这份状态重新进地图——和测试面板跳转同一条路径，彻底避开「存在过场里读不出来」的 bug。
// 界面全部用游戏自带的 choose() 弹窗画，不另造渲染 / 输入，稳。四个档：自动 + 手动 1/2/3。
(function () {
  if (typeof choose !== 'function' || typeof tileSetMap !== 'function' || typeof world === 'undefined') return;
  const KEYS = { auto: 'gx_save_auto', 1: 'gx_save_1', 2: 'gx_save_2', 3: 'gx_save_3' };
  const SLOTS = ['auto', '1', '2', '3'];
  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); return true; } catch (e) { return false; } },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };
  const T = () => (typeof toast === 'function' ? toast : () => {});

  // 只有在地图上自由走动时才是安全存档点
  function safeNow() {
    try {
      // 作者 11-11：「开放所有地图都可以存档」—— 只要在地图上、不在打斗 / 对话 / 选项 / 过场里就能存（行囊、存档页自己会锁地图，不再算作不能存）
      return !!(S.started && world.map && world.player && TMAPS[world.mapName]
        && !(typeof battle !== 'undefined' && battle) && !dialog && !choice && !window.CINE_PAUSE);
    } catch (e) { return false; }
  }
  // 12-22：自动存档比手动更严。剧情锁着地图、过场、换图、弹窗时剧情脚本存不下来，存了接档就断；要连着平静 1.5 秒才写。
  function autoSafe() {
    try {
      return safeNow() && !(world.locked && !S.menu) && !world.hold && S.scene === drawMap && !((S.fade || 0) > .05)
        && !(typeof sysPanel !== 'undefined' && sysPanel) && !(window.MAP_LOADING && MAP_LOADING()) && !(window.IG_OPEN && IG_OPEN())
        && !(window.ITEMGET_ACTIVE && ITEMGET_ACTIVE()) && !REPAIR.on && !brokenAt(S.flags || {}, world.mapName, S.quest || '');
    } catch (e) { return false; }
  }
  let calmN = 0, pending = false, fullSaid = false;
  function autoWrite() {
    pending = false;
    const snap = snapshot(); if (!snap.hero) return false;
    const ok = ls.set(KEYS.auto, JSON.stringify(snap));
    if (ok) fullSaid = false;
    else if (!fullSaid) { fullSaid = true; T()('手机存储满了，进度存不进去！请清出一些空间', 4200); }   // 写不进去时说一次，能写了再重新计
    return ok;
  }
  setInterval(() => { calmN = autoSafe() ? calmN + 1 : 0; if (pending && calmN >= 3) autoWrite(); }, 500);
  // 切到后台、锁屏前顺手存一次（手机杀后台前最后的机会）
  document.addEventListener('visibilitychange', () => { try { if (document.hidden && calmN >= 1 && autoSafe()) autoWrite(); } catch (e) {} });

  // 12-22：老版本会在过场里写下自动存档，接档后剧情断掉（没任务、没触发点）。认出是断在哪一段，读档后从那一段开头接着演。
  const REPAIR = { on: false };
  function brokenAt(f, map, q) {
    const early = !f.ch1_free && !f.ch1_after && !f.ch2_roam && !f.ch2_night && !f.ch2_hall && !f.ch2_liuyun && !f.ch2_depart && !f.ch3;
    if (early && !f.res_ch1 && !f.lib_taken) {
      if (map === 'tj_houshan') {
        if (!f.hs_meet && !q) return 'part1';                                    // 开场流星
        if (f.hs_left && !f.hs_explored) return 'part2';                         // 西阶借力一战
        if (f.hs_explored && !f.lib_ch1 && !q) return 'hsq';                     // 只缺任务提示
        if (f.hs_meet && !f.hs_left && !f.hs_explored && !q) return 'hsq0';
      }
      if (map === 'tj_scripture' && f.lib_ch1 && !q) return f.lib_fire === 3 ? 'libout' : 'lib';   // 藏经阁外院：进去之前 / 拿到残本出来以后
    }
    if (early && f.lib_taken && !f.res_ch1 && !q) return 'res4';                 // 残本到手、还没回到居室
    if (f.ch1_after && !f.ch2_roam && !f.ch2_night && !f.ch2_hall && !f.ch2_liuyun && !f.ch2_depart && !f.ch3 && !q) {   // 测灵碑到父亲夜访
      if (map === 'r634_study') return 'part6';
      if (map === 'tj_room') return f.r134_gift ? 'night' : 'reshome';
      return ((f.xs || {}).kills || {}).b_zhao ? 'ch2' : 'part5';
    }
    if (f.ch2_done && !f.ch3_night && !f.ch3_city && /^黑风寨：/.test(q)) return f.ch3 ? 'ch3' : 'ch2after';   // 第二章末 / 第三章序幕
    return '';
  }
  function repair() {
    const k = brokenAt(S.flags || {}, world.mapName, S.quest || ''); if (!k) return '';
    const done = () => { REPAIR.on = false; };
    if (k === 'hsq' || k === 'hsq0') { S.quest = k === 'hsq0' ? '沿西阶下山，去藏经阁' : S.flags.hs_chest ? '从水亭左侧法阵去藏经阁外院（可先在后山打兽火历练）' : '去溪边岩隙取剑（看左上角小地图的金圈）'; return k; }
    const hero = S.hero, run = { part1: () => part1(), part2: () => { world.hold = true; return part2(); }, lib: () => LIB_PART3(), libout: () => LIB_OUT(), res4: () => RES_PART4(),
      part5: () => part5(), part6: () => part6(), ch2: () => ch2Start(), reshome: () => RES_CH2_HOME(), night: () => CH2_NIGHT_FREE(), ch2after: () => ch2After(), ch3: () => ch3Start() }[k];
    REPAIR.on = true; world.locked = true; world.path = null; if (world.player) world.player.moving = false; if (k !== 'part2' && k !== 'night') S.fade = 1;
    (async () => { try {   // 等地图下好、读档提示说完再开演
      for (let i = 0; i < 300 && ((window.MAP_LOADING && MAP_LOADING()) || (window.LOADING_SHOWN && LOADING_SHOWN() > 0)); i++) await new Promise(r => setTimeout(r, 100));
      await new Promise(r => setTimeout(r, 900)); if (S.hero !== hero) return;
      world.locked = true; await run();
    } catch (e) { console.error('R145 接剧情', k, e); S.fade = 0; world.locked = false; world.hold = false; S.hud = true; } finally { done(); } })();
    return k;
  }
  window.GX_BROKEN = brokenAt;

  const clone = o => { try { return JSON.parse(JSON.stringify(o)); } catch (e) { return null; } };
  function snapshot() {
    const p = world.player;
    return {
      v: 1, t: Date.now(),
      map: world.mapName, x: p ? Math.round(p.x) : 0, y: p ? Math.round(p.y) : 0, face: p ? p.face : 'down',
      hero: heroSnap(), flags: {...clone(S.flags||{}),r779_base:1}, party: clone(S.party || []),
      allies: clone(S.allies || {}), allyEq: clone(S.allyEq || {}),
      sk4: clone(S.sk4 || {}), skillLv: clone(S.skillLv || {}),
      quest: S.quest || '', uiTheme: S.uiTheme || 'paper',
      title: (TMAPS[world.mapName] && TMAPS[world.mapName].title) || world.mapName || '',
    };
  }
  // 作者 11-10 跑 bug：S.hero 的 lv / realm 是 rpgInit 装上的「取值器」，JSON 存不下来 → 读档后等级丢了（存档里显示「Lv?」、头像旁边写 undefined）。
  // 存：把等级另记一份；读：重新装上取值器。老存档没有等级的，按气血估一个（去掉装备加的气血）。
  function heroSnap() { const h = clone(S.hero); if (h) { try { h.lv = S.hero.lv; h.realm = S.hero.realm; } catch (e) {} } return h; }
  function fixHero(h) {
    try {
      let lv = +h.lv || 0;
      // 测试版的等级表是一境十级（r405_level.js）：老存档里的数字是按每境九级记的，所以以存档里记的境界名字为准重新定等级；新存档两样本来就对得上。正式版不走这一句。
      if (window.GX_LV10 && typeof lvOfRealm === 'function' && h.realm) { const v = lvOfRealm(h.realm); if (v) lv = v; }
      if (!lv && typeof lvOfRealm === 'function' && h.realm) lv = lvOfRealm(h.realm);
      if (!lv) { let eq = 0; try { for (const k in (h.equip || {})) { const it = h.equip[k] && ITEM_DB[h.equip[k]]; if (it && it.maxhp) eq += it.maxhp; } } catch (e) {} lv = Math.max(6, Math.round(6 + ((h.maxhp || 280) - eq - 280) / ((typeof GROW !== 'undefined' && GROW.maxhp) || 24))); }
      lv=Math.min(lv,90); if(lv===90)h.exp=0; delete h.lv; delete h.realm;
      Object.defineProperty(h, 'lv', { get: () => lv, set: v => { const old = lv; lv = Math.min(v,90); if(lv===90)h.exp=0; if (v > old && typeof onLevelUp === 'function') onLevelUp(old, v); }, configurable: true });
      Object.defineProperty(h, 'realm', { get: () => realmOf(lv), set: r => { const v = lvOfRealm(r); if (v > lv) h.lv = v; }, configurable: true });
      h._rpg = true;
    } catch (e) {}
    return h;
  }
  function readSlot(s) { const raw = ls.get(KEYS[s]); if (!raw) return null; try { const d = JSON.parse(raw); return d && d.hero ? d : null; } catch (e) { return null; } }
  const anySave = () => SLOTS.some(s => readSlot(s));
  window.GX_HAS_SAVE = anySave;

  function writeSlot(s) {
    if (!safeNow()) { T()('打斗或剧情里不能存档，回到地图上走动时再存', 2200); return false; }
    const snap = snapshot(); if (!snap.hero) { T()('这一刻不能存档', 1800); return false; }
    const ok = ls.set(KEYS[s], JSON.stringify(snap)); window.GX_SAVE_FULL = !ok;
    T()(ok ? (s === 'auto' ? '已自动存档' : '已存到存档 ' + s) : '没存上：手机存储空间不足，清出一些再存', ok ? 1800 : 3600);
    return ok;
  }
  // 自动存档：原来各处 saveGame() 的调用现在生效；只在有世界时写、安全点才覆盖
  window.saveGame = function (slot) {
    if (slot && slot !== 'auto') return writeSlot(slot);
    // saveGame.ckpt()：自己会接着演的剧情（r850 每场一个断点）用，锁着地图也写；其余的先记下，等平静了再写
    try { if (!(S.started && world.map && world.player)) return; if (calmN >= 3 && autoSafe()) autoWrite(); else pending = true; } catch (e) {}
  };

  window.GX_SNAP = { snapshot, autoSafe, applyLoad: d => applyLoad(d) };   // fix1222c：主线战输了回到开打前用（r1222c/retry.js）
  window.saveGame.ckpt = () => { try { if (S.started && world.map && world.player) autoWrite(); } catch (e) {} };

  const META = s => {
    const d = readSlot(s); const head = s === 'auto' ? '自动存档' : '存档 ' + s;
    if (!d) return head + ' · 空';
    const h = d.hero || {}, t = new Date(d.t || 0);
    const two = n => String(n).padStart(2, '0');
    const when = (t.getMonth() + 1) + '月' + t.getDate() + '日 ' + two(t.getHours()) + ':' + two(t.getMinutes());
    return head + ' · ' + (d.title || '') + ' · ' + (window.GX_LV10 && h.realm && typeof lvOfRealm === 'function' && lvOfRealm(h.realm) ? lvOfRealm(h.realm) + ' 级 ' + h.realm : (h.realm || ('Lv' + (h.lv || '?')))) + ' · ' + when;
  };

  // 开机时各模块挂进 S.overlay 的都是常驻层（自己判断画不画），标成 _keep；之后临时推进来的弹层读档时照旧清掉
  // 11-10 跑 bug：原来只在 window load（要等所有图下完，手机上几十秒）才标——标题画面上很快点「前尘再续」读档，会把封阵、任务光效、弹窗这些常驻层全清掉
  //   （之后某个临时层收尾时又按 indexOf=-1 删掉了别人，弹窗看不见、剧情锁死）。现在：还没开局之前挂上的都算常驻，脚本跑完就标、之后几秒再补标几次
  { const tag = () => { try { if (S.started) return; for (const o of S.overlay) if (o) o._keep = 1; } catch (e) {} };
    const go = () => { tag(); for (const ms of [500, 1500, 3000, 6000, 12000]) setTimeout(tag, ms); };
    if (document.readyState !== 'loading') setTimeout(go, 0); else document.addEventListener('DOMContentLoaded', () => setTimeout(go, 0));
    window.addEventListener('load', () => setTimeout(tag, 0)); }
  function applyLoad(d) {
    try { if (!S.started) for (const o of S.overlay) if (o) o._keep = 1; } catch (e) {}   // 11-27：还没开局就读档（意外重载后自动接档）——这时候挂着的都是各模块的常驻层，先标上再清
    try { if (typeof battle !== 'undefined' && battle) { try { endBattle(true); } catch (e) {} battle = null; } } catch (e) {}
    try { dialog = null; } catch (e) {} try { choice = null; } catch (e) {} try { sysPanel = null; } catch (e) {}
    // 旧档没有队友状态时，按冷启动初始化，不能沿用上一个槽的血量和穿戴。
    S.allies = d.allies || {};
    S.allyEq = d.allyEq || {};
    S.hero = fixHero(d.hero); S.flags = d.flags || {}; window.R779MigrateGear?.(S.hero,S.flags); S.party = d.party || []; S.sk4 = d.sk4 || {}; S.skillLv = d.skillLv || {}; window.R854?.restore?.();
    if (S.flags.auc_sword && window.R810) R810.auctionSword();
    const returned = window.GEARFUSE?.refundBlockedGems(S.hero);
    window.R813?.restore();
    S.quest = d.quest || ''; if (d.uiTheme) S.uiTheme = d.uiTheme; S.started = true; S.menu = null;
    S.fade = 0; S.flash = 0; S.hud = true; for (let i = S.overlay.length - 1; i >= 0; i--) if (!(S.overlay[i] && S.overlay[i]._keep)) S.overlay.splice(i, 1);   // 11-10：模块开机时挂上的常驻层（钓鱼、菜园布置、竹牌、厨房……）读档后要留着，只清临时弹层
    world.hold = false; world.locked = false; world.path = null; world.walkTarget = null; world.pending = null;
    try { (S.party || []).forEach(k => { if (typeof allyState === 'function') allyState(k); }); } catch (e) {}
    const name = d.map && TMAPS[d.map] ? d.map : 'qingzhu_court';
    tileSetMap(name, d.x / 64 - .5, d.y / 64 - .8, d.face || 'down');
    // 旧后山的存档坐标可能在水中。只在落点无效时沿用新地图选好的安全位置。
    if(name==='tj_market' && window.R779Maps?.get(name)?.market && !canStand(world.map.T,d.x,d.y)) d={...d,x:world.player.x,y:world.player.y};
    if (name === 'tj_houshan' && window.R768HS && !canStand(world.map.T, d.x, d.y)) {
      d = {...d, x:world.player.x, y:world.player.y};
    }
    S.scene = drawMap;
    const pl = world.player; if (pl) { pl.x = d.x; pl.y = d.y; pl.moving = false; pl.face = d.face || 'down'; }
    world.cam = null;
    setTimeout(() => { try { const p = world.player; if (world.mapName===name && p) { p.x = d.x; p.y = d.y; } world.cam = null; } catch (e) {} }, 60);
    for (const o of [window.RES_ONCE, window.LIB_SAID]) if (o) for (const k in o) delete o[k];   // 同一次开着游戏读回旧档：「演过没有」跟着重新算
    calmN = 0; pending = false; REPAIR.on = false;
    T()('读取存档：' + (d.title || name), 1800);
    try { repair(); } catch (e) { console.warn('R145 repair', e); }
    if (returned) {
      // 载入插画和自动接档提示结束后仅提示一次。切到另一份存档就取消。
      const hero = S.hero;
      setTimeout(function notifyRefund() {
        if (S.hero !== hero || !S.started) return;
        if (window.LOADING_SHOWN?.() || S.toast || S.menu || !safeNow() || S.scene !== drawMap) {
          setTimeout(notifyRefund, 250);
          return;
        }
        T()('镶嵌规则更新，' + returned + '颗宝石已退回背包', 4000);
      }, 250);
    }
  }
  window.loadGame = function (s) { const d = readSlot(s); if (!d) { T()('这个存档是空的', 1600); return false; } if(window.R779Limit()&&((d.flags?.fz>0)||/^wyt_?f?[2-9]/.test(d.map)||(d.party||[]).some(k=>k==='shenle'||k==='luochen'))){T()('该存档包含后续内容，请在完整版读取。存档已保留。',2800);return false;} applyLoad(d); return true; };

  // ---------------- 菜单里：存档 / 读档 ----------------
  async function slotMenu() {
    if (S.menu) { try { closeMenu(); } catch (e) { S.menu = null; world.locked = false; } }
    while (true) {
      const i = await choose('存档 / 读档', SLOTS.map(META).concat(['返回']));
      if (i == null || i >= SLOTS.length) return;
      const s = SLOTS[i], has = !!readSlot(s);
      const acts = [], keys = [];
      if (s !== 'auto') { acts.push('存到这里'); keys.push('save'); }
      if (has) { acts.push('读取这个存档'); keys.push('load'); }
      if (has && s !== 'auto') { acts.push('删除这个存档'); keys.push('del'); }
      acts.push('返回'); keys.push('back');
      const j = await choose(META(s), acts); const a = keys[j];
      if (a === 'save') writeSlot(s);
      else if (a === 'load') { if (loadGame(s)) return; }
      else if (a === 'del') { ls.del(KEYS[s]); T()('已删除存档 ' + s, 1400); }
    }
  }
  window.GX_SLOTMENU = slotMenu;

  // 菜单右上角加一个「存档」按钮（在「换肤」左边）
  if (typeof menuLayout === 'function') {
    // 作者 11-11：「把存档功能放进行囊的单独列表」—— 行囊左侧分页最后加一页「存档」，点它直接打开存档页（右上角那个小按钮去掉）
    menuUpdate = (orig => function () { try { if (!MTABS.includes('存档')) MTABS.push('存档'); } catch (e) {} const r = orig.apply(this, arguments); try { const m = S.menu; if (m && MTABS[m.tab] === '存档') { m.tab = m._lastTab || 0; const f = window.GX_SLOTMENU || slotMenu; Promise.resolve(f()).then(v => { if (v === undefined && f !== slotMenu) {} }); } else if (m) m._lastTab = m.tab; } catch (e) {} return r; })(menuUpdate);
    /* 右上角「存档」小按钮已挪进左侧分页 */
    /* 右上角存档按钮不再画 */
  }

  // ---------------- 标题画面：有存档就先问「继续 / 重新开始」 ----------------
  // main() 在 index.html 内联脚本里早于本文件就跑了，直接包装 titleScreen 来不及；
  // 所以标题里留了 GX_CONTINUE 钩子，由这里实现：返回 true = 已读档（标题挂起），false = 重新开始（照常进章节选择）。
  const titleBg = () => {
    const now = performance.now() / 1000;
    if (typeof has === 'function' && has('title_art')) { const z = 1.04 + Math.sin(now * .15) * .02; ctx.save(); ctx.translate(W / 2, H / 2); ctx.scale(z, z); drawImageFit(IMG.title_art, -W / 2, -H / 2, W, H); ctx.restore(); }
    else { const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#060a1e'); g.addColorStop(1, '#1b2a4a'); ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
    const gg = ctx.createLinearGradient(0, 0, W * .6, 0); gg.addColorStop(0, 'rgba(5,8,25,.55)'); gg.addColorStop(1, 'rgba(5,8,25,0)'); ctx.fillStyle = gg; ctx.fillRect(0, 0, W, H);
    ctx.save(); ctx.textAlign = 'center'; ctx.font = `150px ${BRUSH}`; textOutline('孤星问道', W * .3, 250, '#ffe08a', '#2a0f00', 10);
    ctx.font = `600 30px ${FONT}`; ctx.fillStyle = '#e8dcc0'; ctx.fillText('卷一 · 九曜剑典', W * .3, 320); ctx.restore();
  };
  window.GX_CONTINUE = async function () {
    if (!anySave()) return false;
    S.scene = titleBg;
    const i = await choose('孤星问道 · 卷一', ['继续游戏', '重新开始']);
    if (i !== 0) return false;
    const ne = SLOTS.filter(readSlot); let s = ne[0];
    if (ne.length > 1) { const j = await choose('读取哪个存档？', ne.map(META).concat(['返回'])); if (j == null || j >= ne.length) return window.GX_CONTINUE(); s = ne[j]; }
    try { await fadeOut(400); } catch (e) {}
    loadGame(s); return true;
  };

  // R168 标题「前尘再续」：列出有内容的存档（地点 · 修为 · 时间）挑一个读；返回 true = 已读档
  window.GX_PICKLOAD = async function () {
    const ne = SLOTS.filter(readSlot); if (!ne.length) return false;
    const j = await choose('前尘再续 · 选择存档', ne.map(META).concat(['返回']));
    if (j == null || j >= ne.length) return false;
    try { playSnd('ui_confirm'); } catch (e) {}
    try { await fadeOut(400); } catch (e) {}
    loadGame(ne[j]); return true;
  };

  // 作者 11-11：「有时候玩着玩着就突然回到主界面」—— 多半是手机浏览器内存吃紧、把页面整个重新载入了（不是游戏自己跳的）。
  //   补救：开局后在本标签页记一个「正在玩」标记；页面被意外重载、回到主界面时，直接从最近的自动存档接着玩（自动存档每 20 秒滚动一次），不用玩家自己去「前尘再续」。
  setInterval(() => { try { if (S.started && !window.GX_GOING_HOME) sessionStorage.setItem('gx_alive', '1'); } catch (e) {} }, 3000);
  window.GX_RESUME = async function (inner) {
    // R1220 测试跳关台：测试版（没有 GX_RELEASE）等整页脚本载完，交给 r1220tj/jump.js（跳关 / 直接接最近存档）；它自己再回调这里（inner=true）
    if (!inner && !window.GX_RELEASE) { for (let i = 0; i < 1200 && document.readyState === 'loading'; i++) await new Promise(r => setTimeout(r, 50)); await new Promise(r => setTimeout(r, 30)); if (typeof window.GX_RESUME_TJ === 'function') return window.GX_RESUME_TJ(); }
    let alive = null; try { alive = sessionStorage.getItem('gx_alive'); sessionStorage.removeItem('gx_alive'); } catch (e) {}
    try { if (sessionStorage.getItem('gx_home')) { sessionStorage.removeItem('gx_home'); return false; } } catch (e) {}   /* 玩家自己点了「返回主界面」：不自动接档 */
    if (alive !== '1' || !readSlot('auto')) return false;
    // 11-27：意外重载后的自动接档原来跑得太早——后面的脚本还没载完就读档：
    //   ① 那一刻各模块挂在 S.overlay 的常驻层还没标 _keep，读档时被当成临时弹层全清掉（升级面板、传送阵、任务页、厨房 / 菜园界面……之后都画不出来）；
    //   ② 存档所在的地图如果是后面脚本才登记的（各处室内），会被当成「没有这张图」扔回青竹小院。
    //   现在等整页脚本都跑完（DOMContentLoaded 之后再让一拍，常驻层都标好）才读档。
    for (let i = 0; i < 1200 && document.readyState === 'loading'; i++) await new Promise(r => setTimeout(r, 50));
    await new Promise(r => setTimeout(r, 30));
    try { await fadeOut(300); } catch (e) {}
    if (!loadGame('auto')) return false;
    setTimeout(() => T()('刚才画面意外中断了，已从最近的进度接着玩', 2600), 900); return true;
  };
  // 自由走动时每 20 秒滚动自动存档（最近进度），外加原有的升级 / 领悟后 saveGame()
  setInterval(() => { try { if (calmN >= 3 && autoSafe()) autoWrite(); else pending = true; } catch (e) {} }, 20000);
})();
