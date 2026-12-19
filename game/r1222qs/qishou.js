// ================= R1222 · 贪狼通用起手式「立剑引诀」（Codex R915i 定稿：从战斗待机过渡、衔接绝影弓步）=================
// 作者 12-20：贪狼系杀招前面先播 Codex 手绘起手（沉肩提剑 → 立剑蓄势、脚下血阵 → 回腕挥出 → 弓步衔接），只挥一次剑。
// R915i 替换 R915f：29 帧 24fps（1.21 秒）。第 0 帧与「白袍正蓝」战斗站姿 b_yegx_baipao 逐像素一致，第 28 帧与原来的绝影弓步逐像素一致。
// 第 23 帧是出手帧（958ms），对在技能本体的出招点（绝影 1850ms / 追魂 1350ms，技能光效自己的时钟），之后停在弓步，技能收招时淡回站姿。
// 计时直接跟技能光效的时钟走（光效顿帧它也停），所以出手帧永远落在光效出招那一刻，不靠估算头像弹出的时长。
// 喊招：原来点招那一刻就喊，「绝影/追魂」两个字比落剑早一大截。现在起手生效时先压住那一句，等光效时钟走到
// 「出招点 − 喊词里『绝影/追魂』两字的位置」再从头播，让两个字落在挥剑出手上。配音文件不变，只改播放时机。
// Codex 只画了「白袍正蓝」（默认服装）这一套；穿其他服装时照旧原来的出招（喊招也照旧）。
// 技能本体（光效、伤害、数值、音效）一律不动，只在外面包一层。
(() => {
  'use strict';
  if (window.R1222QS) return;
  const FW = 433, FH = 365, COLS = 10, N = 29, FPS = 24, REL_F = 23;
  const REL_MS = REL_F * 1000 / FPS;          // 958.33ms：出手帧在起手里的时刻
  const AX = 216.25, AY = 297, UNIT = 250;   // 站姿中心 / 脚底在帧里的位置；帧里 250px = 战斗里 h/2（站姿图 500 高）
  const KEYS = /^b_yegx(_atk|_cast)?$/;
  // 各招：技能光效里的出招点（ms），喊词里「绝影 / 追魂」两字起音的位置（秒，按配音波形量的），让两字在出手帧前一点起音
  const SK = { jueying: { rel: 1850, word: 1.34, slot: 'hero:jueying' }, zhuihun: { rel: 1350, word: 1.38, slot: 'hero:tanlang' } };
  const LEAD = 45;   // 两字比出手帧早起音这么多 ms（字头咬在挥剑上）
  // 服装判断看「战斗里实际画的那张站姿图」是不是白袍正蓝（换装是异步加载的，只看服装名偶尔会和画面上的衣服对不上，起手会突然换衣服）
  const outfitOk = () => { try {
    if (window.R1222QS && R1222QS.allOutfits) return true;
    const o = window.YEGX_OUTFIT ? YEGX_OUTFIT.get() : 'baipao'; if (o !== 'baipao') return false;
    const bp = window.YEGX_OUTFIT && (YEGX_OUTFIT.list || []).find(x => x.id === 'baipao'), want = bp && bp.img && bp.img.b_yegx, im = typeof IMG !== 'undefined' && IMG.b_yegx;
    return !want || !im || String(im.src || '').endsWith(want);
  } catch (e) { return true; } };
  let img = null, ok = false;
  function load() { if (img) return; img = new Image(); img.onload = () => { ok = true; }; img.onerror = () => { img = null; }; img.src = 'r1222qs/lijian_R915i.webp?v=1'; }
  function drop() { ok = false; if (img) { try { window.R846Memory?.drop?.(img); } catch (e) {} } img = null; }
  try { window.R846Memory?.onBattleEnd?.(drop); } catch (e) {}
  const want = () => { try { const sk = (S.hero && S.hero.skills) || []; return sk.includes('tanlang') || sk.includes('jueying'); } catch (e) { return false; } };
  if (typeof startBattle === 'function') startBattle = (o => function () { const r = o.apply(this, arguments); try { if (want()) load(); } catch (e) {} return r; })(startBattle);

  // 压住的喊招：{ a(Audio), at(点招时刻), used }
  let HELD = null, holdSlot = null;
  // 当前起手：{ P, sk, el(ms), fx, sawAtk, fadeAt, done, vo }
  let OP = null, last = 0, rafOn = false;
  function kick() { if (rafOn) return; rafOn = true; last = performance.now(); requestAnimationFrame(tick); }
  function playHeld(h) { if (!h || h.used) return; h.used = true; try { h.a.currentTime = 0; h.a.play().catch(() => {}); } catch (e) {} }
  // 起手里的时刻（ms）：有光效时钟就用光效时钟；光效没起来（降级）就按真实时间估（头像约 950ms）
  // 作者 12-20 07:27：喊招比起手长 → 起手从光效一开始就动，多出来的时间垫在「立剑蓄势」里（剑上血光、指诀亮光来回明灭），出手仍对在光效出招点
  const HOLD = o => o.fx ? Math.max(0, Math.min(1000, SK[o.sk].rel - REL_MS)) : 0;
  function tq(o) { if (o.fx) return o.fx.t; const off = SK[o.sk].rel - REL_MS; return o.el - 950 - off; }
  const PP = [17];   // 作者 12-20 07:56：蓄势时剑和手不能抖 → 定在第 17 帧不动（血光往上冒的循环帧等 Codex 手绘）
  function frameAt(t, H) { if (t < 0) return -1; const f = ms => Math.floor(ms * FPS / 1000);
    if (t < 250) return f(t); if (t < 750) return Math.min(17, 6 + f(t - 250));
    if (t < 750 + H) return PP[f(t - 750) % PP.length];
    return Math.min(N - 1, 18 + f(t - 750 - H)); }
  function tick(now) {
    rafOn = false;
    // 喊招压住后，起手没接上（降级 / 换了出招），1.2 秒内补喊，不吞掉
    if (HELD && !HELD.used && (!OP || OP.vo !== HELD) && now - HELD.at > 1200) { playHeld(HELD); HELD = null; }
    if (!OP) { if (HELD && !HELD.used) { rafOn = true; requestAnimationFrame(tick); } last = now; return; }
    const dt = Math.min(100, now - last); last = now;
    if (!(battle && battle.freeze)) OP.el += dt;
    const P = OP.P, e = tq(OP);
    if (OP.vo && !OP.vo.used && OP.fx && OP.fx.t >= Math.max(150, SK[OP.sk].rel - LEAD - SK[OP.sk].word * 1000)) playHeld(OP.vo);   // 起手已在动（蓄势中）时开喊，「绝影/追魂」两字咬在出手上   // 作者 12-20 07:22：喊的时候人还没动作，不搭 → 喊招从起手第一个动作（沉肩）开始喊，「贪狼剑意」配蓄势，「绝影/追魂」落在出剑后冲刺
    if (OP.vo && !OP.vo.used && !OP.fx && OP.el > 1600) playHeld(OP.vo);
    if (P.pose === 'atk') OP.sawAtk = true;
    if (OP.fadeAt == null && e > N / FPS * 1000 + HOLD(OP) && (OP.done || (OP.sawAtk && P.pose == null))) OP.fadeAt = OP.el;
    if (OP.fadeAt != null && OP.el - OP.fadeAt > 160) { if (OP.vo) playHeld(OP.vo); OP = null; return; }
    if (!battle || !P.alive) { if (OP.vo) playHeld(OP.vo); OP = null; return; }
    rafOn = true; requestAnimationFrame(tick);
  }
  function begin(P, sk) {
    const vo = HELD && !HELD.used && HELD.sk === sk && performance.now() - HELD.at < 1500 ? HELD : null;
    OP = { P, sk, el: 0, fx: null, sawAtk: false, fadeAt: null, done: false, vo }; if (!rafOn) kick(); else last = performance.now();
  }
  function frameOf(o) { return frameAt(tq(o), HOLD(o)); }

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
        if (key !== o.P.key) return sprite.call(this, o.P.key, ...[].slice.call(arguments, 1));   // 起手前照旧站姿，不出 cast 图
      }
      return sprite.apply(this, arguments);
    };
    // 光效时钟：叶孤星放绝影 / 追魂时记下光效句柄，起手帧跟它走
    if (typeof ygPlay === 'function') ygPlay = (orig => async function (P, id) {
      const fx = await orig.apply(this, arguments);
      try { if (OP && OP.P === P && OP.sk === id && fx) OP.fx = fx; } catch (e) {}
      return fx;
    })(ygPlay);
    const wrap = name => {
      if (typeof YGX === 'undefined' || typeof YGX[name] !== 'function') return;
      YGX[name] = (orig => async function (P, t) {
        if (!ok || !P || P.ally || (battle && P !== battle.P) || !outfitOk()) return orig.apply(this, arguments);
        begin(P, name); const me = OP;
        try { return await orig.apply(this, arguments); } finally { if (OP === me) me.done = true; }
      })(YGX[name]);
    };
    wrap('zhuihun'); wrap('jueying');
    // 喊招压住：只在「这一招会走起手」时，把点招那一刻要播的那条配音截下来，交给起手按时机播
    const mp = HTMLMediaElement.prototype, op = mp.play;
    mp.play = function () {
      if (holdSlot && !HELD) { try { const V = window.VOICE29, id = V && V.chosen(holdSlot.slot), src = id && BGM29.src(id);
        if (src && (this.src === src || this.currentSrc === src || String(this.src).endsWith(String(src).replace(/^\.?\//, '')))) { HELD = { a: this, at: performance.now(), used: false, sk: holdSlot.sk }; kick(); return Promise.resolve(); } } catch (e) {} }
      return op.apply(this, arguments);
    };
    const KEY2SK = { jueying: 'jueying', tanlang: 'zhuihun' };
    const wrapAct = () => {
      if (typeof doHeroAction !== 'function') return;
      doHeroAction = (orig => function (k) {
        let hs = null;
        try { const b = battle, P = b && b.P, sk = KEY2SK[k];
          if (sk && ok && P && !P.ally && outfitOk() && typeof CXS !== 'undefined' && CXS.on && !(sk === 'zhuihun' && b.tanlangFails > 0)) hs = { sk, slot: SK[sk].slot };
        } catch (e) {}
        if (hs) { if (HELD && !HELD.used) playHeld(HELD); HELD = null; holdSlot = hs; }
        try { return orig.apply(this, arguments); } finally { holdSlot = null; }
      })(doHeroAction);
    };
    setTimeout(wrapAct, 0);   // 包在喊招层（voice_skill.js）外面
    window.R1222QS = { allOutfits: false, load, drop, get op() { return OP; }, get held() { return HELD; }, get ready() { return ok; }, wrap, N, REL_F };
  }
  if (document.readyState === 'complete') install(); else window.addEventListener('load', install);
})();
