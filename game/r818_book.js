// R833 共用头像与日月双珠。昼夜轮在装备页内部打开，沿用原灵窍坐标。
(()=>{
'use strict';
const R=R818,{LC,images:I}=R,C=ctx;
const gold='#ffda90',white='#fff3d9',muted='#dabf9c',purple='#debcff',sun='#fff1c2',line='#896338';
const font='"LXGW WenKai","Kaiti SC","STKaiti",'+FONT;
const portraits={hero:['NA01',.681,.284,.26],yunting:['YT02',.768,.315,.292],linxue:['LX03',.679,.411,.393],luochen:['LC02',.558,.339,.304],shenle:['SL03',.702,.358,.304]};
for(const a of Object.values(portraits)){const img=new Image();img.src='r157/sel/'+a[0]+'.webp';a.push(img)}
function text(t,x,y,z=17,col=white,align='left',w=600,f=font){
 C.font='600 '+z+'px '+f;C.fillStyle=col;C.textAlign=align;C.textBaseline='middle';C.fillText(t,x,y,w)
}
function box(x,y,w,h,fill,edge=line,n=1){
 C.fillStyle=fill;C.strokeStyle=edge;C.lineWidth=n;C.beginPath();
 C.roundRect(x+.5,y+.5,w-1,h-1,5);C.fill();C.stroke()
}
function rule(x,y,w){if(window.R882?.on?.()&&R882.hline(w>=400?'divider_long':'divider_short',x,y,w))return;C.fillStyle=line;C.fillRect(x,y,w,1)}
const K8=()=>window.R882?.on?.()?window.R882:null; // R882 手绘部件（?r882off 退回）
function btn(x,y,w,t,on=false){const k8=K8();if(k8&&(t==='‹'||t==='›')){if(k8.btn(x,y,w,34,'','normal',{size:'mini'})){k8.center(t==='‹'?'arrow_left':'arrow_right',x+w/2,y+17,12,18);return}}if(k8?.btn(x,y,w,34,t,on?'primary':'normal'))return;box(x,y,w,34,on?'#78421e':'#2e1c11',on?gold:line);text(t,x+w/2,y+17,17,on?white:gold,'center',w-6)}
function icon(id,x,y,r,t){
 C.save();
 if(t&&window.R815)R815.inlay(id,t,x,y,r);else itemIcon(id,x,y,r);
 C.restore()
}
const hit=(p,x,y,w,h)=>p.x>=x&&p.x<x+w&&p.y>=y&&p.y<y+h;
const party=()=>Object.keys(portraits).filter(k=>partyList().includes(k));
function orbs(s){
 const a=performance.now()*.00059;
 for(const [im,n,t] of [[I.sun,s.d,a],[I.moon,s.n,a+Math.PI]]){
  if(!im.naturalWidth)continue;
  const d=Math.sin(t),z=(51+8*n)*(1+.105*d),x=311+130*Math.cos(t),y=258+30*d-18*Math.cos(t); // R1219小修 E9：轨道放宽到立绘两侧，并改画在立绘背后（r833/book.js stage）
  C.save();C.globalAlpha=Math.min(1,.78+.065*n+.04*d);
  C.filter='brightness('+(.82+.12*n+.04*d)+')';C.drawImage(im,x-z/2,y-z/2,z,z);C.restore()
 }
}
const title=e=>e.fixed?'常驻':e.side==='day'?'日辉':'月华';
const tone=e=>e.side==='day'?sun:purple;
const effect=(e,k=e.side)=>R.pretty(...e[k]);
const gemName=e=>ITEM_DB[e.id].name.split('（')[0];
function focus(m,i){m.rSlot=i;m.rChoice=null;m.rBlocked=false}
function chooseGem(m,q){
 m.rBlocked=!!q?.blocked;
 m.rChoice=m.rBlocked?null:q?.tok||null;
}
function grid(m){
 const inv=R.inventory(true),pages=Math.max(1,Math.ceil(inv.length/8));
 const p=m.rGemPage=Math.min(pages-1,m.rGemPage||0);
 return {rows:inv.slice(p*8,p*8+8),pages,p}
}
function detail(m,s){
 const b=R.base(),a=R.gems(),n=a.length,selected=m.rSlot;
 text('昼夜轮 +7',651,96,29,gold,'left',200,BRUSH);
 text('洛尘本命 · '+R844.realm(R844.stage(true))+'阶 · 剑炉进阶',832,96,16,muted);
 btn(1140,79,91,'返回');
 const columns=[['本身',['攻击',b.atk],['基础治疗',b.baseHeal],['治疗强度',+R831.strength('luochen').toFixed(2)+'%'],['基础破防',b.break+'%']],
 ['御兽',['降服妖兽概率',b.tame+'%'],['妖兽攻击',b.beastAtk+'%'],['妖兽防御',b.beastDef+'%']]];
 if(window.GX_RELEASE){
  const own=columns[0];
  columns[1]=['治疗',own[2],own[3]];
  columns[0]=['本身',own[1],own[4]];
 }
 columns.forEach(([t,...list],i)=>{
  const x=655+i*303;
  text(t,x,139,21,gold,'left',110,BRUSH);rule(x+58,139,208);
  list.forEach(([k,v],j)=>{text(k,x,165+23*j);text('+'+v,x+262,165+23*j,17,gold,'right')});
 });
 if(!window.GX_RELEASE) text('降服待开放 · 攻防限契约兽',958,237,14,muted);
 const stamps=R831.marks(R.ID);
 if(stamps.length)text('词印  '+stamps.map(l=>R831.lineText(l).replace(' ','')).join('  '),958,258,14,gold,'left',269);
 if(!K8()?.nine('cycle_banner',643,273,593,37))box(643,273,593,37,'#482812ad');
 text('昼夜流转',659,292,20,gold,'left',104,BRUSH);
 text('切换昼夜首招增伤 35%，蚀日五件 50%',784,292,17);
 text('灵窍  '+a.filter(Boolean).length+' / '+n,651,330,19,gold);
 text(n===6?'六窍已开':'每破一境开一窍',805,330,15,muted);
 text('破防和穿透常驻，其他同面 ×1.5',1227,330,15,gold,'right');
 for(let i=0;i<6;i++){
  const x=644+301*(i%2),y=348+55*Math.floor(i/2),e=R.convert(a[i]),on=i===selected;
  const edge=e?(e.side==='night'?'#9460cf':'#ffe6a0'):i<n?line:'#503927';
  const k8=K8();
  if(k8&&k8.nine(on?'inlay_row_selected':'inlay_row_normal',x,y,290,48)){if(e)k8.center(on?'socket_selected':'socket_set',x+25,y+24,40,40);else if(i<n)k8.center('socket_empty',x+25,y+24,28,28);else k8.center('socket_sealed',x+25,y+24,28,28)}
  else{box(x,y,290,48,e?e.side==='night'?'#1b0d29':'#4a351d':on?'#583419':'#170f0ccb',edge,e?2:1);
  if(on)box(x-3,y-3,296,54,'transparent','#fff3d0',1.3)}
  if(e){
   icon(e.id,x+25,y+24,21,e.t);text(title(e),x+53,y+15,16,tone(e));
   text(gemName(e),x+102,y+15,15,white,'left',162);
   text(effect(e),x+53,y+35,15,tone(e));
   if(!e.fixed)text((e.side==='night'?'昼转':'夜转')+effect(e,e.side==='night'?'day':'night'),x+277,y+35,14,muted,'right',123)
  }else text(i<n?'可镶嵌':['凝丹开启','引魂开启','归元开启'][i-3],x+145,y+24,17,i<n?gold:'#ad9277','center')
 }
 for(const [i,k]of ['night','day'].entries()){
  const fx=GEAR5.activeFx('luochen');
  const desc=R.pretty('break',fx.pj*100)+' · '+R.pretty('penFlat',fx.penFlat)+'  '+Object.entries(s[k]).filter(([key])=>!['break','penFlat'].includes(key)).map(([key,v])=>R.pretty(key,v)).join('  ·  ');
  text((i?'日辉×'+s.d:'月华×'+s.n)+'：'+(desc||'未激活'),650,526+24*i,16,i?sun:purple,'left',578)
 }
 rule(646,568,585);
 const {rows,pages,p}=grid(m);
 btn(644,586,38,'‹');btn(1197,586,38,'›');
 rows.forEach(({gid,n,tok,blocked},i)=>{
  const x=696+i*62;
  if(!K8()?.nine(m.rChoice===tok?'orbit_item_selected':'orbit_item_normal',x,577,52,51))box(x,577,52,51,'#1b110e',m.rChoice===tok?white:line,m.rChoice===tok?2:1);
  C.save();
  if(blocked)C.filter='grayscale(100%)';
  icon(gid,x+26,602,22,tok);
  C.restore();
  if(blocked){
   box(x,577,52,51,'#17191c99','#77797c');
   text('禁镶',x+26,596,14,'#e1e3e5','center')
  }
  if(n>1)text('×'+n,x+3,619,13,white)
 });
 if(!rows.length)text('乾坤袋中暂无可用宝石',933,602,17,muted,'center');
 const e=R.convert(m.rChoice||a[selected]);
 text((p+1)+'/'+pages,664,657,15,muted,'center');
 if(m.rBlocked)text(GEARFUSE.GEM_NOTICE.weapon,699,658,16,'#ffc39b');
 else text(e?gemName(e)+' · '+title(e)+'  '+effect(e):'选中灵窍，再选择宝石',699,658,16,e?tone(e):muted,'left',302);
 btn(1018,641,91,'取下');btn(1120,641,111,a[selected]?'替换':'镶嵌',!!m.rChoice)
}
function open(m){
 m.eqInfo=null;m.rWheel=true;m.rGemPage=0;focus(m,Math.max(0,R.gems().findIndex(t=>!t)));
}
function tap(m,t){
 if(hit(t,1135,70,110,49)){m.rWheel=false;return}
 if(hit(t,644,348,602,165)){
  const i=Math.floor((t.y-348)/55)*2+Math.floor((t.x-644)/301);
  if(i<R.slots())focus(m,i);return
 }
 const {rows,pages,p}=grid(m);
 if(hit(t,640,573,50,60)&&p>0)m.rGemPage--;
 if(hit(t,1190,573,50,60)&&p+1<pages)m.rGemPage++;
 if(hit(t,696,573,496,60))chooseGem(m,rows[Math.floor((t.x-696)/62)]);
 const off=hit(t,1014,635,99,50);
 if(off||hit(t,1118,635,120,50)&&m.rChoice){
  if(R.socket(m.rSlot,off?null:m.rChoice)){
   playSnd('ui_confirm');const next=R.gems().findIndex(t=>!t);
   focus(m,off||next<0?m.rSlot:next);
  }
 }
}
R.showBook=()=>{
 if(battle||!S.party?.includes(LC))return;
 openMenu();S.menu.who=LC;R.bind()
};
R.book={portraits,orbs,detail,open,tap};
})();
