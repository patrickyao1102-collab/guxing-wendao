// 天剑宗实玩修整A（12-18）· 测试面板开关「叶孤星行走：原版 / 松风03（测试）」
// 作者 12-18：认可的新行走模型「松风 03」（walk8/yegx_songfeng03.webp）手机上没接进去，要在测试面板里加开关亲自试。
// r97_walk8.js 不动（第 17 行 useSongfeng 保持 false；那段 r771 试走只在本机 localhost 生效）。
// 这里在 WalkLab.draw 最外层包一层：开关打开、穿白袍正蓝（orig / baipao）、画的是叶孤星时，
//   把 r97 画八向时用的原版行走图（WALK5.pic('orig')）临时换成松风 03 那张——帧序、方向、脚底、倍率全沿用 r97 的。
// 其他衣服、其他人物一律照旧。默认原版；选择存在 localStorage「r1218a.walk」（'songfeng' / 'orig'）。
(() => {
  'use strict';
  const KEY = 'r1218a.walk';
  let mode = 'orig'; try { mode = localStorage.getItem(KEY) === 'songfeng' ? 'songfeng' : 'orig'; } catch (e) {}
  let sf = null;
  const load = () => { if (sf) return sf; sf = new Image(); sf.ok = false;
    sf.onload = () => { sf.ok = sf.naturalWidth === 2016 && sf.naturalHeight === 1200; };
    sf.src = 'walk8/yegx_songfeng03.webp'; return sf; };
  if (mode === 'songfeng') load();
  const white = () => !window.YEGX_OUTFIT || ['orig', 'baipao'].includes(YEGX_OUTFIT.get());
  const wrap = n => {
    if (typeof WalkLab === 'undefined' || !WalkLab.draw || !window.WALK5) { if ((n || 0) < 200) setTimeout(() => wrap((n || 0) + 1), 300); return; }
    const od = WalkLab.draw;
    WalkLab.draw = function (c, id, kind) {
      if (mode !== 'songfeng' || kind !== 'guxing' || !c || !white() || !sf || !sf.ok) return od.apply(this, arguments);
      const base = WALK5.pic('orig'), had = Object.prototype.hasOwnProperty.call(c, 'drawImage'), di = c.drawImage;
      c.drawImage = function (im) { if (im === base) { const a = Array.prototype.slice.call(arguments); a[0] = sf; return di.apply(this, a); } return di.apply(this, arguments); };
      try { return od.apply(this, arguments); }
      finally { if (had) c.drawImage = di; else delete c.drawImage; }
    };
    WalkLab.draw.__r1218a = 1;
  };
  wrap();
  // r97 的包装也是轮询装上的：要保证这一层在最外面（被别人再包一层就重新套上）
  let tries = 0; const keep = setInterval(() => { tries++; try { if (typeof WalkLab !== 'undefined' && WalkLab.draw && !WalkLab.draw.__r1218a) wrap(); } catch (e) {} if (tries > 90) clearInterval(keep); }, 1000);
  const set = m => { mode = m === 'songfeng' ? 'songfeng' : 'orig'; try { localStorage.setItem(KEY, mode); } catch (e) {} if (mode === 'songfeng') load(); };
  window.R1218A_WALK = { get: () => mode, set, ready: () => !!(sf && sf.ok) };
  (function addBtn(n) {
    const pan = document.getElementById('dbgPanel'); if (!pan) { if ((n || 0) < 40) setTimeout(() => addBtn((n || 0) + 1), 500); return; }
    const h = document.createElement('h4'); h.textContent = '叶孤星行走：原版 / 松风03（测试）';
    const row = document.createElement('div'); row.className = 'row';
    const mk = (m, t) => { const b = document.createElement('button'); b.dataset.walk = m; b.onclick = () => { set(m); lab(); pan.hidden = true;
      try { toast(m === 'songfeng' ? (white() ? '叶孤星行走 · 松风03（测试）' : '已选松风03 · 换成白袍正蓝才生效') : '叶孤星行走 · 原版', 2000); } catch (e) {} }; b._t = t; row.appendChild(b); return b; };
    const bs = [mk('orig', '原版'), mk('songfeng', '松风03（测试）')];
    const lab = () => { for (const b of bs) b.textContent = (b.dataset.walk === mode ? '● ' : '○ ') + b._t; };
    lab();
    const put = () => { if (!pan.contains(row)) { lab(); pan.prepend(h, row); } };
    put(); new MutationObserver(put).observe(pan, { childList: true });
  })();
})();
