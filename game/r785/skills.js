// R785 · 正式战斗入口。只挂当前可用招，不改已学记录、典籍或人物基础属性。
(() => {
  'use strict';
  const A = SK4.ACT;
  const sword = 'zhenyue785', clean = 'dichen785', flow = 'liuguang785';
  const audio = Object.fromEntries([sword, 'shuangjia', flow, 'yinzhang', clean]
    .map(k => [k, { voice: null, sfx: null }]));
  const add = (who, id, name, tag, kind, desc, icon, short, col) => {
    const skill = { name, tag, kind, cost: 24, lv: 1, max: 1, desc };
    SK4.X[who][id] = skill;
    SK4.TAG[id] = tag;
    if (kind === 'aux') SK4.AUX.add(id);
    if (who === 'hero') SKILL_DB[id] = { name, cost: 24, desc, star: name };
    SKILL_TREE[who].cols.find(c => c[0] === col)[1].push({ id, icon, short });
    SKT.tiersOf(id).splice(0, Infinity, desc);
  };
  add('hero', sword, '剑啸·震岳', '群攻', 'gong',
    '全体剑伤 106%，打断蓄力与吟唱。再对出手时气血最低者追击 142%。', 'xingluo2', '震岳', '剑式');
  add('shenle', clean, '清商·涤尘', '解控', 'aux',
    '清除全队中毒、灼烧、冰冻、眩晕和减速。', 'qxq', '涤尘', '辅助');
  ALLY2_SKILLS.luochen[flow] = { name: '昼夜·流光', cost: 0, lv: 1,
    desc: '全队行动条以双倍速度推进，各自满条后结束。昼夜轮转夜 50。' };
  SK4.TAG[flow] = '加速';
  SKILL_TREE.luochen.cols.push(['流光', [{ id: flow, icon: 'gongfa_xuemai', short: '昼夜·流光' }]]);
  SKT.tiersOf('shuangjia').splice(0, Infinity, ...[15, 17.25, 19.5, 21.75, 24]
    .map(p => '全队各抵挡一次攻击，回复 ' + p + '% 气血'));
  const menu = heroSkills;
  heroSkills = function () {
    const list = menu.apply(this, arguments);
    const it = list.find(x => x.k === flow);
    if (it) it.short = '全队行动条双倍推进';
    return list;
  };

  // 同一场只保留每招最新的一套画表，战斗结束随 battle 释放。
  const now = () => performance.now();
  const team = b => (b.heroes || [b.P]).filter(u => u.alive);
  const active = b => battle === b && b.state !== 'end';
  // R803：队列只管画表，技能不写站位，也不在结束时复位。
  function release(b) {
    for (const [id,s] of b._r785) if (s.done) b._r785.delete(id);
  }
  async function begin(id, key, P, data = {}) {
    const b = battle, U = [P, ...team(b).filter(u => u !== P)].slice(0,3);
    const clips = b._r785 ??= new Map();
    const old = clips.get(id);
    const assets = old ? { images: old.images, cells: old.cells } : await R785FX.load(id);
    if (!active(b)) return;
    if (old) old.done = true;
    const fps = data.fps ?? (id === 'ice' ? 30 : 24), start = now();
    const s = { ...assets, ...data, b, P, U, id, hit:new Map(), end:new Map(), broken:new Set(),
      frame: () => Math.floor((now()-start)*fps/1000) };
    const name = (SK4.X[P.ally || 'hero']?.[key] || ALLY2_SKILLS.luochen[key]).name;
    b._r785Title = P.name + ' · ' + name;
    clips.set(id,s);
    R785FX.attach(s);
    audio[key].voice?.(P);
    audio[key].sfx?.(s);
    return s;
  }
  // 事件按越过的帧依次结算，低帧率也不会漏判或重复判。
  async function play(s, length, events, keep = false) {
    const {b,P} = s;
    let i = 0;
    try {
      while (active(b)) {
        const f = s.frame();
        while (i < events.length && f >= events[i][0]) await events[i++][1]();
        if (f >= length) break;
        await nextFrame();
      }
    } finally {
      b._r785Title = null;
      P.pose = null;
      if (!keep) s.done = true;
      release(b);
    }
  }
  const update = updateBattle;
  updateBattle = function () {
    const result = update.apply(this,arguments);
    if (battle?._r785?.size) release(battle);
    return result;
  };

  // 叶孤星的六格举剑沿用正式游戏 xl1，其他姿势仍交原绘制函数。
  const sprite = drawSprite;
  drawSprite = function (key) {
    const P = battle?.main, pose = P?._r785Pose;
    if (pose && /^b_yegx/.test(key)) {
      const i = pose.i;
      ctx.drawImage(pose.im,i===5?0:i*350,i===5?325:0,348,323,P.x-145,P.y-304,325,303);
      return;
    }
    return sprite.apply(this,arguments);
  };
  A[sword] = async P => {
    const enemies = aliveEnemies();
    if (!enemies.length) return;
    const weak = enemies.reduce((a,e) => e.hp < a.hp ? e : a);
    const hits = [50,57,64], finish = 82;
    const E = hits.map((_,i) => enemies[i % enemies.length]);
    const s = await begin('sword',sword,P,{E,weak,hits,finish});
    if (!s) return;
    const strike = (e,mult) => {
      if (!e.alive) return;
      if (mult === 1.06 && (e._charge || e._chant)) {
        e._charge = e._chant = e._va = e.pose = null;
        e.gauge = 0;
        floatText(e.x,e.y-e.h-64,'打断','#c9ffe6',32);
      }
      const {d,crit} = dmgCalc(P,e,mult);
      applyDamage(e,d,crit);
    };
    const events = [0,3,6,9,12,13].map((f,i) => [f,() => {
      if (s.images.pose) P._r785Pose = {im:s.images.pose,i};
      else P.pose = 'cast';
    }]);
    events.push([45,() => { delete P._r785Pose; P.pose='atk'; }],
      [55,() => { P.pose='cast'; }],[89,() => { P.pose=null; }]);
    hits.forEach((f,i) => events.push([f,() => {
      for (let j=i;j<enemies.length;j+=3) strike(enemies[j],1.06);
    }]));
    events.push([finish,() => strike(weak,1.42)]);
    try { await play(s,116,events.sort((a,b) => a[0]-b[0])); }
    finally { delete P._r785Pose; }
  };

  const lotus = A.shuangjia;
  A.shuangjia = async function (P) {
    const s = await begin('ice','shuangjia',P);
    if (!s) return;
    await lotus.apply(this,arguments);
    s.granted = true;
    await play(s,78,[],true);
  };
  async function bell(P,grant) {
    const s = await begin('bell','yinzhang',P);
    if (!s) return;
    P.pose='cast';
    await play(s,78,[[58,() => { grant(); s.granted=true; }],[70,() => { P.pose=null; }]],true);
  }
  // 霜甲先于数值盾结算，只消耗本人的一次直接攻击。音障只观察原结算结果。
  const damage = applyDamage;
  applyDamage = function (t,d,crit,opts) {
    const b = battle;
    if (!b || !t?.alive || t.side !== 'hero' || !(d>0)) return damage.apply(this,arguments);
    if (t._r785Ice && b.active?.side === 'enemy' && !opts?.dot) {
      t._r785Ice = false;
      const s = b._r785?.get('ice');
      if (s) s.hit.set(t,s.frame());
      floatText(t.x,t.y-t.h-26,'抵挡','#d8faff',32);
      return 0;
    }
    const hs=t.bx?.hs, before=hs?.v;
    const result=damage.apply(this,arguments);
    const s=b._r785?.get('bell');
    if (s && hs?.r701 && hs.v<before) {
      s.hit.set(t,s.frame());
      if (hs.v<=0) { s.broken.add(t); s.end.set(t,s.frame()); }
    }
    return result;
  };
  ALLY2_ACT.luochen[flow] = async P => {
    const s = await begin('flow',flow,P,{fps:48});
    if (!s) return;
    P.pose='cast';
    await play(s,108,[[75,() => R762.cast(P,-1,async () => {
      s.granted = true;
      for (const u of team(s.b)) u._r785Flow = u.gauge < 100;
    })],[81,() => { P.pose=null; }]],true);
  };
  A[clean] = async P => {
    const hits = [38,48,57];
    const s = await begin('clean',clean,P,{hits});
    if (!s) return;
    const events = s.U.map((u,i) => [hits[i],() => {
      if (!u.alive) return;
      for (const k of ['poison','burn','frozen','stun','slow']) if (u.buffs) delete u.buffs[k];
      u._burn = u.frozenFx = 0;
      floatText(u.x,u.y-u.h-28,'净化','#cbffef',30);
    }]);
    await play(s,100,[[3,() => { P.pose='cast'; }],...events,[68,() => { P.pose=null; }]]);
  };
  window.R785 = { audio, bell };
})();
