// R1256 · 悬赏并成一块榜（作者 12-23：「悬赏到底在谁那里？……藏经阁那里有个悬赏榜，天剑宗驻地有个，外门弟子寝室那里也有个」）
//   天剑集市悬赏榜 / 悬赏执事、玄天城据点任务告示板、外门弟子院告示牌、藏经阁外院的木牌：点开都是同一份——每日悬赏、头目悬赏、宗门日常，在哪接、在哪交都行。
//   三张榜的界面、报酬、进度都还是各自原来的（r852 / r1219xs / r986），这里只管入口。关掉：网址加 ?r1256off
(() => {
  'use strict';
  if (window.R1256B || new URLSearchParams(location.search).has('r1256off') || !window.R852 || !window.R1219XS || !window.R986D || typeof updateMap !== 'function') return;
  const F = () => (S.flags = S.flags || {});
  const away = () => { const f = F(); return !!(f.ch2_depart || f.ch3); };   // 下山以后才有每日悬赏（要去的地方都在山外）
  const due = n => n ? '　可交付 ' + n : '';
  const nDay = () => { try { return R852.all().filter(b => b.st === 2).length; } catch (e) { return 0; } };
  const nBoss = () => { try { const q = F().sq || {}; return R1219XS.listed().filter(y => { const s = q['xs_' + y.id]; return s && s.s === 1 && s.n >= 1; }).length; } catch (e) { return 0; } };
  async function menu(more) {
    const L = [];
    if (window.R1257 && R1257.openXS) { const k = R1257.nXS(); L.push(['累计领赏　办妥 ' + R1257.nAll() + ' 件' + (k ? '　可领 ' + k : ''), () => R1257.openXS()]); }   // 作者 12-23：悬赏、日常攒够件数的赏归记功执事，各处的榜都能领
    if (away()) L.push(['每日悬赏　每天三张' + due(nDay()), () => R852.open('board')]);
    if (R1219XS.unlocked()) L.push(['头目悬赏　打头目，一次一笔' + due(nBoss()), () => R1219XS.open()]);
    L.push(['宗门日常　每天三样杂活', () => R986D.open()]);
    if (more) L.push(more);
    if (L.length === 1) return L[0][1]();
    const i = await choose('悬赏榜', L.map(x => x[0]).concat('离开')); if (L[i]) await L[i][1]();
  }
  const talk = () => menu(), talkXT = () => menu(['任务榜　各地支线', () => R287.openSolo('board', '任务榜 · 玄天城天剑宗据点')]);
  // 藏经阁外院原有的木牌（只加点按）；大殿这块是新立的（作者 12-23：「天剑宗大殿应该也有一个悬赏榜吧，这样才合理」）。at 落脚点，tap 可点范围，pic 立牌图 [w, h]，foot 挡路的一小条
  const SPOT = { tj_scripture: { at: [500, 1690], tap: [402, 1460, 598, 1674], talk }, tj_hall: { at: [572, 1432], tap: [488, 1226, 656, 1436], talk, pic: [164, 205], foot: [500, 1398, 144, 24] } };
  const IM = new Image(); IM.src = 'r1256board/hall.webp?v=1';
  function solid(q) { const T = world.map && world.map.T, B = T && T.block, k = T && T.cs; if (!B || !k || !q.foot) return; const [x, y, w, h] = q.foot; for (let r = Math.floor(y / k); r < Math.ceil((y + h) / k); r++) for (let c = Math.floor(x / k); c < Math.ceil((x + w) / k); c++) if (B[r]) B[r][c] = 1; }
  function fix() {
    const m = world.mapName, A = world.actors || [], q = SPOT[m];
    if (q && !A.some(a => a.r1256)) { const a = addActor('none', q.at[0], q.at[1], '悬赏榜', '#ffe9b0'); a.h = 96; a.r1256 = q; a.npc = { l1219b: true, key: 'none', name: '悬赏榜', h: 96, hgtCat: '特殊', tapRect: q.tap, mark: () => nDay() + nBoss() > 0, talk: q.talk }; solid(q); }
    for (const a of A) { const n = a.npc; if (!n) continue;
      if (a.r986b || (m === 'tj_market' && (n.name === '悬赏榜' || n.name === '悬赏执事'))) { if (n.talk !== talk) n.talk = talk; }
      else if (m === 'xt_sect_court' && n.name === '任务告示板' && n.talk !== talkXT) n.talk = talkXT; }
  }
  drawActorT = (o => function (a) { if (a && a.r1256) { const p = a.r1256.pic; if (p && IM.complete && IM.naturalWidth) { ctx.save(); ctx.imageSmoothingQuality = 'high'; ctx.drawImage(IM, a.x - p[0] / 2, a.y - p[1], p[0], p[1]); ctx.restore(); } return; } return o.apply(this, arguments); })(drawActorT);
  let acc = 0; updateMap = (o => function (dt) { const r = o.apply(this, arguments); acc += dt || 0; if (acc > .4) { acc = 0; try { fix(); } catch (e) { console.warn('R1256', e); } } return r; })(updateMap);
  window.R1256B = { menu, fix, SPOT };
})();
