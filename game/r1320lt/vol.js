window.R1320_VO = { "lt_051": 2.17, "lt_052": 4.05, "lt_064": 2.4, "lt_071": 1.36, "lt_072": 2.64, "lt_073": 2.32, "lt_076": 2.59, "lt_078": 2.59, "lt_081": 2.19, "lt_082": 1.23, "lt_083": 4.73, "lt_084": 4.62, "lt_085": 8.41, "lt_086": 1.8, "lt_087": 4.73, "lt_088": 0.81, "lt_089": 6.03, "lt_090": 2.32, "lt_091": 8.62, "lt_092": 2.85, "lt_093": 3.92, "lt_094": 1.52, "lt_095": 4.7, "lt_096": 3.81, "lt_097": 1.49, "lt_098": 1.78, "lt_099": 2.46, "lt_100": 3.34, "lt_101": 1.04, "lt_102": 1.04, "lt_103": 1.04, "lt_104": 2.48, "lt_105": 2.43, "lt_106": 3.89, "lt_107": 1.65, "lt_108": 6.3, "lt_109": 1.02, "lt_110": 2.72, "lt_111": 0.6, "lt_112": 2.12, "lt_113": 1.04, "lt_114": 1.99, "lt_115": 5.62, "lt_116": 2.43, "lt_117": 3.16, "lt_118": 6.95, "lt_119": 6.92, "lt_120": 5.04, "lt_121": 4.7, "lt_122": 2.04, "lt_123": 4.73, "lt_124": 5.36, "lt_125": 4.34, "lt_126": 1.15, "lt_127": 2.8, "lt_128": 4.23, "lt_129": 6.24 };
if (window.R1320_L) {
  const YT = [];
  for (const k in R1320_L) for (const [w, t, id] of R1320_L[k]) {
    if (!id || !R1320_VO[id]) continue;
    const q = [w, t, "../r1320lt/vo/" + id];
    if (w === "云霆") YT.push(q);
    else if (window.R1003_LINES) R1003_LINES.push(q);
  }
  if (YT.length) {
    if (window.YTVO_LINES) YTVO_LINES.push(...YT);
    else {
      let v;
      Object.defineProperty(window, "YTVO_LINES", { configurable: true, enumerable: true, get: () => v, set: (a) => {
        v = Array.isArray(a) ? a.concat(YT) : a;
      } });
    }
  }
}
