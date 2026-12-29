(function(root, data, base) {
  "use strict";
  const rooms = data.rooms, art = {}, jobs = {};
  const picture = (k, path) => jobs[k] ??= (async () => {
    let im = new Image();
    im.src = new URL(path, base).href;
    try {
      root.IMG_GUARD && IMG_GUARD.bump && IMG_GUARD.bump(im);
    } catch (e) {
    }
    ;
    await im.decode();
    art[k] = im;
    return im;
  })();
  const people = () => Promise.all(["shen", "lu", "shu"].map((id) => picture(id, id + ".webp?v=1")));
  async function load(k, IMG) {
    let a = rooms[k];
    if (!a) throw Error("支线房编号须为 A 或 B");
    await Promise.all([people(), ...["shade", "warm", "fires", "leaf", "pool", "spring", "bundle", "gardenfx", "hero"].map((q) => {
      const f = root.R1596.fxFile(q);
      return f && root.R1596.read(q, f);
    }), picture(k, k + "_base.webp?v=1"), picture(k + "特写", k + "_near.webp?v=1"), ...a.objects.map((o) => picture(k + o.id, o.file + "?v=1"))]);
    if (IMG) IMG[a.TMAPS.baked.ground] = art[k];
    return a;
  }
  function install({ TMAPS, IMG, MAP_ZOOM }) {
    for (const m of Object.values(rooms)) {
      let q = m.TMAPS;
      if (TMAPS[q.name] && !TMAPS[q.name].r1582) throw Error("已存在同名地图 " + q.name);
    }
    for (const m of Object.values(rooms)) {
      let q = m.TMAPS;
      TMAPS[q.name] = { ...JSON.parse(JSON.stringify(q)), r1582: true };
      if (MAP_ZOOM) MAP_ZOOM[q.name] = 1;
    }
    return Promise.all(["A", "B"].map((k) => load(k, IMG)));
  }
  const inside = (k, x, y) => x >= 0 && y >= 0 && x < 1520 && y < 1e3 && rooms[k].TMAPS.baked.blocked[(y / 40 | 0) * 38 + (x / 40 | 0)] === "0";
  function actor(g, a, x, y) {
    const pic = art[a.id], h = a.id === "shu" ? a.height : 168, w = h * pic.naturalWidth / pic.naturalHeight;
    const { cel } = root.R1596;
    cel(g, "shade", 0, x, y - 2, h * 0.67, h * 0.19, 0.6);
    g.drawImage(pic, x - w * 0.5, y - h, w, h);
  }
  function guide(i) {
    let q = rooms[["A", "B"][i]], a = q?.events.npcs[0];
    if (!a || !art[a.id]) return;
    let [x, y] = q.entrance.xy;
    return { guide: true, x, y, show(g) {
      actor(g, { ...a, height: 168 }, x, y);
    } };
  }
  function session(k, flags = {}) {
    const m = rooms[k], e = m.events, lines = Object.fromEntries(e.dialogue.map((l) => [l.id, l])), key = k + "_step";
    for (let p in e.initial) if (flags[p] === void 0) flags[p] = e.initial[p];
    let act = null, view = null, seq = [], index = 0, changes = null;
    const step = () => flags[key], event = () => e.story[step()];
    const hint = () => e.hint_by_step[step()];
    function visible(id) {
      if (act?.during?.hide.includes(id)) return false;
      if (act?.during?.show.includes(id)) return true;
      switch (id) {
        case "湿脚印":
        case "焦根":
          return flags.A_step < 3;
        case "新芽":
          return flags.A_step === 3;
        case "空秤":
          return flags.B_step < 2;
        case "称羽":
          return flags.B_step >= 2;
        default:
          return true;
      }
    }
    function cancel() {
      act = null;
      view = null;
      changes = null;
      seq = [];
      index = 0;
    }
    function line() {
      const v = seq[index];
      if (act.insert?.at === v) return view = { kind: "insert", line: lines[v], image: art[k + "特写"] };
      return view = { kind: "line", line: lines[v] };
    }
    function start(x, y) {
      const a = event();
      if (view || !inside(k, x, y) || Math.hypot(x - a.x, y - a.y) > a.radius) return null;
      act = a;
      changes = a.commit;
      seq = a.play.slice();
      index = 0;
      if (a.caption) return view = { kind: "caption", line: { name: "旧账", text: a.caption } };
      return line();
    }
    function advance(choice) {
      if (!view) return null;
      if (view.kind === "choice") {
        const a = act.choices[choice];
        if (!a) return view;
        changes = a.commit;
        seq = a.play.slice();
        index = 0;
        return line();
      }
      if (++index < seq.length) return line();
      if (act.choices && !changes) return view = { kind: "choice", choices: act.choices.map((a) => a.label) };
      if (changes) Object.assign(flags, changes);
      cancel();
      return null;
    }
    function check(x0, y0, x, y) {
      const [l, t, w, h] = e.exits[0].trigger_rect;
      if (view || y0 >= t || y < t || y <= y0) return null;
      const cross = x0 + (x - x0) * (t - y0) / (y - y0);
      return cross >= l && cross < l + w ? { kind: "go", ...m.link, xy: m.link.xy.slice() } : null;
    }
    return { k, flags, step, event, hint, start, advance, visible, cancel, check, current: () => view };
  }
  function draw(g, s, t, hero, opt = {}) {
    const k = s.k, m = rooms[k], e = m.events, { drawRole, cel } = root.R1596;
    const f = Math.floor(t * 24);
    g.save();
    g.drawImage(art[k], 0, 0);
    const lamps = k === "A" ? [[582, 211], [939, 211], [86, 697], [1430, 697]] : [[158, 294], [1388, 237], [112, 834]];
    for (let [x, y] of lamps) {
      root.R1596.poolLight(g, x, y + 48, 226, f + x);
      root.R1596.flame(g, x, y, 33, f + x);
    }
    if (k === "A") {
      for (let [x, y, w] of [[144, 422, 96], [239, 800, 98], [1371, 776, 110], [1284, 345, 70], [188, 645, 75]]) cel(g, "leaf", Math.floor(f / 2) + x, x, y, w, w * 0.8, 0.9, 0.45, 0.9);
      for (let [x, y] of [[243, 302], [229, 402], [191, 504]]) cel(g, "pool", Math.floor(f / 3) + x, x, y, 95, 43, 0.92);
      cel(g, "spring", Math.floor(f * 2 / 3), 252, 227, 55, 94, 0.66, 0.5, 0.12);
      for (let [x, y] of [[1387, 249], [1419, 267], [1444, 276]]) cel(g, "bundle", Math.floor(f / 2) + x, x, y, 63, 78, 1, 0.435, 0.06);
      for (let j = 0; j < 4; j++) {
        const u = (f + 73 * j) * 2 * Math.PI / 240;
        cel(g, "gardenfx", 8 + [0, 1, 2, 3, 2, 1][(f + 3 * j) % 6], (j % 2 ? 1250 : 275) + 78 * Math.sin(u), 330 + 105 * j + 28 * Math.cos(2 * u), 31, 31, 1, 0.5, 0.5, false, u);
      }
    }
    let list = [];
    for (let o of m.objects) {
      if (!s.visible(o.id)) continue;
      const paint = () => {
        if (o.layer !== "ground") cel(g, "shade", 0, o.x + o.width * 0.51, o.foot_y - 12, o.width * 1.25, 63, 0.73);
        g.drawImage(art[k + o.id], o.x, o.y, o.width, o.height);
      };
      if (o.layer === "ground") paint();
      else list.push([o.foot_y, paint]);
    }
    for (const a of e.npcs) {
      const slip = hero ? Math.max(0, 48 - Math.hypot(hero.x - a.x, hero.y - a.y)) : 0;
      list.push([a.y, () => actor(g, a, a.x + (a.x < 760 ? -slip : slip), a.y)]);
    }
    if (hero) list.push([hero.y, () => opt.player ? opt.player(g, hero, t) : drawRole(g, "hero", hero.x, hero.y, hero.dir ?? -Math.PI / 2, hero.moving, hero.stride || 0, 1, hero.travel)]);
    list.sort((a, b) => a[0] - b[0]).forEach((o) => o[1]());
    g.restore();
  }
  root.R1582Side = { rooms, load, people, install, session, guide, inside, draw };
})(window, window.R1582_ROOMS, new URL(".", document.currentScript.src));
