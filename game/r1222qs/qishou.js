// ================= R1222 · 贪狼通用起手式「立剑引诀」（Codex R915f 01 原帧，R915h 去重复挥剑定稿）=================
// 作者 12-20：贪狼系杀招前面先播 Codex 手绘起手（立剑 → 脚下血阵 → 落剑），只挥一次剑。
// 起手期间叶孤星本体换成起手帧（锚点、大小与战斗站姿对齐：Codex 第 0 帧和「白袍正蓝」站姿图 b_yegx_baipao 逐像素一致），
// Codex 只画了「白袍正蓝」（默认服装）这一套；穿其他服装时起手会换衣服，先不接（照旧原来的出招），等补画其他服装的帧。
// 技能原来的 P.pose = 'cast' / 'atk'（通用蓝光挥剑图）在起手期间不再显示——这就是以前「挥两次剑、卡一下」的原因。
// 起手落剑在第 52–57 帧；落剑那一下对在技能本体的出招点（追魂 1350ms），之后停在起手末姿（前刺），技能收招时淡回站姿。
// 技能本体（光效、伤害、数值、音效、喊招）一律不动，只在外面包一层。24fps 原速播放，顿帧时跟着停。
(() => {
  'use strict';
  if (window.R1222QS) return;
  const FW = 433, FH = 365, COLS = 10, N = 60, FPS = 24;
  const AX = 216.25, AY = 297, UNIT = 250;   // 站姿中心 / 脚底在帧里的位置（第 0 帧与 b_yegx_baipao 逐像素重合）；帧里 250px = 战斗里 h/2（站姿图 500 高）
  const KEYS = /^b_yegx(_atk|_cast)?$/;
  const outfitOk = () => { try { const o = window.YEGX_OUTFIT ? YEGX_OUTFIT.get() : 'baipao'; return o === 'baipao' || !!(window.R1222QS && R1222QS.allOutfits); } catch (e) { return true; } };
  let img = null, ok = false;
  function load() { if (img) return; img = new Image(); img.onload = () => { ok = true; }; img.onerror = () => { img = null; }; img.src = 'r1222qs/lijian.webp?v=1'; }
  function drop() { ok = false; if (img) { try { window.R846Memory?.drop?.(img); } catch (e) {} } img = null; }
  try { window.R846Memory?.onBattleEnd?.(drop); } catch (e) {}
  const want = () => { try { const sk = (S.hero && S.hero.skills) || []; return sk.includes('tanlang') || sk.includes('jueying'); } catch (e) { return false; } };
  if (typeof startBattle === 'function') startBattle = (o => function () { const r = o.apply(this, arguments); try { if (want()) load(); } catch (e) {} return r; })(startBattle);

  // 当前起手：{ P, el(ms, 顿帧不走), delay, sawAtk, fadeAt, done }
  let OP = null, last = 0;
  function tick(now) {
    if (!OP) return; const dt = Math.min(100, now - last); last = now;
    if (!(battle && battle.freeze)) OP.el += dt;
    const P = OP.P;
    if (P.pose === 'atk') OP.sawAtk = true;
    if (OP.fadeAt == null && OP.el > OP.delay + N / FPS * 1000 && (OP.done || (OP.sawAtk && P.pose == null))) OP.fadeAt = OP.el;
    if (OP.fadeAt != null && OP.el - OP.fadeAt > 160) { OP = null; return; }
    if (!battle || !P.alive) { OP = null; return; }
    requestAnimationFrame(tick);
  }
  function begin(P, delay) { OP = { P, el: 0, delay: delay || 0, sawAtk: false, fadeAt: null, done: false }; last = performance.now(); requestAnimationFrame(tick); }
  function frameOf(o) { const e = o.el - o.delay; if (e < 0) return -1; return Math.min(N - 1, Math.floor(e * FPS / 1000)); }

  function install() {
    const sprite = drawSprite;
    drawSprite = function (key, cx, by, h) {
      const o = OP;
      if (o && ok && KEYS.test(key) && battle && o.P === battle.P && Math.abs(cx - (o.P.x + (o.P.ox || 0))) < 60) {
        const f = frameOf(o);
        if (f >= 0) {
          const k = h / UNIT, fade = o.fadeAt != null ? Math.min(1, (o.el - o.fadeAt) / 160) : 0;
          if (fade > 0) sprite.call(this, o.P.key, cx, by, h, false, fade);
          ctx.save(); ctx.globalAlpha *= 1 - fade;
          ctx.drawImage(img, (f % COLS) * FW, Math.floor(f / COLS) * FH, FW, FH, cx - AX * k, by - AY * k, FW * k, FH * k);
          ctx.restore(); return;
        }
        if (key !== o.P.key) return sprite.call(this, o.P.key, ...[].slice.call(arguments, 1));   // 起手前（延迟里）照旧站姿，不出 cast 图
      }
      return sprite.apply(this, arguments);
    };
    const wrap = (name, delay) => {
      if (typeof YGX === 'undefined' || typeof YGX[name] !== 'function') return;
      YGX[name] = (orig => async function (P, t) {
        if (!ok || !P || P.ally || (battle && P !== battle.P) || !outfitOk()) return orig.apply(this, arguments);
        begin(P, delay); const me = OP;
        try { return await orig.apply(this, arguments); } finally { if (OP === me) me.done = true; }
      })(YGX[name]);
    };
    wrap('zhuihun', 0);       // 追魂：起手与头像同时起，落剑（第 55 帧≈2.29s）对上出招 950+1350ms
    wrap('jueying', 510);     // 绝影：出招在 950+1850ms，起手晚 0.51s 起，落剑同样对上出招
    window.R1222QS = { allOutfits: false, load, drop, get op() { return OP; }, get ready() { return ok; }, wrap };
  }
  if (document.readyState === 'complete') install(); else window.addEventListener('load', install);
})();
