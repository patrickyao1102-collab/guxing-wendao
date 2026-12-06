// ================= R480 · 塔下荒原：四根锁柱脚下的四座镇锁碑（只进测试版）=================
// 作者 11-29 02:41：「四个锁链，底下有四个碑……那个碑是可以互动的……跟那个碑可以对话的，不是什么获得东西……你设计一下语言。守塔人就没有了。」
// 作者 03:04：塔是长青剑仙飞升之前留下的（数百万年前），天剑宗把妖物邪祟镇在里面，如今也是弟子试炼的地方；
//   弟子多止步前三层、最远第六层，后三层妖气魔气太重，非无上境不可入。
// 图：Codex R480「四方镇锁碑」——青璧（东北）、赤焰（东南）、白圭（西南）、玄镜（西北），每座常态 / 近身两张（136×204，脚点 (68,200)）。
//   站位照 Codex 给的：锁柱脚（塔局部坐标）+ 柱脚到碑脚的偏移，按塔的平移和比例换到地图上（和 r472 画锁柱同一套算法）。
// 四座碑各讲一段，合起来是这座塔的来历：青璧＝剑仙立塔，赤焰＝四柱十八链，白圭＝历代宗主续刻，玄镜＝分层的规矩。
//   碑文是文言（剑仙和历代宗主刻的），后面叶孤星 / 云霆 / 星旋各接一两句。第一次读整段，再读只看碑文。四座都读过，星旋多说一句。
// 人走近，碑面的纹样慢慢亮起来（常态 → 近身图交叉淡入）；对话时一直亮着。
(function () {
  const R = window.R472, T = typeof TMAPS !== 'undefined' && R && TMAPS[R.ID];
  if (!T || typeof IMG === 'undefined') return;
  const OY = R.OY, TX = 1304, TY = 410, TSC = 0.84 / 0.47;
  const F = () => (S.flags = S.flags || {});
  // [键, 名, 锁柱局部坐标, 柱脚→碑脚偏移]（Codex R480 四角落点.json）
  const DEF = [['qing', '青璧镇锁碑', [345, -91], [-74, 40]], ['chi', '赤焰镇锁碑', [351, 112.5], [-74, 40]], ['bai', '白圭镇锁碑', [-352, 106], [74, 40]], ['xuan', '玄镜镇锁碑', [-340, -97], [74, 40]]];   // 11-30 作者：碑和锁柱重叠了——碑往塔这边挪开一截（原来 ∓32, 44）
  const ST = DEF.map(([k, name, p, o]) => ({ k, name, fx: Math.round(TX + (p[0] + o[0]) * TSC), fy: Math.round(TY + (p[1] + o[1]) * TSC), a: 0, on: 0 }));
  const K = (k, s) => 'r480_' + k + '_' + s;
  for (const s of ST) for (const v of ['idle', 'glow']) { const im = new Image(); im.onload = () => { IMG[K(s.k, v)] = im; }; im.src = 'r480/stele_' + s.k + '_' + v + '.webp?v=1'; }

  // ---------- 碑文和对白 ----------
  const TXT = {
    qing: [['', '（青玉碑面爬满了苔痕。碑心一圈云纹里，刻着几行古篆，笔画细如剑痕。）'],
      ['青璧镇锁碑', '「吾将去此界。念九州妖祸未尽，不忍弃之，乃引天外青璧为基，起塔九重，凡世间凶戾之物，尽镇于此。——长青」'],
      ['叶孤星', '长青剑仙……这是他亲手刻的？'],
      ['星旋', '数百万年了，字里的剑意还没散。小子，别伸手摸，当心被割了手指头。']],
    chi: [['', '（赤红的碑身像被火烧透了，离得近些，脸上都能觉出一股热气。）'],
      ['赤焰镇锁碑', '「熔地心之火，铸链十八，系于四柱。一链断，一层妖出；四柱倾，九层俱开。」'],
      ['云霆', '（抬头看了一眼头顶绷紧的铁链）……有几道，已经裂了。'],
      ['星旋', '数百万年，铁也会累的。所以才要有人进去——把里头的东西打服了，链子就松快些。']],
    bai: [['', '（白石碑面刻满了名字，一行压着一行。最早的那些早被风雨磨平了，只剩一道道浅浅的刻痕。）'],
      ['白圭镇锁碑', '「封印百年一衰。后世执掌天剑者，当亲至塔下，以剑意续刻此碑。」'],
      ['', '（往下，是历代天剑宗宗主的名讳，一代接一代。最末一行刻痕还新：「天剑宗宗主　叶擎苍　续刻」。）'],
      ['叶孤星', '最后这一行……是宗主的名字。'],
      ['星旋', '一代一代，就这么守过来的。数百万年，一天都没断过。']],
    xuan: [['', '（乌黑的碑面光可鉴人，映出来的却不是你的脸，是一团慢慢翻涌的黑雾。）'],
      ['玄镜镇锁碑', '「一至三层，可为弟子试炼。四至六层，非宗门翘楚勿入。七层以上，所镇皆通天之物，非无上境，入者不返。」'],
      ['云霆', '那就先上三层。'],   // r599（12-04 通跑）：两句对调——原来云霆紧接星旋的话，像在回星旋（云霆不知道星旋存在）
      ['星旋', '无上境……这天底下，又有几个人到得了。']] };
  const ALL = [['星旋', '四块碑都看过了。剑仙立塔，地火铸链，宗主续刻，分层而守——这座塔的来历，就刻在这四个角上。'], ['叶孤星', '……走吧。']];
  const lines = async L => { for (const [w, t] of L) await say(w, t); };
  async function read(s) { const seen = F().r480_st = F().r480_st || {};
    s.on = 1; world.locked = true;
    try { const L = TXT[s.k];
      if (seen[s.k]) await lines(L.filter(l => l[0] === s.name));   // 再读：只看碑文
      else { await lines(L); seen[s.k] = 1;
        if (ST.every(x => seen[x.k]) && !F().r480_all) { F().r480_all = 1; await lines(ALL); } } }
    finally { s.on = 0; world.locked = false; } }

  // ---------- 放进地图：物件、挡脚、点它说话 ----------
  for (const s of ST) {
    T.baked.objs.push({ id: 'r480_stele', uid: 'r480_' + s.k, img: K(s.k, 'idle'), r480: s, x: s.fx - 68, y: s.fy - 200 + OY, w: 136, h: 204, sy: s.fy + OY, flat: false, flip: false, noBlock: true, noPre: true });
    const [c, r] = R.P(s.fx, s.fy + 46);
    T.npcs.push({ key: 'none', c, r, name: s.name, hidden: true, h: 200, wander: false, r472: 1, talk: () => read(s) }); }
  // 挡脚：碑座那一小块（40 像素一格），别挡太大
  { const B = T.baked, cols = B.cols, bl = B.blocked.split('');
    for (const s of ST) for (let y = s.fy - 26; y <= s.fy + 4; y += 8) for (let x = s.fx - 44; x <= s.fx + 44; x += 8) { const cc = Math.floor(x / B.cs), rr = Math.floor((y + OY) / B.cs); if (cc >= 0 && rr >= 0 && cc < cols && rr < B.rows) bl[rr * cols + cc] = '1'; }
    B.blocked = bl.join(''); }
  // 画：常态图 + 近身图按亮度叠上去（人走近 / 正在读的时候慢慢亮，离开慢慢暗）
  drawBaked = (orig => function (o, now) { if (!o || o.id !== 'r480_stele') return orig.apply(this, arguments);
    const s = o.r480, i0 = IMG[K(s.k, 'idle')], i1 = IMG[K(s.k, 'glow')]; if (!i0) return;
    const p = world.player, near = p && Math.hypot(p.x - s.fx, p.y - OY - s.fy - 30) < 190 ? 1 : 0, tgt = Math.max(near, s.on);
    s.a += (tgt - s.a) * .06; ctx.drawImage(i0, o.x, o.y, o.w, o.h);
    const a = Math.max(.1 + .08 * Math.sin(now * 1.1 + s.fx * .01), s.a);
    if (i1 && a > .01) { const g = ctx.globalAlpha; ctx.globalAlpha = g * a; ctx.drawImage(i1, o.x, o.y, o.w, o.h); ctx.globalAlpha = g; } })(drawBaked);

  window.R480 = { ST, TXT, read };
})();
