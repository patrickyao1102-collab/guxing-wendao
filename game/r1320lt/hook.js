(function() {
  "use strict";
  const R = window.R1020, L = window.R1320_L;
  if (!R || !R.run || !L || window.R1320H) return;
  try {
    const A = R.sec("xf", 1, "第三幅"), i = A.findIndex((x) => x[1].startsWith("今晚别跟着去"));
    if (i >= 0) A.splice(0, A.length, ...L.yi.map((x) => [x[0], x[1]]));
  } catch (e) {
    console.warn("R1320 第三幅", e);
  }
  const run0 = R.run, BEF = [], AFT = [];
  R.run = async function(list, cues) {
    for (const h of BEF) try {
      if (h.test(list)) await h.fn(list);
    } catch (e) {
      console.warn("R1320 前插", e);
    }
    const r = await run0.apply(this, arguments);
    for (const h of AFT) try {
      if (h.test(list)) await h.fn(list);
    } catch (e) {
      console.warn("R1320 后插", e);
    }
    return r;
  };
  window.R1320H = { BEF, AFT };
})();
