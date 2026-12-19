// R779 大殿传功服务。只认在队弟子及其本门剑式，个人秘法由剑谱页独立处理。
(() => {
  const elder=TMAPS.tj_hall.npcs.find(n=>n.cx==='teaching_elder');
  const f=()=>S.flags||{};
  const classes={hero:['dianxing'],yunting:['dianxing','qunxing','shaxing'],linxue:['dianxing','qunxing','shaxing']};
  const name={hero:'叶孤星',yunting:'云霆',linxue:'林雪'};
  const students=()=>Object.keys(classes).filter(w=>w==='hero'||(S.party||[]).includes(w));
  function lesson(w,id) {
    if(!f().ch2_hall||!students().includes(w)||!classes[w].includes(id))return null;
    const node=SKT.nodeOf(w,id), info=SKT.info(w,node), c=SKT.canUp(w,id);
    const q=c?.q, free=q?.t===2 && !f().r779_lesson && ((w==='hero'&&id==='dianxing')||(w==='yunting'&&id==='qunxing'));
    const reason=!info.learned?info.why:!q?'已圆满':q.t>q.cap?q.capTxt:free?'初授免费':(c.ok?'消耗':'缺少')+q.label;
    return {title:node.short+' · '+(q?SKT.CN[q.t-1]+'→'+SKT.CN[q.t]+'重 · ':'')+reason,free,ok:q&&q.t<=q.cap&&(free||c.ok)};
  }
  async function teach(w,id){
    const a=lesson(w,id);
    if(!a?.ok)return false;
    if(!a.free)return SKT.upgrade(w,id);
    f().r779_lesson=1;
    (S.skillLv ||= {})[w+'.'+id]=2;
    playSnd('jingle_levelup');
    await showPanel('传功 · '+name[w],[SKT.nodeOf(w,id).short+'  一重 → 二重','!初授免费 · 未消耗剑诀']);
    return true;
  }
  // R1219 传功堂：长老原台词集中在这里，选项条和传功堂共用
  const ORIGIN='演武广场东口进集市，点左上角地图找典籍阁。剑诀·卷二首册一百二十灵石。';
  const HEAD=()=>f().r779_lesson?'以卷升重，免收灵石':'点星或群星，初授共享一次免费';
  let teaching=false;
  async function talk(){
    if(teaching)return true;
    if(!f().ch2_hall){await say('传功长老','大殿议事，弟子在集结处候命即可。');return true;}
    if(window.R1219CG?.on?.()){teaching=true;try{await R1219CG.open();return true;}finally{teaching=false;}}   // R1219：直接打开传功堂（?cg1219off 退回下面的选项条）
    teaching=true;
    try{
      const people=students();
      const pick=await choose('传功长老 · '+HEAD(),
        [...people.map(w=>name[w]+' · 天剑诀'),'问剑谱出处','告辞']);
      if(pick===people.length)await say('传功长老',ORIGIN);
      const w=people[pick]; if(!w)return true;
      const ids=classes[w],rows=ids.map(id=>lesson(w,id));
      const i=await choose(name[w]+' · 传功升重',[...rows.map(r=>r.title),'暂不修习']);
      if(!rows[i])return true;
      if(!rows[i].ok){await say('传功长老',rows[i].title);return true;}
      if(await choose(rows[i].title,['确认修习','再想想'])===0)await teach(w,ids[i]);
      return true;
    } finally {teaching=false;}
  }
  if(elder){
    elder.talk=talk;elder.random=false;elder.wander=false;
    elder.mark=()=>!!f().ch2_hall&&!f().r779_lesson;
  }
  window.R779School={talk,lesson,students,teach,classes,originLine:ORIGIN,headline:HEAD};

  // 天璇是群攻。用本次真实扣过血的目标集合追踪，限定孤星的下一次行动。
  const oldApply=applyDamage;
  applyDamage=function(t){
    const b=battle, hp=t?.hp, r=oldApply.apply(this,arguments);
    if(f().r779_double && b && b.active===b.main && b.curSk==='pojun' && t?.side==='enemy' && t.hp<hp)
      (b.r779_hits ||= new Set()).add(t);
    return r;
  };
  const oldDmg=dmgCalc;
  dmgCalc=function(att,def,mult=1,critRate){
    const b=battle, boost=b && b.main===att && b.active===att && b.curSk==='tanlang' && b.r779_marks?.has(def);
    const result=oldDmg.apply(this,arguments);
    if(boost && result.d>0){
      result.d=Math.round(result.d*1.12);
      if(!b.r779_flash){ b.r779_flash=true; floatText(att.x,att.y-att.h-36,'双星照 · 追魂 +12%','#ffe39c',30); }
    }
    return result;
  };
  const oldEnd=afterAct;
  afterAct=function(){
    const b=battle;
    if(b && b.active===b.main && f().r779_double){
      b.r779_marks=b.curSk==='pojun'?b.r779_hits:null;
      b.r779_hits=null;b.r779_flash=false;
      if(b.r779_marks?.size)toast('双星照 · 下一招追魂命中同一敌人，伤害 +12%',2400);
    }
    return oldEnd.apply(this,arguments);
  };
})();