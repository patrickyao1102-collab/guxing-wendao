// 只在万妖塔内临时接管任务栏。跨图、退塔、读档均保留原任务。
(()=>{
  const prefix='万妖塔一层 · ',inside=m=>/^(wyt_base|wyt_f1[abc])$/.test(m);
  const point=p=>[(p.c[0]+.5)*240,(p.c[1]+.5)*240-8];
  let target=null, stamp='';
  const reach=pt=>window.R779Reach(...pt);
  function goal(m){
    const s=TOWER.MAZE.ST(1),zone=m.slice(-1);
    const actor=(name,i=0)=>(world.actors||[]).filter(a=>a.npc?.name===name)[i];
    function talk(name,label,i=0){
      const a=actor(name,i);if(!a)return null;
      return {map:m,tower:true,label,actor:a,pt:[a.x,a.y+38]};
    }
    const walk=(pt,label)=>({map:m,tower:true,pt,label});
    if(m==='wyt_base')return talk('塔门','向北，走到塔门');
    const pads=R443.PADS[zone];
    if(zone!=='c'){
      const out=pads.find(p=>p.exit),next=zone==='a'?'中苑':'内苑';
      if(reach(point(out))<=1)return walk(point(out),'踏花纹阵去'+next);
      const pair=pads.filter(p=>p.to?.[0]===zone).find(p=>reach(point(p))<=1);
      return pair?walk(point(pair),zone==='a'?'外苑 · 寻月纹阵':'中苑 · 寻蝶纹阵'):walk(point(out),'寻找花纹阵');
    }
    if(S.flags.tw_clear_1)return walk([2520,872],'已通关 · 御台下回宗');
    if(s.gate)return talk('绛蘅','往御台迎战绛蘅');
    if(s.mech.filter(Boolean).length>=3){
      const gate=talk('花墙','禁制已散 · 推开花墙');
      if(gate&&window.R473I?.on())gate.pt[0]-=80;
      return gate;
    }
    const candidates=[0,1,2].filter(i=>!s.mech[i]).map(i=>talk('照魂灯','点照魂灯 '+s.mech.filter(Boolean).length+'/3',i)).filter(Boolean);
    const available=candidates.filter(g=>reach(g.pt)<4);
    const dist=g=>Math.hypot(world.player.x-g.pt[0],world.player.y-g.pt[1]);
    if(available.length)return available.sort((a,b)=>dist(a)-dist(b))[0];
    const p=pads.find(p=>p.g==='sword'&&reach(point(p))<=1);
    return p?walk(point(p),'走剑纹阵找余灯'):candidates[0];
  }
  function sync(force){
    const m=world.mapName,f=S.flags;
    if(!f||!S.started||!world.map?.T)return;
    if(!inside(m)){
      if('r779_return' in f){
        if((S.quest||'').startsWith(prefix))S.quest=f.r779_end?'':f.r779_return;
        delete f.r779_return;
      }
      stamp='';target=null;return;
    }
    const s=TOWER.MAZE.ST(1),key=[m,s.mech.join(),s.gate,f.tw_clear_1].join('/');
    if(force||stamp!==key){
      stamp=key;target=goal(m);
      if(!('r779_return'in f))f.r779_return=(S.quest||'').startsWith(prefix)?'':S.quest||'';
    }
    if(target&&S.quest!==prefix+target.label)S.quest=prefix+target.label;
  }
  QUEST_ROUTE.RULES.unshift([/^万妖塔一层 · /,()=>{sync(false);return target;}],
    [/找守剑长老挑战万妖塔/,()=>({map:'tj_front',pick:'守剑长老'})]);
  const enter=tileSetMap;
  tileSetMap=function(){const r=enter.apply(this,arguments);sync(true);return r;};
  setInterval(()=>{if(S.scene===drawMap&&!world.locked&&!battle)sync(false);},450);
  // 避开梦傀首的惊醒范围，只改任务寻路用的网格，保留手动挑战和实际碰撞。
  function quietRoute(T,p,x,y,find){
    const i=window.R473I, o=T.objs.find(a=>a.r443?.o?.id==='x_elite')?.r443.o;
    const pos=i?.on()&&(i.MG?.meta?.elite?.at||(o&&[o.bx,o.by]));
    if(!pos||i.ELITE.st!=='sleep'||TOWER.MAZE.ST(1).elite)return;
    const [ex,ey]=pos,cs=T.cs;
    if(Math.hypot(p.x-ex,p.y-ey)<305)return;
    const block=T.block.map(row=>row.slice());
    for(let r=0;r<T.rows;r++)for(let c=0;c<T.cols;c++)
      if(Math.hypot((c+.5)*cs-ex,(r+.5)*cs-ey)<340)block[r][c]=1;
    const safe={...T,block,_stand:null};
    const g=find(safe,p.x,p.y,x,y);
    if(g&&g.dist<=2)return {T:safe,g};
  }
  window.R779Tower={sync,quietRoute,get target(){return target;}};
})();
