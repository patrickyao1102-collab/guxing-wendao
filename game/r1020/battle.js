(function() {
  "use strict";
  const R = window.R1020;
  if (!R || typeof drawUnit !== "function" || R.fight) return;
  const { ART, im, need, drop, sec, frameAt, lenOf } = R, H0 = window.R370_H, now = () => performance.now() / 1e3;
  const NUM = R.NUM = {
    // 血 / 攻 / 防 / 身法
    yan: [19e3, 330, 30, 14],
    sun: [15500, 290, 28, 12],
    zhou: [17e3, 310, 28, 15]
  };
  const DEF = {
    yan: { name: "燕霜", wx: "shui", h: 300, slot: [370, 610], bg: "bg_he", pre: "b_yan_", hitAt: 0.5, hold: 11 },
    // hold：倒下只播到抱拳俯身，不化霜（她还有话说）
    sun: { name: "孙有德", wx: "huo", h: 312, slot: [360, 610], bg: "bg_liang", pre: "b_sun_", hitAt: 0.5 },
    zhou: { name: "周栓", wx: "jin", h: 318, slot: [370, 620], pre: "zb_", hitAt: 0.55 }
  };
  const clips = (id) => ["idle", "attack", "hit", "death"].map((c) => DEF[id].pre + c);
  try {
    Object.defineProperty(IMG, "__r1020_none", { get() {
      return void 0;
    }, configurable: true });
  } catch (e) {
  }
  function pick(u, d) {
    const t = now(), s = u._r1020 || (u._r1020 = { c: "idle", t0: t - Math.random() });
    if (!u.alive && !s.dead) {
      s.dead = 1;
      s.c = "death";
      s.t0 = t;
    }
    if (u.alive) {
      s.dead = 0;
      if (u.pose === "atk" && s.lp !== "atk") {
        s.c = "attack";
        s.t0 = t;
      } else if (u.hurt > 0.6 && s.c === "idle") {
        s.c = "hit";
        s.t0 = t;
      }
      if (u._r1020play) {
        s.c = u._r1020play;
        s.t0 = t;
        u._r1020play = null;
      }
    }
    s.lp = u.pose;
    const k = d.pre + s.c, el = t - s.t0;
    if (s.c === "idle") return [k, frameAt(k, el, true)];
    if (s.c === "death") return [k, Math.min(d.hold != null ? d.hold : ART[k].n - 1, frameAt(k, el, false))];
    if (el >= lenOf(k)) {
      s.c = "idle";
      s.t0 = t;
      return [d.pre + "idle", 0];
    }
    return [k, frameAt(k, el, false)];
  }
  drawUnit = /* @__PURE__ */ ((orig) => function(u) {
    const id = u && u._r1020id, d = id && DEF[id];
    if (!d || !im(d.pre + "idle")) return orig.apply(this, arguments);
    const [k, f] = pick(u, d), i = im(k) || im(d.pre + "idle"), a = im(k) ? ART[k] : ART[d.pre + "idle"], ff = im(k) ? f : 0;
    if (u.alive) {
      const keep = u.key;
      u.key = "__r1020_none";
      try {
        orig.apply(this, arguments);
      } finally {
        u.key = keep;
      }
    }
    const s = u.h / a.H, x = u.x + (u.ox || 0), y = u.y + (u.oy || 0);
    ctx.save();
    if (u.hurt > 0.5) ctx.filter = "brightness(1.7)";
    ctx.drawImage(i, ff % a.c * a.w, Math.floor(ff / a.c) * a.h, a.w, a.h, x - a.ax * s, y - a.ay * s, a.w * s, a.h * s);
    ctx.restore();
  })(drawUnit);
  const heroes = (b) => (b.heroes || [b.P]).filter((u) => u.alive), rnd = (L) => L[Math.floor(Math.random() * L.length)], low = (b) => heroes(b).slice().sort((a, c) => a.hp / a.maxhp - c.hp / c.maxhp)[0];
  const act = (u) => {
    u._r1020play = "attack";
  };
  const hit = async (e, b, P, nm, m, f) => {
    act(e);
    await sleep(280);
    return H0.strike(e, b, P, nm, m, f);
  };
  const all = (e, b, nm, f, m, c) => {
    setTimeout(() => act(e), 320);
    return H0.aoe(e, b, nm, f, m, c);
  };
  const sayIn = async (list) => {
    for (const x of list) await say(x[0], x[1]);
  };
  const AI = {
    // 燕霜：枪刺 → 连刺 → 收枪蓄势 → 横扫（全队，要防御）
    yan: async (e, b) => {
      e.turn = (e.turn || 0) + 1;
      const t = e.turn % 4, hs = heroes(b);
      if (!hs.length) return true;
      if (!e._said && e.hp < e.maxhp * 0.55) {
        e._said = 1;
        R.said = 2;
        await sayIn(sec("an", 2, "战斗中").slice(0, 2));
      }
      if (t === 3) return H0.charge(e, "燕霜收枪退步，寒霜聚在枪尖——「横扫」，防御！");
      if (t === 0 && e._charge) {
        return all(e, b, "霜枪横扫", "fx3_slash_blue", 1.25, "#cfeaff");
      }
      if (t === 2) {
        await hit(e, b, rnd(hs), "连刺", 0.7, "fx3_slash_blue");
        const h2 = heroes(b);
        if (h2.length) {
          await hit(e, b, rnd(h2), null, 0.7, "fx3_slash_blue");
        }
        return true;
      }
      await hit(e, b, rnd(hs), "枪刺", 1.15, "fx3_slash_blue");
      return true;
    },
    // 孙有德：长袖扑抓 → 扑抓 → 蓄火 → 绿火卷地（全队）
    sun: async (e, b) => {
      e.turn = (e.turn || 0) + 1;
      const t = e.turn % 4, hs = heroes(b);
      if (!hs.length) return true;
      if (t === 3) return H0.charge(e, "孙有德长袖鼓起，绿火越烧越高——「绿火卷地」，防御！");
      if (t === 0 && e._charge) {
        return all(e, b, "绿火卷地", "fx3_burst_green", 1.2, "#9fe08a");
      }
      await hit(e, b, rnd(hs), "长袖扫火", 1.05, "fx3_burst_green");
      return true;
    },
    // 周栓：虎爪 → 双爪 → 伏身 → 扑杀最弱的一个（要防御）
    zhou: async (e, b) => {
      e.turn = (e.turn || 0) + 1;
      const t = e.turn % 4, hs = heroes(b), T = sec("zh", 2, "战斗中"), k = e.hp / e.maxhp;
      if (!hs.length) return true;
      e._l = e._l || 0;
      {
        const n = k < 0.32 ? 4 : k < 0.5 ? 3 : k < 0.72 ? 2 : 1;
        if (e._l < n) {
          const L = T.slice(e._l, n);
          e._l = R.said = n;
          await sayIn(L);
        }
      }
      if (t === 3) return H0.charge(e, "周栓伏低身子，虎爪扣进雪里——「扑杀」，防御！");
      if (t === 0 && e._charge) {
        e._charge = null;
        await hit(e, b, low(b), "扑杀", 2.1, "fx3_slash_gold");
        S.shake = 14;
        await H0.tired(e);
        return true;
      }
      if (t === 2) {
        await hit(e, b, rnd(hs), "双爪", 0.72, "fx3_slash_gold");
        const h2 = heroes(b);
        if (h2.length) {
          await hit(e, b, rnd(h2), null, 0.72, "fx3_slash_gold");
        }
        return true;
      }
      await hit(e, b, rnd(hs), "虎爪", 1.05, "fx3_slash_gold");
      return true;
    }
  };
  function make(id) {
    const d = DEF[id], q = NUM[id], b = makeEnemy("tw_bingjia", 6);
    return Object.assign(b, { name: d.name, boss: true, hp: q[0], maxhp: q[0], atk: q[1], def: q[2], spd: q[3], h: d.h, slot: d.slot, key: "__r1020_none", lv: 20, _wx: d.wx, _r1020id: id, _r1020b: d.name, ai: AI[id] });
  }
  async function fight(id, title) {
    const bk = DEF[id].bg && R.pkey(DEF[id].bg);
    if (bk) void IMG[bk];
    await need(clips(id), 9e3);
    for (let i = 0; bk && !IMG[bk] && i < 80; i++) await sleep(50);
    await fadeOut(240);
    const C = window.R473 && R473.CAM, was = C && C.on;
    if (was) R473.camStop();
    const hud = S.hud;
    S.hud = true;
    R.said = 0;
    const foe = make(id);
    const pr = startBattle({ title, bg: bk && IMG[bk] ? bk : IMG.bg_tw2 ? "bg_tw2" : "bg_tw1", boss: true, flee: false, enemies: [foe], exp: 0, gold: 600 });
    await fadeIn(240);
    const win = await pr;
    world.locked = true;
    S.scene = drawMap;
    S.hud = hud;
    drop(clips(id));
    if (bk) drop([DEF[id].bg], "p/");
    if (win === false) partyRevive(0.3);
    return win !== false;
  }
  Object.assign(R, { fight, make, NUM, BDEF: DEF });
  const shown = (n) => n >= 22 || n < 14 ? n : n >= 18 ? 20 : 19, here = () => R.inF2 && R.inF2(world.mapName), LV = (s) => typeof s === "string" ? s.replace(/Lv\s?(\d+)$/, (m, n) => "Lv" + shown(+n)) : s;
  window.R1020LV = (n) => here() ? shown(n) : n;
  startBattle = /* @__PURE__ */ ((o) => function(c) {
    try {
      if (c && here()) {
        for (const e of c.enemies || []) if (e && /^虎卫十九/.test(e.name)) {
          e.name = e.name.replace(/Lv\s?\d+$/, "Lv20");
          e.lv = 20;
        } else if (e && !e.boss && !e._tw) e.name = LV(e.name);
        c.title = LV(c.title);
      }
    } catch (e) {
      console.warn("R1020 lv", e);
    }
    return o.apply(this, arguments);
  })(startBattle);
  toast = /* @__PURE__ */ ((o) => function(t) {
    if (typeof t === "string" && /妖物/.test(t) && here()) arguments[0] = t.replace(/妖物 \d+–\d+ 级/, "妖物 19–20 级").replace(/妖物等级 Lv\d+–\d+/, "妖物等级 Lv19–20");
    return o.apply(this, arguments);
  })(toast);
})();
