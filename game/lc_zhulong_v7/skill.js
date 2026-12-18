// 洛尘 · 血脉威压。R748c 烛龙 v7 · 紫鳞金汐，168 帧，战场与角色仍由游戏绘制。
(() => {
  'use strict';
  const spells = ALLY2_SKILLS.luochen, acts = ALLY2_ACT.luochen;
  const oldCast = acts.zhouye;
  spells.zhouye = { name: '血脉威压', lv: 0, cost: 0, desc: '烛龙现身，龙息轰击敌方全体，有几率定身一回合。' };
  const count = 168, step = 1000 / 24;
  const path = 'lc_zhulong_v7/';
  // One lossless cel per exposure. Keep a short decoding window on mobile.
  function prepare() {
    const cache = new Map();
    function ahead(i) {
      for (let j = i; j < Math.min(i + 10, count); j++) {
        if (cache.has(j)) continue;
        const art = new Image(), entry = {source:art};
        cache.set(j, entry);
        art.src = path + String(j).padStart(3,'0') + '.webp';
        entry.done = art.decode().then(() => { entry.art = art; }, () => { entry.failed = true; });
      }
    }
    ahead(0);
    function clear() {
      for (const e of cache.values()) R846Memory.drop(e.source);
      cache.clear();
    }
    return {cache, ahead, clear, ready: Promise.all(Array.from(cache.values(), e => e.done))};
  }
  // Keep the existing four damage rolls, R762 wheel, crit and status rules.
  function strike(P, n) {
    for (const t of aliveEnemies()) {
      const { d, crit } = dmgCalc(P,t,.45,.1);
      applyDamage(t,d,crit);
      if (n === 3 && t.alive && Math.random() < .25 && SK4.stun(t)) {
        floatText(t.x,t.y-t.h-50,'威压','#ffd98a',34);
      }
    }
  }
  const impacts = [115,119,123,127];
  // R748c 的黑底转透明在打包时完成。起势跟随施法者，冲天后回到全屏坐标。
  const light = document.createElement('canvas');
  light.width = 320; light.height = 180;
  const lx = light.getContext('2d');
  const draw = drawFx;
  drawFx = function(layer=0) {
    const r = draw.apply(this,arguments);
    const clip = battle && battle._lcZhulong;
    if (!clip || (layer !== 0 && layer !== 1)) return r;
    const {i, art, caster} = clip;
    const k = Math.max(0,Math.min(1,(53-i)/17));
    const x = (i < 36 ? 784 : 0) + Math.round((caster.x-1129)*k);
    const y = (i < 36 ? 160 : 0) + Math.round((caster.y-627)*k);
    const w = i < 36 ? 560 : 1280, h = i < 36 ? 560 : 720;
    // 起势与冲天前段按手部高度分前后层，同一幅原画只绘制一次。
    const cut = i < 48 ? Math.max(0,Math.min(art.height,
      Math.round((caster.y-168-y)*art.height/h))) : art.height;
    const split = h*cut/art.height;
    if (layer === 0) {
      if (cut) ctx.drawImage(art,0,0,art.width,cut,x,y,w,split);
      return r;
    }
    if (cut < art.height)
      ctx.drawImage(art,0,cut,art.width,art.height-cut,x,y+split,w,h-split);
    // 在黑底还原本帧的发光颜色，与审看版一致。
    lx.fillStyle = '#000';
    lx.fillRect(0,0,320,180);
    lx.drawImage(art,x/4,y/4,w/4,h/4);
    ctx.save();
    ctx.globalCompositeOperation='screen';
    ctx.globalAlpha=.25;
    ctx.filter='blur(6px) saturate(1.35)';
    ctx.drawImage(light,0,0,1280,720);
    ctx.globalAlpha=.43;
    ctx.filter='blur(37px) saturate(1.8)';
    ctx.drawImage(light,0,0,1280,720);
    ctx.restore();
    return r;
  };
  const pending = new WeakMap();
  let waiting = null;
  R846Memory.onBattleEnd(() => { waiting?.clear(); waiting = null; });
  const list = heroSkills;
  heroSkills = function() {
    const skills = list.apply(this, arguments);
    if (battle?.P?.ally === 'luochen' && !pending.has(battle) && !battle._lcZhulong)
      {
        waiting = prepare();
        pending.set(battle, waiting);
      }
    return skills;
  };
  acts.zhouye = async function(P) {
    const b = battle;
    const queue = pending.get(b) || prepare();
    pending.delete(b); waiting = null;
    await Promise.race([queue.ready, sleep(9000)]);
    if (battle !== b) { queue.clear(); return; }
    if (Array.from(queue.cache.values()).some(e => !e.art)) { queue.clear(); return oldCast(P); }
    const hidden = b._cineHide; b._cineHide=true;
    P.pose = 'cast';
    skillBanner('血脉威压','#ffdc88');
    const clip = b._lcZhulong = {i:0,art:queue.cache.get(0).art,caster:P,queue};
    let next = performance.now()+step, hit = 0, stalled = 0;
    window.R762?.shout('zhouye');
    try {
      while (battle === b) {
        await nextFrame();
        if (battle !== b || b.state === 'end') return;
        const now = performance.now();
        if (now + .001 < next) continue;
        const i = clip.i+1;
        if (i === count) break;
        const entry = queue.cache.get(i);
        if (!entry.art) {
          if (!stalled) stalled = now;
          if (entry.failed || now-stalled > 2500) break;
          continue;
        }
        if (i === 48) window.R763?.cue('dragon');
        stalled = 0;
        R846Memory.drop(clip.art); queue.cache.delete(clip.i);
        clip.i = i; clip.art = entry.art;
        queue.ahead(i);
        next = Math.max(next+step,now+1);
        if (i === impacts[hit]) strike(P,hit++);
      }
      // A failed asset mid-cast must neither strand the turn nor repeat previous hits.
      while (battle === b && hit < impacts.length) strike(P,hit++);
    } finally {
      window.R763?.stop?.('dragon');
      b._cineHide=hidden;
      if (b._lcZhulong === clip) delete b._lcZhulong;
      queue.clear();
    }
  };
})();
