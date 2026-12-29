(function() {
  if (window.R1436 || !window.R1436_META || !window.R1436_CLIMB || !window.R1436_TIDE2 || !window.R1436_P1 || !window.R1436_W || !window.R1436_DRIP || !window.TOWER || !window.R370_H) return;
  const CFG = {
    hp: 0.75,
    // 直接进第二阶段时的血量（占上限）
    spd: 1.6,
    // 她出手速度 = 我方平均速度的几倍
    heroLv: 22,
    // 测试档：主角补到这一级
    party: ["linxue", "shenle"],
    rush: 2,
    // 轮到她时循环加快的倍数（2 = 隔一张放一张）
    ld: { name: "吐雷电", mult: 1, drain: 0.35, split: [0.3, 0.3, 0.4] },
    // 打蓝最多的那个人，抽他当前蓝的 35%
    lz: { name: "龙珠攻击", mult: 0.85, side: 0.45, drain: 0.25, sideDrain: 0.12 },
    // 正中那人 / 旁边两人
    hc: { name: "引海潮", mult: 0.55, drain: 0.15 },
    // 全队
    order: ["hc", "ld", "lz"],
    // 二阶段开头三手固定顺序（第一手引海潮，让潮水先露出来）
    barPct: 15,
    // 全队蓝上限的 15% = 一条蓝条（r716 的算法）
    bigHit: 0.04,
    // 一下打掉上限 4% 以上算大伤
    bgmAt: 44.22,
    bgmEnd: 76.6,
    bgmLoop: 31.51,
    // 首领战曲 lib_nk2 高潮段
    k: 0.87,
    foot: [181, 672],
    // 柱、龙、龙的光整体以柱脚为锚缩到 87%（首领血条和头像不挡龙头、角、龙珠）
    hit0: { x: 190, y: 620, h: 400, w: 280 },
    // 缩放前的受击框；命中点 = (x, y - .55h) = 柱前身子中段
    mouth: [410, 208],
    burst: [875, 505],
    // 雷电素材里的口和炸光中心
    smash: [920, 630],
    // 龙珠素材砸点对应的脚下位置（水层用）
    barPos: [446, 0],
    // 首领血条挪到行动提示那一行
    p2At: 0.75,
    // 一阶段血到这里转二阶段
    p3: { at: 0.5, lo: 40, hi: 70 },
    // 二阶段打到一半血结算：全队灵力百分比要在 lo～hi（含两端）
    s3: { hit: { x: 425, y: 640, h: 420, w: 460 }, orb: [425, 143], cs: { name: "横扫", mult: 0.8, drain: 0.22, hits: [29, 30, 32] }, cut: 34, end: 96 },
    // 三柱：受击框、龙珠中心、横扫（每个人挨打的那一张）、入场第几张切场景、第几张入场完
    fin: { at: 0.25, under: 10, pearl: 1.5, dim: 0.32, weak: 1.25 },
    // 第三阶段结算：低于 under% 就过，她力竭多挨 weak 倍；不过就团灭（龙珠涨大 pearl 倍、暗 dim）
    warn: 0.08,
    // 离结算线还剩这么多血（占上限；或不到她两轮挨的伤害）时提醒一次
    p1: { yr: 1, cx: 1.1, pos: [315, 640], h: 420, w: 250, heavy: 0.025 },
    // heavy = 一下掉血超过上限这么多用重受击   // 一阶段：月刃 / 潮汐 的倍数；人形脚下位置和点击框（素材本身就是这个大小）
    water: { th: [0, 0.28, 0.55, 0.82], move: 12, drown: 600 }
    // 水位进度 = (开打秒数 + 出招数×move) / drown，过了 th 换下一档；满 drown 秒没顶
  };
  const LINES = {
    p1_end: { text: "……原来，你们不是来放我的。", voice: "r1436/v_p1_end.mp3", port: "r1436/p_shi.webp", dur: 4.3 },
    // 一阶段她以为叶孤星是来放她走的，这句是柔的
    p2_open: {
      text: "你们这些卑鄙的人族修士，将吾等困在这万妖塔，不见天日，受尽煎熬。如今，还敢闯我沉渊龙宫！",
      voice: "r1436/v_p2_open.mp3",
      port: [[11.3, "r1436/p_nu.webp"], [99, "r1436/p_xiao.webp"]],
      segs: [[1.42, 8, "你们这些卑鄙的人族修士，将吾等困在这万妖塔，不见天日，受尽煎熬。"], [8.04, 11.3, "如今，还敢闯我沉渊龙宫！"]],
      dur: 14.3,
      hold: 14.3
    },
    // 按配音走字幕；笑完她才出第一手，点一下可跳过
    // 12-29 按剧情写的八句（作者可能还改字，只改这里）：先只出字幕不出声。up = 同时有系统提示条，字幕抬高一行
    yueren: { text: "月落成刃——退下！", voice: "" },
    juzhu: { text: "龙珠在上，东海听令！", voice: "", up: 1 },
    chaoxi: { text: "潮起——碾过去！", voice: "" },
    p3_open: { text: "东海之水，灌满龙宫！看你们拿什么来挡！", voice: "", up: 1 },
    fin_open: { text: "本宫……还撑得住……城，不能塌……", voice: "", up: 1 },
    reset: { text: "差得远！本宫还站在这里，这座城就塌不了！", voice: "", up: 1 },
    drown: { text: "潮已没顶。都留下，陪本宫守城吧。", voice: "", up: 1, dur: 3.2 },
    fall: { text: "不能倒……本宫一倒，这座城……就沉了……" },
    // 倒下那句，走对话框
    // 这三招是龙形，不说人话，只有龙吼（hou_bian = 2801 那条长吼）
    ld: { text: "", voice: "", roar: "r1436/snd/hou_bian.mp3?v=1" },
    lz: { text: "", voice: "", roar: "r1436/snd/hou_bian.mp3?v=1" },
    hc: { text: "", voice: "", roar: "r1436/snd/hou_bian.mp3?v=1" }
  };
  const SYS = {
    charge: "她托起夜明珠，身周的水流倒卷成漩涡——「潮汐」，防御！",
    drown: "水漫过了整座龙殿——全队溺亡",
    warn2: "快到结算了——全队灵力要在四成到七成之间",
    warn3: "快到结算了——全队灵力要低于一成",
    ok3: "灵力正合——她进入第三阶段",
    okfin: "灵力已空——潮珠尽碎，趁现在打倒她",
    wipe: "灵力没压下去——龙珠升空，大潮灌满龙殿",
    fail: "灵力不在区间——她退回人形，血量回到七成半",
    fill: "引海潮把全队灵力灌满了——结算前要花到一成以下"
  };
  const Sc = (p) => [CFG.foot[0] + (p[0] - CFG.foot[0]) * CFG.k, CFG.foot[1] + (p[1] - CFG.foot[1]) * CFG.k];
  {
    const h = CFG.hit0, [x, y] = Sc([h.x, h.y]);
    CFG.hit = { x, y, h: h.h * CFG.k, w: h.w * CFG.k };
  }
  const inS = (fn) => {
    ctx.save();
    ctx.translate(CFG.foot[0], CFG.foot[1]);
    ctx.scale(CFG.k, CFG.k);
    ctx.translate(-CFG.foot[0], -CFG.foot[1]);
    try {
      fn();
    } finally {
      ctx.restore();
    }
  };
  const M = window.R1436_META, C = window.R1436_CLIMB, T = window.R1436_TIDE2, P1 = window.R1436_P1, D = "r1436/", V = "?v=12", FPS = 24, H = R370_H, AI = R370_AI;
  const MV = ["ld", "lz", "hc"];
  const S3 = window.R1436_S3;
  const WT = window.R1436_W, DRIP = window.R1436_DRIP, HCW = "xw";
  const S4 = window.R1436_S4;
  const HN = S4 ? 238 : 0, NT = S4 ? HN + C.n - 167 : 100 + C.n - 104, oldT = S4 ? (t) => t < HN ? -1 : t - HN + 167 : (t) => t < 100 ? -1 : t + 4;
  const now = () => performance.now() / 1e3;
  const inB = () => typeof battle !== "undefined" && battle || null;
  const jy = (b) => b && (b.enemies || []).find((u) => u && u._tw && u._tw.id === "tw_longnv");
  const live = (b) => b && b._r1436 ? jy(b) : null;
  const chest = (P) => [P.x, P.y - (P.h || 240) * 0.55];
  const rnd = (a) => a[Math.random() * a.length | 0];
  const IM = {};
  function img(f) {
    let o = IM[f];
    if (!o) {
      const im = new Image();
      im.decoding = "async";
      o = IM[f] = { im, ok: false };
      o.p = new Promise((res) => {
        im.onload = () => {
          const done = () => {
            o.ok = true;
            res();
          };
          im.decode ? im.decode().then(done, done) : done();
        };
        im.onerror = () => {
          console.warn("R1436 缺图", f);
          res();
        };
      });
      const pk = window.R1436_PK && R1436_PK[f];
      if (pk) small().then((b) => {
        const u = URL.createObjectURL(b.slice(pk[0], pk[0] + pk[1], "image/webp")), ld = im.onload;
        im.onload = () => {
          ld();
          URL.revokeObjectURL(u);
        };
        im.src = u;
      }).catch(() => im.onerror());
      else im.src = D + f + V;
    }
    return o;
  }
  let SB = null;
  const small = () => SB || (SB = fetch(D + "small.bin" + V).then((r) => {
    if (!r.ok) throw Error(r.status);
    return r.blob();
  }).catch((e) => {
    SB = null;
    throw e;
  }));
  const LY = ["back", "body", "pearl", "front"];
  const sheets = (k) => {
    if (k === "climb") return S4 ? [C.D, C.X, S4.h, S4.w] : [C.D, C.X];
    if (k === "s3c") return [S3.lc, S3.wc, S3.oc];
    if (k === "s3a") return [S3.la, S3.wa, S3.oa];
    if (k === "splash") return [P1.splash];
    if (k.startsWith("w_")) return [WT[k.slice(2)].back, WT[k.slice(2)].front];
    if (k === "drip") return [DRIP];
    if (k === "hc") return [M.hc.dragon];
    if (k.startsWith("c_")) return LY.map((l) => P1.clips[k.slice(2)][l]);
    const m = /^(lv|tr)(\d)$/.exec(k);
    if (m) return m[1] === "lv" ? [T.back[+m[2]], T.front[+m[2]]] : [T.tb[+m[2]], T.tf[+m[2]]];
    return M[k].dragon ? [M[k].dragon, M[k].fx] : [M[k]];
  };
  const ready = (k) => sheets(k).every((s) => s.pages.every((f) => IM[f] && IM[f].ok));
  const load = (k) => Promise.all(sheets(k).flatMap((s) => s.pages.map((f) => img(f).p)));
  const drop = (k) => {
    for (const s of sheets(k)) for (const f of s.pages) delete IM[f];
  };
  const BG = () => img("bg.webp");
  function spr(S0, name, dx = 0, dy = 0) {
    const f = S0.f[name];
    if (!f) return;
    const o = img(S0.pages[f[0]]);
    if (!o.ok) return;
    const [, px, py, w, h, x0, y0, sc] = f;
    ctx.drawImage(o.im, px, py, w, h, x0 / sc + dx, y0 / sc + dy, w / sc, h / sc);
  }
  const add = (fn) => {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    try {
      fn();
    } finally {
      ctx.restore();
    }
  };
  const RIM = {}, pad3 = (i) => String(i).padStart(3, "0");
  const r7 = (dir, i) => {
    const p = "r716/" + dir + "/" + pad3(i) + ".webp?v=1";
    let im = RIM[p];
    if (!im) {
      im = RIM[p] = new Image();
      im.src = p;
    }
    return im.complete && im.naturalWidth ? im : null;
  };
  const preR7 = () => {
    for (let i = 1; i <= 24; i++) r7("f2s", i);
    for (let i = 1; i <= 18; i++) r7("d2", i);
  };
  const ST = (b) => b._ln || (b._ln = { li: 0, acc: 0.5, last: null, clock: 0, mode: "loop", mv: null, tf: 0, tgt: null, hurt: -9, big: -9, dead: null, log: [], moves: 0, run: 0, lv: 0, wk: 0, tr: null, lift: 0, lvm: 0, holdUntil: 0, waters: [], hitTf: -1, lv0at: 0, warned: {}, hist: [], p3n: 0, wipe: 0, flood: -9, fx: [], sub: null, wave: null, charging: false, drown: null });
  const aLen = (mv) => mv === "hc" ? 66 : M[mv].seq.length;
  const aIdx = (mv, i) => mv === "hc" && i >= 40 ? i + M.hc.seq.length - 66 : i;
  const seqLen = (mv) => 18 + aLen(mv) + 22;
  function step(b, s) {
    if (s.s3) return step3(b, s);
    if (s.mode === "climb") {
      s.tf++;
      cue(b, s, s.tf);
      if (s.tf >= NT) {
        s.mode = "tail";
        s.tf = 0;
      }
      return;
    }
    if (s.mode === "tail") {
      s.tf++;
      if (s.tf >= 22) {
        s.mode = "loop";
        s.li = 9;
        s.tf = 0;
      }
      return;
    }
    if (s.mode === "turn") {
      s.tf++;
      if (s.tf >= seqLen(s.mv)) {
        s.mode = "loop";
        s.li = 9;
        s.tf = 0;
      } else {
        const a = aFrame(s);
        if (a && a.sh) S.shake = Math.max(S.shake || 0, a.sh);
      }
      return;
    }
    if (s.mode === "rush") {
      s.li += CFG.rush;
      if (s.li >= 72) {
        s.li = 0;
        s.mode = "turn";
        s.tf = 0;
      }
      return;
    }
    s.li = (s.li + 1) % 72;
  }
  const aFrame = (s) => s.mode === "turn" && s.tf >= 18 && s.tf < 18 + aLen(s.mv) ? M[s.mv].seq[aIdx(s.mv, s.tf - 18)] : null;
  const prog = (s) => Math.max(0, Math.min(1, (s.run - s.lv0at + s.moves * CFG.water.move) / Math.max(60, CFG.water.drown - s.lv0at)));
  function wstep(b, s) {
    if (b._lnPh === 1) return;
    const th = CFG.water.th, p = prog(s), want = Math.max(b._lnFin ? 2 : 0, p >= th[3] ? 3 : p >= th[2] ? 2 : p >= th[1] ? 1 : 0);
    if (s.tr) {
      if (++s.tr.q >= 24) {
        const from = s.tr.from;
        s.tr = null;
        s.wk = 0;
        drop("lv" + from);
        drop("tr" + from);
        preTide(s);
      }
    } else {
      s.wk = (s.wk + 1) % 72;
      if (s.wk === 0 && want > s.lv && ready("tr" + s.lv) && ready("lv" + (s.lv + 1))) {
        s.tr = { from: s.lv, q: 0, lift: s.lift };
        s.lv++;
        s.lvm = s.moves;
      }
    }
    const lo = th[s.lv], hi = s.lv < 3 ? th[s.lv + 1] : 1, goal = s.tr ? s.tr.lift * (1 - s.tr.q / 24) : 16 * Math.max(0, Math.min(1, (p - lo) / (hi - lo))) + Math.min(12, (s.moves - s.lvm) * 3);
    s.lift += (goal - s.lift) * (s.tr ? 1 : 0.08);
  }
  const preTide = (s) => {
    if (s.lv < 3) {
      load("tr" + s.lv);
      load("lv" + (s.lv + 1));
    }
  };
  function tick(b) {
    const s = ST(b), t = now();
    if (s.last == null) s.last = t;
    const dt = Math.min(0.25, t - s.last);
    s.acc += dt * FPS;
    s.clock += dt;
    s.last = t;
    while (s.acc >= 1) {
      s.acc--;
      wstep(b, s);
      step(b, s);
    }
    try {
      const a = AUD.bgm && AUD.bgm.a;
      if (b._lnPh !== 1 && a && AUD.bgmName === "lib_nk2" && (a.currentTime > CFG.bgmEnd || a.ended)) {
        a.currentTime = CFG.bgmLoop;
        if (a.paused) a.play().catch(() => {
        });
      }
    } catch (e2) {
    }
    try {
      if (window.R716) R716.ST(b).lvl = 0;
    } catch (e2) {
    }
    const e = jy(b);
    if (e) {
      e.ctrlImm = 1;
      if (e.buffs) {
        delete e.buffs.frozen;
        delete e.buffs.stun;
      }
      if (e.gauge < 0 && b._lnPh !== 1) e.gauge = 0;
      if (!e.alive && s.dead == null) s.dead = t;
    }
  }
  const vo = (f, v) => {
    try {
      if (typeof AUD !== "undefined" && (AUD.muted || !AUD.mode)) return null;
      if (localStorage.getItem("r227_vo_off") === "1") return null;
      const a = new Audio(f);
      a.volume = v || 0.95;
      a.play().catch(() => {
      });
      return a;
    } catch (e) {
      return null;
    }
  };
  const wsnd = (n, v) => {
    try {
      if (typeof AUD !== "undefined" && (AUD.muted || !AUD.mode)) return;
      const a = new Audio(D + "snd/" + n + ".mp3");
      a.volume = v || 0.8;
      a.play().catch(() => {
      });
    } catch (e) {
    }
  };
  const HAS = {};
  const hasVo = () => {
    for (const L of Object.values(LINES)) for (const f of [L.voice, ...[].concat(L.port || []).flat().filter((x) => typeof x === "string")]) if (f && HAS[f] == null) {
      if (/webp$/.test(f)) {
        HAS[f] = true;
        PORT(f);
        continue;
      }
      HAS[f] = false;
      fetch(f, { method: "HEAD" }).then((r) => {
        HAS[f] = r.ok;
      }).catch(() => {
      });
    }
  };
  function say(b, key) {
    const L = LINES[key];
    if (!L) return;
    const s = ST(b), au = L.voice && HAS[L.voice] ? vo(L.voice) : null;
    if (L.roar) vo(L.roar, 0.85);
    if (L.text) s.sub = { L, t0: s.clock, au, dur: L.dur || Math.max(2.6, L.text.length * 0.17 + 1) };
    if (L.hold) s.holdUntil = s.clock + L.hold;
  }
  const lineEnd = (b) => until(b, () => {
    const s = ST(b);
    return !s.sub || s.clock - s.sub.t0 > s.sub.dur;
  });
  const skipLine = (s) => {
    if (s.sub && s.sub.au) try {
      s.sub.au.pause();
    } catch (e) {
    }
    s.sub = null;
    s.holdUntil = 0;
  };
  const PIM = {}, PORT = (f) => {
    let im = PIM[f];
    if (!im) {
      im = PIM[f] = new Image();
      im.decoding = "async";
      im.src = f + "?v=1";
    }
    return im.complete && im.naturalWidth ? im : null;
  };
  function drawSub(b) {
    const s = ST(b), q = s.sub;
    if (!q) return;
    const t = s.clock - q.t0, L = q.L;
    if (t > q.dur) {
      s.sub = null;
      return;
    }
    ctx.save();
    const fa = Math.max(0, Math.min(1, t / 0.25, (q.dur - t) / 0.3));
    {
      const pk = L.port && (Array.isArray(L.port) ? (L.port.find((g) => t < g[0]) || L.port[L.port.length - 1])[1] : L.port), o = pk && [pk, "r434/p_jiyue.webp"].map(PORT).find(Boolean);
      if (o) {
        const ph = Math.round(H_ * 0.46), pw = ph * o.width / o.height, e1 = 1 - Math.pow(1 - Math.min(1, t * 4), 3), x = -pw * 0.35 * (1 - e1), y = H_ - ph - 4;
        ctx.save();
        ctx.globalAlpha = fa;
        const g = ctx.createLinearGradient(0, 0, pw * 1.1, 0);
        g.addColorStop(0, "rgba(4,12,24,.55)");
        g.addColorStop(1, "rgba(4,12,24,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, y + ph * 0.25, pw * 1.1, ph * 0.75);
        ctx.drawImage(o, x, y, pw, ph);
        ctx.restore();
      }
    }
    const row = L.segs ? L.segs.find((g) => t >= g[0] && t < g[1]) : [0, q.dur, L.text];
    if (row) {
      ctx.globalAlpha = Math.max(0, Math.min(1, (t - row[0]) / 0.2, (row[1] - t) / 0.2));
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `600 30px ${FONT}`;
      textOutline("霁月：" + row[2], 640, L.up ? 540 : 636, "#e6f6ff", "#04182a", 7);
    }
    if (L.hold && s.clock < s.holdUntil) {
      ctx.globalAlpha = 0.75;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.font = `600 20px ${FONT}`;
      textOutline("点一下跳过 ›", 1180, 196, "#cfe8ff", "#04182a", 4);
    }
    ctx.restore();
  }
  const RING = { 1: { f: 1, dir: "d1_01" }, 3: { f: 1, dir: "d1_03" }, 6: { f: 0, dir: "d1_06" } };
  const bars = (b) => {
    try {
      return window.R716 ? R716.ST(b).bars : 0;
    } catch (e) {
      return 0;
    }
  };
  function ring(b, front, cx = 181, cy = 395, S0 = 560) {
    const n = bars(b);
    if (!n) return;
    const fi = Math.floor(now() * FPS) % 24;
    add(() => {
      for (const k in RING) {
        if (+k > n || !!RING[k].f !== front) continue;
        const im = r7(RING[k].dir, fi + 1);
        if (im) ctx.drawImage(im, cx - S0 / 2, cy - S0 / 2, S0, S0);
      }
    });
  }
  const swell = (s) => s.drown != null ? Math.min(1, (s.clock - s.drown) / 2.8) : 0;
  function tide(s, front, rev) {
    if (rev <= 0) return;
    const up = s.lift + swell(s) * 270;
    const A = s.tr ? (front ? T.tf : T.tb)[s.tr.from] : (front ? T.front : T.back)[s.lv], name = s.tr ? "t" + s.tr.q : "k" + s.wk;
    ctx.save();
    if (rev < 1) {
      ctx.globalAlpha *= Math.min(1, rev * 2.5);
      ctx.beginPath();
      ctx.ellipse(642, 338, 110 + rev * rev * 1200, 70 + rev * rev * 620, 0, 0, Math.PI * 2);
      ctx.clip();
    }
    ctx.translate(0, 720);
    ctx.scale(1, 1 + up / 400);
    ctx.translate(0, -720);
    spr(A, name);
    ctx.restore();
  }
  const floodOf = (b, s) => b._lnPh === 2 ? Math.min(1, Math.max(0, (s.clock - s.flood) / 3)) : b._lnPh === "climb" && s.mode === "climb" ? sm(S4 ? (s.tf - 150) / 120 : (oldT(s.tf) - 140) / 80) : b._lnPh === "climb" ? 1 : 0;
  const idleK = (s) => "k" + Math.floor(Math.max(0, s.clock - (s.idle0 || 0)) * FPS) % 72;
  const clipF = (s, id) => s.clip && (!id || s.clip.id === id) ? Math.floor((s.clock - s.clip.t0) * FPS) : 9999;
  function pose(s) {
    if (s.clip) {
      const C0 = P1.clips[s.clip.id], f = clipF(s);
      if (f < C0.n) return [C0, "k" + f, f];
      s.clip = null;
      s.idle0 = s.clock;
    }
    return [P1.clips.idle, idleK(s), 99];
  }
  const layer = (s, l) => {
    const [C0, k] = pose(s);
    spr(C0[l], k);
  };
  async function play(b, id) {
    const s = ST(b);
    await load("c_" + id);
    if (inB() !== b) return;
    const from = s.clip ? null : idleK(s);
    s.clip = { id, t0: s.clock, from };
  }
  const water = (b, key, o) => {
    const s = ST(b);
    s.waters.push(Object.assign({ key, t0: s.clock, rate: 1 }, o));
  };
  const waterHit = (key, rate) => (WT[key].hit - 1) / (FPS * rate);
  function drawWaters(s, L) {
    for (let i = s.waters.length - 1; i >= 0; i--) {
      const q = s.waters[i], S0 = WT[q.key], f = Math.floor((s.clock - q.t0) * FPS * q.rate);
      if (f < 0) continue;
      const end = q.end || S0.n;
      if (f >= end) {
        if (L === "front") s.waters.splice(i, 1);
        continue;
      }
      if (!q.at) {
        spr(S0[L], "k" + f);
        continue;
      }
      ctx.save();
      ctx.globalAlpha *= Math.min(1, f / 3, (end - f) / 4);
      ctx.translate(q.at[0], q.at[1]);
      ctx.scale(q.sc, q.sc);
      ctx.translate(-q.from[0], -q.from[1]);
      spr(S0[L], "k" + f);
      ctx.restore();
    }
  }
  const fxAdd = (b, o) => {
    const s = ST(b);
    o.t0 = s.clock + (o.delay || 0);
    s.fx.push(o);
    return o;
  };
  function drawFxQ(b, s) {
    for (let i = s.fx.length - 1; i >= 0; i--) {
      const q = s.fx[i], t = s.clock - q.t0;
      if (t < 0) continue;
      if (q.k === "gather") {
        const f = Math.floor(t * FPS);
        if (f >= (q.n || 24)) {
          s.fx.splice(i, 1);
          continue;
        }
        const im = r7("f2s", f % 24 + 1);
        if (im) add(() => {
          const w = q.size;
          ctx.globalAlpha = q.a || 1;
          ctx.drawImage(im, q.x - w / 2, q.y - w / 2, w, w);
          ctx.drawImage(im, q.x - w * 0.32, q.y - w * 0.32, w * 0.64, w * 0.64);
        });
      } else if (q.k === "drain") {
        const f = Math.floor(t * FPS);
        if (f >= 24) {
          s.fx.splice(i, 1);
          continue;
        }
        const im = r7("f2s", f + 1);
        if (im) {
          const [cx, cy] = chest(q.P);
          add(() => {
            ctx.globalAlpha = 0.95;
            ctx.drawImage(im, cx - 80, cy - 80, 160, 160);
          });
        }
      } else if (q.k === "splash") {
        const f = Math.floor(t * 12), np = P1.splash.np;
        if (f >= np) {
          s.fx.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.translate(q.x, q.y);
        ctx.scale(q.s, q.s);
        ctx.translate(-210, -181);
        ctx.globalAlpha *= f > np - 6 ? (np - f) / 6 : 1;
        spr(P1.splash, "p" + f);
        ctx.restore();
      }
    }
  }
  function loopDragon(b, s, dx, alpha) {
    const L = M.loop, i = s.li | 0, o = M.orb[i];
    const big = s.wipe, orb = () => {
      const im = img("pearl.webp");
      if (!im.ok) return;
      const k = CFG.fin.pearl, w = 64 * k;
      ctx.drawImage(im.im, o[0] + dx - 32 * k, o[1] - 32 * k, w, w);
    };
    ctx.save();
    ctx.globalAlpha = alpha;
    ring(b, false);
    spr(L, "b" + i, dx, 0);
    if (big && o[3]) orb();
    spr(L, "ext", 0, -120);
    spr(L, "pole", 0, 0);
    spr(L, "f" + i, dx, 0);
    if (!o[3]) add(() => {
      const f = L.f.halo;
      if (!f) return;
      const pg = img(L.pages[f[0]]);
      if (!pg.ok) return;
      const [, px, py, w, h, x0, y0, sc] = f;
      ctx.drawImage(pg.im, px, py, w, h, o[0] + dx + x0 / sc - 640, o[1] + y0 / sc - 360, w / sc, h / sc);
    });
    if (big && !o[3]) {
      orb();
      add(() => {
        const f = L.f.halo;
        if (!f) return;
        const pg = img(L.pages[f[0]]);
        if (!pg.ok) return;
        const [, px, py, w, h, , , sc] = f, k = 1.7 + 0.12 * Math.sin(s.clock * 5);
        ctx.drawImage(pg.im, px, py, w, h, o[0] + dx - w / sc * k / 2, o[1] - h / sc * k / 2, w / sc * k, h / sc * k);
      });
    }
    ctx.restore();
  }
  function joinName(s) {
    const f = s.tf;
    if (s.mode === "tail") return ["join", f < 14 ? "R" + f : "Q" + (f - 14)];
    const n = aLen(s.mv);
    if (f < 10) return ["join", "H" + f];
    if (f < 18) return ["join", "B" + (f - 10)];
    if (f < 18 + n) return ["mv", "A" + aIdx(s.mv, f - 18)];
    if (f < 32 + n) return ["join", "R" + (f - 18 - n)];
    return ["join", "Q" + (f - 32 - n)];
  }
  const riseY = (t) => {
    const u = Math.max(0, Math.min(1, (t - 24) / 39)), n = 4, k = Math.min(n - 1, Math.floor(u * n)), v = u * n - k;
    return 690 * (1 - (k + 0.2 * v + 0.8 * (1 - (1 - v) * (1 - v))) / n);
  };
  function drawClimb(b, s) {
    const bg = BG(), T0 = s.tf, t = Math.min(C.n - 1, oldT(T0));
    ctx.save();
    ctx.globalCompositeOperation = "source-over";
    if (bg.ok) ctx.drawImage(bg.im, 0, 0, W, H_);
    if (t >= 0 && C.dim[t] > 0) {
      ctx.fillStyle = `rgba(0,0,0,${C.dim[t]})`;
      ctx.fillRect(0, 0, W, H_);
    }
    const rev = floodOf(b, s);
    tide(s, false, rev);
    const dy = riseY(T0);
    drawWaters(s, "back");
    drawWaters(s, "front");
    if (T0 >= 24) inS(() => {
      ctx.save();
      ctx.beginPath();
      ctx.rect(-200, -600, 1700, 1250);
      ctx.ellipse(182, 650, 84, 23, 0, 0, Math.PI * 2);
      ctx.clip();
      spr(M.loop, "ext", 0, -120 + dy);
      spr(M.loop, "pole", 0, dy);
      spr(C.D, "cap", 0, -145 + dy);
      const wet = Math.max(0, Math.min(1, (104 - T0) / 36));
      if (wet > 0) {
        ctx.globalAlpha = wet;
        spr(DRIP, "d" + Math.floor(T0 * 0.75) % DRIP.n, 0, dy);
      }
      ctx.restore();
    });
    const go2 = sm(T0 / 24), u = S4 ? 1 : sm((T0 - 124) / 40), ox = 170 * go2, oy = -34 * go2 + (T0 < 100 ? Math.sin(T0 / 9) * 4 * go2 : 0), sw = sm((T0 - 100) / 12);
    if (sw < 1) {
      ctx.save();
      ctx.globalAlpha = 1 - sw;
      ctx.translate(ox, oy);
      if (T0 < 62) for (const l of LY) layer(s, l);
      else {
        const k = "k" + Math.min(70, 30 + T0 - 62);
        for (const l of LY) spr(P1.clips.jz[l], k);
      }
      ctx.restore();
    }
    if (S4 && T0 >= 100 && T0 < HN + 5) {
      const f = Math.min(143, T0 - 94), v = sm((f - 66) / 74), z0 = 0.45 - 0.03 * sm(f / 50), x0 = 475 - 577 * z0, y0 = 597 - 1279 * z0 + 50 * sm((f - 36) / 26), z = z0 + (0.425 - z0) * v, x = x0 + (35 - x0) * v, y = y0 + (99 - y0) * v;
      ctx.save();
      ctx.globalAlpha = sw * (T0 < HN ? 1 : 1 - (T0 - HN + 1) / 6);
      ctx.translate(x, y);
      ctx.scale(z, z);
      spr(S4.w, "wb" + f);
      spr(S4.h, "d" + f);
      spr(S4.w, "wf" + f);
      spr(S4.w, "l" + f);
      ctx.restore();
    }
    if (sw > 0 && t >= 0 && C.d[t]) {
      const z = 1.25 + (CFG.k - 1.25) * u, x = 500 + (397.6 - 500) * u, y = 608 + 35 * u;
      ctx.save();
      ctx.globalAlpha = S4 ? Math.min(1, (T0 - HN + 1) / 5) : sw;
      ctx.translate(x, y);
      ctx.scale(z, z);
      ctx.translate(-430, -640);
      spr(C.D, "d" + C.d[t]);
      ctx.restore();
    }
    ctx.restore();
  }
  function drawClimbFront(b, s) {
    const t = Math.min(C.n - 1, oldT(s.tf)), rev = floodOf(b, s);
    if (t >= 108) inS(() => add(() => spr(C.X, "l" + t)));
    tide(s, true, rev);
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.globalAlpha = 0.75;
    ctx.font = `600 20px ${FONT}`;
    textOutline("点一下跳过 ›", 1180, 196, "#cfe8ff", "#04182a", 4);
    ctx.restore();
  }
  const foot = (b, dx, sc, delay) => {
    const [x, y] = Sc([182 + dx, 668]);
    fxAdd(b, { k: "splash", x, y, s: sc, delay });
  };
  function cue(b, s, T0) {
    const t = oldT(T0);
    if (T0 === 2) {
      water(b, "xw", { rate: 0.4, end: 15, at: [182, 662], from: [540, 590], sc: 0.55 });
      wsnd("sea1", 0.8);
    } else if (T0 === 12) foot(b, 0, 0.9);
    else if (T0 === 22) {
      foot(b, -60, 1.15);
      foot(b, 60, 1, 0.08);
      S.shake = Math.max(S.shake || 0, 6);
    } else if (T0 === 24) {
      wsnd("pillar_up", 1);
      foot(b, 0, 1.3);
    } else if (T0 === 34 || T0 === 44 || T0 === 54) {
      S.shake = Math.max(S.shake || 0, 6);
      foot(b, T0 === 44 ? 50 : -40, 0.85);
    } else if (T0 === 63) {
      snd("sfx_boom", 0.8);
      wsnd("up_burst", 0.9);
      S.shake = Math.max(S.shake || 0, 14);
      foot(b, 0, 1.2);
    } else if (T0 === 66) snd("sfx_charge", 0.8);
    else if (S4 ? T0 === 112 : t === 104) wsnd("sea2", 0.7);
    else if (S4 && T0 === 138) {
      snd("sfx_water", 0.8);
      wsnd("up_burst", 0.6);
    } else if (S4 ? T0 === 200 : t === 129) {
      vo("r1436/snd/hou_bian.mp3?v=1", 0.95);
      S.shake = Math.max(S.shake || 0, 9);
    } else if (t === 168) snd("sfx_water", 0.6);
    else if (t === 205) {
      if (!b._lnSeen) say(b, "p2_open");
      b._lnSeen = 1;
      H.big("沉渊", "#9fe8ff", 76);
    }
  }
  const H_ = 720, sm = (x) => {
    x = Math.max(0, Math.min(1, x));
    return x * x * (3 - 2 * x);
  };
  function burst(s) {
    const [C0, k] = pose(s), P = s.hitP;
    if (!s.clip || s.clip.id !== "yr" || !P || !C0.burst) return;
    const [ax, ay] = C0.burstAt;
    ctx.save();
    ctx.translate(P.x, P.y - 100);
    ctx.scale(0.85, 0.85);
    ctx.translate(-(ax - 20), -(ay - 113));
    spr(C0.burst, k);
    ctx.restore();
  }
  function drawBack(b) {
    const s = ST(b);
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = "source-over";
    try {
      if (b._lnPh === 1) {
        const bg2 = BG();
        if (bg2.ok) ctx.drawImage(bg2.im, 0, 0, W, H_);
        layer(s, "back");
        drawWaters(s, "back");
        return;
      }
      if (s.mode === "climb") return drawClimb(b, s);
      if (s.s3 && s.s3.in >= CFG.s3.cut) return draw3(b, s);
      const bg = BG(), a = aFrame(s);
      if (bg.ok) ctx.drawImage(bg.im, 0, 0, W, H_);
      let dim = 0;
      if (s.mode === "turn") {
        const f = s.tf, n = aLen(s.mv);
        dim = a ? a.dim : f < 10 ? 0.1 * sm(f / 9) : f < 18 ? 0.12 : f < 32 + n ? 0.1 * (1 - (f - 18 - n) / 13) : 0;
      }
      s.dim = dim;
      const td = 1 - (1 - dim) * (1 - Math.min(0.8, b.dim || 0)) * (1 - (s.wipe ? CFG.fin.dim : 0));
      if (td > 0) {
        ctx.fillStyle = `rgba(0,0,0,${td})`;
        ctx.fillRect(0, 0, W, H_);
      }
      const rev = floodOf(b, s);
      ctx.save();
      if (dim > 0.03) ctx.filter = `brightness(${(1 - 0.4 * dim).toFixed(2)})`;
      tide(s, false, rev);
      ctx.restore();
      drawWaters(s, "back");
      if (a && s.mv !== "hc") {
        const [dx] = shift(s);
        spr(M[s.mv].fx, "wb" + (s.tf - 18), dx, 0);
      }
      const t = now();
      let al = 1;
      if (s.dead != null) al = Math.max(0, 1 - (t - s.dead) / 1.6);
      const big = t - s.big, hurt = t - s.hurt, amp = big < 0.5 ? 10 * (1 - big / 0.5) : hurt < 0.3 ? 4 * (1 - hurt / 0.3) : 0, hx = amp ? Math.sin(t * 75) * amp : 0;
      if (al > 0) inS(() => {
        if (s.mode !== "turn" && s.mode !== "tail") {
          loopDragon(b, s, hx, al);
          const fl = big < 0.3 ? 0.6 * (1 - big / 0.3) : hurt < 0.18 ? 0.4 * (1 - hurt / 0.18) : 0;
          if (fl > 0) add(() => {
            ctx.globalAlpha = fl * al;
            spr(M.loop, "b" + (s.li | 0), hx, 0);
            spr(M.loop, "f" + (s.li | 0), hx, 0);
          });
        } else {
          const [sh, name] = joinName(s), S0 = sh === "mv" ? M[s.mv].dragon : M.join;
          ctx.globalAlpha = al;
          ring(b, false);
          ctx.save();
          if (dim > 5e-3) ctx.filter = `brightness(${(1 - 0.35 * dim).toFixed(3)})`;
          spr(M.loop, "ext", 0, -120);
          ctx.restore();
          spr(S0, name, hx, 0);
          if (sh === "join") add(() => spr(S0, "g" + name));
        }
        ring(b, true);
      });
    } finally {
      ctx.restore();
    }
  }
  function shift(s) {
    if (s.mv !== "lz" || !s.tgt) return [0, 0];
    return [s.tgt.x - CFG.smash[0], (s.tgt.y - CFG.smash[1]) * 0.5];
  }
  function beam(s, draw) {
    const P = s.tgt, [mx, my] = CFG.mouth, [bx, by] = CFG.burst, [sx, sy] = Sc(CFG.mouth);
    if (!P) return inS(draw);
    const [tx, ty] = chest(P), a0 = Math.atan2(by - my, bx - mx), a1 = Math.atan2(ty - sy, tx - sx), k = Math.hypot(tx - sx, ty - sy) / Math.hypot(bx - mx, by - my);
    ctx.save();
    ctx.translate(sx, sy);
    ctx.rotate(a1);
    ctx.scale(k, CFG.k);
    ctx.rotate(-a0);
    ctx.translate(-mx, -my);
    draw();
    ctx.restore();
  }
  function pearl(s, a, draw) {
    const P = s.tgt, E = M.lz.E;
    if (!P) return inS(draw);
    const p = a.c || E, k = a.c ? a.s : 1, Tg = chest(P), sp = Sc(p), sE = Sc(E), z = CFG.k + (1 - CFG.k) * k;
    ctx.save();
    ctx.translate(sp[0] + k * (Tg[0] - sE[0]), sp[1] + k * (Tg[1] - sE[1]));
    ctx.scale(z, z);
    ctx.translate(-p[0], -p[1]);
    draw();
    ctx.restore();
  }
  const load3 = () => Promise.all([load("s3c"), load("s3a"), img("t3_qz.webp").p, img("t3_hz.webp").p]);
  function step3(b, s) {
    const q = s.s3;
    q.in++;
    if (s.tm) {
      const m = s.tm, n = m.f + 1, pg = Math.min(4, n / 28 | 0);
      if (n < 131 && !img(S4.b.pages[pg]).ok) return;
      m.f = n;
      if (n % 28 === 0 && pg) delete IM[S4.b.pages[pg - 1]];
      if (n % 28 === 2 && pg < 4) img(S4.b.pages[pg + 1]);
      const c = CUE_TM[n];
      if (c) c();
      return;
    }
    if (q.in < CFG.s3.cut) {
      s.li = (s.li + 1) % 72;
      return;
    }
    if (b._lnFin && (q.h ^= 1)) return;
    if (q.m === "a") {
      if (++q.k >= 48) {
        q.m = "c";
        q.k = 0;
        q.done = 1;
      }
      return;
    }
    q.k += q.want ? 2 : 1;
    if (q.k >= 60) {
      if (q.want) {
        q.m = "a";
        q.want = 0;
        q.done = 0;
      }
      q.k = 0;
    }
  }
  const CUE_TM = { 2: () => {
    vo("r1436/snd/hou_kuang.mp3?v=1", 1);
    S.shake = 8;
  }, 30: () => {
    wsnd("sea2", 1);
    S.shake = 6;
  }, 44: () => {
    wsnd("up_burst", 1);
    S.shake = 9;
  }, 60: () => {
    S.shake = 7;
  }, 80: () => snd("sfx_charge", 1), 108: () => snd("sfx_swing", 1), 115: () => {
    snd("sfx_boom", 1);
    wsnd("pillar_up", 1);
    S.shake = 22;
  }, 120: () => {
    wsnd("sea3", 1);
    S.shake = 18;
  }, 128: () => {
    snd("sfx_boom", 1);
    S.shake = 16;
  } };
  const st3 = (im, dy) => {
    if (im.ok) ctx.drawImage(im.im, 0, dy || 0, W, H_);
  };
  function set3(q) {
    return q.m === "a" ? [S3.la, S3.wa, S3.oa] : [S3.lc, S3.wc, S3.oc];
  }
  function amp3(s) {
    const t = now(), big = t - s.big, hurt = t - s.hurt;
    return big < 0.5 ? 10 * (1 - big / 0.5) * Math.sin(t * 75) : hurt < 0.3 ? 4 * (1 - hurt / 0.3) * Math.sin(t * 75) : 0;
  }
  const al3 = (s) => {
    let a = s.dead != null ? Math.max(0, 1 - (now() - s.dead) / 1.6) : 1;
    return a * sm((s.s3.in - CFG.s3.cut - 26) / 16);
  };
  function draw3(b, s) {
    if (s.tm && s.tm.f >= 6) {
      spr(S4.b, "k" + Math.min(130, s.tm.f));
      return;
    }
    draw3a(b, s);
    if (s.tm) {
      ctx.save();
      ctx.globalAlpha = (s.tm.f + 1) / 7;
      spr(S4.b, "k" + s.tm.f);
      ctx.restore();
    }
  }
  function draw3a(b, s) {
    const q = s.s3, [A, Wt, O] = set3(q), bg = BG(), u = q.in - CFG.s3.cut, k = q.k, hx = amp3(s);
    if (bg.ok) ctx.drawImage(bg.im, 0, 0, W, H_);
    const dim = 1 - (1 - Math.min(0.8, b.dim || 0)) * (1 - (s.wipe ? CFG.fin.dim : 0));
    if (dim > 0) {
      ctx.fillStyle = `rgba(0,0,0,${dim})`;
      ctx.fillRect(0, 0, W, H_);
    }
    s.dim = 0;
    tide(s, false, floodOf(b, s));
    drawWaters(s, "back");
    {
      const v = sm((u - 14) / 24), [ox, oy] = CFG.s3.orb, z = (0.35 + 0.65 * v) * (s.wipe ? 1.25 : 1);
      if (v > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(1, v * 2) * (b._lnFin ? 0.5 : 1);
        ctx.translate(ox, oy + 260 * (1 - v));
        ctx.scale(z, z);
        ctx.translate(-ox, -oy);
        spr(O, "o" + (k & ~1));
        ctx.restore();
      }
    }
    const a = al3(s);
    const lay = (l) => {
      ctx.save();
      ctx.globalAlpha = a;
      spr(A, l + k, hx, 0);
      const hu = now() - s.hurt;
      if (hu < 0.18) add(() => {
        ctx.globalAlpha = 0.35 * (1 - hu / 0.18) * a;
        spr(A, l + k, hx, 0);
      });
      ctx.restore();
    };
    ctx.save();
    ctx.globalAlpha = a;
    spr(Wt, "w" + k);
    ctx.restore();
    lay("b");
    {
      const g = 1 - sm(u / 26);
      ctx.save();
      if (g > 0) {
        ctx.beginPath();
        ctx.rect(0, 0, W, 484);
        ctx.clip();
      }
      st3(img("t3_hz.webp"), 420 * g);
      ctx.restore();
    }
    lay("m");
    ring(b, false, 418, 520, 470);
    st3(img("t3_qz.webp"));
    ring(b, true, 418, 520, 470);
  }
  function front3(b, s) {
    if (s.tm) {
      if (s.tm.f < 150) spr(S4.f, "k" + s.tm.f);
      if (s.tm.f >= 149) {
        ctx.save();
        ctx.fillStyle = "#01060c";
        ctx.fillRect(0, 0, W, H_);
        ctx.restore();
      }
      return;
    }
    const q = s.s3, [A] = set3(q), a = al3(s), hx = amp3(s);
    ctx.save();
    ctx.globalAlpha = a;
    spr(A, "f" + q.k, hx, 0);
    ctx.restore();
    tide(s, true, floodOf(b, s));
    if (s.bolt) {
      const f = Math.floor((s.clock - s.bolt.t0) * FPS);
      if (f < M.ld.seq.length) {
        const P = s.bolt.P, [mx, my] = CFG.mouth, [bx, by] = CFG.burst, [sx, sy] = CFG.s3.orb, [tx, ty] = chest(P);
        add(() => {
          const a0 = Math.atan2(by - my, bx - mx), a1 = Math.atan2(ty - sy, tx - sx), z = Math.hypot(tx - sx, ty - sy) / Math.hypot(bx - mx, by - my);
          ctx.translate(sx, sy);
          ctx.rotate(a1);
          ctx.scale(z, 1);
          ctx.rotate(-a0);
          ctx.translate(-mx, -my);
          spr(M.ld.fx, "l" + f);
        });
      }
    }
    drawWaters(s, "front");
    drawFxQ(b, s);
    veil3(s);
    if (s.drown != null) {
      ctx.save();
      ctx.fillStyle = `rgba(6,40,70,${0.55 * swell(s)})`;
      ctx.fillRect(0, 0, W, H_);
      ctx.restore();
    }
  }
  function veil3(s) {
    const d = s.s3.in - CFG.s3.cut, a = d < 0 ? sm((d + 10) / 10) : 1 - sm(d / 14);
    if (a <= 0) return;
    ctx.save();
    const g = ctx.createRadialGradient(425, 330, 40, 640, 360, 900);
    g.addColorStop(0, "#f2fdff");
    g.addColorStop(0.45, "#a9e2f6");
    g.addColorStop(1, "#2f7fb0");
    ctx.globalAlpha = a;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, H_);
    ctx.restore();
  }
  function hit3(b) {
    const e = jy(b), h = CFG.s3.hit;
    if (e) {
      e.x = h.x;
      e.y = h.y;
      e.h = h.h;
      e.w = h.w;
    }
  }
  async function enter3(b) {
    const s = ST(b);
    await Promise.all([load3(), load("w_xw")]);
    if (inB() !== b) return;
    s.s3 = { k: 0, m: "c", in: 0, want: 0, done: 0, h: 0 };
    vo("r1436/snd/hou_bian.mp3?v=1", 0.95);
    wsnd("sea2", 0.9);
    S.shake = 10;
    water(b, "xw", { rate: 1.6, end: 44 });
    if (!await until(b, () => s.s3.in >= CFG.s3.cut)) return;
    hit3(b);
    snd("sfx_boom", 0.9);
    wsnd("pillar_up", 1);
    S.shake = 14;
    for (const [x, y, z, w] of [[183, 470, 1, 0], [662, 458, 0.95, 0.1], [150, 474, 0.8, 0.35], [690, 460, 0.8, 0.5], [183, 470, 1.1, 0.9], [662, 458, 1, 1]]) fxAdd(b, { k: "splash", x, y, s: z, delay: w });
    await until(b, () => s.s3.in >= CFG.s3.end);
  }
  async function turn3(e, b) {
    const s = ST(b), hs = H.heroes(b), q = s.s3, n = s.p3n++;
    s.log.push("3");
    s.moves++;
    const kind = s.force || ["hc", "cs", "ld"][n % 3];
    s.force = null;
    let took = 0;
    const cap = (b.heroes || []).reduce((x, P) => x + (P.maxmp || 0), 0);
    const orbAt = CFG.s3.orb;
    const gather = () => {
      fxAdd(b, { k: "gather", x: orbAt[0], y: orbAt[1], size: 420 });
      fxAdd(b, { k: "gather", x: orbAt[0], y: orbAt[1], size: 280, delay: 0.35 });
    };
    if (kind === "hc") {
      const R = 1.35;
      await load("w_" + HCW);
      say(b, "hc");
      H.big(CFG.hc.name, "#9fe8ff", 64);
      snd("sfx_charge", 0.8);
      gather();
      if (!await wait(b, 0.7)) return true;
      water(b, HCW, { rate: R });
      wsnd("sea2", 0.9);
      if (!await wait(b, waterHit(HCW, R))) return true;
      snd("sfx_boom", 0.9);
      wsnd("sea3", 1);
      S.shake = 14;
      b._aoe = 1;
      try {
        for (const P of H.heroes(b)) hurtHero(e, P, CFG.hc.mult);
      } finally {
        b._aoe = 0;
      }
      if (!await wait(b, 0.5)) return true;
      wsnd("up_burst", 0.9);
      fillMp(b);
      await until(b, () => !s.waters.length);
      drop("w_" + HCW);
      load("ld");
    } else if (kind === "cs") {
      const Cm = CFG.s3.cs;
      q.want = 1;
      q.done = 0;
      if (!await until(b, () => q.m === "a")) return true;
      H.big(Cm.name, "#9fe8ff", 64);
      snd("sfx_charge", 0.8);
      wsnd("sea1", 0.7);
      const at = (f) => until(b, () => q.m !== "a" || q.k >= f);
      await at(14);
      snd("sfx_swing", 0.8);
      await at(22);
      vo("r1436/snd/hou_kuang.mp3?v=1", 0.9);
      const L = H.heroes(b).slice().sort((x, y) => x.x - y.x);
      for (let i = 0; i < L.length; i++) {
        if (!await at(Cm.hits[Math.min(i, 2)])) return true;
        const P = L[i];
        b._aoe = 1;
        try {
          splash(b, P, 0.7);
          snd("sfx_claw", 0.9);
          if (!i) {
            snd("sfx_boom", 0.9);
            wsnd("up_burst", 0.9);
          }
          S.shake = Math.max(S.shake || 0, 12);
          hurtHero(e, P, Cm.mult);
          took += drain(b, P, Cm.drain);
        } finally {
          b._aoe = 0;
        }
      }
      await until(b, () => q.done);
    } else {
      const Cm = CFG.ld;
      await load("ld");
      const P = hs.slice().sort((a, c) => c.mp - a.mp)[0];
      say(b, "ld");
      H.big(Cm.name, "#9fe8ff", 64);
      snd("sfx_charge", 0.8);
      gather();
      if (!await wait(b, 0.55)) return true;
      s.bolt = { t0: s.clock, P };
      const bf = (f) => until(b, () => (s.clock - s.bolt.t0) * FPS >= f);
      const Ht = M.ld.hit;
      for (let i = 0; i < Ht.length; i++) {
        if (!await bf(Ht[i])) return true;
        if (i === 0) wsnd("up_burst", 0.5);
        snd("sfx_thunder", i === 2 ? 1 : 0.7);
        if (i === 0) splash(b, P, 0.5);
        S.shake = Math.max(S.shake || 0, 7);
        hurtHero(e, P, Cm.mult * Cm.split[i]);
        if (i === 0) took += drain(b, P, Cm.drain);
      }
      await bf(M.ld.seq.length);
      s.bolt = null;
      drop("ld");
      load("w_" + HCW);
    }
    if (took && cap && window.R716) {
      const n0 = bars(b);
      R716.addPct(b, took / cap * 100);
      if (bars(b) > n0) snd("sfx_star", 0.7);
    }
    await sleep(150);
    return true;
  }
  function drawFront(b) {
    const s = ST(b), a = aFrame(s), t = now();
    if (b._lnPh === 1) {
      layer(s, "front");
      burst(s);
      drawWaters(s, "front");
      drawFxQ(b, s);
      return;
    }
    if (s.mode === "climb") {
      drawClimbFront(b, s);
      return drawFxQ(b, s);
    }
    if (s.s3 && s.s3.in >= CFG.s3.cut) return front3(b, s);
    const rev = floodOf(b, s);
    ctx.save();
    if (s.dim > 0.03) ctx.filter = `brightness(${(1 - 0.25 * s.dim).toFixed(2)})`;
    tide(s, true, rev);
    ctx.restore();
    if (a && s.mv !== "hc") {
      const q = s.tf - 18, F = M[s.mv].fx, [dx] = shift(s);
      ctx.save();
      spr(F, "wf" + q, dx, 0);
      ctx.restore();
      add(() => {
        if (s.mv === "ld") {
          inS(() => spr(F, "o" + q));
          beam(s, () => spr(F, "l" + q));
        } else pearl(s, a, () => spr(F, "l" + q));
      });
    }
    drawWaters(s, "front");
    drawFxQ(b, s);
    const big = t - s.big, HU = M.hurt, k = Math.floor(big * FPS);
    if (k >= 0 && k < HU.n) {
      const h = CFG.hit0, ox = h.x + 10 - HU.at[0], oy = h.y - h.h * 0.65 - HU.at[1];
      inS(() => {
        spr(HU, "k" + k, ox, oy);
        add(() => spr(HU, "g" + k, ox, oy));
      });
    }
    if (s.s3) veil3(s);
    if (s.drown != null) {
      ctx.save();
      ctx.fillStyle = `rgba(6,40,70,${0.55 * swell(s)})`;
      ctx.fillRect(0, 0, W, H_);
      ctx.restore();
    }
  }
  drawFx = /* @__PURE__ */ ((orig) => function(layer2) {
    const b = inB(), L = layer2 || 0, e = live(b);
    if (e && L === 0) {
      try {
        tick(b);
        drawBack(b);
      } catch (er) {
        console.warn("R1436", er);
      }
    }
    const r = orig.apply(this, arguments);
    if (e && L === 1) {
      try {
        drawFront(b);
      } catch (er) {
        console.warn("R1436", er);
      }
    }
    return r;
  })(drawFx);
  function drawHuman(b, u) {
    const s = ST(b), P = CFG.p1, [C0, k, f] = pose(s), cl = s.clip;
    ctx.save();
    ctx.translate(u.x + (u.ox || 0) - P.pos[0], u.y + (u.oy || 0) - P.pos[1]);
    if (!u.alive) ctx.globalAlpha = 0.3;
    const A = ctx.globalAlpha;
    if (cl && cl.from && f < 4) {
      spr(P1.clips.idle.body, cl.from);
      spr(P1.clips.idle.pearl, cl.from);
      ctx.globalAlpha = A * (f + 1) / 5;
    }
    spr(C0.body, k);
    spr(C0.pearl, k);
    if (u.hurt > 0) add(() => {
      ctx.globalAlpha = u.hurt * 0.4;
      spr(C0.body, k);
    });
    ctx.restore();
  }
  drawUnit = /* @__PURE__ */ ((orig) => function(u) {
    const b = inB();
    if (!b || !u || !live(b)) return orig.apply(this, arguments);
    if (u === jy(b)) {
      if (b._lnPh === 1) {
        try {
          drawHuman(b, u);
        } catch (e) {
          console.warn("R1436", e);
        }
      }
      return;
    }
    if (u.side !== "hero") return orig.apply(this, arguments);
    {
      const m = ST(b).tm;
      if (m) {
        if (m.f >= 129) return;
        const k = m.f < 42 ? 0 : m.f < 96 ? Math.sin((m.f - 42) / 54 * Math.PI) : m.f >= 121 ? -(m.f - 120) : 0;
        ctx.save();
        const cx = u.x, cy = u.y;
        if (k > 0) {
          ctx.translate(-10 * k, -3 * k);
          ctx.translate(cx, cy);
          ctx.rotate(-0.035 * k);
          ctx.translate(-cx, -cy);
        } else if (k < 0) {
          ctx.translate(16 * -k, 2 * k);
          ctx.translate(cx, cy);
          ctx.rotate(0.03 * -k);
          ctx.translate(-cx, -cy);
        }
        const br = m.f < 82 ? 1 : m.f < 116 ? 1 - 0.5 * sm((m.f - 82) / 14) : 1;
        if (br < 1) ctx.filter = `brightness(${br.toFixed(2)})`;
        try {
          return orig.apply(this, arguments);
        } finally {
          ctx.restore();
        }
      }
    }
    const s = ST(b), a = b._lnPh === 2 ? aFrame(s) : null;
    ctx.save();
    const a2 = a && s.mv === "hc" ? s.hitTf >= 0 && s.tf >= s.hitTf ? M.hc.seq[Math.min(M.hc.seq.length - 1, 45 + s.tf - s.hitTf)] : null : a;
    if (a2 && (s.mv !== "ld" || s.tgt === u)) ctx.translate(a2.kb, -2 * a2.st);
    if (b._lnPh === 2 && s.dim > 0.02) ctx.filter = `brightness(${(1 - 0.5 * s.dim).toFixed(2)})`;
    try {
      return orig.apply(this, arguments);
    } finally {
      ctx.restore();
    }
  })(drawUnit);
  const mine = () => {
    const b = inB();
    return !!(live(b) && b._lnPh !== 1);
  };
  if (window.R482_TWBAR && window.R482_BAR_AT) {
    const f0 = window.R482_TWBAR;
    const f = function() {
      if (!mine()) return f0.apply(this, arguments);
      const A = R482_BAR_AT();
      ctx.save();
      ctx.translate(CFG.barPos[0] - A.x, CFG.barPos[1] - A.y);
      try {
        return f0.apply(this, arguments);
      } finally {
        ctx.restore();
      }
    };
    f.__r1223 = f0.__r1223;
    window.R482_TWBAR = f;
  }
  function mpLine(b) {
    if (b._lnPh !== 2 || !(b._lnN >= 2)) return;
    const s = ST(b), n = b._lnN, p = mpPct(b);
    const fin = b._lnFin, t = `全队灵力 ${p}%　${n === 2 ? "结算要在 40%～70%" : fin ? "她已力竭，打倒她" : "结算要低于 10%，不然团灭"}`;
    ctx.save();
    ctx.font = `600 20px ${FONT}`;
    const w = ctx.measureText(t).width + 44, x = 876 - w / 2, y = 140;
    panel(x, y, w, 34);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    textOutline(t, 876, y + 18, fin ? "#ffd9a0" : okNow(b) ? "#b8ffcf" : "#ffc2a8", "#1a1008", 4);
    ctx.restore();
  }
  drawBattleHud = /* @__PURE__ */ ((orig) => function() {
    {
      const b = inB();
      if (b && b._ln && b._ln.tm && b._ln.tm.f > 24) return;
    }
    const r = orig.apply(this, arguments);
    try {
      const b = inB();
      if (live(b)) {
        const n = bars(b);
        if (n && b._lnPh !== 1) {
          const A = window.R482_BAR_AT ? R482_BAR_AT() : { x: 8, y: 54, s: 0.45 };
          ctx.save();
          ctx.font = `600 24px ${FONT}`;
          ctx.textAlign = "left";
          ctx.textBaseline = "middle";
          textOutline("潮珠 ×" + n, CFG.barPos[0] + 1040 * A.s + 14, CFG.barPos[1] + 62 * A.s + 2, "#bfefff", "#04202c", 5);
          ctx.restore();
        }
        mpLine(b);
        drawSub(b);
      }
    } catch (e) {
    }
    return r;
  })(drawBattleHud);
  applyDamage = /* @__PURE__ */ ((orig) => function(t, d, crit, opts) {
    const hp0 = t && t.hp;
    const r = orig.apply(this, arguments);
    try {
      if (t && t._lnP2) {
        const lost = hp0 - t.hp;
        if (lost > 0) {
          const s = ST(inB());
          s.hurt = now();
          if (lost >= t.maxhp * CFG.bigHit) {
            s.big = now();
            S.shake = Math.max(S.shake || 0, 8);
          }
        }
      }
    } catch (e) {
    }
    return r;
  })(applyDamage);
  const alive2 = (b) => inB() === b && b.state !== "end";
  const until = async (b, f) => {
    while (alive2(b) && !f()) await sleep(12);
    return alive2(b);
  };
  const wait = async (b, sec) => {
    const s = ST(b), t = s.clock + sec;
    return until(b, () => s.clock >= t);
  };
  function drain(b, P, rate) {
    const m = Math.floor((P.mp || 0) * rate);
    if (m > 0) {
      P.mp -= m;
      floatText(P.x + 34, P.y - (P.h || 240) - 4, "灵力 −" + m, "#7fd4ff", 34);
      fxAdd(b, { k: "drain", P });
    }
    return Math.max(0, m);
  }
  function hurtHero(e, P, mult, rate) {
    if (!P.alive) return;
    let { d, crit } = dmgCalc(e, P, mult, rate == null ? 0.05 : rate);
    d = Math.round(d * H.guard(P));
    applyDamage(P, d, crit);
    particleBurst(P.x, P.y - (P.h || 240) * 0.5, 16, ["#dff6ff", "#59c8ff", "#fff"], 360, 0.5, 6);
  }
  const splash = (b, P, sc, delay) => fxAdd(b, { k: "splash", x: P.x, y: P.y + 8, s: sc, delay });
  const snd = (n, v) => {
    try {
      playSnd(n, v);
    } catch (e) {
    }
  };
  const started = (b) => {
    b._lnT0 = 1;
  };
  async function yueren(e, b, P) {
    const s = ST(b);
    s.hitP = P;
    await play(b, "yr");
    const C0 = P1.clips.yr, at = (f) => until(b, () => clipF(s, "yr") >= f);
    say(b, "yueren");
    H.big("月刃", "#bfe8ff", 64);
    snd("sfx_charge", 0.7);
    if (!await at((C0.release || 41) - 1)) return;
    snd("sfx_swing", 0.9);
    if (!await at(C0.hits[0] - 1)) return;
    snd("sfx_claw");
    snd("sfx_water", 0.8);
    S.shake = Math.max(S.shake || 0, 7);
    hurtHero(e, P, CFG.p1.yr, 0.08);
    s.moves++;
    await at(C0.n);
    drop("c_yr");
  }
  async function juzhu(e, b) {
    const s = ST(b);
    await play(b, "jz");
    const C0 = P1.clips.jz, at = (f) => until(b, () => clipF(s, "jz") >= f);
    e._charge = SYS.charge;
    s.charging = true;
    say(b, "juzhu");
    H.big("举珠", "#bfe8ff", 64);
    toast(SYS.charge, 3200);
    snd("sfx_charge", 0.9);
    load("c_cx");
    if (!await at(34)) return;
    snd("sfx_water", 0.7);
    if (!await at(69)) return;
    snd("sfx_star", 0.9);
    S.shake = 6;
    s.moves++;
    await at(C0.n);
    drop("c_jz");
  }
  async function chaoxi(e, b) {
    const s = ST(b);
    e._charge = null;
    s.charging = false;
    await load("w_dl");
    await play(b, "cx");
    const C0 = P1.clips.cx, at = (f) => until(b, () => clipF(s, "cx") >= f);
    if (s.clip) s.clip.t0 -= 52 / FPS;
    say(b, "chaoxi");
    H.big("潮汐", "#9fe6ff", 70);
    snd("sfx_charge", 0.8);
    if (!await at(59)) return;
    water(b, "dl", { rate: 1.6 });
    wsnd("sea1", 0.9);
    S.shake = 6;
    if (!await wait(b, waterHit("dl", 1.6))) return;
    snd("sfx_boom", 0.9);
    wsnd("up_burst", 1);
    S.shake = 16;
    b._aoe = 1;
    try {
      for (const P of H.heroes(b)) hurtHero(e, P, CFG.p1.cx);
    } finally {
      b._aoe = 0;
    }
    s.moves++;
    await until(b, () => !s.waters.length && clipF(s, "cx") >= C0.n);
    drop("c_cx");
    drop("w_dl");
  }
  async function p1Turn(e, b) {
    const hs = H.heroes(b);
    if (!hs.length) return true;
    started(b);
    const n = e._p1n || 0;
    e._p1n = n + 1;
    if (n % 4 === 2) await juzhu(e, b);
    else if (n % 4 === 3 && e._charge) await chaoxi(e, b);
    else await yueren(e, b, rnd(hs));
    load(e._p1n % 4 === 2 ? "c_jz" : e._p1n % 4 === 3 ? "c_cx" : "c_yr");
    await sleep(200);
    return true;
  }
  function nextMove(s) {
    const b = inB();
    if (b && b._lnN === 3) {
      const n = s.p3n;
      if (n % 3 === 0) return "hc";
      return n % 3 === 1 ? "ld" : "lz";
    }
    if (s.log.length < CFG.order.length) return CFG.order[s.log.length];
    return rnd(MV.filter((k) => k !== s.log[s.log.length - 1]));
  }
  function fillMp(b) {
    let got = 0;
    for (const P of H.heroes(b)) {
      const m = Math.floor((P.maxmp || 0) - (P.mp || 0));
      if (m > 0) {
        P.mp += m;
        got += m;
        floatText(P.x + 34, P.y - (P.h || 240) - 4, "灵力 +" + m, "#ffe9a0", 34);
        fxAdd(b, { k: "drain", P });
      }
    }
    if (got) toast(SYS.fill, 3200);
  }
  async function myTurn(e, b) {
    const s = ST(b), hs = H.heroes(b);
    if (!hs.length) return true;
    started(b);
    if (!await until(b, () => s.clock >= s.holdUntil)) return true;
    note(b);
    if (s.s3) return turn3(e, b);
    const mv = s.force || nextMove(s);
    s.force = null;
    const Cm = CFG[mv];
    await load(mv);
    if (mv === "hc") await load("w_" + HCW);
    if (!await until(b, () => s.mode === "loop")) return true;
    s.tgt = mv === "ld" ? hs.slice().sort((a, c) => c.mp - a.mp)[0] : mv === "lz" ? rnd(hs) : null;
    s.mv = mv;
    s.mode = "rush";
    s.log.push(mv);
    const filling = b._lnN === 3 && mv === "hc";
    if (b._lnN === 3) s.p3n++;
    if (!await until(b, () => s.mode === "turn")) return true;
    say(b, mv);
    H.big(Cm.name, "#9fe8ff", 64);
    snd("sfx_charge", 0.8);
    s.moves++;
    {
      const [ox, oy] = Sc([M.orb[0][0], M.orb[0][1]]);
      fxAdd(b, { k: "gather", x: ox, y: oy, size: 280 });
      fxAdd(b, { k: "gather", x: ox, y: oy, size: 190, delay: 0.35 });
    }
    const at = (f) => until(b, () => s.mode !== "turn" || s.tf >= f);
    await at(10);
    snd("sfx_water", 0.7);
    let took = 0;
    const cap = (b.heroes || []).reduce((q, P) => q + (P.maxmp || 0), 0);
    let hits = M[mv].hit;
    s.hitTf = -1;
    if (mv === "hc") {
      const R = 1.35;
      if (!await at(18 + 8)) return true;
      water(b, HCW, { rate: R });
      wsnd("sea2", 0.9);
      hits = [8 + Math.round(waterHit(HCW, R) * FPS)];
    }
    for (let i = 0; i < hits.length; i++) {
      if (!await at(18 + hits[i])) return true;
      b._aoe = mv === "ld" ? 0 : 1;
      try {
        if (mv === "ld") {
          if (i === 0) wsnd("up_burst", 0.5);
          snd("sfx_thunder", i === 2 ? 1 : 0.7);
          const P = s.tgt;
          if (i === 0) splash(b, P, 0.5);
          hurtHero(e, P, Cm.mult * Cm.split[i]);
          if (i === 0) took += drain(b, P, Cm.drain);
        } else if (mv === "lz") {
          snd("sfx_boom", 0.9);
          wsnd("up_burst", 0.9);
          for (const P of H.heroes(b)) {
            const mid = P === s.tgt;
            splash(b, P, mid ? 0.75 : 0.42, mid ? 0 : 0.15);
            hurtHero(e, P, mid ? Cm.mult : Cm.side);
            took += drain(b, P, mid ? Cm.drain : Cm.sideDrain);
          }
        } else {
          s.hitTf = s.tf;
          snd("sfx_boom", 0.9);
          wsnd("sea3", 1);
          S.shake = 14;
          for (const P of H.heroes(b)) hurtHero(e, P, Cm.mult);
        }
      } finally {
        b._aoe = 0;
      }
    }
    if (mv === "hc") {
      if (!await wait(b, 0.5)) return true;
      wsnd("up_burst", 0.9);
      S.shake = 11;
      if (filling) fillMp(b);
      else for (const P of H.heroes(b)) took += drain(b, P, Cm.drain);
    }
    if (took && cap && window.R716) {
      const n0 = bars(b);
      R716.addPct(b, took / cap * 100);
      if (bars(b) > n0) snd("sfx_star", 0.7);
    }
    if (mv === "lz") {
      await at(18 + Math.min(M[mv].seq.length - 1, hits[0] + 28));
      snd("sfx_boom", 0.6);
      S.shake = Math.max(S.shake || 0, 9);
    }
    await at(18 + aLen(mv));
    await until(b, () => s.mode !== "turn" && !s.waters.length);
    drop(mv);
    if (mv === "hc") drop("w_" + HCW);
    if (alive2(b)) {
      const nx = nextMove(s);
      load(nx);
      if (nx === "hc") load("w_" + HCW);
    }
    await sleep(150);
    return true;
  }
  const prevAI = AI.tw_longnv;
  AI.tw_longnv = async function(e, b) {
    if (e && e._lnP2) return myTurn(e, b);
    if (e && e._lnP1) return p1Turn(e, b);
    return prevAI.apply(this, arguments);
  };
  applyDamage = /* @__PURE__ */ ((orig) => function(t, d, crit, opts) {
    try {
      if (t && t._lnP1 && t.alive) {
        const line = Math.round(t.maxhp * CFG.p2At);
        if (t.hp - d <= line) {
          d = Math.max(0, t.hp - line);
          const b = inB();
          if (b) b._lnTurn = 1;
          if (!d) return;
        }
      }
      if (t && t._lnP2 && t.alive) {
        const b = inB();
        if (b && b._lnFin) d = Math.round(d * CFG.fin.weak);
        const at = b._lnN === 2 ? CFG.p3.at : b._lnN === 3 && !b._lnFin ? CFG.fin.at : 0;
        if (at) {
          const line = Math.round(t.maxhp * at);
          if (t.hp - d <= line) {
            d = Math.max(0, t.hp - line);
            b._lnSettle = 1;
            if (!d) return;
          }
        }
      }
    } catch (e) {
    }
    const hp1 = t && t.hp;
    const r = orig.call(this, t, d, crit, opts);
    try {
      if (t && t._lnP1 && t.alive && hp1 > t.hp) {
        const b = inB(), s = ST(b);
        if (!s.clip || /^h/.test(s.clip.id)) {
          const id = hp1 - t.hp >= t.maxhp * CFG.p1.heavy ? "hh" : "hl";
          if (ready("c_" + id)) s.clip = { id, t0: s.clock, from: s.clip ? null : idleK(s) };
        }
      }
    } catch (e) {
    }
    return r;
  })(applyDamage);
  async function toP2(b) {
    const e = jy(b);
    if (!e) return;
    await Promise.all([load("climb"), load("loop"), load("join"), load("drip"), load("w_xw"), load("c_jz"), load("splash"), load("lv0"), BG().p]);
    if (inB() !== b) return;
    e._lnP1 = 0;
    e._charge = null;
    e._turnVo = 1;
    e.pose = null;
    e.gauge = 0;
    const s = ST(b);
    s.charging = false;
    load("hurt");
    load("ld");
    load("hc");
    load("w_" + HCW);
    if (!b._lnSeen) {
      s.clip = null;
      say(b, "p1_end");
      await wait(b, 4.4);
    }
    if (inB() !== b) return;
    s.mode = "climb";
    s.tf = 0;
    s.acc = 0;
    s.last = null;
    b._lnPh = "climb";
    s.fx.length = 0;
    s.moves = 0;
    s.lv0at = s.run;
    s.lv = 0;
    s.wk = 0;
    s.tr = null;
    s.lift = 0;
    s.lvm = 0;
    preTide(s);
    bgm2();
    await until(b, () => s.mode !== "climb" && s.mode !== "tail");
    if (inB() !== b) return;
    enterP2(b);
    if (!b._lnSeen) {
      b._lnSeen = 1;
      say(b, "p2_open");
    }
    s.flood = s.clock - 3;
    drop("climb");
    drop("drip");
    for (const k in P1.clips) drop("c_" + k);
  }
  const mpPct = (b) => {
    let a = 0, m = 0;
    for (const u of b.heroes || []) if (u.alive) {
      a += u.mp || 0;
      m += u.maxmp || 0;
    }
    return m ? Math.round(a / m * 100) : 0;
  };
  const okNow = (b) => {
    const p = mpPct(b);
    return b._lnN === 2 ? p >= CFG.p3.lo && p <= CFG.p3.hi : p < CFG.fin.under;
  };
  function note(b) {
    const s = ST(b), e = jy(b);
    if (!e || b._lnN !== 2 && b._lnN !== 3) return;
    s.hist.push(e.hp);
    if (s.hist.length > 4) s.hist.shift();
  }
  function warn(b) {
    const s = ST(b), e = jy(b), n = b._lnN;
    if (!e || n !== 2 && n !== 3 || s.warned[n] || b._lnSettle || b._lnFin) return;
    const left = e.hp - e.maxhp * (n === 2 ? CFG.p3.at : CFG.fin.at), H0 = s.hist, two = H0.length > 1 ? (H0[0] - e.hp) / H0.length * 2 : 0;
    if (left <= Math.max(e.maxhp * CFG.warn, two)) {
      s.warned[n] = 1;
      toast(SYS["warn" + n], 3600);
      snd("sfx_star", 0.8);
    }
  }
  function setN(b, n) {
    const e = jy(b), s = ST(b);
    b._lnN = n;
    s.hist.length = 0;
    if (n === 3) {
      s.p3n = 0;
      say(b, "p3_open");
    }
  }
  function setFin(b) {
    const e = jy(b);
    b._lnFin = 1;
    ST(b).hist.length = 0;
    say(b, "fin_open");
    try {
      if (window.R716) R716.setBars(b, 0);
    } catch (er) {
    }
    vo("r1436/snd/hou_kuang.mp3?v=1", 0.95);
    load("lv1");
    load("lv2");
    load("tr1");
  }
  async function settle(b) {
    const e = jy(b);
    if (!e) return;
    const n = b._lnN, ok = okNow(b), p = mpPct(b);
    b.state = "act";
    b.active = null;
    H.big("结算 · 灵力 " + p + "%", ok ? "#9fffd0" : "#ff9a8a", 60);
    snd("sfx_charge", 0.9);
    await sleep(1100);
    if (inB() !== b) return;
    if (!ok && n === 3) {
      await wipe(b);
      return;
    }
    if (ok) {
      if (n === 3) setFin(b);
      else setN(b, 3);
      toast(n === 3 ? SYS.okfin : SYS.ok3, 3200);
      snd("sfx_boom", 0.8);
      S.shake = 12;
      if (n === 2 && S3) await enter3(b);
      else await sleep(700);
      await lineEnd(b);
    } else await fallback(b);
    if (inB() === b && b.state === "act") b.state = "run";
  }
  async function fallback(b) {
    const e = jy(b), s = ST(b);
    toast(SYS.fail, 3600);
    snd("sfx_water", 1);
    S.shake = 12;
    await Promise.all([load("c_idle"), load("c_yr"), load("c_hl"), load("c_hh"), load("climb"), BG().p]);
    if (inB() !== b) return;
    b._lnPh = 1;
    b._lnN = 1;
    b._lnTurn = 0;
    b._lnSettle = 0;
    skipLine(s);
    s.waters.length = 0;
    e._lnP2 = 0;
    e._ph2 = 0;
    e._lnP1 = 1;
    e._charge = null;
    e._p1n = 0;
    e.hp = Math.round(e.maxhp * CFG.p2At);
    e.gauge = 0;
    if (e._lnAtk) e.atk = e._lnAtk;
    e.name = e._lnName1 || e.name;
    fast(b, e);
    e.x = CFG.p1.pos[0];
    e.y = CFG.p1.pos[1];
    e.h = CFG.p1.h;
    e.w = CFG.p1.w;
    s.mode = "loop";
    s.tf = 0;
    s.li = 0;
    s.wipe = 0;
    s.s3 = null;
    s.bolt = null;
    s.tm = null;
    b._lnFin = 0;
    s.log.length = 0;
    s.moves = 0;
    s.fx.length = 0;
    s.clip = null;
    s.charging = false;
    s.hist.length = 0;
    s.warned = {};
    s.dim = 0;
    try {
      if (window.R716) R716.setBars(b, 0);
    } catch (er) {
    }
    for (const k of ["lv0", "lv1", "lv2", "lv3", "tr0", "tr1", "tr2", "w_dl", "w_" + HCW]) drop(k);
    s.lv = 0;
    s.wk = 0;
    s.tr = null;
    s.lift = 0;
    try {
      playBgm("bgm_battle_kuaida", true);
    } catch (er) {
    }
    say(b, "reset");
    await sleep(900);
    await lineEnd(b);
  }
  async function wipe(b) {
    const s = ST(b);
    b.state = "act";
    b.menu = null;
    b.active = null;
    s.wipe = 1;
    toast(SYS.wipe, 3400);
    if (S4 && s.s3) {
      await Promise.all([img(S4.b.pages[0]).p, img(S4.b.pages[1]).p, ...S4.f.pages.map((f) => img(f).p)]);
      if (inB() !== b) return;
      s.bolt = null;
      s.waters.length = 0;
      s.fx.length = 0;
      s.tm = { f: 0 };
      if (!await until(b, () => s.tm.f >= 158)) return;
      for (const u of b.heroes || [b.P]) {
        u.hp = 0;
        u.alive = false;
      }
      endBattle(false);
      return;
    }
    vo("r1436/snd/hou_kuang.mp3?v=1", 1);
    snd("sfx_charge", 1);
    S.shake = 10;
    await wait(b, 1.8);
    if (inB() !== b) return;
    await drownNow(b, 1);
  }
  async function drownNow(b, quiet) {
    const s = ST(b);
    b.state = "act";
    b.menu = null;
    b.active = null;
    s.drown = s.clock;
    say(b, "drown");
    if (!quiet) toast(SYS.drown, 3200);
    snd("sfx_water", 1);
    snd("sfx_boom", 0.7);
    S.shake = 14;
    await wait(b, 3.2);
    if (inB() !== b) return;
    for (const u of b.heroes || [b.P]) {
      u.hp = 0;
      u.alive = false;
    }
    endBattle(false);
  }
  updateBattle = /* @__PURE__ */ ((orig) => function(dt) {
    const b = inB();
    if (b && b._r1436 && b.state !== "end") {
      const e = jy(b), s = ST(b);
      if (b._lnPh === 1 && e) {
        e.x = CFG.p1.pos[0];
        e.y = CFG.p1.pos[1];
        e.h = CFG.p1.h;
        e.w = CFG.p1.w;
      }
      if (e && e._r684) {
        e._r684.xg = 0;
        e._r684.sinceBig = 99;
      }
      if (b._lnT0 && !dialog && !sysPanel && !document.hidden) s.run += Math.min(0.1, dt);
      if (b._lnPh === 2 && s.drown == null) warn(b);
      if (b._lnSettle && b.state === "run" && !dialog && !sysPanel && e && e.alive) {
        b._lnSettle = 0;
        void settle(b).catch((er) => {
          console.warn("R1436", er);
          if (inB() === b) b.state = "run";
        });
      }
      if (s.run >= CFG.water.drown && s.drown == null && (b.state === "run" || b.state === "menu")) void drownNow(b);
      if (b._lnTurn && b.state === "run" && !dialog && !sysPanel) {
        b._lnTurn = 0;
        b.state = "act";
        b.active = null;
        void sleep(500).then(() => toP2(b)).catch((er) => console.warn("R1436", er)).then(() => {
          if (inB() === b && b.state === "act") b.state = "run";
        });
      } else if (b._lnPh === "climb") {
        if (input.tapped && s.mode === "climb" && s.tf > 24) {
          s.mode = "tail";
          s.tf = 0;
          input.tapped = null;
          s.waters.length = 0;
        }
      } else if (b._lnPh === 2 && s.clock < s.holdUntil && input.tapped && b.state !== "menu") {
        skipLine(s);
        input.tapped = null;
      }
    }
    return orig.apply(this, arguments);
  })(updateBattle);
  const fast = (b, e) => {
    const hs = b.heroes || [];
    e.spd = Math.round(hs.reduce((q, u) => q + u.spd, 0) / Math.max(1, hs.length) * CFG.spd);
  };
  const bgm2 = () => {
    try {
      if (window.BGM29 && BGM29.play) BGM29.play("lib_nk2", { at: CFG.bgmAt, fin: 0.15, fout: 0.3 });
      else playBgm("bgm_boss", true);
    } catch (e) {
    }
  };
  function enterP2(b) {
    const e = jy(b);
    if (!e) return;
    b._lnPh = 2;
    b._lnN = 2;
    e._lnName1 = e._lnName1 || e.name;
    {
      const s = ST(b);
      s.hist.length = 0;
      s.warned = {};
    }
    const direct = !e._p1n && !e._turnVo;
    e._lnP2 = e._ph2 = 1;
    e._lnP1 = 0;
    e._turnNow = 0;
    e._turnVo = 1;
    e._charge = null;
    e._break = 0;
    e.turn = 0;
    e.portrait = null;
    if (direct) e.hp = Math.round(e.maxhp * CFG.hp);
    e.x = CFG.hit.x;
    e.y = CFG.hit.y;
    e.h = CFG.hit.h;
    e.w = CFG.hit.w;
    e.ox = e.oy = 0;
    fast(b, e);
    e.gauge = 0;
    const Tw = e._tw;
    e.name = Tw.ep + " · " + Tw.name + (Tw.f2name ? "「" + Tw.f2name + "」" : "") + " Lv" + e.lv;
    ST(b);
  }
  let PEND = 0, HOLD = false, GOD = false, REAL = false;
  playBgm = /* @__PURE__ */ ((orig) => function() {
    if (HOLD) return;
    return orig.apply(this, arguments);
  })(playBgm);
  startBattle = /* @__PURE__ */ ((orig) => function(cfg) {
    if (!PEND || !cfg || cfg.tower !== 3) return orig.apply(this, arguments);
    const p = PEND, rl = REAL;
    PEND = 0;
    REAL = false;
    cfg = Object.assign({}, cfg, rl ? { normalBgm: true } : { party: CFG.party.slice(), normalBgm: p === 1 });
    if (p < 2) {
      const pr1 = orig.call(this, cfg);
      const b1 = battle, e1 = jy(b1);
      if (b1 && rl) b1._lnReal = 1;
      if (e1) {
        b1._r1436 = 1;
        b1._lnPh = 1;
        e1._lnP1 = 1;
        e1._turnVo = 1;
        e1.x = CFG.p1.pos[0];
        e1.y = CFG.p1.pos[1];
        e1.h = CFG.p1.h;
        e1.w = CFG.p1.w;
        fast(b1, e1);
      }
      return pr1;
    }
    HOLD = true;
    let pr;
    try {
      pr = orig.call(this, cfg);
    } finally {
      HOLD = false;
    }
    const b = battle;
    if (b) {
      b._r1436 = 2;
      enterP2(b);
      b._lnSeen = 1;
      ST(b).flood = 0;
      preTide(ST(b));
      if (p > 2) {
        const e = jy(b);
        e.hp = Math.round(e.maxhp * (p === 3 ? CFG.p3.at : CFG.fin.at));
        setN(b, 3);
        if (S3) {
          ST(b).s3 = { k: 0, m: "c", in: 999, want: 0, done: 0, h: 0 };
          hit3(b);
        }
        if (p > 3) b._lnSettle = 1;
      }
    }
    bgm2();
    return pr;
  })(startBattle);
  const own = (k) => /^lib_r481_/.test(k || "") && (HOLD || PEND || inB() && inB()._r1436);
  if (window.BGM29) for (const fn of ["play", "audition"]) {
    const o = BGM29[fn];
    if (o) BGM29[fn] = function(k) {
      if (own(k)) return;
      return o.apply(this, arguments);
    };
  }
  let muted = [];
  const hush = (on, all) => {
    try {
      const H0 = window.R473 && R473.VO_HAVE;
      if (!H0) return;
      if (on) {
        muted = [...H0].filter((k) => (all ? /^jiyue_/ : /^jiyue_(?!defeat)/).test(k));
        muted.forEach((k) => H0.delete(k));
      } else {
        muted.forEach((k) => H0.add(k));
        muted = [];
      }
    } catch (e) {
    }
  };
  applyDamage = /* @__PURE__ */ ((orig) => function(t, d, crit, opts) {
    if (GOD && t && t.side === "hero" && inB() && inB()._r1436) d = 0;
    return orig.call(this, t, d, crit, opts);
  })(applyDamage);
  const clone = (o) => {
    try {
      return o === void 0 ? void 0 : JSON.parse(JSON.stringify(o));
    } catch (e) {
      return void 0;
    }
  };
  const snap = () => ({ lv: S.hero.lv, hero: clone(S.hero), flags: clone(S.flags || {}), party: clone(S.party || []), sk4: clone(S.sk4), skillLv: clone(S.skillLv), allyEq: clone(S.allyEq), quest: S.quest });
  const fill = (cur, src) => {
    if (!cur || typeof cur !== "object" || !src) return src;
    for (const k of Object.keys(cur)) if (!(k in src)) delete cur[k];
    for (const k of Object.keys(src)) {
      try {
        cur[k] = src[k];
      } catch (e) {
      }
    }
    return cur;
  };
  function restore(n) {
    if (!n) return;
    try {
      fill(S.hero, n.hero);
      S.hero.lv = n.lv;
    } catch (e) {
      console.warn("R1436 restore", e);
    }
    S.flags = fill(S.flags, n.flags) || {};
    if (Array.isArray(S.party) && n.party) S.party.splice(0, S.party.length, ...n.party);
    else S.party = n.party;
    for (const k of ["sk4", "skillLv", "allyEq"]) {
      if (n[k] !== void 0) S[k] = fill(S[k], n[k]);
      else delete S[k];
    }
    S.quest = n.quest;
  }
  function setup() {
    const h = S.hero;
    while ((h.lv || 1) < CFG.heroLv) {
      for (const k in GROW) h[k] = (h[k] || 0) + GROW[k];
      h.lv = (h.lv || 1) + 1;
    }
    h.realm = realmOf(h.lv);
    h.hp = h.maxhp;
    h.mp = h.maxmp;
    S.party = CFG.party.slice();
    h.skills = h.skills || [];
    for (const k of ["pojun", "tanlang", "xingluo", "jueying", "xingyun"]) if (SKILL_DB[k] && !h.skills.includes(k)) h.skills.push(k);
    if (window.SK4) for (const who of ["hero", "linxue", "shenle"]) for (const id in SK4.X[who] || {}) SK4.learn(who, id);
  }
  let ended = false;
  function hookEnd() {
    if (ended || typeof endBattle !== "function") return;
    ended = true;
    const o = endBattle;
    endBattle = async function(win) {
      const b = inB();
      if (!(b && b._r1436) || b._lnReal) return o.apply(this, arguments);
      if (b._r1436done) return;
      b._r1436done = 1;
      b.state = "end";
      await sleep(win ? 2e3 : 800);
      try {
        S.hero.hp = Math.max(1, b.P.hp);
      } catch (e) {
      }
      battle = null;
      try {
        R846Memory.finish();
      } catch (e) {
      }
      try {
        b.res(win ? "r1436" : false);
      } catch (e) {
      }
      try {
        toast("首领测试结束（测试战斗不发奖励、不记进度）", 2200);
      } catch (e) {
      }
    };
  }
  async function go(ph) {
    if (inB()) {
      toast("先打完当前这场");
      return;
    }
    hookEnd();
    const SN = snap();
    const RB = window.R684 && R684.CFG.RATIO_BY, rb0 = RB && RB.tw_longnv;
    if (RB) RB.tw_longnv = [null, 0, 0];
    const pan = document.getElementById("r640p");
    if (pan) pan.hidden = true;
    try {
      setup();
      world.locked = true;
      preR7();
      hush(true);
      hasVo();
      await Promise.all(ph >= 2 ? [load("loop"), load("join"), load("hurt"), load("ld"), load("hc"), load("w_" + HCW), load("splash"), load("lv0"), load("tr0"), load("lv1"), BG().p, ph > 2 && S3 ? load3() : 0] : [load("c_idle"), load("c_yr"), load("c_hl"), load("c_hh"), load("climb"), load("loop"), load("join"), load("splash"), load("lv0"), BG().p]);
      await fadeOut(200);
      PEND = ph;
      const pr = TOWER.fightBoss(3);
      await fadeIn(200);
      const b = inB();
      if (b) {
        b._r1436 = ph >= 2 ? 2 : 1;
        for (const u of b.heroes || []) {
          u.hp = u.maxhp;
          u.mp = u.maxmp;
        }
        bar.hidden = false;
        const ob2 = document.getElementById("r640b");
        if (ob2) ob2.hidden = true;
      }
      await pr;
    } catch (e) {
      console.warn("R1436", e);
      toast("开打失败：" + e.message);
    }
    PEND = 0;
    bar.hidden = true;
    GOD = false;
    hush(false);
    if (RB) {
      if (rb0 === void 0) delete RB.tw_longnv;
      else RB.tw_longnv = rb0;
    }
    const ob = document.getElementById("r640b");
    if (ob) ob.hidden = false;
    if (S4) for (const f of S4.b.pages.concat(S4.f.pages)) delete IM[f];
    for (const k of MV.concat(S3 ? ["s3c", "s3a"] : []).concat(["climb", "drip", "w_dl", "w_xw", "c_idle", "c_hl", "c_hh", "c_yr", "c_jz", "c_cx", "splash", "lv0", "lv1", "lv2", "lv3", "tr0", "tr1", "tr2"])) drop(k);
    restore(SN);
    try {
      if (typeof partyRevive === "function") partyRevive(1);
      S.scene = drawMap;
      world.locked = false;
    } catch (e) {
    }
    try {
      playBgm("bgm_shanmen", true);
    } catch (e) {
    }
  }
  const P1L = () => [load("c_idle"), load("c_yr"), load("c_hl"), load("c_hh"), load("climb"), load("loop"), load("join"), load("splash"), load("lv0"), BG().p];
  const warm = () => {
    try {
      preR7();
      hasVo();
      return Promise.all(P1L());
    } catch (e) {
      return Promise.resolve();
    }
  };
  let INREAL = 0;
  async function real() {
    if (inB() || INREAL) return false;
    INREAL = 1;
    const RB = window.R684 && R684.CFG.RATIO_BY, rb0 = RB && RB.tw_longnv;
    if (RB) RB.tw_longnv = [null, 0, 0];
    let win = false;
    const DF = window.R473 && R473.DEFEAT, df0 = DF && DF[3];
    if (DF) DF[3] = [["霁月", LINES.fall.text]];
    try {
      hush(true, true);
      await Promise.race([warm(), sleep(2e4)]);
      REAL = true;
      PEND = 1;
      const pr = TOWER.fightBoss(3);
      win = await pr;
    } finally {
      INREAL = 0;
      PEND = 0;
      REAL = false;
      hush(false);
      if (DF) {
        if (df0) DF[3] = df0;
        else delete DF[3];
      }
      if (RB) {
        if (rb0 === void 0) delete RB.tw_longnv;
        else RB.tw_longnv = rb0;
      }
      if (S4) for (const f of S4.b.pages.concat(S4.f.pages)) delete IM[f];
      for (const k of MV.concat(S3 ? ["s3c", "s3a"] : []).concat(["climb", "drip", "w_dl", "w_xw", "c_idle", "c_hl", "c_hh", "c_yr", "c_jz", "c_cx", "splash", "lv0", "lv1", "lv2", "lv3", "tr0", "tr1", "tr2"])) drop(k);
      SB = null;
      try {
        playBgm("bgm_shanmen", true);
      } catch (e) {
      }
    }
    return win === true;
  }
  const bar = document.createElement("div");
  bar.id = "r1436bar";
  bar.hidden = true;
  const css = document.createElement("style");
  css.textContent = "#r1436bar{position:fixed;right:8px;bottom:4px;z-index:10000;display:flex;gap:5px;flex-wrap:wrap;justify-content:flex-end;max-width:70vw}#r1436bar[hidden]{display:none}#r1436bar button{padding:5px 8px;border-radius:6px;border:1px solid #2a6a8a;background:#10303e;color:#cdeeff;font:12px sans-serif;cursor:pointer}";
  document.head.appendChild(css);
  const btn = (host, t, f) => {
    const x = document.createElement("button");
    x.textContent = t;
    x.onclick = f;
    host.appendChild(x);
    return x;
  };
  const mp = (p) => {
    const b = inB();
    if (b) for (const u of b.heroes || []) u.mp = Math.round(u.maxmp * p);
  };
  btn(bar, "加十条蓝条", () => {
    if (inB() && window.R716) R716.setBars(inB(), 10);
  });
  btn(bar, "蓝设成 5%", () => mp(0.05));
  btn(bar, "蓝设成 50%", () => mp(0.5));
  btn(bar, "蓝设成 100%", () => mp(1));
  btn(bar, "水位 +1 分钟", () => {
    const b = inB();
    if (b) {
      b._lnT0 = 1;
      ST(b).run += 60;
    }
  });
  btn(bar, "我方不掉血", (ev) => {
    GOD = !GOD;
    ev.target.textContent = GOD ? "我方不掉血 ✓" : "我方不掉血";
  });
  btn(bar, "打到结算线", () => {
    const b = inB(), e = b && jy(b);
    if (e && (b._lnN === 2 || b._lnN === 3 && !b._lnFin)) {
      e.hp = Math.round(e.maxhp * (b._lnN === 2 ? CFG.p3.at : CFG.fin.at));
      b._lnSettle = 1;
    }
  });
  btn(bar, "直接结束", () => {
    const b = inB();
    if (!b) return;
    for (const u of b.enemies) {
      u.hp = 0;
      u.alive = false;
    }
    endBattle(true);
  });
  function mount() {
    document.body.appendChild(bar);
    const pan = document.getElementById("r640p");
    if (!pan) return;
    const old = [...pan.children].find((x2) => x2.textContent === "三层 · 霁月");
    if (old) old.onclick = () => go(1);
    const x = document.createElement("button");
    x.textContent = "三层 · 直接到第二阶段";
    x.onclick = () => go(2);
    if (old) old.after(x);
    else pan.appendChild(x);
    let last = x;
    for (const [n, t] of [[3, "三层 · 直接到第三阶段"], [4, "三层 · 直接看团灭"]]) {
      const y = document.createElement("button");
      y.textContent = t;
      y.onclick = () => go(n);
      last.after(y);
      last = y;
    }
  }
  if (document.body) mount();
  else addEventListener("DOMContentLoaded", mount);
  window.R1436 = { go, real, warm, busy: () => !!(INREAL || PEND || REAL), CFG, LINES, ST, enterP2, load, mpPct, force: (mv) => {
    const b = inB();
    if (b) ST(b).force = mv;
  } };
})();
