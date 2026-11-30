// ================= R532 · 江湖传闻：让玩家知道「下一步去哪、哪儿有事做、哪儿有副本」（只进测试版）=================
// 作者 12-01：「这个游戏有点像无头苍蝇，就是跟着主线去走……玩家要知道要去哪里，哪里有副本；
//   在这个阶段要设置一些主线的插曲，让玩家去做支线、主线；支线不是必须的，但要鼓励，也不能特别繁琐。」
// 做法（Claude 定的，参考仙剑 / 手游的「江湖传闻 / 委托」提示，不打断、不弹对话）：
//   ① 主线换了新目标 → 屏幕上方滑出一条横幅「主线 · 新目标」+ 一句目标 + 「前往：哪张图」，4 秒自己收走。
//   ② 一张图里有新的支线可以接 → 进这张图时横幅「江湖传闻 · 这里有 N 件事等人帮手」+ 头一件的报酬，提醒找头顶「！」的人。
//   ③ 别的地方有新支线解锁了（主线推进到那一步）→ 横幅「江湖传闻 · 某地某人好像遇上了麻烦」。
//   ④ 万妖塔开了 → 横幅「副本开启 · 万妖塔」+ 在哪进。
//   点横幅 → 打开「江湖传闻」簿：去过的地方里所有能接的支线（在哪、找谁、给什么）+ 开着的副本。
//   每条只提醒一次；排队一条一条出，战斗 / 对话 / 菜单里不出。
(function () {
  if (typeof drawMapHud !== 'function' || typeof TMAPS === 'undefined') return;
  const F = () => (S.flags = S.flags || {});
  const G = () => (F().r532 = F().r532 || { q: '', seen: {}, here: {}, tower: 0, init: 0 });
  const title = id => { try { return ((TMAPS[id] && TMAPS[id].title) || (window.MAPS && MAPS[id] && MAPS[id].title) || id).replace(/\s+/g, ''); } catch (e) { return id; } };
  const shortT = id => title(id).replace(/^.*·/, '');
  const visited = id => !!((F().visited || {})[id]);
  const Q = () => window.R140Q;
  const rewardOf = q => { try { return window.SQ_REWARD_TEXT ? SQ_REWARD_TEXT(q) : ''; } catch (e) { return ''; } };
  // 现在能接、还没接的支线
  function openQuests() { const R = Q(); if (!R) return []; const st = R.stOf(), out = [];
    for (const q of R.SQ) { const s = st[q.id]; if (s && s.s !== 0) continue; let ok = false; try { ok = R.avail(q); } catch (e) {} if (ok && q.giver && TMAPS[q.giver[0]]) out.push(q); }
    return out; }
  const towerOpen = () => !!(F().r502_hint || F().r502_met);

  // ---------- 横幅 ----------
  const queue = []; let cur = null;
  const push = (kind, head, body, sub) => { if (queue.length < 6) queue.push({ kind, head, body, sub: sub || '', t: 0 }); };
  const DUR = 4.6;
  const busy = () => S.hud === false || !world.map || S.menu || dialog || choice || world.locked || (typeof sysPanel !== 'undefined' && sysPanel) || (typeof battle !== 'undefined' && battle);
  let rect = null, last = performance.now();
  function drawBanner() {
    const now = performance.now(), dt = Math.min(.1, (now - last) / 1000); last = now; rect = null;
    if (!cur) { if (busy() || !queue.length) return; cur = queue.shift(); }
    if (busy()) return;   // 被打断就停在原地，回来接着放
    cur.t += dt; if (cur.t > DUR) { cur = null; return; }
    const a = Math.min(1, cur.t / .35, (DUR - cur.t) / .45), slide = (1 - Math.min(1, cur.t / .35)) * -18;
    const w = 560, h = cur.sub ? 86 : 66, x = (W - w) / 2, y = 78 + slide;
    const col = cur.kind === 'main' ? '#f3d58a' : cur.kind === 'tower' ? '#ff9a7a' : '#9fd7ff';
    ctx.save(); ctx.globalAlpha = a;
    const g = ctx.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, 'rgba(10,14,22,0)'); g.addColorStop(.12, 'rgba(10,14,22,.82)'); g.addColorStop(.88, 'rgba(10,14,22,.82)'); g.addColorStop(1, 'rgba(10,14,22,0)');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
    ctx.fillStyle = col; ctx.globalAlpha = a * .9; ctx.fillRect(x + 60, y, w - 120, 1.5); ctx.fillRect(x + 60, y + h - 1.5, w - 120, 1.5); ctx.globalAlpha = a;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 21px "Noto Serif SC","Songti SC",serif'; ctx.fillStyle = col; ctx.fillText(cur.head, W / 2, y + 20);
    ctx.font = '17px "Noto Serif SC","Songti SC",serif'; ctx.fillStyle = '#eef2f6'; ctx.fillText(cur.body, W / 2, y + 45);
    if (cur.sub) { ctx.font = '14px "Noto Serif SC","Songti SC",serif'; ctx.fillStyle = 'rgba(230,236,242,.72)'; ctx.fillText(cur.sub, W / 2, y + 68); }
    ctx.restore(); rect = [x + 40, y, w - 80, h];
  }
  drawMapHud = (o => function () { const r = o.apply(this, arguments); try { watch(); drawBanner(); } catch (e) { console.warn('R532', e); } return r; })(drawMapHud);

  // ---------- 江湖传闻簿 ----------
  async function openBook() {
    const L = [], qs = openQuests().filter(q => visited(q.giver[0]));
    if (towerOpen()) L.push('!副本 · 万妖塔 —— 天剑宗演武广场，悬剑旁找守剑长老');
    if (qs.length) { L.push('能接的支线（不是非做不可，报酬都不错）：');
      const by = {}; for (const q of qs) (by[q.giver[0]] = by[q.giver[0]] || []).push(q);
      const here = world.mapName, keys = Object.keys(by).sort((a, b) => (b === here) - (a === here));
      for (const m of keys) for (const q of by[m]) { const r = rewardOf(q); L.push('· ' + q.name + ' —— ' + shortT(m) + '，找' + q.giver[1] + (r ? '（' + r + '）' : '')); } }
    else L.push('眼下没有能接的支线，先跟着主线走。');
    const m = String(S.quest || ''); if (m) L.push('主线：' + m.slice(0, 40));
    try { playSnd('ui_open'); } catch (e) {}
    await showPanel('江湖传闻', L);
  }
  window.R532_BOOK = openBook;
  try { cv.addEventListener('pointerdown', e => { if (!rect || !cur || busy()) return; let p; try { p = toLogical(e); } catch (er) { return; }
    if (p.x >= rect[0] && p.x <= rect[0] + rect[2] && p.y >= rect[1] && p.y <= rect[1] + rect[3]) { e.stopImmediatePropagation(); e.preventDefault(); cur = null; openBook(); } }, true); } catch (e) {}

  // ---------- 什么时候提醒 ----------
  let tick = 0, lastMap = '';
  function watch() {
    if (++tick % 20) return;                          // 一秒查三次就够
    if (!Q() || !S.started || !world.map) return;
    const g = G(), qs = openQuests();
    if (!g.init) { g.init = 1; g.q = String(S.quest || ''); for (const q of qs) g.seen[q.id] = 1; g.tower = towerOpen() ? 1 : 0; return; }   // 老存档第一次：现有的不刷屏
    // ① 主线新目标
    const mq = String(S.quest || '');
    if (mq && mq !== g.q) { g.q = mq; let dest = ''; try { const R = window.QUEST_ROUTE && QUEST_ROUTE.RULES, r = R && R.find(([re]) => re.test(mq)), x = r && r[1](); if (x && x.map && x.map !== world.mapName) dest = '前往：' + shortT(x.map); } catch (e) {}
      const i = mq.search(/[：:]/), body = (i > 0 && i <= 12 ? mq.slice(i + 1) : mq).trim(); const nh = qs.filter(q => q.giver[0] === world.mapName).length; if (nh) dest = (dest ? dest + '　·　' : '') + '临走前，这里还有 ' + nh + ' 件支线可做';
      push('main', '主线 · 新目标', body.length > 28 ? body.slice(0, 27) + '…' : body, dest); }
    // ④ 副本开启
    if (!g.tower && towerOpen()) { g.tower = 1; push('tower', '副本开启 · 万妖塔', '天剑宗演武广场，悬剑旁找守剑长老', '点这里看看还有哪些事可做'); }
    // ③ 别处新解锁的支线
    for (const q of qs) if (!g.seen[q.id]) { g.seen[q.id] = 1;
      if (q.giver[0] === world.mapName) continue;     // 就在这张图里的，交给 ②
      if (!visited(q.giver[0])) continue;               // 没去过的地方先不提，去了自然看到「！」
      push('side', '江湖传闻', shortT(q.giver[0]) + '的' + q.giver[1] + '，好像遇上了点麻烦', '点这里看看'); }
    // ② 进图时：这里有几件事
    if (world.mapName !== lastMap) { lastMap = world.mapName;
      const here = qs.filter(q => q.giver[0] === world.mapName), key = here.map(q => q.id).sort().join(',');
      if (here.length && g.here[world.mapName] !== key) { g.here[world.mapName] = key; const r = rewardOf(here[0]);
        push('side', '江湖传闻 · ' + shortT(world.mapName), '这里有 ' + here.length + ' 件事等人帮手 —— 找头顶「！」的人', r ? '比如「' + here[0].name + '」：' + r : ''); } }
  }
})();
