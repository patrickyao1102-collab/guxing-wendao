// ================= R720 · 万妖塔二～六层首领「地图剧情演出」通用框架（只进测试版）=================
// 依据：万妖塔各层首领剧情演出设计_1211.md（作者 12-11：「就像花海第一层，走到绛蘅身前会有地图帧剧情，还有对话，打完以后也会有剧情。每层应该都有。」）
// 照一层（r473_bossstage.js）的结构，做成每层一张数据表：
//   战前：走过殿中线（触发线）→ 锁操作、收顶栏 → 镜头沿中轴平移到首领（只平移不缩放，最多推到 1.1）→ 首领待机 → 队伍走到台下站好 → 对白甲
//         → 「起」（首领的大动作 + 出场曲爆发 + 名号）→ 对白乙 → 黑场开打
//   战后：【战后·上】地图上几句 → 推近、淡白 → 【首领故事】（r422 现有）→ 【战后·下】首领在地图上交出最后一个动作、散去、留下一件东西、镇光升起 → 队友 / 星旋 → 发奖励
//   只第一次完整放（存档记号 _stageSeen / _postSeen 记在 r627 每包地图的本子里）；打输重来只放最后一句；点屏幕三倍速（对白照旧一句一句点）。
// 挂点：r627_floor.js 的触发循环（R720.crossed）、fight() 里首领那一支（R720.pre）；r421 打赢后调的 TOWER_STORY.play（这里包一层）。
// 素材：Codex R720（施工单 R720_万妖塔各层首领地图演出.txt）交到 game/r720/f<层>/ 下、带 clips.json 就自动换上；没到就用现有站像 + 代码占位
//   （二层：背身用旧静图 o054 放大、正面用 r415 的玄锋全身画，转身 / 插戟 / 化雪都是淡入淡出 + 代码光效，不是正式做法）。
// 这一版只开了二层玄锋；三～六层的表先占着位置（on:false，走原来的见面对白），素材和台词到了再开。不改一层。
(function () {
  if (typeof S === 'undefined' || typeof world === 'undefined' || !window.R627 || !window.TOWER_STORY || window.R720) return;
  const R473 = window.R473;
  const clamp01 = v => Math.max(0, Math.min(1, v)), sm = v => { v = clamp01(v); return v * v * (3 - 2 * v); }, seg = (t, a, b) => clamp01((t - a) / (b - a)), mix = (a, b, k) => a + (b - a) * k;
  const ok = im => im && im.complete && im.naturalWidth;
  const pic = src => { const im = new Image(); im.src = src; try { if (window.IMG_GUARD && IMG_GUARD.bump) IMG_GUARD.bump(im); } catch (e) {} return im; };
  const F0 = () => (S.flags = S.flags || {});
  const partyHas = k => (S.party || []).includes(k);
  const snd = (k, v = 1) => { try { playSnd(k, v); } catch (e) {} };

  // ====================================================================
  // 一、每层的数据表
  // ====================================================================
  // 台词：[说话人, 台词, 条件函数（可省）]。说话人写 '' = 旁白（不配音，只出字）。没有配音文件的句子只出字幕。
  // 现有配音靠 r481 / r648 按「说话人 + 台词开头」认（玄锋见面 xf_meet_1～3、叶孤星 tw2_ye_1/2、云霆 / 星旋 AFTER[2]），所以这几句一字不改。
  const BR = {   // 做过支线的分支：先留接口，记号以支线组 / 首领组定稿为准（没做的一律走默认台词，不卡）
    liumen: () => { try { return !!R627.FS('f2k').memorySeen; } catch (e) { return false; } },          // 「留门」：第七夜旧院的回忆看过
    disisheng: () => { try { return R627.FS('f2j').jiaoOutcome === 'seal'; } catch (e) { return false; } }, // 「第四声 · 虎纹铜扣」：寒蛟补封赢
    jianxia: () => false,   // 剑匣方案甲：作者没定，先关
    sanzhi: () => { try { return !!R627.FS('f6').returnedHu; } catch (e) { return false; } } };   // 六层「散值」：还笏阁替许敬春还了笏（r630f 还笏阁 returnedHu）
  const CFG = {
    2: { on: true, map: 'wyt2_5', ns: 'f2x', who: '玄锋', title: ['万妖塔 · 第二层', '玄锋', '白虎之魂'], tcol: ['rgba(230,240,255,.9)', '#f4f8ff', '#bfe4ff', '#7fb8ff'],
      foot: [2500, 350],              // 首领脚底（世界坐标，地图上原来 o054 的脚底）
      line: 1900,                     // 触发线：沿红毯走过 y < 1900（殿中间那对火盆）
      stand: [[2500, 742], [2392, 770], [2608, 770]],   // 叶孤星 / 第一个队友 / 第二个队友：高台台阶脚下
      camRoute: [2500, 1300],          // 「引」途经点（镜头沿红毯往北滑）
      camStage: [2500, 470],           // 对白时的机位（首领和队伍一起入画）
      hide: /^r627_25_o054_/,          // 演出接管期间不画的旧地图图层（77×118 的背身静图）
      reveal: { uid: /^r627_25_o053_/, img: 'r627_25_o053', r: [2300, 6, 400, 280] },   // 塔梯：战后·下镇光里慢慢显出来（原来一打赢就硬出现）
      relic: { at: [2500, 400], text: '（断戟插在台前，戟缨上落着雪，一直没化。）' },
      look: {                          // 占位站像（Codex R720 第一批到了以后由 r720/f2/clips.json 接管）
        back: { src: () => IMG['r627_25_o054'], foot: [38.5, 117], h: 205 },
        front: { src: 'r415/baihu_f1_pic.webp?v=1', foot: [265, 498], h: 215 } },
      tint: 'rgba(170,205,255,1)',     // 首领光的颜色（甲缝冷光、镇光）
      snow: true,
      pre: {
        A: [['', '（殿尽头的高台上，银甲白发的将军拄着一杆断戟，背对来人。肩上积了一层霜，三百年没化。）'],
          ['玄锋', '（头也不回，声音如金铁交鸣）回去。前方是北关防线，闲杂人等不得靠近。'],
          ['叶孤星', '前辈便是三百年前替人族镇守北关的白虎妖王？'],
          ['玄锋', '关外的妖潮凶险，有本将在此，一个妖物也不许踏进关内！'],
          ['叶孤星', '妖潮早在三百年前就退了！朝廷背信弃义，你的虎卫也都战死了，你被镇在这万妖塔里，已经整整三百年了！']],
        lift: ['玄锋', '（背上的霜「咔」地崩开，他转过身来，戟尾顿地）胡言乱语！陛下还等着本将报捷——敢动摇军心者，一律按关外妖物处斩！'],   // 「起」那一句：出场曲由 r481 认这句起播（爆发点在开口后约 1 秒 = 顿地）
        B: [['玄锋', '（停了一停）……那枚扣子。潭底的锁链，还响么？', BR.disisheng],
          ['叶孤星', '（解下剑匣）你在兵器库留了五把剑，还有一道军令——「若见本将疯魔，破甲，斩之。」'],
          ['玄锋', '（盯着剑匣，停了一拍）……本将，不曾留过剑。'],
          ['玄锋', '（戟尖抬起）虎卫听令——关前列阵！', null, 'call'],
          ['', '（回声在殿里荡了三遍。没有一个人应。）', null, 'echo'],
          ['玄锋', '……无妨。本将一人，足矣。']] },
      retry: [['玄锋', '……无妨。本将一人，足矣。']],   // 打输再来：只放最后一句
      postA: [['玄锋', '……这雪，下了多久了？'], ['叶孤星', '三百年。'], ['玄锋', '三百年……（望向殿门）那一夜落闸的声音，本将还听得见。']],
      postB: {
        pre: [['玄锋', '（侧过脸，像在找什么）……梅院那扇门。', BR.liumen], ['叶孤星', '还留着。', BR.liumen], ['玄锋', '……好。', BR.liumen]],
        oath: ['玄锋', '北关守将玄锋，守关三百年——'], salute: ['玄锋', '今日，交防。'],
        end: [['', '（叶孤星腰间的铜扣，自己响了一声。）', BR.disisheng],
          ['云霆', '……他到死，都以为自己在守关。', () => partyHas('yunting')],
          ['叶孤星', '不。最后那一句，他知道。', () => partyHas('yunting')],
          ['星旋', '白虎重诺。一道「落闸」的军令，他守了三百年。小子，那块刻着「阿满」的腰牌，就留在雪里陪他们吧。往后塔里镇着的妖魔，只会比他更难缠。'],
          ['叶孤星', '（剑匣里五把剑同时轻鸣一声）……他认得这几把剑了。', BR.jianxia]] },
      skipAfter: true },              // r422 AFTER[2]（云霆、星旋两句）已经并进战后·下，故事放完不再念
    // 三～六层：位置先占着（设计稿第四～七节），素材、台词到了把 on 打开、照二层把表填齐。五、六层走的是 r627 现做首领那一支，接战后还要补那条分支。
    3: { on: false, map: 'wyt3_5', ns: 'f3', who: '霁月', title: ['万妖塔 · 第四层', '霁月', '沉渊龙女'], foot: [2500, 900], line: 1700, r632: 'c20' },
    4: { on: false, map: 'wyt4_5', ns: 'f4', who: '焚羽', title: ['万妖塔 · 第三层', '焚羽', '九劫冥凰'], foot: [2500, 1396], line: 2200, r632: 'c11' },
    5: { on: false, map: 'wyt5_5', ns: 'f5', who: '庙祝', title: ['万妖塔 · 第五层', '负城庙祝', ''], foot: [2500, 1499], line: 2300, r632: 'c16' },
    // 六层（12-12 开）：设计稿第七节①②。首领站像照旧由 r632 画（c07 会呼吸的坐像）；「闭目 / 睁眼 / 离座起身」三段 Codex 逐帧没到，先用代码光效顶（睁眼 = 一圈幽紫冲光，起身 = 御座后亮起六芒星灵潮阵 + 名号）。
    //   跪影：复用六层执戈阴兵的地图待机帧（r632 c03），压成青黑半透明、压扁成跪姿，御道两侧左右各六排；演出结束清掉。
    //   配音：「跪下。」= 现有 yws_kneel（r657 认这句，顺带起出场曲）；开打那句 = 现有 yws_cry（从开战时挪到这里，开战时不再喊）；其余句子没配音，只出字。
    6: { on: true, map: 'wyt6_5', ns: 'f6', who: '殷无赦', title: ['万妖塔 · 第六层', '殷无赦', '幽冥帝君'], tcol: ['rgba(232,214,255,.92)', '#f6ecff', '#e8c879', '#9a5cff'],
      foot: [2500, 660], line: 1500, r632: 'c07', stage: 'yws',
      stand: [[2500, 1030], [2410, 1058], [2590, 1058]],   // 御阶下、两排跪影中间
      camRoute: [2500, 1250], camStage: [2500, 830], camZ: .88, titleDy: 250,   // 名号往下挪：首领坐在画面正上方，名号别压在他身上
      glowRGB: '200,160,255',
      // 12-12 Gemini 稿（作者批准；Gemini_六层剧情_回稿_1212.md）：战前 20 句 + 战后 11 句，字幕与定稿一字不差；第 5 项 = 配音键（tw6_* 在 r648vo/，「跪下」「朕坐了八百年」用 r657 现有配音）
      pre: {
        why: [],
        A1: [['晏迟', '（殿外，远）卯——时——上——朝——', null, null, 'tw6_pre_01']],
        A2: [['云霆', '（按住剑柄，扫视殿内）外头那些阴兵死气沉沉的，连招式都透着一股子军阵的肃杀，这第六层守着的怕不是普通妖王。', () => partyHas('yunting'), null, 'tw6_pre_02'],
          ['林雪', '你们看御道两边，这些跪着的影子身上连五官都没有，魂火却死死牵在北边那座龙椅上。', () => partyHas('linxue'), null, 'tw6_pre_03'],
          ['星旋', '呵，八百年前的死人，到现在还在做千秋万代的皇帝梦。小子，这可不是什么妖物，是执念成魔的亡国之君。', null, null, 'tw6_pre_04'],
          ['叶孤星', '（走过御道，看着地上的残物）地上有半枚摔碎的玉玺，还有一封划掉了名字的降书。看来这位陛下当年，到死都没肯低头。', null, null, 'tw6_pre_05'],
          ['林雪', '可是他不肯低头，就把满殿文武的魂魄也一起锁在这里陪葬吗？你看那些影子，跪得连腰都直不起来了。', () => partyHas('linxue'), null, 'tw6_pre_06'],
          ['云霆', '死人就该归尘土，占着这万妖塔的一层算怎么回事。要镇住这第六层，直接拔剑把他请下来便是。', () => partyHas('yunting'), null, 'tw6_pre_07'],
          ['叶孤星', '（停在御阶下，抱拳抬头）天剑宗叶孤星，为镇万妖塔而来。阁下既然已经身陨，何必还执着于这虚妄的朝堂，平白折磨这些旧臣的魂魄？', null, null, 'tw6_pre_08']],
        kneel: ['殷无赦', '跪下。'],
        B: [['殷无赦', '（俯视纹丝不动的四人，指节轻敲扶手）哦？朕的威压之下，这殿里居然还有站得住脚的人？有意思，倒叫朕看高了你们一眼。', null, null, 'tw6_pre_10'],
          ['云霆', '（衣袍被气浪震得猎猎作响，按剑硬顶）天剑宗的弟子，只跪天地师长，还不至于向一个亡魂折腰！', () => partyHas('yunting'), null, 'tw6_pre_11'],
          ['林雪', '他的威压好重……连我体内的灵力都在跟着发颤，大家小心，这股怨气几乎凝成实质了！', () => partyHas('linxue'), null, 'tw6_pre_12_r862'], // R850 H-8 改字；R862 重配新音 tw6_pre_12_r862（原 tw6_pre_12.mp3 保留未删）
          ['星旋', '小子，站稳了！他把全城的死气都炼进了这身龙袍里，你要是膝盖软了半分，今天就能直接留在这儿给他当新朝的礼官！', null, null, 'tw6_pre_13'],
          ['叶孤星', '（长剑半出鞘，剑鸣震散身前黑气）万妖塔不亮，我们绝不回头。你若不肯让路，今日我便替这满殿旧臣，破了你这不散的朝！', null, null, 'tw6_pre_14']],
        B2: [['殷无赦', '放肆的狂徒。满殿公卿在此俯首八百年，连大气都不敢喘上一声，你们区区几个小辈，倒敢在朕的御阶前拔剑？', null, null, 'tw6_pre_15'],
          ['殷无赦', '降书朕没签，江山朕没让，只要朕还坐在这张龙椅上，大殷的朝就一日不算散。既然你们自己送上门来，便留下陪朕把这场朝会接着上完吧。', null, null, 'tw6_pre_16'],
          ['林雪', '根本不是他们愿意跪在这里……他的魂力死死锁着整座大殿，这些旧臣想走却走不了，再这样耗下去，他们的魂魄迟早会彻底散掉的！', () => partyHas('linxue'), null, 'tw6_pre_17'],
          ['云霆', '（长剑出鞘，剑尖斜指御阶）跟一个疯子讲道理纯属浪费口舌，既然他不肯松口，那就打到他肯散朝为止！', () => partyHas('yunting'), null, 'tw6_pre_18'],
          ['星旋', '听见没小子，不把这老鬼从龙椅上请下来，这第六层的塔灯是绝不会亮的，别留手了！', null, null, 'tw6_pre_19']],
        cry: ['殷无赦', '朕坐了八百年的朝，你是第一个站着进殿的人。'] },
      retry: [['', '（跪影又伏满了御道。）'], ['殷无赦', '跪下。']],   // 打输再来：「跪下。」由 r657 认这句放现有配音 + 出场曲
      post6: {
        A: [['云霆', '（收剑，皱眉看向两侧）胜负已分，这层塔的禁制也松动了，怎么这群影子还跪在地上不肯走？', () => partyHas('yunting'), null, 'tw6_post_01'],
          ['殷无赦', '（负手而立，声音微哑却依旧冷硬）胜负已分，朕也败在你们剑下了……你们还跪在这里做什么，为何还不起身？', null, null, 'tw6_post_02'],
          ['林雪', '没用的……他们不是不肯走，是走不了。在他们的执念里，大殷的朝会还没有结束。', () => partyHas('linxue'), null, 'tw6_post_03'],
          ['叶孤星', '（平静地）因为你从头到尾，都没有说过「散朝」。', null, null, 'tw6_post_04']],
        dismiss: ['殷无赦', '（一震，环顾这死寂了八百年的大殿，良久，缓缓抬手）……退朝。散朝吧。', null, null, 'tw6_post_05'],
        mother: ['殷无赦', '（望向凤座旁的凤灯——灯影里，一位妇人正缝完一件少年人的小袍）母后……当年那半枚玉玺，是您替儿臣盖在降书上的，对不对？', null, null, 'tw6_post_06'],
        go: ['殷无赦', '（摘下冕旒，轻轻放在御阶上，身形化作光尘）儿臣守了八百年，终究还是没守住……如今朝散了，儿臣，来陪您了。', null, null, 'tw6_post_07'],
        B: [['林雪', '（凤灯亮了一下，归于平静）灯里的影子把衣服缝好了……他这八百年，总算不用再一个人坐在冷冰冰的龙椅上了。', () => partyHas('linxue'), null, 'tw6_post_08'],
          ['云霆', '（看着空荡的御座，沉默片刻）这一战打得痛快，他确实是个当得起「帝王」二字的对手。只是守着一座空殿八百年……终究还是太执拗了些。', () => partyHas('yunting'), null, 'tw6_post_09']],
        seal: ['叶孤星', '（塔灯点亮，殿顶亮起一圈剑意封印纹又隐去）塔灯亮了……不过这上面是长青剑仙亲手落下的剑意封印，以我们现在的修为还破不开，今日便先到这里吧。', null, null, 'tw6_post_10'],
        end: [['星旋', '哼，你小子总算看明白一回。这一层困住的哪是什么不肯退位的皇帝，分明是满殿的亡魂，都在等他亲口说出那句散朝罢了。', null, null, 'tw6_post_11']] },
      lamp: [1410, 930] } };
  const cfgOf = n => { const C = CFG[n]; return C && C.on ? C : null; };
  const cfgByMap = m => { for (const n in CFG) if (CFG[n].on && CFG[n].map === m) return [+n, CFG[n]]; return [0, null]; };
  const FS = C => R627.FS(C.ns);

  // ====================================================================
  // 二、站像：Codex 逐帧（有就用）→ 占位
  // ====================================================================
  // Codex 交付转进 game/r720/f<层>/：clips.json = { canvas:[w,h], anchor:[x,y], clips:{ 段名:{ n, loop } } }，帧 = 段名/001.webp 起（光层 段名_光/001.jpg，黑底，变亮叠加）
  // 段名（二层）：back_idle 背身覆霜呼吸、turn 振霜转身、front_idle 正面呼吸、plant 插戟交防、vanish 化雪、relic 断戟插地（1 张）
  const FR = {}, FR_HAVE = { 2: false, 3: false, 4: false, 5: false, 6: false };   // Codex 交付转进来以后把对应层改成 true（免得没交之前每次进图一个 404）
  function frLoad(n) { if (FR[n] || !FR_HAVE[n]) return; FR[n] = { ok: false, im: {} };
    fetch('r720/f' + n + '/clips.json?v=1').then(r => r.ok ? r.json() : null).then(j => { if (!j) return; const R = FR[n]; R.j = j;
      for (const k in j.clips) { R.im[k] = []; for (let i = 1; i <= j.clips[k].n; i++) R.im[k].push(pic('r720/f' + n + '/' + k + '/' + String(i).padStart(3, '0') + '.webp?v=1'));
        if (j.clips[k].glow) { R.im[k + '_光'] = []; for (let i = 1; i <= j.clips[k].n; i++) R.im[k + '_光'].push(pic('r720/f' + n + '/' + k + '_光/' + String(i).padStart(3, '0') + '.jpg?v=1')); } }
      R.ok = true; }).catch(() => {}); }
  const frReady = (n, k) => { const R = FR[n]; return R && R.ok && R.im[k] && R.im[k].every(ok); };
  function frDraw(n, k, f, C, a = 1) { const R = FR[n], ims = R.im[k], j = R.j, im = ims[Math.max(0, Math.min(ims.length - 1, f))]; if (!ok(im)) return false;
    const x = C.foot[0] - j.anchor[0], y = C.foot[1] - j.anchor[1]; ctx.save(); ctx.globalAlpha *= a; ctx.drawImage(im, x, y, j.canvas[0], j.canvas[1]);
    const G = R.im[k + '_光']; if (G && ok(G[f])) { ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(G[f], x, y, j.canvas[0], j.canvas[1]); } ctx.restore(); return true; }
  // 占位图
  const PH = {}; const phImg = (n, w) => { const L = CFG[n].look && CFG[n].look[w]; if (!L) return null; if (typeof L.src === 'function') return L.src(); return PH[L.src] || (PH[L.src] = pic(L.src)); };
  let OFF = null;   // 离屏画布：压暗 / 染色
  function phDraw(n, w, a, o = {}) { const C = CFG[n], L = C.look[w], im = phImg(n, w); if (!ok(im) || a <= .01) return;
    const k = L.h / (L.foot[1]), dw = im.width * k, dh = im.height * k, br = 1 + Math.sin(performance.now() / 1000 * 2.1) * .007 * (o.still ? 0 : 1);
    const x = C.foot[0] - L.foot[0] * k, y = C.foot[1] - L.foot[1] * k + (o.dy || 0);
    let src = im;
    if (o.frost || o.dim) { const w2 = Math.ceil(dw), h2 = Math.ceil(dh); if (!OFF) OFF = document.createElement('canvas'); if (OFF.width !== w2 || OFF.height !== h2) { OFF.width = w2; OFF.height = h2; }
      const q = OFF.getContext('2d'); q.globalCompositeOperation = 'source-over'; q.clearRect(0, 0, w2, h2); q.drawImage(im, 0, 0, w2, h2); q.globalCompositeOperation = 'source-atop';
      if (o.frost) { q.fillStyle = `rgba(225,238,255,${.42 * o.frost})`; q.fillRect(0, 0, w2, h2 * .62); q.fillStyle = `rgba(200,222,255,${.22 * o.frost})`; q.fillRect(0, h2 * .62, w2, h2); }
      if (o.dim) { q.fillStyle = `rgba(150,165,185,${.42 * o.dim})`; q.fillRect(0, 0, w2, h2); }
      src = OFF; }
    ctx.save(); ctx.globalAlpha *= a;
    if (o.clipTop != null) { ctx.beginPath(); ctx.rect(x - 40, y + dh * o.clipTop, dw + 80, dh); ctx.clip(); }   // 化雪：从下往上露出（clipTop 0 = 全身，1 = 全没）
    ctx.translate(C.foot[0], C.foot[1]); ctx.scale(1, br); ctx.translate(-C.foot[0], -C.foot[1]);
    ctx.drawImage(src, x, y, dw, dh); ctx.restore(); }

  // ====================================================================
  // 三、演出状态 + 画层
  // ====================================================================
  const STG = { on: false, n: 0, C: null, t: 0, sp: 1, last: 0, cine: false, pose: 'back', pose0: null, pt0: 0, frost: 1, dim: 0, gone: 0, glow: 0, title: null, white: 0, beam: null, reveal: -1, relic: 0, snow: 0, snowK: 0, burst: null, ring: null, hint: false };
  const now = () => performance.now() / 1000;
  const clockTick = () => { const t = now(), dt = Math.min(.05, Math.max(0, t - (STG.last || t))); STG.last = t; STG.t += dt * STG.sp; return dt; };
  // 按演出时钟等（点屏幕加快时跟着快）
  const wt = s => new Promise(res => { const end = STG.t + s; const k = () => { if (!STG.on || STG.t >= end) res(); else setTimeout(k, 16); }; k(); });
  const setPose = (p, fade = .6) => { if (STG.pose === p) return; STG.pose0 = STG.pose; STG.pose = p; STG.pt0 = STG.t; STG.pfade = fade; };
  // 雪：世界坐标里的雪片，只在镜头看得到的范围里生
  const FLAKE = []; for (let i = 0; i < 260; i++) FLAKE.push({ u: Math.random(), v: Math.random(), s: .8 + Math.random() * 2.6, sp: 26 + Math.random() * 46, sw: Math.random() * 6.28, a: .35 + Math.random() * .55 });
  // 碎霜：振霜那一下往外崩
  const SHARD = []; for (let i = 0; i < 70; i++) SHARD.push({ ang: -Math.PI * (.05 + Math.random() * .9), v: 120 + Math.random() * 260, s: 1.6 + Math.random() * 3.4, y0: -40 - Math.random() * 150, d: Math.random() * .15, rot: Math.random() * 6 });
  const DRIFT = []; for (let i = 0; i < 120; i++) DRIFT.push({ x: (Math.random() - .5) * 110, y: -Math.random() * 200, vx: (Math.random() - .3) * 40, vy: -40 - Math.random() * 90, s: 1 + Math.random() * 2.4, d: Math.random() });
  function drawHalberd(g, x, y, a) {   // 断戟（占位，代码画）：戟杆斜插入地，上端一枚月牙戟刃、一缕暗红戟缨
    if (a <= .01) return; g.save(); g.globalAlpha *= a; g.translate(x, y); g.rotate(-.06);
    g.fillStyle = 'rgba(0,0,0,.35)'; g.beginPath(); g.ellipse(0, 2, 16, 5, 0, 0, 7); g.fill();
    const sg = g.createLinearGradient(-3, 0, 3, 0); sg.addColorStop(0, '#6b7380'); sg.addColorStop(.5, '#d9e2ee'); sg.addColorStop(1, '#5d6570'); g.fillStyle = sg; g.fillRect(-2.6, -150, 5.2, 150);
    g.fillStyle = '#9b1f24'; g.beginPath(); g.moveTo(-2, -132); g.quadraticCurveTo(-14, -118, -9, -96); g.quadraticCurveTo(-3, -112, 2, -128); g.fill();
    const bg = g.createLinearGradient(-30, -190, 10, -150); bg.addColorStop(0, '#f4f8ff'); bg.addColorStop(1, '#8a96a8'); g.fillStyle = bg;
    g.beginPath(); g.moveTo(0, -150); g.lineTo(0, -184); g.quadraticCurveTo(-30, -176, -34, -150); g.quadraticCurveTo(-18, -162, 0, -150); g.fill();
    g.fillStyle = '#e8eef8'; g.beginPath(); g.moveTo(-2, -184); g.lineTo(2, -184); g.lineTo(0, -200); g.fill();
    g.fillStyle = 'rgba(240,246,255,.9)'; g.beginPath(); g.ellipse(-6, -118, 5, 2.2, .3, 0, 7); g.fill();   // 戟缨上的雪
    g.restore(); }
  const layer = { draw() { if (!STG.on || !STG.C) return; try { clockTick(); const C = STG.C, n = STG.n, t = STG.t, cam = world.cam; if (!cam) return; const zm = VZ(), [fx, fy] = C.foot;
      ctx.save(); ctx.translate(-cam.x * zm, -cam.y * zm); ctx.scale(zm, zm);
      // 塔梯：镇光里慢慢显出来
      if (STG.reveal >= 0 && C.reveal) { const im = IMG[C.reveal.img], k = sm(seg(t, STG.reveal, STG.reveal + 2.2)); if (ok(im) && k > 0) { ctx.save(); ctx.globalAlpha = k; const [x, y, w, h] = C.reveal.r; ctx.drawImage(im, x, y, w, h); ctx.restore(); } }
      // 断戟
      if (STG.relic > 0) drawHalberd(ctx, C.relic.at[0], C.relic.at[1], sm(seg(t, STG.relic, STG.relic + .25)));
      // 接触阴影
      { const a = (1 - STG.gone) * .32; if (a > .01) { ctx.save(); ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.beginPath(); ctx.ellipse(fx, fy - 2, 34, 9, 0, 0, 7); ctx.fill(); ctx.restore(); } }
      // 六层：跪影、御座后的六芒星光（首领站像照旧由 r632 画）
      if (C.stage === 'yws') drawYws(C, t);
      // 首领
      if (C.look) drawBoss(n, C, t);
      // 振霜：碎霜往外崩（占位：代码碎片；二期 Codex 霜片崩落前层 24 帧）
      if (STG.burst != null) { const k = t - STG.burst; if (k >= 0 && k < 1.4) { ctx.save(); ctx.globalCompositeOperation = 'lighter';
          for (const p of SHARD) { const q = k - p.d; if (q <= 0) continue; const x = fx + Math.cos(p.ang) * p.v * q, y = fy + p.y0 + Math.sin(p.ang) * p.v * q + 260 * q * q, a = Math.max(0, 1 - q / 1.2);
            ctx.globalAlpha = a; ctx.fillStyle = '#e8f3ff'; ctx.save(); ctx.translate(x, y); ctx.rotate(p.rot + q * 6); ctx.fillRect(-p.s, -p.s * .45, p.s * 2, p.s * .9); ctx.restore(); }
          ctx.restore(); } }
      // 甲缝冷光 / 顿地那一下脚下一圈冷光
      if (STG.glow > .01) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; const rg = ctx.createRadialGradient(fx, fy - 105, 6, fx, fy - 105, 120); rg.addColorStop(0, `rgba(${C.glowRGB || '220,236,255'},${.42 * STG.glow})`); rg.addColorStop(1, `rgba(${C.glowRGB || '120,170,255'},0)`); ctx.fillStyle = rg; ctx.fillRect(fx - 130, fy - 230, 260, 260); ctx.restore(); }
      if (STG.ring != null) { const k = seg(t, STG.ring, STG.ring + 1.6); if (k > 0 && k < 1) { const e = sm(k), r = 30 + 260 * e, a = (1 - e) * .6; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(fx, fy); ctx.scale(1, .32);
          const rg = ctx.createRadialGradient(0, 0, r * .7, 0, 0, r); rg.addColorStop(0, 'rgba(160,200,255,0)'); rg.addColorStop(.86, `rgba(215,232,255,${a})`); rg.addColorStop(1, 'rgba(160,200,255,0)'); ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, r, 0, 7); ctx.fill(); ctx.restore(); } }
      // 化雪：人往北边塔梯方向化成风雪飘散（占位：代码雪粒；二期 Codex 风雪前层 24 帧）
      if (STG.vanish != null) { const k = t - STG.vanish; if (k > 0 && k < 3.2) { ctx.save(); ctx.globalCompositeOperation = 'lighter';
          for (const p of DRIFT) { const q = k - p.d * 1.2; if (q <= 0) continue; const a = Math.max(0, Math.sin(Math.PI * Math.min(1, q / 1.9))) * .85; if (a <= .01) continue;
            ctx.globalAlpha = a; ctx.fillStyle = '#eef5ff'; ctx.beginPath(); ctx.arc(fx + p.x + p.vx * q, fy + p.y * (1 - Math.min(1, q)) + p.vy * q * 1.6 - 20, p.s, 0, 7); ctx.fill(); }
          ctx.restore(); } }
      // 镇光：一道银白光柱从断戟上方升起、穿过殿顶
      if (STG.beam != null) { const k = t - STG.beam, rise = sm(seg(k, 0, 1.1)), fade = 1 - sm(seg(k, 2.2, 3.4)); if (k >= 0 && fade > 0) { const bx = C.relic ? C.relic.at[0] : fx, by = (C.relic ? C.relic.at[1] : fy) - 150, top = by - (by + 200) * rise;
          ctx.save(); ctx.globalCompositeOperation = 'lighter'; for (const [w, a] of [[90, .16], [38, .36], [12, .8]]) { const lg = ctx.createLinearGradient(bx - w, 0, bx + w, 0); lg.addColorStop(0, 'rgba(180,215,255,0)'); lg.addColorStop(.5, `rgba(235,245,255,${a * fade})`); lg.addColorStop(1, 'rgba(180,215,255,0)'); ctx.fillStyle = lg; ctx.fillRect(bx - w, top, w * 2, by - top); }
          const rg = ctx.createRadialGradient(bx, by, 4, bx, by, 80); rg.addColorStop(0, `rgba(240,248,255,${.7 * fade})`); rg.addColorStop(1, 'rgba(160,200,255,0)'); ctx.fillStyle = rg; ctx.fillRect(bx - 80, by - 80, 160, 160); ctx.restore(); } }
      // 殿顶飘雪
      if (C.snow && STG.snowK > .01) { const vw = W / zm, vh = H / zm; ctx.save(); ctx.fillStyle = '#f2f7ff';
        for (const p of FLAKE) { const y = cam.y + ((p.v * vh + t * p.sp) % (vh + 40)) - 20, x = cam.x + ((p.u * vw + Math.sin(t * .8 + p.sw) * 14) % vw + vw) % vw;
          ctx.globalAlpha = p.a * STG.snowK; ctx.beginPath(); ctx.arc(x, y, p.s, 0, 7); ctx.fill(); } ctx.restore(); }
      ctx.restore();
      // 画面压一层很淡的冷色
      { const a = .14 * STG.snowK; if (a > .005) { ctx.save(); ctx.fillStyle = `rgba(14,22,40,${a})`; ctx.fillRect(0, 0, W, H); ctx.restore(); } }
      // 名号：淡入、亮一会儿、淡出（不闪）
      if (STG.title) { const T0 = STG.title, tk = sm(seg(t, T0, T0 + 1)) * (1 - sm(seg(t, T0 + 2.6, T0 + 3.4))); if (tk > 0) { const [l1, l2, l3] = C.title, col = C.tcol || [];
          ctx.save(); ctx.globalAlpha = tk; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
          const ty = C.titleDy || 0; ctx.translate(0, ty); ctx.font = `30px ${typeof FONT !== 'undefined' ? FONT : 'serif'}`; ctx.fillStyle = col[0] || '#eee'; ctx.fillText(l1, W / 2, 92);
          ctx.font = `76px ${typeof BRUSH !== 'undefined' ? BRUSH : 'serif'}`; ctx.shadowColor = col[3] || '#88aaff'; ctx.shadowBlur = 22; ctx.fillStyle = col[1] || '#fff'; ctx.fillText(l2, W / 2, 160 + 8 * (1 - tk)); ctx.shadowBlur = 0;
          if (l3) { ctx.font = `28px ${typeof BRUSH !== 'undefined' ? BRUSH : 'serif'}`; ctx.fillStyle = col[2] || '#ccd'; ctx.fillText(l3, W / 2, 222); } ctx.restore(); } }
      // 淡白（进首领故事）
      if (STG.white > .005) { ctx.save(); ctx.fillStyle = `rgba(242,246,255,${Math.min(1, STG.white)})`; ctx.fillRect(0, 0, W, H); ctx.restore(); }
      if (STG.cine && !(typeof dialog !== 'undefined' && dialog) && !(window.R721 && R721.on)) { ctx.save(); ctx.globalAlpha = .5; ctx.font = `18px ${typeof FONT !== 'undefined' ? FONT : 'serif'}`; ctx.textAlign = 'right'; ctx.textBaseline = 'bottom'; ctx.fillStyle = '#e6eef8'; ctx.fillText(STG.sp > 1 ? '加快中……' : '轻点屏幕可加快', W - 28, H - 22); ctx.restore(); }
    } catch (e) { try { ctx.restore(); } catch (er) {} } } };
  // 首领：按姿态画（有 Codex 帧画帧，没有画占位）
  function drawBoss(n, C, t) { if (STG.gone >= 1 && STG.vanish == null) return;
    const real = FR[n] && FR[n].ok, f24 = q => Math.floor(q * 24);
    const one = (p, a) => { if (a <= .01) return; const q = t - STG.pt0;
      if (p === 'back') { if (real && frReady(n, 'back_idle')) return frDraw(n, 'back_idle', f24(t) % FR[n].j.clips.back_idle.n, C, a); return phDraw(n, 'back', a, { frost: STG.frost }); }
      if (p === 'turn' && real && frReady(n, 'turn')) { const N = FR[n].j.clips.turn.n; return frDraw(n, 'turn', Math.min(N - 1, f24(q)), C, a); }
      if (p === 'front' || p === 'turn') { if (real && frReady(n, 'front_idle')) return frDraw(n, 'front_idle', f24(t) % FR[n].j.clips.front_idle.n, C, a); return phDraw(n, 'front', a, { dim: STG.dim }); }
      if (p === 'plant' && real && frReady(n, 'plant')) { const N = FR[n].j.clips.plant.n; return frDraw(n, 'plant', Math.min(N - 1, f24(q)), C, a); }
      if (p === 'vanish' && real && frReady(n, 'vanish')) { const N = FR[n].j.clips.vanish.n; return frDraw(n, 'vanish', Math.min(N - 1, f24(q)), C, a); }
      if (p === 'plant') return phDraw(n, 'front', a, { dim: STG.dim, dy: Math.sin(Math.PI * seg(q, 0, 1.4)) * 5 });
      if (p === 'vanish') return phDraw(n, 'front', a * (1 - sm(seg(q, 1.2, 2.2))), { dim: STG.dim, clipTop: null, still: true }); };
    const k = STG.pose0 != null ? sm(seg(t, STG.pt0, STG.pt0 + (STG.pfade || .6))) : 1;
    if (k < 1 && STG.pose0) one(STG.pose0, 1 - k); one(STG.pose, k); if (k >= 1) STG.pose0 = null; }
  // 每帧：点屏幕加快（只在没对白的演出段）
  updateMap = (orig => function (dt) { const r = orig.apply(this, arguments);
    try { if (STG.on && STG.cine && input.tapped) { input.tapped = null; STG.sp = 3; if (R473) R473.CAM.sp = 3; } } catch (e) {} return r; })(updateMap);
  // 旧图层：演出接管期间不画（旧静图）；塔梯在镇光之前压住；断戟在「已镇」以后一直插在台前
  drawBaked = (orig => function (o) { try { if (o && typeof o.uid === 'string') { const [n, C] = cfgByMap(world.mapName);
        if (C && C.post6 && /_emperor$/.test(o.uid)) { if (STG.on && STG.n === n && STG.yvan != null) { const a = 1 - sm(seg(STG.t, STG.yvan, STG.yvan + 2.4)); if (a <= .01) return; ctx.save(); ctx.globalAlpha *= a; try { orig.apply(this, arguments); } finally { ctx.restore(); } return; }
          if (!STG.on && FS(C)._postSeen && !(window.R968 && R968.back(n))) return; }   // 12-12：六层战后他化光散去，御座空了
        if (C) { if (C.hide && C.hide.test(o.uid)) return;   // 首领站像一律由本文件画（演出外也是：见下面 idleLayer）
          if (C.reveal && C.reveal.uid.test(o.uid) && STG.on && STG.n === n) return; } } } catch (e) {} return orig.apply(this, arguments); })(drawBaked);
  // 演出外：地图上照常站着的首领（没见过 = 背身覆霜；见过 = 正面）、已镇以后台前的断戟
  const idleLayer = { draw() { try { if (STG.on) return; const [n, C] = cfgByMap(world && world.mapName); if (!C || !C.look || !world.cam || (typeof battle !== 'undefined' && battle)) return; const F = FS(C), zm = VZ(), cam = world.cam;
      ctx.save(); ctx.translate(-cam.x * zm, -cam.y * zm); ctx.scale(zm, zm);
      if ((F.bossWon || F._postSeen) && !(window.R968 && R968.back(n))) { /* R968：四小时后归来，照旧站在台上 */ if (C.relic) drawHalberd(ctx, C.relic.at[0], C.relic.at[1], 1); }
      else { const [fx, fy] = C.foot, t = now(); frLoad(n); ctx.save(); ctx.fillStyle = 'rgba(0,0,0,.32)'; ctx.beginPath(); ctx.ellipse(fx, fy - 2, 34, 9, 0, 0, 7); ctx.fill(); ctx.restore();
        const real = FR[n] && FR[n].ok;
        if (!F._stageSeen) { if (real && frReady(n, 'back_idle')) frDraw(n, 'back_idle', Math.floor(t * 24) % FR[n].j.clips.back_idle.n, C); else phDraw(n, 'back', 1, { frost: 1 }); }
        else { if (real && frReady(n, 'front_idle')) frDraw(n, 'front_idle', Math.floor(t * 24) % FR[n].j.clips.front_idle.n, C); else phDraw(n, 'front', 1, {}); } }
      ctx.restore(); } catch (e) {} } };
  // 首领站在台上、队伍站在台下，不会叠在一起：画在地图之上、对话框之下就行（S.overlay 在 drawDialog 之前画）
  if (!S.overlay.includes(idleLayer)) S.overlay.unshift(idleLayer);

  // ====================================================================
  // 四、流程
  // ====================================================================
  const lockAll = () => { const p = world.player; world.locked = true; world.path = null; world.walkTarget = null; if (p) p.moving = false; };
  const cam = (x, y, z, d, o) => (R473 && R473.camTo ? R473.camTo(x, y, z, d, o) : Promise.resolve());
  const camOn = () => { if (R473 && !R473.CAM.on) R473.camStart(); };
  const camOff = () => { if (R473) { R473.CAM.sp = 1; R473.camStop(); } };
  const camJump = (x, y, z = 1) => { if (!R473) return; camOn(); const K = R473.CAM; K.mv = null; K.fx = x; K.fy = y; K.z = z; };
  async function lines(L) { for (const x of L || []) { if (x[2] && !x[2]()) continue; await sayX(x); } }
  // 12-12：台词第 5 项 = 配音键 → 出这句时放配音（下一句出来时停掉上一句）；殷无赦在 r657/vo/，其余在 r648vo/。R657.busy 也算上它（宣传录制等配音念完再翻）
  const SV = { a: null, end: 0, g0: null };
  const svOff = () => { try { if (typeof AUD !== 'undefined' && (AUD.muted || !AUD.mode)) return true; return localStorage.getItem('r227_vo_off') === '1'; } catch (e) { return true; } };
  function svStop() { if (SV.a) { try { SV.a.pause(); } catch (e) {} SV.a = null; } SV.end = 0; svDuck(false); }
  function svDuck(on) { try { if (typeof AC === 'undefined' || !AC || !AUD.musicGain || (typeof battle !== 'undefined' && battle)) return; const g = AUD.musicGain.gain, t0 = AC.currentTime;
      if (on) { if (SV.g0 == null) SV.g0 = g.value; g.cancelScheduledValues(t0); g.setValueAtTime(g.value, t0); g.linearRampToValueAtTime(SV.g0 * .55, t0 + .15); }
      else if (SV.g0 != null) { g.cancelScheduledValues(t0); g.setValueAtTime(g.value, t0); g.linearRampToValueAtTime(SV.g0, t0 + .5); SV.g0 = null; } } catch (e) {} }
  function svPlay(key, who) { svStop(); if (!key || svOff()) return; try { const a = new Audio((/^yws/.test(key) ? 'r657/vo/' : 'r648vo/') + key + '.mp3?v=1'); a.volume = .95; SV.a = a; SV.end = performance.now() + 30000;
      a.addEventListener('loadedmetadata', () => { if (SV.a === a && a.duration) SV.end = performance.now() + (a.duration - a.currentTime) * 1000 + 150; });
      a.addEventListener('ended', () => { if (SV.a === a) { SV.a = null; SV.end = 0; svDuck(false); } }); a.addEventListener('error', () => { if (SV.a === a) { SV.a = null; SV.end = 0; } });
      a.play().catch(() => { if (SV.a === a) { SV.a = null; SV.end = 0; } }); svDuck(true); } catch (e) {} }
  const svBusy = () => !!SV.a && performance.now() < SV.end;
  { const hook = () => { const A = window.R657; if (!A || A.__r720sv) return !!A; const b0 = A.busy; A.busy = () => svBusy() || (b0 ? b0() : false); A.__r720sv = 1; return true; }; if (!hook()) setTimeout(hook, 1500); }
  async function sayX(x) { svPlay(x[4], x[0]); await sayX0(x); }   // 不在这里停：玩家点得快时由下一句的 svPlay 停掉，最后一句念完为止
  async function sayX0(x) { if (x[3] === 'echo') { snd('sfx_wind', .28); }   // 空殿回声：现在没有专门的音效，先用一阵很轻的风声顶着（声音组清单里有「空殿回声」）
    if (x[3] === 'call') { STG.glow = .6; } await say(x[0], x[1]); if (x[3] === 'call') STG.glow = .25; }
  // 队伍走到台下站好（照 r473 walkIn，站位点由每层表给）
  let UNWALK = null;
  async function walkIn(C, fast) { const p = world.player, Fl = (world.followers || []).filter(f => !f.hidden); if (!p) return;
    const saved = Fl.map(f => f.follower); Fl.forEach(f => { f.follower = null; f._lc = 1; });
    UNWALK = () => { Fl.forEach((f, i) => { f.follower = saved[i]; }); world.trail = [[p.x, p.y, p.face]]; UNWALK = null; };
    const spots = C.stand, sx = C.foot[0];
    const faceTo = a => { a.face = 'up'; a.moving = false; };   // 都面朝高台
    if (fast) { p.x = spots[0][0]; p.y = spots[0][1]; faceTo(p); Fl.forEach((f, i) => { const s = spots[i + 1] || [sx + 60 * (i + 1), spots[0][1] + 30]; f.x = s[0]; f.y = s[1]; faceTo(f); }); return; }
    const go = (a, path) => (async () => { for (const [x, y] of path) await moveActor(a, x, y, 300 * STG.sp); faceTo(a); })();
    const jobs = [go(p, [[sx, p.y], spots[0]])];
    Fl.forEach((f, i) => { const s = spots[i + 1] || [sx + 60 * (i + 1), spots[0][1] + 30]; jobs.push((async () => { await wt(.38 * (i + 1)); await go(f, [[sx, f.y], [s[0], s[1] + 60], s]); })()); });
    await Promise.all(jobs); await wt(.25); }
  function begin(n, C) { STG.on = true; STG.n = n; STG.C = C; STG.t = 0; STG.last = now(); STG.sp = 1; STG.cine = false; STG.title = null; STG.white = 0; STG.beam = null; STG.reveal = -1; STG.relic = 0; STG.burst = null; STG.ring = null; STG.vanish = null; STG.glow = 0; STG.gone = 0; STG.dim = 0; STG.frost = 1; STG.pose0 = null;
    if (!S.overlay.includes(layer)) S.overlay.unshift(layer); frLoad(n); }
  function end(keepCam) { STG.on = false; STG.cine = false; const i = S.overlay.indexOf(layer); if (i >= 0) S.overlay.splice(i, 1); if (!keepCam) camOff(); if (UNWALK) UNWALK(); }
  // 雪由小到大（演出时钟）
  function snowTo(v, d) { const a = STG.snowK, t0 = STG.t; const k = () => { if (!STG.on) return; const u = clamp01((STG.t - t0) / d); STG.snowK = mix(a, v, sm(u)); if (u < 1) setTimeout(k, 30); }; k(); }

  // ---------- 六层：跪影 / 六芒星光 / 远钟 ----------
  // 跪影 = r632 c03（执戈阴兵）48 帧待机图集（8 列 × 6 行，每格 112×172），整张先染成青黑剪影 + 一份幽青描边光；画时压扁成跪姿（高 ×0.62），按班列摆在御道两侧。
  const KN = { im: null, dark: null, rim: null };
  function knSheets() { if (KN.dark) return true; const im = KN.im || (KN.im = Object.assign(new Image(), { src: 'r632/c03/idle.webp?v=2' })); if (!ok(im)) return false;
    const mk = col => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const q = c.getContext('2d'); q.drawImage(im, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height); return c; };
    KN.dark = mk('rgba(14,22,38,.92)'); KN.rim = mk('rgba(110,170,215,1)'); return true; }
  // 御道两侧：左右各六排（北起），每排两人；x 离中轴 300 起（不压御道），y 从御阶脚下往南
  const KROWS = []; for (let r = 0; r < 6; r++) for (const sd of [-1, 1]) for (let c = 0; c < 2; c++) KROWS.push({ r, x: 2500 + sd * (300 + c * 150 + (r % 2) * 22), y: 990 + r * 160 + c * 12, ph: Math.floor(Math.random() * 48), sd });
  function drawYws(C, t) { if (C.post6) drawYwsPost(C, t);
    // 御座后：六芒星灵潮阵的光（起身那一下亮起，名号后慢慢收成淡光）
    if (STG.hex != null) { const k = sm(seg(t, STG.hex, STG.hex + 1.2)) * (1 - .55 * sm(seg(t, STG.hex + 2.6, STG.hex + 4.2))); if (k > .01) { const cx = 2500, cy = 330, R0 = 230, rot = t * .12;
        ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const rg = ctx.createRadialGradient(cx, cy, 10, cx, cy, R0 * 1.25); rg.addColorStop(0, `rgba(190,130,255,${.32 * k})`); rg.addColorStop(.6, `rgba(150,90,230,${.12 * k})`); rg.addColorStop(1, 'rgba(120,60,200,0)'); ctx.fillStyle = rg; ctx.fillRect(cx - R0 * 1.3, cy - R0 * 1.3, R0 * 2.6, R0 * 2.6);
        ctx.lineJoin = 'round'; for (const [w, a, col] of [[14, .16, '200,150,255'], [5, .45, '235,200,140'], [1.6, .9, '255,240,210']]) { ctx.lineWidth = w; ctx.strokeStyle = `rgba(${col},${a * k})`;
          ctx.beginPath(); ctx.arc(cx, cy, R0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(cx, cy, R0 * .86, 0, 7); ctx.stroke();
          for (const o of [0, Math.PI / 3]) { ctx.beginPath(); for (let i = 0; i < 3; i++) { const a2 = rot + o + i * Math.PI * 2 / 3 - Math.PI / 2, x = cx + Math.cos(a2) * R0 * .86, y = cy + Math.sin(a2) * R0 * .86; if (i) ctx.lineTo(x, y); else ctx.moveTo(x, y); } ctx.closePath(); ctx.stroke(); } }
        ctx.restore(); } }
    // 跪影：浮起（由南往北一排排）→ 「跪下」时齐齐再伏低一寸
    if (STG.kn0 != null && knSheets()) { const W0 = 112, H0 = 172, pr = STG.press != null ? sm(seg(t, STG.press, STG.press + .35)) : 0;
      for (const q of KROWS) { let a = sm(seg(t, STG.kn0 + q.r * .16, STG.kn0 + q.r * .16 + .8)); if (a <= .01) continue;
        let up = 0, walk = 0; if (STG.leave != null) { const t0 = STG.leave + q.r * .28; up = sm(seg(t, t0, t0 + .7)); walk = seg(t, t0 + 1.1, t0 + 3.0); a *= 1 - sm(seg(walk, .45, 1)); if (a <= .01) continue; }
        const f = Math.floor(t * 24 + q.ph) % 48, sx = (f % 8) * W0, sy = Math.floor(f / 8) * H0, K = 1.3, kq = (.62 - .07 * pr) * (1 - up) + .95 * up, dw = W0 * K, dh = H0 * kq * K, dy = (1 - a) * 22 + pr * 4 * (1 - up) + walk * 300, x = q.x - dw / 2, y = q.y - dh + dy;
        if (walk > .45) { ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = Math.sin(Math.PI * seg(walk, .45, 1)) * .7; ctx.fillStyle = '#bfe2ff'; for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(q.x + Math.sin(q.ph + i * 2.1) * 30, y + dh * (.3 + i * .12) - walk * 60 * (i % 3), 1.6 + (i % 2), 0, 7); ctx.fill(); } ctx.restore(); }
        ctx.save(); ctx.globalAlpha = .07 * a; ctx.fillStyle = '#000'; ctx.beginPath(); ctx.ellipse(q.x, q.y + 2, 40, 9, 0, 0, 7); ctx.fill(); ctx.restore();
        ctx.save(); if (q.sd > 0) { ctx.translate(q.x * 2, 0); ctx.scale(-1, 1); }   // 两侧都面朝御道
        ctx.globalAlpha = .86 * a; ctx.drawImage(KN.dark, sx, sy, W0, H0, x, y, dw, dh);
        ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (.16 + .05 * Math.sin(t * 1.7 + q.ph)) * a; ctx.drawImage(KN.rim, sx, sy, W0, H0, x, y, dw, dh); ctx.restore(); } } }
  // 12-12 六层战后：跪影起身、转身出殿化光；凤灯亮；他化成光尘飘向凤灯；殿顶剑意封印纹
  const MOTE = []; for (let i = 0; i < 90; i++) MOTE.push({ d: Math.random(), ox: (Math.random() - .5) * 120, oy: -Math.random() * 300, s: 1 + Math.random() * 2.6, w: Math.random() * 6.28, g: Math.random() < .45 });
  function drawYwsPost(C, t) { const [fx, fy] = C.foot, L = C.lamp || [1410, 930];
    if (STG.lampK != null) { const k = STG.lampK(t); if (k > .01) { const lx = L[0], ly = L[1] - 250; ctx.save(); ctx.globalCompositeOperation = 'lighter';
        const rg = ctx.createRadialGradient(lx, ly, 6, lx, ly, 260); rg.addColorStop(0, `rgba(255,214,150,${.55 * k})`); rg.addColorStop(.35, `rgba(255,170,90,${.22 * k})`); rg.addColorStop(1, 'rgba(255,140,60,0)'); ctx.fillStyle = rg; ctx.fillRect(lx - 270, ly - 270, 540, 540); ctx.restore(); } }
    if (STG.yvan != null) { const k = t - STG.yvan; if (k > 0 && k < 6) { ctx.save(); ctx.globalCompositeOperation = 'lighter';
        for (const m of MOTE) { const q = (k - m.d * 1.6) / 3.6; if (q <= 0 || q >= 1) continue; const e = sm(q), sx = fx + m.ox, sy = fy - 120 + m.oy, x = sx + (L[0] - sx) * e + Math.sin(t * 2 + m.w) * 18 * (1 - e), y = sy + (L[1] - 260 - sy) * e - Math.sin(Math.PI * e) * 160;
          ctx.globalAlpha = Math.sin(Math.PI * q) * .9; ctx.fillStyle = m.g ? '#ffe2a0' : '#c9a0ff'; ctx.beginPath(); ctx.arc(x, y, m.s, 0, 7); ctx.fill(); }
        ctx.restore(); } }
    if (STG.sealT != null) { const k = t - STG.sealT; if (k > 0 && k < 3) { const a = Math.sin(Math.PI * Math.min(1, k / 3)) * .9, cx = fx, cy = 150, R0 = 300; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.translate(cx, cy); ctx.scale(1, .42);
        for (const [w, al] of [[16, .15], [5, .45], [1.6, .95]]) { ctx.lineWidth = w; ctx.strokeStyle = `rgba(215,235,255,${al * a})`; ctx.beginPath(); ctx.arc(0, 0, R0, 0, 7); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, R0 * .78, 0, 7); ctx.stroke();
          for (let i = 0; i < 12; i++) { const an = i * Math.PI / 6 + k * .2; ctx.beginPath(); ctx.moveTo(Math.cos(an) * R0 * .78, Math.sin(an) * R0 * .78); ctx.lineTo(Math.cos(an) * R0 * 1.12, Math.sin(an) * R0 * 1.12); ctx.stroke(); } }
        ctx.restore(); } } }
  const AUD6 = k => { try { if ((typeof AUD !== 'undefined' && (AUD.muted || !AUD.mode))) return; const a = new Audio('r720/sfx/' + k + '.mp3?v=1'); a.volume = .9; a.play().catch(() => {}); } catch (e) {} };   // 远钟：代码合成的占位钟声（声音组清单里有正式「远钟」）
  async function stageYws(n, C, F) {
    STG.kn0 = null; STG.press = null; STG.hex = null; STG.snowK = 0; S.hud = false; camOn(); knSheets();
    if (F._stageSeen) {   // 打输再来：跪影已伏满御道 + 旁白 + 他一句，镜头 1.8 秒推近
      STG.kn0 = -10; STG.press = -10; await fadeOut(220); walkIn(C, true); camJump(C.camStage[0], C.camStage[1] + 120, C.camZ || 1); await fadeIn(260);
      await cam(C.camStage[0], C.camStage[1], (C.camZ || 1) * 1.05, 1.8); await lines(C.retry); return; }
    // 来意（队伍刚走过殿中线，镜头还在人身上）
    await lines(C.pre.why);
    // 镜 1 引：远处一声钟；镜头沿裂开的御道往北推，两侧跪影一排排浮起
    STG.cine = true; AUD6('yws_bell'); STG.kn0 = STG.t + .3; await wt(2.0);
    await cam(C.camRoute[0], C.camRoute[1], .9, 1.6, { pan: [.1, 1] }); await cam(C.foot[0], C.foot[1] + 160, 1, 2.2);
    STG.cine = false; await lines(C.pre.A1);
    // 镜 2 静：他端坐御座，镜头轻推到 1.1
    STG.cine = true; await cam(C.foot[0], C.foot[1] - 80, 1.1, 2.4);
    // 镜 3 走位：镜头退到御阶下，队伍走到两排跪影中间站好
    const cw = cam(C.camStage[0], C.camStage[1], C.camZ || 1, 2.4); await walkIn(C); await cw; STG.cine = false; STG.sp = 1; if (R473) R473.CAM.sp = 1;
    await lines(C.pre.A2);
    // 镜 4 睁眼：「跪下。」（r657 认这句：配音 yws_kneel + 出场曲爆发）——满殿跪影再伏低一寸，衣甲声一片；你们站着没动，镜头停 1 秒
    const glow0 = () => { const g0 = STG.t; const k = () => { if (!STG.on) return; STG.glow = .9 * (1 - sm(seg(STG.t, g0 + .2, g0 + 1.4))); if (STG.t < g0 + 1.4) setTimeout(k, 30); }; k(); };
    svStop(); const kp = say(C.pre.kneel[0], C.pre.kneel[1]); await wt(.25); glow0(); STG.press = STG.t + .25; await wt(.3); snd('sfx_swing', .5); snd('sfx_rock', .3); await kp;
    await wt(1.0);
    await lines(C.pre.B);
    // 镜 5 起：御座后亮起六芒星灵潮阵的光（离座起身的 48 帧没到，先只亮光）；镜 6 名号
    for (let i = 0; i < 50 && svBusy(); i++) await wt(.1);   // 最后一句念完再起身
    STG.cine = true; STG.hex = STG.t; snd('sfx_ult', .45); S.shake = 6; STG.glow = .6; await wt(.9); STG.title = STG.t; await wt(2.8); STG.cine = false;
    await lines(C.pre.B2);   // 12-12 Gemini 稿：起身、名号之后他再开口，队伍回嘴，最后一句开打
    for (let i = 0; i < 50 && svBusy(); i++) await wt(.1);
    // 开打那一句（现有配音 yws_cry，从开战挪到这里）
    svStop(); try { const A = window.R657; if (A && A.D && A.D.vo && A.D.vo.yws_cry) A.vo('yws_cry', { nosub: true }); } catch (e) {}
    await say(C.pre.cry[0], C.pre.cry[1]);
    F._stageSeen = 1; F._bossMet = true; CRY6 = performance.now(); }
  // 开战时 r657 还会再喊一遍「朕坐了八百年的朝」：六层演出刚放过这句 → 开战那 2 秒里先把这条配音登记拿掉（r657 认不到就不喊），之后放回
  let CRY6 = 0;
  // ---------- 六层战后（12-12 Gemini 稿）：打赢后、r627 记账之前放；只第一次放 ----------
  async function post6(n, C) { const F = FS(C), P = C.post6, hud0 = S.hud;
    lockAll(); try { if (typeof drawMap === 'function') S.scene = drawMap; } catch (e) {} await fadeOut(200);
    begin(n, C); S.hud = false; camOn(); knSheets(); STG.kn0 = -10; STG.press = -10; STG.hex = null; STG.leave = null; STG.yvan = null; STG.sealT = null; STG.lampK = null;
    try { walkIn(C, true); camJump(C.camStage[0], C.camStage[1], C.camZ || 1); await fadeIn(900);
      await lines(P.A);
      // 「……退朝。散朝吧。」→ 官影一排排起身，转身出殿化作微光
      await sayX(P.dismiss); for (let i = 0; i < 40 && svBusy(); i++) await wt(.1);
      STG.cine = true; STG.leave = STG.t; snd('sfx_wind', .3); await wt(4.6);
      // 凤灯：灯影里妇人缝完小袍
      const L = C.lamp; await cam(L[0], L[1] - 140, 1.05, 2.0); const l0 = STG.t; STG.lampK = t => .7 * sm(seg(t, l0, l0 + 1.2)); await wt(.8); STG.cine = false;
      await sayX(P.mother); for (let i = 0; i < 40 && svBusy(); i++) await wt(.1);
      STG.cine = true; await cam(C.foot[0], C.foot[1] + 80, 1.05, 1.8); STG.cine = false;
      // 摘冕、化光尘飘向凤灯
      const gp = sayX(P.go); await wt(1.2); STG.yvan = STG.t; snd('sfx_heal', .35); await gp; for (let i = 0; i < 60 && svBusy(); i++) await wt(.1);
      STG.cine = true; while (STG.t < STG.yvan + 3.4) await wt(.1);
      const f0 = STG.t; STG.lampK = t => t < f0 + .5 ? .7 + .3 * sm(seg(t, f0, f0 + .5)) : 1 - sm(seg(t, f0 + .5, f0 + 2.2));   // 凤灯亮一下，归于平静
      await cam(L[0], L[1] - 140, 1.05, 1.6); await wt(.4); STG.cine = false;
      await lines(P.B);
      // 镇光：御座升起，撞上殿顶剑意封印纹
      STG.cine = true; await cam(C.foot[0], C.foot[1] - 60, .9, 1.6); STG.beam = STG.t; snd('sfx_beam', .55); await wt(1.0); STG.sealT = STG.t; snd('sfx_sword_ring', .4); await wt(2.4); STG.cine = false;
      await sayX(P.seal); await lines(P.end); for (let i = 0; i < 80 && svBusy(); i++) await wt(.1);
    } finally { STG.leave = null; STG.yvan = null; STG.sealT = null; STG.lampK = null; STG.kn0 = null; STG.press = null; F._postSeen = 1; end(); S.hud = hud0 === false ? true : hud0; } }
  if (typeof startBattle === 'function') startBattle = (orig => function (cfg) { const pr = orig.apply(this, arguments);
    try { const C = CFG[6], isY = cfg && (cfg.enemies || []).some(u => u && u._mkP && /^yinwushe_f/.test(u._mkP[0] || ''));
      if (isY && C && C.post6 && world.mapName === C.map && !(window.R721 && R721.on) && pr && typeof pr.then === 'function')
        return pr.then(async win => { if (win === true && !FS(C)._postSeen) { try { await post6(6, C); } catch (e) { console.warn('R720 post6', e); } } return win; }); } catch (e) {}
    return pr; })(startBattle);
  if (typeof startBattle === 'function') startBattle = (orig => function (cfg) {
    let held = null; try { const A = window.R657, e = cfg && (cfg.enemies || []).find(u => u && u._mkP && /^yinwushe_f/.test(u._mkP[0] || ''));
      if (e && A && A.D && A.D.vo && A.D.vo.yws_cry && performance.now() - CRY6 < 20000) { held = A.D.vo.yws_cry; delete A.D.vo.yws_cry; CRY6 = 0; setTimeout(() => { A.D.vo.yws_cry = held; }, 2500); } } catch (e) {}
    return orig.apply(this, arguments); })(startBattle);

  // ---------- 战前 ----------
  // 返回 true = 演出接管了见面（r627 不再放老的见面对白）；'skip' = 测试「只看战前」，不开打
  async function pre(name, s) { const n = s.n, C = cfgOf(n); if (!C || C.map !== name) return false;
    const F = FS(C), hud0 = S.hud; lockAll(); begin(n, C);
    try {
      if (C.stage === 'yws') { await stageYws(n, C, F); if (TEST.noFight) { await wt(.6); return 'skip'; } return true; }
      if (!F._stageSeen) {
        STG.pose = 'back'; STG.frost = 1; S.hud = false; camOn(); STG.cine = true; STG.snowK = 0;
        // 镜 1 引：镜头沿红毯往北平移，殿顶飘下细雪（2.8 秒）
        if (C.snow) snowTo(1, 2.4); await wt(.3);
        await cam(C.camRoute[0], C.camRoute[1], 1, 1.4, { pan: [.1, 1] }); await cam(C.foot[0], C.foot[1] - 60, 1, 1.4);
        // 镜 2 静：背身覆霜，镜头轻推到 1.1（2.4 秒）
        await cam(C.foot[0], C.foot[1] - 70, 1.1, 2.4);
        // 镜 3 走位：镜头退到台阶下，队伍走到台下站好
        const cw = cam(C.camStage[0], C.camStage[1], 1, 2.4); await walkIn(C); await cw; STG.cine = false; STG.sp = 1; if (R473) R473.CAM.sp = 1;
        await lines(C.pre.A);
        // 镜 4 起：开口那一下霜崩开，约 1 秒处戟尾顿地 = 出场曲爆发点（r481 认「胡言乱语」从爆发前 1 秒起播）；名号随后淡入
        const lift = (async () => { STG.burst = STG.t + .08; snd('sfx_ice', .7); setPose('turn', .7); STG.frost = 0;
          await wt(1.0); STG.ring = STG.t; STG.glow = 1; snd('sfx_hit_heavy', .75); S.shake = 0;
          await wt(.4); STG.title = STG.t; const g0 = STG.t; const k = () => { if (!STG.on) return; STG.glow = mix(1, .25, sm(seg(STG.t, g0, g0 + 1.6))); if (STG.t < g0 + 1.6) setTimeout(k, 30); }; k(); setPose('front', .01); })();
        await say(C.pre.lift[0], C.pre.lift[1]); await lift; if (STG.title != null) await wt(Math.max(0, STG.title + 2.6 - STG.t));   // 名号亮够再接对白乙
        await lines(C.pre.B);
        F._stageSeen = 1; F._bossMet = true;
      } else {   // 打输再来：镜头 1.8 秒推近 + 最后一句
        STG.pose = 'front'; STG.snowK = C.snow ? 1 : 0; S.hud = false; await fadeOut(220); walkIn(C, true); camJump(C.camStage[0], C.camStage[1] + 120, 1); await fadeIn(260);
        await cam(C.camStage[0], C.camStage[1], 1.05, 1.8); await lines(C.retry); }
      if (TEST.noFight) { await wt(.6); return 'skip'; }
      return true;
    } catch (e) { console.warn('R720 pre', e); F._stageSeen = 1; return true; }
    finally { end(); S.hud = hud0 === false ? true : hud0; } }

  // ---------- 战后：包住 TOWER_STORY.play ----------
  // r421 打赢后调 play(n, 首次)；首次、在这一层的地图上、没放过 → 战后·上 → 故事 → 战后·下。镇妖图卷里重看（after=false）只放故事。
  // 战后地图上的几句用首领平常的对话立绘（「被打败」那张是捂着胸口的，作者定过首领不捂伤；r430 只在故事里换那张）
  const P0 = TOWER_STORY.play;
  TOWER_STORY.play = async function (n, after) { const C = cfgOf(n);
    if (!C || !C.postA || !after || world.mapName !== C.map || FS(C)._postSeen) return P0.apply(this, arguments);
    const F = FS(C), hud0 = S.hud; let ok1 = false;
    try { await postA(n, C); ok1 = true; } catch (e) { console.warn('R720 postA', e); }
    // 故事：首领故事放完以后 r422 会淡回地图——这时镜头还停在战后·上的机位，接着放战后·下
    const pp = P0.call(this, n, C.skipAfter ? false : after);
    if (ok1) { const w0 = performance.now(); while (!(S.fade > .9 || (typeof dialog !== 'undefined' && dialog)) && performance.now() - w0 < 6000) await new Promise(r => setTimeout(r, 10)); STG.white = 0; end(true); }   // 镜头留在战后·上的机位，故事放完淡回来还是这一镜
    await pp;
    try { await postB(n, C); } catch (e) { console.warn('R720 postB', e); end(); }
    F._postSeen = 1; S.hud = hud0 === false ? true : hud0; };
  async function postA(n, C) { lockAll(); await fadeOut(260); begin(n, C); S.hud = false; STG.pose = 'front'; STG.dim = 1; STG.glow = 0; STG.snowK = C.snow ? 1 : 0;
    walkIn(C, true); camJump(C.camStage[0], C.camStage[1], 1); await fadeIn(900);
    await lines(C.postA);
    // 推近到 1.15、淡白 → 首领故事
    STG.cine = true; cam(C.foot[0], C.foot[1] - 90, 1.15, 1.5); const t0 = STG.t; await new Promise(res => { const k = () => { STG.white = sm(seg(STG.t, t0 + .3, t0 + 1.5)); if (STG.t >= t0 + 1.5 || !STG.on) res(); else setTimeout(k, 16); }; k(); }); STG.cine = false; }
  async function postB(n, C) { lockAll(); begin(n, C); S.hud = false; STG.pose = 'front'; STG.dim = 1; STG.snowK = C.snow ? 1 : 0;
    walkIn(C, true); camJump(C.camStage[0], C.camStage[1], 1);
    try {
      await wt(.6);
      const B = C.postB;
      await lines(B.pre);
      STG.cine = true; await cam(C.foot[0], C.foot[1] - 80, 1.08, 1.2);
      // 镜 3 插戟：双手把断戟插进台前地砖，松手，后退半步
      setPose('plant', .3); await wt(.9); snd('sfx_rock', .7); STG.relic = STG.t; STG.ring = STG.t; await wt(.9);
      STG.cine = false; await say(B.oath[0], B.oath[1]);
      // 镜 4 行礼：朝南（关内）右拳抵胸——不低头、不跪
      STG.glow = .7; snd('sfx_sword_ring', .45); await say(B.salute[0], B.salute[1]); STG.glow = .2;
      // 镜 5 化雪：从披风下摆起化成风雪往北飘散；殿里的雪同时停了。静 0.8 秒
      STG.cine = true; setPose('vanish', .2); STG.vanish = STG.t; snd('sfx_wind', .5); snowTo(0, 1.6); await wt(2.3); STG.gone = 1; STG.glow = 0; await wt(.8);
      // 镜 6 镇光：断戟上方升起一道银白镇光，穿过殿顶；塔梯在光里显出来
      STG.beam = STG.t; snd('sfx_beam', .55); await wt(.6); STG.reveal = STG.t; await wt(2.4);
      // 镜 7 镜头退回队伍
      await cam(C.camStage[0], C.camStage[1] + 140, 1, 1.6); STG.cine = false;
      await lines(B.end);
    } finally { STG.reveal = -1; end(); } }

  // ====================================================================
  // 五、触发线（r627 每 200 毫秒的循环来问）
  // ====================================================================
  const ARM = {};
  function crossed(name, e, p) { const [n, C] = cfgByMap(name); if (!C || e.k !== 'boss') return false;
    if (p.y > C.line + 60) { ARM[name] = true; return false; }
    if (ARM[name] && p.y < C.line) { ARM[name] = false; return true; } return false; }
  tileSetMap = (orig => function (m) { const r = orig.apply(this, arguments); try { ARM[m] = true; const [n] = cfgByMap(m); if (n) frLoad(n); } catch (e) {} return r; })(tileSetMap);
  // r481 认「虎卫听令」放玄锋倒下那条配音——战前新加的「虎卫听令——关前列阵！」也会被认成它：把那条的认法收紧到倒下那句才有的「虎卫听令随本将」
  try { const L = window.R481 && R481.LINES; if (L) for (const x of L) if (x[0] === '玄锋' && x[1] === '虎卫听令') x[1] = '虎卫听令随本将'; } catch (e) {}
  // 已镇以后点台前的断戟
  try { for (const n in CFG) { const C = CFG[n], M = C.on && C.relic && TMAPS[C.map]; if (!M) continue; const [x, y] = C.relic.at;
      M.npcs.push({ key: 'none', c: x / 64 - .5, r: (y + 20) / 64 - .8, name: '断戟', hidden: true, h: 110, wander: false, r469: 1, r627: 1, talk: () => say('', C.relic.text), cond: () => !!FS(C).bossWon }); } } catch (e) {}

  // ====================================================================
  // 六、测试面板：「塔二层 · 剧情演出」
  // ====================================================================
  // 不改存档：开始前把旗标 / 主角 / 队伍整份记下，放完原样还原（照 r640 的做法）。整段那一项会真的开打，开打 3 秒后按打赢处理。
  const TEST = { noFight: false, autoWin: false };
  const clone = o => { try { return o === undefined ? undefined : JSON.parse(JSON.stringify(o)); } catch (e) { return undefined; } };
  const refill = (cur, src) => { if (!cur || !src) return; for (const k of Object.keys(cur)) if (!(k in src)) delete cur[k]; for (const k of Object.keys(src)) cur[k] = src[k]; };
  let TBUSY = false;
  async function test(n, mode) {   // mode：0 整段（战前 → 开打 → 战后）、1 只看战前、2 只看战后（不打）、3 打输再来那一句
    const C = cfgOf(n); if (!C || TBUSY) return; if (typeof battle !== 'undefined' && battle) { toast('先打完当前这场'); return; }
    TBUSY = true; const snap = { flags: clone(S.flags || {}), hero: clone(S.hero), party: clone(S.party || []) };
    try { if (!(S.party || []).length) S.party = ['yunting', 'linxue'];
      const F = FS(C); for (const k of ['_stageSeen', '_postSeen', '_bossMet', 'bossWon', 'floor' + n + 'Clear', 'done_emperor']) delete F[k]; delete F0()['tw_clear_' + n]; delete F0()['tw_prize_' + n];
      if (mode === 3) F._stageSeen = 1;
      await fadeOut(200); await goMap(C.map, C.foot[0] / 64 - .5, (C.line + 260) / 64 - .8, 'up'); for (let i = 0; i < 40 && world.mapName !== C.map; i++) await sleep(50);
      try { R627.applyDyn(); } catch (e) {} await fadeIn(300); await sleep(2600);   // 等进图的地名牌淡掉
      if (mode === 2) { lockAll(); const p = world.player; p.x = C.stand[0][0]; p.y = C.stand[0][1]; if (C.post6) await post6(n, C); else await TOWER_STORY.play(n, true); }
      else { TEST.noFight = mode !== 0; TEST.autoWin = mode === 0; ARM[C.map] = true;
        const p = world.player; await moveActor(p, C.foot[0], C.line - 40, 200);   // 走过触发线：r627 的循环接着放演出、开打
        for (let i = 0; i < 400 && !world.locked; i++) await sleep(50);
        for (let i = 0; i < 4000 && (world.locked || (typeof battle !== 'undefined' && battle) || dialog); i++) await sleep(50); }
    } catch (e) { console.warn('R720 test', e); }
    finally { TEST.noFight = false; TEST.autoWin = false; try { refill(S.flags, snap.flags); refill(S.hero, snap.hero); if (snap.party) S.party.splice(0, S.party.length, ...snap.party); } catch (e) {}
      try { const p = world.player; p.x = C.foot[0]; p.y = C.line + 300; world.cam = null; R627.applyDyn(); } catch (e) {} world.locked = false; TBUSY = false; toast('塔' + '一二三四五六'[n - 1] + '层剧情演出测试结束（存档已还原）', 2400); } }
  // 整段测试：开打 3 秒后按打赢处理（走正常的胜利结算，所以首领故事、战后演出都会放；结束后存档还原）
  if (typeof startBattle === 'function') startBattle = (orig => function (cfg) { const r = orig.apply(this, arguments);
    try { if (TEST.autoWin && cfg && cfg.tower) { TEST.autoWin = false; setTimeout(() => { try { if (typeof battle !== 'undefined' && battle) { for (const u of battle.enemies) { u.hp = 0; u.alive = false; } endBattle(true); } } catch (e) { console.warn('R720 autowin', e); } }, 3000); } } catch (e) {}
    return r; })(startBattle);
  try { const add = () => { const pan = document.getElementById('r640p'); if (!pan || pan.querySelector('[data-r720]')) return;
      const b = document.createElement('button'); b.textContent = '塔二层·剧情演出'; b.setAttribute('data-r720', '1');
      b.onclick = async () => { pan.hidden = true; const k = await choose('塔二层 · 玄锋 剧情演出（测试，不改存档）', ['整段：战前 → 开打（3 秒后判赢）→ 战后', '只看战前（不打）', '只看战后（不打）', '打输再来那一句（不打）', '算了']); if (k >= 0 && k <= 3) test(2, k); };
      pan.appendChild(b);
      // 六层（12-12）：战前 + 战后（Gemini 稿；战后打赢就接着放，没有首领故事）
      const b6 = document.createElement('button'); b6.textContent = '塔六层·剧情演出'; b6.setAttribute('data-r720', '6');
      b6.onclick = async () => { pan.hidden = true; const k = await choose('塔六层 · 殷无赦 剧情演出（测试，不改存档）', ['只看战前（不打）', '只看战后（不打）', '打输再来那一句（不打）', '整段：战前 → 开打（3 秒后判赢）→ 战后', '算了']); if (k === 0) test(6, 1); else if (k === 1) test(6, 2); else if (k === 2) test(6, 3); else if (k === 3) test(6, 0); };
      pan.appendChild(b6); };
    const mo = new MutationObserver(add); mo.observe(document.documentElement, { childList: true, subtree: true }); add(); setTimeout(() => mo.disconnect(), 60000); } catch (e) {}

  window.R720 = { post6, dbg: () => ({ kn: !!KN.dark, kn0: STG.kn0, t: STG.t, on: STG.on }), KN, KROWS, drawYws, CFG, STG, BR, pre, crossed, test, TEST, FR, frLoad, cfgOf, busy: () => TBUSY };
})();
