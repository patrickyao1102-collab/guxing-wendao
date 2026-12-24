// ================= 换图载入画面：地面 / 物件没载好之前不再露出绿底，显示载入进度条；并提前预载相邻地图 =================
(function () {
  if (typeof S === 'undefined' || !S.overlay) return;
  let shown = 0, prog = 0, mapAt = null, t0 = 0, forced = null, readyAt = null;
  // 当前地图还差多少图没载好（0~1）
  // 作者 11-06：进度条走满之前，本地图的配乐也要缓冲好（最多等 8 秒，网络太慢就先进图，曲子随后接上）
  const aw = { m: null, t: 0 };
  function musicOk() { if (!window.BGM29 || !BGM29.ready) return true; if (aw.m !== world.mapName) { aw.m = world.mapName; aw.t = performance.now(); } if (performance.now() - aw.t > (window.LOAD_MUSIC_WAIT || 30000)) return true; return BGM29.ready(); }   // R649：等配乐的上限可由 LOAD_MUSIC_WAIT 改（测试版 4 秒）
  // 作者 11-07：手机上图早就到齐了，还要再干等配乐好几秒 → 图到齐后最多再等 3 秒配乐，曲子随后接上
  let imgOkMap = null, imgOkT = 0;
  // 作者 11-08：「我不怕时间长，一定要把所有东西准备好、保证玩的时候不卡，才可以加载完毕」
  // → 弹窗拆件（领悟 / 升级 / 战斗结算）、字体等登记进 PRELOAD，没下完就一直停在载入插画上；配乐也等缓冲好（最多 30 秒防死等）
  let pend = 0; const pendList = new Set();
  window.PRELOAD = (name, p) => { if (!p || !p.then) return p; pend++; pendList.add(name); const done = () => { pend--; pendList.delete(name); };
    Promise.race([p, new Promise(r => setTimeout(r, 60000))]).then(done, done); return p; };
  window.PRELOAD_PENDING = () => [...pendList];
  // 游戏字体（r86 装的霞鹜文楷 / 东方大楷）：装进 document.fonts 才算好（最多等 20 秒）
  try { const has = n => { try { for (const f of document.fonts) if (f.family.replace(/"/g, '') === n && f.status === 'loaded') return true; } catch (e) {} return false; };
    PRELOAD('字体', new Promise(res => { const t0 = performance.now(); const iv = setInterval(() => { if ((has('GuxingKai') && has('GuxingDF')) || performance.now() - t0 > 20000) { clearInterval(iv); res(); } }, 150); })); } catch (e) {}
  // R163 书法题名：换图时先把这张图的两版题名下好（最多等 8 秒，没有就用电脑字）
  const TIM = {}, TIT = {};
  const titleLoad = m => { if (!m || TIM[m]) return; TIM[m] = {}; TIT[m] = performance.now();
    // R478：题名图换新样式（Codex A 行草横题 / B 宋刻横题 / C 隶书双行，作者还没挑）时，设 window.LOADING_TITLE_SRC = (地图id, 'light'|'dark') => 图片地址 就行，返回空就算这张图没有题名
    for (const v of ['light', 'dark']) { const im = new Image(); im.onload = () => { TIM[m][v] = im; }; im.onerror = () => { TIM[m][v] = null; }; let src = 'r163/' + m + '_' + v + '.webp'; try { if (window.LOADING_TITLE_SRC) src = LOADING_TITLE_SRC(m, v); } catch (e) {} if (src && m === 'wyt6_5') src = src.replace(/\?.*$/, '') + '?v=2'; if (src) im.src = src; else TIM[m][v] = null;   /* 永夜殿题名 12-23 重写过（R1045） */ } };
  const TITLE_IM = (m, v) => { titleLoad(m); return TIM[m] && TIM[m][v] || null; };
  // R479：测试面板换题字样式（A 行草 / B 宋刻 / 旧版）后，把已经下好的题名清掉，下一帧按新样式重新要
  window.LOADING_TITLE_RESET = () => { for (const k in TIM) delete TIM[k]; for (const k in TIT) delete TIT[k]; };
  const titleReady = () => { const m = world.mapName; titleLoad(m); const t = TIM[m]; return !t || ('light' in t && 'dark' in t) || performance.now() - TIT[m] > 8000; };
  const extraReady = () => { try { const e = window.MAP_EXTRA_READY ? MAP_EXTRA_READY(world.mapName) : 1; return e == null ? 1 : e; } catch (e) { return 1; } };
  function readiness() { const r = Math.min(imgReady(), extraReady() < 1 ? .9 * extraReady() + .05 : 1); if (r < 1) { imgOkMap = null; return r; }
    if (forced === world.mapName || S.scene !== drawMap) return r;
    if (pend > 0 || !titleReady()) return .96;
    if (imgOkMap !== world.mapName) { imgOkMap = world.mapName; imgOkT = performance.now(); }
    return performance.now() - imgOkT < (window.LOAD_MUSIC_WAIT || 30000) && !musicOk() ? .97 : r; }
  function imgReady() {
    const m = world.map; if (!m || S.scene !== drawMap) return 1;
    if (forced === world.mapName) return 1;   // 玩家在“网络很慢”提示里点了继续
    // 老式整图地图（藏经阁、后山等）：底图必须到齐
    if (!m.tile) { const k = m.img; if (!k) return 1; return IMG[k] && IMG[k].width > 8 ? 1 : 0; }
    const d = m.def; if (!d || !d.baked) return 1;
    const g = d.baked.ground, objs = d.baked.objs || [];
    if (window.CX2_LAZY_LD && /^cx2g_/.test(g || '') && !IMG[g]) CX2_LAZY_LD(g.slice(5));
    let n = 0, ok = 0; for (const o of objs) { if (!o.img) continue; n++; if (IMG[o.img]) ok++; }
    return (IMG[g] ? .65 : 0) + .35 * (n ? ok / n : 1);
  }
  window.MAP_READY = () => readiness() >= 1;
  // 同一张图里换场面（比如青竹小院床边换时辰）也要过一次载入插画：下一帧当成刚进图
  window.LOADING_KICK = () => { mapAt = null; readyAt = null; shown = 1; };
  window.MAP_LOADING = () => { try { return readiness() < 1; } catch (e) { return false; } };
  // 作者 11-08：载入画面换成 Codex R157 十款插画（每次换图随机抽一张，整个载入过程用同一张）+ 黑金进度条
  const LB = { im: [], idx: -1, parts: {}, tip: '' };
  // 作者 11-08：换成作者勾选的 22 张（R157 作者已选合集：主选 8 + 人物特写 14）。[编号, 左上亮(1)=墨黑题名 / 暗(0)=米白金题名, 角色]
  const SEL = [["NH01",0,""],["01",0,""],["03",0,""],["04A",1,""],["04B",1,""],["05",0,""],["06",0,""],["08",0,""],["09",0,""],["LC02",0,"luochen"],["LC03",0,"luochen"],["LC04",0,"luochen"],["YG01",0,""],["YG02",0,""],["YT01",0,"yunting"],["YT02",0,"yunting"],["YT03",0,"yunting"],["LX01",0,"linxue"],["LX02",0,"linxue"],["LX03",0,"linxue"],["SL01",0,"shenle"],["SL03",0,"shenle"],["E2",0,"luochen"],["NA01",0,""],["NA02",0,""],["NA09",0,""],["NA20",0,""],["NA33",0,""],["NA35",0,""],["NA53",0,""],["NA55",0,""],["NA56",0,""],["NA57",0,""],["NA58",0,""],["NA59",0,""],["NA61",0,""],["NA64",0,""],["NA65",0,""],["NA66",0,"yunting"],["NA67",0,""],["NA70",0,""],["NA74",0,""],["NA75",0,""],["NA77",0,""],["NA86",0,"yunting"],["NB01",0,""],["NB02",0,""],["NB13",0,""],["NR14304",0,""],["NR157LC01",0,"luochen"],["NR157YG03",0,""],["NR157bg04",1,""],["NR157bg07",1,""],["NND28",0,""],["NAD01",0,"yunting"],["NAD02",0,"shenle"],["NAD05",0,"linxue"],["NAD08",0,"linxue"],["NAD10",0,"linxue"],["NGD01",0,"yunting"],["NGD02",0,"shenle"],["NGD04",0,"shenle"],["NGD05",0,"linxue"],["NGD09",0,"shenle"],["NGD10",0,"linxue"],["NND11",1,"yunting"],["NND12",0,"luochen"],["NND13",0,"shenle"],["NND15",1,"yunting"],["NND16",1,"shenle"],["NND17",0,"yunting"],["NND19",0,"shenle"],["NND20",0,"linxue"],["NND21",0,""],["NND25",1,""],["NND26",1,""],["NND30",0,""],["NBD32",0,"yunting"],["NBD34",0,"linxue"]];   // 作者 11-09 选片页：原 22 张全留 + 新勾 34 张（以 N 开头）
  const LCOL = SEL.map(s => s[1] ? '#25292A' : '#FFF2D5');
  // 作者 11-09：小提示每 7 秒自动换一条（加载久了也不会一直是同一句），点一下马上换下一条；玩法和剧情穿插着放
  const TIPS = ["【玩法】点地面行走，点人说话；地图边缘的光阵通往别处", "【玩法】野外的鬼火、兽火碰到就开打：绿弱、蓝同级、紫精英、红越级", "【玩法】问道录的「技能」页，点一下已选中的招式就能看详情、参悟升重", "【玩法】卷册在天剑集市 · 典籍阁有售，参悟升重要用", "【玩法】打不过就先去别处历练，等级上去了再回来", "【玩法】按 M 或点左上角小地图，可以看整张地图", "【玩法】宝箱多藏在不起眼的角落", "【玩法】星旋偶尔会多嘴两句，听听也许有用", "【玩法】战斗里怒气攒满 100，就能施展必杀", "【玩法】青竹小院里的东西，点一点会有作者留下的彩蛋", "【玩法】问道录里的「存档」能手动存三个档；在地图上走动时也会自动存档", "【玩法】商铺里能买也能卖，用不上的东西换成灵石", "【剧情】叶孤星生来便被断为「天煞孤星」，修炼多年仍困在练气，受尽同门冷眼", "【剧情】十八岁生辰之夜，一颗流星坠入后山——半块黑玉里，沉睡万古的星魂星旋就此醒来", "【剧情】残本《九曜剑典》重现人间，孤星自此问道九天", "【剧情】游戏改编自原著小说《孤星问道》，开始界面的「原著长卷」里有更多故事"];
  if (window.GX_RELEASE) for (let i = TIPS.length - 1; i >= 0; i--) if (/钓|菜园|种地/.test(TIPS[i])) TIPS.splice(i, 1);   // 作者 11-16：正式版关掉种地 / 钓鱼
  let tipT = 0; const recent = [];
  // 作者 11-09：加载时点一下，插画也一起换一张（青竹专属插画那套照旧由它自己轮换）
  // 作者 11-09：第一次加载固定用「一剑止雨」（NA74），之后才随机
  // 作者 11-09：第一次加载在「一剑止雨」（NA74）和「生辰又见流星」（NB01）里二选一，之后才随机
  const FIRST_ART = ['NA74', 'NB01', '01'][Math.floor(Math.random() * 3)];   // 作者 11-11：花树系舟换成「叶孤星拿风铃」（01）   // 作者 11-10：存档页背景「花树系舟」（作者从一千多张里挑的）也进第一次加载三选一
  const ixOf = id => SEL.findIndex(x => x[0] === id), okI = i => i >= 0 && LB.im[i] && LB.im[i].ok;
  // 作者 11-09：「星落襁褓」（叶擎苍看着襁褓里的叶孤星，NB13）只在生辰夜送残本之后那次载入出现一次，平时极少抽到
  const RARE = 'NB13';
  const firstArt = () => { try { const F = S.flags || {};
    if (F.nb13_pending) { const i = ixOf(RARE); if (okI(i)) return i; }
    if (F.first_art) return -1; const i = ixOf(FIRST_ART); if (okI(i)) return i; for (const id of ['NA74', 'NB01', '01']) { const j = ixOf(id); if (okI(j)) return j; } return -1; } catch (e) { return -1; } };
  const rareOut = i => !(SEL[i] && SEL[i][0] === RARE) || Math.random() < .04;
  // 作者 11-11：「第一次加载的时候只放三张插画作为加载图，但是我发现第一次加载还会加载别的图」—— 还没进过游戏（第一次载入）时，点屏幕换图、兜底抽图都只在这三张里换
  const FIRST3 = ['NA74', 'NB01', '01'];
  const isFirstLoad = () => { try { return !(S.flags && S.flags.first_art); } catch (e) { return true; } };
  const firstOk = i => !isFirstLoad() || FIRST3.includes(SEL[i] && SEL[i][0]);
  const nextArt = () => { try { if (LB.qz && LB.qz.ok) return; const rd = LB.im.map((o, i) => o && o.ok && metOk(SEL[i][2]) ? i : -1).filter(i => i >= 0 && i !== LB.idx && rareOut(i) && firstOk(i)); if (rd.length) LB.idx = rd[Math.floor(Math.random() * rd.length)]; } catch (e) {} };
  // R177：玩法 + 已解锁的剧情随机抽；当前地图有原著摘句时，约三成概率抽一句原著。最近 10 条不重复
  const nextTip = () => {
    const G = window.GX_TIPS; let t = null;
    try {
      if (G) {
        const F = S.flags || {}, seen = F.seen_maps || {}, m = world.mapName;
        // 提到洛尘的，先认识他才出现。12-23 作者「这时候叶孤星还不知道云霆呢」：别的同伴、林溪、绛蘅也一样，玩法提示同查
        const lcOk = x => (!/洛尘/.test(x) || metOk('luochen')) && (!/云霆/.test(x) || !!(F.ch2_roam || F.ch2_night) || metOk('yunting')) && (!/林雪/.test(x) || metOk('linxue')) && (!/神乐/.test(x) || metOk('shenle')) && (!/林溪/.test(x) || !!(F.ch2_linyi || seen.lin_manor)) && (!/绛蘅/.test(x) || !!F.tw_clear_1);
        const nv = (typeof battle !== 'undefined' && battle) ? [] : ((G.novel || {})[m] || []).map(x => '【原著】' + x).concat(((G.hook || {})[m] || []).filter(lcOk).map(x => '【伏笔】' + x));
        const nvOk = nv.filter(x => !recent.includes(x));
        if (nvOk.length && Math.random() < .35) t = nvOk[Math.floor(Math.random() * nvOk.length)];
        else {
          const un = s => (!s[1] || seen[s[1]] || s[1] === m) && lcOk(s[0]);
          const pool = G.gameplay.filter(lcOk).map(x => '【玩法】' + x).concat(G.story.filter(un).map(s => '【剧情】' + s[0]), (G.story_hook || []).filter(un).map(s => '【伏笔】' + s[0]));
          const ok = pool.filter(x => !recent.includes(x)); const P = ok.length ? ok : pool;
          t = P[Math.floor(Math.random() * P.length)];
        }
      }
    } catch (e) {}
    if (!t) t = TIPS[Math.floor(Math.random() * TIPS.length)];
    recent.push(t); if (recent.length > 10) recent.shift();
    LB.tip = t; tipT = performance.now(); return t; };
  // 记下到过的地图（剧情提示按这个解锁）
  setInterval(() => { try { if (world && world.mapName && S.flags) { const sm = S.flags.seen_maps = S.flags.seen_maps || {}; sm[world.mapName] = 1; } } catch (e) {} }, 1000);
  const lbLoad = i => { if (LB.im[i]) return; const im = new Image(); LB.im[i] = { im, ok: false }; im.onload = () => { LB.im[i].ok = true; }; im.src = 'r157/sel/' + SEL[i][0] + '.webp'; };
  for (const k of ['track', 'fill_left', 'fill_mid', 'fill_right', 'head']) { const im = new Image(); im.onload = () => { LB.parts[k] = im; }; im.src = 'r157/progress/' + k + '.webp'; }
  { const im = new Image(); im.onload = () => { LB.parts.tw = im; }; im.src = 'r157/anim/head_twinkle_8f.webp'; }
  // 人物特写：这个角色已经认识（入过队）才会抽到，免得剧透
  const metOk = k => { if (!k) return true; try { const F0 = S.flags || {}; return !!((F0.met || {})[k] || (S.party || []).includes(k)); } catch (e) { return false; } };
  try { if (typeof joinParty === 'function') joinParty = (o => function (k) { try { (S.flags.met = S.flags.met || {})[k] = 1; } catch (e) {} return o.apply(this, arguments); })(joinParty); } catch (e) {}
  const USEf = () => SEL.map((s, i) => metOk(s[2]) ? i : -1).filter(i => i >= 0), pickU = () => { const U = USEf(); return U[Math.floor(Math.random() * U.length)]; };
  // 作者 11-08：「换地图会黑很久才出现插画，黑屏绝对不允许」→ 一开游戏就把全部 22 张载入插画下下来（每张约 200KB，共约 4.6MB），并登记进 PRELOAD：插画没下完不放行进第一张图
  let lbNext = -1;
  // 作者 11-09：先下最优的 16 张（叶孤星 / 星旋相关、开局就能抽到），这 16 张下完就放行进图；其余在后台接着下，下好的才会被抽到
  const FIRST = ['NA74', 'NB01', 'NH01', 'NB13', '01', '03', '05', 'YG01', 'YG02', 'NA01', 'NA20', 'NA33', 'NA35', 'NA53', 'NA55', 'NA64', 'NA65', 'NA70'];
  { const idx = id => SEL.findIndex(s => s[0] === id);
    const first = FIRST.map(idx).filter(i => i >= 0), rest = SEL.map((s, i) => i).filter(i => !first.includes(i));
    const wait = i => { lbLoad(i); const o = LB.im[i]; return new Promise(r => { if (o.ok) return r(); o.im.addEventListener('load', r); o.im.addEventListener('error', r); }); };
    const p1 = Promise.all(first.map(wait));
    p1.then(() => { let k = 0; const next = () => { if (k >= rest.length) return; const i = rest[k++]; wait(i).then(next); }; for (let j = 0; j < 4; j++) next(); });   // 后台 4 路并行慢慢下
    setTimeout(() => { try { window.PRELOAD && PRELOAD('载入插画', p1); } catch (e) {} }, 0); }
  window.LOADING_TIP = () => LB.tip;
  window.LOADING_ART_READY = () => LB.im.some(o => o && o.ok);
  const lbPick = () => { const ready = LB.im.map((o, i) => o && o.ok && metOk(SEL[i][2]) ? i : -1).filter(i => i >= 0 && i !== LB.idx && rareOut(i) && firstOk(i)); LB.idx = ready.length ? ready[Math.floor(Math.random() * ready.length)] : -1; nextTip();
    lbNext = pickU(); lbLoad(lbNext); };   // 每次换图后再预载一张，下次就有新图可抽
  function lbBar(p, now) { const P = LB.parts; if (!P.track) return false;
    ctx.drawImage(P.track, 160, 648, 960, 34);
    const w = 884 * Math.max(0, Math.min(1, p));
    if (w > 0 && P.fill_left && P.fill_mid && P.fill_right) {
      if (w >= 14) { ctx.drawImage(P.fill_left, 198, 661, 7, 8); for (let x = 205; x < 198 + w - 7; x += 12) { const cw = Math.min(12, 198 + w - 7 - x); ctx.drawImage(P.fill_mid, 0, 0, cw * 2, 16, x, 661, cw, 8); } ctx.drawImage(P.fill_right, 198 + w - 7, 661, 7, 8); }
      else { ctx.drawImage(P.fill_left, 198, 661, w / 2, 8); ctx.drawImage(P.fill_right, 198 + w / 2, 661, w / 2, 8); }
      const tw = P.tw; if (tw) { const f = Math.floor(now / 125) % 8; ctx.drawImage(tw, f * 96, 0, 96, 64, 198 + w - 24, 665 - 16, 48, 32); } else if (P.head) ctx.drawImage(P.head, 198 + w - 24, 649, 48, 32);
    }
    return true; }
  // 作者 11-08：「换图会黑一下再出现图片，这个绝对不准出现！」—— 过图不再先黑屏：旧地图上直接淡入这次要用的载入插画，换完图插画接着盖着，地图好了再淡出
  // 这张图用哪张专属插画：R478 每张地图专属插画（测试版，LOADING_MAP_ART）优先，其次青竹一带 R144 轮换那套（QZ_LOAD_ART），都没有就随机抽 R157
  const artFor = (to, from) => { let q = null; try { if (window.LOADING_MAP_ART) q = LOADING_MAP_ART(to, from); } catch (e) { q = null; } if (q) return q; return window.QZ_LOAD_ART ? QZ_LOAD_ART(to, from) : null; };
  const COVER = { on: false, to: null, from: null, t0: 0, ms: 220, idx: -1, qz: null };
  const anyArt = () => { const rd = LB.im.map((o, i) => o && o.ok && metOk(SEL[i][2]) ? i : -1).filter(i => i >= 0 && rareOut(i) && firstOk(i)); return rd.length ? rd[Math.floor(Math.random() * rd.length)] : -1; };
  function coverStart(to, ms) {
    let qz = null; try { qz = artFor(to, world.mapName); } catch (e) {} if (qz && !qz.ok && !qz.swap) qz = null;
    const fa = firstArt(); if (fa >= 0) qz = null; const idx = fa >= 0 ? fa : anyArt(); if (!qz && idx < 0) return false;   // 一张插画都还没下好（刚开机）：照旧
    Object.assign(COVER, { on: true, to, from: world.mapName, t0: performance.now(), ms: ms || 220, idx, qz }); return true; }
  function coverPaint() { if (!COVER.on || world.mapName !== COVER.from) return false;   // 只在换图之前（还停在旧图）画；一换图就交给下面的载入画面
    const B = COVER.qz && COVER.qz.ok ? COVER.qz.im : COVER.idx >= 0 && LB.im[COVER.idx] ? LB.im[COVER.idx].im : null; if (!B) return false;
    const a = Math.min(1, (performance.now() - COVER.t0) / COVER.ms); ctx.save(); ctx.globalAlpha = a; ctx.drawImage(B, 0, 0, W, H);
    const gb = ctx.createLinearGradient(0, H - 150, 0, H); gb.addColorStop(0, 'rgba(4,6,10,0)'); gb.addColorStop(1, 'rgba(4,6,10,.72)'); ctx.fillStyle = gb; ctx.fillRect(0, H - 150, W, 150); ctx.restore(); return true; }
  const layer = { draw(force) {
    if (coverPaint()) return;
    if (world.mapName !== mapAt) { const pv = mapAt; mapAt = world.mapName; readyAt = null; t0 = performance.now(); prog = 0;
      if (COVER.on) { LB.idx = COVER.idx; LB.qz = COVER.qz; nextTip(); lbNext = pickU(); lbLoad(lbNext); shown = 1; }   // 过图前已经盖上的那张插画接着用，不换图
      else { lbPick(); try { LB.qz = artFor(mapAt, pv); } catch (e) { LB.qz = null; } }
      { const fa = firstArt(); if (fa >= 0) { LB.idx = fa; LB.qz = null; } if (S.started && S.flags) { if (fa >= 0 && SEL[fa][0] === RARE) { S.flags.nb13_pending = 0; S.flags.nb13_shown = 1; LB.hold = performance.now() + 5600; } S.flags.first_art_try = 1; } }   // 11-11：不再一过图就算「第一次」用完——新游戏开场会连着切几张图，真正露脸的那张载入图被别的图顶掉；改成下面：第一次载入画面真的放了 2 秒以上才算
      if (LB.qz && !LB.qz.ok && !LB.qz.swap) LB.qz = null;   // 青竹专属插画还没下好：这一次就用 R157 插画，中途不再换图（R478 地图专属插画 swap=1：先用 R157 垫着，一下好立刻换上）
      COVER.on = false; }
    let r = force != null ? Math.min(.97, force) : readiness();
    if (LB.hold && performance.now() < LB.hold && forced !== world.mapName) r = Math.min(r, .99);   // 作者 11-11：星落襁褓（藏经阁回青竹那一次）停 5～6 秒
    if (LB.qz && LB.qz.min && LB.qz.ok && performance.now() - t0 < LB.qz.min && forced !== world.mapName) r = Math.min(r, .99);
    if (LB.qz && LB.qz.need && !LB.qz.ok && !LB.qz.bad && performance.now() - t0 < 12000 && forced !== world.mapName) r = Math.min(r, .99);   // 作者 12-02（测试版 R478 设 need）：演武广场、万妖塔各层的专属插画没下好之前不放行，免得一闪而过还是旧图   // 作者 11-08：从外面走进青竹，专属载入图至少露个脸
    // 兜底：只要这一帧地面画的还是绿色占位（不管哪条剧情路径进的图），就盖上载入画面
    if (window.__GPH && performance.now() - window.__GPH < 250 && forced !== world.mapName) r = Math.min(r, .6);
    // 11-10 作者：后庭钓鱼收竿后「跳到云海大亭、什么都没有」——同一次进图已经准备好过，中途某样东西（懒加载的图、占位地面、配乐）掉回 < 1 时，
    //   不再把整张载入插画重新盖上来（会盖住正在玩的画面、看着像跳了图又空着）；记下来是哪一项掉的，换图 / LOADING_KICK 照旧会盖。
    if (r >= 1) readyAt = mapAt;
    else if (readyAt === mapAt && force == null && S.scene === drawMap) { try { window.__LOAD_DROP = { map: mapAt, r, img: imgReady(), extra: extraReady(), pend, t: performance.now() }; } catch (e) {} r = 1; }
    // R850 修补：战斗里（开战等战场素材、首次出大招等特效）借用这张载入画面时，不写底层地图的题名 / 来历 / 原著摘句（地图还是开战前那张，比如演武广场、青竹小院，和这场仗无关）；
    //   素材好了立刻撤掉，不在战斗画面上留一层慢慢淡出的半透明载入图。
    const inB = typeof battle !== 'undefined' && !!battle;
    if (r >= 1) { shown = inB && force == null ? 0 : Math.max(0, shown - .08); if (!shown) return; } else shown = 1;
    if (shown > .5 && S.started && S.flags && S.flags.first_art_try && !S.flags.first_art && performance.now() - t0 > 2000) S.flags.first_art = 1;   // 第一次载入画面真露脸 2 秒才算用完
    prog += (r - prog) * .15; if (r < 1) prog = Math.min(prog, .97);
    const a = shown;
    ctx.save(); ctx.globalAlpha = a;
    if (!(LB.idx >= 0 && LB.im[LB.idx] && LB.im[LB.idx].ok)) { const rd = LB.im.map((o, i) => o && o.ok && metOk(SEL[i][2]) ? i : -1).filter(i => i >= 0 && rareOut(i) && firstOk(i)); if (rd.length) LB.idx = rd[Math.floor(Math.random() * rd.length)]; }   // 换图那一刻插画还没下好：下好一张就马上换上
    const QA = LB.qz && LB.qz.ok ? LB.qz : null;   // 作者 11-08：青竹一带用 R144 十二件小事插画，轮流放
    let B = QA ? QA.im : LB.idx >= 0 && LB.im[LB.idx] && LB.im[LB.idx].ok ? LB.im[LB.idx].im : null;
    if (!B && typeof IMG !== 'undefined' && IMG.title_art && IMG.title_art.width) B = IMG.title_art;   // 万一插画还没到：先铺标题封面，绝不露黑屏
    if (B) {   // R157 插画版
      if (QA) QA.use();
      const now = performance.now(), title0 = (world.map && world.map.def && world.map.def.title) || '', title = title0.replace(/^.*·\s*/, '') || title0, i = LB.idx;
      ctx.drawImage(B, 0, 0, W, H);
      const gb = ctx.createLinearGradient(0, H - 150, 0, H); gb.addColorStop(0, 'rgba(4,6,10,0)'); gb.addColorStop(1, 'rgba(4,6,10,.72)'); ctx.fillStyle = gb; ctx.fillRect(0, H - 150, W, 150);
      const four = false, col = QA ? (QA.col || '#FFF2D5') : LCOL[i], dark = col !== '#FFF2D5';
      const TI = inB ? null : TITLE_IM(world.mapName, dark ? 'dark' : 'light');
      // R478：题名画在哪儿（TR = 题名图实际画出来的框）交给 LOADING_TITLE_DONE，测试版在题名下面接着排「地图来历」；
      //       这张图没有书法题名（两版都 404）时，先问 LOADING_TITLE_MISSING 要不要自己补一个题名（它画了就返回框，不画返回 null，照旧走 8 秒电脑字）
      const tm0 = TIM[world.mapName], miss = !inB && !!tm0 && tm0.light === null && tm0.dark === null; let TR = null;
      let PL = null; if (TI && window.LOADING_TITLE_PLACE) { try { PL = LOADING_TITLE_PLACE(TI, world.mapName, now); } catch (e) { PL = null; } }
      if (TI && PL) {   // R479：新题字（Codex R477 A 行草 / B 宋刻，自带分区小字）自己定位置大小，刚下好时淡入
        ctx.save(); ctx.globalAlpha = a * (PL.a == null ? 1 : PL.a); ctx.drawImage(TI, PL.x, PL.y, PL.w, PL.h); ctx.restore(); TR = { x: PL.x, y: PL.y, w: PL.w, h: PL.h, im: TI };
      } else if (TI) {   // 作者 11-08：地图名换成 Codex R163「云开长卷」书法题名（米白金 / 墨黑两版按插画亮暗选）
        const sc = Math.min(1.3, (four ? 185 : 520) / TI.width), dw = TI.width * sc, dh = TI.height * sc;
        ctx.drawImage(TI, four ? 30 : 44, four ? 26 : 44, dw, dh); TR = { x: four ? 30 : 44, y: four ? 26 : 44, w: dw, h: dh, im: TI };
      } else if (miss && window.LOADING_TITLE_MISSING && (TR = (() => { try { return LOADING_TITLE_MISSING(title0, dark, col, a); } catch (e) { return null; } })())) {
      } else if (!inB && performance.now() - (TIT[world.mapName] || 0) > 8000) {   // 作者 11-09：书法题名没到之前不先露电脑字，8 秒还没有才用电脑字
      ctx.textAlign = 'left'; ctx.textBaseline = 'top'; ctx.font = `${four ? 42 : 50}px ${typeof BRUSH !== 'undefined' ? BRUSH : 'serif'}`;
      ctx.lineJoin = 'round'; ctx.lineWidth = 6; ctx.strokeStyle = dark ? 'rgba(255,248,232,.55)' : 'rgba(10,8,6,.6)'; ctx.strokeText(title, four ? 42 : 72, four ? 43 : 70); ctx.fillStyle = col; ctx.fillText(title, four ? 42 : 72, four ? 43 : 70);
      TR = { x: four ? 42 : 72, y: four ? 43 : 70, w: ctx.measureText(title).width, h: four ? 46 : 56 };
      }
      if (!inB && window.LOADING_TITLE_DONE) { ctx.save(); try { LOADING_TITLE_DONE(TR, { map: world.mapName, dark, a, now }); } catch (e) {} ctx.restore(); }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.font = `600 22px ${typeof FONT !== 'undefined' ? FONT : 'sans-serif'}`; ctx.lineWidth = 4; ctx.strokeStyle = 'rgba(0,0,0,.7)'; if (now - tipT > 7000) nextTip(); ctx.strokeText(LB.tip, 640, 618); ctx.fillStyle = '#f3e4c2'; ctx.fillText(LB.tip, 640, 618); ctx.font = `14px ${typeof FONT !== 'undefined' ? FONT : 'sans-serif'}`; ctx.fillStyle = 'rgba(243,228,194,.55)'; ctx.textAlign = 'left'; ctx.fillText('点击屏幕换图换提示', 166, 700); ctx.textAlign = 'center';
      if (!lbBar(prog, now)) { ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(198, 661, 884, 8); ctx.fillStyle = '#e8c27a'; ctx.fillRect(198, 661, 884 * prog, 8); }
      ctx.textAlign = 'right'; ctx.font = `600 16px ${typeof FONT !== 'undefined' ? FONT : 'sans-serif'}`; ctx.fillStyle = 'rgba(243,228,194,.85)'; ctx.fillText(Math.round(prog * 100) + '%', 1114, 700);
      const waited = (now - t0) / 1000;
      if (force == null && r < 1 && waited > 12) { ctx.textAlign = 'center'; ctx.font = `600 15px ${typeof FONT !== 'undefined' ? FONT : 'sans-serif'}`; ctx.fillStyle = 'rgba(243,228,194,.8)'; ctx.fillText(waited > 40 ? '网络较慢，素材仍在下载。点击屏幕可先进入（可能缺图）' : '网络较慢，正在重试下载……', W / 2, 590); }
      if (r < 1 && typeof input !== "undefined" && input.tapped) { if (force == null && waited > 40) forced = world.mapName; else { nextTip(); nextArt(); } input.tapped = null; }
      ctx.restore(); return;
    }
    // 作者 11-08：老版载入画面（深蓝底 + 地图名 + 细进度条）全部取消。插画还没下好的那一小会儿只铺黑底 + R157 进度条，插画一到马上换上
    ctx.fillStyle = '#05060a'; ctx.fillRect(0, 0, W, H);
    { const now = performance.now(); if (!lbBar(prog, now)) { ctx.fillStyle = 'rgba(255,255,255,.12)'; ctx.fillRect(198, 661, 884, 8); ctx.fillStyle = '#e8c27a'; ctx.fillRect(198, 661, 884 * prog, 8); } }
    if (r < 1 && typeof input !== 'undefined' && input.tapped) input.tapped = null;
    ctx.restore();
  } };
  S.overlay.push(layer);
  window.LOADING_LAYER = layer;
  window.LOADING_SHOWN = () => shown;   // 测试程序用：载入画面还盖着没有
  // 黑幕（S.fade）画在所有图层最上面：载入插画还盖着的时候，黑幕上面再把插画画一遍——换图时看到的永远是插画，不是黑屏
  let lastForce, drawnAt = 0, miss = 9; layer.draw = (o => function (force) { lastForce = force; drawnAt = performance.now(); miss = 0; return o.call(this, force); })(layer.draw);
  layer.cover = () => { try { return shown >= .99 && miss === 0 && S.scene === drawMap; } catch (e) { return false; } };   // 12-24：插画完全盖着时，排在它后面的小东西（头像上的「装」签、时辰牌、小记图标、提示条）这一帧都不画，见 index.html 画叠加层那一行
  window.LOADING_ON_TOP = () => { try { if (coverPaint()) return; if (shown > 0) { const s0 = shown, p0 = prog; layer.draw(lastForce); shown = s0; prog = p0; } } catch (e) {} };
  // 过图（goMap）：原来是 fadeOut 变黑 → 换图 → fadeIn；改成 旧图上直接淡入插画 → 换图 → 插画一直盖着到新图准备好 → 淡出到新图
  let GO = 0, PEND = null, USED = 0;
  const late = () => { try {
    if (typeof goMap !== 'function' || goMap.__noBlack) return;
    const g = goMap; goMap = async function (name) { if (!GO) { PEND = name; USED = 0; } GO++;
      try { return await g.apply(this, arguments); } finally { GO--; if (!GO) { USED = 0; PEND = null; setTimeout(() => { if (COVER.on && world.mapName === COVER.from) COVER.on = false; }, 80); } } };
    goMap.__noBlack = 1;
    const fo = fadeOut; fadeOut = async function (ms) { if (GO && !USED && !(S.fade > .01) && PEND && PEND !== world.mapName && coverStart(PEND, Math.min(ms || 220, 260))) { USED = 1; await new Promise(r => setTimeout(r, COVER.ms)); return; } return fo.apply(this, arguments); };
    const fi = fadeIn; fadeIn = async function (ms) { if (GO && USED === 1) { USED = 2; S.fade = 0; return; } /* 只跳过过图自己的那一次 fadeIn；进图剧情里自己要的黑幕照旧 */ return fi.apply(this, arguments); };
  } catch (e) { console.warn('loading goMap', e); } };
  // 12-24：任务栏、时辰牌、九州见闻、摇杆这些是后面的脚本一层层包在外面画的，地图备好、插画还多停两三秒的时候，它们会画到载入插画上面 → 所有脚本装好以后，最外面再拦一道
  const hudTop = () => { try { if (typeof drawMapHud !== 'function' || drawMapHud.__top) return; const o = drawMapHud, f = function () { if (hid()) return; return o.apply(this, arguments); }; f.__top = 1; drawMapHud = f; } catch (e) {} };
  document.addEventListener('DOMContentLoaded', () => { setTimeout(hudTop, 0); setTimeout(hudTop, 5000); });
  // 作者 11-08 体检：原来等 window load（手机上要等所有图下完，可能几十秒），这期间过图照旧黑屏 → 改成脚本都跑完（DOMContentLoaded）就装上
  if (document.readyState !== 'loading') setTimeout(late, 0); else document.addEventListener('DOMContentLoaded', () => setTimeout(late, 0));
  // 作者 11-08：「没有加载完毕不允许出现任何游戏东西，只能是我们的插画」——载入中：对话 / 选项 / 面板一律不推进、不响应点击（r158 也不会把它们画到黑幕上）
  const loadingNow = () => { try { return S.scene === drawMap && world.map && readyAt !== world.mapName && readiness() < 1 && forced !== world.mapName; } catch (e) { return false; } };   // 11-10：这次进图已经准备好过，就不再拦点击
  window.MAP_BLOCKING = loadingNow;
  for (const fn of ['updateDialog', 'updateChoice', 'updatePanel']) {
    if (typeof window[fn] !== 'function' && typeof eval(fn) !== 'function') continue;
    const o = eval(fn); const w = function () { if (loadingNow() || (window.FXW_BLOCKING && FXW_BLOCKING())) { if (typeof input !== 'undefined') input.tapped = null; return; } return o.apply(this, arguments); };
    if (fn === 'updateDialog') updateDialog = w; else if (fn === 'updateChoice') updateChoice = w; else updatePanel = w;
  }
  // 载入画面期间：收起地图 HUD、不让角色乱走
  const hid = () => shown >= .99 && (++miss <= 3 || performance.now() - drawnAt < 600);   /* 12-24：进图时一帧常常超过 0.6 秒（正在解大图），只按时间算不准 → 再加按帧数算 */
  drawMapHud = (orig => function () { if (hid()) return; return orig.apply(this, arguments); })(drawMapHud);   /* 11-10：载入层要是没在画了（被清掉），别让 shown 卡住把 HUD 永远藏起来 */
  updateMap = (orig => function (dt) { if (loadingNow()) { if (world.player) world.player.moving = false; return; } return orig(dt); })(updateMap);   /* 11-10 跑 bug：原来只看 readiness()，同一次进图准备好过、中途懒加载掉回 < 1 时载入画面不盖了，人却被定住（自动寻路走到一半停住、点地不动），改成和点击拦截同一个判断 */
  // 预载相邻地图（出口 / 门通向的图），下一次换图就不用等
  function preloadNear(name) {
    if (R846Memory.mobile || name !== world.mapName) return;
    const d = TMAPS[name]; if (!d) return;
    for (const e of (d.exits || []).concat(d.doors || [])) { const to = e && e.to; if (!to || !TMAPS[to]) continue; const B = TMAPS[to].baked; if (B && /^cx2g_/.test(B.ground || '') && !IMG[B.ground] && window.CX2_LAZY_LD) CX2_LAZY_LD(B.ground.slice(5)); }   // 按地面图的 id 预载（原来传的是地图名，玄天城南门外那张会去要一张不存在的 g_yy_forest）
  }
  tileSetMap = (orig => function (name) { const r = orig.apply(this, arguments); setTimeout(() => { try { preloadNear(name); } catch (e) {} }, 1200); return r; })(tileSetMap);
})();
