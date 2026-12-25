// ================= R1303 · 玄天城铺子里的伙计和客人（作者 12-24 20:35：「里面没客人嘛？这种店都有客人；老板娘应该站在柜台后面吧，旁边应该还有服务员吧」）=================
// Codex R1202 八个人，这里用六个，加 R1221 两位掌柜、R1222 老裁缝（奉茶的侍女、捧锦盒的富商留给万宝楼雅间）。每人两张立绘（p_、p_…_b）+ 站着做事的小人（do_，8 列 2 行 16 帧，格 200×240，脚底 y=232）。
// 站着不走，手里一直有事做；都能搭话，白天夜里各说各的。关掉：网址加 ?r1303off
// 12-24 22:40 两家做衣裳的铺子：关系和台词交给 Gemini 写（作者 22:48「可以可以，不错」）——云娘和秦师傅是悄悄成了亲的小两口，外人都当他俩是对头。街名照地图：锦云坊在西街，裁月记在东街。
(function () {
  'use strict';
  if (window.R1303 || typeof drawActorT !== 'function' || typeof tileSetMap !== 'function' || typeof TMAPS === 'undefined' || new URLSearchParams(location.search).has('r1303off')) return;
  const DIR = 'r1303ppl/', V = '?v=3', IM = {};
  // [地图, 名字, 图, x, y, 左右翻, 白天的话, 夜里的话]
  const P = [
    ['xt_yanzhi', '点绛铺的小丫头', 'yanzhi_xiaoya', 846, 452, 0, ['客官看胭脂？这一盒是桃花晒的，这一盒是石榴汁调的。您闻闻，不一样的。', '老板娘说，端盘子手要稳，笑要甜，嘴不许快。……前两样我都学会了。', '那位公子站了快一个时辰了。我给他搬过凳子，他说不坐，坐下就真不想起来了。'], ['收摊前我得把盒盖一个个扣上，敞一夜，粉就干了。您要是想试，趁现在。']],
    ['xt_yanzhi', '试口脂的小姐', 'yanzhi_xiaojie', 452, 566, 0, ['你帮我看看，这个颜色是不是太艳了？……别说「都好看」，他已经说了八遍了。', '上回那盒，店里看着好好的，回家一照，像刚吃完杨梅。', '再试最后一个。真的，就一个。'], ['夜里看颜色看不准，可我白天出不了门。……就这两盒了，我都要。']],
    ['xt_yanzhi', '陪着来的公子', 'yanzhi_gongzi', 560, 590, 0, ['（他压低声音）兄台，你说这两盒有什么分别？我看了半天，就是一盒在左，一盒在右。', '她问我哪个好看，我说都好看，她不高兴。我说左边那个好看，她问我右边的哪里不好。', '我手里这几盒，够我在听雨楼喝一年的茶了。'], ['腿站麻了。兄台要是路过门口，替我看看我的马还在不在。']],
    ['xt_chengyi', '锦云坊的伙计', 'chengyi_huoji', 500, 470, 0, ['客官里边请！我们这衣裳鞋袜现买现穿，比您去玄兵阁挑把剑还利索！哪像东街那家裁月记，磨蹭半天一次只做一件，等他把袍子缝好，黄花菜都凉透了！', '我也纳闷呢，前天我跟熟客吐槽裁月记那个秦掌柜是个闷葫芦，结果我们云娘当场瞪我一眼，还叮嘱我往后见着秦师傅客气点——两家不是抢生意的对头吗，她倒替对家说上话了？', '我们云娘做生意哪儿都精明，就是偏心眼！前两天刚进的一匹藏青软缎，她剪了大半截藏起来不让挂架子，说留着给个「熬夜赶活怕冷、又不爱换衣裳的顽固主顾」做夹袄——哪有主顾这么金贵啊！'], ['天都黑透了，我们云娘还天天往东街溜达，嘴上说去仙灵涮锅喝热汤，可我明明看见她拎的是自家小灶的食盒——哪家涮锅店还让客人自带食盒去呀！']],
    ['xt_chengyi', '比衣裳的姑娘', 'chengyi_guniang', 452, 706, 0, ['我都来挑了半个月啦，云娘这儿的嫁衣红彤彤的多喜庆，可我娘非说成亲一辈子一回，得找个会量体、肯慢慢磨的裁缝才踏实。你说这叫我怎么选嘛？', '云娘刚才哄我说，嫁衣再好看也就穿一天，往后日子长着呢，找个嘴笨心细、肯把你冬衣针脚缝结实的男人才算赚着——这话怎么听着这么耳熟，像她自己挑过似的！', '怪事，我昨天眼尖，看见云娘袖口绣着朵细得跟发丝似的小银月，跟我在裁月记窗台废布上瞄见的花样一模一样！问她吧，她笑得端端正正，说是路边摊随便挑的，骗谁呢！'], ['这都掌灯了，我还赖在这儿不肯走，不是挑花眼啦，是等我那未婚夫收工来接我——哼，要是他能像东街那个秦师傅似的，天冷了还有人给送热汤，我也不至于天天拿嫁衣吓唬他。']],
    // 原来的白发老师傅：铺子交给了小秦，自己留在店里给客人量尺寸（Codex R1222）
    ['xt_caifeng', '老裁缝', 'laocaifeng', 662, 524, 0, ['胳膊抬高了，站直！我们裁月记我管量尺寸，秦小子管动针——别看他整天冷着脸惜字如金，手细着呢，就是对自己那点私房事，嘴比蚌壳还紧！', '嘿，你别真信街坊瞎嚼舌根，说锦云坊和裁月记八字不合。一个卖现成的图省心，一个做定制的图讲究，城里挑剔客骂完东家跑西家，我这老眼昏花的都替他们算不清，这一来二去灵石到底进了几个钱匣子了。', '我量了四十年尺寸，闭着眼都摸得出熟客的肩宽。前天秦小子替锦云坊那边裁件里衬，软尺都没抽呢，张口就报出人家老板娘腰身二尺整、怕冷得多加半寸棉——你说这叫普通同行？'], ['老头子我该回后屋泡脚去了！这铺子白日里闷得能听见针掉地上，一到晚上门一掩，里面倒热闹了，我们秦师傅啊，也就晚上那个人能治得住他。']],
    ['xt_caifeng', '量尺寸的书生', 'caifeng_shusheng', 600, 520, 0, ['我是攒了大半年银钱才敢来定件赶考的青衫！先去锦云坊转了一圈，里面衣裳太花哨，穿进考场考官怕以为我是来唱戏的；还是裁月记稳当，图个板正耐看，顺带沾点手艺人的好彩头。', '前天我在锦云坊柜台上看见一只青瓷茶碗，碗底刻着半朵歪云；今天来裁月记喝茶，师傅递给我的碗底居然正好刻着另一半——这两家铺子连茶碗都是一对儿拆开用的？', ['昨天等改袖口的时候，我随口夸了句「锦云坊那位老板娘真能干，嘴快，人又爽气」。你猜怎么着？', '闷不吭声的秦师傅手一抖多缝了两针，还冷不丁来了句：「能干是能干，就是光顾着算灵石，不爱喝热水。」——他俩怎么连喝不喝热水都互相惦记啊？']], ['夜里书看不进去出来透透气，路过裁月记顺便瞄一眼歇没歇——怪了，白天门口冷清得像荒庙，这会儿窗户纸上倒映着俩人影子，靠得近着呢，害得我一个赶考的都莫名其妙酸了一下！']],
    // 12-25 万宝楼二楼雅间：奉茶的侍女、捧锦盒的富商（台词 Gemini 写）。赝品案办着的时候不在——那几场戏屋里没有外人
    ['xt_wanbao_vip', '奉茶的侍女', 'wanbao_shinv', 622, 760, 0, ["叶少侠，茶泡好了，您慢用。我在楼里待了三年，见过不少贵客，越是真正识货的人，越不喜欢旁边有人一直说话。", "墙上那五把古剑，都是楼里收来的旧藏。少宗主出身天剑宗，看剑的眼力自然比我们准，您要是觉得哪把顺眼，我请掌柜取下来。", "架上的青花瓷和玉如意只是普通摆设，那株红珊瑚倒是东海收来的。少宗主若是想仔细看，叫我一声，我便进来。"], ["天色晚了，茶要是凉了，我替少宗主换一盏热的。夜里二楼风凉，您若是打算看久一点，我顺便把旁边的窗户关上。"], () => (((S.flags || {}).sq || {}).xt_fake || {}).s !== 1],
    ['xt_wanbao_vip', '捧锦盒的富商', 'wanbao_keren', 742, 640, 0, ["叶少侠，我是跑海货起家的，见过不少风浪。架上那株红珊瑚成色不错，不过还比不上我早年从深海捞起来的那一株。", "我手里这个锦盒装的是家传的玉，本来打算卖给万宝楼换钱修船。可真坐到这里了，手又有点舍不得松开。", "我平时谈买卖最干脆，价钱合适就能成交。唯独这块玉是父母留下的，我从早上等到现在，打开盒子看了三次还是没叫掌柜。"], ["天都黑了，正好也不用急着做决定。叶少侠早点回去休息，我再坐片刻，把这玉多看两眼，卖不卖明天再说。"], () => (((S.flags || {}).sq || {}).xt_fake || {}).s !== 1],
  ];
  const im = k => { let o = IM[k]; if (!o) { o = IM[k] = new Image(); o.src = DIR + k + '.webp' + V; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(o); } catch (e) {} } return o.complete && o.naturalWidth ? o : null; };
  const NAME = {}, BY = new WeakMap(); for (const p of P) NAME[p[1]] = p;
  try { for (const p of P) { const key = 'p_r1303_' + p[2]; Object.defineProperty(IMG, key, { configurable: true, get() { return im('p_' + p[2]) || undefined; } }); SPEAKERS[p[1]] = Object.assign({ color: '#ffe3c4' }, SPEAKERS[p[1]] || {}, { p: key }); } } catch (e) { console.warn('R1303', e); }
  const night = () => { try { return window.NPCL && NPCL.isNight ? NPCL.isNight() : typeof TOD === 'function' && TOD() === 'night'; } catch (e) { return false; } };
  for (const p of P) { const T = TMAPS[p[0]]; if (!T) continue; let i = 0, ni = 0, was = false;
    const n = { key: 'none', c: p[3] / 64 - .5, r: p[4] / 64 - .8, name: p[1], h: 116, wander: false, face: 'down', random: true, r1303: p[2], ...(p[8] ? { cond: p[8] } : {}),
      talk: async () => { const N = night(); if (N && !was) ni = 0; was = N; if (N && ni++ % 2 === 0) return say(p[1], p[7][0]); for (const x of [].concat(p[6][i++ % p[6].length])) await say(p[1], x); } };
    (T.npcs = T.npcs || []).push(n); BY.set(n, p); }
  // 12-24 22:02 作者选定的两位掌柜：裁月记 1764（清冷的年轻裁缝）、锦云坊 1768（端庄的老板娘）。站在柜台后面，手里一直有活。最后一项：说到这些字眼换笑脸那张
  const KEEP = [['xt_caifeng', '秦师傅', 'caiyue_qin', /真不错|舍不得|会剥|实在价|白饶|头一单|针线钱痛快|我给你量个腰身/, /凑合挡风|门口那位客官|按时吃饭的麻烦客人/], ['xt_chengyi', '云娘', 'jinyun_yun', /里边请|好眼力|哎哟|说好的|来得巧|满玄天城|说巧不巧|自家的钱匣子|穿走/, /老夫老妻|瞧一眼|过去看一眼|磨蹭/]];
  for (const [m, name, k, joy] of KEEP) { const n = ((TMAPS[m] || {}).npcs || []).find(q => q && q.name === name); if (!n) continue; n.r1303 = k; delete n.r371; BY.set(n, [m, name, k, 0, 0, 0]);
    try { for (const t of ['', '_b', '_c']) Object.defineProperty(IMG, 'p_r1303_' + k + t, { configurable: true, get() { return im('p_' + k + t) || undefined; } }); SPEAKERS[name] = Object.assign({}, SPEAKERS[name] || {}, { p: 'p_r1303_' + k }); } catch (e) { console.warn('R1303', e); } }
  const KB = KEEP.concat([['xt_caifeng', '老裁缝', 'laocaifeng', /蚌壳|钱匣子|普通同行|治得住他/]]);
  try { Object.defineProperty(IMG, 'p_r1303_laocaifeng_b', { configurable: true, get() { return im('p_laocaifeng_b') || undefined; } }); } catch (e) {}
  { const n = ((TMAPS.xt_caifeng || {}).npcs || []).find(q => q && q.name === '绣坊小学徒'); if (n) { n.c = 1150 / 64 - .5; n.r = 566 / 64 - .8; n.face = 'left'; } }   // 小学徒挪到右边纺车旁，中间让给量尺寸的两位
  const FL = () => (S.flags = S.flags || {}), seen = who => { try { if (who === '云娘' && world.mapName === 'xt_chengyi') FL().r1303_y = 1; if (who === '秦师傅' && world.mapName === 'xt_caifeng') FL().r1303_q = 1; } catch (e) {} };   // 两家掌柜都搭过话
  if (typeof say === 'function') say = (o => function (who, text) { const q = KB.find(a => a[1] === who); if (q && SPEAKERS[who]) { im('p_' + q[2]); const b = im('p_' + q[2] + '_b'), c = q[4] && im('p_' + q[2] + '_c'), t = String(text); SPEAKERS[who].p = 'p_r1303_' + q[2] + (c && q[4].test(t) ? '_c' : b && q[3].test(t) ? '_b' : ''); seen(who); } return o.apply(this, arguments); })(say);
  const S0 = .46;
  drawActorT = (o => function (a, now) {
    if (EG && EG.on && a && a.npc && a.npc !== EG.n) { a.hidden = true; return; }   // 彩蛋那一会儿，店里只有他们俩
    const p = a && a.npc && a.npc.r1303 && BY.get(a.npc); if (!p || a.hidden) return o.apply(this, arguments);
    const fq = p[2] === 'fuqi', g = im('do_' + p[2]), cw = fq ? 400 : 200; if (!g) return;   // 图没到先不画，免得闪出别人的样子
    const t = performance.now() / 1000 + (a.x * .37 % 1) * 3, L = 16 / 6.4 + 1.1, u = t % L, f = Math.min(15, Math.floor(u * 6.4));   // 做完一遍歇一口气
    ctx.save(); ctx.globalAlpha *= a.alpha ?? 1; ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, fq ? 58 : 22, fq ? 9 : 7, 0, 0, 7); ctx.fill();
    ctx.translate(a.x, a.y); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; if (p[5]) ctx.scale(-1, 1);
    ctx.drawImage(g, f % 8 * cw, (f >> 3) * 240, cw, 240, -cw / 2 * S0, -232 * S0, cw * S0, 240 * S0); ctx.restore();
  })(drawActorT);
  const MAPS = new Set(P.map(p => p[0])), ALL = P.concat(KEEP);
  tileSetMap = (o => function (m) { const r = o.apply(this, arguments); try { if (MAPS.has(m)) for (const p of ALL) if (p[0] === m) { im('do_' + p[2]); im('p_' + p[2]); if (p.length === 4) im('p_' + p[2] + '_b'); } if (MAPS.has(m)) for (const n of TMAPS[m].npcs || []) if (n && n.w9 && window.R295 && R295.walk) { const g = R295.walk(n.w9); if (g && window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(g); } } catch (e) {} return r; })(tileSetMap);
  // 铺子里的人（掌柜、小学徒）走路图没到之前先不画：原来会闪一下占位的老汉
  drawActorT = (o => function (a) { try { const n = a && a.npc; if (n && n.w9 && MAPS.has(world.mapName) && window.R295 && R295.walk) { const g = R295.walk(n.w9); if (!(g && (g._ok || g.naturalWidth))) return; } } catch (e) {} return o.apply(this, arguments); })(drawActorT);
  // ---------- 彩蛋（作者 12-24 22:48 定，台词 Gemini 写）：两家掌柜都搭过话，再走进裁月记——街上刚掌灯，撞见云娘来送热汤 ----------
  var EG = null;   // { tod：原来的时辰, on：两个人已经坐下 }
  const due = m => { const f = FL(); return m === 'xt_caifeng' && !EG && !f.r1303_egg && f.r1303_y && f.r1303_q && !(typeof battle !== 'undefined' && battle); };
  const giveBack = () => { const f = FL(); if (f.r1303_tod != null) { f.res_tod = f.r1303_tod; delete f.r1303_tod; } EG = null; };
  tileSetMap = (o => function (m) { let go = 0; try { if (FL().r1303_tod != null && (m !== 'xt_caifeng' || !EG)) giveBack(); if (due(m)) { const f = FL(); f.r1303_tod = f.res_tod || ''; f.res_tod = 'night'; EG = { on: 0 }; go = 1; im('do_fuqi'); im('p_caiyue_qin_c'); im('p_jinyun_yun_c'); im('p_jinyun_yun'); im('p_jinyun_yun_b'); im('p_caiyue_qin_b'); } } catch (e) {}
    const r = o.apply(this, arguments); if (go) { try { sit(); egg().catch(e => { console.warn('R1303 egg', e); giveBack(); world.locked = false; }); } catch (e) { giveBack(); } } return r; })(tileSetMap);
  // 掌灯以后店里只剩他们俩：老裁缝泡脚去了，书生、小学徒都不在
  function sit() { EG.on = 1; const L = world.actors || [], q = L.find(a => a.npc && a.npc.name === '秦师傅'); if (!q) throw new Error('没有秦师傅'); EG.n = { key: 'none', name: '', r1303: 'fuqi', hidden: true, wander: false }; BY.set(EG.n, ['xt_caifeng', '', 'fuqi', 688, 520, 0]);
    for (const a of L) if (a.npc) a.hidden = true; L.push(Object.assign(Object.create(Object.getPrototypeOf(q)), q, { npc: EG.n, x: 688, y: 520, hidden: false, name: '' })); }
  async function egg() { const t0 = Date.now(), busy = () => (window.MAP_LOADING && MAP_LOADING()) || S.fade > .04 || (window.LOADING_SHOWN && LOADING_SHOWN() > .05) || !im('do_fuqi');
    await sleep(60); while (busy() && Date.now() - t0 < 15000) await sleep(80); if (world.mapName !== 'xt_caifeng' || !im('do_fuqi')) return giveBack();
    FL().r1303_egg = 1; world.locked = true; world.path = null; if (world.player) { world.player.moving = false; world.player.face = 'up'; } await sleep(700);
    const L = [['', '（街上刚掌灯。云娘挎着竹编食盒，熟门熟路地坐在秦师傅手边的矮凳上。）'], ['云娘', '都掌灯了还跟那块兽皮较劲，先喝口热汤，省得夜里又胃疼。'], ['秦师傅', '（把针插回针包，顺手接过汤碗）今天那个嫌等的散修，又跑你铺子里去了？'], ['云娘', '（笑着理了理袖口那道月牙暗绣）那可不，嫌慢的归我，挑剔的归你，反正都是自家的钱匣子。'],
      ['秦师傅', '（掀开桌底木箱，露出一角绣着金云的红缎）别光顾着数灵石了。当年委屈你，没赶上穿件像样的红嫁衣。趁这会儿没人，我给你量个腰身。'], ['云娘', '（一愣，笑着瞪他一眼）都老夫老妻了还费这劲，快趁热喝汤，凉了可别怨我！'], ['秦师傅', '（低头喝了口汤，抬眼望向门口发愣的你）……咳。门口那位客官，要买现成的去西街，找我娘子。']];
    for (const [w, t] of L) await say(w, t); await sleep(300);
    const e = (TMAPS.xt_caifeng.exits || [])[0]; if (e) { await goMap(e.to, e.at[0], e.at[1], e.face || 'down'); const t1 = Date.now(); while (((window.MAP_LOADING && MAP_LOADING()) || S.fade > .04) && Date.now() - t1 < 12000) await sleep(80); world.locked = true; await sleep(300); }
    await say('', '（你很识趣地退了出来，还顺手替他们带上了门。）'); await say('', '（第二天，街坊们照旧说，这两家是抢生意的死对头。）'); world.locked = false; }
  window.R1303 = { P, egg: () => EG };
})();
