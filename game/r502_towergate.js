// ================= R502 · 万妖塔改从演武广场的「守剑长老」那里进（只进测试版）=================
// 作者 11-29 定：万妖塔不从铸剑师那里进，也不从淬剑潭水下进。改成：天剑宗演武广场（tj_front，地图名「天剑宗 · 演武广场」）
//   祖师那柄悬剑（悬剑台）边上的长老，从他那里进万妖塔。
// 作者 11-29 又改：悬剑台那里只要一位长老——不新加人，把原来站在悬剑台石阶顶上的「执事长老」（index.html 演武广场 NPC 表，
//   n_scholar，造型 steward_elder）直接改成「守剑长老」，由他镇着万妖塔。他原来那两句（「这柄悬剑……传说它在等一个人」「别打它主意」）
//   融进初见台词里。
// 什么时候在：一直在。他原来跟广场上其他人一样只在第二章自由行动时出现（ch2_roam），这里把那个条件摘掉——
//   铸剑师那里原来的「进万妖塔」没有剧情条件（只看 TOWER.enter 在不在），照搬。第一章测灵碑那场「执事长老」只出声、不用这个人，不受影响。
// 引路：玩家头一回在铸剑师那里开炉、关了炉子以后，铸剑师顺带交代「好料去万妖塔取，入口在演武广场悬剑底下，找守剑长老」（L.hint）；
//   老存档（以前开过炉）下次和铸剑师说话、关了炉子时补上；以前从铸剑师那里进过塔的（tw_told），换成一句「往后进塔不必找老夫了」（L.hintOld）。
//   交代过以后，守剑长老头上亮蓝色「!」（照 r317 / r499 的画法，小地图也亮），直到头一回跟他说上话。
// 初见：经铸剑师指点来的，叶孤星开口就说「铸剑师前辈说，从这里能进万妖塔」（L.firstSent）；没经铸剑师直接来的，叶孤星先问这剑有什么讲究（L.firstSelf）；
//   后半段一样（L.firstTail）：塔不在人间、阵纹是门剑是锁、长青剑仙飞升前立塔、弟子多止步前三层、最远第六层、后三层非无上境不可入（与 r480 镇锁碑一致）。
//   之后再点：「进万妖塔 / 告辞」。
// 进塔：TOWER.enter（r472：送到塔下荒原的法坛）。荒原法坛「回去」落在悬剑台前、守剑长老身边（HOME，r472 pad() 读 R502.HOME）。
// 同时改了的老文件（都只动一两行，注释写着 r502）：r394 去掉铸剑师的「进万妖塔」、r472 法坛回演武广场 + 几句台词、
//   r499 铸剑师开场两句、r424 / r469 / r443 注释和旧选层里的说法、r262 管事换正面站的名单里把守剑长老也排除（跟原来的执事长老一样不动）。
// 测试面板：「去演武广场守剑长老那儿」「重看守剑长老初见」「重看铸剑师引路」。
(function () {
  if (typeof TMAPS === 'undefined' || !TMAPS.tj_front || !window.TOWER) return;
  const MAP = 'tj_front', WHO = '守剑长老', OLD = '执事长老', SMITH = '铸剑师', ME = '叶孤星';
  const F = () => (S.flags = S.flags || {});
  const P = (x, y) => [x / 64 - .5, y / 64 - .8];
  const near = typeof window.TJ_SPOT === 'function' ? window.TJ_SPOT : (x, y) => [x, y];   // 演武广场的「就近找能站的格子」（index.html）
  const at = (x, y) => P(...near(x, y));
  // ---------- 作者以后可能挪人：都在这里 ----------
  const HOME_AT = [2730, 1440];   // 从塔下荒原回来落在哪：悬剑台前、守剑长老（原执事长老，2640,1459）右手边，面朝悬剑
  const HOME = [MAP, ...at(HOME_AT[0], HOME_AT[1])];
  const inParty = id => Array.isArray(S.party) && S.party.includes(id);
  const hinted = () => !!F().r502_hint, met = () => !!F().r502_met;
  const pending = () => hinted() && !met();   // 头上亮「!」

  // ---------- 台词（改词只改这里）----------
  const L = {
    // 铸剑师：头一回开炉、关了炉子以后
    hint: [
      [ME, '前辈，炉子上那几样稀罕的料，晚辈手上一样也没有。这些要去哪里寻？'],
      [SMITH, '山里的妖兽身上能剥一些，成色有限。真正的好料，得去万妖塔里取。'],
      [ME, '万妖塔？'],
      [SMITH, '天剑宗最难、也最见真章的一道试炼。塔里镇着的都是凶物，身上的骨、角、晶、鳞，外头见不着。入口在演武广场，祖师留下的那柄悬剑底下——去找守剑长老。'],
      [ME, '晚辈记下了。'],
      [SMITH, '量力而行。料再好，也得有命带回来。']],
    // 老存档：以前从铸剑师这里进过塔的
    hintOld: [
      [SMITH, '对了晚辈，往后进万妖塔，不必再来找老夫了。'],
      [ME, '前辈不守这道门了？'],
      [SMITH, '那道门本就不归老夫管。入口在演武广场，祖师那柄悬剑底下，守剑长老守着。塔里的好料，照旧拿来老夫这儿开炉。']],
    // 守剑长老初见：经铸剑师指点来的
    firstSent: [
      [ME, '前辈，铸剑师前辈说，从这里能进万妖塔。'],
      [WHO, '不错。这柄悬剑，是开派祖师长青剑仙留下的。万年来剑意不散，悬于阵上，从未落地——它底下镇着的，就是万妖塔。'],
      [WHO, '传说这剑还在等一个人。……你小子，别打它主意。'],
      ['叶孤星·坏笑', '我就看看。——塔呢？这广场底下可什么也没有。']],
    // 守剑长老初见：没经铸剑师，直接来点他
    firstSelf: [
      ['', '（悬剑台前，一位长老负手立着，目光一直落在那柄古剑上。）'],
      [ME, '前辈，您一直守在这柄剑旁边——这剑有什么讲究？'],
      [WHO, '这柄悬剑，是开派祖师长青剑仙留下的。万年来剑意不散，悬于阵上，从未落地。老夫守着它，是因为它底下镇着万妖塔。'],
      [WHO, '传说这剑还在等一个人。……你小子，别打它主意。'],
      ['叶孤星·坏笑', '我就看看。——万妖塔？这广场底下可什么也没有。']],
    firstTail: [
      [WHO, '塔不在人间。悬剑台这一圈阵纹便是门，这柄剑是门上的锁。老夫守剑，就是守这道门。'],
      [WHO, '塔是祖师飞升之前亲手立的，九层，世间凶戾之物都镇在里头。天剑宗弟子历来以闯塔为试炼，多数人止步前三层；宗门有记载以来，走得最远的，到过第六层。'],
      [WHO, '再往上三层，所镇皆是通天之物，非无上境，进去了就回不来。'],
      [ME, '前三层……弟子也能去？'],
      [WHO, '能。塔下有座法坛，撑不住就站上去，能回到这里。去不去，你自己定。']],
    yun: [],          // 12-23 作者：云霆这句「走」删掉
    go: [[WHO, '站到阵纹里来。到了荒原，向北走，推开塔门。']],
    notNow: [[WHO, '也好。想清楚了再来，老夫一直在这儿。']],
    again: [[WHO, '去吧。撑不住就退回法坛。']] };
  const lines = async A => { for (const [w, t] of A) await say(w, t); };

  // ---------- 守剑长老说话 ----------
  let BUSY = false;
  async function talk() { if (BUSY) return true; BUSY = true;
    try { const f = F();
      if (!inParty('yunting') && !f.ch2_depart && !f.tw_clear_1) {
        // 12-23 作者：没认识云霆之前不提他的名字
        const metYun = !!(f.ch2_market || f.ch2_roam || f.ch2_night || (S.party || []).includes('yunting'));
        await say(WHO, metYun ? '塔下凶险。等云霆与你会合，再来我这里入阵。' : '塔下凶险，你一个人去，老夫放心不下。寻到信得过的同伴，再来找我入阵。'); return true;
      }
      // 12-23 作者（反馈 0107 第 8 条）：万妖塔等第一次下山回来再提。下山前点他，只劝先去历练，不给进塔的选项（老存档已经进过、听说过的照旧）
      if (window.PACE1223 && !f.ch2_depart && !hinted() && !met() && !f.tw_clear_1) { await say(WHO, '你们修为尚浅，硬闯一层只会白白伤了根基。先下山历练去，日后境界够了再来。'); return true; }
      R855.resume();
      const advice = R855.eligible() ? ' · 外苑初试' : (f.tw_clear_1 ? ' · 绛蘅建议三人 19 级' : ' · 一层首领建议三人 19 级');
      if (!f.r502_met) { await lines((hinted() ? L.firstSent : L.firstSelf).slice(-3)); await say(WHO, '塔不在人间。悬剑是锁，脚下的阵纹才是门。想回来，站上塔下的法坛便是。');
        f.r502_met = 1; f.r502_hint = 1; f.tw_told = 1;   // tw_told：r472 进塔前那两句兜底的话不再说，这里已经交代过了
        const i = await choose(WHO + advice, ['进万妖塔', '改日再来']); if (i !== 0) { await lines(L.notNow); return true; }
        if (inParty('yunting')) await lines(L.yun); await lines(L.go); await TOWER.enter(); return true; }
      const cleared = f.tw_clear_1 && window.R779Limit?.();
      const i = await choose(WHO + (cleared ? ' · 第一层已镇' : advice), [cleared ? '重访万妖塔' : '进万妖塔', '告辞']); if (i !== 0) return true;
      await lines(L.again); await TOWER.enter(); return true;
    } catch (e) { console.warn('R502 talk', e); return true; } finally { BUSY = false; } }

  // ---------- 11-30 作者：牌楼屋顶前（y≈1563）那两盏白玉灯「老是挡着路」，去掉；它们脚下的碰撞格一并放开 ----------
  try { const B = TMAPS[MAP].baked; if (B && !B._r502lamp) { B._r502lamp = 1; const gone = o => o && o.id === 'front_v7_bronze_lantern' && Math.abs(o.y - 1563) < 6 && (Math.abs(o.x - 1465) < 6 || Math.abs(o.x - 2025) < 6);
      const hit = B.objs.filter(gone); B.objs = B.objs.filter(o => !gone(o));
      if (hit.length) { const cs = B.cs, a = B.blocked.split(''); for (const o of hit) { const c0 = Math.floor(o.x / cs), c1 = Math.floor((o.x + o.w) / cs), r0 = Math.floor((o.y + o.h - 64) / cs), r1 = Math.floor((o.y + o.h - 36) / cs);
          for (let r = r0; r <= r1; r++) for (let c = c0; c <= c1; c++) a[r * B.cols + c] = '0'; } B.blocked = a.join(''); } } } catch (e) { console.warn('R502 lamp', e); }

  // ---------- 原来的执事长老 → 守剑长老 ----------
  const M = TMAPS[MAP]; M.npcs = M.npcs || [];
  const elder = M.npcs.find(n => n.r502) || M.npcs.find(n => n.name === OLD && !n.hidden);
  if (elder) { elder.name = WHO; elder.r502 = 1; delete elder.cond; elder.wander = false; elder.talk = () => talk(); }   // 不挂 cond：什么时候都在（见文件头）
  else console.warn('R502：演武广场上找不到执事长老');
  // 对话立绘：原来执事长老那张（同一个人）
  try { if (typeof SPEAKERS !== 'undefined' && SPEAKERS[OLD] && !SPEAKERS[WHO]) SPEAKERS[WHO] = Object.assign({}, SPEAKERS[OLD], { name: WHO }); } catch (e) {}

  // ---------- 铸剑师引路：开炉、关了炉子以后 ----------
  //   R394.talk = 铸剑师的「开炉」（头一回还先讲规矩），等剑炉关了才返回；这里在它后面接一段。r499 教学不走 talk，不会插进去。
  async function smithHint() { const f = F(); if (met() || f.pace_smith || !window.TOWER) return;
    if (window.PACE1223 ? !f.pace_tw : hinted()) return;   // 12-23：下山前铸剑师也不提万妖塔；第一次下山回来以后再开炉才说
    f.pace_smith = 1; f.r502_hint = 1;
    await lines(f.tw_told ? L.hintOld : L.hint);
    try { toast('去演武广场悬剑台，找守剑长老', 3000); } catch (e) {} }
  { const R = window.R394; if (R && typeof R.talk === 'function') { const o = R.talk; R.talk = async function () { const r = await o.apply(this, arguments);
      try { await smithHint(); } catch (e) { console.warn('R502 hint', e); } return r; }; } }

  // ---------- 头上的蓝色「!」（照 r317 / r499 的画法）；小地图照 SQ_MARK 亮蓝点 ----------
  if (typeof tileAmbientHigh === 'function') tileAmbientHigh = (orig => function (TT, cam, now) { const r = orig.apply(this, arguments);
    try { if (pending() && world.mapName === MAP) for (const a of world.actors || []) { const n = a.npc; if (!n || !n.r502 || a.hidden) continue;
        const b = Math.sin(now * 4) * 5, my = a.y - (a.h || 108) - 64 + b; ctx.save();
        const g = ctx.createRadialGradient(a.x, my, 2, a.x, my, 46); g.addColorStop(0, 'rgba(95,184,255,.45)'); g.addColorStop(1, 'rgba(95,184,255,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(a.x, my, 46, 0, 7); ctx.fill();
        ctx.font = `900 68px ${FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; textOutline('!', a.x, my, '#5fb8ff', '#0a2a4a', 9); ctx.restore(); } } catch (e) { try { ctx.restore(); } catch (e2) {} }
    return r; })(tileAmbientHigh);
  { const M0 = window.SQ_MARK; window.SQ_MARK = function (n) { try { if (n && n.r502 && pending()) return ['!', '#5fb8ff']; } catch (e) {} return typeof M0 === 'function' ? M0.apply(this, arguments) : null; }; }

  // ---------- 测试面板 ----------
  const goHome = () => goMap(HOME[0], HOME[1], HOME[2], 'up');
  const goSmith = () => goMap('qingzhu_upper_pavilion', -200 / 64 - .5, 700 / 64 - .8, 'up');   // 铸剑师（r394 NPC_AT = -200,548）正前方
  try { const add = () => { const p = document.getElementById('dbgPanel'); if (!p || p.querySelector('[data-r502]')) return;
      const h = document.createElement('h4'); h.textContent = '11-29 新加 · 万妖塔入口改到演武广场悬剑台的「守剑长老」（r502；原执事长老改的；铸剑师头一回开炉后引路，荒原法坛回这里）'; h.setAttribute('data-r502', '1');
      const row = document.createElement('div'); row.className = 'row'; const hide = () => { try { p.hidden = true; } catch (e) {} };
      const b = document.createElement('button'); b.textContent = '去演武广场守剑长老那儿'; b.title = '送到演武广场悬剑台前，守剑长老就在旁边，点他进万妖塔'; b.onclick = () => { hide(); goHome(); }; row.appendChild(b);
      const b2 = document.createElement('button'); b2.textContent = '重看守剑长老初见'; b2.title = '清掉「见过守剑长老」的记号再送过去（铸剑师引路的记号留着：开场是「铸剑师前辈说……」）'; b2.onclick = () => { delete F().r502_met; hide(); goHome(); }; row.appendChild(b2);
      const b3 = document.createElement('button'); b3.textContent = '重看铸剑师引路'; b3.title = '清掉引路和初见的记号，送到铸剑师跟前：点他「开炉」，关了炉子他就说'; b3.onclick = () => { delete F().r502_hint; delete F().r502_met; hide(); goSmith(); }; row.appendChild(b3);
      p.appendChild(h); p.appendChild(row); };
    const watch = p => { add(); new MutationObserver(() => { if (!p.querySelector('[data-r502]')) add(); }).observe(p, { childList: true }); };
    if (document.getElementById('dbgPanel')) watch(document.getElementById('dbgPanel')); else { const mo = new MutationObserver(() => { const p = document.getElementById('dbgPanel'); if (p) { mo.disconnect(); watch(p); } }); mo.observe(document.documentElement, { childList: true, subtree: true }); } } catch (e) {}

  window.R502 = { MAP, WHO, HOME_AT, HOME, L, talk, smithHint, pending, goHome, goSmith };
})();
