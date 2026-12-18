// 一次施招共享同一份倍率，四击、群攻和本招的治疗均不会提前消耗流转。
(()=>{
'use strict';
const R=R818,{LC,base,sum,images}=R,actions=ALLY2_ACT[LC];
const face={zhouye:'day',wanyao:'day',jinwu:'night',shikong:'night',distortion:'night',liuguang785:'night'};
const states=new WeakMap(),lc=u=>u?.ally===LC;
function state(b){
 if(!b)return null;
 if(!states.has(b)){
  const L=b.heroes?.find(lc);if(!L)return null;
  const passive=sum().fx;
  states.set(b,{L,side:null,cast:null,fx:passive,passive});
 }
 return states.get(b)
}
function begin(b,L,k){
 const s=state(b),side=face[k]||s.side,changed=!!side&&!!s.side&&side!==s.side;
 s.side=side;s.fx=sum(side).fx;
 s.cast={k,m:changed?(GEAR5.activeFx(LC).eclipse847?1.5:1.35):1,healed:false,hits:0};
 return s
}
const heal=healUnit2;
function recover(s,u,hp,mp=0){
 if(!u?.alive||!(hp>0))return;
 const f=s.fx,crit=f.healCrit&&Math.random()*100<f.healCrit;
 const n=R831.scaled('luochen',hp,f)*(crit?1.5:1);
 heal(u,n,mp);
 if(f.shield){
  const add=Math.round(Math.min(n*f.shield/100,u.maxhp*.12));
  if(add)u.shield=(u.shield||0)+add;
 }
}
healUnit2=function(u,hp,mp,caster){
 const s=state(battle),a=caster||battle?.active||battle?.P;
 if(s?.cast&&battle.P===s.L&&u?.side==='hero')return recover(s,u,hp,mp);
 if(hp>0&&a?.side==='hero'&&u?.side==='hero')hp=R831.scaled(a,hp);
 return heal.call(this,u,hp,mp)
};
R.fullDay=(u,n)=>recover(state(battle),u,n);
R.factor=()=>state(battle)?.cast?.m||1;
const opposed=t=>/邪修|魔物|魔族|魔修|魔将|魔兵|魔尊|魔兽|心魔|天魔|恶魔|邪魔|魔头|xiexiu|xxboss|demon/i.test([t.name,t.key,t.race,t.kind,t.type].join(' '))||t.isDemon||t.isEvilCultivator;
const pet=(u,s)=>!window.GX_RELEASE&&!!u&&!!s&&(s.L.contractPet===u||u._contractOwner===s.L);
const calc=dmgCalc;
dmgCalc=function(a,t,m,c=.15){
 const s=state(battle);
 if(!s||a!==s.L){
  if(!pet(a,s)&&!pet(t,s))return calc.apply(this,arguments);
  const p=base();
  return calc.call(this,pet(a,s)?{...a,atk:a.atk*(1+p.beastAtk/100)}:a,
     pet(t,s)?{...t,def:t.def*(1+p.beastDef/100)}:t,m,c)
 }
 const f=s.fx,night=s.side==='night',p=base();
 const atk=a.atk;
 let hit;
 try{
  // 入场攻击已计常驻值，只补当面增量。
  const g=s.passive;
  a.atk=(atk/(1+(g.power||0)/100)+(f.attack||0)-(g.attack||0))*(1+(f.power||0)/100);
  hit=calc.call(this,a,t,m,c+(f.crit||0)/100)
 }finally{a.atk=atk}
 hit.d=Math.round(hit.d*(night?1.25:1)*(opposed(t)?1.2:1)*R854.switchFactor(a,s));
 if(s.cast)s.cast.target=t;
 return hit
};
const hurt=applyDamage;
applyDamage=function(t,d,c,opts){
 const b=battle,s=state(b),a=s?.cast;
 if(!a||!a.target||(a.target!==t&&a.target.key!==t.key)||!t.alive||t.side!=='enemy')return hurt.apply(this,arguments);
 a.target=null;
 const before=t.hp,r=hurt.apply(this,arguments),loss=before-t.hp;
 if(loss>0&&battle===b){
  a.hits++;
  if(s.fx.drain&&s.L.alive&&s.L.hp<s.L.maxhp)heal(s.L,loss*s.fx.drain/100);
  if(!a.healed&&s.side==='day'){
   a.healed=true;
   const u=b.heroes.filter(u=>u.alive&&u!==s.L&&u.hp<u.maxhp).sort((x,y)=>x.hp-y.hp)[0];
   if(u)recover(s,u,s.L.atk*.35+allyStats(LC).maxmp*.10);
  }
 }
 return r
};
for(const [k,act] of Object.entries(actions)){
 if(typeof act!=='function')continue;
 actions[k]=async function(L,...args){
  const b=battle,prev=state(b);
  if(!lc(L)||!prev||prev.cast||L!==prev.L)return act.apply(this,arguments);
  const s=begin(b,L,k);
  try{
   const r=await act.apply(this,arguments);
   if(k==='liuguang785'&&s.cast.m>1)for(const u of b.heroes)if(u._r785Flow)u._r785Flow=s.cast.m;
   return r
  }finally{s.cast=null}
 }
}
// 无灵力消耗的原招保持零耗；有灵耗的招式按出招方向结算。
for(const [k,skill] of Object.entries(ALLY2_SKILLS[LC])){
 const desc=Object.getOwnPropertyDescriptor(skill,'cost');
 if(!desc?.configurable||typeof desc.value!=='number')continue;
 let raw=desc.value;
 Object.defineProperty(skill,'cost',{configurable:true,enumerable:true,set:v=>{raw=v},get(){
  if(!raw||!lc(battle?.P))return raw;
  const fx=sum(face[k]||state(battle)?.side).fx;
  return Math.max(0,Math.round(raw*(1-(fx.cost||0)/100)))
 }})
}
const list=heroSkills;
heroSkills=function(){
 const arr=list.apply(this,arguments);
 if(lc(battle?.P)){
  const s=state(battle);
  for(const item of arr){
   const dir=face[item.k];if(!dir)continue;
   if(s.side&&s.side!==dir)item.short=GEAR5.activeFx(LC).eclipse847?'蚀日 · 本招增伤 50%':'昼夜流转 · 本招增伤 35%';
  }
 }
 return arr
};
// 日月轮转由专用演出直接调 perform，绕过常规动作表。
// 时空错乱的独立菜单只在演出真正开始时切换，取消读条不会消耗流转。
window.addEventListener('codex-shikong',e=>{
 const s=state(battle);if(!s)return;
 const ev=e.detail?.event;
 if(ev==='start'&&!s.cast&&battle.P===s.L){
  begin(battle,s.L,'shikong');s.cast.external=true;
 }else if(s.cast?.external&&(ev==='finish'||ev==='cancel'))s.cast=null
});
const dispatch=doHeroAction;
doHeroAction=async function(k){
 const b=battle,s=k==='riyue'&&state(b);
 if(!s||b.P!==s.L||s.cast)return dispatch.apply(this,arguments);
 begin(b,s.L,k);
 try{return await dispatch.apply(this,arguments)}finally{s.cast=null}
};
const hud=drawBattleHud;
drawBattleHud=function(){
 const r=hud.apply(this,arguments),s=state(battle);
 if(!s||!s.L.alive||!s.side)return r;
 const day=s.side==='day',im=images[day?'sun':'moon'],double=s.cast?.m>1;
 const x=18,y=145;
 ctx.save();
 ctx.fillStyle='#150d0bd9';ctx.fillRect(x,y,double?217:146,44);
 ctx.strokeStyle=day?'#ffe1a0':'#b494db';ctx.strokeRect(x+.5,y+.5,double?216:145,43);
 if(im.naturalWidth)ctx.drawImage(im,x+3,y-1,47,47);
 ctx.textAlign='left';ctx.textBaseline='middle';ctx.font='bold 18px '+FONT;
 ctx.fillStyle=day?'#ffe7af':'#e3c8ff';
 ctx.fillText((day?'昼轮':'夜轮')+(double?'  昼夜流转 ×'+s.cast.m:day?'  日辉':'  月华'),x+53,y+23);
 ctx.restore();return r
};
R.battle=state;
})();
