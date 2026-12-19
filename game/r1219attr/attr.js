// R1219 · 问道录「人物」页：点属性看解释，点随身装备看完整词条。
// 解释框用 Codex R440「乌木描金」面板（r505ui/panel.webp）九宫格，不画代码框；
// 装备详情沿用问道录装备页的 GEAR_TIP（book833），其外框与按钮也换成同一套乌木描金手绘件。
// 只读不改：属性数值照 r833/book.js profile() 的算法显示；解释文字按 r389_gear / r467_gearfuse / r854/combat / r831/system 里的真实结算写。
(()=>{
'use strict';
if(!window.R833||typeof menuUpdate!=='function')return;
const C=ctx,scale=8/9;
const kai='"GuxingWKB","R201WK",'+FONT,brush='"R201MS",'+BRUSH;
const ink='#fff0d4',soft='#dec5a2',gold='#ffdb96',jade='#9ae3bb';
const art={};
for(const k of ['panel','confirm_yes','confirm_no']){const im=new Image();im.src='r505ui/'+k+'.webp?v=1';art[k]=im;window.IMG_GUARD?.bump?.(im)}
const ok=im=>im&&im.complete&&im.naturalWidth>0;
const local=(x,y,w,h)=>({x:(x+160)*scale,y:(y+46)*scale,w:w*scale,h:h*scale});
const inR2=(t,r)=>t.x>=r.x&&t.x<r.x+r.w&&t.y>=r.y&&t.y<r.y+r.h;

// ---------- 乌木描金九宫格 ----------
function nine(im,x,y,w,h,c,d){
 const W0=im.naturalWidth,H0=im.naturalHeight;d=Math.min(d,w/2,h/2);
 const sx=[0,c,W0-c,W0],sy=[0,c,H0-c,H0],dx=[x,x+d,x+w-d,x+w],dy=[y,y+d,y+h-d,y+h];
 for(let i=0;i<3;i++)for(let j=0;j<3;j++){
  const sw=sx[i+1]-sx[i],sh=sy[j+1]-sy[j],dw=dx[i+1]-dx[i],dh=dy[j+1]-dy[j];
  if(sw>0&&sh>0&&dw>0&&dh>0)C.drawImage(im,sx[i],sy[j],sw,sh,dx[i],dy[j],dw,dh)
 }
}
function panel(x,y,w,h){
 C.save();C.shadowColor='rgba(0,0,0,.55)';C.shadowBlur=18;C.shadowOffsetY=6;
 nine(art.panel,x,y,w,h,92,46);C.restore()
}
function text(t,x,y,z=17,col=ink,align='left',f=kai,w){
 C.save();C.font=(f===brush?'400 ':'600 ')+z+'px '+f;C.textAlign=align;C.textBaseline='middle';C.fillStyle=col;
 C.shadowColor='#080200';C.shadowOffsetY=1;C.shadowBlur=2;
 if(w)C.fillText(String(t),x,y,w);else C.fillText(String(t),x,y);C.restore()
}
function wrap(t,z,w){C.save();C.font='600 '+z+'px '+kai;const out=[];
 // 数字、百分号、小数点连成一段不拆；句读不放在行首
 for(const para of String(t).split('\n')){let line='';
  for(const tok of para.match(/[0-9.%+\-–]+|./gu)||[]){
   if(C.measureText(line+tok).width>w&&line&&!/^[，。；、：）」]/.test(tok)){out.push(line);line=tok}else line+=tok}
  out.push(line)}
 C.restore();return out}
// ---------- 属性解释（照代码里的真实算法写）----------
const WX='金木水火土',EL=['jin','mu','shui','huo','tu'];
const TIP={
 exp:['修为','升到下一级还差多少修为。打怪、做任务都会得修为，攒满自动升级；饰品上的「悟性」能让每场多得几成。'],
 rage:['怒气','战斗中逐渐积攒，满 100 就能施放此人的绝招。开战时的起始怒气可由「怒意」提高。'],
 crit:['暴击','出手打出暴击的额外几率。基础暴击率 15%，这一项直接往上加；暴击那一下按 1.8 倍伤害算。来自装备副属性和套装。'],
 cd:['暴击增伤','打出暴击的那一下，在 1.8 倍之上再多几成伤害。来自装备副属性，最多 +50%。'],
 pj:['破防','算伤害时，对方的防御按这几成少算。最多 50%。来自装备副属性；洛尘的昼夜轮自带基础破防。'],
 penFlat:['穿透','破防之后，再把对方防御直接减去这么多点。上限随等级提高：1–10 级 2 点、11–20 级 4 点、21–30 级 8 点，之后每十级加 2 点，最高 20 点。'],
 heal:['治疗强度','此人放出的治疗回得更多：（招式治疗量 + 武器基础治疗）×（1 + 治疗强度）。来自装备副属性和套装；洛尘的昼夜轮另有加成。'],
 xx:['吸血','打中妖物后，按打掉的气血的这几成回给自己。来自装备副属性（叶孤星「吞噬」一招另按招式算）。'],
 hlP:['回灵','每出手一次，回复灵力上限的这几成。特殊属性：只能在饰品强化到 +5 时领悟。'],
 guard:['减伤','受到的伤害减少几成。来自玄岩、镇岳、凝霜等套装和装备副属性，合计最多 30%。'],
 fz:['反震','挨打时把这一下伤害的几成震回给出手的妖物（不会把它直接震死）。来自装备副属性，最多 25%。特殊属性：只能在饰品强化到 +5 时领悟。'],
 dx:['定心','被冰封、眩晕或被拖慢行动条后，有这么大的机会当场挣脱。来自装备副属性，最多 50%。特殊属性：只能在饰品强化到 +5 时领悟。'],
 xj:['先机','每次出手后，有这么大的几率立刻再出手一次；触发后 3 回合内不再触发。全身合计最多 30%。特殊属性：只能在兵器强化到 +5 时领悟。'],
 ny:['怒意','开战时怒气先有这么多点，绝招来得更早。来自装备副属性，最多 50 点。特殊属性：只能在兵器强化到 +5 时领悟。'],
 ke:['克制','用本身的五行打被你正克的妖物时，伤害多几成（次克不算）。来自火系套装和装备副属性，最多 30%。特殊属性：只能在兵器强化到 +5 时领悟。'],
 regen:['回血','每出手一次，回复气血上限的这几成。来自木系套装和装备副属性。'],
 mpRegen:['回灵点数','每出手一次，固定回复这么多点灵力。装备副属性最多 8 点，水系、凝霜套装另加。'],
 tx:['调息','每打赢一场，回复气血和灵力上限的这几成。饰品独有，最多 30%。'],
 hk:['抗克制','被克制你的妖物打中时，因被克而多挨的那一截伤害少几成。来自装备副属性，最多 50%。'],
 jc:['聚财','打赢后这一场得到的灵石多几成。全队合计，最多 50%。特殊属性：只能在饰品强化到 +5 时领悟。'],
 wu:['悟性','全队经验加成：打赢后这一场得到的修为多几成，全队合计，最多 50%。特殊属性：只能在饰品强化到 +5 时领悟。（兵器上的「经验加成」是各人自己的）'],
 jbing:['冰系伤害','出手时伤害多这几成（冰、雷、风三样合计最多 30%）。数值很小，聊胜于无。'],
 jlei:['雷系伤害','出手时伤害多这几成（冰、雷、风三样合计最多 30%）。数值很小，聊胜于无。'],
 jfeng:['风系伤害','出手时伤害多这几成（冰、雷、风三样合计最多 30%）。数值很小，聊胜于无。'],
 jy:['经验加成','打赢后修为多几成，每人只算自己：只看本人手中兵器上的「经验加成」词条（每条最高 20%，五条都是可到 100%）加上本人兵器镶的经验宝石（每颗最高 20%），每人最多 160%，不与队友合计。谁带谁多得，等级会拉开。到本章等级上限后多出来的不加。'],
 xb:['寻宝','打赢后每样战利品掉落的机会多几成。全队合计，最多 50%。特殊属性：只能在饰品强化到 +5 时领悟。'],
 dmg:['五行增伤','凡是带五行的招式，伤害都多几成；与那一行的「五行伤害」加在一起最多 50%。来自镶嵌的灵珠和装备副属性。'],
 resA:['五行减伤','被带五行的妖物打中时，伤害少几成。最多 40%。来自镶嵌的灵珠和装备副属性。'],
 el:['五行攻击','此人本身属这一行时（叶孤星看手中兵器的五行，队友看本命灵根），每一下伤害多几成。每行最多 50%。来自装备副属性。'],
 dmgX:['五行伤害','招式属于这一行时伤害多几成；与「五行增伤」合计最多 50%。来自镶嵌的灵珠和装备副属性。']
};
window.R1219ATTR_TIP=TIP;   // R1220：剑炉页点属性也看这份解释
const ORDER=['crit','cd','pj','penFlat','heal','xx','hlP','guard','fz','dx','xj','ny','ke','regen','mpRegen','tx','hk','jc','wu','xb','dmg','resA'];
const percent=v=>+(100*(v||0)).toFixed(2)+'%';
function value(k,fx,who){
 if(k==='jy')return (window.R1219JY?R1219JY.pct('hero'):0)+'%';
 if(k==='penFlat')return (fx[k]||0)+' 点';
 if(k==='heal')return R831.strength(who)+'%';
 if(k==='ny'||k==='mpRegen')return String(fx[k]||0);
 return percent(fx[k])
}
const SLOT={weapon:'武器',armor:'衣甲',wrist:'护腕',shoe:'鞋履',acc:'饰品'};
const WHERE={weapon:'城镇兵甲坊可以买到，剑炉可以打造；打怪和野外宝箱也会掉落。',armor:'城镇兵甲坊可以买到，剑炉可以打造；打怪和野外宝箱也会掉落。',
 wrist:'城镇兵甲坊可以买到，剑炉可以打造；打怪和野外宝箱也会掉落。',shoe:'城镇兵甲坊可以买到，剑炉可以打造；打怪和野外宝箱也会掉落。',acc:'饰品较难得：打怪、野外宝箱偶有掉落，也可在剑炉打造。'};

let pop=null; // {title,val,body,anchor}
function active(){
 const m=S.menu;
 return m&&m.tab===0&&!m.savePage&&!m.inlay&&!m.rWheel&&!(window.GEAR_TIP&&GEAR_TIP.isOpen())&&!sysPanel&&!choice&&!dialog
}
function eqOf(who){try{return GEAR5.eqOf(who)||{}}catch(e){return {}}}
function hotspots(){
 const m=S.menu,who=m.who,mi=memberInfo(who),fx=GEAR5.activeFx(who),out=[];
 out.push({r:local(645,138,585,28),k:mi.ally?'rage':'exp',val:mi.ally?(allyState(who).rage||0)+' / 100':R854.label()});
 if(R833.statCells)R833.statCells().forEach(c=>out.push({r:local(c.x-6,c.y-12,c.w+4,24),k:c.k,val:value(c.k,fx,who)})); // R1219小修 P8：跟分组后的排版走
 else ORDER.forEach((k,i)=>{const x=652+i%3*200,y=226+28*Math.floor(i/3);out.push({r:local(x-6,y-13,186,26),k,val:value(k,fx,who)})});
 for(const [i,pre] of [['el','el_'],['dmgX','dmg_']].map((a,i)=>[i,a])){
  const y=494+32*i;out.push({r:local(645,y-14,104,28),k:pre[0],val:''});
  EL.forEach((e,j)=>{const x=757+j*97;out.push({r:local(x-8,y-14,95,28),k:pre[0],el:j,val:percent(fx[pre[1]+e])})})
 }
 Object.keys(SLOT).forEach((s,i)=>{const x=698+i*121;out.push({r:local(x-50,590,100,94),slot:s,id:eqOf(who)[s]})});
 return out
}
function openAttr(h){
 const d=TIP[h.k];if(!d)return;
 const title=h.el!=null?d[0]+' · '+WX[h.el]:d[0];
 pop={title,val:h.val,body:d[1],anchor:h.r}
}
function openSlot(h){
 const m=S.menu;
 if(h.id){
  if(window.R818&&h.id===R818.ID){Object.assign(m,{tab:1,filter:'weapon',gearPage:0,inlay:null});R818.book.open(m);return}
  const slot=ITEM_DB[h.id].slot,who=m.who;
  const btns=[{label:'卸下',on:()=>{if(S.menu!==m||m.who!==who||eqOf(who)[slot]!==h.id)return;R103_EQ.unequip(slot);try{GEARFUSE.heroSync()}catch(e){}}}];
  if(GEARFUSE.socksOf(h.id))btns.push({label:'镶嵌',on:()=>{Object.assign(m,{tab:1,filter:slot,gearPage:0,rWheel:false,inlay:{id:h.id,hole:Math.max(0,GEARFUSE.gemsOf(h.id).findIndex(t=>!t)),pick:null,pg:0}})}});
  btns.push({label:'关闭'});
  GEAR_TIP.open(h.id,{book833:true,anchor:h.r,cmp:null,who:memberInfo(who).name,btns});
 }else pop={title:SLOT[h.slot]+'空缺',val:'',body:WHERE[h.slot],anchor:h.r}
}

// ---------- 画 ----------
function drawPop(){
 if(!pop)return;
 if(!active()){pop=null;return}
 if(!ok(art.panel))return;
 const w=392,pad=38,bodyW=w-pad*2,lines=wrap(pop.body,17,bodyW),h=pad*2+34+lines.length*26+4;
 const a=pop.anchor;let x=Math.round(a.x+a.w/2-w/2);x=Math.max(700,Math.min(W-w-14,x));
 let y=a.y+a.h+6;if(y+h>H-8)y=a.y-h-6;y=Math.max(8,y);
 panel(x,y,w,h);
 text(pop.title,x+pad,y+pad+12,24,gold,'left',brush,w-pad*2-110);
 if(pop.val)text(pop.val,x+w-pad,y+pad+13,19,jade,'right',kai,120);
 lines.forEach((l,i)=>text(l,x+pad,y+pad+46+i*26,17,soft));
}
const draw0=R833.draw;
R833.draw=function(){const r=draw0.apply(this,arguments);try{C.save();drawPop()}finally{C.restore()}return r};

// ---------- 点按 ----------
const up0=menuUpdate;
menuUpdate=function(){
 const t=input.tapped;
 if(pop&&t){consumeTap();pop=null;try{playSnd('ui_click')}catch(e){}return}
 if(t&&!t.key&&active()&&!(window.R154_OPEN?.()||window.R160_OPEN?.()||window.SKWIN_OPEN?.()||window.R135G_OPEN?.())){
  try{
   const h=hotspots().find(o=>inR2(t,o.r));
   if(h){consumeTap();try{playSnd('ui_click')}catch(e){}if(h.slot)openSlot(h);else openAttr(h);return}
  }catch(e){console.warn('R1219 attr',e)}
 }
 return up0.apply(this,arguments)
};

// ---------- 装备详情弹层：外框、按钮换成乌木描金手绘件（失败时退回原样）----------
const frame0=R833.tipFrame,button0=R833.tipButton;
R833.tipFrame=function(x,y,w,h){if(!ok(art.panel))return frame0.apply(this,arguments);panel(x,y,w,h)};
R833.tipButton=function(b){
 const main=b.label!=='关闭',im=main?art.confirm_yes:art.confirm_no;
 if(!ok(im))return button0.apply(this,arguments);
 const {x,y,w,h}=b.r;C.save();C.drawImage(im,x,y,w,h);C.restore();
 C.save();C.font='700 21px '+kai;C.textAlign='center';C.textBaseline='middle';
 if(main){C.fillStyle='rgba(255,236,190,.45)';C.fillText(b.label,x+w/2,y+h/2+2,w-16);C.fillStyle='#22120a'}else{C.shadowColor='#080200';C.shadowBlur=2;C.shadowOffsetY=1;C.fillStyle='#f6e7c6'}
 C.fillText(b.label,x+w/2,y+h/2+1,w-16);C.restore()
};
window.R1219_ATTR={TIP,close:()=>{pop=null},isOpen:()=>!!pop};
})();
