// ================= R1303 · 玄天城铺子里的伙计和客人（作者 12-24 20:35：「里面没客人嘛？这种店都有客人；老板娘应该站在柜台后面吧，旁边应该还有服务员吧」）=================
// Codex R1202 八个人，这里用六个，加 R1221 两位掌柜、R1222 老裁缝（奉茶的侍女、捧锦盒的富商留给万宝楼雅间）。每人两张立绘（p_、p_…_b）+ 站着做事的小人（do_，8 列 2 行 16 帧，格 200×240，脚底 y=232）。
// 站着不走，手里一直有事做；都能搭话，白天夜里各说各的。关掉：网址加 ?r1303off
(function () {
  'use strict';
  if (window.R1303 || typeof drawActorT !== 'function' || typeof tileSetMap !== 'function' || typeof TMAPS === 'undefined' || new URLSearchParams(location.search).has('r1303off')) return;
  const DIR = 'r1303ppl/', V = '?v=2', IM = {};
  // [地图, 名字, 图, x, y, 左右翻, 白天的话, 夜里的话]
  const P = [
    ['xt_yanzhi', '点绛铺的小丫头', 'yanzhi_xiaoya', 846, 452, 0, ['客官看胭脂？这一盒是桃花晒的，这一盒是石榴汁调的。您闻闻，不一样的。', '老板娘说，端盘子手要稳，笑要甜，嘴不许快。……前两样我都学会了。', '那位公子站了快一个时辰了。我给他搬过凳子，他说不坐，坐下就真不想起来了。'], ['收摊前我得把盒盖一个个扣上，敞一宿，粉就干了。您要是想试，趁现在。']],
    ['xt_yanzhi', '试口脂的小姐', 'yanzhi_xiaojie', 452, 566, 0, ['你帮我看看，这个颜色是不是太艳了？……别说「都好看」，他已经说了八遍了。', '上回那盒，店里看着好好的，回家一照，像刚吃完杨梅。', '再试最后一个。真的，就一个。'], ['夜里看颜色看不准，可我白天出不了门。……就这两盒了，我都要。']],
    ['xt_yanzhi', '陪着来的公子', 'yanzhi_gongzi', 560, 590, 0, ['（他压低声音）兄台，你说这两盒有什么分别？我看了半天，就是一盒在左，一盒在右。', '她问我哪个好看，我说都好看，她不高兴。我说左边那个好看，她问我右边的哪里不好。', '我手里这几盒，够我在听雨楼喝一年的茶了。'], ['腿站麻了。兄台要是路过门口，替我瞧瞧我的马还在不在。']],
    ['xt_chengyi', '锦云坊的伙计', 'chengyi_huoji', 500, 470, 0, ['客官摸摸这匹。灯底下看是青的，日头底下看是蓝的。', '云姐说卖料子不能催，客人摸到第三遍，自己就掏钱了。您这是第二遍。', '量身高我一眼就准。您嘛……得，我还是拿尺子吧，云姐看着呢。'], ['要上门板了，我把架上的收一收。您看中哪匹，我给您留到明早。']],
    ['xt_chengyi', '比衣裳的姑娘', 'chengyi_guniang', 452, 706, 0, ['红的会不会太招眼？可我娘说，成亲就该招眼。', '转一圈，裙摆能开成一朵花，你看你看！……啊，没人看见吧？', '他说我穿什么都成。我说那我穿麻袋，他说也成。'], ['明天就要来取了，我不放心，夜里再来比一比。……还是红的好看。']],
    // 原来的白发老师傅：铺子交给了小秦，自己留在店里给客人量尺寸（Codex R1222）
    ['xt_caifeng', '老裁缝', 'laocaifeng', 662, 524, 0, ['胳膊再抬一抬。好，别动。……哎，你这一喘气，又得重量。', '铺子我早交给小秦了。眼睛花了，手还没花，量个尺寸还是准的。', '他话少，你别见怪。料子好不好，看他皱不皱眉就知道。'], ['年轻时仗着眼神好，灯底下赶过多少活。现在让我赶，我也不赶了。']],
    ['xt_caifeng', '量尺寸的书生', 'caifeng_shusheng', 600, 520, 0, ['师傅说别喘气，喘了尺寸就不准。……我憋了有一会儿了。', '头一回做新衣裳，是赶考穿的。我娘攒了半年，让我挑结实的，别挑好看的。', '（他张着胳膊，只敢转眼珠子）劳驾，我鼻尖上是不是有只虫？'], ['师傅说灯底下量也成，就是得多量一遍。我这两条胳膊已经没知觉了。']],
  ];
  const im = k => { let o = IM[k]; if (!o) { o = IM[k] = new Image(); o.src = DIR + k + '.webp' + V; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(o); } catch (e) {} } return o.complete && o.naturalWidth ? o : null; };
  const NAME = {}, BY = new WeakMap(); for (const p of P) NAME[p[1]] = p;
  try { for (const p of P) { const key = 'p_r1303_' + p[2]; Object.defineProperty(IMG, key, { configurable: true, get() { return im('p_' + p[2]) || undefined; } }); SPEAKERS[p[1]] = Object.assign({ color: '#ffe3c4' }, SPEAKERS[p[1]] || {}, { p: key }); } } catch (e) { console.warn('R1303', e); }
  const night = () => { try { return window.NPCL && NPCL.isNight ? NPCL.isNight() : typeof TOD === 'function' && TOD() === 'night'; } catch (e) { return false; } };
  for (const p of P) { const T = TMAPS[p[0]]; if (!T) continue; let i = 0, ni = 0, was = false;
    const n = { key: 'none', c: p[3] / 64 - .5, r: p[4] / 64 - .8, name: p[1], h: 116, wander: false, face: 'down', random: true, r1303: p[2],
      talk: async () => { const N = night(); if (N && !was) ni = 0; was = N; if (N && ni++ % 2 === 0) return say(p[1], p[7][0]); await say(p[1], p[6][i++ % p[6].length]); } };
    (T.npcs = T.npcs || []).push(n); BY.set(n, p); }
  // 12-24 22:02 作者选定的两位掌柜：裁月记 1764（清冷的年轻裁缝）、锦云坊 1768（端庄的老板娘）。站在柜台后面，手里一直有活。最后一项：说到这些字眼换笑脸那张
  const KEEP = [['xt_caifeng', '秦师傅', 'caiyue_qin', /真不错|舍不得|会剥|实在价|白饶|头一单/], ['xt_chengyi', '云娘', 'jinyun_yun', /里边请|好眼力|哎哟|说好的|来得巧|满玄天城/]];
  for (const [m, name, k, joy] of KEEP) { const n = ((TMAPS[m] || {}).npcs || []).find(q => q && q.name === name); if (!n) continue; n.r1303 = k; delete n.r371; BY.set(n, [m, name, k, 0, 0, 0]);
    try { for (const t of ['', '_b']) Object.defineProperty(IMG, 'p_r1303_' + k + t, { configurable: true, get() { return im('p_' + k + t) || undefined; } }); SPEAKERS[name] = Object.assign({}, SPEAKERS[name] || {}, { p: 'p_r1303_' + k }); } catch (e) { console.warn('R1303', e); } }
  const KB = KEEP.concat([['xt_caifeng', '老裁缝', 'laocaifeng', /又得重量|别见怪/]]);
  try { Object.defineProperty(IMG, 'p_r1303_laocaifeng_b', { configurable: true, get() { return im('p_laocaifeng_b') || undefined; } }); } catch (e) {}
  { const n = ((TMAPS.xt_caifeng || {}).npcs || []).find(q => q && q.name === '绣坊小学徒'); if (n) { n.c = 1150 / 64 - .5; n.r = 566 / 64 - .8; n.face = 'left'; } }   // 小学徒挪到右边纺车旁，中间让给量尺寸的两位
  if (typeof say === 'function') say = (o => function (who, text) { const q = KB.find(a => a[1] === who); if (q && SPEAKERS[who]) { im('p_' + q[2]); const b = im('p_' + q[2] + '_b'); SPEAKERS[who].p = 'p_r1303_' + q[2] + (b && q[3].test(String(text)) ? '_b' : ''); } return o.apply(this, arguments); })(say);
  const S0 = .46;
  drawActorT = (o => function (a, now) {
    const p = a && a.npc && a.npc.r1303 && BY.get(a.npc); if (!p || a.hidden) return o.apply(this, arguments);
    const g = im('do_' + p[2]); if (!g) return;   // 图没到先不画，免得闪出别人的样子
    const t = performance.now() / 1000 + (a.x * .37 % 1) * 3, L = 16 / 6.4 + 1.1, u = t % L, f = Math.min(15, Math.floor(u * 6.4));   // 做完一遍歇一口气
    ctx.save(); ctx.globalAlpha *= a.alpha ?? 1; ctx.fillStyle = 'rgba(0,0,0,.28)'; ctx.beginPath(); ctx.ellipse(a.x, a.y, 22, 7, 0, 0, 7); ctx.fill();
    ctx.translate(a.x, a.y); ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high'; if (p[5]) ctx.scale(-1, 1);
    ctx.drawImage(g, f % 8 * 200, (f >> 3) * 240, 200, 240, -100 * S0, -232 * S0, 200 * S0, 240 * S0); ctx.restore();
  })(drawActorT);
  const MAPS = new Set(P.map(p => p[0])), ALL = P.concat(KEEP);
  tileSetMap = (o => function (m) { const r = o.apply(this, arguments); try { if (MAPS.has(m)) for (const p of ALL) if (p[0] === m) { im('do_' + p[2]); im('p_' + p[2]); if (p.length === 4) im('p_' + p[2] + '_b'); } } catch (e) {} return r; })(tileSetMap);
  // 铺子里的人（掌柜、小学徒）走路图没到之前先不画：原来会闪一下占位的老汉
  drawActorT = (o => function (a) { try { const n = a && a.npc; if (n && n.w9 && MAPS.has(world.mapName) && window.R295 && R295.walk) { const g = R295.walk(n.w9); if (!(g && (g._ok || g.naturalWidth))) return; } } catch (e) {} return o.apply(this, arguments); })(drawActorT);
  window.R1303 = { P };
})();
