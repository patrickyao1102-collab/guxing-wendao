// ================= R320 · 支线人物对话立绘（Codex R312 第一批 12 人 + R311 丹霞堂掌柜 / 百草轩掌柜师兄弟）（只进测试版）=================
// 作者 11-16：「加强各支线任务的人物素材」「丹霞堂老板设计个帅哥对话立绘，然后青阳镇的是他师弟」。
// 每人两张：默认 + 「变脸」（剧情翻转时：被戳穿、发抖、红了眼、冷笑……）。台词开头括号里的神态写到这些字眼时，自动换成变脸那张。
(function () {
  if (typeof say !== 'function' || typeof SPEAKERS === 'undefined') return;
  const P = { '万宝楼掌柜': 'wbboss', '卖花姑娘·小荷': 'xiaohe', '卖花姑娘·小莲': 'xiaolian', '司灯老人': 'sideng', '外地刀客': 'daoke', '守林老人': 'shoulin',
    '悦来厨子': 'chuzi', '醉仙楼厨子': 'chuzi', '林府管事': 'guanshi', '王婆婆': 'wangpo', '王铁匠': 'tiejiang', '货郎': 'huolang', '货郎·钱二': 'huolang', '采药老人': 'caiyao',
    '丹霞堂掌柜': 'dxboss', '百草轩掌柜': 'bcboss',
    '老樵夫': 'laoqiaofu', '挑夫·大牛': 'daniu', '散修·老周': 'laozhou', '柳娘': 'liuniang', '秦小婉': 'qinxiaowan', '青年·许言': 'xuyan',   // 12-24 Codex R1144：街坊六人原来说话没有立绘
    '记功执事': 'jigong', '山门执事': 'shanmen', '守像老人': 'shouxiang', '守碑长老': 'shoubei', '内门师姐': 'shijie',   // 12-24 Codex R1150
    '方员外': 'fang', '韩员外': 'han', '谢老爷': 'xie', '唐镖头': 'tang', '杂货铺老板': 'zahuo', '聚宝斋掌柜': 'jubao', '醉仙楼掌柜': 'zuixian',
    // 12-24 Codex R1156：天剑集市十个人
    '俏掌柜': 'qiao', '宗务值事': 'zhishi', '富家公子·钱多多': 'qian', '钱多多': 'qian', '炼器女修': 'lianqi', '王老伯': 'wanglaobo', '赵婆婆': 'zhaopo', '画师·墨娘': 'moniang', '墨娘': 'moniang', '老书生·陈夫子': 'chenfuzi', '陈夫子': 'chenfuzi', '老阵师·鲁老': 'lulao', '鲁老': 'lulao', '饲养弟子': 'siyang',
    // 12-24 Codex R1157：前三章剩下的十二个人
    '铸剑师': 'zhujian', '胖师兄': 'pangshixiong', '大师兄': 'dashixiong', '店小二': 'xiaoer', '行商': 'xingshang', '行商（炼魂谷暗桩）': 'xingshang', '林府老管事': 'lguanshi', '林家长老': 'linzhanglao', '林府丫鬟': 'yahuan', '任务执事': 'renwu', '郑掌柜': 'zheng', '宋老板': 'song', '守阁长者': 'shouge' };   // 12-24 Codex R1151
  const ALT = new Set(['dxboss', 'bcboss', 'wbboss', 'xiaohe', 'xiaolian', 'sideng', 'daoke', 'shoulin', 'chuzi', 'guanshi', 'wangpo', 'tiejiang', 'huolang', 'caiyao', 'laoqiaofu', 'daniu', 'laozhou', 'liuniang', 'qinxiaowan', 'xuyan', 'jigong', 'shanmen', 'shouxiang', 'shoubei', 'shijie', 'fang', 'han', 'xie', 'tang', 'zahuo', 'jubao', 'zuixian', 'qiao', 'zhishi', 'qian', 'lianqi', 'wanglaobo', 'zhaopo', 'moniang', 'chenfuzi', 'lulao', 'siyang', 'zhujian', 'pangshixiong', 'dashixiong', 'xiaoer', 'xingshang', 'lguanshi', 'linzhanglao', 'yahuan', 'renwu', 'zheng', 'song', 'shouge']);
  const LAUGH = new Set(['jigong', 'shijie', 'shouxiang', 'xie', 'zahuo', 'zuixian', 'qiao', 'qian', 'lianqi', 'wanglaobo', 'chenfuzi', 'lulao', 'pangshixiong', 'dashixiong', 'yahuan', 'zheng', 'song']);   // 这几位的第二张是笑脸：说到笑、乐的时候才换，别在害怕生气时笑
  // 立绘有一百多张，开局排在最后慢慢下；走进有他们的图、或者他们一开口，就把那几张提到最前面
  const RAW = {}, up = k => { for (const t of ['', '_b']) { const im = RAW['p_r320_' + k + t]; if (im && im.__q) try { IMG_GUARD.bump(im); } catch (e) {} } };
  const load = (key, src) => { const im = RAW[key] = new Image(); im.onload = () => { try { IMG[key] = im; } catch (e) {} }; im.src = src; };
  if (typeof tileSetMap === 'function') tileSetMap = (o => function (m) { const r = o.apply(this, arguments); try { for (const n of (TMAPS[m] && TMAPS[m].npcs) || []) if (n && P[n.name]) up(P[n.name]); } catch (e) {} return r; })(tileSetMap);
  for (const k of new Set(Object.values(P))) { const v = /^(caiyao|wangpo|shoulin|huolang)$/.test(k) ? '3' : '2';   /* 12-24 Codex R1090 重画 */ load('p_r320_' + k, 'r320/p_' + k + '.webp?v=' + v); if (ALT.has(k)) load('p_r320_' + k + '_b', 'r320/p_' + k + '_b.webp?v=' + v); }
  for (const [name, k] of Object.entries(P)) { try { SPEAKERS[name] = Object.assign({ color: '#ffe9b0' }, SPEAKERS[name] || {}, { p: 'p_r320_' + k }); } catch (e) {} }
  // 变脸：台词里写到这些神态
  const FACE = /颤|发抖|在抖|白了|煞白|僵|冒汗|擦汗|汗都|哭|红了|泪|铁青|冷笑|狞|咬牙|愣住|瞪大|变了|叉腰|撅嘴|眯眼|惊|怒|贪|骇|对不住/;
  const JOY = /笑|哈哈|嘿嘿|呵呵|嘻嘻|哎哟|多谢|太好了|乐/;
  say = (orig => function (who, text) {
    const k = P[who]; if (k) up(k); if (!k || !ALT.has(k)) return orig.apply(this, arguments);
    const sp = SPEAKERS[who], want = (LAUGH.has(k) ? JOY : FACE).test(String(text).slice(0, 24)) ? 'p_r320_' + k + '_b' : 'p_r320_' + k;
    if (typeof IMG !== 'undefined' && IMG[want]) sp.p = want; else sp.p = 'p_r320_' + k; return orig.apply(this, arguments); })(say);

  // 师兄弟：百草轩掌柜（青阳镇）说起玄天城丹霞堂的师兄；丹霞堂那边由伙计替掌柜开口（掌柜的小人做好后，站在丹炉旁）
  const addLines = (map, name, lines) => { const n = ((TMAPS[map] || {}).npcs || []).find(n => n.name === name && !n.hidden); if (!n || n._r320) return; n._r320 = 1;
    if (Array.isArray(n.talk)) { n.talk = n.talk.concat(lines); n.random = true; }
    else if (typeof n.talk === 'function') { const o = n.talk; n.talk = async function (a) { if (Math.random() < .35) return say(name, lines[Math.floor(Math.random() * lines.length)]); return o.apply(this, arguments); }; } };
  addLines('qy_herb', '百草轩掌柜', ['我师兄在玄天城开丹霞堂——全城最好的丹药铺子。我？我就会配些金疮药、止血散。师父说，我手慢，可心细。',
    '少侠去玄天城，替我捎句话给丹霞堂的掌柜：师弟这边一切都好，炉子没炸过。……一次都没有。', '师兄小时候炼坏一炉丹，把师父的眉毛烧掉了一半。这事他不让我往外说。']);
  addLines('xt_danxia', '丹霞堂伙计', ['我们掌柜年纪轻轻，炉火的功夫是全城头一份。听说他有个师弟，在青阳镇开药铺，逢年过节总要托人捎两包镇上的桂花糕来。',
    '掌柜的在里面看炉子，丹火不能离人。客官要的方子，我这就去问他。']);
  // 丹霞堂掌柜：站在店里右边的丹炉旁（Codex R311 定稿：正面站姿四帧呼吸眨眼）
  { const M = TMAPS.xt_danxia; if (M && !(M.npcs || []).some(n => n.name === '丹霞堂掌柜')) { const T = [1400, 180, 160, 260], tot = T.reduce((a, b) => a + b, 0);
      const pose = () => { let t = performance.now() % tot, i = 0; while (t >= T[i]) { t -= T[i]; i++; } return 'dx_boss' + i; };
      M.npcs.push({ key: 'none', cx: 'villager_m', c: 1000 / 64 - .5, r: 560 / 64 - .8, name: '丹霞堂掌柜', h: 116, wander: false, face: 'down', pose295: pose, talk: async function () {
        const f = S.flags || {}, room = ((f.sq || {}).xt_room3 || {}).s === 3;
        const A = ['（他守着丹炉，头也不回）火候差一息，一炉丹就是一炉灰。客官要买丹，找我伙计。',
          '你从青阳镇来？那你见过百草轩那个傻小子了——我师弟。他炼丹手慢，可他配的金疮药，比我的好。',
          '师父当年收了我们两个。他说我是火，师弟是水——火炼得出好丹，水才养得活人。'];
        if (room) A.push('钱满仓那批凝露草的事，我听说了。……下回他要是还肯跑这趟货，我先付他一半定金。人走投无路的时候，最怕没人信。');
        await say('丹霞堂掌柜', A[Math.floor(Math.random() * A.length)]); } }); } }
  window.R320_P = P;
})();
