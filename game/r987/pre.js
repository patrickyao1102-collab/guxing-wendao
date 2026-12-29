(() => {
  const D = window.R622_F2J;
  if (!D || D._r987) return;
  D._r987 = 1;
  const g6 = D.segs.find((g) => g.k === "6"), g7 = D.segs.find((g) => g.k === "7");
  if (!g6 || !g7) return;
  g6.ev = g6.ev.filter((e) => !/^(初入|初见河)$/.test(e.id));
  for (const e of g6.ev) if (e.id === "frozenWheel") e.text = "冰里冻着半只大水轮，轮叶朽得只剩骨架，像是老渡口留下来的东西。";
  g7.ev = g7.ev.filter((e) => e.k !== "boss" && !/^(NW|NE|SW|SE|pin|查看第四链|蹄声|链尾|四响回听|纪念物回看)$/.test(e.id));
  g7.ov = g7.ov.filter((o) => !/^(虎纹镇钉|虎纹镇钉脚影|东南绷链|潭底遗蜕|潭底遗蜕脚影|伏蛟闭目|蛟身水纹|寒蛟|接战灯|接战灯光)$/.test(o[7]));
  for (const o of g7.ov) if (o[7] === "第四链") o[6] = "always";
})();
