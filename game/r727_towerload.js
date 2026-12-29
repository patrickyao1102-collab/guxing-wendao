// ================= R727 · 万妖塔分层 / 首领载入画面（只进测试版）=================
// 作者 12-12 定的规则：
//   从塔外进万妖塔 → 放万妖塔通用图（R656 wanyao，照旧）；
//   换到另一层 → 放这一层的专属插画（第六层 Codex R725「不散朝」，其余用 r478/illu）；
//   进首领房间 → 放首领专属插画（Codex R726），右上角在题名下面配首领来历小故事；
//   同一层里换房间 → 继续用这一层的插画。
// 首领插画先用 Sol 版（远景没有成排柱子灯笼）；window.R727_YWS = 'astra' 换回 Astra 版。window.R727_OFF = true 整个关掉。
(function () {
  if (window.R727) return;
  const V = '?v=1';
  const FLOOR = { 1: 'r478/illu/wyt_f1.webp', 2: 'r478/illu/wyt_f2.webp', 3: 'r478/illu/wyt_f3.webp', 4: 'r478/illu/wyt_f4.webp', 5: 'r478/illu/wyt_f5.webp', 6: 'r727/f6.webp' };   // 12-23：一到五层的插画早就画好了，只是新房间（wyt2_4 这些）没接上，换层还在放通用图
  // 一到五层：插画 Codex R1046，来历 Gemini（12-23）
  const BOSS = {
    wyt_f1c: { name: '彼岸花精 · 绛蘅', src: () => 'r727/boss_jh.webp', lore: '她本是开在古战场的一株彼岸花，无人收尸的白骨与残魂养出了她的灵智。她替路过的活人织梦，让他们再见死去的故人，又把那些放不下的苦统统吞进自己腹中。苦吞得越多，她越像个人，可走进这片花海的人，从此再也没有醒过。' },
    wyt2_5: { name: '白虎之魂 · 玄锋', src: () => 'r727/boss_xf.webp', lore: '北关守将，披着残破银甲，背对城池，死死望着关外。他周身缠满浓重白虎妖气，手里拄着一杆旧长戟。' },
    wyt3_5: { name: '沉渊龙女 · 霁月', src: () => 'r727/boss_jy.webp', lore: '东海龙族的小公主，生来性子孤傲。当年大潮扑向人族城池，龙族冷眼旁观，唯独她违抗族令，潜入狂澜之下，硬生生吐出本命龙珠托住整座城基。城终究沉进了海底，她却半步不退，任凭龙威日渐耗损，托到今天，仍旧不肯松手。' },
    wyt4_5: { name: '堕凰 · 焚羽', src: () => 'r727/boss_fy.webp', lore: '原是灵凰少年，当年轻信了炼丹的修士。对方说只借一根羽毛入药，后来却将他生生按进丹炉，以阵火日夜炼血。他拼死爬出炉火，沦为满身戾气的堕凰，羽翼焦黑如炭。如今火海翻涌，他谁也不肯放近，只死死守着一枚早已冷掉的卵。' },
    wyt5_5: { name: '负城庙祝', src: () => 'r727/boss_mz.webp', lore: '没人知道这庙祝修行了多少年，只见他背上稳稳驮着一整座小城。城里的人不知何时全都出了门，街巷空荡，半点人声也无。他却像什么都没变过，天天照旧在冷清的庙里上香点灯，静静守着城门，不许任何外人碰这里的一块砖。' },
    wyt6_5: { name: '幽冥帝君 · 殷无赦', src: () => window.R727_YWS === 'astra' ? 'r727/boss_yws_astra.webp' : 'r727/boss_yws.webp',
      lore: '八百年前，殷国覆灭，太子殷无赦带着半枚玉玺逃出城，又杀回来复了国。登基第一道诏，他把满城百姓编进军籍，连孩童腕上也系上了兵牌。孤城终究再破，他却划去降书上自己的名字，回殿端坐，不肯散朝。如今那座宫殿困在塔中，满朝文武没有一个敢退，随他一跪，就是八百年。' } };
  const floorOf = m => { const r = /^wyt_?f?(\d)/.exec(m || ''); return r ? +r[1] : 0; };

  const ART = {};
  function art(src, key) { let a = ART[src]; if (!a) { a = ART[src] = { im: new Image(), ok: false, swap: 1, need: 1, min: 0, key, col: '#FFF2D5', use() {} };
      a.im.onload = () => { a.ok = true; }; a.im.onerror = () => { a.bad = true; }; a.im.decoding = 'async'; a.im.src = src + V; } return a; }
  // 进塔就把这几张在后台下好
  function preload(n) { if (n === 2) for (const m in PAGE) if (m !== 'wyt2_8') art(pageOf(m), 'r727_p' + m); for (const f of [n, n + 1]) if (FLOOR[f]) art(FLOOR[f], 'r727_f' + f); for (const m in BOSS) if (floorOf(m) === n || (n === 5 && m === 'wyt6_5')) art(BOSS[m].src(), 'r727_' + m); }

  // 二层六处各有一张过图插画（Codex R1253，12-25）；城楼头一次进仍是玄锋那张带来历的，以后换成城楼
  const PAGE = { wyt2_4: 1, wyt2_5: 1, wyt2_6: 1, wyt2_7: 1, wyt2_8: 1, wyt2_9: 1 }, pageOf = m => PAGE[m] && 'r478/illu/' + m + '.webp';
  const SEEN = {};   // 头一次进首领那间，插画停四秒半，让人读完来历；再进就不停
  let base = null, last = null, bossOn = null;
  function pick(to, from) {
    if (window.R727_OFF) return null;
    const ft = floorOf(to); if (!ft) return null;
    const ff = floorOf(from);
    if (BOSS[to] && from !== to && !(PAGE[to] && SEEN[to])) { const a = art(BOSS[to].src(), 'r727_' + to); if (!a.bad) { bossOn = to; a.min = SEEN[to] ? 0 : 4500; SEEN[to] = 1; return a; } }
    if (!ff) return null;   // 从塔外进来：交给 R656（万妖塔通用图）
    if (PAGE[to]) { const p = art(pageOf(to), 'r727_p' + to); if (!p.bad) return p; }
    const fs = FLOOR[ft]; if (!fs) return null;
    const a = art(fs, 'r727_f' + ft); return a.bad ? null : a;
  }
  function wrap() {
    if (typeof window.LOADING_MAP_ART !== 'function' || !window.LOADING_MAP_ART.__r656) return false;
    if (window.LOADING_MAP_ART.__r727) return true;
    base = window.LOADING_MAP_ART;
    const f = function (to, from) {
      if (arguments.length < 2) { if (last && last.to === to) return last.a; let a = null; try { a = base(to); } catch (e) {} return a; }
      bossOn = null; let a = null; try { a = pick(to, from); } catch (e) { a = null; }
      if (!a) { try { a = base(to, from); } catch (e) { a = null; } }
      last = { to, a }; if (floorOf(to)) preload(floorOf(to)); return a; };
    f.__r656 = 1; f.__r727 = 1; window.LOADING_MAP_ART = f; return true; }
  if (!wrap()) { let n = 0; const iv = setInterval(() => { if (wrap() || ++n > 150) clearInterval(iv); }, 200); }

  const bossNow = () => { try { return bossOn && typeof world !== 'undefined' && world.mapName === bossOn && last && last.to === bossOn && last.a && last.a.ok ? BOSS[bossOn] : null; } catch (e) { return null; } };

  // 首领插画：人物在左，题名挪到右上角
  function wrapPlace() {
    if (window.LOADING_TITLE_PLACE && window.LOADING_TITLE_PLACE.__r727) return true;
    const o = window.LOADING_TITLE_PLACE || null;
    const f = function (im, m, now) {
      const B = bossNow();
      if (!B || !im) return o ? o.apply(this, arguments) : null;
      const r = o ? o.apply(this, arguments) : null;
      const iw = im.naturalWidth || im.width || 400, ih = im.naturalHeight || im.height || 160;
      const h = r ? r.h : Math.min(120, ih), w = r ? r.w : Math.round(iw * h / ih);
      return { x: 1280 - 70 - Math.min(w, 470), y: 40, w: Math.min(w, 470), h: Math.round(h * Math.min(1, 470 / w)), a: r ? r.a : 1 };
    };
    f.__r727 = 1; window.LOADING_TITLE_PLACE = f; return true;
  }
  // 题名下面：首领名 + 来历（代替这张图的地图来历）
  function wrapDone() {
    if (window.LOADING_TITLE_DONE && window.LOADING_TITLE_DONE.__r727) return true;
    const o = window.LOADING_TITLE_DONE || null;
    const f = function (TR, info) {
      const B = bossNow(); if (!B) return o ? o.apply(this, arguments) : undefined;
      if (!TR) TR = { x: 1280 - 70 - 470, y: 40, w: 470, h: 70 };
      const FN = typeof FONT !== 'undefined' ? FONT : 'sans-serif';
      const x = Math.min(TR.x, 1280 - 70 - 470), maxW = 1280 - 60 - x;
      ctx.save(); ctx.globalAlpha = info && info.a != null ? info.a : 1;
      ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.lineJoin = 'round';
      let y = TR.y + TR.h + 14;
      ctx.font = `600 26px ${FN}`; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(8,6,4,.7)'; ctx.strokeText(B.name, x, y); ctx.fillStyle = '#e8c87a'; ctx.fillText(B.name, x, y);
      y += 42;
      const lg = ctx.createLinearGradient(x, 0, x + 160, 0); lg.addColorStop(0, 'rgba(232,194,122,.75)'); lg.addColorStop(1, 'rgba(232,194,122,0)'); ctx.fillStyle = lg; ctx.fillRect(x, y - 8, 160, 1.5);
      ctx.font = `20px ${FN}`; const L = []; let s = '';
      for (const ch of B.lore) { if (ctx.measureText(s + ch).width > maxW && s && !/[，。、；：！？]/.test(ch)) { L.push(s); s = ''; } s += ch; } if (s) L.push(s);
      const lh = 31, ph = L.length * lh + 16;
      ctx.fillStyle = 'rgba(6,5,4,.42)'; if (typeof ctx.filter === 'string') { ctx.filter = 'blur(14px)'; ctx.fillRect(x - 16, y - 8, maxW + 28, ph); ctx.filter = 'none'; } else ctx.fillRect(x - 16, y - 8, maxW + 28, ph);
      ctx.shadowColor = 'rgba(0,0,0,.75)'; ctx.shadowBlur = 6; ctx.fillStyle = '#f3e8cf'; ctx.lineWidth = 3;
      L.forEach((t, i) => { ctx.strokeText(t, x, y + i * lh); ctx.fillText(t, x, y + i * lh); });
      ctx.restore();
    };
    f.__r727 = 1; window.LOADING_TITLE_DONE = f; return true;
  }
  { let n = 0; const iv = setInterval(() => { const a = wrapPlace(), b = wrapDone(); if ((a && b && window.LOADING_TITLE_DONE) || ++n > 150) clearInterval(iv); }, 200); }

  window.R727 = { FLOOR, BOSS, floorOf, get last() { return last; }, get boss() { return bossOn; } };
})();
