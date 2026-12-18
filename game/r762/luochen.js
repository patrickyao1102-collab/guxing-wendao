// R762 常规战斗。轮值和镜罩只在本场存活，旧存档无需迁移。
(()=>{
'use strict';
const arts=window.R762Art, spells=ALLY2_SKILLS.luochen,acts=ALLY2_ACT.luochen;
const tune={step:50,same:1.3,reverse:.6,heal:.05,pet:.12,rewind:25,wardTurns:2};
const image=file=>{const a=new Image();a.src='r762/'+file;return a};
const base=image('base.png'),pin=image('pin.png');
const flashes=['night','day'].map(s=>Array.from({length:16},(_,i)=>image(s+i+'.png')));
const now=()=>performance.now(),clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const lc=u=>u?.ally==='luochen';
const sessions=new WeakMap();
const isDivine=u=>lc(u)||u?.key==='b_luochen'||u?.key==='e_luochen_spar';
const ready=Promise.allSettled([base,pin,...flashes.flat()].map(a=>a.decode()));
function shout(k){window.R763?.cue(k)}
const locks=new WeakSet();
function prepare(L){
 if(!isDivine(L)||locks.has(L))return;
 for(const k of ['mp','maxmp'])Object.defineProperty(L,k,{configurable:true,enumerable:true,get:()=>0,set(){}});
 locks.add(L)
}
function immune(t,opts){
 return isDivine(t)&&(battle?.curSk==='tunshi'||opts?.skill==='tunshi'||opts?.tunshi||opts?.nayue)
}
function state(b){
 let s=sessions.get(b);if(s)return s;
 const L=b.heroes?.find(lc);if(!L)return null;
 prepare(L);
 s={L,value:0,from:0,at:-1e5,wards:new Map(),rings:new Map(),cache:new Map(),pending:new Map()};
 sessions.set(b,s);return s
}
const label=()=>{const v=state(battle)?.value||0;return v?(v>0?'昼 ':'夜 ')+Math.abs(v):'昼夜轮'};
function hud(u,x,y,w){
 const s=state(battle);if(!s)return;
 const p=clamp((now()-s.at)/380,0,1),v=s.from+(s.value-s.from)*p*p*(3-2*p);
 const dx=x+w*(.5-v*.003828125);
 ctx.save();
 if(base.naturalWidth)ctx.drawImage(base,x-2,y-1,w+4,10);
 if(pin.naturalWidth)ctx.drawImage(pin,dx-5,y-5,10,15);
 if(Math.abs(s.value)===100){
  const f=flashes[+(s.value>0)][Math.floor((now()-s.at-300)*.024)];
  if(f?.naturalWidth)ctx.drawImage(f,dx-27,y-10,54,27)
 }
 ctx.restore()
}
async function cast(u,sign,fn){
 const b=battle,s=state(b);if(!s)return fn();
 const same=sign*s.value===100,reverse=sign*s.value===-100;
 const power={mult:same?(sign>0?1.2:tune.same):reverse?tune.reverse:1,night:same&&sign<0,day:same&&sign>0};
 const prev=s.power;s.power=power;
 try{
  const result=await fn(power);
  if(battle!==b)return result;
  s.from=s.value;s.value=clamp(s.from+sign*tune.step,-100,100);s.at=now();
  if(power.day)for(const h of b.heroes)if(h.alive){
   if(window.R818){R818.fullDay(h,h.maxhp*tune.heal);continue}
   const add=Math.min(h.maxhp-h.hp,Math.round(h.maxhp*tune.heal));
   if(add>0){h.hp+=add;floatText(h.x,h.y-h.h-16,'+'+add,'#ffdf87',28)}
  }
  if(power.day)for(const pet of b.units)if(pet.alive&&(pet===u.contractPet||pet._contractOwner===u)){
   pet.shield=(pet.shield||0)+Math.round(pet.maxhp*tune.pet)
  }
  return result;
 }finally{s.power=prev}
}
const damage=dmgCalc;
dmgCalc=function(a,t,...args){
 if(immune(t))return {d:0,crit:false};
 const p=lc(a)&&battle&&sessions.get(battle)?.power;
 if(!p)return damage.apply(this,arguments);
 const hit=damage.call(this,a,t,...args);
 hit.d=Math.max(1,Math.round(hit.d*p.mult));return hit
};
const hurt=applyDamage;
function block(t,d){
 const s=battle&&sessions.get(battle),g=s?.wards.get(t);
 if(g&&t.alive&&d>0){
  g.hit=now();g.blocked++;
  const left=Math.round(d*(1-g.rate));
  floatText(t.x,t.y-t.h-25,'偏折','#cbefff',28);
  return left
 }
 return d
}
applyDamage=function(t,d,c,opts){
 if(immune(t,opts))return 0;
 const left=block(t,d);if(left!==d){if(!left)return 0;arguments[1]=left}
 const s=battle&&sessions.get(battle);
 if(s?.power?.night&&t?.side==='enemy'&&d>0&&t.alive){
  R854.interrupt(t)
 }
 return hurt.apply(this,arguments)
};
function fetchArt(s,name){
 if(s.pending.has(name))return s.pending.get(name);
 const ids=[...new Set(arts[name].flatMap(a=>a[3].filter(Boolean).map(v=>R762Rects[v[0]][0])))];
 let i=0;
 const work=async()=>{while(i<ids.length){
   const id=ids[i++],a=image('fx'+id+'.webp');try{await a.decode();s.cache.set(id,a)}catch(e){console.warn('R762',id,e)}
 }};
 const done=Promise.all(Array.from({length:8},work));s.pending.set(name,done);return done
}
const list=heroSkills;
heroSkills=function(){
 const out=list.apply(this,arguments);
 if(lc(battle?.P)){
  const secret=out.findIndex(it=>it.k==='wanyao');if(secret!==-1)out.splice(secret,1);
  const s=state(battle);fetchArt(s,'palm');fetchArt(s,'ward');
  for(const it of out){
   if(it.k==='riyue'){it.costLabel='怒气 100';continue}
   if(!spells[it.k])continue;
   it.tag=({jinwu:'单体',distortion:'护盾',zhouye:'群攻'})[it.k]||it.tag;
   const dir=it.k==='zhouye'?1:-1;
   it.costLabel=(dir>0?'昼':'夜')+' +'+tune.step;
   if(s.value*dir===-100)it.short='逆向 · 威能降至四分之一';
   if(s.value*dir===100)it.short=dir>0?'满昼 · 强化并回复全队':it.k==='distortion'?'满夜 · 偏折 65%':'满夜 · 忽防50%，可打断蓄力';
  }
 }
 return out
};
const update=updateBattle;
updateBattle=function(dt){
 const b=battle,s=b&&state(b),run=b?.state==='run';
 const r=update.apply(this,arguments);
 if(!s)return r;
 for(const [u,g]of s.wards)if(!u.alive||run&&b.state==='menu'&&b.active===u&&--g.turns<=0)s.wards.delete(u);
 for(const u of s.rings.keys())if(!u.alive||b.active===u)s.rings.delete(u);
 return r
};
// 全部坐标源自 R732 分层注册。角色、镜头和站位均由游戏持有。
function cel(s,tr,f,layer,x,y,k=1,alpha=1){
 if(tr[1]!==layer)return;
 const p=tr[3][f-tr[2]],r=p&&R762Rects[p[0]],im=r&&s.cache.get(r[0]);if(!im)return;
 ctx.globalAlpha=clamp(alpha*p[3],0,1);
 ctx.drawImage(im,r[1],r[2],r[3],r[4],x+p[1]*k,y+p[2]*k,r[5]*k,r[6]*k)
}
const draw=drawFx;
drawFx=function(layer=0){
 const result=draw.apply(this,arguments),s=battle&&sessions.get(battle);
 if(!s||layer>1)return result;
 const a=s.clip,L=s.L,t=now(),X=L.x+(L.ox||0),Y=L.y+(L.oy||0);
 ctx.save();ctx.globalCompositeOperation='lighter';
 if(a){
  const {target:u,f,name}=a;
  for(const tr of arts[name]){
   const id=tr[0];
   if(name==='ward'&&!/^(ivory|palm)/.test(id)||id==='倒转纹状态')continue;
   if(/^(lens|source-echo|caster-reflect|palm-pearl)/.test(id)){
    cel(s,tr,f,layer,X-1129,Y-(name==='ward'?627:620));continue
   }
   if(id==='launch'||id==='silver-link'||id.startsWith('ivory')){
    const sx=X-42,sy=Y-159,dx=u.x+(name==='ward'?80:0),dy=u.y-(name==='ward'?146:109);
    ctx.save();ctx.translate(sx,sy);ctx.rotate(Math.atan2(sy-dy,sx-dx)+(name==='ward'?0:.067));
    ctx.scale(Math.hypot(sx-dx,sy-dy)/(name==='ward'?192:657),1);
    cel(s,tr,f,layer,-1087,-463,1,name==='ward'?.8:1);ctx.restore();continue
   }
   const k=Math.min(1,Math.max(.52,u.x/207),(720-u.y+74)/131);
   cel(s,tr,f,layer,u.x-430*k,u.y-612*k,k)
  }
 }
 for(const [u,at]of s.rings){
  const f=Math.floor((t-at)*.024)-4;if(f<0)continue;
  const tr=arts.palm.find(tr=>tr[0]==='倒转纹状态');
  cel(s,tr,f<39?f:16+f%20,layer,u.x-430,u.y-612)
 }
 for(const [u,g] of s.wards){
  const age=Math.floor((t-g.at)*.024),hit=Math.floor((t-g.hit)*.024);
  const k=Math.min(clamp((u.h||225)/226,.72,1.13),(1274-u.x)/158),x=u.x+(u.ox||0)-818*k,y=u.y+(u.oy||0)-605*k;
  for(const tr of arts.ward){
   if(/^(ivory|palm)/.test(tr[0]))continue;
   const impact=!tr[0].startsWith('shield-')||tr[0]==='shield-impact-bend';
   if(impact&&(hit<0||hit>14))continue;
   // 只在真正受击时播放折光，常驻段往返取样，避免重复播放来袭演示。
   const f=impact?46+hit:age<11?14+age:25+Math.abs(((age-11+15)%30)-15);
   cel(s,tr,f,layer,x,y,k,layer===1&&!impact?.82:1)
  }
 }
 ctx.restore();return result
};
async function animate(name,L,target,power){
 const b=battle,s=state(b);if(!target?.alive)return;
 await Promise.race([fetchArt(s,name),sleep(5000)]);
 if(battle!==b||!target.alive)return;
 const palm=name==='palm',clip=s.clip={name,target,f:0},old=L.pose;
 L.pose='cast';shout(palm?'jinwu':'distortion');skillBanner(palm?'时空掌':'时空扭曲','#d4efff');
 const start=now();let landed=false;
 try{
  while(battle===b&&b.state!=='end'){
   clip.f=Math.floor((now()-start)*.024);
   if(!landed&&clip.f>=(palm?30:14)){
    landed=true;
    if(palm){
     const {d,crit}=dmgCalc(L,target,2,.2);
     applyDamage(target,d,crit,{pierce:true});
     if(target.alive){
      const drop=tune.rewind;
      R854.delay(target,drop);s.rings.set(target,now());
      floatText(target.x,target.y-target.h-40,power.night?'打断':'倒转 −'+drop,'#bceaff',26)
     }
    }else{
     s.wards.set(target,{at:now(),hit:-Infinity,blocked:0,rate:power.night?.65:power.mult<1?.30:.55,turns:tune.wardTurns});
    }
   }
   if(clip.f>=(palm?84:42))break;
   await new Promise(requestAnimationFrame)
  }
 }finally{L.pose=old;s.clip=null}
}
spells.zhouye.desc='烛龙轰击全体四次，有几率定身一回合。满昼强化并为全队回复气血。';
spells.jinwu={name:'时空掌',cost:0,lv:0,desc:'击碎镜面，重创一名敌人，行动条倒退 25。满夜时忽防50%，可打断蓄力。'};
spells.distortion={name:'时空扭曲',cost:0,lv:0,desc:'为一名队友展开时空罩，偏折伤害，持续两回合。偏折55%，满夜65%，逆向30%。'};
acts.jinwu=(L,t)=>cast(L,-1,p=>animate('palm',L,t,p));
acts.distortion=L=>{
 const t=battle.__r681ally||L;delete battle.__r681ally;
 return cast(L,-1,p=>animate('ward',L,t,p))
};
for(const [k,dir]of [['zhouye',1],['shikong',-1]]){
 spells[k].cost=0;
 const act=acts[k];acts[k]=function(L,...args){return cast(L,dir,()=>act.call(this,L,...args))}
}
for(const sk of Object.values(spells))sk.cost=0;
window.R762={hud,label,cast,tune,state,isDivine,prepare,block,shout,ready};
})();
