// R855 · 彼岸花海。只改本层地图产生的遭遇，不改共用 MOB_DB 或首领的召唤模板。
window.R855 = (() => {
  const zones = {
    a: { lvR:[13,14], foes:{
      tw_huayan: [950,158,16,18,'mu'],
      tw_xuedie: [855,162,13,20,'huo']
    }},
    b: { lvR:[15,16], resist:.45, foes:{
      tw_shini:  [1380,174,55,16,'tu'],
      tw_huayan: [1220,168,42,19,'mu']
    }},
    c: { lvR:[17,18], foes:{
      tw_mengkui:[1760,211,38,21,'mu']
    }}
  };
  function tune(z, e, type, lv, tier) {
    const zone = zones[z]; if (!zone) return e;
    // 地图上残留的旧怪种也按本苑第一种怪的数值走，避免开战时报错卡住。
    const [hp,atk,def,spd,wx] = zone.foes[type] || Object.values(zone.foes)[0];
    const scale = 1 + .04 * (lv - zone.lvR[0]);
    e.hp = e.maxhp = Math.round(hp * scale * (tier === 'purple' ? 1.6 : tier === 'gold' ? .8 : 1));
    e.atk = Math.round(atk * scale * (tier === 'purple' ? 1.2 : 1));
    e.def = def; e.spd = spd; e._wx = wx; e.lv = lv;
    if (zone.resist) e.r855Resist = zone.resist;
    return e;
  }
  function group(z, types) {
    return types.map(type => {
      const lv = zones[z].lvR[0], e = tune(z, makeEnemy(type), type, lv);
      e._type = type; e.name += ' Lv' + lv;
      return e;
    });
  }
  // Gemini 填写第三列。空串不弹框，不给角色编临时台词。
  const lines = {
    invite: [['01','云霆',''],['02','叶孤星','']],
    ambush: [['03','叶孤星',''],['04','云霆','']],
    first: [['10','叶孤星',''],['11','云霆','']],
    lost: [['05','守剑长老',''],['06','叶孤星','']],
    won: [['07','云霆','']],
    leave: [['08','云霆',''],['09','叶孤星','']]
  };
  async function speak(key) {
    for (const [,who,text] of lines[key]) if (text.trim()) await say(who,text);
  }
  const quest = '演武广场 · 找守剑长老挑战万妖塔（首试）';
  const depart = '从演武广场南边山门出发（东口可补给）';
  function eligible() {
    const f = S.flags;
    return f.ch2_hall && f.ch2_liuyun && f.ch2_pill && !f.ch2_depart && !f.ch3_report &&
      !f.ch4 && !f.r779_end && !f.tw_clear_1 && !f.r855Trial && !f.r536_f1intel &&
      !TOWER.MAZE.ST(1).seen && S.party?.length === 1 && S.party[0] === 'yunting';
  }
  async function invite() {
    if (!eligible()) return;
    await speak('invite');
    if (await choose('下山前 · 悬剑台试炼', ['先去万妖塔试身手','直接准备下山']) === 0) S.quest = quest;
  }
  function resume() { if (S.quest === quest) S.quest = depart; }
  async function intel() {
    await showPanel('万妖塔 · 第一层 · 彼岸花海', [
      '!外苑 13–14 级　中苑 15–16 级　内苑 17–18 级',
      '外苑 · 木花魇、火血蝶魂，出手快，先集火一只。',
      '中苑 · 土狻猊守泉，花妖抗控，宜用木克土。',
      '内苑 · 木梦傀与梦仆，气血厚，攻势凶。',
      '绛蘅属木。金克木，火次克木。',
      '建议三人 19 级、凝丹紫装再战绛蘅。'
    ]);
  }
  // 首试两段：先一只花魇，两人拼尽全力勉强拿下；再被花魇、血蝶魂围上，几招就倒，被送出塔。
  // 输了不算全灭结局：回到悬剑台、气血留一半、任务恢复下山。
  async function fight(title, types) {
    world.path = world.walkTarget = null;
    await fadeOut(200);
    const pr = startBattle({ title, bg:'bg_tw1', enemies:group('a',types), tower:1, flee:false, exp:60, gold:30 });
    await fadeIn(240);
    const won = await pr === true;
    S.scene = drawMap; world.locked = true;
    return won;
  }
  async function trial() {
    const f = S.flags;
    f.r536_f1intel = 1;
    await intel();
    await sleep(800);
    await speak('ambush');
    let won = await fight('彼岸花海 · 外苑初试', ['tw_huayan']);
    if (won) {
      partyRevive(.35);
      await speak('first');
      won = await fight('彼岸花海 · 外苑 · 围攻', ['tw_huayan','tw_xuedie','tw_xuedie']);
    }
    partyRevive(.5);
    f.r855Trial = won ? 'won' : 'lost';
    const [map,c,r] = R502.HOME;
    await goMap(map,c,r,'up');
    world.locked = true;
    resume();
    await speak(f.r855Trial);
    await speak('leave');
    world.locked = false;
    toast(won ? '外苑初试告捷，先下山历练' : '修为不足，日后再来', 4800);
  }
  return {zones,tune,group,lines,invite,resume,eligible,intel,trial};
})();
