// R797 · 雷印·封脉。SK4 负责可用性、扣费及战后流程。
(() => {
  'use strict';
  const key = 'fengmai797', name = '雷印·封脉';
  const desc = '封住至多三敌的气脉，阻止气血回复，直到各自下一次行动结束。';
  SK4.X.yunting[key] = { name, cost: 20, kind: 'aux', tag: '禁疗', desc, lv: 1, max: 1 };
  SK4.TAG[key] = '禁疗';
  SK4.AUX.add(key);
  SKILL_TREE.yunting.cols.find(c => c[0] === '辅助')[1].push({ id: key, icon: 'jiutian', short: '封脉' });
  SKT.tiersOf(key).splice(0, Infinity, desc);
  R785.audio[key] ??= { voice: null, sfx: null };

  const active = b => battle === b && b.state !== 'end';
  const now = () => performance.now();
  // 扎根、吸血等直接写 hp。只在受印单位上临时拦截回血，解封时保留最新气血。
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
    const mark = { s, original, blocked: false };
    seals.set(e, mark);
    s.marks.add(e);
    const maxhp = e.maxhp;
    let hp = e.hp;
    Object.defineProperty(e, 'hp', {
      configurable: true, enumerable: original.enumerable,
      get() { return hp; },
      set(value) {
        // 剧情换形会同时重设气血上限和当前值。
        if (!active(s.b) || !e.alive || value <= 0 || e.maxhp !== maxhp) {
          hp = value;
          unseal(e);
        } else if (value > hp) {
          mark.blocked = true;
          queueMicrotask(() => { mark.blocked = false; });
          floatText(e.x, e.y - e.h * .55, '禁疗 · 回复 0', '#e4cbff', 32);
        } else hp = value;
      }
    });
  }
  // 只过滤同一目标本次回血写入紧随的旧提示。
  const show = floatText;
  floatText = function (x, y, text) {
    if (battle?._r785?.size && /^(?:回春|扎根|噬魂|吸血|吸梦|吞噬|噬枝|共生反哺|泪|涅槃)?\s*\+\d+$/.test(text)) {
      for (const e of battle.enemies) {
        const mark = seals.get(e);
        if (mark?.blocked && Math.abs(e.x-x) < 2) {
          mark.blocked = false;
          return;
        }
      }
    }
    return show.apply(this, arguments);
  };
  // 普通 bx 在行动前递减。封脉要覆盖行动中的回复，结束后才解除。
  const act = enemyAct;
  enemyAct = function (e) {
    const mark = seals.get(e);
    if (!mark) return act.apply(this, arguments);
    return act.apply(this, arguments).finally(() => {
      if (seals.get(e) === mark) unseal(e);
    });
  };

  SK4.ACT[key] = async P => {
    const b = battle, E = aliveEnemies().slice(0,3);
    if (!E.length) return;
    const id = 'fengmai', hits = [44,51,58];
    const assets = await R797FX.load(id);
    if (!active(b)) return;
    const s = { ...assets, b, P, E, id, hits, marks: new Set() };
    // 重放时逐个替换旧印，未命中的旧印仍有效。
    const clips = b._r785 ??= new Map();
    clips.set(Symbol(id),s);
    s.cleanup = () => {
      for (const e of s.marks) {
        if (!active(b) || !e.alive || !b.enemies.includes(e)) unseal(e);
      }
    };
    const start = now();
    s.frame = () => Math.floor((now()-start)*24/1000);
    b._r785Title = P.name + ' · ' + name;
    try {
      R797FX.attach(s);
      R785.audio[key].voice?.(P);
      R785.audio[key].sfx?.(s);
      let i = 0;
      while (active(b)) {
        const f = s.current = s.frame();
        P.pose = f >= 2 && f < 76 ? 'cast' : null;
        // 帧率低时补齐越过的落印事件，每敌只判一次。
        while (i < E.length && hits[i] <= f) {
          const e = E[i++];
          if (e.alive && b.enemies.includes(e)) imprint(s,e);
        }
        if (f >= 108) break;
        await nextFrame();
      }
    } finally {
      b._r785Title = null;
      P.pose = null;
      s.finished = true;
      s.cleanup();
      s.done = !s.marks.size;
    }
  };
})();
