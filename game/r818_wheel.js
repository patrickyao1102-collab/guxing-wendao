// R818 本命兵器。孔位独立保存在英雄快照；宝石仍走剑炉的原库存和词条。
(()=>{
'use strict';
const ID='w_zhouye818', LC='luochen', G=GEARFUSE;
const level=()=>Math.max(1,S.hero?.lv||1), slots=()=>Math.min(6,3+Math.floor((level()-1)/10));
const base=()=>{
 const l=level(),step=Math.floor(l/5);
 const {atk,baseHeal}=R844.stats(R844.stage(true),true);
 return {atk,baseHeal,
         break:14+step,tame:5+step,beastAtk:10+step*2,beastDef:10+step*2};
};
const wheel={name:'昼夜轮 +7',slot:'weapon',wtype:'wheel',wtypeWho:[LC],rk:3,lvReq:1,
 bound818:true,price:0,sell:0,desc:'洛尘本命兵器。昼夜流转，每次切换昼夜后首招伤害 ×1.35。'};
for(const k of Object.keys(base()))Object.defineProperty(wheel,k,{get:()=>base()[k]});
Object.defineProperty(wheel,'fx5',{get:()=>window.R831?.wheelFx()||{}});
Object.defineProperty(ITEM_DB,ID,{value:wheel});
const fist=id=>/^g7_quan_|^xb_quan_/.test(id)||ITEM_DB[id]?.wtype==='quan';
// 保留旧原型供读档反查，撤出所有五行格和名录。
for(const row of Object.values(GEAR6.GRID.weapon))for(const cell of Object.values(row||{})){
 if(Array.isArray(cell))for(let i=cell.length-1;i>=0;i--)if(fist(cell[i]))cell.splice(i,1);
}
for(const a of [R810.BASES,R810.LIST])for(let i=a.length-1;i>=0;i--){
 if(Array.isArray(a[i])?a[i][1]==='quan':fist(a[i]))a.splice(i,1);
}
for(const id of Object.keys(ITEM_DB))if(fist(id)){
 GEAR6.NO_FORGE[id]=1;
 Object.defineProperty(ITEM_DB,id,{enumerable:false});
}
const getter=()=>ID,seven=()=>7;
function lock(obj,k,get){
 if(Object.getOwnPropertyDescriptor(obj,k)?.get!==get)
  Object.defineProperty(obj,k,{enumerable:get===getter,configurable:true,get,set(){}});
}
const getEq=window.allyEqOf;
function bind(){
 const h=S.hero,e=getEq(LC);
 if(!h?.bag)return e;
 const old=e.weapon;
 if(old!==ID&&old)h.bag[old]=(h.bag[old]||0)+1;
 lock(e,'weapon',getter);
 lock(h.refine??={},ID,seven);
 delete h.bag[ID];
 return e;
}
function migrate(){
 const h=S.hero;if(!h?.bag)return;
 if(S.party?.includes(LC)||S.allyEq?.[LC])bind();
 // 旧拳甲封存，镶嵌物无损退还；不动其他人的穿戴。
 for(const id of Object.keys(h.bag))if(fist(id)&&h.bag[id]>0){
  const vault=h.r818Legacy??={};
  vault[id]=(vault[id]||0)+h.bag[id];
  delete h.bag[id];
  const jewels=h.gems?.[id];
  if(jewels){delete h.gems[id];for(const t of jewels)if(t)G.giveTok(t)}
 }
}
window.allyEqOf=k=>k===LC?bind():getEq(k);
const allowed=window.ALLY_EQ_OK,remove=R103_EQ.unequip;
window.ALLY_EQ_OK=function(id){
 if(S.menu?.who===LC&&ITEM_DB[id]?.slot==='weapon')return false;
 return id!==ID&&allowed.apply(this,arguments)
};
R103_EQ.unequip=function(slot){
 if(slot==='weapon'&&S.menu?.who===LC)return false;
 return remove.apply(this,arguments)
};
const stats=allyStats,wear=window.equipAlly,put=equipItem,ref=CRAFT.setRefine;
allyStats=function(k){if(k!==LC)return stats.apply(this,arguments);
 bind();
 const st=stats.apply(this,arguments),f=sum().fx;
 st.atk=Math.round((st.atk+(f.attack||0))*(1+(f.power||0)/100));
 return st};
window.equipAlly=function(k,id){
 if(id===ID||fist(id)||k===LC&&ITEM_DB[id]?.slot==='weapon'){toast('洛尘只用本命昼夜轮');return false}
 return wear.apply(this,arguments)
};
equipItem=function(id){if(id===ID||fist(id))return false;return put.apply(this,arguments)};
CRAFT.setRefine=function(id){if(id===ID)return {};return ref.apply(this,arguments)};
const wrap=(k,fn)=>{const old=G[k];G[k]=function(id,...args){return id===ID?fn(...args):old.apply(this,arguments)}};
wrap('gradeOf',()=>6);wrap('refLv',seven);wrap('socksOf',slots);wrap('split',getter);
const gems=()=>Array.from({length:slots()},(_,i)=>S.hero.r818Gems?.[i]||null);
wrap('gemsOf',gems);

const names={attack:'攻击',power:'攻击',heal:'治疗强度',drain:'吸血',penFlat:'穿透',cost:'耗灵',break:'破防',shield:'治疗附盾',crit:'暴击',healCrit:'治疗暴击'};
const pretty=(k,v)=>names[k]+(k==='cost'?'−':'+')+(+v.toFixed(2))+(k==='penFlat'?'点':k==='attack'?'':'%');
// 天生归属决定常驻词条。对面轮转时，保留原词条并得到另一种转效。
function convert(t){
 if(!t||G.blockedOrb(t,'weapon'))return null;
 // R823 单色灵珠直接读取剑炉属性。五行灵珠常驻，固定宝石、珍料继续使用下方原换算。
 if(t==='wx')return {t,id:G.WXG,kind:'power',side:'fixed',fixed:['power',G.WXG_V.atkP]};
 const o=G.orb(t);
 if(o){
  const v=o.v, id=G.tokItem(t);
  switch(o.el){
   case 'jin':return {t,id,kind:'break',side:'night',night:['break',v],day:['shield',v]};
   case 'huo':return {t,id,kind:'attack',side:'night',night:['attack',1.5*v],day:['heal',v]};
   case 'shui':return {t,id,kind:'life',side:'day',day:['heal',1.5*v],night:['drain',v/2]};
   case 'mu':return {t,id,kind:'drain',side:'day',day:['drain',v],night:['break',2*v]};
  }
 }
 const mat=t.startsWith('m:'),key=mat?t.split(':')[2]:t.replace(/\d+$/,'');
 const fix=G.FIXG[key],lv=Math.min(5,+(t.match(/\d+$/)?.[0]||1));
 const val=mat?+t.split(':')[3]:fix?fix[3][lv-1]:0;
 if(!(val>0))return null;
 if(key==='pj'||key==='penFlat')return {t,id:G.tokItem(t),side:'night',kind:key,night:[key==='pj'?'break':key,val],day:['heal',val]};
 let v=val,kind,side,day,night;
 if(/^(crit|cd|baoji)$/.test(key)){kind='crit';if(key==='cd')v/=3}
 else if(/^(shui|mpF|hlP|mpRegen|el_shui|res_shui)$/.test(key)){kind='water';if(key==='mpF')v/=5}
 else if(/^(tu|yin|silver|guard|def[bcd]?|defF|defP|res_\w+|el_tu|fz|dx)$/.test(key))kind='guard';
 else if(/^(mu|hp[bcd]?|hpF|hpP|heal|regen|el_mu)$/.test(key)){kind='life';if(fix||key==='hpF')v=Math.ceil(v/6)}
 else if(/^(jin|huo|atk[bcd]?|atkF|atkP|el_jin|el_huo|pj|xx|ke)$/.test(key))kind='attack';
 else return null;
 side=['crit','attack'].includes(kind)?'night':'day';
 switch(kind){
  case 'crit':night=['crit',1.5*v];day=['healCrit',v];break;
  case 'water':night=['break',Math.min(8,v)];day=['cost',v];break;
  case 'guard':night=['break',Math.min(8,Math.round(v))];day=['shield',v];break;
  case 'life':night=['drain',v/2];day=['heal',1.5*v];break;
  case 'attack':night=[fix||key==='atkF'?'attack':'power',1.5*v];day=['heal',v];break;
 }
 return {t,side,night,day,kind,id:G.tokItem(t)};
}
const inventory=(showBlocked=false)=>G.invList().map(q=>({...q,e:convert(q.tok),
 blocked:G.blockedOrb(q.tok,'weapon')})).filter(q=>q.e||showBlocked&&q.blocked);
const info=G.tokInfo;
G.tokInfo=function(t,id){
 const q=info(t,id);
 if(id===ID&&G.orb(t)){
  const e=convert(t);
  if(e)q.eff=q.short=(e.side==='night'?'月华':'日辉')+' '+pretty(...e[e.side]);
 }
 return q;
};
function socket(i,t){
 if(!Number.isInteger(i)||i<0||i>=slots()||battle||t!==null&&typeof t!=='string')return false;
 if(G.blockedOrb(t,'weapon')){toast(G.GEM_NOTICE.weapon);return false}
 const a=S.hero.r818Gems??=[],prev=a[i];
 if(t==='wx'&&a.some((g,j)=>j!==i&&g===t)){toast('每件武器只能镶一颗五行灵珠');return false}
 if((prev||null)===t||t&&(!inventory().some(q=>q.tok===t)||!G.takeTok(t)))return false;
 a[i]=t||null;if(prev)G.giveTok(prev);return true;
}
function sum(side){
 const out={day:{},night:{},n:0,d:0,fx:{}};
 const add=(o,[k,v],m=1)=>o[k]=(o[k]||0)+v*m;
 for(const t of gems()){
  const e=convert(t);if(!e)continue;
  if(e.fixed){add(out.fx,e.fixed);continue}
  out[e.side==='night'?'n':'d']++;
  add(out[e.side],e[e.side]);
  for(const k of ['day','night']){
   const line=e[k];
   if(line[0]==='break'||line[0]==='penFlat')add(out.fx,line);
   else if(k===e.side||side===k)add(out.fx,line,k===side&&side===e.side?1.5:1);
  }
 }
 return out;
}
const images={};
for(const key of ['sun','moon','icon','frame']){
 const im=images[key]=new Image();im.src='r818/'+key+'.webp';
}
const gearColor=window.GEAR_COL;
window.GEAR_COL=(id,paper)=>id===ID?G.GRADES[6][paper?2:1]:gearColor(id,paper);
const icon=itemIcon;
itemIcon=function(id,x,y,r){
 if(id!==ID)return icon.apply(this,arguments);
 if(images.icon.naturalWidth)ctx.drawImage(images.icon,x-r,y-r,r*2,r*2)
};
G.refundBlockedGems(S.hero);
migrate();setInterval(migrate,1000);
window.R818={ID,LC,base,slots,bind,migrate,gems,socket,inventory,convert,sum,pretty,images};
})();
