// ================= R622 冬衣库 · 雪里认衣（万妖塔二层瓮城 H 位，原著第八章《流云仙衣》；只进测试版） =================
// 衣箱 (3490,700) 可选；衣架 (3700,700) 手动确认：覆雪军袍 → 拂雪（第二句时叶孤星胸前云纹浮起 24 帧）→ 翻衬（七村针脚特写）→ 记 coatRead；回访可「再看针脚」。
// 不授技能、不领装备、不加开闸条件。标记 S.flags.coatBrushed / coatRead（旧档缺省 false）。
(function () {
  const MAP = 'wyt_f2c', RACK = [3690, 704], CHEST = [3450, 740], V = '?v=1', IMR = {};
  const img = p => { let im = IMR[p]; if (!im) { im = IMR[p] = document.createElement('img'); im.src = 'r621m/c/' + p + V; } return im.complete && im.naturalWidth ? im : null; };
  const F = () => (S.flags = S.flags || {});
  const coatEntry = () => { try { return R619_F2.courts.c.ov.find(o => o[5] === 596 && (o[1] === 3661 || o[1] === 3642)); } catch (e) { return null; } };
  const setCoat = st => { window.R1020C = st; const o = coatEntry(); if (!o) return; if (!o._n0) o._n0 = o[6];
    if (st === 'flip') { o[1] = 3642; o[3] = 151; o[6] = 'coat_flip'; } else { o[1] = 3661; o[3] = 112; o[6] = st === 'brush' ? 'coat_brush' : o._n0; } };
  const restore = () => setCoat(F().coatBrushed ? 'brush' : 'snow');
  let cloudT = 0, close = 0;
  const N = (t) => say('', t), Y = (t) => say('叶孤星', t);
  async function chest() { await N('箱盖内侧钉着一张纸。上面写着「七村共制」，旁边描了七个小样。纸背透出一列守城人的尺码。'); await Y('这几件，都是留给城头的。'); }
  async function rack() {
    if (!F().coatBrushed) {
      await N('库前挂着一排冬衣。最外面那件，袖口朝里折了一折，雪积在折缝里。');
      setCoat('brush'); cloudT = performance.now() / 1000;
      const p2 = N('叶孤星掸去袖上的雪。指尖触到一截线结，自己襟上忽有一缕云纹浮了起来。'); await sleep(1050); await p2;   // 第二句至少显示到云纹第 24 帧
      F().coatBrushed = true;
      await Y('爹给我的流云仙衣，换了多少回模样，我都认得这道回纹。');
      await Y('这军袍里也藏着护身的符绣。让我看看，这一针接到了哪儿……');
    }
    if (!F().coatRead) {
      setCoat('flip'); close = 1;
      await N('衣襟翻开，护身符绣才露了全貌。衬边绣着「七村共制」四个小字。金线穿过七块旧布，每过一道接缝，针脚就换一个样。');
      await N('白鹤翅尖上，针细得几乎看不见。接到竹叶那头，针脚忽然大了，怕松，又沿原路密密缝了一遍。');
      await Y('七个村子，一村接着一村缝。');
      await Y('爹送我那件，也是怕我出门在外，没人护着。');
      close = 0;
      await N('叶孤星把线头掖回袖口。折到一半，他才看明白，照着原来的折法，风正好灌不进去。');
      F().coatRead = true; restore(); return;
    }
    setCoat('flip'); close = 1; await N('袖口折得整整齐齐。翻开来，七样针脚，一道云。'); close = 0; restore();
  }
  if (typeof interactFacing === 'function') interactFacing = (orig => function () {
    const p = world.player; if (!p || world.mapName !== MAP || world.locked || (typeof dialog !== 'undefined' && dialog)) return orig.apply(this, arguments);
    const dR = Math.hypot(p.x - RACK[0], p.y - RACK[1]), dC = Math.hypot(p.x - CHEST[0], p.y - CHEST[1]), lim = 120;
    if (Math.min(dR, dC) > lim) return orig.apply(this, arguments);
    const fn = dR <= dC ? rack : chest; world.locked = true; p.moving = false; world.path = null;
    p.face = faceOf((dR <= dC ? RACK : CHEST)[0] - p.x, -1);
    (async () => { try { await fn(); } catch (e) { console.warn(e); } finally { close = 0; restore(); world.locked = false; } })();
  })(interactFacing);
  // 进图时按已提交标记恢复衣架
  setInterval(() => { try { if (world.mapName === MAP && !world.locked) restore(); } catch (e) {} }, 1500);
  // 云纹：贴在叶孤星胸前（人物坐标系里画，地图缩放已处理）
  if (typeof drawActorT === 'function') drawActorT = (orig => function (a, now) {
    const r = orig.apply(this, arguments);
    if (cloudT && a === world.player) { const f = Math.floor((performance.now() / 1000 - cloudT) * 24), im = img('cloud.webp');
      if (f >= 24) cloudT = 0; else if (im && f >= 0) ctx.drawImage(im, (f % 6) * 160, Math.floor(f / 6) * 160, 160, 160, a.x - 64, a.y - 56 - 90, 128, 128); }   // 160 方缩到 128，锚点 (80,112)→(64,90) 对准胸口
    return r; })(drawActorT);
  // 七村针脚特写（屏幕层）
  if (typeof addFx === 'function') { const fx = { life: 1e9, layer: 2, a: 0, draw(f) { f.a += ((close ? 1 : 0) - f.a) * .15; if (f.a < .02) return; const im = img('coat_close.webp'); if (!im) return;
      const w = W * .62, h = w * im.naturalHeight / im.naturalWidth; ctx.save(); ctx.globalAlpha = f.a * .55; ctx.fillStyle = '#000'; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = f.a;
      ctx.drawImage(im, (W - w) / 2, H * .38 - h / 2, w, h); ctx.restore(); } };
    const keep = () => { if (!FX.includes(fx)) addFx(fx); }; setInterval(keep, 1000); }
  setTimeout(() => ['coat_brush', 'coat_flip', 'cloud', 'coat_close'].forEach(n => img(n + '.webp')), 6000);
  window.R622W = { rack, chest, setCoat, cloud: () => { cloudT = performance.now() / 1000; } };
})();
