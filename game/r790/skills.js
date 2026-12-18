// R790 · 云霆。复用 SK4 的灵力检查、扣费、出手和战后流程。
(() => {
  'use strict';
  const blade = 'pogang790', seal = 'fengmai790';
  function add(key, name, cost, kind, tag, desc, col, icon, short) {
    SK4.X.yunting[key] = { name, cost, kind, tag, desc, lv: 1, max: 1 };
    SK4.TAG[key] = tag;
    if (kind === 'aux') SK4.AUX.add(key);
    SKILL_TREE.yunting.cols.find(c => c[0] === col)[1].push({ id: key, icon, short });
    SKT.tiersOf(key).splice(0, Infinity, desc);
    R785.audio[key] = { voice: null, sfx: null };
  }
  add(blade, '霆刃·破罡', 22, 'gong', '群攻',
    '折转连斩至多三敌，每击先破除目标的一项增益，再造成 248 点基础伤害。', '剑式', 'yunlei', '破罡');
  add(seal, '雷印·封脉', 20, 'aux', '禁疗',
    '封住至多三敌的气脉，阻止气血回复，直到各自下一次行动结束。', '辅助', 'jiutian', '封脉');

  const active = b => battle === b && b.state !== 'end';
  const now = () => performance.now();

  // 跟 R785 共用队形和回收时机。已有随身效果时临时换位，收招即归还队形。
  async function spread(b, P, key) {
    const expanded = !!b._r785Home;
    const team = [P, ...(b.heroes || []).filter(u => u !== P && u.alive)].slice(0, 3);
    if (team.length < 2 || (expanded && P.x < 900)) return;
    const home = team.map(u => [u, u.x, u.y]);
    if (!expanded) b._r785Home = home;
    const slots = [[key === blade ? 844 : 821, 521], [1085, 354], [1085, 638]];
    const start = now();
    while (active(b)) {
      const t = Math.min(1, (now() - start) / 240), k = t*t*(3-2*t);
      home.forEach(([u,x,y], i) => {
        u.x = x + (slots[i][0] - x) * k;
        u.y = y + (slots[i][1] - y) * k;
      });
      if (t === 1) break;
      await nextFrame();
    }
    if (expanded) return home;
  }

  const buffs = {
    shield: '护盾', hs: '护盾', guard: '护体', dr: '减伤', atk: '增攻',
    spd: '加速', regen: '回复', ctrlImm: '免控'
  };
  function dispel(e) {
    // 副本每敌仅破一项。正式版冰缓也写入 bx.spd，不能把减速当加速驱散。
    for (const [key, label] of Object.entries(buffs)) {
      if (key === 'shield' && e.shield > 0) {
        e.shield = 0;
        return label;
      }
      const buff = e.bx?.[key];
      if (!(buff?.n > 0) || buff.v < 0) continue;
      if (key === 'spd' && e._spd0 != null) {
        if (e.spd < e._spd0) continue;
        e.spd = e._spd0;
      }
      delete e.bx[key];
      return label;
    }
  }

  // 敌方吸血、回春等直接写 hp。只在受印单位身上临时拦截向上写入，
  // 伤害照常扣除。死亡、换场或解封时恢复属性，保留最新气血。
  const seals = new WeakMap();
  function unseal(e) {
    const mark = seals.get(e);
    if (!mark) return;
    const { s, original } = mark;
    Object.defineProperty(e, 'hp', { ...original, value: e.hp });
    seals.delete(e);
    s.marks.delete(e);
    if (s.finished && !s.marks.size) s.done = true;
  }
  function imprint(s, e) {
    unseal(e);
    const original = Object.getOwnPropertyDescriptor(e, 'hp');
    const mark = { s, original, blocked: -Infinity };
    seals.set(e, mark);
    s.marks.add(e);
    const maxhp = e.maxhp;
    let hp = e.hp;
    Object.defineProperty(e, 'hp', {
      configurable: true, enumerable: original.enumerable,
      get() { return hp; },
      set(value) {
        // 剧情换形会重设气血上限和当前值，不能当作普通回血。
        if (!active(s.b) || !e.alive || value <= 0 || e.maxhp !== maxhp) {
          hp = value;
          unseal(e);
          return;
        }
        if (value > hp) {
          mark.blocked = now();
          floatText(e.x, e.y - e.h * .55, '禁疗 · 回复 0', '#e4cbff', 32);
          return;
        }
        hp = value;
      }
    });
  }
  // 旧招会另飘“回春 +数值”等字样。只过滤刚被拦截的同一目标的回复提示。
  const show = floatText;
  floatText = function (x, y, text) {
    if (battle?._r785?.size && /^(?:回春|扎根|噬魂|吸血|吸梦|吞噬|噬枝|共生反哺|泪|涅槃)?\s*\+\d+$/.test(text)) {
      for (const e of battle.enemies) {
        const mark = seals.get(e);
        if (mark && Math.abs(e.x-x) < 2 && now()-mark.blocked < 900) {
          mark.blocked = -Infinity;
          return;
        }
      }
    }
    return show.apply(this, arguments);
  };
  // bx 在行动前递减，封脉必须覆盖本次行动内的回血。
  const act = enemyAct;
  enemyAct = function (e) {
    const mark = seals.get(e);
    if (!mark) return act.apply(this, arguments);
    return act.apply(this, arguments).finally(() => {
      if (seals.get(e) === mark) unseal(e);
    });
  };

  function events(s) {
    const {P,E,hits} = s;
    if (s.id === 'fengmai') return [
      [2, () => { P.pose = 'cast'; }],
      ...E.map((e,i) => [hits[i], () => { if (e.alive) imprint(s,e); }]),
      [76, () => { P.pose = null; }]
    ];
    const skip = (3-E.length)*7;
    const list = [
      [0, () => { P.pose = 'cast'; }],
      [8, () => { s.path = R790FX.route(s); P.pose = 'atk'; }],
      [14, () => { P.pose = 'cast'; }],
      [40-skip, () => { P.pose = 'atk'; }],
      [46-skip, () => { P.pose = null; }]
    ];
    E.forEach((e,i) => {
      let label;
      list.push([hits[i], () => { if (e.alive) label = dispel(e); }]);
      list.push([hits[i]+2, () => {
        if (!e.alive) return;
        const guard = SK4.bxv(e, 'guard');
        applyDamage(e, Math.round(248*(1-guard)), false, { noWx: true });
      }]);
      list.push([hits[i]+8, () => {
        if (label) floatText(e.x, e.y-e.h-70, label+'已破', '#aff6ff', 30);
      }]);
    });
    return list.sort((a,b) => a[0]-b[0]);
  }

  async function cast(P, key) {
    const b = battle, E = aliveEnemies().slice(0,3);
    if (!E.length) return;
    const slash = key === blade, id = slash ? 'pogang' : 'fengmai';
    const assets = await R790FX.load(id);
    if (!active(b)) return;
    const hits = slash ? [13,20,27] : [44,51,58];
    const s = { ...assets, b, P, E, id, hits, marks: new Set() };
    // 重放时新符抵达每个目标才替换旧印，不能提前丢弃整批。
    const clips = b._r785 ??= new Map();
    clips.set(Symbol(id),s);
    if (!slash) {
      s.cleanup = () => {
        for (const e of s.marks) {
          if (!active(b) || !e.alive || !b.enemies.includes(e)) unseal(e);
        }
      };
    }
    const previous = await spread(b,P,key);
    if (!active(b)) return;
    const start = now();
    s.frame = () => Math.floor((now()-start)*24/1000);
    b._r785Title = P.name + ' · ' + SK4.X.yunting[key].name;
    try {
      R790FX.attach(s);
      R785.audio[key].voice?.(P);
      R785.audio[key].sfx?.(s);
      const queue = events(s);
      let i = 0;
      while (active(b)) {
        const f = s.current = s.frame();
        while (i < queue.length && queue[i][0] <= f) queue[i++][1]();
        if (f >= (slash ? 68 : 108)) break;
        await nextFrame();
      }
    } finally {
      b._r785Title = null;
      P.pose = null;
      if (previous) {
        for (const [u,x,y] of previous) { u.x = x; u.y = y; }
      }
      s.finished = true;
      s.done = !s.marks.size;
    }
  }
  SK4.ACT[blade] = P => cast(P,blade);
  SK4.ACT[seal] = P => cast(P,seal);
})();
