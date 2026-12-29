// ================= R555 · 万妖塔一层通关传送阵（只进测试版）=================
// 作者 12-02：「打完绛蘅之后呢，应该是有一个传送阵法……可以进入第二层……传送阵法尽量显得华丽一点。」
// 美术：Codex R555（外圈金纹彼岸花、中心冰蓝雪光透出北关的寒意）。三段：appear 现阵（24 帧 24fps）、loop 常驻（24 帧 12fps）、go 进入（16 帧 24fps）。
//   每段分 ground（贴地，画在人后面）和 front（光柱、飘光，画在人前面）两层；原画 512×640 缩 0.82 拼成横条 r555/<段>_<层>.webp（420×525 一格）。
// 放在内苑北庭：御台台阶下、封花宫门屋顶上方那条石坪正中（世界坐标 2520,872）。
// 流程：打赢绛蘅、她的收场演完回到地图 → 阵从树洞落光展开（只演一次）→ 星旋一句指路 → 踩上阵心弹「进第二层 · 北关雪城 / 再等等」→ 光柱冲天 → 进第二层。
//   原来 r472 打赢后弹的「第一层 · 已镇 · 回塔下荒原 / 留在这层再看看」在内苑不弹了（回荒原走外苑原来的出口）。
(function () {
  if (typeof TMAPS === 'undefined' || typeof tileSetMap !== 'function') return;
  const MAP = 'wyt_f1c', C = [2520, 872], FW = 420, FH = 525, AX = 210, AY = 430, V = '?v=1', K = 1.15;   // K：画面里再放大一点（作者要华丽，北庭这条石坪原尺寸显得小气）
  const SEG = { appear: { n: 24, fps: 24 }, loop: { n: 24, fps: 12 }, go: { n: 16, fps: 24 } };
  const F = () => (S.flags = S.flags || {});
  const cleared = () => { try { return !!(window.TOWER_STORY && TOWER_STORY.cleared(1)); } catch (e) { return false; } };
  const IM = {}; let loaded = false;
  const load = () => { if (loaded) return; loaded = true; for (const s in SEG) for (const L of ['ground', 'front']) { const i = new Image(); i.src = 'r555/' + s + '_' + L + '.webp' + V; IM[s + '_' + L] = i; } };
  const ok = i => i && i.complete && i.naturalWidth > 0;
  const ST = { mode: null, t0: 0 };   // mode：null（还没开）/ appear / loop / go
  const now = () => performance.now() / 1000;
  function frame() { const s = ST.mode; if (!s) return null; const g = SEG[s], t = now() - ST.t0; let i = Math.floor(t * g.fps);
    if (s === 'loop') i %= g.n; else if (i >= g.n) { if (s === 'appear') { ST.mode = 'loop'; ST.t0 = now(); return ['loop', 0]; } i = g.n - 1; } return [s, i]; }
  function blit(L) { const f = frame(); if (!f) return; const im = IM[f[0] + '_' + L]; if (!ok(im)) return; ctx.drawImage(im, f[1] * FW, 0, FW, FH, C[0] - AX * K, C[1] - AY * K, FW * K, FH * K); }

  // 两个物件：贴地那层排在人后面，光柱那层排在人前面
  function build() { const def = TMAPS[MAP]; if (!def || !def.baked) return; const objs = def.baked.objs = (def.baked.objs || []).filter(o => o.id !== 'r555_obj');
    objs.push({ id: 'r555_obj', uid: 'r555_g', img: def.baked.ground, r555: 'ground', x: C[0] - AX * K, y: C[1] - AY * K, w: FW * K, h: FH * K, sy: C[1] - 120, flat: true, flip: false, noBlock: true, noPre: true });
    objs.push({ id: 'r555_obj', uid: 'r555_f', img: def.baked.ground, r555: 'front', x: C[0] - AX * K, y: C[1] - AY * K, w: FW * K, h: FH * K, sy: C[1] + 70, flat: false, flip: false, noBlock: true, noPre: true }); }
  drawBaked = (orig => function (o, now2) { if (!o || o.id !== 'r555_obj') return orig.apply(this, arguments); try { if (cleared()) blit(o.r555); } catch (e) {} })(drawBaked);
  tileSetMap = (orig => function (m) { if (m === MAP) { try { build(); load(); } catch (e) {} ST.mode = (cleared() && F().r555_seen) ? 'loop' : null; ST.t0 = now(); } return orig.apply(this, arguments); })(tileSetMap);

  // 打赢后那句「回不回荒原」在内苑不弹（阵就在眼前）
  choose = (orig => function (title, opts) { try { if (title === '第一层 · 已镇' && world && world.mapName === MAP) return Promise.resolve(Math.max(1, (opts || []).length - 1));   /* 12-29：有赏可领时多一项，第二项变成「回塔下荒原」→ 选最后一项＝留下（同 r599） */ } catch (e) {} return orig.apply(this, arguments); })(choose);

  const idle = () => S.scene === drawMap && !world.locked && !dialog && !choice && !sysPanel && !(typeof battle !== 'undefined' && battle) && !(typeof MAP_LOADING === 'function' && MAP_LOADING()) && !(window.LOADING_SHOWN && LOADING_SHOWN() > 0) && !(window.IG_OPEN && IG_OPEN());
  const onPad = () => { const p = world.player, dx = (p.x - C[0]) / 135, dy = (p.y - C[1]) / 52; return dx * dx + dy * dy < 1; };
  let busy = false, armed = true, wait = 0;
  async function reveal() { busy = true; world.locked = true;
    try { if (window.R472 && R472.SNAP) R472.SNAP.set.add(1); } catch (e) {}   // 12-25：打赢后人正好站在阵上，马上就能进第二层；r472 那句「第一层 · 已镇，回不回荒原」来不及算作问过，会拖到第二层里才弹 → 阵一亮就当问过了
    try { ST.mode = 'appear'; ST.t0 = now(); try { playSnd('sfx_star', .7); } catch (e) {}
      await sleep(SEG.appear.n / SEG.appear.fps * 1000 + 500); F().r555_seen = 1;
      await say('星旋', window.R779Limit()?'御台下的法阵亮了。踏上去，就能回演武广场。':'御台下的法阵亮了——阵心那点寒光，是从第二层透过来的。踩上去，就能上去。'); }
    finally { world.locked = false; busy = false; } }
  async function enter() { busy = true; world.locked = true;
    try { const i = await choose('彼岸花海 · 通关法阵', [window.R779Limit()?'回演武广场':'进第二层 · 北关雪城', '再等等']);
      if (i !== 0) { armed = false; return; }
      const p = world.player; p.x = C[0]; p.y = C[1] + 4; p.dir = 'up';
      ST.mode = 'go'; ST.t0 = now(); try { playSnd('sfx_beam', .8); } catch (e) {}
      await sleep(SEG.go.n / SEG.go.fps * 1000 + 250); S.flash = .6; S.flashColor = '#dff2ff';
      if(window.R779Limit())await R502.goHome(); else if (window.R472 && R472.enterFloor) await R472.enterFloor(2); else if (TOWER.enter) await TOWER.enter(); }
    catch (e) { console.warn('R555', e); }
    finally { world.locked = false; busy = false; if (ST.mode === 'go') { ST.mode = 'loop'; ST.t0 = now(); } } }
  updateMap = (orig => function (dt) { const r = orig.apply(this, arguments);
    try { if (busy || !world || world.mapName !== MAP || !cleared()) { wait = 0; return r; }
      if (!idle()) { wait = 0; return r; }
      if (!F().r555_seen) { wait += dt; if (wait > .8) { wait = 0; reveal(); } return r; }
      if (ST.mode !== 'loop') { ST.mode = 'loop'; ST.t0 = now(); }
      if (!onPad()) { armed = true; return r; }
      if (armed) { armed = false; enter(); } } catch (e) {} return r; })(updateMap);

  window.R555 = { C, ST, reveal, enter, cleared };
})();
