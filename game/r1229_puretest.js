// ================= R1229 · 纯净版真机测试小按钮（作者 12-20：纯净版里加两个测试功能——剧情跳过、战斗快速结束）=================
// 只在纯净版 / 安卓包（GX_RELEASE）里出现；测试版本来就有左下角「测试」面板，不重复。
// 正式上架前把 index.html 里这一行 <script> 去掉即可。
(() => {
  if (!window.GX_RELEASE) return;
  const css = `#ptBar{position:fixed;left:8px;bottom:8px;z-index:9999;display:flex;gap:6px}
  #ptBar button{padding:6px 11px;border-radius:16px;border:1px solid #c9a35a;background:rgba(30,20,10,.72);color:#f5e6c4;font:600 13px sans-serif;opacity:.72}
  #ptBar button.on{background:#8a5a14;border-color:#ffd98a;opacity:1}`;
  const st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  const bar = document.createElement('div'); bar.id = 'ptBar';
  const bSkip = document.createElement('button'); bSkip.textContent = '跳过剧情：关';
  const bWin = document.createElement('button'); bWin.textContent = '战斗速胜';
  bar.append(bSkip, bWin);
  const mount = () => document.body.appendChild(bar);
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  for (const ev of ['pointerdown', 'pointerup', 'mousedown', 'mouseup', 'touchstart', 'touchend', 'click']) bar.addEventListener(ev, e => e.stopPropagation());
  let auto = null;
  bSkip.addEventListener('click', () => {
    if (auto) { clearInterval(auto); auto = null; }
    else auto = setInterval(() => { try { if (dialog || sysPanel) input.tapped = { x: 640, y: 650 }; if (choice) input.tapped = { x: 640, y: 300 }; } catch (e) {} }, 250);
    bSkip.textContent = auto ? '跳过剧情：开' : '跳过剧情：关'; bSkip.classList.toggle('on', !!auto);
  });
  bWin.addEventListener('click', () => { try { if (typeof battle !== 'undefined' && battle) endBattle(true); } catch (e) {} });
  // 不在战斗里时「战斗速胜」变淡
  setInterval(() => { try { bWin.style.opacity = (typeof battle !== 'undefined' && battle) ? '1' : '.35'; } catch (e) {} }, 500);
})();
