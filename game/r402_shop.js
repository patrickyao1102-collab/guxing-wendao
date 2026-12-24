// ================= R402 · 商店换成「像商店的商店」（只进测试版）=================
// 作者 11-27 14:20：「商店系统做的太花里胡哨了……很多时候看起来都不像一个商店，而像一个很精美的插画一样的。你要把它做的像商店一样的。」
// 14:23 点头的排法（和行囊、剑炉是一家）：
//   上：店名、买 / 卖、身上灵石、关闭
//   左：整面货架——一页十二格，每格图标 + 名字 + 价钱；货的种类多就出分类页签，能翻页
//   右：点中的那件——大图标、属性、说明；装备列出每个人换上以后是涨是跌（绿涨红跌）、合不合灵根
//   右下：数量 − / +、最多、合计、买后余多少、「买入」
//   卖：一样的格子，摆的是自己行囊里能卖的东西（卖装备要点两下；各人的专属装备不收）
// 不摆景、不站店主。旧的青瓷窗柜（R169）留着：测试面板里可以切回去；正式版里没有这个文件，还是旧的。
// 所有走 openShop 的店都换（r169_shop.js 开店那一下先看 window.R402_SHOP）。
(function () {
  const K = window.R386_KIT; if (!K || typeof cv === 'undefined' || typeof ITEM_DB === 'undefined' || typeof openShop !== 'function') return;
  const { D, T, C, BR, KAI, NUM, fit: fitW, wrap, kitLoad, kitReady, inR } = K;
  const F = () => (S.flags = S.flags || {});
  const UI = { open: false, hide: false, under: false, t0: 0, taps: [], mode: 'buy', cat: 0, page: 0, sel: null, qty: 1, ids: [], title: '', msg: '', msgOk: false, msgT: 0, arm: null, press: 0 };
  const P = { x: 20, y: 96, w: 1240, h: 604 }, BODY = { x: 40, y: 112, w: 1200, h: 572 }, CLOSE = { x: 1126, y: 34, w: 124, h: 46 };
  const GL = { x: 52, y: 124, w: 716, h: 548 }, DP = { x: 780, y: 124, w: 448, h: 548 }, BY = DP.y + DP.h;
  const COLS = 3, ROWS = 4, PER = COLS * ROWS, CW = 226, CH = 100, GAP = 8, GX = GL.x + 11, GY = GL.y + 58;
  const cellR = i => ({ x: GX + (i % COLS) * (CW + GAP), y: GY + Math.floor(i / COLS) * (CH + GAP), w: CW, h: CH });
  const chipR = (i, n) => { const w = Math.min(92, Math.floor((GL.w - 22 - (n - 1) * 6) / n)); return { x: GL.x + 11 + i * (w + 6), y: GL.y + 12, w, h: 36 }; };
  const PG = { prev: { x: GL.x + 11, y: GL.y + GL.h - 50, w: 120, h: 38 }, next: { x: GL.x + GL.w - 131, y: GL.y + GL.h - 50, w: 120, h: 38 } };
  let TABX = 232; const tabR = i => ({ x: TABX + i * 132, y: 36, w: 124, h: 44 });
  const B_MINUS = { x: DP.x + 78, y: BY - 146, w: 58, h: 50 }, B_PLUS = { x: DP.x + 196, y: BY - 146, w: 58, h: 50 }, B_MAX = { x: DP.x + 268, y: BY - 146, w: 96, h: 50 }, B_GO = { x: DP.x + DP.w - 184, y: BY - 84, w: 168, h: 68 };
  const near = (p, r, d) => p.x >= r.x - d && p.x <= r.x + r.w + d && p.y >= r.y - d && p.y <= r.y + r.h + d;   // 手机上手指粗：小按钮的可点范围往外放一圈
  const snd = (n, v) => { try { playSnd(n, v || .7); } catch (e) {} };
  const note = (s, ok) => { UI.msg = s; UI.msgOk = !!ok; UI.msgT = performance.now(); };
  function btn(r, label, state, size) { D(state === 'd' ? 'button_d' : state === 'p' ? 'button_p' : 'button_n', r.x, r.y, r.w, r.h); T(label, r.x + r.w / 2, r.y + r.h / 2 + 1, size || 19, state === 'd' ? C.dim : C.gold2, KAI(), 600, 'center'); }

  // ---------- 货 ----------
  const KEYS = ['atk', 'def', 'maxhp', 'maxmp', 'spd', 'baseHeal'], SN = { atk: '攻击', def: '防御', maxhp: '气血', maxmp: '灵力', spd: '身法', baseHeal: '基础治疗' };
  const CAT_ORDER = ['兵器', '护腕', '衣甲', '鞋履', '饰品', '丹药', '功法', '材料', '钓具', '食材', '杂物'];
  const isMat = id => { try { return !!(window.CRAFT && CRAFT.isMat && CRAFT.isMat(id)); } catch (e) { return false; } };
  const catOf = id => { const it = ITEM_DB[id] || {}; return it.slot === 'weapon' ? '兵器' : it.slot === 'wrist' ? '护腕' : it.slot === 'armor' ? '衣甲' : it.slot === 'shoe' ? '鞋履' : it.slot === 'acc' ? '饰品' : it.book ? '功法' : isMat(id) || /^m_/.test(id) ? '材料' : it.cat ? it.cat : (it.use || it.hp || it.mp || it.revive || /^p_/.test(id)) ? '丹药' : '杂物'; };
  const have = id => { try { return itemCount(id) || 0; } catch (e) { return (S.hero.bag[id] || 0); } };
  const wxOf = id => { try { return (window.WX5 && WX5.GEAR[id]) || (window.CRAFT && CRAFT.MAT[id] && CRAFT.MAT[id].wx) || null; } catch (e) { return null; } };
  const exclusive = id => { try { const it = ITEM_DB[id]; if (it.heroOnly) return true; const s = window.GEAR5 && GEAR5.setOfItem(it.base || id); return !!(s && s.owner); } catch (e) { return false; } };
  const rank = id => { const i = CAT_ORDER.indexOf(catOf(id)); return i < 0 ? 99 : i; };
  const sellList = () => UI.armory ? bagIds().filter(canSell) : Object.keys(S.hero.bag).filter(id => ITEM_DB[id] && !ITEM_DB[id].gem && ITEM_DB[id].sell > 0 && S.hero.bag[id] > 0 && !exclusive(id)).sort((a, b) => rank(a) - rank(b) || (ITEM_DB[b].sell || 0) - (ITEM_DB[a].sell || 0) || (a < b ? -1 : 1));
  // 旧档三个已撤柜的短名仍可恢复，货架只从常规档表生成。
  const legacy={bj_w_wood:'木剑',bj_w_qingfeng:'青锋',bj_a_cloth:'布衣'};
  const shelf=[];
  const goods = new Map();
  const xuanGoods=[];
  // 货签与原型分开。按五行轮排，第一页就能看齐各部位。
  function initXuanbing() {
    const types=['jian','armor','wrist','shoe','acc','di'];
    const price=[3000,3250,2250,2450,2000,3000,3000];
    const names=['锐剑 银甲 银腕 银靴 银佩 金笛 金爪','藤剑 藤甲 藤腕 藤靴 藤佩 竹笛 藤爪',
      '霜剑 霜甲 霜腕 霜靴 霜佩 冰笛 冰爪','炎剑 炎甲 炎腕 炎靴 炎佩 炎笛 炎爪','岩剑 岩甲 岩腕 岩靴 岩佩 岩笛 岩爪'];
    R810.ELS.forEach((wx,i)=>types.forEach((type,j)=>{
      const slot=['jian','di','quan'].includes(type)?'weapon':type;
      const base=GEAR6.GRID[slot][3][wx].find(b=>ITEM_DB[b].rk===0 && (ITEM_DB[b].wtype||slot)===type);
      const b=ITEM_DB[base], id='xb_'+type+'_'+wx, quality=(i+j)%3;
      const item={name:names[i].split(' ')[j],base,slot,wx,r406:1,lvReq:b.lvReq,price:price[j],sell:0,quality,
        desc:'引魂档普通件。购买时逐件随机生成属性。'};
      for (const k of KEYS) if (b[k]) item[k]=b[k];
      goods.set(id,item); xuanGoods.push(id); WX5.GEAR[id]=wx;
      Object.defineProperty(ITEM_DB,id,{value:item,configurable:true});
    }));
  }
  const jadeSale = id => UI.xuan && UI.mode==='buy' && id==='q_yu';
  const jpKey = it => (window.R854 ? R854.chapter() : 0) + ':' + it.slot;
  const jpOK = id => { const it = goods.get(id); if (!it?.jp852) return true; const t = Math.min(3, R844.tier(S.hero.lv));
    return t >= 2 && it.tier === t && !(F().r852jp_buy || {})[jpKey(it)]; };
  const today = () => new Date().toDateString();
  const jadeLeft = () => {const r=F().r810Jade; return r?.day===today()?Math.max(0,5-r.n):5;};
  function initArmory() {
    if (goods.size || !window.R831Gear || !window.FG_REG) return;
    for (const row of R831Gear.rows) {
      const {tag:id,label:name,quality,price,el:wx,slot}=row,base=row.ids[0],b=ITEM_DB[base];
      const full=row.tier===3?R810.PREFIX[wx]+'·'+b.name:b.name;
      const item={name,full,base,slot,wx,r406:1,lvReq:b.lvReq,quality,price,sell:0,wtype:b.wtype,wtypeWho:b.wtypeWho,
        desc:GEAR6.TIER_CN[row.tier]+' · '+full+'。只出通用副属性。'};
      for (const k of KEYS) if (b[k]) item[k]=b[k];
      goods.set(id,item);shelf.push(id);WX5.GEAR[id]=wx;
      Object.defineProperty(ITEM_DB,id,{value:item,configurable:true});
    }
    // R852 · 精品柜：同款做成三条通用属性 + 一孔的蓝件，价 ×1.6；凝丹、引魂各按当前境界上架，每个剧情段每部位限购一件。
    for (const row of R831Gear.rows) {
      if (row.tier<2) continue;
      const src=goods.get(row.tag), id=row.tag+'_jp852';
      if (!src || goods.has(id)) continue;
      const item=Object.assign({},src,{full:'精品·'+src.full,quality:3,jp852:1,tier:row.tier,price:Math.round(src.price*1.6/100)*100,
        desc:GEAR6.TIER_CN[row.tier]+' · 精品 · '+src.full+'。三条通用副属性、一孔。每个剧情段每个部位限购一件。'});
      goods.set(id,item);shelf.push(id);WX5.GEAR[id]=src.wx;
      Object.defineProperty(ITEM_DB,id,{value:item,configurable:true});
    }
    if (window.R810) initXuanbing();
    // 12-24：货架、点开、买到手的名字都按 R1004 那张表来（白绿朴素名、精品蓝件原名），三处不再各叫各的
    for (const [id, item] of goods) { const b0 = item.base, n0 = item.name, f0 = item.full, d0 = item.desc; if (!b0) continue; const raw = f0 ? String(f0).replace(/^精品·/, '') : '';
      const nm = d => { const N = window.R1004N; return N && N.RAW[b0] ? N.nameFor(id, b0, item.jp852 ? 3 : 1) : d; };
      const get = (k, g) => Object.defineProperty(item, k, {configurable:true, enumerable:true, get:g, set() {}});
      get('name', () => nm(raw || n0)); if (f0) get('full', () => (item.jp852 ? '精品·' : '') + nm(raw)); if (f0 && d0) get('desc', () => d0.replace(raw, nm(raw))); }
    // R467 在读档登记时会按原型重设名字。仅给带兵甲坊货号的独立实例还原短名。
    const register = window.FG_REG;
    window.FG_REG = function(id,it,record) {
      register.apply(this,arguments);
      const label = goods.get(record?.r800);
      if(legacy[record?.r800] && record.r800==='bj_'+record.b)it.name=legacy[record.r800];
      if (label && label.base === record.b) {
        it.name = label.name;
        it.sell = Math.min(it.sell, Math.max(1,Math.floor(label.price/2)));
      }
    };
    for (const [id,r] of Object.entries(S.hero?.fg || {})) if (r.r800) CRAFT.reg(id,true);
  }
  // 各主属性共用本件的成色系数。副属性从同档普通词条中抽取，保留品质对应的条数。
  const scaled = (v,m) => Math.max(1,Math.round(v*m/100));
  function ranges(id) {
    const it = goods.get(id);
    return KEYS.filter(k=>it[k]>0).map(k=>[k,scaled(it[k],85),scaled(it[k],115)]);
  }
  function rollGear(id) {
    const {base,quality} = goods.get(id), gf = GEARFUSE;
    const lines = gf.rollCommonLines(base,quality,goods.get(id).wx);
    const xid = gf.newInst(base,lines,quality===2 ? 2 : quality===3 ? 1 : 0,null);
    const rec = S.hero.fg[xid];
    rec.r800 = id;
    if (goods.get(id).wx) rec.el=goods.get(id).wx;
    if (rec.el) WX5.GEAR[xid]=rec.el;
    rec.m = (85 + Math.floor(Math.random()*31))/100;
    CRAFT.reg(xid,true);
    return xid;
  }

  // 回购寄存于本角色。独立装备仅移出行囊，保留原流水号及强化、灵孔，避免退珠后复制。
  const returns = () => S.hero.r800Returns || [];
  const ticket = id => returns().find(row=>row.id===id);
  const canSell = id => have(id)>0 && ITEM_DB[id]?.sell>0 && !ITEM_DB[id].gem && !exclusive(id);
  function consign(id,n,price) {
    const h=S.hero, rows=h.r800Returns ||= [];
    let row=ticket(id);
    if (row) rows.splice(rows.indexOf(row),1);
    else row={id,n:0,price,lines:[]};
    if (isMat(id)) {
      const lines=CRAFT.linesOf(id).slice().sort((a,b)=>CRAFT.score(b)-CRAFT.score(a));
      row.lines.push(...lines.slice(Math.max(0,have(id)-n)));
      CRAFT.take(id,n);
    } else if (id==='p_small') h.potions-=n;
    else if (!(h.bag[id]-=n)) delete h.bag[id];
    row.n+=n;
    rows.unshift(row);
  }
  function reclaim(id,n) {
    const h=S.hero, row=ticket(id), rows=returns();
    if (!row || n>row.n || row.price*n>h.gold || (h.fg?.[id] && (have(id)||GEARFUSE.wearerOf(id)))) return false;
    h.gold-=row.price*n;
    // 直接退回旧物，不能再走 addItem 的掉落、材料或任务奖励抽取。
    if (id==='p_small') h.potions=(h.potions||0)+n;
    else h.bag[id]=(h.bag[id]||0)+n;
    if (row.lines.length) {
      h.mq ||= {};
      (h.mq[id] ||= []).push(...row.lines.splice(0,n));
    }
    row.n-=n;
    if (!row.n) rows.splice(rows.indexOf(row),1);
    return true;
  }
  const all = () => UI.armory && UI.mode==='back' ? returns().map(r=>r.id).filter(id=>ITEM_DB[id]) : UI.mode === 'sell' ? sellList() : UI.ids;
  const catsOf = list => { const s = []; for (const id of list) { const c = catOf(id); if (!s.includes(c)) s.push(c); } return s.sort((a, b) => (CAT_ORDER.indexOf(a) + 100) % 100 - (CAT_ORDER.indexOf(b) + 100) % 100); };
  const school = () => UI.title === '典籍阁' && world.mapName === 'tj_market';
  const unique = id => /^bk_/.test(id) || id === 'bk_yt_jiutian' || id === 'bk_linxue_bingfeng';
  const priceOf = id => {
    if (UI.armory && UI.mode==='back') return ticket(id)?.price || 0;
    if (jadeSale(id)) return 400;
    if (UI.mode === 'sell') return ITEM_DB[id].sell || 0;
    if (school() && id === 'bk_yt_jiutian') return 0;
    if (school() && id === 'juan2' && !F().r779_firstBook) return 120;
    return ITEM_DB[id].price || 0;
  };
  const shortName = s => String(s || '').replace(/（(下品|中品|上品|极品|绝品)）/, '');
  const GRADE_COL = ['#A6AEA6', '#E4DDC9', '#9FC98F', '#9CC3E8', '#E9B96A'];
  // ---------- 换上以后是涨是跌 ----------
  const members = () => ['hero', ...((S.party || []).slice(0, 4))];
  const whoName = w => w === 'hero' ? '叶孤星' : ((typeof PARTY_DB !== 'undefined' && PARTY_DB[w]) || {}).name || w;
  const fitOf = (w, id) => { try { return window.GEAR5 ? GEAR5.fit(w, id) : 1; } catch (e) { return 1; } };
  const eqOf = w => { try { return window.GEAR5 ? GEAR5.eqOf(w) : (w === 'hero' ? (S.hero.equip || {}) : {}); } catch (e) { return {}; } };
  const eff = (w, id, k) => { const it = id && ITEM_DB[id]; return it ? Math.round((it[k] || 0) * fitOf(w, id)) : 0; };
  function deltas(w, id) { const it = ITEM_DB[id], cur = eqOf(w)[it.slot], out = []; for (const k of KEYS) { const d = eff(w, id, k) - eff(w, cur, k); if (d) out.push([k, d]); } out.sort((a, b) => Math.abs(b[1]) - Math.abs(a[1])); return { cur, out }; }
  const better = id => { try { const it = ITEM_DB[id]; if (!it.slot) return 0; const { cur, out } = deltas('hero', id); if (cur === id) return 0; return Math.sign(out.reduce((s, [, d]) => s + d, 0)); } catch (e) { return 0; } };
  const maxQty = id => { const it = ITEM_DB[id];
    if (UI.armory && UI.mode==='back') {
      const row=ticket(id);
      return row ? Math.min(row.n,Math.floor((S.hero.gold||0)/row.price)) : 0;
    }
    if (UI.mode === 'sell') return have(id); const pr = priceOf(id); return Math.max(0, Math.min(school()&&id==="juan5"?R854.quota():99,jadeSale(id)?jadeLeft():99, unique(id) || (school() && id==='juan2' && !F().r779_firstBook) ? 1 : 99, pr > 0 ? Math.floor((S.hero.gold || 0) / pr) : 99, goods.get(id)?.jp852 ? 1 : 99, it.xs ? Math.floor((S.hero.xs || 0) / it.xs) : 99)); };

  // ---------- 左：货架 ----------
  function shown() { const list = all(), cats = UI.armory ? CAT_ORDER.slice(0,5) : catsOf(list); if (UI.cat > cats.length) UI.cat = 0; return { list: UI.cat ? list.filter(id => catOf(id) === cats[UI.cat - 1]) : list, cats }; }
  function drawGoods(now) { D('panel_well_9', GL.x, GL.y, GL.w, GL.h); const { list, cats } = shown(), sell = UI.mode === 'sell';
    const chips = ['全部', ...cats]; if (cats.length > 1) chips.forEach((t, i) => { const r = chipR(i, chips.length), on = UI.cat === i; D(on ? 'category_s' : 'category_n', r.x, r.y, r.w, r.h); T(t, r.x + r.w / 2, r.y + r.h / 2 + 1, 17, on ? C.gold2 : C.text, KAI(), 600, 'center'); });
    else T(sell ? '行囊里能卖的' : (cats[0] || '货架'), GL.x + 18, GL.y + 30, 19, C.gold2, BR(), 400);
    const np = Math.max(1, Math.ceil(list.length / PER)); UI.page = Math.min(UI.page, np - 1); const page = list.slice(UI.page * PER, UI.page * PER + PER);
    if (!list.includes(UI.sel)) { UI.sel = page[0] || null; UI.qty = 1; UI.arm = null; }
    if (!list.length) { ctx.font = `500 17px ${KAI()}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = C.sub; wrap(sell ? '行囊里没有能卖的东西。' : '今天的货卖完了。', GL.x + 24, GL.y + 110, GL.w - 48, 26, 2); }
    page.forEach((id, i) => { const r = cellR(i), it = ITEM_DB[id], on = UI.sel === id, pr = priceOf(id), n = have(id), poor = !sell && ((jadeSale(id) && !jadeLeft()) || (S.hero.gold || 0) < pr || (it.xs || 0) > (S.hero.xs || 0));
      D(on ? 'card_s_9' : 'card_n_9', r.x, r.y, r.w, r.h);
      ctx.save(); if (poor) ctx.globalAlpha *= .5; try { itemIcon(id, r.x + 48, r.y + 50, 31); } catch (e) {} const wx = !it.slot && wxOf(id); if (wx) { try { WX5.emblem(wx, r.x + 17, r.y + 18, 10, 1); } catch (e) {} } ctx.restore();   /* 装备的图标自己带五行小标，材料没有，这里补一个 */
      ctx.font = `600 19px ${KAI()}`; T(fitW(shortName(it.name), r.w - 104), r.x + 92, r.y + 33, 19, poor ? C.sub : (it.slot && window.GEAR_COL && GEAR_COL(id)) || C.text, KAI(), 600);   // 11-28：装备名字按颜色品级着色（r467）
      const xo = !sell && !pr && it.xs > 0;   // R705：只收悬赏点的货（万宝谷宝库）——单价直接写悬赏点，不写「0 灵石」
      const ps = String(xo ? it.xs : pr); T(ps, r.x + 92, r.y + 66, 20, poor ? C.red : xo ? C.blue : C.gold2, NUM(), 700); ctx.font = `700 20px ${NUM()}`; const pw = ctx.measureText(ps).width; T(xo ? '悬赏点' : '灵石', r.x + 97 + pw, r.y + 68, 13, C.sub, KAI(), 500);
      if (!sell && it.xs && !xo) T('悬赏 ' + it.xs, r.x + r.w - 12, r.y + 68, 13, (it.xs || 0) > (S.hero.xs || 0) ? C.red : C.blue, KAI(), 600, 'right');
      if (sell) T('×' + n, r.x + r.w - 12, r.y + 68, 17, C.text, NUM(), 700, 'right'); else if (n) T('已有 ' + n, r.x + r.w - 12, r.y + 87, 14, C.sub, KAI(), 500, 'right');
      if (!sell) { const b = better(id); if (b) T(b > 0 ? '▲' : '▼', r.x + r.w - 20, r.y + 20, 15, b > 0 ? C.green : C.red, KAI(), 700, 'center'); } });
    if (np > 1) { btn(PG.prev, '上一页', UI.page > 0 ? 'n' : 'd', 16); btn(PG.next, '下一页', UI.page < np - 1 ? 'n' : 'd', 16); T((UI.page + 1) + ' / ' + np, GL.x + GL.w / 2, PG.prev.y + 19, 16, C.sub, NUM(), 600, 'center'); } }

  // ---------- 右：这一件 ----------
  function drawDetail(now) { D('panel_well_9', DP.x, DP.y, DP.w, DP.h); const id = UI.sel, it = id && ITEM_DB[id], sell = UI.mode === 'sell', x0 = DP.x + 18, xr = DP.x + DP.w - 18;
    if (!it) { T(sell ? '点左边的东西，看能卖多少。' : '点左边的货看看。', DP.x + DP.w / 2, DP.y + 220, 17, C.sub, KAI(), 500, 'center'); return; }
    D('item_disc_n', x0 - 2, DP.y + 12, 96, 96); try { itemIcon(id, x0 + 46, DP.y + 60, 33); } catch (e) {}
    ctx.font = `400 28px ${BR()}`; T(fitW(it.name, DP.w - 146), x0 + 108, DP.y + 44, 28, (it.slot && window.GEAR_COL && GEAR_COL(id)) || (it.fg ? GRADE_COL[it.grade] || C.gold2 : C.gold2), BR(), 400);
    const wx = wxOf(id), lb = it.slot && window.GEAR6 ? GEAR6.label(id) : '', sub = catOf(id) + (wx && window.WX5 ? ' · ' + WX5.WX[wx].n + '系' : '') + (lb ? ' · ' + lb : '') + '　已有 ' + have(id); ctx.font = `500 15px ${KAI()}`; T(fitW(sub, DP.w - 130), x0 + 108, DP.y + 82, 15, C.sub, KAI(), 500);
    D('divider_h_3', x0, DP.y + 116, DP.w - 36, 3);
    let y = DP.y + 142;
    // 11-28 夜（r477）：装备的详情换成全游戏统一的排法（主属性 / 副属性 / 灵窍 / 强化 / 灵韵 / 说明，一条一行），放不下就在这一栏里上下滑；「换上以后」接在最后
    if (!sell && xuanGoods.includes(id)) {
      T('引魂档普通件 · 21 级可穿戴',x0,y,19,C.gold2,KAI(),600);
      for (const [k,lo,hi] of ranges(id)) {
        y+=32; T(SN[k],x0,y,17,C.text); T('+'+lo+' ～ +'+hi,x0+90,y,18,C.green,NUM(),600);
      }
      T('每件单独随机生成，购买后可在行囊查看。',x0,y+40,16,C.sub);
      T(['无额外副属性','随机一条副属性','随机两条副属性 · 两孔'][it.quality],x0,y+70,16,C.sub);
    } else if (it.slot && window.GEAR_TIP) { const yT = DP.y + 124, yB = BY - 168, ms = members(), lack = it.lvReq && (S.hero.lv || 1) < it.lvReq;
      GEAR_TIP.inline(id, x0, yT, DP.w - 36, yB - yT, { key: 'shop', cmp: S.hero.equip && S.hero.equip[it.slot], extra: { h: 34 + ms.length * 27, draw: (xx, yy) => { let y = yy + 14;
        T('换上以后', x0, y, 15, C.dim, KAI(), 600); if (lack) T('等级不足：要 ' + it.lvReq + ' 级', xr - 14, y, 15, C.red, KAI(), 600, 'right'); y += 30;
        for (const w of ms) { const { cur, out } = deltas(w, id); T(whoName(w), x0, y, 16, C.text, KAI(), 600); let x = x0 + 74;
          if (cur === id) T('正穿着', x, y, 15, C.dim, KAI(), 500); else if (!out.length) T('持平', x, y, 15, C.dim, KAI(), 500);
          else for (const [k, d] of out.slice(0, 2)) { const s = SN[k] + (d > 0 ? ' ▲' : ' ▼') + Math.abs(d); T(s, x, y, 15, d > 0 ? C.green : C.red, KAI(), 700); x += ctx.measureText(s).width + 14; }
          if (w !== 'hero') { try { const ft = GEAR5.fitText(w, id); T(ft[0].replace('灵根 · ', ' · '), xr - 14, y, 13, ft[1] > 0 ? C.green : ft[1] < 0 ? C.red : C.dim, KAI(), 500, 'right'); } catch (e) {} }
          y += 27; } } } }); }
    else {
    if (it.slot) { const ks = KEYS.filter(k => it[k]); ks.forEach((k, i) => { const cx = x0 + (i % 2) * 206, cy = y + Math.floor(i / 2) * 30; T(SN[k], cx, cy, 18, C.text, KAI(), 600); T((it[k] > 0 ? '+' : '') + it[k], cx + 44, cy, 20, C.gold2, NUM(), 700); }); y += Math.ceil(ks.length / 2) * 30 + 2;
      try { const st = window.GEAR5 && GEAR5.setOfItem(it.base || id); if (st) { ctx.font = `500 14px ${KAI()}`; T(fitW(st.name + '套装（' + '〇一二三四五'[st.parts.length] + '件齐）：' + st.text, DP.w - 36), x0, y, 14, C.blue, KAI(), 500); y += 24; } } catch (e) {} }
    else if (!it.desc) { const ef = [it.hp ? '气血 +' + it.hp : '', it.mp ? '灵力 +' + it.mp : '', it.revive ? '救起倒下的同伴' : ''].filter(Boolean).join('　') || it.eff || ''; if (ef) { T(ef, x0, y, 18, C.green, KAI(), 600); y += 30; } }
    // 11-28 晚：装备的说明原来只给两行，测试版的装备说明里有副属性、灵窍、灵韵，写不下——改成「换上以后」那几行之前的空地能写几行就写几行（至少留一行比较）
    const big = !it.slot, lh = big ? 27 : 21, room = it.slot ? Math.max(2, Math.floor((BY - 184 - 57 - y) / lh)) : 6; ctx.font = `500 ${big ? 17 : 14}px ${KAI()}`; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillStyle = big ? C.text : C.sub; const n = wrap((jadeSale(id)?'每日限购 5 块，今日还可买 '+jadeLeft()+' 块。':'')+(it.desc || ''), x0, y + 2, DP.w - 36, lh, room); y += n * lh + 10;   /* 丹药、杂物没有属性行，说明就是正文，字放大一号 */
    if (it.slot) { const lack = it.lvReq && (S.hero.lv || 1) < it.lvReq;
      T('换上以后', x0, y + 4, 14, C.dim, KAI(), 600); if (lack) T('等级不足：要 ' + it.lvReq + ' 级', xr, y + 4, 14, C.red, KAI(), 600, 'right'); y += 30;
      for (const w of members()) { if (y > BY - 184) break; const { cur, out } = deltas(w, id); T(whoName(w), x0, y, 16, C.text, KAI(), 600); let x = x0 + 74;
        if (cur === id) T('正穿着', x, y, 15, C.dim, KAI(), 500); else if (!out.length) T('持平', x, y, 15, C.dim, KAI(), 500);
        else for (const [k, d] of out.slice(0, 2)) { const s = SN[k] + (d > 0 ? ' ▲' : ' ▼') + Math.abs(d); T(s, x, y, 15, d > 0 ? C.green : C.red, KAI(), 700); x += ctx.measureText(s).width + 14; }
        if (w !== 'hero') { try { const ft = GEAR5.fitText(w, id); T(ft[0].replace('灵根 · ', ' · '), xr, y, 13, ft[1] > 0 ? C.green : ft[1] < 0 ? C.red : C.dim, KAI(), 500, 'right'); } catch (e) {} }
        y += 27; } } }
    // 右下：数量、合计、买 / 卖
    if (UI.msg && now - UI.msgT < 2200) { ctx.save(); ctx.globalAlpha *= Math.min(1, (2200 - (now - UI.msgT)) / 400); ctx.font = `600 15px ${KAI()}`; T(fitW(UI.msg, DP.w - 36), x0, BY - 174, 15, UI.msgOk ? C.green : C.red, KAI(), 600); ctx.restore(); }
    D('divider_h_3', x0, BY - 160, DP.w - 36, 3);
    const pr = priceOf(id), mx = maxQty(id); UI.qty = Math.max(1, Math.min(UI.qty, Math.max(1, mx)));
    T('数量', x0, B_MINUS.y + 26, 17, C.text, KAI(), 600); btn(B_MINUS, '−', UI.qty > 1 ? 'n' : 'd', 28); T(String(UI.qty), (B_MINUS.x + B_MINUS.w + B_PLUS.x) / 2, B_MINUS.y + 26, 26, C.gold2, NUM(), 700, 'center'); btn(B_PLUS, '+', UI.qty < mx ? 'n' : 'd', 28); btn(B_MAX, '最多', mx > 1 && UI.qty < mx ? 'n' : 'd', 18);
    const total = pr * UI.qty, gold = S.hero.gold || 0, xsN = sell ? 0 : (it.xs || 0) * UI.qty, left = sell ? gold + total : gold - total, xl = (S.hero.xs || 0) - xsN;
    const xo = !sell && !pr && it.xs > 0;   // R705：只收悬赏点的货
    T(sell ? '卖得' : '合计', x0, BY - 58, 17, C.text, KAI(), 600); const ts = String(xo ? xsN : total); T(ts, x0 + 50, BY - 58, 30, xo ? C.blue : C.gold2, NUM(), 700); ctx.font = `700 30px ${NUM()}`; const tw = ctx.measureText(ts).width; T(xo ? '悬赏点' : '灵石', x0 + 56 + tw, BY - 54, 14, C.sub, KAI(), 500);
    ctx.font = `500 14.5px ${KAI()}`; T(fitW(xo && xl >= 0 ? '换后余 ' + xl + ' 悬赏点' : sell ? '卖后有 ' + left + ' 灵石' : xl < 0 ? '悬赏点还差 ' + (-xl) + '，去做支线' : left < 0 ? '灵石不够，还差 ' + (-left) : (xsN ? '另需悬赏点 ' + xsN + '　' : '') + '买后余 ' + left + ' 灵石', B_GO.x - x0 - 12), x0, BY - 26, 14.5, !sell && (left < 0 || xl < 0) ? C.red : C.sub, KAI(), 500);   /* 这一行不能顶到「买入」那颗按钮上：单价格子里有了，这里不再写 */
    const can = sell ? have(id) >= UI.qty : mx >= UI.qty && left >= 0 && xl >= 0, armed = sell && UI.arm && UI.arm.id === id && now - UI.arm.t < 3500, pressed = now - UI.press < 160;
    btn(B_GO, sell ? (armed ? '再点一下' : '卖　出') : jadeSale(id) && !jadeLeft() ? '今日售罄' : xo ? '兑　换' : '买　入', !can ? 'd' : pressed ? 'p' : 'n', 24); }

  // ---------- 总的：画 ----------
  function draw() { if (!UI.open || (UI.hide && !UI.under)) return; kitLoad(); const now = performance.now(), a = Math.min(1, (now - UI.t0) / 180);
    ctx.save(); ctx.fillStyle = `rgba(5,13,19,${.9 * a})`; ctx.fillRect(0, 0, W, H); ctx.globalAlpha = a;
    if (!kitReady()) { T('稍等……', W / 2, H / 2, 22, C.gold2, KAI(), 500, 'center'); ctx.restore(); return; }
    D('curtain_9', 0, 0, W, H); let fs = 62; ctx.font = `400 ${fs}px ${BR()}`; while (fs > 36 && ctx.measureText(UI.title).width > 400) { fs -= 2; ctx.font = `400 ${fs}px ${BR()}`; } ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; const tw = ctx.measureText(UI.title).width; textOutline(UI.title, 28, 60, C.gold2, 'rgba(6,16,24,.85)', 6); TABX = Math.max(232, Math.round(28 + tw + 34));
    ['买', '卖'].forEach((t, i) => { const r = tabR(i), on = (UI.mode === 'sell') === !!i; D(on ? 'category_s' : 'category_n', r.x, r.y, r.w, r.h); T(t, r.x + r.w / 2, r.y + r.h / 2 + 1, 21, on ? C.gold2 : C.text, KAI(), 600, 'center'); });
    const gs = '灵石 ' + (S.hero.gold || 0); T(gs, CLOSE.x - 24, CLOSE.y + CLOSE.h / 2 + 1, 19, C.gold, NUM(), 600, 'right');
    if (UI.ids.some(id => ITEM_DB[id] && ITEM_DB[id].xs)) { ctx.font = `600 19px ${NUM()}`; const gw = ctx.measureText(gs).width; T('悬赏点 ' + (S.hero.xs || 0), CLOSE.x - 24 - gw - 28, CLOSE.y + CLOSE.h / 2 + 1, 19, C.blue, NUM(), 600, 'right'); }
    D('close_n', CLOSE.x, CLOSE.y, CLOSE.w, CLOSE.h); T('关　闭', CLOSE.x + CLOSE.w / 2, CLOSE.y + CLOSE.h / 2 + 1, 19, C.gold2, KAI(), 600, 'center');
    D('panel_main_9', P.x, P.y, P.w, P.h); D('panel_detail_9', BODY.x - 6, BODY.y - 2, BODY.w + 12, BODY.h + 4);
    drawGoods(now); drawDetail(now); ctx.restore(); }
  const api = { shown, have, maxQty, priceOf, members, whoName, eff, deltas, SN, catOf, shortName, trade, returns, ticket, ranges, canSell, note };
  const layer = { draw() { try {
    if (UI.skin && (!UI.hide || UI.under)) { R778.draw(UI,api); return; }
    draw(); } catch (e) { console.warn('R402', e); try { ctx.restore(); } catch (e2) {} } } };

  // ---------- 点 ----------
  function remove(id, n) { const h = S.hero; if (id === 'p_small') { h.potions = Math.max(0, (h.potions || 0) - n); return; }
    if (isMat(id) && CRAFT.take) { CRAFT.take(id, n); return; }
    h.bag[id] = (h.bag[id] || 0) - n; if (h.bag[id] <= 0) { delete h.bag[id]; if (h.fg && h.fg[id]) { delete h.fg[id]; if (h.refine) delete h.refine[id]; } clearForge(id); } }
  // 11-28 体检：强化、镶珠是按「这一种装备」记的（h.refine[id]、h.gems[id]）。店里卖的那种普通装备，强化到 +5、镶了珠再卖掉，
  //   回头在店里买一件新的，它还是 +5、孔里还有珠——等于白送。卖掉最后一件、身上也没人穿着这一种时，把强化清掉，孔里的珠子退回行囊
  function clearForge(id) { try { const h = S.hero, G = window.GEAR5; if (!G || !ITEM_DB[id] || !ITEM_DB[id].slot) return;
      for (const w of ['hero', ...(S.party || [])]) { const e = G.eqOf(w); for (const sl of G.SLOTS) if (e && e[sl] === id) return; }   // 还有人穿着同一种：强化、珠子都是它的，不动
      if (h.refine && h.refine[id]) delete h.refine[id];
      const gs = h.gems && h.gems[id]; if (gs) { for (const g of gs) { if (!g) continue; if (window.GEARFUSE) { GEARFUSE.giveTok(g); continue; }   /* 11-28 测试版 r467：窍里可能镶的是珍稀料（m:料:那一条），交给它退，连那一条一起回行囊 */ const el = String(g).replace(/\d+$/, ''), lv = +((/(\d+)$/.exec(String(g)) || [])[1] || 1), gid = window.CRAFT && CRAFT.gemId ? CRAFT.gemId(el, lv) : null; if (gid && ITEM_DB[gid]) addItem(gid, 1); } delete h.gems[id]; } } catch (e) { console.warn('R402 clearForge', e); } }
  async function trade(now) { const id = UI.sel, it = id && ITEM_DB[id]; if (!it) return; const n = UI.qty, pr = priceOf(id);
    if (UI.armory) {
      if (!Number.isSafeInteger(n) || n<1 || !pr || !all().includes(id)) return;
      if (n>maxQty(id)) {note('灵石不足或数量已变动');snd('ui_cancel');return;}
      if (UI.mode==='back') {
        if (!reclaim(id,n)) {note('这件物品已无法回购');return;}
        UI.press=now; UI.qty=1; UI.arm=null; snd('ui_confirm');
        note('已取回 '+it.name+' ×'+n,true);
        return;
      }
      if (UI.mode==='buy' && (!shelf.includes(id) || it!==goods.get(id))) return;
      if (UI.mode==='buy' && it.jp852 && (n!==1 || !jpOK(id))) {note('本段这个部位的精品已经买过了');snd('ui_cancel');return;}
      if (UI.mode==='sell' && !canSell(id)) return;
    }
    if (UI.mode === 'buy') {
      if (!R831Gear.allowed(id) || !UI.ids.includes(id) || !Number.isSafeInteger(n) || n < 1 || n>99 || (school() && !window.R779Books().includes(id))) return;
      if ((unique(id) || (school() && id==='juan2' && !F().r779_firstBook)) && n !== 1) return;
      if (UI.xuan && !(F().c9>=7)) return;
      if (jadeSale(id) && n>jadeLeft()) { note('淬灵玉每日限购 5 块。'); return; }
      if(school()&&id==="juan5"&&(S.hero.lv<31||n>R854.quota()))return note("本章兑换已满");
      const cost = pr * n, xc = (it.xs || 0) * n;
      if (xc > (S.hero.xs || 0)) { note('悬赏点不够，去做几件支线。'); snd('ui_cancel'); return; }
      if ((S.hero.gold || 0) < cost) { note('灵石不够，还差 ' + (cost - (S.hero.gold || 0)) + '。'); snd('ui_cancel'); return; }
      const bought = goods.has(id) ? Array.from({length:n},()=>rollGear(id)) : null;
      if(school()&&id==="juan5")R854.buy(n); S.hero.gold -= cost; if (xc) S.hero.xs = (S.hero.xs || 0) - xc;
      if (jadeSale(id)) F().r810Jade={day:today(),n:5-jadeLeft()+n};
      if (bought) bought.forEach(xid=>addItem(xid,1)); else addItem(id,n);
      if (it.jp852) { (F().r852jp_buy ||= {})[jpKey(it)] = 1; UI.ids = UI.ids.filter(jpOK); }
      if (school() && id==='juan2') F().r779_firstBook=1;
      if (school()) UI.ids=window.R779Books();
      UI.press = now; UI.qty = 1; snd('ui_confirm'); note((!cost && xc ? '换到了 ' : '买下了 ') + it.name + (n > 1 ? ' ×' + n : ''), true);
      // 作者 11-10：买完要有物品获得提示（带音效）——获得框要压在最上面，先把商店收一下，点掉再放回来
      if (window.itemGet) { UI.hide = true; const li = S.overlay.indexOf(layer); if (li >= 0) S.overlay.splice(li, 1);
        const gi = S.overlay.findIndex(o => o && o.draw && /IG\.items|itemget_frame/.test(String(o.draw))); if (gi >= 0) { S.overlay.splice(gi, 0, layer); UI.under = true; }   // 商店垫在获得框底下接着画，不露出地图
        try { input.tapped = null; } catch (e) {}
        try { await itemGet(bought ? (n>6?[{id:bought[0],icon:'item:'+bought[0],name:it.name,count:'×'+n,desc:'已逐件生成属性，可在行囊中查看。'}]:bought.map(xid=>({icon:'item:'+xid,id:xid,name:ITEM_DB[xid].name,count:'×1',desc:statText(ITEM_DB[xid])+' '+ITEM_DB[xid].desc}))) : [{ icon: 'item:' + id, id, name: it.name, count: '×' + n, desc: it.desc || '' }], !cost && xc ? '兑换成功' : '购入'); } catch (e) {}
        { const i2 = S.overlay.indexOf(layer); if (i2 >= 0) S.overlay.splice(i2, 1); } if (UI.open) S.overlay.push(layer); UI.hide = false; UI.under = false; UI.taps.length = 0; UI.msgT = performance.now(); try { input.tapped = null; } catch (e) {} }
    } else { if (have(id) < n) return;
      if (it.slot && !(UI.arm && UI.arm.id === id && now - UI.arm.t < 3500)) { UI.arm = { id, t: now }; note(UI.armory?'再次点击确认卖出，可按原价回购。':'装备卖了就没了，确定的话再点一下「卖出」。'); snd('ui_click'); return; }
      if (UI.armory) consign(id,n,pr); else remove(id,n); const got = pr * n; S.hero.gold = (S.hero.gold || 0) + got; UI.arm = null; UI.press = now; UI.qty = 1; snd('ui_confirm'); note('卖掉了 ' + shortName(it.name) + (n > 1 ? ' ×' + n : '') + '，得 ' + got + ' 灵石', true); } }
  async function tap(tp) { const now = performance.now();
    for (let i = 0; i < 2; i++) if (inR(tp, tabR(i))) { const m = i ? 'sell' : 'buy'; if (UI.mode !== m) { UI.mode = m; UI.cat = 0; UI.page = 0; UI.sel = null; UI.qty = 1; UI.arm = null; UI.msg = ''; snd('ui_click'); } return; }
    const { list, cats } = shown(), np = Math.max(1, Math.ceil(list.length / PER));
    if (cats.length > 1) for (let i = 0; i <= cats.length; i++) if (inR(tp, chipR(i, cats.length + 1))) { if (UI.cat !== i) { UI.cat = i; UI.page = 0; UI.sel = null; UI.qty = 1; UI.arm = null; snd('ui_click'); } return; }
    if (np > 1 && inR(tp, PG.prev)) { if (UI.page > 0) { UI.page--; UI.sel = null; snd('ui_click'); } return; }
    if (np > 1 && inR(tp, PG.next)) { if (UI.page < np - 1) { UI.page++; UI.sel = null; snd('ui_click'); } return; }
    const page = list.slice(UI.page * PER, UI.page * PER + PER); for (let i = 0; i < page.length; i++) if (inR(tp, cellR(i))) { if (UI.sel !== page[i]) { UI.sel = page[i]; UI.qty = 1; UI.arm = null; snd('ui_click'); } return; }
    const id = UI.sel; if (!id || !ITEM_DB[id]) return; const mx = maxQty(id);
    if (near(tp, B_MINUS, 8)) { if (UI.qty > 1) { UI.qty--; UI.arm = null; snd('ui_click'); } return; }
    if (near(tp, B_PLUS, 8)) { if (UI.qty < mx) { UI.qty++; UI.arm = null; snd('ui_click'); } return; }
    if (near(tp, B_MAX, 6)) { if (mx > 1 && UI.qty !== mx) { UI.qty = mx; UI.arm = null; snd('ui_click'); } return; }
    if (inR(tp, B_GO)) await trade(now); }

  // ---------- 开店 ----------
  const NAME = { '云娘': '锦云坊', '胭脂铺老板娘': '点绛铺', '秦师傅': '裁月记' };
  const titleOf = who => { who = who || '商铺'; if (NAME[who]) return NAME[who]; try { const d = window.R178_SHOP_DECOR && R178_SHOP_DECOR(who); if (d && d.sign) return d.sign; } catch (e) {} return String(who).replace(/(掌柜|老板娘|老板|伙计|店主)$/, '') || who; };
  async function open(ids, who) {
    const armory = who === '兵甲坊';
    if (UI.open) return;
    initArmory();
    UI.xuan = (who==='玄兵阁掌柜'||who==='玄兵阁') && F().c9>=7;
    if (UI.xuan) ids=['q_yu',...xuanGoods,...(ids||[]).filter(id=>id!=='q_yu')];
    if (!armory) ids=(ids||[]).filter(id=>R831Gear.allowed(id));
    ids = armory ? shelf.filter(jpOK) : (ids || []).filter(id => ITEM_DB[id] && (!ITEM_DB[id].gem || ITEM_DB[id].price>0)); if (!ids.length || UI.open) return;
    kitLoad(); try { if (window.REFINE_WRAP) REFINE_WRAP(); } catch (e) {}
    const lock0 = world.locked, hud0 = S.hud; S.hud = false; world.locked = true; world.path = null; if (world.player) world.player.moving = false;
    Object.assign(UI, { open: true, hide: false, t0: performance.now(), mode: 'buy', cat: 0, page: 0, sel: ids[0], qty: 1, ids, title: titleOf(who), msg: '', arm: null, press: 0 }); UI.taps.length = 0;
    UI.skin=null; UI.member=0; UI.armory=armory;
    if (armory) {UI.sel=ids[2]||ids[0]; UI.packCat=0; UI.packPage=0; UI.sorted=false; UI.tip=true; UI.inspect=null;}
    try { UI.skin=window.R778 && await R778.prepare(UI.title,who); } catch (e) { console.warn('R778',e); }
    UI.taps.length=0;
    S.overlay.push(layer); try { input.tapped = null; } catch (e) {} snd('ui_open');
    try { for (;;) { await nextFrame(); const tp = UI.taps.shift(); if (!tp) continue;
        if (UI.skin) { if (await R778.tap(UI,api,tp)) break; continue; }
        if (!kitReady()) continue; if (inR(tp, CLOSE)) break; await tap(tp); } }
    finally { UI.open = false; UI.hide = false; UI.under = false; const i = S.overlay.indexOf(layer); if (i >= 0) S.overlay.splice(i, 1); world.locked = lock0; if (S.hud === false) S.hud = hud0; try { input.tapped = null; } catch (e) {} snd('ui_click'); } }
  try { cv.addEventListener('pointerdown', e => { if (!UI.open || UI.hide) return; e.stopImmediatePropagation(); e.preventDefault(); UI.taps.push(R386_KIT.hit ? R386_KIT.hit.snap(toLogical(e)) : toLogical(e)); try { input.tapped = null; } catch (e2) {} }, true); } catch (e) {}

  // on()：测试面板里可以切回旧的青瓷窗柜，比着看
  window.R402_SHOP = { open, on: () => !F().r402_old && kitReady(), isOpen: () => UI.open, UI, titleOf, initArmory };
  setTimeout(kitLoad, 5000);
})();
