// R1035 · 标题画面右下角写明纯净版的版本日期和更新情况（作者 12-23：「没有任何提示我更新的地方」）
// 只在安卓 App 的纯净版里出现（有 GuxingApp 且 GX_RELEASE）；进了游戏就收起。
(() => {
  const A = window.GuxingApp;
  if (!window.GX_RELEASE || !A || window.R1035V) return;
  const BASE = 'https://patrickyao1102-collab.github.io/guxing-wendao/';
  const day = s => { const d = new Date(s); return isNaN(d) ? '' : `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`; };
  const el = document.createElement('div'); el.id = 'gxVer';
  el.style.cssText = 'position:fixed;right:max(12px,env(safe-area-inset-right));bottom:8px;z-index:9998;max-width:70vw;padding:3px 10px;border-radius:12px;background:rgba(12,10,18,.55);color:#e9dcb8;font:13px/1.5 sans-serif;text-align:right;pointer-events:none;display:none';
  let me = null, txt = '';
  const set = t => { txt = t; el.textContent = (me && me.built ? '版本 ' + day(me.built) : '纯净版') + (t ? ' · ' + t : ''); };
  const mount = () => document.body.appendChild(el);
  if (document.body) mount(); else document.addEventListener('DOMContentLoaded', mount);
  setInterval(() => { try { el.style.display = S.started ? 'none' : ''; } catch (e) {} }, 500);
  (async () => {
    try { const j = await (await fetch('version.json')).json(); me = { version: j.version, built: j.built }; } catch (e) {}
    set('正在查更新');
    try {
      const r = await fetch(BASE + 'ver.json?t=' + Date.now(), { cache: 'no-store' }); if (!r.ok) throw 0;
      const j = await r.json();
      if (!me || me.version === j.version) set('已是最新');
      else if (/未完成|部分/.test(String(me.version))) set('上次没更新完，把 App 划掉重开会接着下');
      else set(`有新版本（${day(j.built)}），把 App 从后台划掉重开就会更新`);
    } catch (e) { set('没连上更新服务器，先玩现在这版'); }
  })();
  window.R1035V = { get text() { return el.textContent; } };
})();
