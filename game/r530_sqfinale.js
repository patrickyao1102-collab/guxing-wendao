// ================= R530 · 支线收尾配乐（作者 11-30：「每个支线的重要剧情或者收尾剧情……配音配乐你去补吧」）=================
// 查案的几条（天字三号 / 赝品 / 三十个名字 / 十年剑穗）收尾已经有 R227 的「结案」「旧事」；这里补其余的：
//   ① 有感情戏的收尾——说到那一句就换「旧事」（二胡、古筝、洞箫，哀而不伤），放到这段戏说完；
//   ② 普通跑腿支线——交差那一句换「结案·轻松」（竹笛明亮，雨过天晴），放一小段再回地图曲。
// 曲子全是配乐库里现成的（R227），只是在对的那一句换上去。只进测试版。
(function () {
  if (!window.R227 || typeof say !== 'function') return;
  const FIN = [
    [/掌柜握着药锄的手，停住了/, 'case_jiushi', 70],                 // 东厢朝南
    [/魂影散成一片灰白的光/, 'case_jiushi', 70],                     // 槐柳双魂
    [/^老桂。三十年前，这店里的酿酒师傅/, 'case_jiushi', 80],        // 三十年的桂花酿
    [/门口，司灯老人不知什么时候来了/, 'case_jiushi', 40],           // 迟了一刻的灯
    [/^（花海退去，仙府如雾气般散开/, 'case_jiushi', 90],            // 同心剑穗
    [/人回来了，锁也回来了/, 'case_jiean', 40],                      // 贪玩的小虎子
  ];
  const ids = ['tj_book', 'tj_copy', 'tj_beast', 'hide', 'fang', 'bandit', 'horn', 'gold', 'spider', 'elite', 'r375_qin', 'r375_yun', 'r375_yan', 'r496_chen', 'r496_song'];
  const add = () => { for (const id of ids) { const q = (window.SQ_DEFS || []).find(x => x.id === id) || (window.R375_QS || []).find(x => x.id === id);
    const t = q && q.done && q.done[0] && q.done[0][1]; if (t && !FIN.some(f => f[3] === id)) FIN.push([new RegExp('^' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').slice(0, 40)), id === 'fang' ? 'case_jiushi' : 'case_jiean', 45, id]); } };
  setTimeout(add, 0); setTimeout(add, 3000);
  let timer = null, mine = null;
  say = (orig => function (who, text) {
    try { const t = String(text || ''); for (const [re, k, sec] of FIN) if (re.test(t)) { if (mine !== k) { R227.mood(k); mine = k; }
      clearTimeout(timer); timer = setTimeout(() => { try { R227.mood(null); } catch (e) {} mine = null; }, sec * 1000); break; } } catch (e) {}
    return orig.apply(this, arguments);
  })(say);
})();

// ---- 收尾配音（R227 那套：说话人 + 台词开头几个字 → r227/vo/<id>.mp3）----
// 11-30 晚：同心剑穗结尾——裴昭、沈知微（小云雀 Seed Audio 1.5，各一个新音色，一人连说一条再切开，逐句语音识别核过）
(function () {
  const add = () => { const R = window.R227VO; if (!R || R._r530) return !!R; R._r530 = 1;
    R.V.push(['裴昭', '知微醒醒', 'pz_1'], ['裴昭', '听见了就好', 'pz_2'], ['裴昭', '叶道友救命之恩', 'pz_3'],
      ['沈知微', '阿昭', 'zw_1'], ['沈知微', '我知道师尊已经兵解', 'zw_2'], ['沈知微', '你一直在外头唤我', 'zw_3'], ['沈知微', '多谢几位道友', 'zw_4']); return true; };
  if (!add()) { const t = setInterval(() => { if (add()) clearInterval(t); }, 500); }
})();
// 11-30 晚第二批：东厢朝南（百草轩掌柜）、迟了一刻的灯（司灯老人）、三十年的桂花酿（客栈掌柜、阿蘅）。
//   台词有几处被润色表 / 后来的改写换过字，开头不一样的两种都登记上。
(function () {
  const add = () => { const R = window.R227VO; if (!R || R._r530b) return !!R; R._r530b = 1;
    R.V.push(['百草轩掌柜', '少侠你怎么找到这儿来了', 'bc_1'], ['百草轩掌柜', '他没给谁用', 'bc_2'], ['百草轩掌柜', '傻子', 'bc_3'], ['百草轩掌柜', '少侠玄天城中秋冷不冷', 'bc_4'],
      ['百草轩掌柜', '那我把围巾带上', 'bc_5'], ['百草轩掌柜', '少侠先别告诉师兄', 'bc_6'], ['百草轩掌柜', '就失落一个晚上', 'bc_7'], ['百草轩掌柜', '后山的药比镇上的好', 'bc_8'],
      ['司灯老人', '门外那盏灯老朽换了新芯', 'sd_1'], ['司灯老人', '那盏灯老朽换了新芯', 'sd_1'], ['司灯老人', '灯会迟', 'sd_2'],
      ['客栈掌柜', '你爹', 'kz_1'], ['客栈掌柜', '老桂封坛那年', 'kz_2'], ['客栈掌柜', '坟前那一坛不算偷', 'kz_3'], ['客栈掌柜', '那一坛不算偷', 'kz_3'],
      ['客栈掌柜', '柴房那两坛', 'kz_4'], ['客栈掌柜', '剩下两坛今晚照开', 'kz_4'],
      ['弹琵琶的姑娘', '我爹叫老桂', 'ah_1'], ['弹琵琶的姑娘', '老桂三十年前', 'ah_1'], ['弹琵琶的姑娘', '多谢掌柜', 'ah_2']); return true; };
  if (!add()) { const t = setInterval(() => { if (add()) clearInterval(t); }, 500); }
})();
