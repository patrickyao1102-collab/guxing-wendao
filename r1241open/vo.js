// R1241 · 新开场的配音（小云雀 12-23）。播放规矩同 r1223fb/vo.js：台词一字不差才出声
window.OPVO_VER = '1';
window.OPVO_LINES = [["星旋","等了你十八年，怎么才练气六重？真给本器灵丢人。","op_x01"],["星旋","叫我星旋。你这命格，练宗门那些破功法纯属白费。","op_x02"],["星旋","只有失传的九曜剑典配得上你，不过本器灵不帮废物。","op_x03"],["星旋","老实说，你拼了命想往上爬，到底为了什么？","op_x04"],["星旋","够狠，记仇的小子命硬，本器灵喜欢！","op_x05"],["星旋","哟，还挺孝顺？那今晚就替你爹挣回点脸面。","op_x06"],["星旋","胃口倒不小，别还没走出山门就先趴下了。","op_x07"],["星旋","光说不练没用，先把地上那把寒星剑拔出来！","op_x08"],["星旋","拿青龙剑的剑意给你练练手，别怕，这只是个影子。","op_x09"],["星旋","少废话，握紧剑！它要扑过来了！","op_x10"],["星旋","步子太僵了！被个影子追着跑，丢不丢人啊？","op_x11"],["星旋","哟，把它惹毛了！小心点，这回真能拍扁你。","op_x12"],["星旋","行了，算你骨头硬！本器灵借你一剑之力。","op_x13"],["星旋","睁大眼看清楚，这才叫你将来能走到的高度！","op_x14"],["星旋","别发愣了，赶紧收好，这可是青龙之魂。","op_x15"],["星旋","算你小子走运，换别人早被拍成肉泥了。","op_x16"],["星旋","行了，天剑宗藏经阁里藏着九曜剑典的残本。","op_x17"],["星旋","怕什么，宗主儿子偷自家书，今晚就跟我去拿！","op_x18"],["叶孤星","堂堂天剑宗宗主的儿子，混成我这样也是头一份。","op_y01"],["叶孤星","十八岁生日，陪我吹冷风的就剩这四把大剑了。","op_y02"],["叶孤星","练气六重卡两年，叫我天煞孤星？行，我记着了。","op_y03"],["叶孤星","天上……那是流星？怎么冲着观星仪砸下来了！","op_y04"],["叶孤星","又来半块黑玉？跟我身上这块居然严丝合缝！","op_y05"],["叶孤星","什么玩意儿从玉里蹦出来了？还挺能损人。","op_y06"],["叶孤星","我要让那些背地里笑我的人，全都闭嘴。","op_y07"],["叶孤星","我不想再看见我爹替我叹气的样子。","op_y08"],["叶孤星","九州太小了，我想去外头看看真正的天地。","op_y09"],["叶孤星","剑拔出来了，你拨观星仪干嘛？等等，青龙剑在抖！","op_y10"],["叶孤星","影子都快把云海掀翻了，你管这叫练手？","op_y11"],["叶孤星","刚才那一剑……真是我挥出来的？手还在发麻。","op_y12"],["叶孤星","少看不起人！就算你是条真龙，我也照砍不误！","op_y13"],["叶孤星","好重……虎口都震裂了，可我绝不能跪！","op_y14"],["叶孤星","这就是未来的我？来吧，给我一剑劈开！","op_y15"],["叶孤星","它刚认了我，就留下这么个宝贝？","op_y16"],["叶孤星","藏经阁？那地方大半夜不让进，长老会扒我皮的。","op_y17"],["青龙","三千年了，如今的剑，太轻。","op_q01"],["青龙","这一爪，你拿什么挡。","op_q02"],["青龙","再退，身后就是云海了。","op_q03"],["青龙","连这一口气，都顶不住吗？","op_q04"],["青龙","这只是风，还没出剑。","op_q05"],["青龙","还站着。抬头，看看天有多高。","op_q06"],["青龙","山压下来时，剑还能举起来吗？","op_q07"],["青龙","跪下，不丢人。","op_q08"],["青龙","这一次，无处可躲。","op_q09"],["青龙","站不住，就落进云海吧。","op_q10"],["青龙","我这一身鳞，片片都是剑。","op_q11"],["青龙","这一场剑雨，替你送行。","op_q12"],["青龙","够了。到此为止。","op_q13"],["青龙","这一击之后，你不必再握剑。","op_q14"],["青龙","好剑。三千年了，总算等到你。","op_q15"]];
(function () {
  'use strict';
  if (window.OPVO || !window.OPVO_LINES) return;
  const DIR = 'r1251open/vo/', V = window.OPVO_VER || '1';
  const norm = t => { let s = String(t || ''); if (/^（[^）]*）$/.test(s)) s = s.slice(1, -1); return s.replace(/（[^）]*）/g, '').replace(/[^一-鿿]/g, ''); };
  const base = w => String(w || '').split('·')[0];
  const EX = new Map(), BY = {};
  for (const [w, t, id] of window.OPVO_LINES) { const n = norm(t), k = w + '|' + n; if (!n || EX.has(k)) continue; const o = { id, n }; EX.set(k, o); (BY[w] = BY[w] || []).push(o); }
  // part = 这一框只是整句的开头一截（一句被拆成几框）
  function find(who, text) {
    const n = norm(text), w = base(who); if (!n || !w) return null;
    const e = EX.get(w + '|' + n); if (e) return { id: e.id, n: e.n, part: false };
    if (n.length >= 6) { const c = (BY[w] || []).filter(o => o.n.length > n.length && o.n.startsWith(n)); if (c.length === 1) return { id: c[0].id, n: c[0].n, part: true }; }
    return null;
  }
  const off = () => { try { if (document.hidden || typeof AUD === 'undefined' || AUD.muted || !AUD.mode) return true; return localStorage.getItem('r227_vo_off') === '1'; } catch (e) { return true; } };
  const ff = () => { try { return !!(window.R379 && R379.ff); } catch (e) { return false; } };
  let cur = null, last = null, rest = null; const log = [];
  function stop() { rest = null; if (!cur) return; const a = cur; cur = null; try { a.pause(); a.removeAttribute('src'); a.load(); } catch (e) {} }
  function play(id) {
    stop(); if (off() || ff()) return false;
    const a = new Audio(DIR + id + '.mp3?v=' + V); a.volume = .95; cur = a;
    a.addEventListener('ended', () => { if (cur === a) cur = null; }); a.addEventListener('error', () => { if (cur === a) cur = null; });
    log.push({ t: Math.round(performance.now()), id }); if (log.length > 300) log.shift();
    try { const p = a.play(); if (p && p.catch) p.catch(() => { if (cur === a) cur = null; }); } catch (e) { cur = null; }
    return true;
  }
  function tick() {
    let d = null; try { d = typeof dialog !== 'undefined' ? dialog : null; } catch (e) {}
    if (cur && (off() || ff())) stop();
    if (d === last) return; last = d;
    if (!d) { if (!rest) stop(); return; }
    const n = norm(d.text);
    if (rest && n && base(d.who) === rest.w && rest.s.startsWith(n)) { rest.s = rest.s.slice(n.length); if (!rest.s) rest = null; return; }
    const f = d.who ? find(d.who, d.text) : null; if (!f) { stop(); return; }
    if (play(f.id) && f.part) rest = { w: base(d.who), s: f.n.slice(n.length) };
  }
  setInterval(tick, 40);
  setInterval(() => { try { if (rest && !last && !(typeof dialog !== 'undefined' && dialog) && !(typeof world !== 'undefined' && world.locked)) stop(); } catch (e) {} }, 500);
  // 头顶冒一句的也出声（小院杂役进院随口招呼）；正在对话时不抢
  if (typeof window.mapBubble === 'function') { const mb = window.mapBubble; window.mapBubble = function (a, t) { const r = mb.apply(this, arguments); try { const f = a && a.npc && !last && !cur && r !== false ? find(a.npc.name, t) : null; if (f) play(f.id); } catch (e) {} return r; }; }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.OPVO = { find, play, stop, log, get cur() { return cur; }, n: EX.size };
})();
