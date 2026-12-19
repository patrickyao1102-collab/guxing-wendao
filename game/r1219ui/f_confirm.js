// 12-19 UI普查 · F 套「镂云衔珠」确认弹窗（R783 第四轮 06_确认弹窗 F 稿）
// 作者 12-19：走到出口 / 传送阵要像很早那版一样——上面一个地图图标，下面问「是否进入「××」？ 进入 / 暂不进入」。
//   这里把那一版的结构套进 F 套确认框：地图徽章（r135c/mapicons.webp，Codex 12 种）在框上方，
//   象牙底面板 + 深青金边标题牌 + 主文案 + 副文案（所属区域）+ 左右两个按钮。
// 框和按钮都是从 Codex 的 F 稿原图 1:1 抠出来的（r1219ui/f_confirm_panel / f_btn_teal / f_btn_ivory），不用代码画框。
// 用法：F_CONFIRM.ask({ title:'前往', text:'是否进入「演武广场」？', sub:'天剑宗', map:'tj_front', options:['进入','暂不进入'] }) → Promise<下标>
//   另外：任何 choose('是否进入「××」？', [两项]) / choose('是否传送到「××」？', [两项]) 都自动换成这个框（r134_fix 第 7 条也走这里）。
// 另：一般选项换成 F「流云垂珠」选项牌（见下）。window.F_CHOICE_OFF = true 可整组退回 R505 乌木描金。
// 素材没加载好时退回原来的选择框，点击区域也一起退回。
(() => {
  'use strict';
  if (typeof choose !== 'function' || typeof drawChoice !== 'function' || typeof choiceRects !== 'function') return;
  const IMGS = {}, RAWS = []; let ok = 0;
  // 12-19 10:20 作者：「选项框全部换成之前那个乌木黑金的，这个白色的太丑了」→ F 流云垂珠选项牌、F 标题牌、F 象牙确认框默认全部关掉，退回 R505 乌木描金。
  //   代码留着：网址加 ?fconfirm 重新打开 F 选项牌 + 确认框（?portalF 仍可看 F 确认框）。
  const FON = /[?&]fconfirm/.test(location.search), FCONF_ON = FON || /[?&]portalF/.test(location.search);
  if (!FON && window.F_CHOICE_OFF === undefined) window.F_CHOICE_OFF = true;
  { const im = new Image(); im.onload = () => { IMGS.f_title = im; }; im.src = 'r1219ui/f875/lv_title.webp?v=1'; }
  for (const k of ['f_confirm_panel', 'f_btn_teal', 'f_btn_ivory', 'f_choice_plate']) { const im = new Image(); im.onload = () => { IMGS[k] = im; ok++; }; im.src = 'r1219ui/' + k + '.webp?v=2';   /* 12-19：确认框、两枚按钮换成 Codex R875 17_确认弹窗 透明原件（等比缩到 1×，旧版在 _backup_F接入1219/r1219ui/） */ RAWS.push(im); }
  const bumpAll = () => { if (window.IMG_GUARD && IMG_GUARD.bump) for (const im of RAWS.concat([ICONS])) if (!im.complete || !im.naturalWidth) try { IMG_GUARD.bump(im); } catch (e) {} };
  if (FCONF_ON) { setTimeout(bumpAll, 0); setTimeout(bumpAll, 1500); }   // F 关着时不再插队下载   // 素材小（共约 370KB），开局排队里直接插队，免得第一次弹框时还是旧框
  const ICONS = new Image(); ICONS.src = 'r135c/mapicons.webp';
  const MK = ['temple', 'mountain', 'bamboo', 'market', 'town', 'forest', 'cave', 'realm', 'waterside', 'estate', 'inn', 'library'];
  const ready = () => { const r = !!(IMGS.f_confirm_panel && IMGS.f_btn_teal && IMGS.f_btn_ivory); if (!r) bumpAll(); return r; };
  // 地图所属区域（副文案）
  const AREA = [[/^(tj_|seal_|wbg_|qingzhu_|tjb_|tj$)/, '天剑宗'], [/^qy_/, '青阳镇'], [/^lin_/, '青阳镇 · 林府'], [/^hf_/, '黑风寨'], [/^ly_/, '落云岭'],
    [/^xt_/, '玄天城'], [/^m_yy_/, '幽影林'], [/^m_nw_/, '女娲秘境'], [/^m_cy_/, '苍月城'], [/^(m_xx_|xx_)/, '星墟'], [/^fn_|funiu/, '伏牛镇']];
  const areaOf = name => { for (const [re, a] of AREA) if (re.test(String(name || ''))) return a; return ''; };
  const iconOf = name => { try { const k = window.R135C_MAPKIND ? R135C_MAPKIND(name) : 'forest'; const i = MK.indexOf(k); return i < 0 ? 5 : i; } catch (e) { return 5; } };
  // 布局（1280×720 画布，素材 1:1 不缩放）
  const PW = 692, PH = 373, PX = Math.round(W / 2 - 344), PY = 196;
  const BY = PY + 287, BW = 250, BH = 92, BX = [W / 2 - 138, W / 2 + 138];
  const isF = () => FCONF_ON && choice && choice._f && ready();
  const auto = () => {   // 原有 choose('是否进入「××」？') 自动套用
    if (!choice || choice._f !== undefined) return;
    choice._f = null;
    const m = /^是否(?:进入|传送到)「(.+)」？$/.exec(String(choice.title || ''));
    if (!m || !choice.options || choice.options.length !== 2) return;
    const name = (window.F_CONFIRM && F_CONFIRM.lastMap) || '';
    choice._f = { title: '前往', text: '是否进入「' + m[1] + '」？', sub: areaOf(name), map: name };
  };
  const rects = () => BX.map(cx => ({ x: cx - BW / 2, y: BY - BH / 2, w: BW, h: BH }));
  // ---- 一般剧情 / 任务选项：F「流云垂珠」选项牌（R783 第六轮 05_独立美术素材/未选中_B_流云垂珠.png，Codex 透明原图，2 倍存）----
  // 作者已定：对话选项 F_B 流云垂珠可用。标题牌沿用 R505 乌木描金 choice_title。存档列表、六项以上的两列选项、确认弹窗照旧。
  const PL = 181, PR = 174, PSL = 363, PSR = 772, PH2 = 97, PGAP = 4;   // 选项牌三段切：左右云头固定（显示像素），中段拉伸
  const isSave = o => /^(自动存档|存档 \d)/.test(String(o));
  const BODYF = () => '"GuxingWKB",' + FONT;
  const plateOK = () => FON && !window.F_CHOICE_OFF && (IMGS.f_choice_plate || (bumpAll(), false)) && choice && !choice._f && choice.options && choice.options.length >= 1 && choice.options.length <= 6 && !choice.options.some(isSave) && !(window.R505 && !R505.ready());
  // 12-19 作者：两端垂珠 / 云头会压到字（如「请教悬剑的事」的「悬」）。字只许写在象牙底的安全区里：
  //   原图象牙底左起约 88、右止约 120（显示像素，右下还有一朵云伸进来），珠子在两端 45 / 50 处。安全边距统一取 SAFE=205（离珠子 >150、离云头 >80），
  //   牌子按字宽加宽（最宽 W-40），还放不下才缩字号（最小 16），保证任何字不被装饰遮挡。
  const SAFE = 205;
  function optW(o) { ctx.save(); ctx.font = '600 27px ' + BODYF(); const tw = ctx.measureText(String(o)).width; ctx.restore(); return Math.min(W - 40, Math.max(540, tw + 2 * SAFE + 12)); }
  const plateRects = () => { const opts = choice.options, k = opts.length, y0 = Math.max(150, H / 2 - (k * (PH2 + PGAP) - PGAP) / 2 + 56);
    return opts.map((o, i) => { const w = optW(o); return { x: W / 2 - w / 2, y: y0 + i * (PH2 + PGAP) + 8, w, h: PH2 - 16 }; }); };
  function plate(x, y, w) { const im = IMGS.f_choice_plate, ih = im.height;
    ctx.drawImage(im, 0, 0, PSL, ih, x, y, PL, PH2);
    ctx.drawImage(im, PSL, 0, PSR - PSL, ih, x + PL, y, Math.max(1, w - PL - PR), PH2);
    ctx.drawImage(im, PSR, 0, im.width - PSR, ih, x + w - PR, y, PR, PH2); }
  function drawPlates() {
    const opts = choice.options, rs = plateRects(), t = choice.t, k = Math.min(1, t * 5);
    ctx.save(); ctx.fillStyle = `rgba(8,6,4,${.34 * k})`; ctx.fillRect(0, 0, W, H);
    if (choice.title) {   // 标题牌：R505 乌木描金（作者 11-30 选定），三段切
      ctx.globalAlpha = k; const ty = rs[0].y - 50, HEAD = '"GuxingDF",' + BRUSH;
      let px = 29; ctx.font = px + 'px ' + HEAD; while (px > 20 && ctx.measureText(choice.title).width > 820) { px--; ctx.font = px + 'px ' + HEAD; }
      const tw = Math.min(W - 100, Math.max(300, ctx.measureText(choice.title).width + 2 * 72 + 16)), T = window.R505 && R505.IM && R505.IM.choice_title;
      const FT = IMGS.f_title;   // 作者 12-19：标题牌要和 F 流云垂珠选项牌配套 → 用 F 标题牌（三段切）
      if (FT) { const sw = FT.width, sh = FT.height, SL = Math.round(sw * .3), dh = 78, dl = Math.round(SL * dh / sh), w2 = Math.max(Math.round(sw * dh / sh), tw + 60);
        ctx.drawImage(FT, 0, 0, SL, sh, W / 2 - w2 / 2, ty - dh / 2 - 2, dl, dh); ctx.drawImage(FT, SL, 0, sw - SL * 2, sh, W / 2 - w2 / 2 + dl, ty - dh / 2 - 2, w2 - dl * 2, dh); ctx.drawImage(FT, sw - SL, 0, SL, sh, W / 2 + w2 / 2 - dl, ty - dh / 2 - 2, dl, dh); }
      else if (T) { const L = 65; ctx.drawImage(T, 0, 0, L * 2, T.height, W / 2 - tw / 2, ty - 28, L, 56); ctx.drawImage(T, L * 2, 0, T.width - L * 4, T.height, W / 2 - tw / 2 + L, ty - 28, tw - L * 2, 56); ctx.drawImage(T, T.width - L * 2, 0, L * 2, T.height, W / 2 + tw / 2 - L, ty - 28, L, 56); }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; textOutline(choice.title, W / 2, ty + 1, '#F9E8C8', 'rgba(0,0,0,.55)', 3);
    }
    const hx = input.x, hy = input.y;
    rs.forEach((r, i) => {
      const u = Math.max(0, Math.min(1, (t - .04 - i * .05) * 6)), e = 1 - (1 - u) ** 3; if (u <= 0) return;
      const o = String(opts[i]), off = /^[（(].*不可|^🔒/.test(o), hov = hx > r.x && hx < r.x + r.w && hy > r.y && hy < r.y + r.h, down = hov && input.down;
      const yy = r.y - 8 + (1 - e) * 14 + (down ? 2 : 0), cx = W / 2, s = hov && !off ? 1.03 : 1;
      ctx.save(); ctx.globalAlpha = e * (off ? .6 : 1); ctx.translate(cx, yy + PH2 / 2); ctx.scale(s, s); ctx.translate(-cx, -(yy + PH2 / 2));
      plate(r.x, yy, r.w);
      let px = 27; ctx.font = '600 ' + px + 'px ' + BODYF(); while (px > 16 && ctx.measureText(o).width > r.w - 2 * SAFE) { px--; ctx.font = '600 ' + px + 'px ' + BODYF(); }
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = off ? '#8c7f6c' : '#4b3018'; ctx.fillText(o, cx, yy + PH2 * .56, Math.max(40, r.w - 2 * SAFE));   // 超长句缩到 16 号仍放不下时横向压窄，也不出安全区
      ctx.restore();
    });
    ctx.restore();
  }
  const prevRects = choiceRects;
  choiceRects = function () { auto(); return isF() ? rects() : plateOK() ? plateRects() : prevRects.apply(this, arguments); };
  const fit = (txt, font, size, maxW) => { let s = size; do { ctx.font = font.replace('#', s); if (ctx.measureText(txt).width <= maxW) break; s -= 2; } while (s > 18); };
  function drawF() {
    const f = choice._f, k = Math.min(1, choice.t * 5), e = 1 - Math.pow(1 - k, 3);
    ctx.save();
    ctx.fillStyle = `rgba(4,6,12,${.55 * k})`; ctx.fillRect(0, 0, W, H);
    ctx.globalAlpha = k; ctx.translate(W / 2, H / 2); const sc = .94 + .06 * e; ctx.scale(sc, sc); ctx.translate(-W / 2, -H / 2);
    // 地图徽章 + 淡金光晕（很早那版的样子）
    const cx = W / 2, cy = PY - 78, R = 64;
    const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, R * 1.9); g.addColorStop(0, 'rgba(255,226,150,.38)'); g.addColorStop(1, 'rgba(255,226,150,0)');
    ctx.fillStyle = g; ctx.fillRect(cx - R * 2, cy - R * 2, R * 4, R * 4);
    if (ICONS.complete && ICONS.naturalWidth) { const i = iconOf(f.map); ctx.drawImage(ICONS, (i % 4) * 128, Math.floor(i / 4) * 128, 128, 128, cx - R, cy - R, R * 2, R * 2); }
    // 面板
    ctx.drawImage(IMGS.f_confirm_panel, PX, PY);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const BR = typeof BRUSH !== 'undefined' ? BRUSH : FONT;
    ctx.font = `36px ${BR}`; ctx.fillStyle = '#f6e6bd'; ctx.fillText(f.title || '前往', W / 2, PY + 45);
    const sub = f.sub && f.text.indexOf(f.sub) < 0 ? f.sub : '';   // 地名里已经带了区域（如「天剑宗 · 集市」）就不重复写
    fit(f.text, `600 #px ${FONT}`, 36, 560); ctx.fillStyle = '#4b3018'; ctx.fillText(f.text, W / 2, PY + (sub ? 142 : 160));
    if (sub) { ctx.font = `600 22px ${FONT}`; ctx.fillStyle = '#7a5a38'; ctx.fillText(sub, W / 2, PY + 196); }
    // 按钮：左「进入」深青金边，右「暂不进入」象牙
    const hx = input.x, hy = input.y, rs = rects();
    choice.options.forEach((t, i) => {
      const r = rs[i], im = i === 0 ? IMGS.f_btn_teal : IMGS.f_btn_ivory, hov = hx > r.x && hx < r.x + r.w && hy > r.y && hy < r.y + r.h;
      const s = hov ? 1.05 : 1, bx = BX[i];
      ctx.save(); ctx.translate(bx, BY); ctx.scale(s, s); ctx.drawImage(im, -im.width / 2, -im.height / 2);
      fit(t, `600 #px ${FONT}`, 28, i === 0 ? 120 : 160); ctx.fillStyle = i === 0 ? '#f7e8c4' : '#5b3a1c'; ctx.fillText(t, 0, i === 0 ? 0 : 1);
      ctx.restore();
    });
    ctx.restore();
  }
  const prevDraw = drawChoice;
  drawChoice = function () { auto(); if (isF()) return drawF(); if (choice && plateOK()) return drawPlates(); return prevDraw.apply(this, arguments); };
  // 记下最近一次要去的地图（给 r134 的「是否进入」配图标和区域）
  if (typeof goMap === 'function') { const go = goMap; goMap = function (name) { try { F_CONFIRM.lastMap = name; } catch (e) {} return go.apply(this, arguments); }; for (const k of Object.keys(go)) { try { goMap[k] = go[k]; } catch (e) {} } }
  window.F_CONFIRM = {
    ver: 2, lastMap: '', areaOf, ready,
    ask(o) { const p = choose(o.text, o.options || ['确定', '取消']); if (choice) choice._f = { title: o.title || '前往', text: o.text, sub: o.sub || '', map: o.map || '' }; return p; },
  };
})();
