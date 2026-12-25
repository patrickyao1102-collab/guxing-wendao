// ================= R1327 · 对话框里括号写的动作不显示 =================
// 作者 12-25 16:32：「括号里的动作不显示」。原文一个字不改：只在画字、打字机那一下临时换成去掉括号的字，画完换回去。
// 所以配音、换字表（r374 / r526 / r1220xt）、过场、配乐、读 dialog.text 的地方，拿到的全是原句。
// 支线、路人闲话：名单（list.js）里的才动。主线：开关关着（作者还没点头），网址带 ?khmain=1 或 R1327KH.main(true) 打开。
// 不动的：星旋、叶孤星整句在括号里的心里话；「（传音）（心里）」这类记号；几句括号里藏着破案线索的。
// 整句只有动作的（支线、主线）：不出框，停半秒接下一句。路人闲话点一下就这一句的（大黄摇尾巴）照旧显示，不然点了没反应。
// 关掉：网址带 ?kh=0，或 R1327KH.set(false)。
(function () {
  if (window.R1327KH || !window.R1327_LIST || typeof drawDialog !== 'function' || typeof updateDialog !== 'function') return;
  const L = window.R1327_LIST, SIDE = new Set(L.side), CHAT = new Set(L.chat), KEEP = new Set(L.keep), SRX = L.sideRx.map(s => new RegExp(s)), CRX = L.chatRx.map(s => new RegExp(s));
  let q = ''; try { q = location.search || ''; } catch (e) {}
  let on = !/[?&]kh=0/.test(q), main = /[?&]khmain=1/.test(q);
  const zh = t => String(t).replace(/[^\u4e00-\u9fff]/g, '');
  const BR = /（[^（）]*）|\([^()]*[\u4e00-\u9fff][^()]*\)/g;
  const strip = t => { let p; do { p = t; t = t.replace(BR, ''); } while (p !== t); return t.replace(/^[\s，、。]+|\s+$/g, ''); };
  const said = t => /[\u4e00-\u9fffA-Za-z0-9]/.test(t);
  // 这一句怎么画：null = 照旧；{ text } = 换成这串字；{ skip } = 整句不出
  function decide(who, text) {
    if (!on || !who || typeof text !== 'string' || !/[（(]/.test(text)) return null;
    const k = zh(text), b = strip(text); if (b === text.trim() || KEEP.has(k)) return null;
    const inner = /^(星旋|叶孤星)(·|$)/.test(who); if (inner && !said(b)) return null;
    const side = SIDE.has(k) || SRX.some(r => r.test(k)), chat = !side && (CHAT.has(k) || CRX.some(r => r.test(k)));
    if (!side && !chat && !main) return null;
    if (!said(b)) return chat ? null : { skip: true, cls: side ? '支线' : '主线' };
    return { text: b, cls: side ? '支线' : chat ? '闲话' : '主线' };
  }
  function view(d) {
    if (!d || d._pbz || d._pb) return null;
    const c = d._kh; if (c && c.src === d.text && c.on === on && c.main === main) return c.v;
    let v = null; try { v = decide(d.who, d.text); } catch (e) {}
    d._kh = { src: d.text, on, main, v }; return v;
  }
  // 画字、打字机：临时换字，办完换回原句（里头有人自己改了 dialog.text 就留着人家改的）
  function swapped(o, self, args, d, v) { const t = d.text; d.text = v.text; try { return o.apply(self, args); } finally { if (d.text === v.text) d.text = t; } }
  drawDialog = (o => function () { const d = dialog, v = view(d); if (!v) return o.apply(this, arguments); if (v.skip) return; return swapped(o, this, arguments, d, v); })(drawDialog);
  updateDialog = (o => function (dt) { const d = dialog, v = view(d); if (!v) return o.apply(this, arguments);
    if (v.skip) { d._khT = (d._khT || 0) + dt; try { consumeTap(); } catch (e) {} if (d._khT >= .5 && dialog === d) { dialog = null; d.res(); } return; }
    return swapped(o, this, arguments, d, v); })(updateDialog);
  window.R1327KH = { decide, view, set(v) { on = !!v; }, main(v) { main = !!v; }, get on() { return on; }, get mainOn() { return main; }, n: { side: SIDE.size, chat: CHAT.size, keep: KEEP.size } };
})();
