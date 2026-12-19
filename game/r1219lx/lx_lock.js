// R910 · 落星坡在悬赏开放之前不开放（作者 12-19 23:43：「落星坡在悬赏任务开启之前不开放」）
// 开放条件和悬赏榜同一个判断：r1219xs/bounty.js 的 R1219XS.unlocked()（取得流云仙衣 S.flags.ch2_liuyun / seal_liuyun==='claimed'，或已下山 / 第三章）。
// ① 所有通往 tj_luoxing 的出口（现在只有四象剑坪东云桥；以后加的也一样）在开放前都锁住：cond 不成立 → r1219adv/lock_hint.js 浮乌木短签「此路暂未开启」。
// ② 主线分支「落星坡火狼」（r1219lx/lxwolf.js）：开放后才来报；自由期已经接了的老存档，开放前在问道录 / 任务栏先挂起不显示（r287_qbook.js 读 LX_OPEN）。
// ③ 狼王悬赏本来就要悬赏榜开了才接得到；自动寻路走到锁住的出口也过不去（出口 cond 统一生效）。
(() => {
  if (window.LX_OPEN || typeof TMAPS === 'undefined') return;
  const F = () => S.flags || (S.flags = {});
  const open = () => { try { if (window.R1219XS && R1219XS.unlocked) return !!R1219XS.unlocked(); } catch (e) {}
    const f = F(); return !!(f.ch2_liuyun || f.seal_liuyun === 'claimed' || f.ch2_depart || f.ch3); };   // 和 bounty.js 同式（它没载到时的后备）
  window.LX_OPEN = open;
  const lock = d => { if (!d || d.to !== 'tj_luoxing' || d._lxLock) return; const c0 = d.cond; d._lxLock = 1;
    d.cond = function () { return open() && (!c0 || !!c0.apply(this, arguments)); }; };
  const lockDefs = () => { for (const id in TMAPS) { const M = TMAPS[id]; for (const e of (M && M.exits) || []) lock(e); for (const e of (M && M.doors) || []) lock(e); } };
  lockDefs(); setTimeout(lockDefs, 0); setTimeout(lockDefs, 3000);
  if (typeof tileSetMap === 'function') tileSetMap = (o => function () {
    try { lockDefs(); } catch (e) {}
    const r = o.apply(this, arguments);
    try { for (const d of (world.map && world.map.T && world.map.T.doors) || []) lock(d); } catch (e) {}
    return r;
  })(tileSetMap);
})();
