// ================= R1304A · 画卷琴音（开始界面星盘第四块牌子）=================
// 作者 12-24 08:50：「我觉得盘应该有六个标志」→ 第四块「画卷琴音」：走过的地方收成一轴画卷，听过的曲子排成一张琴谱。
// 画卷：每处一格（r478/illu.json 的专属载入插画，缩略图在 t/），没去过的盖着封印；点开看整张，读那地方的来历；玄天城、伏牛镇这些有几种天色的，点开以后左右翻。
// 琴音：游戏里各处的曲子，点哪首放哪首（走 BGM29，跟着「问道设定」里的音乐音量）。素材 Codex R1209。
// 去过哪些地方：四个存档的 S.flags.visited 合在一起，再加这台设备上记的 gx_gallery（换新档也还在）。
(function () {
  'use strict';
  if (window.R1304A || typeof drawToast !== 'function') return;
  const DIR = 'r1304wheel/g/', V = '?v=1', TEST = !window.GX_RELEASE, now = () => performance.now();
  const L = {}, ALL = ['bg', 'title', 'tab_on', 'tab_off', 'arrow', 'back', 'scroll', 'frame', 'lock', 'qin', 'btn_prev', 'btn_play', 'btn_pause', 'btn_next', 'seal', 'row_on', 'row_off', 'bar', 'bar_fill', 'fl'];
  const load = () => { for (const k of ALL) if (!L[k]) { const im = L[k] = new Image(); im.decoding = 'async'; im.onload = () => { im.ok = 1; }; im.src = DIR + k + '.webp' + V; } }, ready = () => ALL.every(k => L[k] && L[k].ok);
  // 画卷：[插画, 名字, 在哪儿]，照故事走过的先后排
  const P = [['tj_front', '演武广场', '天剑宗'], ['tj_hall', '天剑大殿', '天剑宗'], ['qingzhu_court', '青竹小院', '天剑宗'], ['tj_room', '孤星居室', '青竹小院'], ['qingzhu_room_qinghe', '侍女小屋', '青竹小院'], ['qingzhu_steward_room', '小院管事房', '青竹小院'], ['qingzhu_bamboo', '竹林归径', '天剑宗'], ['qingzhu_stairs', '竹影山阶', '天剑宗'],
    ['qingzhu_upper_pavilion', '云海大亭', '天剑宗'], ['tj_library', '藏经阁', '天剑宗'], ['seal_field', '后山林间', '天剑宗'], ['tj_life_court', '外门弟子院', '天剑宗'], ['tj_life_yard', '膳堂外院', '天剑宗'], ['tj_life_garden', '药圃与灵泉', '天剑宗'], ['tj_life_room', '弟子房', '天剑宗'], ['study_day', '宗主书房', '天剑宗'],
    ['soul_day', '魂灯殿', '荒魂山脉'], ['tj_xiashan', '松风林道', '天剑山下'], ['lin_forest', '山外树林', '云霄山脉'], ['qy_town', '青阳镇', ''], ['lin_manor', '林府', '青阳镇'], ['qy_inn', '悦来客栈', '青阳镇'], ['qy_tea', '青阳茶馆', '青阳镇'], ['qy_tavern', '醉仙楼', '玄天城'],
    ['qy_yicui', '倚翠楼', '青阳镇'], ['qy_changle', '长乐坊', '青阳镇'], ['qy_herb', '百草轩', '青阳镇'], ['qy_smith', '王记铁匠铺', '青阳镇'], ['qy_treasure', '聚宝斋', '青阳镇'], ['qy_chehome', '阿澈家', '青阳镇'],
    ['hf_valley', '黑风谷', '青阳镇外'], ['hf_camp', '黑风寨', '落雁山'], ['qy_escape', '青阳镇外', ''], ['qy_shelter', '青阳后山', ''], ['qy_rescue', '青阳外岭', ''], ['xt_road', '青玄近道', ''], ['xt_city_d', '玄天城', ''], ['xt_sect_hall', '天剑宗据点', '玄天城'],
    ['xt_teahouse', '听雨楼', '玄天城'], ['xt_inn_hall', '云来客栈', '玄天城'], ['xt_auction', '玄元拍卖场', '玄天城'], ['xt_auction_vip', '拍卖场雅间', '玄天城'], ['xt_wanbao_d', '万宝楼', '玄天城'], ['xt_manor', '城主府', '玄天城'], ['xt_danxia', '丹霞堂', '玄天城'], ['xt_chengyi', '锦云坊', '玄天城'],
    ['xt_caifeng', '裁月记', '玄天城'], ['xt_yanzhi', '点绛铺', '玄天城'], ['ml_yamen', '巡城司', '玄天城'], ['ml_cellar', '黑市', '玄天城东南'], ['ml_huapo', '花婆家', '玄天城东南'], ['dx_east', '阿焰家', '玄天城'], ['dh_zheng', '郑府', '玄天城'], ['dh_song', '宋府', '玄天城'],
    ['dh_fang', '方府', '玄天城'], ['dh_xie', '谢府', '玄天城'], ['dh_tang', '唐府', '玄天城'], ['dh_han', '韩府', '青阳镇'], ['ly_ridge', '落云岭', '青阳镇西南'], ['ly_valley', '落云谷', '落云岭'], ['funiu_day', '伏牛镇', ''], ['liufu_yard_day', '刘府', '伏牛镇'],
    ['liufu_hall_day', '刘府正厅', '伏牛镇'], ['wbg_gate_day', '万宝谷', '天剑宗'], ['wbg_vault_day', '万宝谷宝库', '万宝谷'], ['m_yy_tiger', '幽影林', '玄天城外'], ['m_nw_creek', '绛荚分溪', '女娲秘境'], ['m_nw_glade', '古樟井庭', '女娲秘境'], ['m_nw_falls', '遮天灵瀑', '女娲秘境'], ['m_nw_passage', '瀑后归径', '女娲秘境'],
    ['m_nw_spring', '双息灵泉', '月湖'], ['m_nw_temple', '千丝织天殿', '女娲神殿'], ['m_cy_gate', '苍月城', ''], ['m_cy_manor', '苍月城主府', '苍月城'], ['m_cy_guiying', '桂影院', '苍月城西街'], ['m_cy_north', '白岩沉坛', '苍月北郊'], ['m_xx_b1', '阴湿密道', '白岩之下'], ['m_xx_b2', '炼魂密室', '白岩之下'],
    ['wyt_base', '塔下荒原', '万妖塔'], ['wyt_f1', '彼岸花海', '万妖塔第一层'], ['wyt_f2', '北关雪城', '万妖塔第二层'], ['wyt_f3', '沉渊龙宫', '万妖塔第三层'], ['wyt_f4', '焚羽丹房', '万妖塔第四层'], ['wyt_f5', '山神古城', '万妖塔第五层'], ['wyt_f6', '阴兵宫城', '万妖塔第六层']];
  // 琴音：[曲子, 名字, 在哪儿听得到]；T: 开头的跟着现在用的曲子走
  const Q = [['T:title', '星河遥', '开始界面'], ['T:plaza', '云空遥', '天剑宗演武广场'], ['T:hall', '天剑殿钟', '天剑大殿'], ['T:qingzhu', '清光升', '青竹小院'], ['lib_r1228_cjg', '书香晴日', '藏经阁'], ['lib_r875_xh01', '夜色星亭', '星湖、四象剑坪'], ['lib_r875_lib07', '松风行', '松风林道'], ['lib_r227_map_linforest', '山外树林', '山外树林'],
    ['lib_r875_qy08', '箫笛剑舞', '青阳镇'], ['lib_r227_yicui', '倚翠楼', '青阳镇倚翠楼'], ['lib_r227_changle', '长乐坊', '青阳镇长乐坊'], ['lib_r227_map_zuixian', '醉仙楼', '玄天城醉仙楼'], ['lib_r227_map_heifeng', '黑风寨', '黑风谷、黑风寨'], ['lib_r227_map_xtcity', '玄天城', '玄天城'], ['lib_r227_map_tingyulou', '听雨楼', '玄天城听雨楼'], ['lib_r227_yunlai', '云来客栈', '玄天城云来客栈'],
    ['lib_r227_map_paimai', '玄元拍卖场', '玄天城玄元拍卖场'], ['lib_r227_diandeng', '点灯', '玄天城点灵灯那一夜'], ['lib_r227_map_luoyun', '落云岭', '落云岭、落云谷'], ['T:youying', '幽影暗林', '幽影林'], ['T:nuwa', '月界神泉', '女娲秘境'], ['T:nwtemple', '天宫织锦', '千丝织天殿'], ['lib_r227_map_cangyue', '苍月城', '苍月城'], ['lib_zheng1436', '少年战歌', '为正义而战的时候'],
    ['T:battle', '武侠快打', '寻常打斗'], ['T:boss', '剑风疾 · 对决', '首领战']];
  const LIB = () => (window.BGM_LIB && BGM_LIB.tracks) || {}, song = q => q[0].startsWith('T:') ? ((window.BGM29 && BGM29.T) || {})[q[0].slice(2)] : q[0], songs = () => Q.filter(q => { const t = LIB()[song(q)]; return t && t.file; });

  // ---------- 去过哪些地方 ----------
  let ILLU = null, SEEN = new Set(); const KEY = 'gx_gallery';
  const own = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
  function scan() { SEEN = new Set(own()); if (!ILLU) return; const M = ILLU.maps || {}; for (const s of ['auto', '1', '2', '3']) { try { const d = JSON.parse(localStorage.getItem('gx_save_' + s) || 'null'); for (const m in ((d && d.flags && d.flags.visited) || {})) if (M[m]) SEEN.add(M[m]); } catch (e) {} } }
  const fetchIllu = () => { if (!ILLU) fetch('r478/illu.json?v=7').then(r => r.json()).then(j => { ILLU = j; scan(); }).catch(() => {}); };
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (name) { const r = o.apply(this, arguments); setTimeout(() => { try { if (!S.started) return; const go = () => { const k = (ILLU.maps || {})[name]; if (!k) return; const a = own(); if (!a.includes(k)) { a.push(k); localStorage.setItem(KEY, JSON.stringify(a)); } }; if (ILLU) go(); else fetch('r478/illu.json?v=7').then(q => q.json()).then(j => { ILLU = j; go(); }).catch(() => {}); } catch (e) {} }, 2500); return r; })(tileSetMap);

  // ---------- 状态 ----------
  let OPEN = 0, tab = 0, pg = 0, pq = 0, T0 = 0, view = null, press = null, flip = 0, flipT = 0, cur = -1, paused = false, was = '';
  const IV = { wyt_base: 2, dh_fang: 2 };   // 换过画的（跟 r478_lore.js 一样）
  const TH = {}, BIG = {}, thumb = k => { let im = TH[k]; if (!im) { im = TH[k] = new Image(); im.decoding = 'async'; im.onload = () => { im.ok = now(); }; im.src = 'r1304wheel/t/' + k + '.webp' + (IV[k] ? '?v=' + IV[k] : V); } return im; }, big = k => { let im = BIG[k]; if (!im) { im = BIG[k] = new Image(); im.decoding = 'async'; im.onload = () => { im.ok = now(); }; im.src = 'r478/illu/' + k + '.webp?v=' + (IV[k] || 1); } return im; };
  const click = () => { try { playSnd('ui_click'); } catch (e) {} }, inR = (p, r, m = 0) => p.x >= r[0] - m && p.x <= r[0] + r[2] + m && p.y >= r[1] - m && p.y <= r[1] + r[3] + m;
  function open() { if (OPEN) return; load(); fetchIllu(); scan(); OPEN = 1; tab = 0; pg = 0; view = null; press = null; T0 = now(); try { input.tapped = null; input.down = false; } catch (e) {} }
  function close() { if (!OPEN) return; OPEN = 0; view = null; press = null; if (cur >= 0) { cur = -1; paused = false; try { BGM29.stop(); setTimeout(() => { try { if (!S.started) playBgm('bgm_title', true); } catch (e) {} }, 350); } catch (e) {} } for (const k in BIG) { BIG[k].src = ''; delete BIG[k]; } try { input.tapped = null; input.down = false; } catch (e) {} }

  // ---------- 画 ----------
  const KAI = () => '"R478Lore","GuxingWKB","GuxingKai",' + (typeof FONT !== 'undefined' ? FONT : 'serif');
  const text = (t, x, y, s, c, al = 'center', sp = 0, w = 600) => { ctx.font = `${w} ${s}px ${KAI()}`; ctx.textAlign = al; ctx.textBaseline = 'middle'; ctx.fillStyle = c; if (sp && 'letterSpacing' in ctx) ctx.letterSpacing = sp + 'px'; ctx.fillText(t, x + (al === 'center' ? sp / 2 : 0), y); if (sp && 'letterSpacing' in ctx) ctx.letterSpacing = '0px'; };
  const put = (k, x, y, w, h, fx, a = 1) => { const im = L[k]; if (!im || !im.ok) return; ctx.save(); if (a !== 1) ctx.globalAlpha *= a; if (fx) { ctx.translate(x + w, y); ctx.scale(-1, 1); ctx.drawImage(im, 0, 0, w, h); } else ctx.drawImage(im, x, y, w, h); ctx.restore(); };
  const CELL = i => [123 + (i % 4) * 262, 209 + (i >> 2) * 188, 248, 139.5], TAB = [[307, 0, 69, 132], [371, 0, 69, 132]], BACK = [1130, 23, 124, 49], PREV = [7.5, 360, 60, 123], NEXT = [1212.5, 360, 60, 123];
  const ROW = i => [738, 110.5 + i * 46, 404, 46], QP = [690, 246, 48, 98], QN = [1146, 246, 48, 98], BP = [813.5, 546.5, 63, 63], BO = [901, 539, 78, 78], BN = [1003.5, 546.5, 63, 63], BAR = [764, 504, 352, 18];
  const held = id => press && press.id === id ? .72 : 1, alts = k => ((ILLU && ILLU.alt) || {})[k] || [k], known = k => SEEN.has(k), pages = () => Math.ceil(P.length / 8), qpages = () => Math.ceil(songs().length / 8);
  function head() { put('bg', 0, 0, 1280, 720); put('title', 43, 14, 252, 87); [['画', '卷'], ['琴', '音']].forEach((t, i) => { const r = TAB[i], on = tab === i; put(on ? 'tab_on' : 'tab_off', ...r); text(t[0], r[0] + 34.5, 44, 27, on ? '#502D0F' : '#FFE7AC'); text(t[1], r[0] + 34.5, 73, 27, on ? '#502D0F' : '#FFE7AC'); }); put('back', ...BACK, 0, held('back')); text('返回', 1192, 47, 23, '#102F31', 'center', 2); }
  function pageP() {
    put('scroll', 62, 117.5, 1156, 546); const s = Math.max(0, 1 - (now() - flipT) / 260), dx = flip * s * s * 60; ctx.save(); ctx.beginPath(); ctx.rect(108, 190, 1064, 405); ctx.clip(); ctx.translate(dx, 0); ctx.globalAlpha *= 1 - s * .7;
    for (let i = 0; i < 8; i++) { const e = P[pg * 8 + i]; if (!e) break; const r = CELL(i), ok = known(e[0]), im = ok ? thumb(e[0]) : null, a = held('c' + i); ctx.save(); ctx.globalAlpha *= a;
      if (ok && im.ok) { const f = Math.min(1, (now() - im.ok) / 220); if (f < 1) put('lock', ...r); ctx.save(); ctx.globalAlpha *= f; ctx.drawImage(im, r[0] + 1, r[1] + 1, r[2] - 2, r[3] - 2); ctx.restore(); } else put('lock', ...r);
      put('frame', ...r); if (ok) { const cx = r[0] + 124, y = r[1] + 158; text(e[1], cx, y, 22, '#173632', 'center', 1.5); const w = ctx.measureText(e[1]).width / 2 + e[1].length * .8 + 14; put('fl', cx - w - 41, y - 6, 41, 12); put('fl', cx + w, y - 6, 41, 12, 1); } ctx.restore(); }
    ctx.restore(); const n = P.filter(e => known(e[0])).length; text('已游历 ' + n + ' 处　·　第 ' + (pg + 1) + ' / ' + pages() + ' 轴', 640, 584, 16, 'rgba(23,54,50,.66)');
    put('arrow', ...PREV, 1, pg > 0 ? held('prev') : .35); put('arrow', ...NEXT, 0, pg < pages() - 1 ? held('next') : .35);
  }
  function pageQ() {
    const Z = songs(), st = (window.BGM29 && BGM29.state && BGM29.state()) || {}; put('qin', 20, 131, 705, 514);
    for (let i = 0; i < 8; i++) { const n = pq * 8 + i, q = Z[n]; if (!q) break; const r = ROW(i), on = n === cur; ctx.save(); ctx.globalAlpha *= held('r' + i); put(on ? 'row_on' : 'row_off', ...r); text(q[1], 940, r[1] + 23, 26, '#102F31', 'center', 3); if (on) { const w = ctx.measureText(q[1]).width / 2 + q[1].length * 1.5; put('seal', 940 - w - 58, r[1] - .5, 47, 47); } ctx.restore(); }
    if (qpages() > 1) { put('arrow', ...QP, 1, pq > 0 ? held('qp') : .3); put('arrow', ...QN, 0, pq < qpages() - 1 ? held('qn') : .3); }
    const q = cur >= 0 ? Z[cur] : null, d = q ? (LIB()[song(q)].dur || 0) : 0, t = q && st.t ? st.t : 0, k = d ? Math.min(1, t / d) : 0; text(q ? '此曲见于　' + q[2] : '点一首，听一听', 940, 491, 16, 'rgba(16,47,49,.7)');
    put('bar', ...BAR); if (k > 0) { const im = L.bar_fill, w = Math.max(26, BAR[2] * k), cl = 16, cr = 36; if (im && im.ok) { const h = im.height; ctx.drawImage(im, 0, 0, cl, h, BAR[0], BAR[1], cl / 2, 18); ctx.drawImage(im, cl, 0, im.width - cl - cr, h, BAR[0] + cl / 2, BAR[1], w - (cl + cr) / 2, 18); ctx.drawImage(im, im.width - cr, 0, cr, h, BAR[0] + w - cr / 2, BAR[1], cr / 2, 18); } }
    put('btn_prev', ...BP, 0, held('bp')); put(q && !paused ? 'btn_pause' : 'btn_play', ...BO, 0, held('bo')); put('btn_next', ...BN, 0, held('bn'));
  }
  const wrap = (s, w) => { const o = []; let l = ''; for (const c of s) { if (ctx.measureText(l + c).width > w && !/[，。、；：！？」』）]/.test(c)) { o.push(l); l = c; } else l += c; } if (l) o.push(l); return o; };
  function pageV() { // 整张画 + 来历
    const e = P[view.i], A = alts(e[0]), k = A[view.a % A.length], im = big(k), a = Math.min(1, (now() - view.t) / 260); ctx.save(); ctx.globalAlpha *= a; ctx.fillStyle = '#0b1b1c'; ctx.fillRect(0, 0, 1280, 720); const th = thumb(e[0]); if (!im.ok && th.ok) ctx.drawImage(th, 0, 0, 1280, 720); if (im.ok) { ctx.save(); ctx.globalAlpha *= Math.min(1, (now() - im.ok) / 260); ctx.drawImage(im, 0, 0, 1280, 720); ctx.restore(); }
    const g = ctx.createLinearGradient(0, 470, 0, 720); g.addColorStop(0, 'rgba(6,16,18,0)'); g.addColorStop(1, 'rgba(6,16,18,.82)'); ctx.fillStyle = g; ctx.fillRect(0, 470, 1280, 250); const lo = view.lore; ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 5; ctx.font = `44px "R478Title",${typeof BRUSH !== 'undefined' ? BRUSH : 'serif'}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'; ctx.fillStyle = '#f7ecd0'; ctx.fillText(e[1], 60, 606); const tw = ctx.measureText(e[1]).width; if (e[2]) text(e[2], 60 + tw + 20, 594, 19, 'rgba(240,230,205,.8)', 'left');
    if (lo) { ctx.font = `500 22px ${KAI()}`; const Ls = wrap(lo, 1100); Ls.slice(0, 3).forEach((l, i) => text(l, 62, 636 + i * 31, 22, '#f2ead6', 'left', 0, 500)); } ctx.shadowBlur = 0; ctx.shadowColor = 'transparent';
    put('back', ...BACK, 0, held('back')); text('返回', 1192, 47, 23, '#102F31', 'center', 2); if (A.length > 1) { put('arrow', ...PREV, 1, held('prev')); put('arrow', ...NEXT, 0, held('next')); } ctx.restore(); }
  function draw() { ctx.save(); ctx.setTransform(cv.width / W, 0, 0, cv.height / H, 0, 0); const s = W / 1280; if (s !== 1 || H !== 720) ctx.scale(s, H / 720); ctx.imageSmoothingQuality = 'high'; ctx.globalAlpha = Math.min(1, (now() - T0) / 240);
    if (!ready()) { ctx.fillStyle = 'rgba(8,24,26,.72)'; ctx.fillRect(0, 0, 1280, 720); text('展卷中……', 640, 360, 26, '#e9f3ee'); ctx.restore(); return; }
    if (!(view && now() - view.t > 260)) { head(); tab ? pageQ() : pageP(); } if (view) pageV(); ctx.restore(); }
  drawToast = (o => function () { const r = o.apply(this, arguments); if (OPEN) try { draw(); } catch (e) { console.warn('R1304A', e); OPEN = 0; } return r; })(drawToast);

  // ---------- 点 ----------
  function play(n) { const Z = songs(); if (!Z.length) return; n = (n + Z.length) % Z.length; cur = n; paused = false; pq = n >> 3; try { BGM29.play(song(Z[n]), { at: 0, fin: .3, fout: .35 }); } catch (e) { try { BGM29.audition(song(Z[n])); } catch (er) {} } }
  function toggle() { if (cur < 0) return play(pq * 8); const a = typeof AUD !== 'undefined' && AUD.bgm && AUD.bgm.a; if (!a) return play(cur); paused = !paused; try { paused ? a.pause() : a.play().catch(() => {}); } catch (e) {} }
  const turn = d => { const n = pg + d; if (n < 0 || n >= pages()) return; pg = n; flip = d; flipT = now(); for (let i = 0; i < 8; i++) { const e = P[pg * 8 + i]; if (e && known(e[0])) thumb(e[0]); } };
  function at(p) { if (inR(p, BACK, 8)) return 'back'; if (view) { if (alts(P[view.i][0]).length > 1) { if (inR(p, PREV, 16)) return 'prev'; if (inR(p, NEXT, 16)) return 'next'; } return 'shut'; }
    for (let i = 0; i < 2; i++) if (inR(p, TAB[i], 2)) return 't' + i; if (!tab) { if (inR(p, PREV, 14)) return 'prev'; if (inR(p, NEXT, 14)) return 'next'; for (let i = 0; i < 8; i++) if (P[pg * 8 + i] && inR(p, CELL(i), 6)) return 'c' + i; return ''; }
    if (qpages() > 1) { if (inR(p, QP, 6)) return 'qp'; if (inR(p, QN, 6)) return 'qn'; } if (inR(p, BP, 6)) return 'bp'; if (inR(p, BO, 4)) return 'bo'; if (inR(p, BN, 6)) return 'bn'; for (let i = 0; i < 8; i++) if (songs()[pq * 8 + i] && inR(p, ROW(i))) return 'r' + i; return ''; }
  function hit(id, dx) {
    if (Math.abs(dx) > 70 && !tab && !view) return turn(dx < 0 ? 1 : -1); if (Math.abs(dx) > 70 && tab && qpages() > 1) { pq = Math.max(0, Math.min(qpages() - 1, pq + (dx < 0 ? 1 : -1))); return; } if (!id || Math.abs(dx) > 30) return;
    click(); if (id === 'shut') { view = null; return; } if (id === 'back') { if (view) view = null; else close(); return; } if (view) { const n = alts(P[view.i][0]).length; view.a = (view.a + (id === 'next' ? 1 : n - 1)) % n; big(alts(P[view.i][0])[view.a]); return; }
    if (id === 't0' || id === 't1') { tab = +id[1]; return; } if (id === 'prev') return turn(-1); if (id === 'next') return turn(1); if (id === 'qp') { pq = Math.max(0, pq - 1); return; } if (id === 'qn') { pq = Math.min(qpages() - 1, pq + 1); return; }
    if (id === 'bp') return play(cur < 0 ? 0 : cur - 1); if (id === 'bn') return play(cur < 0 ? 0 : cur + 1); if (id === 'bo') return toggle(); if (id[0] === 'r') { const n = pq * 8 + +id[1]; return n === cur ? toggle() : play(n); }
    if (id[0] === 'c') { const i = pg * 8 + +id[1], e = P[i]; if (!known(e[0]) && !TEST) { try { toast('还没走到这里', 1500); } catch (er) {} return; } if (!known(e[0])) SEEN.add(e[0]); const M = (ILLU && ILLU.maps) || {}, m = Object.keys(M).find(q => M[q] === e[0]), lo = m && window.R478 && R478.lore(m); view = { i, a: 0, t: now(), lore: lo && lo.text || '' }; thumb(e[0]); big(alts(e[0])[0]); } }
  const pos = e => { const p = toLogical(e); return { x: p.x * 1280 / W, y: p.y * 720 / H }; }, stop = e => { try { e.stopImmediatePropagation(); e.preventDefault(); input.tapped = null; input.down = false; } catch (er) {} };
  let eatUp = false;
  window.addEventListener('pointerdown', e => { if (!OPEN || e.target !== cv) return; stop(e); eatUp = true; if (now() - T0 < 200) return; const p = pos(e); press = { id: at(p), x: p.x, lx: p.x, pid: e.pointerId }; }, true);
  window.addEventListener('pointermove', e => { if (!OPEN) return; if (press && e.pointerId === press.pid) press.lx = pos(e).x; stop(e); }, true);
  const up = e => { if (!OPEN && !eatUp) return; const q = press; press = null; eatUp = false; try { input.down = false; } catch (er) {} if (OPEN && q && e.type === 'pointerup') { stop(e); try { const p = pos(e); hit(q.id === at(p) || Math.abs(p.x - q.x) > 70 ? q.id : '', p.x - q.x); } catch (er) { console.warn('R1304A', er); } } };
  window.addEventListener('pointerup', up, true); window.addEventListener('pointercancel', up, true);
  for (const n of ['click', 'touchstart', 'touchend', 'mousedown', 'mouseup']) window.addEventListener(n, e => { if (OPEN && e.target === cv) try { e.stopImmediatePropagation(); } catch (er) {} }, true);
  window.addEventListener('keydown', e => { if (!OPEN) return; e.stopImmediatePropagation(); if (e.key === 'Escape') { if (view) view = null; else close(); } else if (e.key === 'ArrowRight') tab ? play(cur + 1) : view || turn(1); else if (e.key === 'ArrowLeft') tab ? play(cur < 0 ? 0 : cur - 1) : view || turn(-1); }, true);
  window.R1304A = { open, close, get isOpen() { return !!OPEN; }, P, Q, songs, song, get seen() { return SEEN; }, tab(n) { tab = n; }, page(n) { tab ? pq = n : pg = n; }, look(i) { hit('c' + i, 0); }, play, ready };
})();
