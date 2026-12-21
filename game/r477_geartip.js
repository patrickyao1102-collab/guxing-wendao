// ================= R477 · 装备详情框（只进测试版）=================
// 作者 11-28 23:16 看了「断金切玉 +5」的详情框：「你这个装备排列让我看都看不懂……QQ华夏、剑网三的装备怎么排列的？你这样弄在一起根本就没法看。」
// 原来：副属性、灵窍、强化、说明全写成一大段字挤在一起（r467 的 descOf 拼出来的那段）。
// 现在：照网游的排法——分区、一条一行、颜色区分。全游戏看装备详情都走这一个文件：
//   GEAR_TIP.open(id, 选项)      弹出的详情框（深色描金底，和原来行囊里那款一样；内容多了自动变高，再多就能上下滑，不缩字）
//   GEAR_TIP.inline(id, x, y, w, h, 选项)   嵌在别的面板里（铁匠铺右边那一栏），排法、颜色一模一样，只是没有外框
//   GEAR_TIP.brief(id)           一句话的简介（行囊下面那一条、获得物品框里那一行用：「红装 · 副属性 5 条 · 灵窍 3 · +5」）
//   GEAR_TIP.hot(id, 方框, 选项)  在这一帧登记「这里画着一件装备」：按住 0.35 秒（手机，松手就收）/ 悬停 0.35 秒（电脑，挪开就收）看属性，右键（电脑）弹带「关闭」的详情；选项 tap:true 时点一下就弹
// 从上到下六个区（没有的区整个不画），区与区之间一条淡淡的分隔线：
//   1 抬头：图标 + 名字（按品级上色）+「+5」；第二行小字：部位 · 境界档 + 品级字样
//   2 主属性：大一号的白字，一条一行；和身上那件比的 ▲▼ 写在每行右边（绿涨红跌）
//   3 副属性：一条一行，淡蓝；特殊类（吸血、反震、定心、先机、怒意、克制）淡紫；摇到上限的那条行尾挂一个小「最大」（作者 11-29 05:05：原来写「极」）
//   4 灵窍：小标题「灵窍 3」，每个窍一行，前面小圆点按五行上色；空窍「○ 空窍」灰色
//   5 强化：「强化 +3」（作者 23:31：不用星星，直接写几级）+ 下一行强化带来的那一条
//   6 说明：灰色斜体的物品描述；最后一行小字「需要 6 级」（等级不够写红色）
// 调用的地方：r103（行囊·装备页点装备）、本文件（行囊·背包页点装备）、r389_panel（装备面板）、r402_shop（铁匠铺）、
//   r467_gearfuse（剑炉：装备格子长按 / 右键，右边那件点图标或「详情」）、itemget_frame（获得物品：点那一行）。
(function () {
  const KIT = window.R386_KIT;
  if (!KIT || typeof ITEM_DB === 'undefined' || typeof S === 'undefined' || typeof cv === 'undefined') return;
  const { BR, KAI, NUM } = KIT;
  const GF = () => window.GEARFUSE, CR = () => window.CRAFT, G6 = () => window.GEAR6;
  const KEYS = ['atk', 'def', 'maxhp', 'maxmp', 'spd', 'baseHeal'];
  const SN = { atk: '攻击', def: '防御', maxhp: '气血', maxmp: '灵力', spd: '身法', baseHeal: '基础治疗' };
  const SLOT_CN = { weapon: '武器', wrist: '护腕', armor: '衣服', shoe: '鞋子', acc: '饰品' };
  // ---- 颜色（深色底上用）----
  const COL = {
    main: '#f4efe4',          // 主属性：白
    sub: '#9fd0ff',           // 副属性：淡蓝
    sp: '#d2b2ff',            // 特殊类副属性：淡紫
    top: '#ffd75a',           // 「极」字徽记的底
    title: '#c8b37c',         // 小标题（灵窍 3）
    dim: '#7d8687',           // 空窍、暗星、小注
    up: '#8fe08a', down: '#ff8a7a',
    star: '#ffd75a',              // 强化几级、名字后面的 +5
    bonus: '#a8e08f',         // 强化带来的那一条
    set: '#9fd4c0',           // 套装
    lore: '#a89a86',          // 说明：淡褐灰
    head2: '#a6aea6', line: 'rgba(194,173,120,.26)' };
  // 灵窍小圆点：金黄、木绿、水蓝、火红、土褐
  const ELC = { jin: '#f2cf4a', mu: '#6fd36a', shui: '#58a8ff', huo: '#ff5b45', tu: '#b98a55' };
  const ELN = { jin: '金', mu: '木', shui: '水', huo: '火', tu: '土' };
  const SPECIAL0 = { xx: 1, fz: 1, dx: 1, xj: 1, ny: 1, ke: 1 }, SPECIAL = new Proxy(SPECIAL0, { get: (o, k) => window.R1220ATTR ? (R1220ATTR.isSpecial(k) ? 1 : 0) : o[k] });   // R1220：特殊属性 9 条
  const baseName = s => String(s || '').replace(/ \+\d+$/, '').replace(/（(下品|中品|上品|极品|绝品)）$/, '');
  const hero = () => S.hero || {};
  const refLv = id => { try { const f = GF(); if (f && f.refLv) return f.refLv(id); } catch (e) {} return ((hero().refine || {})[id]) || 0; };

  // =====================================================================================================
  // 一、读一件装备：拆成六个区要的东西
  // =====================================================================================================
  // R1219ADV（作者 12-19「这种进阶类仙器，要表明当前品阶是什么的」）：能在剑炉逐境进阶的三件（星痕剑、昼夜轮、流云仙衣）
  //   读出当前阶：阶名 = 剑炉进阶用的境界名（练气…无上，共九阶），颜色按品质色从白到金逐阶升；第九阶写「已满阶」。
  // 作者 12-19 15:13 纠正：阶名就是境界，对应穿戴等级段（练气 1–10、凝丹 11–20、引魂 21–30……每境 10 级），和品质颜色无关——统一用暗金色，写等级段。
  const ADV_COL = '#c8b37c';
  function advOf(id) { try { const it = ITEM_DB[id]; if (!it || !window.R844) return null; const b = it.base || id; let st = 0;
      if (b === 'a_liuyun') { if (!window.R858 || !R858.stage) return null; st = R858.stage(); }
      else if (window.R818 && b === R818.ID) st = R844.stage(true);
      else if (window.WX5 && WX5.isXH && WX5.isXH(b)) st = R844.stage(false);
      else return null;
      st = Math.max(1, Math.min(9, st | 0)); return { st, max: 9, name: R844.realm(st) + '境', col: ADV_COL, lv: ((st - 1) * 10 + 1) + '–' + (st * 10) + ' 级', req: (st - 1) * 10 + 1, full: st >= 9 }; } catch (e) { return null; } }
  const advText = A => A ? A.name + '（' + A.lv + '）· 需要 ' + A.req + ' 级' : '';   // 进阶等级（12-19）：写明穿戴等级 = 当前境界起始级
  // R1219ADV：「说明」区只留这件装备的来历。r467 的 desc 会把「没有副属性。镶嵌孔位…」这类读数拼进去（老的拼接还被写回过一次，会重复），
  //   上面几个区已经分开列了，这里一律删掉；仙衣那句「防御随修为成长，无需强化」也与现在能进阶、能强化不符，一并去掉。描述原文不动。
  const loreClean = s => String(s || '').replace(/【[^】]*装(?: · 仙器)?】/g, '').replace(/没有副属性。/g, '').replace(/副属性：[^。]*。/g, '')
    .replace(/镶嵌孔位[　 ][^。]*。/g, '').replace(/强化 \+5：[^。]*。/g, '').replace(/强化特殊属性：[^。]*。/g, '').replace(/旧珠余韵：[^。]*。/g, '')
    .replace(/防御随修为成长，无需强化。|防御可在剑炉逐境进阶，也能强化。/g, '').trim();
  function autoCmp(id) { const it = ITEM_DB[id]; if (!it || !it.slot) return null; const w = (hero().equip || {})[it.slot]; return w && w !== id && ITEM_DB[w] ? w : null; }
  function model(id, o) {
    const it = ITEM_DB[id]; if (!it || !it.slot) return o && o.item && window.GEAR_TIP_ITEM ? GEAR_TIP_ITEM(id, o) : null; o = o || {};   // 12-19：o.item 时非装备（丹药 / 秘籍 / 材料 / 灵石 / 修为）也用这个弹层，内容由 r1219qrew/rewtip.js 给
    const f = GF(), cr = CR(), g6 = G6(), lv = refLv(id);
    const cmp = o.cmp === undefined || o.cmp === 'auto' ? autoCmp(id) : (o.cmp && o.cmp !== id && ITEM_DB[o.cmp] ? o.cmp : null), ci = cmp ? ITEM_DB[cmp] : null;
    const M = { id, it, lv, cmp, cmpName: ci ? ci.name : '', cmpWho: o.who || '' };
    // 1 抬头
    let gi = -1; try { gi = f ? f.gradeOf(id) : -1; } catch (e) {}
    const gw = f && gi >= 0 ? f.GRADES[gi][0] + '装' : '';
    let tier = ''; const xian = !!(f && f.XIAN && f.XIAN[id]);
    try { if (xian) tier = '仙器'; else { const t = (g6 && g6.tierOf(id)) || (f && f.tierOfId ? f.tierOfId(id) : ((it.lvReq || 0) >= 11 ? 2 : 1)); tier = (g6 && g6.TIER_CN && g6.TIER_CN[t]) || ['', '练气档', '凝丹档'][t] || ''; } } catch (e) {}
    M.head = { name: baseName(it.name), col: (window.GEAR_COL && GEAR_COL(id)) || '#e9d9a8', slot: SLOT_CN[it.slot] || '', tier, gw, wx: (window.WX5 && WX5.GEAR && WX5.GEAR[id] && WX5.WX[WX5.GEAR[id]]) ? WX5.WX[WX5.GEAR[id]].n + '性' : '', el: (window.WX5 && WX5.GEAR && WX5.GEAR[id]) || (it.wx && /~/.test(id) ? it.wx : null) || null,
      only: !!it.heroOnly || (!o.book833 && window.ALLY_EQ_OK && !ALLY_EQ_OK(id)) };
    // 2 主属性
    M.main = KEYS.filter(k => it[k] || (ci && ci[k])).map(k => { const v = it[k] || 0; return { k, n: SN[k], v, d: ci ? v - (ci[k] || 0) : null }; });
    // 3 副属性
    M.subs = []; M.note = '';
    try { if (f && cr) { const t = f.tierOfId ? f.tierOfId(id) : 1;
      for (const ln of f.linesOf(id)) { const [k, v] = cr.parse(ln); M.subs.push({ t: cr.subText(k, v), sp: !!SPECIAL[k], top: f.isTop ? f.isTop(ln, t) : false }); } } } catch (e) {}
    if (it.r467shop) M.note = '买到手随机带一两样：副属性或者孔（到手才知道）';
    // 4 灵窍
    M.socks = [];
    try { if (f && f.socksOf(id)) { for (const tok of f.gemsOf(id)) { if (!tok) { M.socks.push(null); continue; }
        const s = String(tok), l = f.tokLine(s, it.slot), mat = s.startsWith('m:'), gid = mat ? s.split(':')[1] : (f.tokItem ? f.tokItem(s) : cr.gemId(s.replace(/\d+$/, ''), +((/(\d+)$/.exec(s) || [])[1] || 1)));
        let el = mat ? ((/^(?:el|res)_(\w+)$/.exec(l ? l[0] : '') || [])[1] || (window.WX5 && WX5.GEAR && WX5.GEAR[gid]) || ((cr.MAT || {})[gid] || {}).wx) : s.replace(/\d+$/, '');
        const q = f.tokInfo ? f.tokInfo(s, id) : null;   // r491（11-29 作者新规矩）：五行灵珠记 wx、固定值宝石记 fix_<攻击/气血/防御>；跟穿戴者本命对不上的「X系伤害」带一句灰字 hint
        M.socks.push({ gid, tok:s, el: q ? q.el : el, name: (ITEM_DB[gid] || {}).name || '灵珠', eff: q ? q.eff : l ? cr.subText(l[0], l[1]) : '', hint: q ? q.hint : '', col: q ? q.col : null }); } } } catch (e) {}
    // 5 强化
    if (lv > 0 && !it.bound818) {
      const line = f?.refSpecial(id);
      const saved = f?.recOf(id)?.refine841;
      const preview = saved ? '恢复 ' + cr.lineText(saved) : '20% 概率领悟强化特殊属性';
      M.ref = window.R1220ATTR ? R1220ATTR.refModel(id, lv, line, saved) : { lv, max: 5, bonus: '暴击率 +3%', done: lv === 5, special: line ? cr.lineText(line) : '', preview };
    }
    try { if (window.R1220ATTR) M.talent = R1220ATTR.talentModel(id); } catch (e) {}   // R1220：仙器功能 / 仙器天赋（+7 激活）
    // 旧珠补偿仍按原存档显示。
    try { const r = f && f.recOf(id);
      if (r && r.leg) { const t = KEYS.filter(k => r.leg[k]).map(k => SN[k] + ' +' + r.leg[k]).join('、'); if (t) M.leg = '旧珠余韵：' + t + '（老存档里镶过的灵珠化进了这件装备，已算在主属性里）'; } } catch (e) {}
    // 套装
    try { const st = window.GEAR5 && GEAR5.setOfItem(it.base || ((hero().fg || {})[id] || {}).b || id); if (st) M.set = { n: st.name + '套装', t: (st.parts ? '四件齐：' : '') + st.text }; } catch (e) {}
    // R860 · 昼夜轮对蚀日按兵器件计数，已有蚀日部件时详情里同样列出套装进度。
    const own847=window.R847?.of(id),suit=own847||(window.R847&&window.R818&&id===R818.ID&&R847.state(R847.byWho.get('luochen')).owned>1?R847.byWho.get('luochen'):null);
    if(suit){
      M.set=null;
      const st=R847.state(suit);
      M.set847={suit,st};
    }
    // 作者 12-22：八卦打出的装备带卦——详情最底下列出穿戴者凑到了几卦、哪几档生效
    try { const g = window.R847 && R847.guaOf(id); if (g) { const w = R847.wearer(id) || 'hero'; M.gua = { g, who: w, have: R847.guaHave(w) }; } } catch (e) {}
    // 6 说明
    let lore = ''; try { lore = it.lore467 !== undefined ? it.lore467 : it.desc; } catch (e) {}
    lore = String(lore || '').replace(/（需要[^）]*）/g, '').replace(/^【[^】]*】/, '').replace(/^买到手随机[^。]*。/, '').trim();
    { const L2 = window.EQUIP_LORE && EQUIP_LORE[it.base || ((hero().fg || {})[id] || {}).b || id]; if (L2 && lore.length < 24) lore = L2; }   // 原来的一句太短：换成行囊原来写的来历
    lore = loreClean(lore); M.adv = advOf(id);   // R1219ADV
    M.lore = own847?'':lore; M.req = it.lvReq || 0; M.reqOk = (hero().lv || 1) >= M.req;
    return M; }

  // 一句话的简介：放在只有一两行地方的（行囊下面那一条、获得物品框、装备面板下面那一栏）
  function brief(id) { const M = model(id, { cmp: null }); if (!M) return ''; const a = [];
    const n=M.subs.length;
    a.push(n ? '副属性 ' + n + ' 条' : M.note ? '随机带一两样' : '没有副属性');
    if (M.lv) a.push('强化 +' + M.lv);
    return a.join(' · '); }

  // =====================================================================================================
  // 二、排版：把一件装备排成一行一行（每行记着高度和怎么画），弹框、嵌入两种用法共用
  // =====================================================================================================
  const F = (sz, wt, it, fam) => (it ? 'italic ' : '') + (wt || 500) + ' ' + sz + 'px ' + (fam || KAI());
  function txt(s, x, y, font, col, align) { ctx.font = font; ctx.fillStyle = col; ctx.textAlign = align || 'left'; ctx.textBaseline = 'middle'; ctx.fillText(s, x, y); return ctx.measureText(s).width; }
  function wrapLines(s, w, font) { ctx.font = font; const out = []; let ln = ''; for (const ch of String(s || '')) { if (ctx.measureText(ln + ch).width > w && ln && !/[，。、；：！？」）…—]/.test(ch)) { out.push(ln); ln = ch; } else ln += ch; } if (ln) out.push(ln); return out; }
  function badge(s, x, y, bg, fg) { ctx.font = F(14, 800); const w = ctx.measureText(s).width + 10; ctx.save(); if (typeof roundRect === 'function') roundRect(x, y - 10, w, 20, 5); else { ctx.beginPath(); ctx.rect(x, y - 10, w, 20); } ctx.fillStyle = bg; ctx.fill(); ctx.restore(); txt(s, x + w / 2, y + 1, F(14, 800), fg, 'center'); return w; }

  function rows(M, w) {
    const R = [], sec = () => { if (R.length) R.push({ h: 13, sep: 1, draw(x, y) { ctx.fillStyle = COL.line; ctx.fillRect(x, y + 6, w, 1); } }); };
    // 2 主属性
    if (M.main.length) { sec();
      for (const s of M.main) R.push({ h: 30, draw(x, y) { const c = y + 15; txt(s.n, x, c, F(22, 700), COL.main); txt((s.v >= 0 ? '+' : '') + s.v, x + (s.k==='baseHeal'?108:58), c, F(22, 700, 0, NUM()), s.v < 0 ? COL.down : COL.main);
        if (s.d) txt((s.d > 0 ? '▲ ' : '▼ ') + Math.abs(s.d), x + w, c + 1, F(18, 700, 0, NUM()), s.d > 0 ? COL.up : COL.down, 'right'); else if (s.d === 0) txt('—', x + w, c, F(16, 600), COL.dim, 'right'); } });
      if (M.cmp) R.push({ h: 22, draw(x, y) { txt('▲▼ 和' + (M.cmpWho ? M.cmpWho : '') + '身上的「' + baseName(M.cmpName) + '」比', x + w, y + 10, F(14, 500), COL.dim, 'right'); } }); }
    if(M.set847){
      sec();
      const {suit,st}=M.set847;
      R.push({h:32,draw(x,y){
        txt(suit.owner+' · '+suit.name+'套',x,y+15,F(20,700),COL.star);
        txt('集齐 '+st.owned+'/5   穿戴 '+st.worn+'/5',x+w,y+15,F(16,600),COL.title,'right');
      }});
      suit.fx.forEach(([text],i)=>{
        const n=R847.levels[i],on=st.worn>=n;
        R.push({h:27,draw(x,y){
          txt(n+' 件   '+text,x,y+13,F(17,600),on?COL.set:COL.sub);
          txt(on?'已激活':'未激活',x+w,y+13,F(15,600),on?COL.up:COL.dim,'right');
        }});
      });
    }
    // 3 副属性
    if (M.subs.length || M.note) { sec();
      for (const s of M.subs) R.push({ h: 27, draw(x, y) { const c = y + 13, tw = txt(s.t, x, c, F(19, 600), s.sp ? COL.sp : COL.sub); if (s.top) { if (window.R882?.on?.()) txt('最大', x + tw + 10, c + 1, F(14, 800), '#e3c27a'); else badge('最大', x + tw + 8, c, COL.top, '#2a1a06'); }   /* R882：去掉亮黄胶囊，只写暗金「最大」二字（作者 11-29 定「最大」不要「极」） */   /* 作者 11-29 05:05：「极」改「最大」——这一条摇到了当前这件装备的上限（以后高档装备上限更高） */ } });
      if (M.note) for (const l of wrapLines(M.note, w, F(17, 500))) R.push({ h: 25, draw(x, y) { txt(l, x, y + 12, F(17, 500), COL.sub); } }); }
    if (M.socks.length) { sec();
      R.push({h:28,draw(x,y){txt('镶嵌孔位',x,y+13,F(16,700),COL.title);}});
      R.push({h:37,draw(x,y){R813.sockets(M.socks,x,y,w,32);}});
      for(const g of M.socks) if(g?.eff) for(const l of wrapLines(g.name+' · '+g.eff+(g.hint?' · '+g.hint:''),w,F(15,500)))
        R.push({h:21,draw(x,y){txt(l,x,y+10,F(15,500),COL.sub);}});
    }
    // 5 强化
    if (M.ref) { sec(); const r = M.ref;
      R.push({ h: 30, draw(x, y) { const c = y + 15; const tw = txt('强化', x, c, F(19, 700), COL.title); txt('+' + r.lv, x + tw + 10, c + 1, F(21, 700, 0, NUM()), COL.star); } });
      if (r.line2 !== undefined) { for (const l of wrapLines(r.line2 || '', w, F(r.done ? 17 : 15, 600))) R.push({ h: 25, draw(x, y) { txt(l, x, y + 12, F(r.done ? 17 : 15, 600), r.done ? COL.bonus : COL.dim); } }); }
      else R.push({ h: 26, draw(x, y) { txt(r.done ? r.bonus : '到 +5 暴击率 +3% · ' + r.preview, x, y + 12, F(r.done ? 18 : 15, 600), r.done ? COL.bonus : COL.dim); } });
      if (r.special) R.push({ h: 27, draw(x, y) { txt('强化特殊属性　' + r.special, x, y + 13, F(18, 700), COL.star); } });
    }
    // R1220 仙器：功能 + 天赋（未激活灰显「+7 激活」）
    if (M.talent) { sec(); const t = M.talent;
      if (t.func) for (const l of wrapLines(t.func, w, F(15, 500))) R.push({ h: 22, draw(x, y) { txt(l, x, y + 11, F(15, 500), COL.sub); } });
      if (t.name) { R.push({ h: 29, draw(x, y) { const c = y + 14, tw = txt('仙器天赋 · ' + t.name, x, c, F(18, 700), t.on ? COL.star : COL.dim); if (!t.on) txt('（' + t.need + '）', x + tw + 8, c, F(15, 600), COL.dim); } });
        for (const l of wrapLines(t.text, w, F(15, 500))) R.push({ h: 22, draw(x, y) { txt(l, x, y + 11, F(15, 500), t.on ? COL.sub : COL.dim); } }); } }
    // 套装
    if (M.set) { sec(); R.push({ h: 26, draw(x, y) { txt(M.set.n, x, y + 12, F(16, 700), COL.set); } });
      for (const l of wrapLines(M.set.t, w, F(16, 500))) R.push({ h: 23, draw(x, y) { txt(l, x, y + 11, F(16, 500), COL.set); } }); }
    if (M.gua) { sec(); const G = M.gua, n = G.have.size, nm = G.who === 'hero' ? '叶孤星' : ((window.PARTY_DB || {})[G.who] || {}).name || '';
      R.push({ h: 30, draw(x, y) { txt('八卦', x, y + 15, F(19, 700), COL.star); txt(nm + ' 已凑 ' + n + ' / 8 卦', x + w, y + 15, F(16, 600), COL.title, 'right'); } });
      R.push({ h: 34, draw(x, y) { const r = 12; for (let i = 0; i < 8; i++) { ctx.save(); if (!G.have.has(i)) ctx.globalAlpha = .28; R847.guaSeal(i, x + r + 2 + i * (2 * r + 9), y + 16, r); ctx.restore(); } } });
      for (const [need, text] of R847.GUA_TIERS) { const on = n >= need;
        R.push({ h: 25, draw(x, y) { txt(need + ' 卦   ' + text, x, y + 12, F(16, 600), on ? COL.set : COL.dim); txt(on ? '已激活' : '未激活', x + w, y + 12, F(14, 600), on ? COL.up : COL.dim, 'right'); } }); } }
    // 12-19：非装备物品的「用途 / 学会什么」几行（r1219qrew/rewtip.js 给 M.extra）
    if (M.extra && M.extra.length) { sec(); for (const e of M.extra) { const fz = e.big ? 19 : 17; for (const l of wrapLines(e.t, w, F(fz, 600))) R.push({ h: fz + 8, draw(x, y) { txt(l, x, y + 12, F(fz, 600), e.col || COL.main); } }); } }
    // 6 说明
    if (M.lore || M.leg || M.req) { sec();
      for (const l of wrapLines(M.lore, w, F(17, 500, 1))) R.push({ h: 24, draw(x, y) { txt(l, x, y + 12, F(17, 500, 1), COL.lore); } });
      if (M.leg) for (const l of wrapLines(M.leg, w, F(14, 500))) R.push({ h: 20, draw(x, y) { txt(l, x, y + 10, F(14, 500), COL.dim); } });
      if (M.req) R.push({ h: 24, draw(x, y) { txt(M.adv ? advText(M.adv) : '需要 ' + M.req + ' 级', x, y + 13, F(15, 600), M.reqOk ? '#8d969a' : COL.down); } }); }   // 进阶等级（12-19）：进阶装备写「归元境（31–40 级）· 需要 31 级」
    if (R.length && R[0].sep) R.shift();   // 抬头底下已经有一条线了
    return R; }

  // 抬头（弹框里画；嵌在铁匠铺里时铺子自己有抬头）
  const HEAD_H = 86;
  const WXC = { jin: '#f2cf4a', mu: '#6fd36a', shui: '#58a8ff', huo: '#ff5b45', tu: '#b98a55' }, WXN = { jin: '金', mu: '木', shui: '水', huo: '火', tu: '土' };   // R737：五行标签颜色（同灵窍小圆点那一套）
  function drawHead(M, x, y, w) {
    try { if (M.iconFn) M.iconFn(x + 34, y + 42, 31); else itemIcon(M.id, x + 34, y + 42, 31); } catch (e) {}
    const offset=R847.prefix(M.id,x+80,y+27,32);
    const h=M.head, font=F(M.set847?23:30,400,0,BR());ctx.font=font;let nm=h.name; const lim = w - 84 - offset - (M.lv ? 46 : 0); while (nm.length > 2 && ctx.measureText(nm).width > lim) nm = nm.slice(0, -1); if (nm !== h.name) nm = nm.slice(0, -1) + '…';
    const nw = txt(nm, x + 80 + offset, y + 27, font, h.col); if (M.lv) txt('+' + M.lv, x + 88 + offset + nw, y + 28, F(24, 700, 0, NUM()), COL.star);
    let sx = x + 81; const s1 = [h.slot, h.tier].filter(Boolean).join(' · '); sx += txt(s1, sx, y + 63, F(17, 500), COL.head2);
    // R1219ADV：抬头第二行补当前境界「· 归元境（31–40 级）」，暗金色；放不下时去掉空格
    if (M.adv) { const A = M.adv, fa = F(17, 700), fs = F(15, 500); ctx.font = F(17, 500); const wDot = ctx.measureText(' · ').width; ctx.font = fa; const wN = ctx.measureText(A.name).width;
      const tail0 = '（' + A.lv + '）', tail1 = '（' + A.lv.replace(' ', '') + '）'; ctx.font = fs;
      const rest = (h.el && WXC[h.el] ? 64 : 0) + (h.only ? 10 + ctx.measureText('· 叶孤星专属').width : 0), tail = sx + wDot + wN + ctx.measureText(tail0).width + rest <= x + w ? tail0 : tail1;
      sx += txt(' · ', sx, y + 63, F(17, 500), COL.head2); sx += txt(A.name, sx, y + 63, fa, A.col); sx += txt(tail, sx, y + 64, fs, COL.head2); }
    // R737（作者 12-13）：五行不再写死在装备上（剑炉随机），名字前缀之外，抬头第二行再单独标一个带颜色的五行字（金金色、木绿、水蓝、火红、土黄褐）
    if (h.el && WXC[h.el]) { sx += 12; const c = y + 57, r = 11; ctx.save(); ctx.fillStyle = WXC[h.el]; ctx.globalAlpha = .22; ctx.beginPath(); ctx.arc(sx + r, c, r, 0, 7); ctx.fill(); ctx.globalAlpha = 1; ctx.strokeStyle = WXC[h.el]; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore();
      txt(WXN[h.el], sx + r, y + 63, F(16, 700), WXC[h.el], 'center'); sx += 2 * r + 4; txt('性', sx, y + 63, F(15, 500), WXC[h.el]); sx += 18; }
    // 作者 11-29 05:05：「把『金装』两个字去掉……金、紫、蓝体现在装备名字的颜色上面」→ 品级不再写字，只看名字的颜色
    if (h.only) { sx += M.adv ? 4 : 10; txt('· 叶孤星专属', sx, y + 63, F(15, 500), COL.head2); } }

  // =====================================================================================================
  // 三、弹出的详情框
  // =====================================================================================================
  const BOX_W = 500, PAD = 26, BTN_H = 48, TOP = 14;
  let TIP = null;   // { id, o, sc, drag }
  function open(id, o) { if (!(o && o.item ? model(id, o) : ITEM_DB[id] && ITEM_DB[id].slot)) return false; TIP = { id, o: o || {}, sc: 0, t0: performance.now() }; if (TIP.o.peek) return true;   // 11-29：按住 / 悬停看一眼（peek）不出声、不吃掉别的点按
    try { playSnd('ui_click'); } catch (e) {} try { input.tapped = null; } catch (e) {} return true; }
  function close() { const t = TIP; TIP = null; if (t && t.o.onClose) try { t.o.onClose(); } catch (e) {} }
  function layout() { const M = model(TIP.id, TIP.o); if (!M) return null; const cw = BOX_W - PAD * 2, R = rows(M, cw), ch = R.reduce((a, r) => a + r.h, 0);
    const btn = TIP.o.btns && TIP.o.btns.length ? BTN_H + 22 : 16, maxH = H - 16, h = Math.min(maxH, TOP + HEAD_H + 6 + ch + 8 + btn);
    let x = (W - BOX_W) / 2, y = Math.round((H - h) / 2); const a = TIP.o.anchor;
    if (a) { x = a.x + a.w + 14; if (x + BOX_W > W - 12) x = a.x - BOX_W - 14; if (x < 12) x = Math.max(12, Math.min(W - BOX_W - 12, a.x + a.w / 2 - BOX_W / 2)); y = Math.max(12, Math.min(H - h - 12, a.y + a.h / 2 - h / 2)); }
    const vy = y + TOP + HEAD_H + 6, vh0 = h - (TOP + HEAD_H + 6) - btn, vh = ch + 8 > vh0 ? vh0 - HINT_H : vh0, max = Math.max(0, ch + 8 - vh);   // R1219ADV：放不下时底下留一条给「往上滑看更多」，不再压着最后一行字
    const bs = (TIP.o.btns || []).map((b, i, A) => { const bw = A.length === 3 ? 136 : A.length > 1 ? 180 : 220, gap = A.length === 3 ? 14 : 24, tot = A.length * bw + (A.length - 1) * gap; return Object.assign({}, b, { r: { x: x + BOX_W / 2 - tot / 2 + i * (bw + gap), y: y + h - BTN_H - 16, w: bw, h: BTN_H } }); });
    return { M, R, ch, x, y, h, vy, vh, max, bs }; }
  // 深色描金的底：就是原来行囊详情框用的那一款（lacquer + 四角描金），颜色固定用「玄青」那一套，换主题也不变
  function frame(x, y, w, h) { if (window.R882?.on?.() && R882.nine('tip_9', x, y, w, h)) return; if (TIP?.o.book833) return R833.tipFrame(x,y,w,h);   /* R882：详情弹层统一用乌木 tip_9 */ const keep = { gold: UI.gold, line: UI.line, grainA: UI.grainA }; try { Object.assign(UI, { gold: '#C2AD78', line: 'rgba(143,124,84,.55)', grainA: .12 });
      lacquer(x, y, w, h, { r: 16, corners: true, top: 'rgba(28,50,60,.97)', bot: 'rgba(12,27,35,.98)' }); } finally { Object.assign(UI, keep); } }
  function button(b) { if (TIP?.o.book833) return R833.tipButton(b); if (window.R882?.on?.() && R882.btn(b.r.x, b.r.y, b.r.w, b.r.h, b.label, b.ok === false ? 'disabled' : b.label === '关闭' || b.label === '取消' ? 'normal' : 'primary')) return; const ok = b.ok !== false, st = ok ? (b.primary === false ? 'n' : 'n') : 'd';
    let drew = false; try { drew = KIT.D('button_' + st, b.r.x, b.r.y, b.r.w, b.r.h); } catch (e) {}
    if (!drew) { ctx.save(); roundRect(b.r.x, b.r.y, b.r.w, b.r.h, 10); ctx.fillStyle = 'rgba(20,40,48,.95)'; ctx.fill(); ctx.strokeStyle = '#C2AD78'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.restore(); }
    txt(b.label, b.r.x + b.r.w / 2, b.r.y + b.r.h / 2 + 1, F(20, 700), ok ? '#E9D9A8' : '#7d8687', 'center'); }
  function drawBody(L, sc) { let y = L.vy + 4 - sc; for (const r of L.R) { if (y + r.h > L.vy - 4 && y < L.vy + L.vh + 4) r.draw(L.x + PAD, y); y += r.h; } }
  function scrollBar(x, y, h, sc, max, ch) { if (max <= 0) return; ctx.save(); ctx.fillStyle = 'rgba(194,173,120,.14)'; ctx.fillRect(x, y, 4, h); const th = Math.max(30, h * h / (ch + 8)), ty = y + (h - th) * (sc / max); ctx.fillStyle = 'rgba(233,217,168,.6)'; ctx.fillRect(x, ty, 4, th); ctx.restore(); }
  function fades(x, y, w, h, sc, max) { ctx.save(); if (sc > 2) { const g = ctx.createLinearGradient(0, y, 0, y + 22); const k8 = !!window.R882?.on?.(); g.addColorStop(0, k8 ? 'rgba(30,19,12,.95)' : 'rgba(24,44,54,.95)'); g.addColorStop(1, k8 ? 'rgba(30,19,12,0)' : 'rgba(24,44,54,0)'); ctx.fillStyle = g; ctx.fillRect(x, y, w, 22); }
    if (sc < max - 2) { const g = ctx.createLinearGradient(0, y + h - 30, 0, y + h); const k9 = !!window.R882?.on?.(); g.addColorStop(0, k9 ? 'rgba(26,16,10,0)' : 'rgba(14,30,38,0)'); g.addColorStop(1, k9 ? 'rgba(26,16,10,.96)' : 'rgba(14,30,38,.96)'); ctx.fillStyle = g; ctx.fillRect(x, y + h - 30, w, 30); } ctx.restore(); }
  const HINT_H = 22;   // R1219ADV：提示字挪到滑动区下面那一条里（drawModal 里画）
  let LAST = null;
  const GLOW = (ph, x, y, w, h, id, o) => { try { if (window.GEAR_GLOW) GEAR_GLOW.box(ph, x, y, w, h, id, o); } catch (e) {} };   // 外框按品级发光（r489；没有那个文件就什么都不画）
  function drawModal() { if (!TIP) return; const L = layout(); if (!L) { TIP = null; return; } LAST = L; TIP.sc = Math.max(0, Math.min(L.max, TIP.sc));
    const k = Math.min(1, (performance.now() - TIP.t0) / 140);
    ctx.save(); ctx.globalAlpha = k; if (!TIP.o.peek) { ctx.fillStyle = 'rgba(3,7,11,.55)'; ctx.fillRect(0, 0, W, H); }   // 按住看一眼的不压暗底下
    GLOW(0, L.x, L.y, BOX_W, L.h, L.M.id); frame(L.x, L.y, BOX_W, L.h); GLOW(1, L.x, L.y, BOX_W, L.h, L.M.id); drawHead(L.M, L.x + PAD - 6, L.y + TOP, BOX_W - PAD * 2 + 6);   // 11-29 作者「这个框也要发金光」：按品级给外框加光（r489_goldgear.js；金 > 红 > 橙 > 紫，蓝绿白不加）
    ctx.fillStyle = COL.line; ctx.fillRect(L.x + PAD, L.y + TOP + HEAD_H + 1, BOX_W - PAD * 2, 1);
    ctx.save(); ctx.beginPath(); ctx.rect(L.x + 8, L.vy, BOX_W - 16, L.vh); ctx.clip(); drawBody(L, TIP.sc); fades(L.x + 8, L.vy, BOX_W - 16, L.vh, TIP.sc, L.max); ctx.restore();
    if (L.max > 0 && TIP.sc < L.max - 2) txt('▼ 往上滑看更多', L.x + BOX_W / 2, L.vy + L.vh + HINT_H / 2, F(13, 600), 'rgba(233,217,168,.7)', 'center');   // R1219ADV
    scrollBar(L.x + BOX_W - 16, L.vy + 4, L.vh - 8, TIP.sc, L.max, L.ch);
    for (const b of L.bs) button(b);
    ctx.restore(); }

  // ---- 弹框开着时，所有点按都归它：点按钮、框里上下拖、框外点一下关掉 ----
  const inR = (p, r) => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;
  let downP = null;
  function onDownModal(p) { const L = LAST; if (!L) { close(); return; }
    for (const b of L.bs) if (inR(p, b.r)) { if (b.ok === false) { try { playSnd('ui_cancel'); } catch (e) {} if (b.no) try { b.no(); } catch (e) {} return; } const t = TIP; TIP = null; try { playSnd('ui_click'); } catch (e) {} if (b.on) try { b.on(); } catch (e) { console.warn('R477 btn', e); } if (t && t.o.onClose) try { t.o.onClose(); } catch (e) {} return; }
    if (inR(p, { x: L.x, y: L.y, w: BOX_W, h: L.h })) { TIP.drag = { y0: p.y, s0: TIP.sc }; return; }
    close(); try { playSnd('ui_click'); } catch (e) {} }
  // 嵌入用法登记的滑动区（铁匠铺）：{ key, r, max }
  const SC = {}; let REG = [];
  let HOT = [];
  function hit(p) { for (let i = HOT.length - 1; i >= 0; i--) if (inR(p, HOT[i].r)) return HOT[i]; return null; }
  // ---- 11-29 作者：「打造、合成完中间那件装备，手指按住 / 鼠标悬停要能看到属性」----
  //   手机（触屏）：按在登记过的装备格子上，先不把这一下交给游戏；
  //     · 0.35 秒内松手、没挪 → 原样补一下「点」给游戏（轻点照旧：选主装备、换副装备、选中……；tap:true 的照旧弹详情框）
  //     · 按住满 0.35 秒 → 在格子旁边弹属性框（peek：不压暗、没按钮），松手就收；按住滑到别的装备格上，框跟着换
  //     · 按下后挪开超过 12 像素 → 当成拖动，什么都不做
  //   电脑（鼠标）：停在格子上 0.35 秒弹属性框，挪开就收；左键点照旧（立刻交给游戏）；右键照旧弹带「关闭」的详情框
  const PEEK_MS = 350;
  let PK = null, replaying = false, lastPT = 'mouse', MOUSE = null, HOV = null;
  function peek(h, how) { if (TIP && !TIP.o.peek) return; if (TIP && TIP.id === h.id && TIP.o.anchor && TIP.o.anchor.x === h.r.x && TIP.o.anchor.y === h.r.y) return;
    const t0 = TIP ? TIP.t0 : null; open(h.id, Object.assign({ anchor: h.r, cmp: 'auto' }, h.o.tip || {}, { btns: [], peek: how })); if (t0 != null && TIP) TIP.t0 = t0 - 200; }
  const closePeek = () => { if (TIP && TIP.o.peek) close(); };
  function replay(k) { replaying = true; try { cv.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, cancelable: true, composed: true, clientX: k.cx, clientY: k.cy, pointerId: k.pid, pointerType: k.pt, isPrimary: true, button: 0, buttons: 1 })); } catch (e) { console.warn('R477 replay', e); } finally { replaying = false; } }
  window.addEventListener('pointerdown', e => { if (replaying) return; lastPT = e.pointerType || 'mouse'; if (e.button === 2) return; let p; try { p = toLogical(e); } catch (er) { return; }
    if (TIP && TIP.o.peek) closePeek();   // 悬停看的那个框开着时点一下：收掉，这一下照常交给游戏
    else if (TIP) { e.stopImmediatePropagation(); e.preventDefault(); onDownModal(p); return; }
    HOV = null; const h = hit(p);
    if (h && lastPT !== 'mouse' && e.target === cv && !PK) { e.stopImmediatePropagation(); e.preventDefault();
      const k = PK = { h, x: p.x, y: p.y, cx: e.clientX, cy: e.clientY, pid: e.pointerId, pt: e.pointerType, shown: false, moved: false };
      k.tm = setTimeout(() => { if (PK === k && !k.moved && !TIP) { k.shown = true; peek(k.h, 'touch'); } }, PEEK_MS);
      downP = { x: p.x, y: p.y, moved: false }; const g = REG.find(q => inR(p, q.r) && q.max > 0); if (g) downP.reg = { key: g.key, y0: p.y, s0: SC[g.key] || 0, max: g.max }; return; }
    if (h && h.o.tap) { e.stopImmediatePropagation(); e.preventDefault(); openHot(h); return; }
    downP = { x: p.x, y: p.y, moved: false };
    const g = REG.find(q => inR(p, q.r) && q.max > 0); if (g) downP.reg = { key: g.key, y0: p.y, s0: SC[g.key] || 0, max: g.max }; }, true);
  window.addEventListener('pointermove', e => { if (replaying) return; let p; try { p = toLogical(e); } catch (er) { return; }
    if ((e.pointerType || 'mouse') === 'mouse') { lastPT = 'mouse'; MOUSE = p; }
    if (TIP && TIP.drag) { TIP.sc = Math.max(0, Math.min(LAST ? LAST.max : 0, TIP.drag.s0 + (TIP.drag.y0 - p.y))); return; }
    if (PK && e.pointerId === PK.pid) { if (PK.shown) { const h2 = hit(p); if (h2) peek(h2, 'touch'); return; }   // 按住了在几个格子之间滑：框跟着换
      if (Math.hypot(p.x - PK.x, p.y - PK.y) > 12) { PK.moved = true; clearTimeout(PK.tm); } }
    if (downP) { if (Math.hypot(p.x - downP.x, p.y - downP.y) > 12) downP.moved = true; const g = downP.reg; if (g) SC[g.key] = Math.max(0, Math.min(g.max, g.s0 + (g.y0 - p.y))); } }, true);
  function endPK(e, cancel) { const k = PK; if (!k || (e.pointerId != null && e.pointerId !== k.pid)) return false; PK = null; clearTimeout(k.tm);
    if (k.shown) { closePeek(); e.stopImmediatePropagation(); return true; }   // 看完松手：框收掉，这一下不算点
    if (!cancel && !k.moved) { if (k.h.o.tap) openHot(k.h); else replay(k); } return true; }
  window.addEventListener('pointerup', e => { if (replaying) return; endPK(e, false); if (TIP) TIP.drag = null; downP = null; }, true);
  window.addEventListener('pointercancel', e => { endPK(e, true); if (TIP) TIP.drag = null; downP = null; }, true);
  window.addEventListener('wheel', e => { let p; try { p = toLogical(e); } catch (er) { return; }
    if (TIP && TIP.o.peek) { closePeek(); HOV = null; }
    if (TIP) { TIP.sc = Math.max(0, Math.min(LAST ? LAST.max : 0, TIP.sc + e.deltaY * .6)); e.preventDefault(); e.stopImmediatePropagation(); return; }
    const g = REG.find(q => inR(p, q.r) && q.max > 0); if (g) { SC[g.key] = Math.max(0, Math.min(g.max, (SC[g.key] || 0) + e.deltaY * .6)); e.preventDefault(); } }, { capture: true, passive: false });
  window.addEventListener('keydown', e => { if (!TIP || TIP.o.peek) return; if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') { close(); try { playSnd('ui_click'); } catch (er) {} }
    if (e.key === 'ArrowDown') TIP.sc += 60; if (e.key === 'ArrowUp') TIP.sc -= 60; e.stopImmediatePropagation(); e.preventDefault(); }, true);
  try { cv.addEventListener('contextmenu', e => { if (lastPT !== 'mouse' || PK) { e.preventDefault(); return; }   // 手机长按会冒出 contextmenu：不再弹带按钮的框（按住那套已经管了）
      let p; try { p = toLogical(e); } catch (er) { return; } const h = hit(p); if (h || TIP) e.preventDefault(); if (TIP && TIP.o.peek) closePeek(); if (h && !TIP) openHot(h); }); } catch (e) {}
  try { cv.addEventListener('pointerleave', e => { if ((e.pointerType || 'mouse') === 'mouse') { MOUSE = null; HOV = null; if (TIP && TIP.o.peek === 'hover') closePeek(); } }); } catch (e) {}
  // 每一帧画完（这一帧的格子都登记好了）看一眼鼠标：停在哪件装备上满 0.35 秒就弹，离开那一格就收
  function hoverTick() { if (lastPT !== 'mouse' || !MOUSE || PK) { if (TIP && TIP.o.peek === 'hover') closePeek(); HOV = null; return; }
    const h = hit(MOUSE), now = performance.now();
    if (TIP && TIP.o.peek === 'hover') { if (!h || h.id !== TIP.id) { closePeek(); HOV = h ? { id: h.id, t0: now } : null; } else if (h.r.x !== TIP.o.anchor.x || h.r.y !== TIP.o.anchor.y) peek(h, 'hover'); return; }
    if (TIP) return;
    if (!h) { HOV = null; return; } if (!HOV || HOV.id !== h.id) { HOV = { id: h.id, t0: now }; return; }
    if (now - HOV.t0 >= PEEK_MS) peek(h, 'hover'); }
  function openHot(h) { open(h.id, Object.assign({ anchor: h.r, cmp: 'auto', btns: [{ label: '关　闭' }] }, h.o.tip || {})); }

  // =====================================================================================================
  // 四、嵌在面板里（铁匠铺右边那一栏）：同样的排法，不画外框；放不下就在那一块里上下滑
  // =====================================================================================================
  function inline(id, x, y, w, h, o) { o = o || {}; const M = model(id, o); if (!M) return 0; const key = o.key || 'inline', R = rows(M, w - 14);
    if (o.extra) { R.push({ h: 15, draw(xx, yy) { ctx.fillStyle = COL.line; ctx.fillRect(xx, yy + 7, w - 14, 1); } }); R.push({ h: o.extra.h, draw: o.extra.draw }); }
    const ch = R.reduce((a, r) => a + r.h, 0), hv = ch > h ? h - 20 : h, max = Math.max(0, ch - hv);   // R1219ADV：滑动提示占底下 20px，不压字 if (SC[key + '#id'] !== id) { SC[key + '#id'] = id; SC[key] = 0; } const sc = SC[key] = Math.max(0, Math.min(max, SC[key] || 0));
    REG.push({ key, r: { x, y, w, h }, max });
    ctx.save(); ctx.beginPath(); ctx.rect(x - 4, y, w + 8, hv); ctx.clip(); let yy = y - sc; for (const r of R) { if (yy + r.h > y - 2 && yy < y + hv + 2) r.draw(x, yy); yy += r.h; }
    if (max > 0) { if (sc < max - 2) { const g = ctx.createLinearGradient(0, y + hv - 26, 0, y + hv); g.addColorStop(0, 'rgba(10,22,28,0)'); g.addColorStop(1, 'rgba(10,22,28,.92)'); ctx.fillStyle = g; ctx.fillRect(x - 4, y + hv - 26, w + 8, 26); } }
    ctx.restore(); if (max > 0 && sc < max - 2) txt('▼ 往上滑看更多', x + w / 2, y + hv + 10, F(13, 600), 'rgba(233,217,168,.7)', 'center'); scrollBar(x + w - 4, y + 2, h - 4, sc, max, ch);
    if (o.glow !== false) { const g = o.glow || { x: x - 14, y: y - 6, w: w + 28, h: h + 12 }; GLOW(0, g.x, g.y, g.w, g.h, id, { r: 10, k: .8 }); GLOW(1, g.x, g.y, g.w, g.h, id, { r: 10, k: .8 }); }   // 嵌在面板里时没有外框：围着这一栏发一圈稍弱的光（r489）
    return Math.min(ch, h); }

  // 这一帧画着装备的地方（剑炉格子、获得物品那一行……）：长按 / 右键弹详情；tap:true 的点一下就弹
  function hot(id, r, o) { if (!id || !ITEM_DB[id] || !ITEM_DB[id].slot || !r) return; HOT.push({ id, r: { x: r.x, y: r.y, w: r.w, h: r.h }, o: o || {} }); }
  function hotClear() { HOT = []; }

  // 每一帧：开头清掉上一帧登记的格子；最后把弹框画在所有东西上面
  if (typeof frameInner === 'function') frameInner = (o => function () { HOT = []; REG = []; const r = o.apply(this, arguments);
    try { hoverTick(); } catch (e) {} if (TIP && TIP.o.peek === 'touch' && !PK) TIP = null;   // 11-29：悬停 / 按住看一眼
    if (TIP && !(API.late && API.late())) { try { drawModal(); } catch (e) { console.warn('R477 tip', e); TIP = null; } } return r; })(frameInner);   // R1219 物品详情点击：战斗结算页开着时（API.late），框改由结算页画完后再画（drawTop），不被结算页盖住

  // =====================================================================================================
  // 五、行囊 · 背包页：点一件装备 → 弹详情框（换上 / 关闭）；下面那一条说明只写一句简介
  // =====================================================================================================
  if (typeof menuUpdate === 'function') menuUpdate = (o => function () { const m = S.menu, t = input.tapped;
    if (!(m && m.tab === 2 && !m.savePage && t && !t.key && typeof bagCells === 'function')) return o.apply(this, arguments);
    let c = null; try { c = bagCells(menuLayout()).find(c => inR(t, c)); } catch (e) {}
    const r = o.apply(this, arguments);
    if (c && ITEM_DB[c.id] && ITEM_DB[c.id].slot && !TIP) { const id = c.id, it = ITEM_DB[id], E = window.R103_EQ, who = m.who;
      let cur = null, nm = ''; try { const mi = memberInfo(who); nm = who && who !== 'hero' ? mi.name : ''; cur = E ? E.eqNow()[it.slot] : (hero().equip || {})[it.slot]; } catch (e) {}
      const only = E && E.isAlly() && E.heroOnly(id);
      open(id, { cmp: cur, who: nm, anchor: c, btns: [{ label: only ? '专　属' : '换　上', ok: !only, on: () => { if (E) E.wear(id); else equipItem(id); } }, { label: '关　闭' }] }); }
    return r; })(menuUpdate);
  if (typeof drawBag === 'function') drawBag = (o => function () { API.briefOn = true; try { return o.apply(this, arguments); } finally { API.briefOn = false; } })(drawBag);

  const API = window.GEAR_TIP = { drawTop: () => { if (TIP) { try { drawModal(); } catch (e) { console.warn('R477 tip', e); TIP = null; } } }, late: null, advOf, advText, loreClean, open, close, isOpen: () => !!TIP, inline, brief, hot, hotClear, model, briefOn: false, COL, _hot: () => HOT, _sc: SC, _btns: () => TIP && LAST ? LAST.bs.map(b => ({ label: b.label, r: b.r })) : [] };   // _hot / _sc / _btns 给测试脚本看
})();
