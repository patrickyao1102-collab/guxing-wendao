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
