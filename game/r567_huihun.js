// R567（12-03 作者 05:07～05:19）：回魂续命丹 + 一层拾取两颗 + 救下丹霞堂学徒 → 阿焰（丹霞堂掌柜）谢礼丹方。只进测试版。
//   ① 回魂续命丹：战斗中点「道具」，有队友倒下就先救人（回三成气血），没人倒下才照旧吃回春丹 / 大还丹。
//   ② 彼岸花海外苑、中苑各一颗，放在要绕路的角落宝箱里。
//   ③ 第三阶段树上六人，最后一个被吞的是丹霞堂的学徒。在她吞第六口之前把她打死 → 学徒活下来（flag jh_tudi）。
//   ④ 之后去玄天城丹霞堂找掌柜（阿焰）：谢你救了徒弟，送「丹方·回魂续命丹」+ 三颗成丹。学徒在后头养伤，不露面（没有他的地图形象，按「说话的人必须在场」只让阿焰说）。
//   台词是 Claude 初稿，等作者 / Gemini 润色。
(function () {
  if (typeof ITEM_DB === 'undefined') return;
  const NEW = {
    p_huihun: { name: '回魂续命丹', use: 'revive', cat: '丹药', price: 0, sell: 80, desc: '还魂草作君、彼岸花蕊作臣炼成的救命丹。战斗中有同伴倒下时点「道具」，先把人救回来（恢复三成气血）。' },
    f_huihun: { name: '丹方·回魂续命丹', cat: '丹方', price: 0, sell: 0, desc: '丹霞堂掌柜阿焰压箱底的方子：还魂草、彼岸花蕊、梦昙露同炉，文火七日。救命的丹，比什么都金贵。丹方是长久的，炼丹炉开了以后照方就能炼。' } };
  for (const [k, v] of Object.entries(NEW)) if (!ITEM_DB[k]) ITEM_DB[k] = v;
  // 图标：Codex 出正式图之前借星华丹的
  try { const g = window.R370_ICON; if (typeof g === 'function') window.R370_ICON = id => g(id === 'p_huihun' ? 'p_revive' : id === 'f_huihun' ? 'f_dinghun' : id); } catch (e) {}
  // ② 一层两处：外苑右上角那箱（72.6,5.4）、中苑左下角那箱（5.1,42.9）
  const put = (mid, c, r) => { try { const ch = (TMAPS[mid].chests || []).find(x => Math.abs(x.c - c) < 1 && Math.abs(x.r - r) < 1); if (ch && !ch.items.some(i => i[0] === 'p_huihun')) ch.items.push(['p_huihun', 1]); } catch (e) {} };
  put('wyt_f1a', 72.625, 5.40625); put('wyt_f1b', 5.125, 42.90625);
  // ① 战斗里救人
  const cnt = id => { try { return itemCount(id); } catch (e) { return 0; } };
  if (typeof useBattleItem === 'function') useBattleItem = (o => async function (P) { const b = battle;
    const down = b && (b.heroes || []).filter(u => !u.alive); if (!down || !down.length || cnt('p_huihun') <= 0) return o.apply(this, arguments);
    const u = down[0], h = S.hero; h.bag.p_huihun--; if (h.bag.p_huihun <= 0) delete h.bag.p_huihun;
    floatText(P.x, P.y - P.h - 30, '回魂续命丹', '#ffd86a', 40); await sleep(400);
    u.alive = true; u.hp = Math.max(1, Math.round(u.maxhp * .3)); u.pose = null; u.gauge = 0; u.hurt = 0; if (u.buffs) { u.buffs.stun = 0; u.buffs.frozen = 0; } u.frozenFx = 0;
    try { fx('fx3_burst_green', { x: u.x, y: u.y - u.h * .5, scale: 1.1 }); particleBurst(u.x, u.y - u.h / 2, 50, ['#ffe9a8', '#fff', '#9fffb0'], 320, 1.1, 7, -80); playSnd('sfx_heal'); } catch (e) {}
    floatText(u.x, u.y - u.h - 40, '回魂 +' + u.hp, '#ffe9a8', 48); await sleep(800); })(useBattleItem);
  // ③ 救下学徒：她死的时候第六个人（学徒）还没被吞
  if (typeof applyDamage === 'function') applyDamage = (o => function (t) { const was = t && t.alive; const r = o.apply(this, arguments);
    try { if (was && !t.alive && t._tw && t._tw.n === 1 && t._p3 && (t._p3k || 0) < 6 && !S.flags.jh_tudi) { S.flags.jh_tudi = 1; setTimeout(() => { try { toast('树上最后那个年轻人还有一口气——是丹霞堂的学徒。', 3200); } catch (e) {} }, 2500); } } catch (e) {}
    return r; })(applyDamage);
  // ④ 丹霞堂掌柜（阿焰）的谢礼
  try { const n = (TMAPS.xt_danxia.npcs || []).find(n => n.name === '丹霞堂掌柜' && !n.hidden); if (n) { const orig = n.talk;
    n.talk = async function () { const F = S.flags; if (F.jh_tudi && !F.jh_tudi_thx) { F.jh_tudi_thx = 1;
        for (const [w, t] of [['丹霞堂掌柜', '叶少侠，你来了。（放下药碾，起身）'], ['叶孤星', '掌柜，那位小兄弟……'], ['丹霞堂掌柜', '在后头躺着，烧退了，能喝粥了。他跟我说了——树上挂着六个人，他是最后一个。'],
            ['丹霞堂掌柜', '再晚一步，我就得去塔里给他收尸。'], ['', '掌柜从柜台最底下摸出一只旧木匣，匣面磨得发亮。'],
            ['丹霞堂掌柜', '这是师父传下来的方子，回魂续命丹。我这辈子没舍得给过别人。'], ['丹霞堂掌柜', '你那条路，往后只会更凶。拿着。炉子开了，自己照方炼——救命的东西，别省着。']]) await say(w, t);
        try { addItem('f_huihun', 1); addItem('p_huihun', 3); toast('获得：丹方·回魂续命丹、回魂续命丹 ×3', 2400); } catch (e) {} return true; }
      return orig ? orig.apply(this, arguments) : undefined; }; } } catch (e) {}
})();
