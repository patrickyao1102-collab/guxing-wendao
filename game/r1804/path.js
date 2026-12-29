(function(root) {
  const CS = 240, at = ([x, y]) => [x * CS + 120, y * CS + 120], cell = ([x, y]) => [Math.floor(x / CS), Math.floor(y / CS)];
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
  function free(m, x, y) {
    if (x < 0 || x >= m.W || y < 0 || y >= m.H) return false;
    if (m.zone === "c") {
      if (((x - 2400) / 2156) ** 2 + ((y - 2510) / 1254) ** 2 > 1 && !(y >= 3520 && y <= 4730 && x >= 2060 && x <= 2740)) return false;
    } else {
      for (let i of [-56, 56]) for (let j of [-30, 30]) if (m.grid[Math.floor((y + j) / 240)]?.[Math.floor((x + i) / 240)] !== ".") return false;
    }
    if (m.pit) {
      const [u, v, a, b, s] = m.pit, dx = Math.abs(x - u), dy = Math.abs(y - v);
      if (dx < a && dy < b && dx + dy < a + b - s) return false;
    }
    for (const [cx, cy, rx, ry] of m.solid || []) {
      if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1) return false;
    }
    return true;
  }
  function clear(m, a, b) {
    let n = Math.ceil(dist(a, b) / 7) || 1, prev = a;
    for (let i = 1; i <= n; i++) {
      let q = a.map((v, j) => v + (b[j] - v) * i / n);
      if (!free(m, ...q) || !free(m, prev[0], q[1]) || !free(m, q[0], prev[1])) return false;
      prev = q;
    }
    return true;
  }
  function path(m, a, b) {
    let cols = m.W / 40, rows = m.H / 40, n = cols * rows;
    let idx = ([x, y]) => Math.floor(x / 40) + cols * Math.floor(y / 40);
    let pos = (i) => [(i % cols + 0.5) * 40, (Math.floor(i / cols) + 0.5) * 40];
    let prev = new Int32Array(n).fill(-1), start = idx(a), end = idx(b), win = start, best = Infinity;
    if (clear(m, a, b)) return [b];
    let q = [start];
    prev[start] = start;
    for (let i of q) {
      let d = dist(pos(i), b);
      if (d < best) {
        win = i;
        best = d;
      }
      if (i === end) break;
      for (let j of [i + 1, i - 1, i + cols, i - cols]) {
        if (j < 0 || j >= n || prev[j] !== -1 || Math.abs(j % cols - i % cols) > 1 || m.blocked[j] !== "0") continue;
        prev[j] = i;
        q.push(j);
      }
    }
    if (best > 150) return [];
    let route = [];
    for (let j = win; j !== start; j = prev[j]) route.push(pos(j));
    route.reverse();
    if (free(m, ...b) && clear(m, route.at(-1) || a, b)) route.push(b);
    let out = [];
    for (let i = 0; i < route.length; ) {
      let j = i;
      while (j + 1 < route.length && clear(m, a, route[j + 1])) j++;
      if (!clear(m, a, route[j])) return [];
      a = route[j];
      out.push(a);
      i = j + 1;
    }
    return out;
  }
  function closed(m, x, y, dx, t) {
    if (!m.valve) return false;
    let { xy: [u, v], period, offset } = m.valve, k = (Math.floor(t * 24 + 1e-6) + offset) % period;
    return Math.abs(x - u) < 108 && Math.abs(y - v) <= 120 && (u - x) * dx > 0 && k >= 6 && k <= 32;
  }
  function session(maps, flags = {}) {
    const used = flags.cracked ??= {}, opened = flags.open ??= {};
    let lock = null, ask = null;
    const reset = () => {
      ask = lock = null;
    };
    function check(z, pt) {
      if (ask) return ask;
      if (lock && (lock.z !== z || dist(pt, lock.xy) > 124)) lock = null;
      let p = maps[z].pads.find((p2) => !used[p2.id] && p2.id !== lock?.id && dist(pt, p2.xy) < 32);
      if (!p) return null;
      return ask = { ...p, z };
    }
    function answer(ok) {
      if (!ask) return null;
      let p = ask;
      ask = null;
      if (!ok) {
        lock = p;
        return null;
      }
      let [z, c] = p.to, xy = c ? at(c) : maps[z].entry.slice();
      if (p.kind === "decoy") used[p.id] = true;
      let dest = maps[z].pads.find((q) => dist(q.xy, xy) < 1);
      lock = dest ? { ...dest, z } : null;
      return { z, xy, p, dest };
    }
    function chest(z, pt) {
      return maps[z].boxes.find((c) => !opened[c.key] && !(c.flags || []).some((f) => flags[f]) && dist(pt, c.xy) < 83);
    }
    return { used, opened, check, answer, chest, reset, hold: (z, xy) => {
      ask = null;
      let p = maps[z].pads.find((q) => dist(xy, q.xy) < 124);
      lock = p ? { ...p, z } : null;
    } };
  }
  root.F4Path = { at, cell, dist, free, clear, path, closed, session };
})(typeof window === "object" ? window : module.exports);
