(function() {
  "use strict";
  const M3 = window.R1020_M3;
  if (!M3 || !window.R619_F2 || !R619_F2.courts || /[?&]r1020mapoff/.test(location.search)) return;
  for (const z of ["b", "c"]) M3[z].drawPad = (p, used, dead, t, going) => {
    const f = window.R970_A && R970_A.drawPad;
    return f ? f(p._q || (p._q = Object.assign({}, p, { g: p.g === "P" ? "E" : p.g })), used, dead, t, going) : false;
  };
  R619_F2.courts = Object.assign({}, R619_F2.courts, { b: M3.b, c: M3.c });
  R619_F2.guard = [20, 5];
  M3.on = true;
})();
