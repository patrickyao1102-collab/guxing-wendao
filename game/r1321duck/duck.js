// ================= R1321 · 剧情配音一开口，配乐和音效让一让（12-25）=================
// 作者说过「台词听不清楚」。量过：人声只比配乐高 0～4 分贝，手机上就糊在一起了。
// 做法：谁的音量代码都不动。r1274sys 已经在配乐、音效两条总线上各串了一个「玩家音量」，这里在它后面再各串一个「让路」：
//   剧情配音响起来 → 0.25 秒把配乐压到五成、音效压到七成半；说完、收了对话框 → 0.6 秒放回来。
//   说完了框还开着（等玩家点下一句）→ 先等一秒，再用两秒多慢慢抬，下一句接上来不会一抖一抖。
//   直接用 <audio> 放的音效（脚步、开门、水声）不走总线，用同一条曲线乘它的音量。别的脚本读到的音量还是它自己设的那个数，淡入淡出照旧。
// 换曲子、换地图、进出战斗都不碰「让路」这一档，所以不会卡在低处，也不会跳。
// 首领战里自己会让的（青龙 r1265ql、寒蛟 r1305jiao、白虎 r1168bh、殷无赦 r657）不管；别的脚本已经把配乐压下去的，这里只补到五成，不压两遍。
// 关掉：网址加 ?noduck
(function () {
  'use strict';
  if (window.GXDUCK || !window.GXSYS || typeof AUD === 'undefined' || /[?&]noduck\b/.test(location.search)) return;
  const G = window.GXSYS, KM = .5, KS = .75, DOWN = .25, UP = .6, UP_DLG = 2.4, HOLD = .15, HOLD_DLG = 1, BASE = .45;
  const now = () => performance.now(), P = HTMLMediaElement.prototype, dV = Object.getOwnPropertyDescriptor(P, 'volume'), play0 = P.play;
  const isA = el => typeof HTMLAudioElement !== 'undefined' && el instanceof HTMLAudioElement;
  const src = el => { try { return decodeURIComponent(String(el.src || el.currentSrc || '')); } catch (e) { return ''; } };
  const web = () => { try { return AUD.mode === 'webaudio' && !!AUD.master && typeof AC !== 'undefined' && !!AC; } catch (e) { return false; } };
  const inB = () => { try { return !!battle; } catch (e) { return false; } };
  const dlg = () => { try { return !!dialog; } catch (e) { return false; } };

  // ---------- 一、哪些算剧情配音 ----------
  const OWN = /(?:^|\/)(?:r1265ql|r1305jiao|r1168bh)\//;                 // 自己会让
  const SKIP = /(?:^|\/)r1320lt\/hl/;                                    // 化龙整片：声音已经混好
  const STORY = /(?:^|\/)(?:(?:r227|r359|r780|r858|r1223fb|r1225ls|r1267open|r1294pai|r1320lt|hs1218)\/vo|r648vo(?:_yt)?|r1003vo|r1219vo|r1252vo|r131[0-9]vo)\/|(?:^|\/)r510\/sj_|(?:^|\/)r481\/vo\/tw/;
  const NOVO = /\/(?:sfx|snd|amb)\/[^\/]*$/;                            // 放在配音目录里的音效（r1003vo/sfx/ 吹灯、冰风这些），不是人声
  const kind = el => { const c = G.cat(el); return c === 'voice' && NOVO.test(src(el)) ? 'sfx' : c; };
  // 不在战斗里：凡是人声都算（以后新加的配音不用再接）；战斗里：只认剧情配音，或者开着对话框说的，喊招不算
  const story = el => { const u = src(el); if (!u || OWN.test(u) || SKIP.test(u) || kind(el) !== 'voice') return false; return !inB() || STORY.test(u) || (dlg() && !/(?:^|\/)r657\//.test(u)); };

  // ---------- 二、让路这一档：x = 0 不让，1 让到底 ----------
  const E = { a: 0, b: 0, t: 0, d: 0 };
  const x = (t = now()) => E.d <= 0 || t >= E.t + E.d ? E.b : E.a + (E.b - E.a) * (t - E.t) / E.d;
  const V = new Set();   // 正在盯着的剧情配音
  let DM = null, DS = null, km = KM, on = false, last = -1e9, dirty = false, slow = false, hush = false;
  const lvl = (k, v) => 1 - (1 - k) * v;
  // 从它眼下的音量接着走，不会跳。眼下是多少自己按声音时钟算：没有声音经过时浏览器会偷懒不更新 gain.value；切到后台声音时钟会停，回来接着走
  function val(n) { const r = n.__r; if (!r) return 1; const t = AC.currentTime; return r.d <= 0 || t >= r.t + r.d ? r.b : r.a + (r.b - r.a) * Math.max(0, t - r.t) / r.d; }
  function ramp(n, to, sec) { if (!n) return; try { const g = n.gain, t = AC.currentTime, v = val(n), d = Math.max(.02, sec); g.cancelScheduledValues(t); g.setValueAtTime(v, t); g.linearRampToValueAtTime(to, t + d); n.__r = { a: v, b: to, t, d }; } catch (e) {} }
  function go(b, sec) { const v0 = x(), d = sec * Math.max(.15, Math.abs(b - v0)); E.a = v0; E.b = b; E.t = now(); E.d = d * 1000; if (b) km = room(); ramp(DM, lvl(km, b), d); ramp(DS, lvl(KS, b), d); dirty = true; }
  // 别的脚本这会儿已经压着配乐：只补到五成
  function room() { try { const q = Math.min(1, AUD.musicGain.gain.value / BASE); return Math.min(1, Math.max(KM, KM / Math.max(q, .01))); } catch (e) { return KM; } }
  // 接线：玩家音量 → 让路 → 总输出
  function wire() { if (!web()) return; const N = G.nodes || {};
    for (const k of ['m', 's']) if (N[k] && !(k === 'm' ? DM : DS)) try { const n = AC.createGain(), q = k === 'm' ? km : KS; n.gain.value = lvl(q, x()); n.__r = { a: lvl(q, x()), b: lvl(q, x()), t: 0, d: 0 }; N[k].disconnect(); N[k].connect(n); n.connect(AUD.master); if (k === 'm') DM = n; else DS = n; if (x() !== E.b) ramp(n, lvl(q, E.b), Math.max(.02, (E.t + E.d - now()) / 1000)); } catch (e) {} }

  // ---------- 三、直接用 <audio> 放的（大半音效；总线没接上时的配乐）----------
  const routed = new WeakSet();   // 已经接进配乐总线的曲子：总线会让，不再乘一遍
  try { if (web()) { for (const el of G.LIVE) if (G.cat(el) === 'music') routed.add(el); if (AUD.bgm && AUD.bgm.a) routed.add(AUD.bgm.a); } } catch (e) {}   // 这个文件还没载入完就点了屏幕的：标题那首已经接好了
  try { const A = (window.AudioContext || window.webkitAudioContext).prototype, c0 = A.createMediaElementSource; if (c0) A.createMediaElementSource = function (el) { const r = c0.apply(this, arguments); try { routed.add(el); } catch (e) {} return r; }; } catch (e) {}
  const kOf = el => { const c = kind(el); if (c === 'voice' || SKIP.test(src(el))) return 1; return c === 'music' ? (routed.has(el) ? 1 : KM) : KS; };
  function put(el, v = x()) { try { const k = kOf(el); if (k === 1) return; const w = el.__gxv != null ? el.__gxv : dV.get.call(el); dV.set.call(el, Math.max(0, Math.min(1, w * lvl(k, v)))); el.__gxv = w; } catch (e) {} }
  if (dV && dV.set) Object.defineProperty(P, 'volume', { configurable: true, enumerable: true, get: dV.get, set(v) { dV.set.call(this, v); if ((E.b || dirty) && isA(this)) put(this); } });
  const EV = ['playing', 'pause', 'ended', 'emptied', 'error'];
  // 安装包里的声音要先整个读进内存才真的响（audio_blob.js），所以「响起来了」以 playing 为准，再登记一次
  function heard(e) { const el = e.currentTarget; if (e.type === 'playing' && story(el)) { el.__dkt = -1; el.__dkw = el.__dkp = now(); V.add(el); } tick(); }
  P.play = function () { const r = play0.apply(this, arguments); if (isA(this)) try {
      if (story(this)) { const el = this; el.__dkt = -1; el.__dkw = now(); el.__dkp = -1e9; V.add(el); if (!el.__dk) { el.__dk = 1; for (const n of EV) el.addEventListener(n, heard); } }
      else if (E.b || dirty) put(this); } catch (e) {} return r; };

  // ---------- 四、盯着：在说 → 压；说完 → 放 ----------
  function talking(el, t) {
    if (el.paused || el.ended || el.error) { V.delete(el); return false; }
    const c = el.currentTime; if (c !== el.__dkt) { if (el.__dkt >= 0 || c > 0) el.__dkw = t; el.__dkt = c; }
    if (el.muted || el.__gxm || !G.st.voice || !(G.st.vv > .02) || !(el.volume > .02)) { hush = true; return false; }   // 小喇叭关着、人声拉到底：不压
    return (c > 0 && t - el.__dkw < 500) || t - el.__dkp < 300;   // 卡住没声音的不算
  }
  function tick() {
    const t = now(); wire(); let a = false; hush = false; for (const el of [...V]) if (talking(el, t)) a = true;
    const wait = dlg() && !hush;   // 框还开着，多半还有下一句
    if (a) { last = t; slow = false; if (!on) { on = true; go(1, DOWN); } }
    else if (on && t - last > (wait ? HOLD_DLG : HOLD) * 1000) { on = false; slow = wait; go(0, wait ? UP_DLG : UP); }
    else if (slow && !wait) { slow = false; if (x(t) > .02) go(0, UP); }   // 正慢慢抬着，框收了：快点回来
    const v = x(t);
    if (v > 0 || dirty) { for (const el of G.LIVE) if (!el.paused) put(el, v); if (!on && t >= E.t + E.d) dirty = false; }
    if (on && DM && t > E.t + E.d) { const k = room(); if (Math.abs(k - km) > .04) { km = k; ramp(DM, lvl(k, 1), .15); } }
    // 兜底：没人说话了，这一档必须回到满
    if (!on && !dirty && t > E.t + E.d + 800) for (const n of [DM, DS]) try { if (n && Math.abs(val(n) - 1) > .02) { ramp(n, 1, .3); E.t = t; E.d = 0; } } catch (e) {}
  }
  setInterval(tick, 50);
  document.addEventListener('visibilitychange', tick);
  window.GXDUCK = { val, get x() { return x(); }, get on() { return on; }, get km() { return km; }, V, story, get nodes() { return { m: DM, s: DS }; } };
})();
