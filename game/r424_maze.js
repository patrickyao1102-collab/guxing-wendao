// ================= R424 · 万妖塔：迷宫层（只进测试版）=================
// 作者 11-27：「每一层空间那个迷宫……设计的跟本层关底 BOSS 有什么关联……跟《仙剑》锁妖塔一样」「点铸剑师进入副本」。
// 地图是 Codex R418 用素材一件件拼的（tools/r424_build.py 转成 r424/）：底图 + 按行切开的前景（人从墙后走过会被挡住）+ 会换态的机关和门。
// 玩法：迷宫里有三处机关（一层照魂灯 / 二层绞盘），三处都开了，首领那道门才开；路上散着遗物，点了有一段话（剧本作者看过）；
//       走着走着会撞上塔里的怪（像仙剑锁妖塔一样是暗雷），比外面的凶、经验多五成；门开了去找首领，打赢放故事、收进镇妖图卷。
// 入口：天剑宗演武广场悬剑台旁的守剑长老（r502，作者 11-29 改；原来是云海后庭淬剑潭边的铸剑师）。先到塔下荒原（r472），再从镇妖碑 / 塔门选层。
(function () {
  const META = window.R424_META; if (!META || !window.TOWER || typeof TMAPS === 'undefined' || typeof IMG === 'undefined') return;
  // 作者 11-28 手机上玩：「地上的香炉、椅子不知道为什么放在那里」——一层这几样随手摆的小摆件先撤掉（一层整个在按 R436 / R439 重做）
  try { if (META.f1) META.f1.objs = META.f1.objs.filter(o => !/^r424_(incense|table|fallen_screen)/.test(o.name)); } catch (e) {}
  const F = () => (S.flags = S.flags || {}), TS64 = 64, CS = 40, P = (x, y) => [x / TS64 - .5, y / TS64 - .8];
  const ST = n => { const t = F().tw || (F().tw = {}); return t['f' + n] || (t['f' + n] = { mech: [], relic: [], gate: 0, seen: 0, chest: 0 }); };
  const BACK = ['qingzhu_upper_pavilion', ...P(-200, 640)];   // 出塔回到铸剑师身边（r472 认这个地点，改送回塔下荒原的法坛；r502 法坛再回演武广场）
  const NEED_LV = { 1: 1, 2: 1 };   // 作者 11-28 13:04：不设等级门槛，能跟铸剑师说上话就能进；打不过就多练练
  // ---------- 各层的话（剧本：Claude 写、Gemini 润色、作者看过） ----------
  // r599（12-04 主会话定）：一层中苑遗物「褪色木梳缠白发」→「半截传讯玉符」；二层两件遗物改成和首领故事一致（落闸，不是皇帝下毒）。原句见 /tmp/claude-0/n4/maze_report.md 的改词清单
  const TXT = {
    1: { title: '万妖塔 · 第一层 · 彼岸花海', mech: '照魂灯', mechVerb: '点亮', mobs: [['tw_huayan', 'tw_huayan'], ['tw_mengkui', 'tw_huayan'], ['tw_mengkui', 'tw_mengkui', 'tw_huayan']],
      intro: [['', '（身后的石门轰然合拢。眼前是望不到头的血红花海，青石板路全被落花掩住，花丛深处隐约躺着许多一动不动的人影，脸上却都带着笑。）'], ['星旋', '小子，屏住呼吸！这万妖塔第一层是彼岸花海，花香有古怪，闻多了会让人沉入美梦。'], ['叶孤星', '只是做梦，为何那些人一动不动？'], ['星旋', '因为梦里应有尽有，做了便再也不想醒。等神魂耗尽，肉身就成了这片花海的养分。'], ['云霆', '……路消失了。'], ['星旋', '路藏在阵里。先找月纹阵，再踏花纹阵去中苑。到了内苑，点亮三盏照魂灯，花墙才会让路。']],
      mechLines: ['（魂火「噗」地燃起，近处的红花齐齐垂下了头。）', '（风里隐约传来笑声，转眼又化作哭声，风一吹，全散了。）', '（第三盏魂火燃起。花海深处传来一声极轻的裂响，像是封了很久的什么东西，松开了。）'],
      relics: [[['', '（死胡同的石凳上，搁着一本薄册子，纸页被花汁洇成淡红。每页只写一个名字，底下缀着一行娟秀小字。）'], ['', '「陈三娘，梦见她战死的儿子回来了。」「赵守义，梦见他病逝的女儿出嫁了。」……整整一册，写满了一座城百姓的名字。'], ['叶孤星', '每一页，都是一个长眠在花海里的人……她竟然把一座城的人都困在了梦里。'], ['云霆', '她记着他们。']], [['', '（花根下压着半截传讯玉符，玉面裂了一道缝，上面刻着一个名字：「季明川」。）'], ['叶孤星', '……裂成这样，话是传不出去了。'], ['星旋', '躺进这片花海的人，最舍不得的，往往就是这些零碎。']], [['', '（一截被斩断的老根横在花墙前，断口仍在渗着红汁，上面留着一道极深的剑痕。）'], ['叶孤星', '这剑痕……是天剑宗的剑意。'], ['星旋', '不错。当年你们宗门有位前辈杀进塔里，一剑斩断这花妖的本命老根，将她镇压在此。可惜前辈心怀慈悲，终究没下得去第二剑彻底灭了她。']]],
      gateShut: '（一堵长满巨大血色花苞的花墙，严严实实堵住了去路。）',
      meet: [['', '（一株巨大的血色花树下，女子正俯身替花丛里熟睡的老人掖好衣角，动作轻柔得像在照料亲人。）'], ['绛蘅', '嘘——轻些。他正梦见老伴呢，在给她梳头，别吵醒他。'], ['叶孤星', '你用花毒迷人心智，吸食他们的精气养花，这分明是害人性命，你却当自己在行善？'], ['绛蘅', '（缓缓回首，神色温柔又困惑）可他们外头已经没有家了呀。在我的梦里，妻儿团圆，衣食无忧，过完快活的一生，不好吗？'], ['绛蘅', '（目光落在叶孤星身上）你心里也藏着个想见的人吧？我送你去见一面，可好？'], ['云霆', '（一言不发，横剑上前，直接挡在叶孤星身前。）'], ['绛蘅', '真是位不解风情的剑客。既然不肯乖乖入梦，那就——两个一起留下来做花肥吧。']],
      boss: '绛蘅', pic: 'r415/bianhua_f1_pic.webp?v=1', picH: 210, chest: [[['q_jing', 4]], [['juan4', 1], ['q_jing', 1]]], chestTxt: '（花丛根下埋着一只朽了一半的木匣。）', prize: [['q_jing', 4]] },
    2: { title: '万妖塔 · 第二层 · 北关雪城', mech: '绞盘', mechVerb: '转开', mobs: [['tw_xuewei', 'tw_bingjia'], ['tw_xuewei', 'tw_xuewei'], ['tw_bingjia', 'tw_bingjia', 'tw_xuewei']],
      intro: [['', '（推开石门，刺骨的暴风雪扑面而来。眼前是一段被积雪掩埋的古老城墙，城垛上斜插着一面残破军旗，仿佛置身于百年前的边关战场。）'], ['星旋', '冷吧？这万妖塔第二层是北关雪城，里面的风雪，整整三百年未曾停过。'], ['叶孤星', '这么高耸的城墙……塔里怎么会有一座边关古城？'], ['星旋', '这城墙的虚影，全凭镇守此层的妖王执念所化。看见那三道厚重的铁闸没有？得找到三个绞盘转开闸门，才见得着那位「守关将军」。']],
      mechLines: ['（铁链「哗啦」绞紧，远处第一道铁闸吱呀着抬起一截。）', '（风雪深处传来一声低沉虎啸，城墙上的积雪簌簌震落。）', '（最后一道铁闸轰然升起。城楼之上，一道银甲身影立在风雪里，背对着这边，死死望着北方。）'],
      relics: [[['', '（城墙根下放着一只拍开封泥的旧酒坛，坛中酒液早已冻成坚冰。坛边整整齐齐摆着一排粗瓷碗，全倒扣在雪地里。）'], ['叶孤星', '酒碗全倒扣着……这是沙场上祭奠亡者的规矩。怎么会有十九只？'], ['云霆', '……十九个人，一人一碗。']], [['', '（雪地里插着半截军旗，原本四个大字，如今只剩三个尚可辨认：「北关不——」。）'], ['叶孤星', '北关不破。'], ['星旋', '最后一个字兴许是叫风撕烂的。也兴许……是它自己扯掉的。']], [['', '（军旗旁落着一块生锈的铜腰牌，正面刻着「虎卫十九」，背面用刀尖歪歪扭扭刻了两个字：「阿满」。）'], ['叶孤星', '阿满……像是个孩子的乳名。军旗写着「北关不破」，他们明明守住了关，怎么一个也没回去？'], ['星旋', '关是守住了。可妖潮里裹着魔瘴，顺着伤口钻进了他们骨头里——他们知道自己迟早会疯，比妖潮还凶。「落闸」是将军亲口下的令，把自己和十九个兄弟，一起关在了关外。']]],
      gateShut: '（铁闸落着，粗铁栅一根根插进雪里，纹丝不动。）',
      meet: [['', '（风雪最高处的城楼垛口前，银甲白发的将军拄着一杆断戟，背对二人，宛如一尊冰雕。）'], ['玄锋', '（头也不回，声音如金铁交鸣）回去。前方是北关防线，闲杂人等不得靠近。'], ['叶孤星', '前辈便是三百年前替人族镇守北关的白虎妖王？'], ['玄锋', '关外的妖潮凶险，有本将在此，一个妖物也不许踏进关内！'], ['叶孤星', '妖潮早在三百年前就退了！朝廷背信弃义，你的虎卫也都战死了，你被镇在这万妖塔里，已经整整三百年了！'], ['玄锋', '（缓缓转身，银甲下金色竖瞳毫无温度，杀意暴涨）胡言乱语！陛下还等着本将报捷——敢动摇军心者，一律按关外妖物处斩！']],
      boss: '玄锋', pic: 'r415/baihu_f1_pic.webp?v=1', picH: 220, chest: [[['q_jing', 2], ['g_jin2', 1]], [['juan4', 1], ['q_jing', 1]]], chestTxt: '（雪堆里半埋着一口军中的铁皮箱，锁早叫冻裂了。）', prize: [['q_yu', 1], ['g_jin2', 1], ['juan4', 1]] } };
  // ---------- 图 ----------
  const MECH = n => META['f' + n].objs.filter(o => o.states && !o.opens_when && !o.follows && /^(lamp|winch)/.test(o.name));
  const GATE = n => META['f' + n].objs.find(o => o.opens_when);
  const key = (n, name) => 'r424_f' + n + '_' + name;
  const want = {}, got = {};
  R846Memory.onLeave(name => {
    for (const k in want) if (!k.startsWith('r424_' + name.slice(4) + '_')) {
      R846Memory.drop(want[k]); delete want[k]; delete got[k]; delete IMG[k];
    }
  });
  function ld(n, name) { const k = key(n, name); if (k in want) return; const im = want[k] = new Image(); im.onload = () => { IMG[k] = im; got[k] = 1; }; im.onerror = () => { got[k] = 1; }; im.src = 'r424/f' + n + '/' + name + '.webp?v=3'; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (e) {} }
  const PIC = {}; const pic = n => { const s = TXT[n].pic; let a = PIC[s]; if (!a) { a = PIC[s] = new Image(); a.src = s; } return a.complete && a.naturalWidth ? a : null; };
  function loadAll(n) { const M = META['f' + n]; ld(n, 'base'); for (const [r] of M.strips) ld(n, 'ov_' + r);
    for (const o of M.objs) { if (o.img) ld(n, o.img[0]); for (const s of Object.values(o.states || {})) ld(n, s[0]); for (const f of o.frames || []) ld(n, f[0]); } pic(n); }
  { const o = window.MAP_EXTRA_READY; window.MAP_EXTRA_READY = m => { let a = 1; try { a = o ? o(m) : 1; } catch (e) {} if (a == null) a = 1; const mm = /^wyt_f(\d)$/.exec(m || ''); if (!mm) return a; const n = +mm[1]; loadAll(n); const ks = Object.keys(want).filter(k => k.startsWith('r424_f' + n + '_')); return Math.min(a, ks.length ? ks.filter(k => got[k]).length / ks.length : 0); }; }
  // ---------- 地图 ----------
  const RELIC_N = n => TXT[n].relics.length;
  function build(n) { const M = META['f' + n], cols = M.w / CS, rows = M.h / CS, g = M.grid, ts = M.ts, k = ts / CS;
    const bl = new Array(cols * rows).fill('0'); const blk = (x0, y0, x1, y1) => { for (let r = Math.floor(y0 / CS); r <= Math.floor((y1 - 1) / CS); r++) for (let c = Math.floor(x0 / CS); c <= Math.floor((x1 - 1) / CS); c++) if (r >= 0 && c >= 0 && r < rows && c < cols) bl[r * cols + c] = '1'; };
    g.forEach((row, R) => [...row].forEach((ch, C) => { if (ch === '#') blk(C * ts, R * ts, (C + 1) * ts, (R + 1) * ts); }));
    for (const o of MECH(n)) blk(o.x - 34, o.y - 30, o.x + 34, o.y + 4);
    for (const o of M.objs) if (o.blocks) blk(...o.blocks);
    const dais = M.objs.find(o => o.name === 'boss_dais'); if (dais) blk(dais.x - dais.img[1] / 2 + 20, dais.y - dais.img[2] + 20, dais.x + dais.img[1] / 2 - 20, dais.y - 50);
    for (const o of M.objs) if (/stele|halberd|tree|gatehouse/.test(o.name) && o.img) blk(o.x - o.img[1] * .3, o.y - 24, o.x + o.img[1] * .3, o.y + 2);
    const objs = [];
    for (const [r, x, y, w, h] of M.strips) objs.push({ id: 'r424_ov', uid: key(n, 'ov_' + r), img: key(n, 'ov_' + r), x, y, w, h, sy: r * ts + ts * .62, flat: false, flip: false, noBlock: true, noPre: true });   // 第 r 行墙的前景：人在这行墙北边（脚在它上面）就被挡住
    for (const o of M.objs) { if (o.layer === 'atmosphere') continue; const im = o.img || (o.frames && o.frames[0]) || (o.states && (o.states[o.initial] || Object.values(o.states)[0])); if (!im) continue;
      objs.push({ id: 'r424_obj', uid: key(n, o.name), img: key(n, im[0]), r424: { n, o }, x: o.x - im[1] / 2, y: o.y - im[2], w: im[1], h: im[2], sy: o.foreground ? o.y - 60 : o.y, flat: /dais/.test(o.name), flip: !!o.flip, noBlock: true, noPre: true }); }
    if (dais) objs.push({ id: 'r424_obj', uid: key(n, 'boss_pic'), img: key(n, 'base'), r424: { n, o: { name: 'boss_pic', x: dais.x, y: dais.y } }, x: dais.x - 200, y: dais.y - 420, w: 400, h: 420, sy: dais.y - 40, flat: false, flip: false, noBlock: true, noPre: true });
    const E = M.entrance ? M.entrance.center : [M.w / 2, M.h - 100];
    const npcs = [];
    const spot = (name, x, y, talk, h = 120, extra) => { const [c, r] = P(x, y); npcs.push(Object.assign({ key: 'none', c, r, name, hidden: true, h, wander: false, r424: n, talk }, extra || {})); };
    MECH(n).forEach((o, i) => spot(TXT[n].mech, o.x, o.y + 30, () => mech(n, i), 120));
    const gate = GATE(n); if (gate) spot(n === 1 ? '花墙' : '铁闸', gate.x, gate.y + 20, () => shut(n), 150, { cond: () => !ST(n).gate });
    (M.relics || []).forEach((rl, i) => { if (i < RELIC_N(n)) spot('遗物', rl.center[0], rl.center[1] + 30, () => relic(n, i), 60); });
    (M.chests || []).forEach((c, j) => { if (TXT[n].chest && TXT[n].chest[j]) spot('残匣', c[0], c[1] + 30, () => chest(n, j), 70); });
    if (dais) spot(TXT[n].boss, dais.x, dais.y - 40, () => boss(n), 200);
    TMAPS['wyt_f' + n] = { title: TXT[n].title, name: 'wyt_f' + n, indoor: false, leaves: false, chests: [], npcs, start: P(E[0], E[1] - 70),
      mobs: { n: 6, get types() { return TXT[n].mobs.flat().filter((t, i, A) => A.indexOf(t) === i && typeof MOB_DB !== 'undefined' && MOB_DB[t]); }, bg: n === 1 ? 'bg_tw1' : 'bg_tw2', lv: n === 1 ? 4 : 6.5, lvR: n === 1 ? [12, 13] : [15, 16], tower: n, zone: (c, r) => Math.hypot((c + .5) * CS - E[0], (r + .5) * CS - E[1]) > 520 },   // 明雷（作者 11-28：不要暗雷）
      baked: { ground: key(n, 'base'), w: M.w, h: M.h, cs: CS, cols, rows, blocked: bl.join(''), objs },
      exits: [{ x: Math.floor((E[0] - 150) / CS), y: rows - 1, w: Math.ceil(300 / CS), h: 1, to: BACK[0], at: [BACK[1], BACK[2]], face: 'down', label: '出塔' }] };
    if (typeof MAP_ZOOM === 'object') MAP_ZOOM['wyt_f' + n] = MAP_ZOOM.qingzhu_upper_pavilion || 1; }
  build(1); build(2);
  // 门开着的那一格不挡路；机关、门换态
  const gateCells = n => { const g = GATE(n), M = META['f' + n]; return g ? [Math.floor((g.x - M.ts / 2) / CS), Math.floor((g.y - M.ts) / CS), M.ts / CS] : null; };
  function applyGate(n) { try { if (world.mapName !== 'wyt_f' + n) return; const T = world.map.T, gc = gateCells(n); if (!gc) return; const [c0, r0, k] = gc, v = ST(n).gate ? 0 : 1; for (let r = r0; r < r0 + k; r++) for (let c = c0; c < c0 + k; c++) if (T.block[r]) T.block[r][c] = v; } catch (e) {} }
  tileSetMap = (orig => function (m) { const mm = /^wyt_f(\d)$/.exec(m || ''); if (mm) loadAll(+mm[1]); const res = orig.apply(this, arguments); if (mm) { applyGate(+mm[1]); STEP.d = 0; STEP.next = 700 + Math.random() * 500; } return res; })(tileSetMap);
  const stateOf = (n, o) => { const S2 = ST(n), ms = MECH(n), name = o.follows || o.name, i = ms.findIndex(x => x.name === name);
    if (window.R427_STATE) { const s3 = R427_STATE(n, o); if (s3) return s3; }
    if (o.opens_when) return S2.gate ? 'open' : 'closed'; if (i >= 0) { const on = !!S2.mech[i]; return on ? (o.states.on ? 'on' : 'turned') : (o.states.off ? 'off' : 'idle'); } return o.initial; };
  drawBaked = (orig => function (o, now) { if (!o || (o.id !== 'r424_obj' && o.id !== 'r424_ov')) return orig.apply(this, arguments);
    if (o.id === 'r424_ov') return orig.apply(this, arguments);
    const { n, o: d } = o.r424; let k = o.img;
    if (d.name === 'boss_pic') { if (TOWER_STORY.cleared(n) || n !== curN()) return; const p = pic(n); if (!p) return; const h = TXT[n].picH, w = p.width * h / p.height, fy = d.y - (n === 1 ? 72 : 60);
      ctx.save(); ctx.globalAlpha = .97; ctx.translate(d.x, 0); ctx.scale(-1, 1); ctx.drawImage(p, -w / 2, fy - h, w, h); ctx.restore(); return; }
    if (d.states) { const s = d.states[stateOf(n, d)]; if (s) k = key(n, s[0]); }
    else if (d.frames) { const ms = d.frame_ms || 180, i = Math.floor(now * 1000 / ms + d.x * .01) % (d.frames.length * 2 - 2), j = i < d.frames.length ? i : d.frames.length * 2 - 2 - i; k = key(n, d.frames[j][0]); }
    const im = IMG[k]; if (!im) return; ctx.save(); if (o.flip) { ctx.translate(o.x + o.w / 2, 0); ctx.scale(-1, 1); ctx.translate(-(o.x + o.w / 2), 0); }
    ctx.drawImage(im, o.x, o.y, o.w, o.h);
    if (d.states && d.states.on && stateOf(n, d) === 'on') { const t = performance.now() / 1000, f = .7 + .3 * Math.sin(t * 5 + d.x); ctx.globalCompositeOperation = 'lighter'; const cx = o.x + o.w / 2, cy = o.y + o.h * .35, g = ctx.createRadialGradient(cx, cy, 2, cx, cy, 70); g.addColorStop(0, `rgba(255,240,200,${.45 * f})`); g.addColorStop(1, 'rgba(255,220,160,0)'); ctx.fillStyle = g; ctx.fillRect(cx - 70, cy - 70, 140, 140); }
    ctx.restore(); })(drawBaked);
  const curN = () => { const mm = /^wyt_f(\d)$/.exec(world.mapName || ''); return mm ? +mm[1] : 0; };
  // 遗物的一点闪光、氛围（雾 / 雪）
  if (typeof tileAmbientHigh === 'function') tileAmbientHigh = (orig => function (T, cam, now) { if (orig) orig.apply(this, arguments); const n = curN(); if (!n) return;
    try { const M = META['f' + n], t = performance.now() / 1000, S2 = ST(n); ctx.save(); ctx.globalCompositeOperation = 'lighter';
      [...(M.relics || []).map((rl, i) => [rl.center, i < RELIC_N(n) ? S2.relic[i] : 1]), ...(M.chests || []).map((c, j) => [c, (S2.ch || [])[j] || !(TXT[n].chest || [])[j]])].forEach(([ctr, done], i) => { if (done) return; const [x, y] = ctr, f = .5 + .5 * Math.sin(t * 3 + i), g = ctx.createRadialGradient(x, y, 1, x, y, 26); g.addColorStop(0, `rgba(255,236,180,${.55 + .35 * f})`); g.addColorStop(1, 'rgba(255,220,150,0)'); ctx.fillStyle = g; ctx.fillRect(x - 26, y - 26, 52, 52);
        for (let j = 0; j < 3; j++) { const a = t * 1.3 + j * 2.1, rr = 12 + 6 * Math.sin(t * 2 + j); ctx.fillStyle = `rgba(255,246,210,${.6 * f})`; ctx.fillRect(x + Math.cos(a) * rr - 1, y - 8 + Math.sin(a) * rr * .5 - 1, 2, 2); } });
      MECH(n).forEach((o, i) => { if (S2.mech[i]) return; const f = .5 + .5 * Math.sin(t * 2.2 + i * 1.7), x = o.x, y = o.y - 30, g = ctx.createRadialGradient(x, y, 2, x, y, 58); g.addColorStop(0, `rgba(${n === 1 ? '255,214,170' : '200,230,255'},${.22 + .2 * f})`); g.addColorStop(1, 'rgba(255,220,180,0)'); ctx.fillStyle = g; ctx.fillRect(x - 60, y - 60, 120, 120); });
      ctx.globalCompositeOperation = 'source-over';
      for (const o of M.objs) { if (o.layer !== 'atmosphere' || !o.img) continue; const im = IMG[key(n, o.img[0])]; if (!im) continue; const dx = o.motion === 'horizontal_drift' ? Math.sin(t * .4 + o.y) * (o.max_offset_px || 10) : 0;
        if (o.motion === 'fall') { const ph = (t * 30 + o.x) % o.img[2]; ctx.globalAlpha = .8; ctx.drawImage(im, o.x - o.img[1] / 2, o.y - o.img[2] + ph - o.img[2]); ctx.drawImage(im, o.x - o.img[1] / 2, o.y - o.img[2] + ph); ctx.globalAlpha = 1; }
        else { ctx.globalAlpha = .85; ctx.drawImage(im, o.x - o.img[1] / 2 + dx, o.y - o.img[2]); ctx.globalAlpha = 1; } }
      ctx.restore(); } catch (e) {} })(typeof tileAmbientHigh === 'function' ? tileAmbientHigh : null);
  // ---------- 互动 ----------
  const lines = async L => { for (const [who, text] of L) await say(who, text); };
  async function mech(n, i) { const S2 = ST(n), X = TXT[n]; if (!S2.mech[i] && window.R427_MECH) { try { if (await R427_MECH(n, MECH(n)[i])) return; } catch (e) { console.warn('R427 mech', e); } } if (S2.mech[i]) { await narrate(X.mech + '已经' + X.mechVerb + '了。'); return; }
    S2.mech[i] = 1; try { playSnd(n === 1 ? 'sfx_buff' : 'sfx_boom', .6); } catch (e) {} S.shake = n === 2 ? 8 : 0; const k = S2.mech.filter(Boolean).length;
    await narrate(X.mechLines[Math.min(k, 3) - 1]);
    if (k >= MECH(n).length && !S2.gate) { S2.gate = 1; applyGate(n); try { playSnd('sfx_charge', .6); } catch (e) {} S.shake = 10; toast((n === 1 ? '花墙' : '铁闸') + '开了', 1800); }
    else if (k < MECH(n).length) toast(X.mech + ' ' + k + ' / ' + MECH(n).length, 1600); }
  async function shut(n) { await narrate(TXT[n].gateShut); await say('星旋', '三处' + TXT[n].mech + '都' + TXT[n].mechVerb + '了才开。迷宫里找找。'); }
  async function relic(n, i) { const S2 = ST(n); if (S2.relic[i]) { await narrate('这件东西已经看过了。'); return; } S2.relic[i] = 1; await lines(TXT[n].relics[i]); }
  async function chest(n, j) { const S2 = ST(n), ch = S2.ch || (S2.ch = []); if (ch[j]) { await narrate('匣子已经空了。'); return; } ch[j] = 1; const got2 = [];
    for (const [id, c] of TXT[n].chest[j] || []) if (ITEM_DB[id]) { addItem(id, c); got2.push(ITEM_DB[id].name + (c > 1 ? ' ×' + c : '')); }
    try { playSnd('ui_open', .7); } catch (e) {} await narrate(TXT[n].chestTxt); if (got2.length) await showPanel('残匣', ['!获得：' + got2.join('、')]); }
  async function boss(n) { if (TOWER_STORY.cleared(n)) { await narrate(n === 1 ? '花树下空荡荡的，只有落花。' : '城楼上只剩一杆断戟插在雪里。'); return; }
    if (!ST(n).gate) return shut(n);
    await lines(TXT[n].meet); world.locked = true; await fadeOut(240);
    const win = await TOWER.fightBoss(n); world.locked = true;
    if (win) { const got2 = []; if (!F()['tw_prize_' + n]) { F()['tw_prize_' + n] = 1; for (const [id, c] of TXT[n].prize || []) if (ITEM_DB[id]) { addItem(id, c); got2.push(ITEM_DB[id].name + (c > 1 ? ' ×' + c : '')); } }
      if (got2.length) await showPanel('万妖塔 · 第' + '一二三四五六七八九'[n - 1] + '层', ['镇妖图卷又展开了一幅。', '!获得：' + got2.join('、')]); }
    else { partyRevive(.3); const p = world.player; const M = META['f' + n], E = M.entrance.center; p.x = E[0]; p.y = E[1] - 70; await fadeIn(240); toast('败下阵来……养好伤、备足丹药再来', 3000); }
    world.locked = false; }
  // ---------- 暗雷：在迷宫里走一段就撞上塔里的怪 ----------
  const STEP = { d: 0, next: 900, lx: 0, ly: 0, busy: false };
  updateMap = (orig => function (dt) { const r = orig.apply(this, arguments);
    try { const n = curN(); const p = world.player; if (!n || !p || world.locked || STEP.busy || dialog || choice || sysPanel || (typeof battle !== 'undefined' && battle)) { if (p) { STEP.lx = p.x; STEP.ly = p.y; } return r; }
      const d = Math.hypot(p.x - STEP.lx, p.y - STEP.ly); STEP.lx = p.x; STEP.ly = p.y; if (d > 0 && d < 40) STEP.d += d;
      const E = META['f' + n].entrance.center; if (Math.hypot(p.x - E[0], p.y - E[1]) < 260) return r;   // 入口那一块不遇怪
      if (window.R443_DARK && STEP.d >= STEP.next) { STEP.d = 0; STEP.next = 800 + Math.random() * 600; encounter(n); } } catch (e) {} return r; })(updateMap);
  async function encounter(n) { STEP.busy = true; world.locked = true; world.path = null; if (world.player) world.player.moving = false;
    try { const X = TXT[n], set = X.mobs[Math.floor(Math.random() * X.mobs.length)]; S.flash = .5; S.flashColor = n === 1 ? '#ff3a4a' : '#cfe8ff'; try { playSnd('sfx_claw', .6); } catch (e) {} await sleep(150); await fadeOut(200);
      const pr = TOWER.fightMobs(n, set); await fadeIn(260); const win = await pr; S.scene = drawMap;
      if (!win) { partyRevive(.3); const p = world.player, E = META['f' + n].entrance.center; p.x = E[0]; p.y = E[1] - 70; toast('败下阵来……回到入口', 2600); }
      await fadeIn(240); } catch (e) { console.warn('R424 enc', e); } finally { STEP.busy = false; world.locked = false; } }
  // ---------- 进塔：选层（老入口，r469 / r472 已经换掉，留着当后备；r502 说话的人改成守剑长老）----------
  async function enter() { const lv = (S.hero && S.hero.lv) || 1;
    const opts = [1, 2].map(n => { const ok = n === 1 || TOWER_STORY.cleared(n - 1); return '第' + '一二'[n - 1] + '层 · ' + (n === 1 ? '彼岸花海' : '北关雪城') + (TOWER_STORY.cleared(n) ? '（已镇）' : ok ? '' : '（封印未启）'); });
    const i = await choose('万妖塔', [...opts, '算了']); if (i < 0 || i >= 2) return; const n = i + 1;
    if (n > 1 && !TOWER_STORY.cleared(n - 1)) { await say('守剑长老', '第' + '一二三'[n - 2] + '层还镇着东西，上不去。'); return; }
    if (lv < NEED_LV[n]) { await say('守剑长老', '这身骨头进去，只够给里面的东西添点花肥。到 ' + NEED_LV[n] + ' 级再来。'); return; }
    if (!F().tw_told) { F().tw_told = 1; await say('守剑长老', '这柄悬剑底下镇着一座塔，九层，层层镇着凶戾之物。老夫守这柄剑，也守这道门。'); await say('守剑长老', '进去了，生死自理。打不过就往回跑——入口那块地方，它们不敢靠近。'); }
    const M = META['f' + n], E = M.entrance.center; await goMap('wyt_f' + n, ...P(E[0], E[1] - 70), 'up');
    if (!ST(n).seen) { ST(n).seen = 1; world.locked = true; try { await lines(TXT[n].intro); } finally { world.locked = false; } } }
  TOWER.enter = enter; TOWER.MAZE = { ST, TXT, META, build, MECH, key, ld, lines, curN, P };
})();
