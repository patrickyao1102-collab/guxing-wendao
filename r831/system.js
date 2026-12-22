// R831 治疗强度与 R835 炼器属性石
(()=>{
'use strict';
const G=GEARFUSE, K=R394.K, ui=K.UI, wheel=R818.ID, hero=()=>S.hero;
const music='shenle', lc='luochen', slots=GEAR5.SLOTS;
function profile(id){
  const v=ITEM_DB[id]?.baseHeal;
  return v?{baseHeal:v}:null;
}
const main=profile;
const owner=a=>typeof a==='string'?a:a?.ally||'hero';
function strength(a,fx){
  const who=owner(a);
  let v=100*(GEAR5.activeFx(who).heal||0);
  if(who===lc)v+=(fx||R818.battle(battle)?.fx||R818.sum().fx).heal||0;
  return +v.toFixed(6);
}
function flatHeal(a){
  const who=owner(a);
  if(who===lc)return R818.base().baseHeal;
  return ITEM_DB[GEAR5.eqOf(who)?.weapon]?.baseHeal||0;
}
const scaled=(a,n,fx)=>n>0?(n+flatHeal(a))*(1+strength(a,fx)/100):n;
const amount=(a,u,n)=>Math.min(Math.max(0,u.maxhp-u.hp),Math.round(scaled(a,n)));
const rates={qxq:.30,jiuyinhe:.16,r681hh:.30,ult:.15,r681wl:.6};
function base(key,u,tier){
  const t=['qxq','jiuyinhe'].includes(key)?Math.min(5,Math.max(1,tier||SKILL_TIER(music,key)||1)):1;
  return Math.round(u.maxhp*(window.R854?.val?.(music,key,t)/100||rates[key]));
}
const gain=(a,u,key)=>amount(a,u,base(key,u));
// 说明只列未加成的整数。队员气血上限不一时列出当前队伍的基础区间。
function preview(key,tier){
  if(key==='qxq' && battle?.heroes){
    const target=battle.heroes.filter(u=>u.alive).sort((a,b)=>a.hp/a.maxhp-b.hp/b.maxhp)[0];
    if(target)return String(base(key,target,tier)+flatHeal(music));
  }
  const list=battle?.heroes?.length?battle.heroes:[hero(),...(S.lineup?.length?S.lineup:(S.party||[]).slice(0,2)).map(k=>allyStats(k))];
  const values=list.filter(u=>u?.maxhp>0).map(u=>base(key,u,tier)+flatHeal(music));
  const lo=Math.min(...values),hi=Math.max(...values);
  return !values.length?'—':lo===hi?String(lo):lo+'～'+hi;
}
const detail={qxq:'治疗气血比例最低者并解除异常',jiuyinhe:'治疗全队并回复怒气，自身回怒减半',ult:'攻击全体敌人并治疗全队',
  r681hh:'救起一名倒地队友，每场限一次',r681wl:'存活队友治疗60%、回灵50%，解除异常'};
function description(key){return detail[key]+'。基础治疗 '+preview(key)+'，受治疗强度加成。'}
Object.defineProperty(SKT.nodeOf(music,'ult'),'desc',{configurable:true,get:()=>description('ult')});
const book=window.MIZHUAN_LIST;
if(book)window.MIZHUAN_LIST=function(){
  const list=book.apply(this,arguments);
  if(battle?.P?.ally===music)for(const q of list)if(rates[q.k])q.desc=description(q.k);
  return list;
};

// 新石将来源阶写入同一个库存键。旧石缺少来源，继续使用原石值。
const rawLine=l=>l.split('@')[0], sourceTier=l=>Number(l.split('@')[1])||0;
const lineText=l=>CRAFT.lineText(rawLine(l)).replace('会心','暴击');
// R835 · 属性石逐颗保存原始键和值。读档、回购、穿戴共用同一份装备记录。
const stone='f_attr835', redo=G.FUSE.REDO, superRedo=G.FUSE.SUPER, icons=Object.create(null);
const special=l=>G.SUB2[CRAFT.parse(rawLine(l))[0]]?.[2]==='S';
const inventory=()=>hero()?.stones835||[];
// R1219JY 经验符石（作者 12-19）：兵器上的「经验加成」提炼出来不叫属性石，叫经验符石；和属性石同存一份清单（stones835），行囊里分两样显示。
const jyfu='f_jyfu', isJy=l=>CRAFT.parse(rawLine(String(l||'')))[0]==='jy', jyVal=l=>CRAFT.parse(rawLine(l))[1];
const iconOf=l=>isJy(l)?jyfu:stone;
function syncStones(h){
  const all=h.stones835||[],n=all.filter(l=>!isJy(l)).length,j=all.length-n;
  if(n)h.bag[stone]=n;else delete h.bag[stone];
  if(j)h.bag[jyfu]=j;else delete h.bag[jyfu];
}
function migrate(h=hero()){
  if(!h?.bag)return;
  window.R854?.migrate?.(h);
  function refund(list){
    if(list?.length)h.stones835=(h.stones835||[]).concat(list);
  }
  refund(h.seals831);refund(h.wheelMarks831);
  delete h.seals831;delete h.wheelMarks831;delete h.bag.r831_seal;
  for(const table of [h.fg,h.gu])for(const r of Object.values(table||{})){
    delete r.ly;
    refund(r.marks831);delete r.marks831;
    if(r.s?.length>5)refund(r.s.splice(5));
    if(r.k>3)r.k=3;
  }
  // 超级轮回石可能正停在二选一。保留原始对比签名的其余字段，防止读档误丢选择。
  const pending=h.choice835;
  if(pending){
    for(const r of [pending.before,pending.original,pending.choice]){
      if(r){delete r.ly;delete r.newLy;}
    }
    try{
      const stamp=JSON.parse(pending.signature);
      delete stamp[0].ly;
      pending.signature=JSON.stringify(stamp);
    }catch(e){ /* 无效签名由 restoreChoice 按原规则处理。 */ }
  }
  syncStones(h);
}
function loadRefine(h){
  if(!h?.equip)return;
  // 读档顺序先 hero 后 flags。R467 之前的存档由 convertSave 一次性换算。
  queueMicrotask(()=>{
    if(h!==hero())return;
    // 仅清星痕剑教学保存的装备快照，保留同名的落云岭剧情进度。
    if(S.flags?.r499?.orig)delete S.flags.r499.orig.ly;
    R844.migrate(h);
    if(S.flags?.gf467&&!h.refined841)REFINE_WRAP.migrate841(h);
    REFINE_WRAP.migrate67?.(h);
    G.heroSync();
  });
}
const descriptor=Object.getOwnPropertyDescriptor(S,'hero');
if(descriptor?.set&&descriptor.configurable){
  Object.defineProperty(S,'hero',Object.assign({},descriptor,{set(h){
    migrate(h);G.forgetResult();descriptor.set.call(this,h);loadRefine(h);
  }}));
}
migrate();loadRefine(hero());
ITEM_DB[stone]={name:'属性石',price:0,sell:0,rare:1,get desc(){
  const lines=Array.from(new Set(inventory().filter(l=>!isJy(l)))).slice(0,3).map(lineText);
  return lines.join('、')+'。剑炉「合成」中升级已有同类副属性，特殊属性可整条转贴。';
}};
ITEM_DB[jyfu]={name:'经验符石',price:0,sell:0,rare:1,get desc(){
  const v=inventory().filter(isJy).map(jyVal).sort((a,b)=>b-a);
  return (v.length?'现有：'+v.map(x=>'经验加成 +'+x+'%').join('、')+'。':'')+'从兵器的「经验加成」提炼而来（剑炉「回炉」→ 提炼属性石，原兵器销毁）。在剑炉「合成」→ 使用属性石里贴到另一件兵器上：有空位就新添一条，满五条时点选一条覆盖。只能用在兵器上，每条最高 +20%。';
}};
ITEM_DB[redo]={name:'轮回石',price:0,sell:0,rare:1,desc:'合成后用原材料重来，必须接受新结果。两种轮回石每炉共限一颗。打怪或开宝箱可得。'};
ITEM_DB[superRedo]={name:'超级轮回石',price:0,sell:0,rare:1,desc:'合成后用原材料重来，新旧结果二选一。两种轮回石每炉共限一颗。仅首领和隐藏宝箱可得。'};
for(const [id,url] of [[jyfu,'r1219jy/fushi.webp?v=1'],[stone,'r835/attribute.webp'],[redo,'r835/rebirth.webp?v=2'],[superRedo,'r835/supercycle.webp']]){
  const img=icons[id]=new Image();img.src=url;
}
const oldIcon=itemIcon,oldBook=window.R370_ICON;
itemIcon=function(id,x,y,r){
  if(!icons[id])return oldIcon.apply(this,arguments);
  const im=icons[id];if(im.naturalWidth)ctx.drawImage(im,x-r,y-r,r*2,r*2);
};
if(oldBook)window.R370_ICON=function(id){return icons[id]||oldBook.apply(this,arguments)};
// 走原掉落表和开箱提示，不复用装备、商店或材料的随机池。
for(const drops of new Set(Object.values(DROPS))){
  if(Array.isArray(drops)&&!drops.some(x=>x[0]===redo))drops.push([redo,.003]);
}
// 超级轮回石按首领战结算一次，避免随从数量改变掉率。
const finishBattle=endBattle;
endBattle=function(win){
  const b=battle;
  if(win===true)R844.award(b);
  if(win===true&&b?.cfg&&!b.rolled835&&(b.cfg.boss||b.cfg.yw||b.enemies?.some(e=>e.boss||e._trialG||e._yw))){
    b.rolled835=true;
    if(Math.random()<.002){
      addItem(superRedo,1);
      b.cfg.loot=(b.cfg.loot?b.cfg.loot+'、':'')+ITEM_DB[superRedo].name;
    }
  }
  return finishBattle.apply(this,arguments);
};
const hiddenReward=()=>Math.random()<.01?superRedo:null;
const interact=doInteract;
doInteract=function(hit){
  const ch=hit?.type==='chest'&&hit.ch;
  if(!ch||ch.opened||!Array.isArray(ch.items)||ch.items[0]?.[0]==='c_lingxi')
    return interact.apply(this,arguments);
  const items=ch.items;
  const hidden=ch.hidden||ch.secret||(ch._r392&&items[0]?.[0]==='m_wx_shui');
  const bonus=(hidden&&hiddenReward())||(Math.random()<.025?redo:null);
  if(!bonus)return interact.apply(this,arguments);
  ch.items=items.concat([[bonus,1]]);
  try{return interact.apply(this,arguments)}finally{ch.items=items}
};
// R841 只在成功从 +4 强化到 +5 时判定。转移、预设装备及已有领悟均不抽取。
const specialKeys=Object.keys(G.SUB2).filter(k=>G.SUB2[k][2]==='S');
const refine=CRAFT.setRefine;
CRAFT.setRefine=function(id,level,move){
  const previous=G.refLv(id);
  const delta=refine.apply(this,arguments);
  if(delta && id!==wheel){
    if(!move && previous<5 && level>=5){
      const r=G.recOf(id);
      // R1220：按部位分池领悟（兵器 先机/怒意/克制，饰品 定心/反震/回灵/聚财/悟性/寻宝；仙器必定），见 r1220jl/jl.js learn5
      const L5=window.R1220ATTR&&R1220ATTR.learn5;
      if(r && !r.refine841){
        const ln=L5?L5(id):(Math.random()<.20?(k=>k+':'+G.rollVal(k,G.tierOfId(id),.1,[0,1]))(specialKeys[Math.floor(Math.random()*specialKeys.length)]):null);
        if(ln){r.refine841=ln;delta.learned841=r.refine841;}
      }
    }
    if(hero()?.equip?.[ITEM_DB[id]?.slot]===id)G.heroSync();
  }
  return delta;
};
// 昼夜轮保留原有独立属性、孔位与绑定逻辑。旧界面读取的词印列表始终为空。
const marks=()=>[];
const nativeLines=G.linesOf;
G.linesOf=id=>id===wheel?(hero().wheel835||[]).slice():nativeLines(id);
function wheelFx(){
  const fx={};
  for(const ln of G.linesOf(wheel)){
    const [k,v]=CRAFT.parse(ln);
    fx[k]=(fx[k]||0)+(G.SUB2[k][1]==='%'?v/100:v);
  }
  return fx;
}
function choices(id){
  if(!id||!ITEM_DB[id]?.slot||!R813.salvage(id))return [];
  const out=G.linesOf(id);
  // 保留原生攻击来源，剔除强化与宝石对面板的加成。
  const rec=G.recOf(id),raw=ITEM_DB[rec?.b||id]?.atk||0;
  if(raw>0)out.push('atkF:'+Math.max(1,Math.round(raw*(rec?.m||1))));
  return Array.from(new Set(out));
}
function giveStone(line,t){
  const h=hero();
  (h.stones835??=[]).push(t?line+'@'+t:line);
  syncStones(h);
}
function extract(id,line){
  if(battle||!choices(id).includes(line))return false;
  const t=G.tierOfId(id);
  G.eat(id);
  giveStone(line,t);R813.reconcile();
  return true;
}
function previewStone(id,line,index){
  if(!id||!line)return {};
  const a=G.linesOf(id), [k,v0]=CRAFT.parse(rawLine(line)),t=sourceTier(line);
  const limit=t?G.valOf(k,t)?.[2]:v0;
  if(!G.SUB2[k]||!(limit>0))return {err:'无效属性石'};
  if(k==='jy'){
    const base=G.recOf?.(id)?.b||id;
    if((ITEM_DB[id]?.slot||ITEM_DB[base]?.slot)!=='weapon')return {err:'经验符石只能贴在兵器上。'};
    const v=Math.min(v0,20);
    if(Number.isInteger(index)&&a[index]){
      const [k1,v1]=CRAFT.parse(a[index]);
      if(k1==='jy'&&v1>=v)return {err:'这一条经验加成已不低于符石，不必覆盖。',index};
      return {index,from:a[index],next:'jy:'+v,jy:1};
    }
    if(a.length<5)return {next:'jy:'+v,add:true,jy:1};
    return {err:'属性已满：点选上方一条属性，经验符石会覆盖那一条。'};
  }
  {const sw=window.R1220ATTR&&R1220ATTR.stoneSlotErr(k,ITEM_DB[id]?.slot||ITEM_DB[G.recOf?.(id)?.b]?.slot);if(sw)return {err:sw+'。'};}   // R1220：特殊属性只能转移到同类部位
  if(special(line))return a.length>=5?{err:'属性已满，可先用剥灵砂腾出空位。'}:{next:k+':'+Math.min(v0,limit),add:true};
  const same=i=>a[i]&&CRAFT.parse(a[i])[0]===k;
  if(!same(index))index=a.findIndex((l,i)=>same(i)&&CRAFT.parse(l)[1]<limit);
  if(index<0)index=a.findIndex((l,i)=>same(i));
  if(index<0)return {err:'装备没有同类副属性，普通属性石不能新增属性。'};
  const v=CRAFT.parse(a[index])[1];
  if(v>=limit)return {err:'该属性已达到或超过这块石头的上限。',index};
  const step=G.SUB2[k][1]==='%'?1:Math.max(1,limit/8);
  return {index,from:a[index],next:k+':'+Math.min(limit,v+step)};
}
function imprint(id,who,line,index){
  const i=inventory().indexOf(line),sl=ITEM_DB[id]?.slot;
  if(battle||i<0||!sl)return false;
  if(who){
    if((who!=='hero'&&!S.party?.includes(who))||GEAR5.eqOf(who)[sl]!==id)return false;
  }else if(!K.have(id))return false;
  if(id===wheel&&who!==lc)return false;
  const plan=previewStone(id,line,index);
  if(!plan.next)return false;
  const target=G.split(id,who);
  const a=target===wheel?(hero().wheel835??=[]):G.recOf(target)?.s;
  if(!a)return false;
  if(plan.add)a.push(plan.next);
  else if(a[plan.index]===plan.from)a[plan.index]=plan.next;
  else return false;
  inventory().splice(i,1);syncStones(hero());
  R813.reconcile();G.heroSync();
  return target;
}
window.R831={main,profile,base,preview,description,scaled,strength,gain,amount,choices,extract,imprint,inventory,marks,wheelFx,lineText,reset};
window.R835={jyfu,isJy,stone,redo,superRedo,hiddenReward,previewStone,migrate,special,giveStone};
let page=null;
function reset(){page=null;G.forgetResult()}
window.R831.pageOpen=()=>!!page;
// 两个入口共用一张选择页。显示、点选、确认均按原装备编号和词条值复核。
const {D,T,C,BR,KAI,inR}=R386_KIT;
const rect=(x,y,w,h)=>({x,y,w,h}), back=rect(1061,141,140,43), go=rect(959,591,234,54);
const enterM=rect(548,596,186,54),enterF=rect(931,619,228,54);
const row=i=>rect(72,181+i*69,411,63), cell=i=>rect(547+i%2*330,365+Math.floor(i/2)*55,317,48);
const nav=(right,next)=>rect((right?1046:82)+(next?85:0),right?313:607,67,38);
function button(r,label,on,icon){
  K.btn(r,icon?'   '+label:label,on,18);
  if(icon)itemIcon(stone,r.x+29,r.y+r.h/2,20);
}
function rule(x,y,w){ctx.fillStyle='#ae985b66';ctx.fillRect(x,y,w,1)}
function list(apply){
  const out=[];
  if(apply)for(const who of ['hero',...(S.party||[])]){
    for(const id of Object.values(GEAR5.eqOf(who)))if(ITEM_DB[id]?.slot)out.push({id,who});
  }
  for(const id of Object.keys(hero().bag)){
    if(!K.have(id)||!ITEM_DB[id]?.slot)continue;
    if(apply||choices(id).length)out.push({id,who:null});
  }
  return out;
}
function data(){
  const q=page,all=list(q.apply),np=Math.max(1,Math.ceil(all.length/6));
  q.p=Math.min(q.p,np-1);
  const pick=all.find(e=>e.id===q.id&&e.who===q.who);
  const lines=q.apply?[...new Set(inventory())]:choices(pick?.id);
  const pages=Math.max(1,Math.ceil(lines.length/6));q.j=Math.min(q.j,pages-1);
  const plan=q.apply?previewStone(pick?.id,q.ln,q.index):{};
  return {all,np,pick,lines,pages,plan,ok:pick&&lines.includes(q.ln)&&(!q.apply||plan.next)};
}
const name=id=>ITEM_DB[id].name;
const chip=i=>rect(548+i%3*218,250+Math.floor(i/3)*34,207,30);
function draw(){
  const q=page,{all,np,pick,lines,pages,plan,ok}=data(),id=pick?.id,apply=q.apply;
  D('panel_well_9',52,124,452,548);D('panel_well_9',516,124,712,548);
  T(apply?'选择装备':'选择旧装备',76,151,23,C.gold2,BR(),400);
  T(apply?'已穿戴及行囊':'仅显示可提炼的装备',475,152,16,C.sub,KAI(),500,'right');
  if(!all.length)T(apply?'暂无装备':'行囊中暂无可提炼的旧装备',277,374,19,C.sub,KAI(),500,'center');
  all.slice(q.p*6,q.p*6+6).forEach((e,i)=>{
    const r=row(i),v=e.id,on=e===pick,y=r.y+31;
    D(on?'card_s_9':'card_n_9',r.x,r.y,r.w,r.h);
    itemIcon(v,r.x+39,y,22);window.GEAR_TIP?.hot(v,r);
    T(name(v),r.x+79+R847.prefix(v,r.x+79,y-10,20),y-10,18,window.GEAR_COL(v)||C.text,KAI(),600);
    const label=e.who?memberInfo(e.who).name+' · 已穿戴':'行囊'+(K.have(v)>1?' ×'+K.have(v):'');
    T(label,r.x+79,y+13,15,C.sub);
    T(apply?(v===wheel?'本命':G.linesOf(v).length+' 属  '+G.socksOf(v)+' 孔'):choices(v).length+' 条可选',r.x+r.w-20,y,16,on?C.gold2:C.sub,KAI(),600,'right');
  });
  T((q.p+1)+' / '+np,456,627,17,C.sub,KAI(),500,'right');
  if(np>1){K.btn(nav(false,false),'上页',q.p?'n':'d',16);K.btn(nav(false,true),'下页',q.p+1<np?'n':'d',16)}
  itemIcon(stone,570,164,28);
  T(apply?'使用属性石':'提炼属性石',611,164,29,C.gold2,BR(),400);
  button(back,apply?'返回合成':'返回回炉','n');rule(546,202,648);
  if(id&&apply){
    const a=G.linesOf(id);
    T(name(id),550+R847.prefix(id,550,226,24),226,22,C.gold2,BR(),400);
    T(id===wheel?'洛尘本命 · '+a.length+' / 5 条':'副属性 '+a.length+' / 5　·　孔位 '+G.socksOf(id)+' / 3',1190,227,17,C.sub,KAI(),500,'right');
    const offset=id===wheel?Math.max(0,a.length-6):0;
    for(let i=0;i<(id===wheel?Math.min(6,a.length):5);i++){
      const r=chip(i),l=a[i+offset],on=l&&(plan.index===i+offset||q.used===i+offset);
      ctx.fillStyle=on?'#24554b':l?'#162f3d':'#0e202b';ctx.fillRect(r.x,r.y,r.w,r.h);
      T(l?lineText(l):'空位',r.x+103,r.y+15,16,on?C.green:l?special(l)?'#d7baff':C.text:C.dim,KAI(),600,'center');
    }
  }else if(id){
    itemIcon(id,591,258,34);T(name(id),655+R847.prefix(id,655,237,26),237,24,C.gold2,BR(),400);
    const n=G.gemsOf(id).filter(Boolean).length;
    T('强化 +'+G.refLv(id)+'　·　'+(n?'退回 '+n+' 颗镶嵌物':'无镶嵌物')+'　·　仅保留选中的一条',655,274,17,C.sub);
  }else if(q.done){
    itemIcon(iconOf(q.done),592,254,39);
    T((isJy(q.done)?'已获得经验符石 · ':'已获得属性石 · ')+lineText(q.done),659,240,23,C.green);
    T('旧装备已销毁。前往「合成」使用属性石。',659,276,17,C.sub);
  }else{
    T(apply?'从左侧选择一件装备':'从左侧选择一件旧装备',551,244,23,C.text);
    T(apply?'普通石升级已有同类副属性，特殊石可整条转贴。':'选择一条属性，提炼的属性石继承来源装备阶。',551,280,17,C.sub);
  }
  rule(546,319,648);
  T(apply?(inventory().some(isJy)?'行囊属性石 · 经验符石  ·  ':'行囊属性石  ·  ')+inventory().length+' 颗':'选择一条属性',551,341,20,C.gold2);
  if(pages>1){
    T((q.j+1)+' / '+pages,1027,340,16,C.sub,KAI(),500,'right');
    K.btn(nav(true,false),'上页',q.j?'n':'d',16);K.btn(nav(true,true),'下页',q.j+1<pages?'n':'d',16);
  }
  lines.slice(q.j*6,q.j*6+6).forEach((l,i)=>{
    const r=cell(i),on=l===q.ln;
    D(on?'card_s_9':'card_n_9',r.x,r.y,r.w,r.h);
    itemIcon(iconOf(l),r.x+30,r.y+24,17);
    T(lineText(l),r.x+57,r.y+24,17,on?C.gold2:C.text);
    const tail=isJy(l)?'经验符石'+(apply?' ×'+inventory().filter(x=>x===l).length:''):(sourceTier(l)?R844.realm(sourceTier(l))+' · ':'')+(special(l)?'特殊':'普通')+(apply?' ×'+inventory().filter(x=>x===l).length:'');
    T(tail,r.x+296,r.y+24,15,special(l)?'#dbc0ff':C.sub,KAI(),500,'right');
  });
  if(!lines.length)T(apply?(q.message?'属性石已用完，可在「回炉」中继续提炼。':'尚无属性石，可在「回炉」中提炼。'):q.done?'属性石已收入行囊':'选定装备后，在此查看可提炼的属性。',870,431,18,C.sub,KAI(),500,'center');
  rule(546,538,648);
  const jy=q.ln&&isJy(q.ln),add=q.ln&&(special(q.ln)||(jy&&plan.add));
  const t=q.ln&&(apply?sourceTier(q.ln):G.tierOfId(id));
  const k=q.ln&&CRAFT.parse(rawLine(q.ln))[0];
  const limit=jy?'经验加成每条上限 +20%':t?R844.realm(t)+'阶上限 '+lineText(k+':'+G.valOf(k,t)[2]):'旧石沿用原石值';
  const hint=!q.ln?(apply?'选择属性石查看来源阶和上限。':'提炼将销毁原装备。'):
    limit+(apply?jy?' · 只贴兵器：有空位新添，满了点选一条覆盖。':add?' · 特殊属性占用一个空位。':' · 普通石可突破装备阶上限。':jy?' · 提炼成经验符石，原兵器销毁。':' · 提炼后原装备将销毁。');
  T(q.message||plan.err||hint,550,564,17,q.message?C.green:plan.err||!apply?'#ffb192':C.sub);
  const summary=plan.from?lineText(plan.from)+'  →  '+lineText(plan.next):q.ln?(add?'整条转贴  ·  ':'已选  ·  ')+lineText(q.ln):apply?'同类有多条时，可点选上方属性':'每件旧装备限提炼一条';
  T(q.message?'属性已生效':summary,550,617,18,q.ln?C.gold2:C.sub);
  const action=apply?(jy?(add?'贴上':'覆盖'):add?'转贴':'升级'):'销毁并提炼';
  button(go,q.arm?'确认'+action:apply?jy?(add?'贴上经验符石':'覆盖这一条'):add?'转贴特殊属性':'升级已有属性':'提　炼',!ok?'d':q.arm?'p':'n');
}
function select(e){Object.assign(page,e,{j:0,ln:null,index:null,used:null,arm:false,message:'',done:null})}
function tap(tp){
  const q=page,{all,np,lines,pages,ok,plan}=data();
  if(q.apply&&q.id&&q.id!==wheel){
    const a=G.linesOf(q.id);
    for(let i=0;i<a.length;i++)if(inR(tp,chip(i))){
      q.index=i;q.used=i;q.arm=false;q.message='';K.snd('ui_click');return;
    }
  }
  if(inR(tp,back)){reset();K.snd('ui_cancel');return}
  for(let i=0;i<6;i++){
    const e=all[q.p*6+i],l=lines[q.j*6+i];
    if(e&&inR(tp,row(i))){select(e);K.snd('ui_click');return}
    if(l&&inR(tp,cell(i))){q.ln=l;q.used=null;q.arm=false;q.message='';K.snd('ui_click');return}
  }
  for(const right of [false,true])for(const next of [false,true]){
    const n=right?pages:np,k=right?'j':'p';
    if(n>1&&inR(tp,nav(right,next))){
      q[k]=Math.max(0,Math.min(n-1,q[k]+(next?1:-1)));q.arm=false;q.ln=null;return;
    }
  }
  if(!ok||!inR(tp,go))return;
  if(!q.arm){q.arm=true;K.snd('ui_click');return}
  const line=q.ln, id=q.apply?imprint(q.id,q.who,line,q.index):extract(q.id,line);
  q.arm=false;
  if(!id)return;
  if(q.apply){select({id,who:q.who});q.used=plan.add?G.linesOf(id).length-1:plan.index;
    q.message=plan.jy?(plan.add?'已贴上  ·  ':'已覆盖  ·  '+lineText(plan.from)+'  →  ')+lineText(plan.next):plan.add?'已转贴  ·  '+lineText(plan.next):'已升级  ·  '+lineText(plan.from)+'  →  '+lineText(plan.next);
    ui.gsel=id===wheel?null:id;ui.gwho=q.who;
    ui.fu.main=id===wheel?null:{id,who:q.who};ui.fu.t0=ui.t0;ui.fu.subs=[null,null,null];ui.fu.res=null;ui.fu.snap=null;}
  else {select({id:null,who:null});q.done=line;ui.meltId=null;ui.receipt=null}
  K.snd('sfx_sword_ring',.6);
}
for(const [tab,entry,apply] of [[1,enterF,true],[6,enterM,false]]){
  const original=K.DRAW[tab],input=K.TAP[tab];
  const show=()=>!apply||(ui.fu.pick==null&&!ui.fu.strip&&!ui.fu.res);
  K.DRAW[tab]=function(now){
    if(page)return draw();
    original(now);
    if(show())button(entry,apply?'使用属性石':'提炼属性石','n',true);
  };
  K.TAP[tab]=function(tp){
    if(page)return tap(tp);
    if(!show()||!inR(tp,entry))return input(tp);
    page={apply,p:0,j:0};ui.arm=null;ui.say='';
    const pick=apply?ui.fu.main:ui.meltId?{id:ui.meltId,who:null}:null;
    if(pick&&(apply||choices(pick.id).length)){
      select(pick);
      page.p=Math.max(0,Math.floor(list(apply).findIndex(e=>e.id===pick.id&&e.who===pick.who)/6));
    }
    K.snd('ui_click');
  };
}
})();
