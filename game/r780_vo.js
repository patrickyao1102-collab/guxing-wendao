// R780 只接经过校听的空缺。索引按角色和完整原文匹配，不截前缀。
(() => {
  if (window.R780VO || !window.R780_LINES) return;
  const lines = new Map();
  const key = (w, t) => String(w).trim() + '\n' + String(t).normalize('NFC').replace(/\s+/g, '');
  for (const [id, [name, text, revision]] of Object.entries(window.R780_LINES)) {
    const k = key(name, text);
    // 识别不出同名同句的说话人时保持静默，避免冒用另一人的声音。
    lines.set(k, lines.has(k) ? null : {id, revision});
  }
  function find(who, text) {
    // 两名守阁弟子的三段原文相同。只认当前谈话的角色，单独念同一句不猜左右。
    if (who === '守阁弟子') {
      if (world.mapName !== 'tj_scripture') return null;
      const guards = world.actors.filter(a => a.npc?.name === who).sort((a,b) => a.x - b.x);
      if (guards.length !== 2 || !!guards[0].talking === !!guards[1].talking) return null;
      who += guards[0].talking ? '1' : '2';
    }
    return lines.get(key(who, text)) || null;
  }
  let last = null, cur = null;
  function off() {
    if (document.hidden || typeof AUD === 'undefined' || AUD.muted || !AUD.mode) return true;
    try { return localStorage.getItem('r227_vo_off') === '1'; } catch (_) { return false; }
  }
  function stop() {
    if (!cur) return;
    const a = cur;
    cur = null;
    a.pause();
    a.removeAttribute('src');
    a.load();
  }
  function tick() {
    const d = typeof dialog === 'undefined' ? null : dialog;
    if (d === last) {
      if (cur && off()) stop();
      return;
    }
    last = d;
    stop();
    if (!d || !d.who || !d.text) return;
    const spokenText = d.who === '陈伯' && window.R599ChenText ? window.R599ChenText(d.text) : d.text;
    // R526 可能比首轮轮询晚一步修正原句。只接受其完整映射，避免同一框换字后漏播或重播。
    const fixed = window.R526_FIX?.[spokenText];
    const match = find(d.who, spokenText) || (typeof fixed === 'string' && find(d.who, fixed));
    if (!match || off()) return;
    if (window.R648VO?.find?.(d.who, d.text) || window.R227VO?.find?.(d.who, d.text) || window.YTVO?.find?.(d.who, d.text)) return;   // 12-25：绛蘅讲来历那三句后来重配过（r648vo_yt），两边一起响
    play(match);
  }
  function play({id, revision}) {
    const a = new Audio('r780/vo/' + id.split('_')[0] + '/' + id + '.mp3?v=' + revision);
    cur = a;
    a.volume = .95;
    const done = () => { if (cur === a) cur = null; };
    a.onended = a.onerror = done;
    a.play().catch(done);
    return a;
  }
  // 睡梦气泡没有 dialog。只在这次气泡内等待它自己的配音，其他对白沿用 tick。
  async function bubble(who, text, minMs) {
    const line = find(who, text);
    const wait = ms => new Promise(resolve => setTimeout(resolve, ms));
    if (!line || off() || dialog || cur) return wait(minMs);
    last = null;
    const a = play(line);
    const start = performance.now();
    const map = world.mapName;
    let skipped = false;
    const skip = e => {
      if (performance.now() - start < 350 || cur !== a) return;
      if (e.type === 'keydown' && (e.repeat || !['Space','Enter'].includes(e.code))) return;
      skipped = true;
      stop();
      e.preventDefault();
      e.stopImmediatePropagation();
    };
    window.addEventListener('pointerdown', skip, true);
    window.addEventListener('keydown', skip, true);
    try {
      while (!skipped && world.mapName === map && !dialog) {
        const ms = performance.now() - start;
        if (ms >= minMs && (cur !== a || a.ended || ms > 15000 || (!a.currentTime && ms > 3000))) break;
        await wait(40);
      }
    } finally {
      window.removeEventListener('pointerdown', skip, true);
      window.removeEventListener('keydown', skip, true);
      if (cur === a) stop();
    }
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.addEventListener('pagehide', stop);
  setInterval(tick, 35);
  window.R780VO = { find, stop, bubble, get cur() { return cur; } };
})();
