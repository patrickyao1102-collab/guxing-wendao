// R833 问道录。底板按 1440 × 810 绘制，地图及旧功能页沿用 1280 × 720 逻辑坐标。
(()=>{
'use strict';
const C=ctx,G=GEARFUSE,R=R818,gear=GEAR5,party=()=>Object.keys(R.book.portraits).filter(k=>partyList().includes(k));
const art={},scale=8/9;
const ink='#fff0d4',soft='#dec5a2',gold='#ffdb96',line='#996b38',jade='#9ae3bb';
const kai='"GuxingWKB","R201WK",'+FONT,brush='"R201MS",'+BRUSH;
const slots={weapon:'武器',armor:'衣甲',wrist:'护腕',shoe:'鞋履',acc:'饰品'};
// R860 · 取消洛尘冠饰栏，五格与众人一致。
const visibleSlots=m=>Object.entries(slots);
const elements=['jin','mu','shui','huo','tu'],colors=['#ffdf8a','#90dfaa','#8acfff','#ff977b','#e5bc8a'];
const cats={gear:'装备',use:'丹药',mat:'材料',book:'秘籍',quest:'任务'};
if(!MTABS.includes('存档')) MTABS.push('存档');
function load(k,path='r833/'+k+'.webp'){
 const im=art[k]=new Image();im.src=(k==='hero'||k==='yunting')?path+'?v=838':path;window.IMG_GUARD?.bump(im);
}
const NW=!!window.GX_NO_OUTFIT,rowOf=i=>NW&&i===9?8:i;   // 12-23 换装先关：左栏去掉「换装」，「存档」上移一格
for(const k of ['book','split','wide','selected',...Object.keys(R.book.portraits)])load(k,NW&&(k==='split'||k==='wide')?'r833/'+k+'_nw.webp':undefined);
for(const o of YEGX_OUTFIT.list)load(o.id,o.portrait);
load('stone','r155/spirit_stone.webp');load('star','r201/a059.webp');load('merit','r366i/k_xs.webp');
const rect=(x,y,w,h)=>({x,y,w,h});
const K8=()=>window.R882?.on?.()?window.R882:null; // R882 手绘部件
const PART={weapon:'sword',armor:'robe',wrist:'bracer',shoe:'boots',acc:'pendant'};
const local=(x,y,w,h)=>rect((x+160)*scale,(y+46)*scale,w*scale,h*scale);
const arr=r=>r&&[r.x,r.y,r.w,r.h];
const center=(t,x,y,z=18,col=ink,w=600,f=kai)=>text(t,x,y,z,col,'center',w,f);
function text(t,x,y,z=18,col=ink,align='left',w=600,f=kai){
 C.save();if(GX_TOUCH&&SCALE<.75)z=Math.max(z,10.05/SCALE/scale);C.font=(f===brush?'400 ':'600 ')+z+'px '+f; // fix1222f：手机上最小 10 像素
 C.textAlign=align;C.textBaseline='middle';C.fillStyle=col;
 C.shadowColor='#080200';C.shadowOffsetY=1;C.shadowBlur=2;
 C.fillText(String(t),x,y,w);C.restore()
}
function gradient(y,h,...stops){
 const g=C.createLinearGradient(0,y,0,y+h);
 stops.forEach((c,i)=>g.addColorStop(i/(stops.length-1),c));return g
}
function box(x,y,w,h,fill='#190e09b0',edge=line,r=5){
 C.beginPath();C.moveTo(x+r,y);C.lineTo(x+w-r,y);C.lineTo(x+w,y+r);C.lineTo(x+w,y+h-r);
 C.lineTo(x+w-r,y+h);C.lineTo(x+r,y+h);C.lineTo(x,y+h-r);C.lineTo(x,y+r);C.closePath();
 C.fillStyle=fill;C.fill();C.lineWidth=1;C.strokeStyle=edge;C.stroke()
}
function rule(x,y,w){
 if(K8()?.hline(w>=400?'divider_long':'divider_short',x,y,w))return;
 const g=C.createLinearGradient(x,y,x+w,y);
 g.addColorStop(0,'#ad804134');g.addColorStop(.5,'#c49356c4');g.addColorStop(1,'#ad804134');
 C.fillStyle=g;C.fillRect(x,y,w,1)
}
function btn(x,y,w,h,t,on=false,enabled=true){
 if(K8()?.btn(x,y,w,h,t,!enabled?'disabled':on?'primary':'normal'))return;
 C.save();if(!enabled)C.globalAlpha=.48;
 box(x,y,w,h,gradient(y,h,...(on?['#a36c33','#613818','#46230d','#744523']:['#432719','#24140e','#341e13'])),on?gold:line);
 if(on)box(x+3,y+3,w-6,h-6,'transparent','#ffd98c99',3);
 center(t,x+w/2,y+h/2,19,on?ink:gold,w-9);C.restore()
}
function image(im,x,y,w,h){
 if(im?.naturalWidth)C.drawImage(im,x,y,w,h)
}
function icon(id,x,y,r,t){
 C.save();if(id===R.ID)R827.slot(id,x,y,r*2.24);
 if(t)R815.inlay(id,t,x,y,r);else itemIcon(id,x,y,r);
 C.restore()
}
function mapButton(){
 image(art.book,-21,-35,42,46);center('问道录',0,23,19,'#fff4cc',67,brush)
}
function paragraph(t,x,y,w,z=17,max=4){
 C.font='600 '+z+'px '+kai;
 const lines=wrapText(t,w);
 lines.slice(0,max).forEach((s,i)=>text(s+(i===max-1&&lines.length>max?'…':''),x,y+i*(z+8),z,soft,'left',w))
}
const split=m=>m.tab<=2&&!m.savePage;
const page=m=>m.savePage?9:m.tab;
const oldLayout=menuLayout;
menuLayout=function(){
 const m=S.menu;if(!m)return oldLayout();
 if(NW&&m.tab===8)m.tab=0;
 const tabs=MTABS.map((t,i)=>NW&&i===8?rect(-900,-900,1,1):rect(14*scale,(123+rowOf(i)*62)*scale,150*scale,62*scale));
 // R1219 物品详情点击（作者 12-19）：人物 / 装备 / 乾坤袋三页的换人按钮挪到左栏最上面的标题栏里（「装备」字样右边），不再压在装备、属性那一块
 const n=party().length,hw=Math.min(120,330/Math.max(1,n));
 const members=party().map((k,i)=>({...split(m)?rect(301+hw*i,99,hw,56):rect(427+i*106,112,103,54),k,top:split(m)}));
 return {tabs,close:rect(1164,18,102,67),members,body:m.tab===3?rect(164,164,1090,495):rect(171,115,1077,540),skin:rect(-10,-10,0,0)}
};
function portraits(m){
 const all=menuLayout().members;
 for(const {k,x,y,w,h,top} of all){
  if(top){headChip(m,k,x,y,w,h,all.length);continue}
  const [,a,b,z,im]=R.book.portraits[k],on=k===m.who,r=on?22:19,cx=x+26,cy=y+h/2;
  C.save();C.beginPath();C.arc(cx,cy,r,0,7);C.fillStyle='#211622';C.fill();
  const k8=K8()&&K8().img(on?'portrait_selected':'portrait_normal');
  if(!k8){C.lineWidth=on?3:1.5;C.strokeStyle=on?gold:line;
  if(on){C.shadowColor='#ffbd53';C.shadowBlur=8}C.stroke()}C.clip();
  const u=im.width*z;if(u)C.drawImage(im,im.width*a-u/2,im.height*b-u/2,u,u,cx-r,cy-r,r*2,r*2);
  C.restore();if(k8)K8().center(on?'portrait_selected':'portrait_normal',cx,cy,on?50:42,on?50:42);center(memberInfo(k).name,x+73,cy,15,on?gold:ink,48)
 }
}
// 顶上标题栏里的换人小牌：圆头像 + 名字（五人时只放头像，名字在左栏底下写着）；选中的金框
function headChip(m,k,x,y,w,h,n){
 const [,a,b,z,im]=R.book.portraits[k],on=k===m.who,r=on?18:16,cx=x+22,cy=y+h/2-2;
 const k8=K8()&&K8().img(on?'portrait_selected':'portrait_normal');
 C.save();C.beginPath();C.arc(cx,cy,r,0,7);C.fillStyle='#211622';C.fill();
 if(!k8){C.lineWidth=on?2.5:1.5;C.strokeStyle=on?gold:line;if(on){C.shadowColor='#ffbd53';C.shadowBlur=8}C.stroke()}C.clip();
 const u=im.width*z;if(u)C.drawImage(im,im.width*a-u/2,im.height*b-u/2,u,u,cx-r,cy-r,r*2,r*2);
 C.restore();if(k8)K8().center(on?'portrait_selected':'portrait_normal',cx,cy,on?42:36,on?42:36);
 if(n<5)text(memberInfo(k).name,cx+r+6,cy+1,n>3?14:16,on?gold:ink,'left',w-(r*2+12))
}
const percent=v=>+(100*(v||0)).toFixed(2)+'%';
const eq=()=>R103_EQ.eqNow();
// R860 · 已有蚀日部件时，昼夜轮下方也显示蚀日套装件数。
const suitOf=id=>R847.of(id)||(id&&id===R.ID&&R847.state(R847.byWho.get(R.LC)).owned>1?R847.byWho.get(R.LC):null);
const short=id=>R847.of(id)?name(id).split('（')[0]:name(id);
const rank=id=>G.refLv(id)||0;
const name=id=>ITEM_DB[id].name.replace(/\s*\+\d+\s*$/,'');
const color=id=>GEAR_COL(id)||ink;
const pos={weapon:[107,171],armor:[512,218],wrist:[95,280],shoe:[512,350],acc:[107,391]};
const positions=m=>pos;
function itemCaption(id,label,x,y,size,col,width){
 if(!R847.isIdiom(id))return center(label,x,y,size,col,width);
 C.save();C.font='600 '+size+'px '+kai;
 const tw=Math.min(width-size-3,C.measureText(label).width);
 const left=R847.centerPrefix(id,x,y,size+1,tw);
 text(label,left,y,size,col,'left',tw);C.restore()
}
function stage(m,mi,fx){
 text(['人物','装备','乾坤袋'][m.tab]||'人物',66,96,m.tab===2?24:32,ink,'left',m.tab===2?64:75,brush); // R1219小修 B1：乾坤袋页写「乾坤袋」
 if(m.tab===2&&MP()){MP().show(m,MA);return}
 { const lvT=(mi.lv||1)+' 级 · '+(mi.realm||realmOf(mi.lv||1));C.save();C.font='600 20px '+kai;const lw=Math.min(300,C.measureText(lvT).width);C.font='400 30px '+brush;const nw=Math.min(150,C.measureText(mi.name).width);C.restore();
   const x0=307-(nw+18+lw)/2;text(mi.name,x0,662,30,ink,'left',150,brush);text(lvT,x0+nw+18,663,20,gold,'left',300) } // R1219 物品详情点击：名字和等级挪到左栏底部（顶上让给换人按钮）
 if(m.who===R.LC)R.book.orbs(R.sum()); // R1219小修 E9：双珠画在立绘背后，不再挡脸和胸口
 const im=art[m.who],i=Object.keys(R.book.portraits).indexOf(m.who);
 if(im?.naturalWidth){
  const h=[332,333,333,331,328][i],w=h*im.width/im.height;
  C.save();C.shadowColor='#110703';C.shadowBlur=7;C.shadowOffsetY=3;
  image(im,[316,311,326,316,316][i]-w/2,462-h,w,h);C.restore()
 }
 if(m.tab===1)for(const [s,[x,y]] of Object.entries(positions(m))){
  const id=eq()[s],on=m.filter===s,side=x<300?-1:1,xx=x+side*48;
  const k8=K8(),q8=k8&&id&&k8.quality(id);
  if(k8&&k8.draw(q8?'equip_'+q8:on?'equip_selected':id?'equip_normal':'equip_empty',x-36,y-36,72,72)){
   if(on&&q8)k8.draw('equip_focus_corners',x-36,y-36,72,72);
   k8.nine(on?'slot_label_selected':'slot_label_normal',xx-11,y-26,22,52)
  }else{
  box(x-36,y-36,72,72,'#1c0e09b0',on?gold:line,8);
  if(on)box(x-40,y-40,80,80,'transparent',gold,9);
  box(xx-11,y-26,22,52,'#180d08e0',on?gold:line,3)}
  [...slots[s]].forEach((l,j)=>center(l,xx,y-10+20*j,15,gold));
  if(id)icon(id,x,y,30);else if(!(k8&&k8.draw('empty_'+PART[s]+'_72',x-36,y-36,72,72)))center('＋',x,y,24,soft);
  const suit=suitOf(id);
  itemCaption(id,id?short(id)+(rank(id)?' +'+rank(id):''):'未装备',x,y+(suit?47:53),suit?16:17,id?color(id):soft,139);
  if(suit)center(R847.suffix(suit),x,y+63,14,gold,139)
 }
 for(const [i,k] of ['hp','mp'].entries()){
  const x=52+269*i,v=mi[k],max=mi['max'+k];
  text(i?'灵力':'气血',x,498);text(v+' / '+max,x+247,498,18,ink,'right',180);
  if(!K8()?.bar(i?'mp':'hp',x,514,247,8,v/Math.max(1,max))){
  box(x,514,247,8,'#150c08',line,3);C.fillStyle=gradient(515,6,i?'#94d7fd':'#ff9471',i?'#2478b7':'#a82d22');
  C.fillRect(x+2,515,243*Math.min(1,v/Math.max(1,max)),6)}
 }
 for(const [i,v] of [mi.atk,mi.def,mi.spd].entries()){
  text(['攻击','防御','身法'][i],72+i*186,549,19,soft);text(v,177+i*186,549,22,ink,'right')
 }
 text('五行抗性',49,596,18,gold);
 elements.forEach((k,i)=>{
  const x=164+85*i;
  if(!K8()?.center('badge_'+k,x,596,26,26)){
  C.beginPath();C.arc(x,596,13,0,7);C.strokeStyle=colors[i];C.stroke();
  center('金木水火土'[i],x,596,16,colors[i])}text(percent((fx['res_'+k]||0)+(fx.resA||0)),x+19,596,17,ink,'left',52)
 })
}
function heading(s,sub=''){
 text(s,658,96,30,gold,'left',270,brush);text(sub,1224,97,17,soft,'right',335)
}
function section(s,y){
 text(s,652,y,23,gold,'left',200,brush);rule(764,y,466)
}
const statGroups=[['攻伐',['crit','cd','pj','penFlat','ke','dmg']],['护体',['guard','resA','hk','fz','dx']],['回复',['heal','xx','regen','hlP','mpRegen','tx']],['先手',['xj','ny','jy']],['机缘',['jc','wu','xb']]]; // R1219JY：经验加成放进「先手」那一行的空位（多一行会压到「五行加成」标题）;
function statCells(){
 const out=[];let row=0;
 statGroups.forEach(([g,ks],gi)=>ks.forEach((k,j)=>{
  const r=row+Math.floor(j/3);out.push({k,x:712+j%3*174,y:221+r*25+gi*5,w:166,head:j?'':g});
  if(j===ks.length-1)row=r+1
 }));
 return out
}
function profile(m,mi,fx){
 const root=m.who==='hero'?WX5.heroWx():WX5.ROOT[m.who];
 heading('人物属性',(mi.ally?'本命灵根':'兵器五行')+' · '+(WX5.WX[root]?.n||'无'));
 const third=mi.ally?['怒气',allyState(m.who).rage||0,100]:['修为',mi.exp||0,mi.need||expNeed(mi.lv||1)];
 text(third[0],652,151,20,gold);
 if(!K8()?.bar(mi.ally?'rage':'exp',718,145,326,12,third[1]/third[2])){box(718,145,326,12,'#180c07',line,4);
 C.fillStyle=gradient(146,10,'#ffe6a8','#ae6d29');C.fillRect(720,147,322*Math.min(1,third[1]/third[2]),8)}
 text(mi.ally?third[1]+' / '+third[2]:R854.label(),1225,151,18,ink,'right',175);
 section('战斗加成',192);
 const fields={crit:'暴击',cd:'暴击增伤',pj:'破防',penFlat:'穿透',heal:'治疗强度',xx:'吸血',hlP:'回灵',guard:'减伤',fz:'反震',dx:'定心',xj:'先机',ny:'怒意',ke:'克制',regen:'回血',mpRegen:'回灵点数',tx:'调息',hk:'抗克制',jc:'聚财',wu:'悟性',xb:'寻宝',jy:'经验加成',dmg:'五行增伤',resA:'五行减伤'};
 // R1219小修 P8：22 项照用途分五组（不删项），每组带小标题；数值为 0 的整行淡化，有加成的亮出来。
 for(const c of statCells()){
  const k=c.k,v=k==='jy'?(window.R1219JY?R1219JY.pct('hero'):0)+'%':k==='penFlat'?(fx[k]||0)+' 点':k==='heal'?R831.strength(m.who)+'%':k==='ny'||k==='mpRegen'?fx[k]||0:percent(fx[k]);
  const zero=!v||v==='0%'||v==='0 点';
  if(c.head){text(c.head,652,c.y,16,'#d8b77a','left',56,brush);C.fillStyle='#996b3855';C.fillRect(652,c.y+11,44,1)}
  text(fields[k],c.x,c.y,16,zero?'#8f7d66':soft,'left',104);text(v,c.x+158,c.y,17,zero?'#7d6c58':jade,'right',62)
 }
 section('五行加成',457);
 if(fx.rune)text('换纹增伤 '+percent(fx.rune),1224,442,16,jade,'right');
 for(const [i,title] of ['五行攻击','五行伤害'].entries()){
  const y=494+32*i;text(title,652,y,17,soft);
  elements.forEach((k,j)=>{
   const x=757+j*97;text('金木水火土'[j],x,y,17,colors[j]);
   text(percent(fx[(i?'dmg_':'el_')+k]),x+25,y,17,ink,'left',67)
  })
 }
 section('随身装备',567);
 const sets=gear.setsOf(m.who);
 const suit=R847.byWho.get(m.who),count=suit&&R847.state(suit).worn;
 if(count)sets.push([suit,{n:count,need:5,on:count>=2}]);
 if(sets.length){
  const info=sets.map(([set,state])=>set.name+' '+state.n+'/'+state.need+(state.on?' 已激活':'')).join('   ');
  text(info,1228,546,16,gold,'right',418)   // 12-25：原来在 555，压在「随身装备」那条花线的云头上
 }
 visibleSlots(m).forEach(([s,l],i)=>{
  const id=eq()[s],x=698+i*121;
  if(id)icon(id,x,620,23);else if(!K8()?.draw('empty_'+PART[s]+'_48',x-24,596,48,48))box(x-24,596,48,48);
  const suit=suitOf(id);
  itemCaption(id,id?short(id):l+'空缺',x,suit?657:669,16,id?color(id):soft,112);
  if(suit)center(R847.suffix(suit),x,675,14,gold,115)
 })
}
// 同一组矩形用于绘制、触控和教程。每帧重建，翻页及换人后不复用旧命中区。
let hits=[];
function hot(x,y,w,h,fn){hits.push({...local(x,y,w,h),fn})}
function action(x,y,w,t,fn,on=false,ok=true,h=40){
 btn(x,y,w,h,t,on,ok);if(ok)hot(x,y,w,h,fn)
}
function categories(list,key,select){
 const w=612/list.length;
 list.forEach(([k,n],i)=>{
  const x=633+i*w;
  const k8=K8();
  if(k8&&k8.nine(k===key?'tab_selected':'tab_normal',x+4,129,w-8,41))center(n,x+w/2,150,20,k===key?'#ffe6a6':'#cbb089',w-14);
  else if(k===key)btn(x+4,129,w-8,41,n,true);
  else center(n,x+w/2,150,20,ink);
  hot(x,123,w,51,()=>select(k))
 });
 rule(633,177,612)
}
function pager(m,key,total,n,y=646,x=643){
 const count=Math.max(1,Math.ceil(total/n)),p=m[key]=Math.max(0,Math.min(count-1,m[key]||0));
 action(x,y,83,'上页',()=>m[key]--,false,p>0);
 center((p+1)+' / '+count,x+131,y+20,17,ink,85);
 action(x+178,y,83,'下页',()=>m[key]++,false,p+1<count);
 return p*n
}
function canWear(who,id){
 const it=ITEM_DB[id];
 if(R847.of(id)&&R847.of(id).who!==who)return false;
 if(!it?.slot||!slots[it.slot]||id===R.ID||it.wtype==='quan'||(it.lvReq||0)>(S.hero.lv||1))return false;
 if(it.wtypeWho&&!it.wtypeWho.includes(who))return false;
 if(who!=='hero'&&(it.heroOnly||!ALLY_EQ_OK(id)))return false;
 return !(it.slot==='weapon'&&who===R.LC)
}
function candidates(m){
 const ids=bagIds().filter(id=>canWear(m.who,id)&&(!m.filter||ITEM_DB[id].slot===m.filter));
 return ids.sort((a,b)=>R827.grade(b)-R827.grade(a)||rank(b)-rank(a)||(ITEM_DB[b].lvReq||0)-(ITEM_DB[a].lvReq||0))
}
function summary(id,who){
 const it=ITEM_DB[id],out=[];
 for(const [k,t] of Object.entries({atk:'攻击',def:'防御',maxhp:'气血',maxmp:'灵力',spd:'身法'})){
  if(it[k])out.push(t+' '+(it[k]>0?'+':'')+it[k])
 }
 if(it.baseHeal)out.push('基础治疗 +'+it.baseHeal);
 
 return out.concat(G.linesOf(id).concat(R831.marks(id)).map(R831.lineText)).slice(0,4).join('   ')
}
function sync(m){
 G.heroSync();
 if(m.who!=='hero'){
  const a=allyState(m.who),s=allyStats(m.who);
  a.hp=Math.min(a.hp,s.maxhp);a.mp=Math.min(a.mp,s.maxmp)
 }
}
function wear(m,id,off){
 const slot=ITEM_DB[id].slot;
 if(id===R.ID||S.menu!==m)return;
 if(off){if(eq()[slot]!==id)return;R103_EQ.unequip(slot)}
 else{
  if(!itemCount(id)||!canWear(m.who,id))return;
  R103_EQ.wear(id);
  if(sysPanel?.eqp)sysPanel=null;
 }
 sync(m);m.gearPage=0
}
function tip(m,id,worn=false,anchor=null){
 if(id===R.ID)return R.book.open(m);
 const buttons=[{label:worn?'卸下':'换上',on:()=>wear(m,id,worn)}];
 if(G.socksOf(id))buttons.push({label:'镶嵌',on:()=>startInlay(m,id)});
 buttons.push({label:'关闭'});
 GEAR_TIP.open(id,{book833:true,anchor,cmp:worn?null:eq()[ITEM_DB[id].slot]||null,who:memberInfo(m.who).name,btns:buttons})
}
function filter(m,s){
 m.filter=s;m.gearPage=0;m.inlay=null;m.rWheel=false;
 if(s==='weapon'&&m.who===R.LC)R.book.open(m)
}
function equipment(m){
 for(const [s,[x,y]] of Object.entries(positions(m)))hot(x-60,y-42,120,112,()=>{filter(m,s);const id=eq()[s];if(id&&id!==R.ID&&ITEM_DB[id]?.slot)tip(m,id,true,local(x-36,y-36,72,72))}); // R1219 物品详情点击：点已穿的装备格弹详情
 if(m.rWheel){R.book.detail(m,R.sum());return}
 if(m.inlay){inlay(m);return}
 const list=candidates(m),s=m.filter,cur=eq()[s];
 if(cur===R.ID){R.book.open(m);R.book.detail(m,R.sum());return}
 heading('可穿装备',memberInfo(m.who).name+'   ·   '+list.length+' 件可选');
 categories([['','全部']].concat(visibleSlots(m)),s||'',k=>filter(m,k));
 const start=pager(m,'gearPage',list.length,5);
 if(cur){
  action(925,646,139,'当前词条',()=>tip(m,cur,true));
  action(1077,646,150,'镶嵌',()=>startInlay(m,cur),true)
 }else text('点左侧部位筛选，点装备查看词条',1229,666,16,soft,'right',309);
 const rows=list.slice(start,start+5).map(id=>[id,false]);
 if(cur)rows.unshift([cur,true]);
 if(!list.length)center('乾坤袋里暂无可替换的'+(slots[s]||'装备'),940,420,21,soft);
 rows.forEach(([id,worn],i)=>{
  const it=ITEM_DB[id],y=185+i*75+(cur?0:i*15),h=cur?68:83,cy=y+h/2;
  if(!K8()?.nine(worn?'list_selected':'list_normal',640,y,602,h))box(640,y,602,h,worn?'#5636179c':'#190e098c',worn?'#d9ac65':'#694628');
  icon(id,680,cy,25);
  const set=R847.of(id);
  if(set){
   text(short(id),723,cy-14,21,color(id),'left',67);
   text(R847.suffix(set)+(rank(id)?'  +'+rank(id):''),787,cy-14,16,gold,'left',180);
   }else{
   const pad=R847.prefix(id,723,cy-14,24);
   text(name(id)+(rank(id)?' +'+rank(id):''),723+pad,cy-14,21,color(id),'left',240-pad); // R1219小修 E3：强化 0 不显示，强化过的写在名字后
  }
  const fit=gear.fit(m.who,id),part=slots[it.slot]+' · '+(it.lvReq||1)+'级';
  text(worn?'已穿戴':fit<1?part+' · '+(fit===.9?'九成':'八成'):part,1101,cy-14,16,worn?jade:soft,'right',128);
  text(summary(id,m.who)||it.desc||'无附加词条',723,cy+15,16,soft,'left',381);
  hot(640,y,471,h,()=>tip(m,id,worn));
  action(1119,cy-20,108,worn?'卸下':'换上',()=>wear(m,id,worn),!worn)
 })
}
function startInlay(m,id){
 if(id===R.ID)return R.book.open(m);
 m.inlay={id,hole:Math.max(0,G.gemsOf(id).findIndex(t=>!t)),pick:null,pg:0}
}
function setGem(m,tok){
 const {id,hole}=m.inlay,it=ITEM_DB[id];
 if(!it||(!itemCount(id)&&eq()[it.slot]!==id)||hole<0||hole>=G.socksOf(id))return;
 const now=G.gemsOf(id);
 if((now[hole]||null)===tok)return;
 if(tok){
  if(!G.invList(it.slot).some(q=>q.tok===tok))return;
  if(tok==='wx'&&now.includes(tok))return toast('每件武器只能镶一颗五行灵珠');
  if(!G.takeTok(tok))return
 }
 if(G.setTok(id,hole,tok)===false){if(tok)G.giveTok(tok);return}
 sync(m);m.inlay.pick=null;playSnd('ui_confirm')
}
function inlay(m){
 const a=m.inlay,{id,hole,pick}=a,gs=G.gemsOf(id),n=G.socksOf(id),it=ITEM_DB[id];
 text('宝石镶嵌',656,96,28,gold,'left',170,brush);action(1135,77,94,'返回',()=>m.inlay=null);
 icon(id,697,188,38);text(name(id)+(rank(id)?' +'+rank(id):''),765+R847.prefix(id,765,167,28),167,25,color(id));
 text(summary(id,m.who),765,206,17,soft,'left',450);rule(650,248,580);
 if(!n){if(K8()?.center('empty_socket',940,322,92,92)){center('这件装备没有孔',940,404,24,gold);center('打造或合成时有机会获得带孔装备',940,446,18,soft);return}center('这件装备没有孔',940,389,24,gold);center('打造或合成时有机会获得带孔装备',940,438,18,soft);return}
 const w=582/n;
 for(let i=0;i<n;i++){
  const x=649+i*w,t=gs[i],q=t&&G.tokInfo(t,id);
  const k8=K8();
  if(!k8?.nine(i===hole?'inlay_card_selected':'inlay_card_normal',x,274,w-7,123))box(x,274,w-7,123,i===hole?'#5e371a':'#180d08bb',i===hole?gold:line);
  if(k8&&k8.center(q?(i===hole?'inlay_selected':'inlay_set'):(i===hole?'inlay_selected':'inlay_empty'),x+w/2-4,309,56,56)){if(q)icon(G.tokItem(t),x+w/2-4,309,19,t)}
  else if(q)icon(G.tokItem(t),x+w/2-4,308,24,t);else center('＋',x+w/2-4,310,28,gold);
  center(q?.name||'空孔',x+w/2-4,353,17,ink,w-21);
  center(q?.eff||'可镶嵌',x+w/2-4,379,16,soft,w-21);
  hot(x,274,w-7,123,()=>{a.hole=i;a.pick=null})
 }
 section('可用宝石',430);
 const inv=G.invList(it.slot),st=pager(a,'pg',inv.length,16);
 inv.slice(st,st+16).forEach(({tok,gid,n},i)=>{
  const x=653+i%8*73,y=457+Math.floor(i/8)*65;
  if(!K8()?.nine(tok===pick?'inlay_item_selected':'inlay_item_normal',x,y,60,58))box(x,y,60,58,tok===pick?'#7b4b22':'#170c08',tok===pick?gold:line);icon(gid,x+30,y+29,23,tok);
  if(n>1)text(n,x+5,y+48,14,ink,'left',40);hot(x,y,60,58,()=>a.pick=tok) // R1219小修 B3
 });
 if(!inv.length)center('暂无适合这一部位的宝石',940,504,18,soft);
 const q=pick&&G.tokInfo(pick,id);
 text(q?[q.name,q.eff,q.hint].filter(Boolean).join('  ·  '):'先选孔，再选宝石。替换后原石退回乾坤袋。',650,608,18,soft,'left',572);
 action(939,646,121,'取下',()=>setGem(m,null),false,!!gs[hole]);
 action(1077,646,150,gs[hole]?'替换':'镶嵌',()=>setGem(m,pick),true,!!pick&&gs[hole]!==pick)
}
function category(id){
 const it=ITEM_DB[id];
 if(it.slot)return 'gear';
 if(it.book||/^bk_/.test(id)||it.cat==='丹方')return 'book';
 if(it.quest||it.task||it.keyItem||/^k_/.test(id)||it.cat==='任务')return 'quest';
 if(it.use||it.buf||/^p_|^n_ningyuan$/.test(id))return 'use';
 return 'mat'
}
const bagTab=k=>local(633+Object.keys(cats).indexOf(k)*122.4,123,122,51);
const useArea=local(1098,519,127,47);
const bagCell=i=>[648+i%9*66,187+Math.floor(i/9)*61]; // R1219小修 B4：行距 64→61，给详情描述让出一行
const originalUse=useBtn;
useBtn=function(L){
 const r=originalUse.apply(this,arguments);
 return r&&S.menu?.tab===2?(MP()?local(236,652,140,40):useArea):r
};
const contents=m=>bagIds().filter(id=>category(id)===m.bagCat);
function locate(id){
 const m=S.menu,k=category(id);
 if(m.bagCat!==k)return arr(bagTab(k));
 if(MP()){MP().find(m,contents(m),id);const c=MP().cells(m,contents(m)).find(x=>x.id===id);if(c)return arr(local(...c.r))}
 const i=contents(m).indexOf(id);
 return arr(local(Math.floor(i/45)>m.bagPage?1033:855,600,83,40))
}
// R1240 · 乾坤袋整页（左展台 + 右边大托盘），画法在 r1240mat/mat.js；没载到就走下面老的小格子
const MP=()=>window.R1240MAT,MA={C,text,center,btn,hot,action,rule,box,icon,image,art,K8,gold,ink,soft,line,brush,kai,color,name,rank,
 canWear:id=>canWear(S.menu.who,id),wear:id=>{wear(S.menu,id,false);S.menu.sel=null},tip:id=>GEAR_TIP.open(id,{book833:true,cmp:eq()[ITEM_DB[id].slot]||null,who:memberInfo(S.menu.who).name,btns:[{label:'关闭'}]}),
 inlay:id=>{const m=S.menu;turn(m,1);startInlay(m,id)},who:()=>memberInfo(S.menu.who).name,canUse:()=>!!originalUse(menuLayout()),use:id=>{if(itemCount(id))useItemOn(id,S.menu.who)}};
function bag(m,mi){
 if(!cats[m.bagCat])m.bagCat='gear';
 const all=contents(m);
 heading('乾坤袋',cats[m.bagCat]+' · '+all.length+(m.bagCat==='gear'?' 件':' 种'));
 categories(Object.entries(cats),m.bagCat,k=>{m.bagCat=k;m.bagPage=0;m.sel=null;m.matInit=0;m.matPart=''});
 if(MP())return MP().page(m,all,MA);
 const start=pager(m,'bagPage',all.length,45,600,855);
 for(let i=0;i<45;i++){
  const [x,y]=bagCell(i),id=all[start+i],sel=id&&id===m.sel;
  const k8=K8(),q8=k8&&id&&k8.quality(id);
  if(!(k8&&k8.draw(!id?'bag_empty':q8?'bag_'+q8:sel?'bag_selected':'bag_normal',x,y,56,55)))box(x,y,56,55,sel?'#794520':'#140b08a6',sel?gold:'#69492c');
  if(!id)continue;
  icon(id,x+28,y+27,23);
  if(itemCount(id)>1)text(itemCount(id),x+5,y+46,14,ink,'left',40); // R1219小修 B3：数量放左下角，不压右下角的五行小徽标
  if(sel&&!(K8()&&(q8?K8().draw('bag_focus_corners',x,y,56,55):true)))box(x-2,y-2,60,59,'transparent','#fff2b6');
  hot(x-3,y-3,62,61,()=>{m.sel=id})
 }
 const id=m.sel,it=ITEM_DB[id];
 rule(639,493,602);
 if(it&&all.includes(id)){
  const pad=R847.prefix(id,651,514,24);
  text(it.name+'  × '+itemCount(id),651+pad,514,21,it.slot?color(id):gold,'left',432-pad);
  paragraph((it.desc||'').replaceAll('行囊','乾坤袋')||(it.slot?summary(id,m.who):''),651,539,436,15,3); // R1219小修 B4：描述给三行
  if(it.slot)action(1098,519,127,'查看词条',()=>GEAR_TIP.open(id,{book833:true,cmp:eq()[it.slot]||null,who:mi.name,btns:[{label:'关闭'}]}),true,true,47);
  else if(useBtn(menuLayout()))action(1098,519,127,'使用',()=>{if(itemCount(id))useItemOn(id,m.who)},true,true,47)
 }else center(all.length?'点选物品查看详情':'暂无'+cats[m.bagCat],936,540,20,soft);
 if(m.bagCat==='use')text('服用人 · '+mi.name,1226,582,16,gold,'right',130);
 rule(639,642,602);
 for(const [i,[k,n,v]] of [['stone','灵石',S.hero.gold],['star','星辰点',S.hero.points],['merit','悬赏点',S.hero.xs]].entries()){
  const x=649+i*200;image(art[k],x,657,25,25);text(n,x+29,670,17,soft);text((v||0).toLocaleString(),x+180,670,19,gold,'right',95)
 }
}
const oldCells=bagCells;
bagCells=function(){
 const m=S.menu;
 if(m?.tab!==2)return oldCells.apply(this,arguments);
 if(MP())return MP().cells(m,contents(m)).map(c=>({id:c.id,...local(...c.r)}));
 const start=(m.bagPage||0)*45;
 return contents(m).slice(start,start+45).map((id,i)=>({id,...local(...bagCell(i),56,55)}))
};
// 12-22 作者：换装页改成「左边发光展示柜 + 右边两列衣柜」。点衣服先在展示柜里预览（没拿到的也能看），按「换上」才穿；每件写获取来源。展示柜 Codex R951（龙袍专用一款）。
const outfitCard=i=>{const n=wList().length>14;return rect(619+(i%2)*292,(n?172:180)+Math.floor(i/2)*(n?56:61),284,n?51:55)};
// 12-25 作者：白袍正蓝有老、新两个样子，各起一个名字，自由切换
const BPV=[{id:'baipao',v:0,name:'白袍正蓝 · 常服',src:'天剑宗弟子常服',desc:['弟子平日里穿的袍子，宽摆素净，','练剑、听课都是这一身。']},{id:'baipao',v:1,name:'白袍正蓝 · 云山',src:'宗门下山行装',desc:['弟子下山远行时穿的行装，收了袖口，','衣摆开衩好迈步，胸前绣着云山飞燕。']}];
const wList=()=>YEGX_OUTFIT.list.flatMap(o=>window.GX_CF?(o.id==='changfu'?[{...BPV[0],id:'changfu'}]:o.id==='baipao'?[{...BPV[1],one:1}]:[o]):o.id==='baipao'&&window.YEGX_BP?BPV:[o]),wKey=o=>o.id+(o.v&&!o.one?'#1':'');
const outfitRect=id=>arr(outfitCard(wList().findIndex(o=>o.id===id)));
// 作者 12-22：开局送两套（白袍正蓝、白衣黑腰封），其余要拿到才能穿；没拿到的照样能在展示柜里预览。只在测试版上锁
const SQD=id=>((S.flags||{}).sq||{})[id]?.s>=3,TW=n=>!!(S.flags||{})['tw_clear_'+n];
const OUTFIT_GET={guxing:()=>!window.R134_OUTFIT_OK||R134_OUTFIT_OK(),jiaoling:()=>SQD('r943_theft'),tianjian:()=>((S.flags||{}).c9||0)>=7,
 d25:()=>TW(6),d18:()=>TW(2),d20:()=>TW(3),d21:()=>SQD('r943_ghost'),d22:()=>SQD('r943_canying'),d23:()=>TW(4),d24:()=>TW(5),d26:()=>SQD('r943_peng')};
const locked=o=>{if(!window.GX_RELEASE)return false;/* 12-25 作者：测试版要随便穿着看，全部不上锁 */if(o.id==='guxing')return !OUTFIT_GET.guxing();if(window.GX_RELEASE)return false;const f=OUTFIT_GET[o.id];return !!f&&!f()};
load('wf_jade','r951/wardrobe_jade.webp');load('wf_d25','r951/wardrobe_d25.webp');
const OUTFIT_SRC={baipao:'开局赠送',heiyao:'开局赠送',jiaoling:'外门支线「夜半算盘声」',guxing:'取得九曜神器「流云仙衣」',guxing0:'取得九曜神器「流云仙衣」',tianjian:'第九章「万宝谷」完成',
 d25:'万妖塔第六层首领首杀',d18:'万妖塔第二层首领首杀',d20:'万妖塔第三层「沉渊龙宫」首领首杀',d21:'外门支线「西院夜半哭声」',d22:'隐藏支线「演武场的残影」',
 d23:'万妖塔第四层首领首杀',d24:'万妖塔第五层首领首杀',d26:'外门支线「大鹏鸟的伙食危机」'};
window.R833_OUTFIT_SRC=OUTFIT_SRC;
let wsel=null;
// 展示柜右下角：地图上走路的样子，原地慢慢走、隔一会儿换个方向
function walkPrev(m,x,y){
 if(!m?.ok)return;const z=m.naturalWidth/2016,t=performance.now(),R=[[0,0],[1,0],[2,0],[3,0],[4,0],[3,1],[2,1],[1,1]][Math.floor(t/1920)%8],f=Math.floor(t/160)%8,k=.72;
 ctx.save();ctx.translate(x,y);ctx.fillStyle='rgba(0,0,0,.35)';ctx.beginPath();ctx.ellipse(0,-2,34,8,0,0,7);ctx.fill();if(R[1])ctx.scale(-1,1);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
 ctx.drawImage(m,f*224*z,R[0]*240*z,224*z,240*z,-112*k,-232*k,224*k,240*k);ctx.restore();
}
function wardrobe(){
 const O=YEGX_OUTFIT,LS=wList(),cur=O.get()+(!window.GX_CF&&O.get()==='baipao'&&window.YEGX_BP&&YEGX_BP.on()?'#1':''),sel=wsel&&LS.some(o=>wKey(o)===wsel)?wsel:cur,so=LS.find(o=>wKey(o)===sel)||LS[0];
 // 展示柜：框在后、立绘在前；立绘等比放进内框 (74,71,263,392)，底部居中站在玉台上
 const FX=179,FY=148,fr=art[sel==='d25'?'wf_d25':'wf_jade'],im=art[so.id];
 if(fr?.naturalWidth)image(fr,FX,FY,420,500);
 if(im?.naturalWidth){const s=Math.min(263/im.width,392/im.height),w=im.width*s,h=im.height*s;image(im,FX+74+(263-w)/2,FY+71+392-h,w,h)}
 walkPrev(so.src?YEGX_BP.pic(so.v):window.WALK5&&WALK5.pic(so.id),FX+300,FY+468);
 center(so.name,389,140,28,gold,300,brush);
 text('换装',624,148,32,gold,'left',130,brush);
 text('点衣服可预览，按「换上」才穿；只改外观',1190,148,16,soft,'right',420);
 LS.forEach((o,i)=>{
  const on=cur===wKey(o),pv=sel===wKey(o),{x,y,w,h}=outfitCard(i),lk=locked(o);
  if(!K8()?.nine(on||pv?'wardrobe_selected':'wardrobe_normal',x,y,w,h))box(x,y,w,h,on?'#75421b99':pv?'#4a2d1599':'#25140d99',on||pv?gold:line);
  text(o.name,x+16,y+18,20,on||pv?gold:ink,'left',o.src?186:150,brush);
  text((o.src||OUTFIT_SRC[o.id]||'').replace('获取来源待定','来源待定'),x+16,y+39,13,soft,'left',182);
  btn(x+w-78,y+9,66,36,on?'当前':lk?'未解锁':'换上',on,!lk);
  if(!on&&!lk)hits.push({...rect(x+w-78,y+9,66,36),fn:()=>{if(o.src&&!window.GX_CF){if(O.get()!==o.id)O.setQuiet(o.id),S.hero.outfit=o.id;YEGX_BP.set(o.v);try{toast('已换装：'+o.name,1300)}catch(e){}}else O.set(o.id);wsel=wKey(o)}});
  hits.push({x,y,w,h,fn:()=>{wsel=wKey(o)}});
 });
 if(!so.src)text('获取来源：'+(OUTFIT_SRC[so.id]||'待定').replace('获取来源待定','待定')+(locked(so)?'（未解锁）':''),627,628,17,gold,'left',330);
 else so.desc.forEach((t,i)=>text(t,627,617+i*23,17,gold,'left',560));
 // 作者 12-22：「行走动作」一行取消，一律八向行走
 try{if(window.WALK8&&!WALK8.on)WALK8.set(true)}catch(e){}
}
function saves(m){
 center('存档',710,142,34,gold,180,brush);
 btn(1055,121,143,40,'返回主界面');hits.push({...rect(1055,121,143,40),fn:()=>R201_BAG.home(m)});
 for(let i=0;i<3;i++){
  const d=R201_BAG.sread(String(i+1)),y=172+i*144,on=i===m.saveSel;
  const k8=K8();
  if(!k8?.nine(on?'save_selected':'save_normal',248,y,952,136))box(248,y,952,136,on?'#72431a99':'#190e0990',on?gold:line);
  const im=R201_BAG.TH['party_'+Math.min(5,1+(d?.party?.length||0))];
  if(d&&im?.naturalWidth){
   const sw=163*3.22;
   C.drawImage(im,Math.max(0,Math.min(im.width-sw,420-sw/2)),0,sw,163,269,y+18,322,100)
  }else if(!k8?.center('empty_save',430,y+68,94,88)){C.save();C.globalAlpha=.48;image(art.book,396,y+26,74,84);C.restore()}
  if(!k8?.nine('save_thumbnail',269,y+18,322,100))box(269,y+18,322,100,'transparent','#a97a44');
  text('存档'+'一二三'[i]+'   ·   '+(d?d.title||'某处':'空存档'),646,y+(d?34:68),27,on?gold:ink,'left',520,brush);
  if(d){
   text('叶孤星   '+d.hero.lv+' 级  ·  '+(d.hero.realm||''),646,y+72,19,ink);
   text(new Date(d.t).toLocaleString('zh-CN',{hour12:false}),646,y+104,17,soft)
  }
 }
 const active=m.saveSel!=null,exists=active&&!!R201_BAG.sread(String(m.saveSel+1));
 text(active?'已选存档'+'一二三'[m.saveSel]+(exists?' · 再存会覆盖':''):'请选择一个存档位',254,632,20,soft);
 btn(758,606,208,52,'存档',true,active);btn(984,606,208,52,'读档',true,exists)
}
// 保留技能树、任务追踪与接取、神器解封、出战选择和妖兽收集的原始业务逻辑。
function shared(m){
 const L=menuLayout(),B=L.body;
 if(m.tab===3)portraits(m);
 const theme={id:'wood',title:gold,titleLine:'#261106',text:ink,sub:soft,dim:'#b49779',gold:'#d9a767',gold2:gold,line:'#92683e',slot:'#47291888',cTop:'#452a1c',cBot:'#24130e',cOff:'#1d110d'};
 const keep={...UI},prev=window.BAG_DARK;
 C.save();
 try{
  Object.assign(UI,theme);window.BAG_DARK=m.tab===4;
  C.beginPath();C.rect(B.x,B.y,B.w,B.h);C.clip();
  if(m.tab===3)drawSkills(B,L);else drawQuest(B)
 }finally{Object.assign(UI,keep);window.BAG_DARK=prev;C.restore()}
}
function draw(){
 const m=S.menu;if(!m)return;
 if(!party().includes(m.who))m.who='hero';
 hits=[];C.save();
 try{
  C.imageSmoothingEnabled=true;C.imageSmoothingQuality='high';
  C.fillStyle='#20110a';C.fillRect(0,0,W,H);
  const base=split(m)?art.split:art.wide;
  if(!base.naturalWidth){
   center('问道录',640,350,44,gold,240,brush);
   btn(1173,33,80,36,'关闭');return
  }
  image(base,0,0,W,H);
  const i=page(m);
  if(art.selected.naturalWidth)C.drawImage(art.selected,0,124*i,300,124,16*scale,(123+62*rowOf(i))*scale,150*scale,62*scale);
  if(split(m)){
   const mi=memberInfo(m.who),fx=gear.activeFx(m.who);
   C.save();C.scale(scale,scale);C.translate(160,46);
   try{
    stage(m,mi,fx);
    if(!i)profile(m,mi,fx);else if(i===1)equipment(m);else bag(m,mi)
   }finally{C.restore()}
   portraits(m)
  }else if(i===8)wardrobe();else if(i===9)saves(m);else shared(m);
  if(S.toast&&S.toast!==m.previousToast)drawToast(0)
 }finally{C.restore()}
}
function turn(m,i){
 if(m.tab===4&&i!==4&&window.R287?.QB)R287.QB.mode='book';
 Object.assign(m,{tab:i,savePage:i===9,saveSel:null,sel:null,eqInfo:null,eqPick:null,filter:'',gearPage:0,inlay:null,rWheel:false,bagPage:0,bagCat:'gear'});
 if(i===2&&!contents(m).length)m.bagCat=Object.keys(cats).find(k=>bagIds().some(id=>category(id)===k))||'gear';
 hits=[]
}
function open(who='hero'){
 if(battle)return;
 openMenu();S.menu.who=party().includes(who)?who:'hero'
}
const enter=openMenu,update=menuUpdate;
openMenu=function(){
 const result=enter.apply(this,arguments);
 if(S.menu){S.menu.previousToast=S.toast;hits=[]}return result
};
menuUpdate=function(){
 const m=S.menu,t=input.tapped;
 if(!m||window.R154_OPEN?.()||window.R160_OPEN?.()||window.SKWIN_OPEN?.()||window.R135G_OPEN?.())return update.apply(this,arguments);
 if(choice||dialog||sysPanel||GEAR_TIP.isOpen()||!t)return;
 const L=menuLayout();
 if(t.key==='Escape'||inR(t,L.close)){
  consumeTap();
  if(t.key&&(m.inlay||m.rWheel)){if(m.rWheel)m.filter='';m.inlay=null;m.rWheel=false}
  else closeMenu();return
 }
 const i=L.tabs.findIndex(r=>inR(t,r));
 if(i>=0){consumeTap();turn(m,i);playSnd('ui_click');return}
 if(split(m)||m.tab===3){
  const member=L.members.find(r=>inR(t,r));
  if(member){
   consumeTap();m.who=member.k;if(m.rWheel)m.filter='';m.inlay=null;m.rWheel=false;m.gearPage=0;
   hits=[];playSnd('ui_click');return
  }
 }
 if(!m.savePage&&m.tab>=3&&m.tab<=7){
  if(inR(t,L.body))return update.apply(this,arguments);
  consumeTap();return
 }
 consumeTap();
 const h=hits.find(r=>inR(t,r));
 if(h){playSnd('ui_click');h.fn();hits=[];return}
 if(m.rWheel&&m.tab===1){R.book.tap(m,{x:t.x/scale-160,y:t.y/scale-46});if(!m.rWheel)m.filter='';return}
 if(page(m)===9)R201_BAG.saveTap(t,m)
};
function tipFrame(x,y,w,h){
 box(x,y,w,h,gradient(y,h,'#41291b','#23160f','#190e0b'),gold,10);
 box(x+5,y+5,w-10,h-10,'transparent',line,7)
}
function tipButton(b){
 const {x,y,w,h}=b.r;btn(x,y,w,h,b.label,b.label!=='关闭')
}
window.R833={open,draw,mapButton,locate,outfitRect,tipFrame,tipButton,statCells};
})();
