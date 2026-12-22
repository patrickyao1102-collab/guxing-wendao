// R1220 · 剑炉其余页签照 R880d 定稿 A 方案「悬剑铜炉」重排（作者 12-20：强化、镶嵌照 A09 / A10；其余页签照合成页 / 强化页同一套版式）
//   版式：左栏（材料 / 宝石 / 单子）· 中间铜炉（主物件居中 + 属性框，炉火是唯一的光）· 右栏（预览 / 结果 + 底部金色主按钮）。
//   只换界面：每一个会动数值的按钮，都把这一下转给原来那一页的点按（坐标换算到原按钮上），规则、数值、扣料、概率一概不碰。
//   装备挑选：点中间的格子或「更换」，左边弹出原来那张装备单子（同一份代码画的、同一份代码点的）；中间格子点开有详情，带「更换」「卸下」。
//   宝石、材料、属性点开都能看详情（作者硬规则）。底图 r1220jl/bg_fuse(_n).webp 是从 Codex 定稿图上裁的，字由代码写。
(()=>{
'use strict';
const K=window.R394&&R394.K,F1=window.R1220F,G=window.GEARFUSE,CR=window.CRAFT;
if(!K||!F1||!G||!CR||!window.R386_KIT)return;
const {BR,KAI,NUM,inR}=R386_KIT,UI=K.UI,H=()=>S.hero,GD=K.GD,GL=K.GL;
const {tx,plateBtn,art,panel}=F1;
const have=id=>((H().bag||{})[id]||0);
const IDX=n=>K.TABS.indexOf(n);
const INK='#f3e2c0',GOLD='#f0c97a',DIM='#8f8270',SUB='#cdbb98',GREEN='#9fe0a0',RED='#ff8a72',HI='#ffd75a';
const ctr=r=>({x:r.x+r.w/2,y:r.y+r.h/2});
art('bg_fuse_n');
const img=(n,r,a)=>{const im=art(n);if(!im)return false;ctx.save();if(a!=null)ctx.globalAlpha*=a;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(im,r.x,r.y,r.w,r.h);ctx.restore();return true;};
// 外框：A 方案底图；noChange = 中间没有「更换」钮的那一张（中间的东西在左栏里挑）
let frameKey='';
function frame(noChange){const fk=UI.tab+'|'+UI.t0;if(fk!==frameKey){frameKey=fk;DET=null;}F1.frame('fuse');if(noChange){const im=art('bg_fuse_n');if(im){ctx.save();ctx.drawImage(im,750,143,120,54,750,143,120,54);ctx.restore();}}}
function orn(x,y,w,title,z){
  tx(title,x,y,z||24,GOLD,'center',BR(),null,400);
  ctx.save();ctx.strokeStyle='rgba(214,170,98,.75)';ctx.lineWidth=1.2;const hw=w/2;ctx.font='400 '+(z||24)+'px '+BR();const tw=ctx.measureText(title).width/2+14;
  ctx.beginPath();ctx.moveTo(x-hw,y);ctx.lineTo(x-tw,y);ctx.moveTo(x+tw,y);ctx.lineTo(x+hw,y);ctx.stroke();
  ctx.fillStyle='rgba(232,190,110,.9)';for(const s of [-1,1]){ctx.beginPath();const cx=x+s*(tw+2);ctx.moveTo(cx,y-3);ctx.lineTo(cx+s*4,y);ctx.lineTo(cx,y+3);ctx.lineTo(cx-s*4,y);ctx.fill();}ctx.restore();}
const hline=(x0,x1,y,a)=>{ctx.save();ctx.fillStyle='rgba(190,150,92,'+(a||.35)+')';ctx.fillRect(x0,y,x1-x0,1);ctx.restore();};
function wrapT(s,x,y,w,z,col,lh,maxL,al){ctx.save();ctx.font='500 '+z+'px '+KAI();const L=[];let t='';for(const ch of String(s||'')){if(ctx.measureText(t+ch).width>w&&t&&!/[，。、；：！？」）%]/.test(ch)){L.push(t);t=ch;}else t+=ch;}if(t)L.push(t);ctx.restore();
  const n=Math.min(L.length,maxL||99);for(let i=0;i<n;i++)tx(L[i],al==='center'?x+w/2:x,y+i*lh,z,col||SUB,al||'left',KAI(),null,500);return n;}
// 选中的那一行：淡淡一层金（不画框）
function rowHi(r){ctx.save();const g=ctx.createLinearGradient(r.x,0,r.x+r.w,0);g.addColorStop(0,'rgba(210,160,80,.30)');g.addColorStop(1,'rgba(210,160,80,.03)');ctx.fillStyle=g;ctx.fillRect(r.x,r.y,r.w,r.h);ctx.restore();}
function sayBar(now){if(!K.saying(now))return;ctx.save();ctx.font='600 16px '+KAI();const w=Math.min(1180,ctx.measureText(K.smith()+'：'+UI.say).width+40);ctx.fillStyle='rgba(12,7,3,.88)';ctx.fillRect(640-w/2,684,w,32);ctx.restore();tx(K.smith()+'：'+UI.say,640,700,16,GOLD,'center',KAI(),1160);}
const pulse=(now,s,x,y,z)=>{ctx.save();ctx.globalAlpha=.55+.25*Math.sin(now/400);tx(s,x,y,z||15,GOLD,'center',KAI(),100,600);ctx.restore();};
function slotIcon(r,id,rad,alpha){img('slot',r,alpha);if(id)try{itemIcon(id,r.x+r.w/2,r.y+r.h/2,rad||r.w*.32);}catch(e){}}
// ---------- 中间：铜炉上的主物件 + 属性框（同合成页）----------
const MCR={x:586,y:150,w:110,h:110},MC={x:641,y:205},B_CHANGE={x:757,y:151,w:106,h:38};
const BOX_Y=j=>j===0?343:375+(j-1)*27,BOX_R=j=>({x:492,y:BOX_Y(j)-13,w:296,h:26});
const B_BIG={x:947,y:583,w:243,h:68};
const GR=id=>{const g=Math.max(0,G.gradeOf(id));return G.GRADES[g]||['',INK];};
function mainStat(id){const it=ITEM_DB[id]||{},ord=['weapon','wrist','acc'].includes(it.slot)?['atk','baseHeal','def','maxhp','spd','maxmp']:['def','maxhp','spd','maxmp','atk'];
  for(const k of ord)if(it[k]>0)return [K.STAT_NAME[k]||k,'+'+it[k]];return ['主属性','—'];}
function splitLine(ln){const t=CR.lineText(ln).replace('会心','暴击'),m=/^(.*?)\s*([+-][\d.]+.*)$/.exec(t);return m?[m[1],m[2]]:[t,''];}
function centerGear(now,id,empty){
  if(id&&ITEM_DB[id]){const rl=G.refLv(id),FX=window.REFINE_FX;
    if(rl&&FX)try{FX.under(MC.x,MC.y,40,Math.min(5,rl),now);}catch(e){}
    try{itemIcon(id,MC.x,MC.y,40);}catch(e){}if(rl&&FX)try{FX.slot(MCR.x,MCR.y,MCR.w,MCR.h,Math.min(5,rl),now);}catch(e){}
    const g=GR(id),nm=ITEM_DB[id].name.replace(/ \+\d+$/,'')+(rl?' +'+rl:'');
    tx(nm,600,289,22,(window.GEAR_COL&&GEAR_COL(id))||INK,'center',BR(),150,400);
    tx(g[0]+'装',701,289,15,g[1],'center',KAI(),52,700);
    const ms=mainStat(id);tx(ms[0],510,343,19,GOLD,'left',KAI(),null,700);tx(ms[1],770,343,19,GOLD,'right',NUM(),null,700);
    const ls=G.linesOf(id),k=G.socksOf(id),t=G.tierOfId(id);
    for(let j=0;j<5;j++){const y=BOX_Y(j+1),ln=ls[j];
      if(ln){const [a,b]=splitLine(ln);tx(a,512,y,16,'#e4d3b0','left',KAI(),170,500);tx(b,768,y,16,G.isTop(ln,t)?HI:'#e4d3b0','right',NUM(),null,600);}
      else if(j===ls.length)tx('空位（最多五条）',512,y,15,'#6f6556','left',KAI(),200,500);}
    tx('孔 '+k+'/3',652,343,15,SUB,'center',KAI(),80,600);
    const ref=G.refSpecial&&G.refSpecial(id);if(ref)tx('强化领悟　'+CR.lineText(ref),640,530,15,HI,'center',KAI(),300,700);
  }else{pulse(now,empty||'点这里选装备',MC.x,MC.y);tx('装备',600,289,20,DIM,'center',BR(),150,400);tx(empty?'':'点中间的格子或「更换」挑一件',640,430,15,DIM,'center',KAI(),290,500);}
}
// 中间格子：点开详情（更换 / 卸下 / 关闭）
function slotHot(id,unload){if(!window.GEAR_TIP||!id||!ITEM_DB[id])return;
  GEAR_TIP.hot(id,MCR,{tap:true,tip:{btns:[{label:'更　换',on:()=>{PK=true;UI.arm=null;}},{label:'卸　下',on:()=>{unload();UI.arm=null;K.snd('ui_click');}},{label:'关　闭'}]}});}
// ---------- 详情框（宝石、材料、属性）----------
let DET=null;   // {id,title,sub,body,btns:[{label,on,kind}]}
const DB={x:380,y:180,w:520,h:330};
function detItem(id,extra){const it=ITEM_DB[id];if(!it)return;DET=Object.assign({id,title:it.name,sub:'',body:it.desc||''},extra||{});K.snd('ui_click');}
function drawDet(){if(!DET)return;ctx.save();ctx.fillStyle='rgba(4,2,1,.62)';ctx.fillRect(0,0,1280,720);ctx.restore();
  panel(DB.x,DB.y,DB.w,DB.h);
  if(DET.icon)try{DET.icon(DB.x+82,DB.y+92);}catch(e){}else if(DET.id){img('slot',{x:DB.x+40,y:DB.y+50,w:84,h:84});try{itemIcon(DET.id,DB.x+82,DB.y+92,28);}catch(e){}}
  tx(DET.title,DB.x+148,DB.y+76,26,GOLD,'left',BR(),DB.w-180,400);
  if(DET.sub)tx(DET.sub,DB.x+148,DB.y+114,17,GREEN,'left',KAI(),DB.w-180,600);
  wrapT(DET.body,DB.x+48,DB.y+164,DB.w-96,16,'#e4d3b0',25,(DET.btns&&DET.btns.length)?4:5);
  const bs=DET.btns||[];bs.forEach((b,i)=>{const r=detBtn(i,bs.length);plateBtn(r,b.label,b.kind||'m',b.ok!==false);});
  if(!bs.length)tx('点任意处关闭',DB.x+DB.w/2,DB.y+DB.h-30,13,DIM,'center',KAI(),null,500);}
const detBtn=(i,n)=>({x:DB.x+DB.w/2-(n*150+(n-1)*16)/2+i*166,y:DB.y+DB.h-74,w:150,h:48});
function tapDet(tp){if(!DET)return false;const bs=DET.btns||[];for(let i=0;i<bs.length;i++)if(inR(tp,detBtn(i,bs.length))){const b=bs[i];DET=null;if(b.on)b.on();return true;}DET=null;K.snd('ui_click');return true;}
// 属性解释（同合成页）
function showAttr(j,id){const TIP=window.R1219ATTR_TIP||{};
  if(!j){const ms=mainStat(id);DET={title:ms[0]+' '+ms[1],body:'主属性：装备本身的数，合成不动它，只有强化会提升。'};K.snd('ui_click');return;}
  const ln=G.linesOf(id)[j-1];if(!ln)return;const k=CR.parse(ln)[0],key=/^dmg_/.test(k)?'dmgX':/^el_/.test(k)?'el':k,t=TIP[key],nm=(G.SUB2[k]||[k])[0];
  const sp=window.R1220ATTR&&R1220ATTR.isSpecial(k)?'（特殊属性）':'';
  DET={title:(t?t[0]:nm)+sp,sub:CR.lineText(ln).replace('会心','暴击'),body:t?t[1]:'装备副属性「'+nm+'」。'};K.snd('ui_click');}
function tapAttr(tp,id){if(!id||!ITEM_DB[id])return false;for(let j=0;j<6;j++)if(inR(tp,BOX_R(j))){if(j&&!G.linesOf(id)[j-1])return false;showAttr(j,id);return true;}return false;}
// ---------- 左边弹出原来的装备单子（挑主装备）----------
let PK=null,lastKey='';
const PKR={x:GL.x-6,y:GL.y-6,w:GL.w+12,h:GL.h+12};
function pickerDraw(now,dOld){
  ctx.save();ctx.fillStyle='rgba(6,3,1,.72)';ctx.fillRect(0,98,1280,622);ctx.restore();
  ctx.save();ctx.beginPath();ctx.rect(PKR.x,PKR.y,PKR.w,PKR.h);ctx.clip();try{dOld(now);}catch(e){console.warn('R1220B pick',e);}ctx.restore();
  try{const HT=window.GEAR_TIP&&GEAR_TIP._hot&&GEAR_TIP._hot();if(HT)for(let i=HT.length-1;i>=0;i--){const r=HT[i].r;if(!(r.x>=PKR.x-2&&r.y>=PKR.y-2&&r.x+r.w<=PKR.x+PKR.w+2&&r.y+r.h<=PKR.y+PKR.h+2))HT.splice(i,1);}}catch(e){}
  tx('挑一件放上铜炉',GL.x+GL.w+24,GL.y+GL.h-52,18,GOLD,'left',KAI(),null,700);tx('点空白处收起',GL.x+GL.w+24,GL.y+GL.h-24,14,SUB,'left',KAI(),null,500);
  sayBar(now);}
const sig=()=>JSON.stringify([UI.gsel,UI.gwho,UI.meltId,UI.say,UI.mv]);
function pickerTap(tp,tOld){if(inR(tp,GL)){const s0=sig();const r=tOld(tp);if(sig()!==s0)PK=null;return r;}PK=null;K.snd('ui_click');}
// 进页签时什么都没挑：直接把单子弹出来（铸剑师教学那句「在左边点一件」也对得上）
function autoPick(has){const key=UI.tab+'|'+UI.t0;if(key!==lastKey){lastKey=key;DET=null;PK=has?null:true;}}
function swapTab(i){if(i<0||UI.tab===i)return;try{window.R831&&R831.reset();}catch(e){}try{window.R813&&R813.enter&&R813.enter(i);}catch(e){}UI.tab=i;UI.arm=null;UI.say='';UI.mf=0;UI.mp=0;UI.gp=0;UI.mv=null;K.snd('ui_click');}
const btnLabel=(k,a,b)=>K.armed(k)?a:b;
// 用原来的点按：把新按钮的这一下换算到原按钮中心
const fwd=(t0,r)=>t0(ctr(r));

// =====================================================================================================
// 一、强化（A09）
// =====================================================================================================
const T_REF=IDX('强化');
if(T_REF>=0){
  const dOld=K.DRAW[T_REF],tOld=K.TAP[T_REF];
  const SAND='f_bolingsha',B_QUICK={x:K.B_MOVE.x-211,y:K.B_MOVE.y,w:199,h:K.B_MOVE.h};
  const L1={x:66,y:603,w:154,h:48},L2={x:236,y:603,w:122,h:48},LC={x:110,y:600,w:200,h:52};
  const MROW=i=>({x:82,y:270+i*128,w:96,h:96});
  const tier2=id=>Math.max(1,(window.GEAR6&&GEAR6.tierOf(id))||K.gearTier(id));
  const moveTo=(src,lv,to)=>{const a=tier2(src),b=tier2(to);return b===a?lv:b===a+1?Math.max(0,lv-2):-1;};
  const canMove=(src,id)=>!!src&&id!==src&&ITEM_DB[id]&&ITEM_DB[id].slot===ITEM_DB[src].slot&&id!=='a_liuyun'&&moveTo(src,G.refLv(src),id)>G.refLv(id);
  let mv0=null,rowHits=[];
  const st=()=>{const sel=UI.gsel&&ITEM_DB[UI.gsel]?UI.gsel:null,mv=UI.mv&&ITEM_DB[UI.mv]&&G.refLv(UI.mv)>0?UI.mv:null,XA=window.R1220ATTR;
    const l=sel?G.refLv(sel):0,xian=!!(sel&&!mv&&XA&&(XA.UP67?XA.UP67(sel):XA.XIAN7&&XA.XIAN7[sel])&&l>=5&&XA.COST67);return {sel,mv,l,xian,XA};};
  function matRows(rows){rowHits=[];tx('持有 / 所需',212,236,17,SUB,'center',KAI(),null,500);
    rows.forEach((m,i)=>{const r=MROW(i);slotIcon(r,m.id,30);rowHits.push({r:{x:66,y:r.y,w:304,h:r.h},id:m.id});
      tx(m.id&&ITEM_DB[m.id]?ITEM_DB[m.id].name:'—',200,r.y+30,23,INK,'left',BR(),170,400);
      tx(m.hv+' / '+m.n,200,r.y+68,21,m.hv>=m.n?GREEN:RED,'left',NUM(),null,600);
      if(i<rows.length-1)hline(78,360,r.y+r.h+16,.28);});}
  function draw(now){
    const s=st();autoPick(!!s.sel);
    if(s.mv&&s.mv!==mv0&&s.sel===s.mv)PK=true;mv0=s.mv;
    frame(false);centerGear(now,s.sel);
    if(s.sel&&!s.mv)slotHot(s.sel,()=>{UI.gsel=null;UI.gwho=null;UI.say='';});
    const ng=H().gold||0,sel=s.sel,l=s.l;
    if(!sel){orn(212,172,250,'强化材料',24);wrapT('先挑一件装备放上铜炉，这里列出要用的淬灵料。',84,240,256,16,SUB,26,4);
      orn(1068,172,250,'强化预览',26);wrapT('前三级必成。+4、+5 另需剥灵砂，成功率 55%、35%，失败耗料，可能降一级。+5 时兵器、饰品有机会领悟特殊属性；仙器可到 +7。强化可挪到同部位的另一件上。',930,236,276,16,SUB,27,10);
      plateBtn(B_BIG,'强　化','big',false);}
    else if(s.mv){const lv=G.refLv(s.mv),ok=canMove(s.mv,sel),to=ok?moveTo(s.mv,lv,sel):0,fee=ok?K.moveFee(sel,to):0;
      orn(212,172,250,'转出强化',24);const r=MROW(0);slotIcon(r,s.mv,30);
      tx(ITEM_DB[s.mv].name.replace(/ \+\d+$/,''),200,r.y+30,21,(window.GEAR_COL&&GEAR_COL(s.mv))||INK,'left',KAI(),170,700);
      tx('+'+lv+'  →  +0',200,r.y+68,21,SUB,'left',NUM(),null,600);
      wrapT('同一档原样挪，往高一档挪掉两级。点中间的格子或「更换」挑要挪到的那一件。',84,420,256,15,SUB,25,5);
      plateBtn(LC,'不挪了','m');
      orn(1068,172,250,'转移预览',26);
      if(sel===s.mv)wrapT('挑一件同部位的'+(K.SLOT_CN[ITEM_DB[sel].slot]||'装备')+'（单子里标着「可」的）。',930,250,276,17,SUB,28,5);
      else if(!ok)wrapT(ITEM_DB[sel].slot!==ITEM_DB[s.mv].slot?'部位不一样，挪不过来。':moveTo(s.mv,lv,sel)<0?'挪强化只许同一档，或往高一档挪（掉两级）。':'这一件的强化不比挪过来的低，用不着挪。',930,250,276,17,RED,28,5);
      else{tx('等级',948,262,21,SUB,'left',KAI(),null,600);tx('+'+G.refLv(sel),1110,262,26,INK,'right',NUM(),null,700);tx('»',1140,262,24,GOLD,'center',KAI(),null,700);tx('+'+to,1200,262,26,GREEN,'right',NUM(),null,700);
        if(to<lv)tx('往高一档挪，掉两级',1068,306,15,'#ffb68c','center',KAI(),null,600);hline(930,1206,330,.4);
        tx('灵石',948,370,19,SUB,'left',KAI(),null,600);tx(ng+' / '+fee,1200,370,19,ng>=fee?GREEN:RED,'right',NUM(),null,600);
        wrapT('「'+ITEM_DB[s.mv].name.replace(/ \+\d+$/,'')+'」回到 +0。',930,420,276,16,SUB,26,3);}
      if(ok)plateBtn(B_BIG,ng<fee?'灵石不够':btnLabel('mv','再点 · 挪过来','挪到这一件'),'big',ng>=fee);}
    else if(s.xian){const XA=s.XA,n=XA.COST67[l],sd=XA.SAND67[l],m=K.quenchOf?K.quenchOf(sel):'q_sha';
      orn(212,172,250,'强化材料',24);
      const cap=XA.CAP67?XA.CAP67(sel):7;if(l<cap)matRows([{id:m,hv:have(m),n},{id:SAND,hv:have(SAND),n:sd}]);else wrapT((cap===7?'仙器':'套装')+'已强化到 +'+cap+'，用不着再添料。',84,250,256,16,SUB,26,3);
      const tl=XA.talentModel&&XA.talentModel(sel);
      if(tl&&tl.name&&!String(tl.func||'').includes('星纹')){hline(78,360,530,.4);tx('仙器天赋 · '+tl.name,212,556,17,tl.on?HI:'#9a8f7a','center',KAI(),300,700);wrapT(tl.text,84,586,256,13,tl.on?INK:'#8d8576',19,4);}
      orn(1068,172,250,'仙器强化',26);
      if(l<7){tx('成功率',948,272,22,INK,'left',KAI(),null,700);tx(Math.round(XA.RATE67[l]*100)+'%',1192,270,46,'#f2c27a','right',NUM(),null,700);}
      else tx('已满 +7',1068,272,30,'#f2c27a','center',BR(),null,400);
      hline(930,1206,306,.4);
      tx('等级',948,346,21,SUB,'left',KAI(),null,600);tx('+'+l,1110,346,26,INK,'right',NUM(),null,700);if(l<7){tx('»',1140,346,24,GOLD,'center',KAI(),null,700);tx('+'+(l+1),1200,346,26,GREEN,'right',NUM(),null,700);}
      let y=392;{const nx=l<cap?K.peekNext(sel,l):null,it=ITEM_DB[sel];let n=0;for(const k of K.KEYS.concat('baseHeal')){const v=it[k];if(!v||v<=0||n>=2)continue;n++;tx(K.STAT_NAME[k],948,y-6,21,SUB,'left',KAI(),null,600);tx(String(v),nx?1110:1200,y-6,24,INK,'right',NUM(),null,700);if(nx){tx('»',1140,y-6,24,GOLD,'center',KAI(),null,700);tx(String(nx[k]),1200,y-6,24,GREEN,'right',NUM(),null,700);}y+=36;}}
      const pt=XA.p5Text&&XA.p5Text(sel);if(pt){tx(pt,1068,y,16,GREEN,'center',KAI(),280,600);y+=28;}
      const line=G.refSpecial(sel);if(line){tx('强化特殊属性　'+CR.lineText(line),1068,y,16,HI,'center',KAI(),280,700);y+=28;}
      hline(930,1206,y+4,.3);tx(l<7?'失败只耗料，不降级':'仙器天赋已激活',1068,y+34,16,SUB,'center',KAI(),280,500);
      if(l<7){const ok=have(m)>=n&&have(SAND)>=sd;plateBtn(B_BIG,!ok?'料不够':btnLabel('x67','再点 · 下锤','强化 +'+(l+1)),'big',ok);}}
    else if(sel==='a_liuyun'&&!(window.R858&&R858.stage)){orn(212,172,250,'强化材料',24);orn(1068,172,250,'强化预览',26);tx('流云仙衣不用强化。',1068,272,20,GOLD,'center',KAI(),null,600);wrapT('它的防御随叶孤星的修为成长。',930,312,276,16,SUB,26,3);}
    else if(l>=K.MAXLV){
      orn(212,172,250,'强化领悟',24);const line=G.refSpecial(sel);
      if(line){tx(CR.lineText(line),212,270,20,HI,'center',KAI(),300,700);wrapT('独立生效，不占副属性位。低于 +5 暂停生效，重回 +5 恢复原属性。',84,320,256,15,SUB,25,5);}
      else{tx('未领悟强化特殊属性',212,270,18,SUB,'center',KAI(),300,600);wrapT('五条副属性、三孔镶满且强化 +5 即为金装。',84,320,256,15,SUB,25,5);}
      orn(1068,172,250,'强化预览',26);tx('强化已满 +'+l,1068,272,28,'#f2c27a','center',BR(),null,400);hline(930,1206,306,.4);
      wrapT(window.R1220ATTR?(R1220ATTR.p5Text(sel)||'+5 无固定加成（兵器、饰品靠领悟）'):'暴击率 +3%',930,346,276,17,GREEN,27,3,'center');
      wrapT('可以把强化挪到同部位的另一件上。',930,440,276,15,SUB,25,3,'center');
      plateBtn(B_BIG,'把强化挪走','big');}
    else{const c=K.refCost(sel,l),hv=c.mat?have(c.mat):0;
      orn(212,172,250,'强化材料',24);
      const rows=[{id:c.mat,hv,n:c.n}];if(c.sand)rows.push({id:SAND,hv:have(SAND),n:c.sand});matRows(rows);
      tx(c.gold?'灵石 '+ng+' / '+c.gold:'不收灵石',212,548,16,ng>=c.gold?SUB:RED,'center',KAI(),null,600);
      hline(78,360,578,.45);
      if(l<3){plateBtn(L1,btnLabel('fast','确认直升 +3','直升 +3'),K.armed('fast')?'hi':'m');plateBtn(L2,'转移强化','m',l>0);}
      else plateBtn(LC,'转移强化','m',l>0);
      orn(1068,172,250,'强化预览',26);
      tx('成功率',948,272,22,INK,'left',KAI(),null,700);tx(Math.round(100*K.RATE[l])+'%',1192,270,46,'#f2c27a','right',NUM(),null,700);
      hline(930,1206,306,.4);
      tx('等级',948,346,21,SUB,'left',KAI(),null,600);tx('+'+l,1110,346,26,INK,'right',NUM(),null,700);tx('»',1140,346,24,GOLD,'center',KAI(),null,700);tx('+'+(l+1),1200,346,26,GREEN,'right',NUM(),null,700);
      const nx=K.peekNext(sel,l),it=ITEM_DB[sel];let y=392,n=0;
      for(const k of K.KEYS.concat('baseHeal')){const v=it[k];if(!v||v<=0||n>=2)continue;n++;
        tx(K.STAT_NAME[k],948,y,21,SUB,'left',KAI(),null,600);tx(String(v),1110,y,24,INK,'right',NUM(),null,700);tx('»',1140,y,24,GOLD,'center',KAI(),null,700);tx(String(nx[k]),1200,y,24,GREEN,'right',NUM(),null,700);y+=40;}
      hline(930,1206,y-8,.3);y+=20;
      if(l+1>=K.MAXLV){const saved=(G.recOf(sel)||{}).refine841;tx(window.R1220ATTR?R1220ATTR.p5Preview(sel,saved):'暴击率 +3%',1068,y,15,HI,'center',KAI(),286,600);y+=28;}
      if(c.drop){tx('失败仍会消耗材料',1068,y,17,INK,'center',KAI(),286,600);tx('失败时有 '+Math.round(c.drop*100)+'% 概率降一级',1068,y+30,16,'#ffb68c','center',KAI(),286,500);}
      else tx('前三级必成',1068,y,17,INK,'center',KAI(),286,600);
      const lack=!c.mat||hv<c.n||have(SAND)<c.sand;
      plateBtn(B_BIG,lack?'料不够':ng<c.gold?'灵石不够':btnLabel('ref','再点 · 下锤','强　化'),'big',!lack&&ng>=c.gold);}
    if(PK)return pickerDraw(now,dOld);
    sayBar(now);drawDet();}
  function tap(tp){
    if(tapDet(tp))return;
    if(PK)return pickerTap(tp,tOld);
    const s=st(),sel=s.sel;
    if(inR(tp,MCR)||inR(tp,B_CHANGE)){PK=true;UI.arm=null;K.snd('ui_click');return;}
    if(sel&&tapAttr(tp,sel))return;
    for(const h of rowHits)if(h.id&&ITEM_DB[h.id]&&inR(tp,h.r)){detItem(h.id,{sub:'持有 '+have(h.id)});return;}
    if(!sel)return;
    if(s.mv){if(inR(tp,LC))return fwd(tOld,K.B_MOVE);if(inR(tp,B_BIG))return fwd(tOld,K.B_REF);return;}
    if(s.xian){if(inR(tp,B_BIG))return fwd(tOld,K.B_REF);return;}
    if(G.refLv(sel)>=K.MAXLV){if(inR(tp,B_BIG))return fwd(tOld,K.B_REF);return;}
    if(inR(tp,B_BIG))return fwd(tOld,K.B_REF);
    if(s.l<3){if(inR(tp,L1))return fwd(tOld,B_QUICK);if(inR(tp,L2))return fwd(tOld,K.B_MOVE);}
    else if(inR(tp,LC))return fwd(tOld,K.B_MOVE);
  }
  K.DRAW[T_REF]=function(now){try{return draw(now);}catch(e){console.warn('R1220B ref',e);return dOld(now);}};
  K.TAP[T_REF]=tap;
}

// =====================================================================================================
// 二、镶嵌（A10）
// =====================================================================================================
const T_INL=IDX('镶嵌');
if(T_INL>=0){
  const dOld=K.DRAW[T_INL],tOld=K.TAP[T_INL];
  const skR=i=>({x:GD.x+30+i*142,y:GD.y+146,w:130,h:124}),B_OFF={x:GD.x+470,y:GD.y+182,w:210,h:50};
  const gmR=i=>({x:GD.x+22+(i%4)*170,y:GD.y+312+Math.floor(i/4)*66,w:162,h:60}),GPER=8;
  const B_SET={x:GD.x+GD.w-244,y:GD.y+GD.h-66,w:224,h:52},B_MERGE={x:GD.x+GD.w-244-252,y:GD.y+GD.h-66,w:240,h:52};
  const LR=i=>({x:62,y:198+i*96,w:312,h:88}),PER=4,PG={prev:{x:66,y:605,w:64,h:44},next:{x:306,y:605,w:64,h:44}},LM={x:140,y:600,w:156,h:52};
  const SK=(i,k)=>({x:1068+(i-(k-1)/2)*96-42,y:262,w:84,h:84}),B_OFF2={x:1124,y:378,w:88,h:38};
  const P={p:0};
  const elN=el=>(WX5.WX[el]?WX5.WX[el].n:el);
  const nameOf=q=>q.z9&&window.R1220GEM?R1220GEM.short(q.tok):q.fix?G.FIXG[q.el][0]:q.jy?'经验宝石':ITEM_DB[q.gid]?ITEM_DB[q.gid].name:'宝石';
  function effOf(q,slot){try{if(q.z9&&window.R1220GEM)return R1220GEM.text(q.tok);const stone=G.orb(q.tok),l=slot?G.tokLine(q.tok,slot):null;
    return stone?stone.text.replace(' ',''):l?CR.subText(l[0],l[1],true):q.jy?CR.subText('jy',G.JY_V[q.lv-1],true):q.mat?CR.lineText(q.ln):q.top?'攻击 +15%':CR.subText(G.FIXG[q.el][1],G.FIXG[q.el][3][q.lv-1]);}catch(e){return '';}}
  const lvTxt=q=>q.mat?'珍稀料':q.top?'五行灵珠':q.lv?(q.jy?'一二三四五'[q.lv-1]+'级':(window.R1220GEM&&q.z9?'':'')+'一二三四五六七八九'[q.lv-1]+'级'):'';
  const ruleOf=slot=>slot==='weapon'?'兵器可镶攻击类、通用类，五行灵珠限一颗':['wrist','armor','shoe'].includes(slot)?'防具可镶防御类、通用类':slot==='acc'?'饰品不可镶五行灵珠':'';
  let rows=[];
  function draw(now){
    const sel=UI.gsel&&ITEM_DB[UI.gsel]?UI.gsel:null,slot=sel?ITEM_DB[sel].slot:null;autoPick(!!sel);
    const list=G.invList(slot,true),cur=list.find(q=>!q.blocked&&q.tok===UI.gsk)||null;if(!cur)UI.gsk=null;
    frame(false);centerGear(now,sel);
    if(sel)slotHot(sel,()=>{UI.gsel=null;UI.gwho=null;UI.say='';});
    // ---- 左：行囊宝石 ----
    orn(212,172,250,'行囊宝石',24);
    const np=Math.max(1,Math.ceil(list.length/PER));P.p=Math.min(P.p,np-1);rows=[];
    if(!list.length)wrapT('行囊里没有宝石。王铁匠铺子有一级的卖，首领、宝箱也会出。',84,240,256,16,SUB,26,5);
    list.slice(P.p*PER,P.p*PER+PER).forEach((q,i)=>{const r=LR(i),on=UI.gsk===q.tok,idx=P.p*PER+i;rows.push({r,q,idx});
      if(on)rowHi(r);ctx.save();if(q.blocked)ctx.filter='grayscale(100%) brightness(.7)';
      img('slot',{x:r.x+10,y:r.y+6,w:76,h:76});try{R815.inlay(q.gid,q.tok,r.x+48,r.y+44,22);}catch(e){try{itemIcon(q.gid,r.x+48,r.y+44,22);}catch(e2){}}
      tx(nameOf(q),r.x+102,r.y+28,21,q.mat?HI:on?'#ffe7b0':INK,'left',BR(),150,400);ctx.restore();
      const qi=sel?G.tokInfo(q.tok,sel):null;
      tx(effOf(q,slot)+(q.blocked?' · 禁镶':qi&&qi.off?' · 吃不到':''),r.x+102,r.y+62,15,q.blocked?'#9a9a9a':qi&&qi.off?SUB:GREEN,'left',KAI(),150,500);
      tx('×'+q.n,r.x+r.w-10,r.y+62,18,SUB,'right',NUM(),null,600);
      if(i<PER-1)hline(78,360,r.y+r.h+4,.22);});
    hline(78,360,590,.45);
    if(np>1){plateBtn(PG.prev,'‹','s',P.p>0);plateBtn(PG.next,'›','s',P.p<np-1);}
    if(cur&&!cur.mat&&!cur.top&&!(cur.jy&&cur.lv>=5)){const lack=cur.z9&&window.R1220GEM?R1220GEM.merge(cur):'';const arm=K.armed('mg')||K.armed('up')||K.armed('wx5');
      plateBtn(LM,lack?'合不了':arm?'再点 · 合成':'合成升级','m',!lack);}
    else plateBtn(LM,'宝石合成','m');
    // ---- 右：镶嵌预览 ----
    orn(1068,172,250,'镶嵌预览',26);
    if(!sel){wrapT('先挑一件有孔的装备，再在左边点一颗宝石，按「镶上」。兵器禁镶防御类，衣甲、护腕、鞋履禁镶攻击类；五种五级珠各一颗可合成五行灵珠，仅武器可镶，限一颗。换下的镶嵌物退回行囊。',930,236,276,16,SUB,27,11);plateBtn(B_BIG,'镶　上','big',false);}
    else{const k=G.socksOf(sel),gs=G.gemsOf(sel);
      if(!k){tx('这一件没有孔',1068,262,22,GOLD,'center',BR(),null,400);wrapT('打造时有机会开孔（料多、相生多，开得多）；也可以拿它当主装备去「合成」，把副装备的孔合过来。',930,306,276,16,SUB,27,8);plateBtn(B_BIG,'镶　上','big',false);}
      else{UI.sock=Math.min(UI.sock||0,k-1);const curTok=gs[UI.sock];
        tx('装备孔位',1068,228,22,GOLD,'center',BR(),null,400);
        for(let i=0;i<k;i++){const r=SK(i,k),on=UI.sock===i,g=gs[i],c=ctr(r);
          if(on){ctx.save();ctx.globalCompositeOperation='lighter';const gr=ctx.createRadialGradient(c.x,c.y,8,c.x,c.y,58);gr.addColorStop(0,'rgba(255,200,110,.32)');gr.addColorStop(1,'rgba(255,200,110,0)');ctx.fillStyle=gr;ctx.fillRect(c.x-60,c.y-60,120,120);ctx.restore();}
          const se=R394.art&&R394.art('socket_empty');if(se){ctx.save();if(!on)ctx.globalAlpha*=.8;ctx.drawImage(se,r.x,r.y,r.w,r.h);ctx.restore();}else img('slot',r,on?1:.8);
          if(g)try{R815.inlay(G.tokItem(g),g,c.x,c.y,24);}catch(e){}
          else if(on)tx('＋',c.x,c.y+1,26,GOLD,'center',KAI(),null,500);}
        const n=gs.filter(Boolean).length;tx('已镶嵌 '+n+' / '+k,(curTok?1040:1068),398,18,SUB,'center',KAI(),null,600);
        if(curTok)plateBtn(B_OFF2,'取下','s');
        hline(930,1206,428,.4);
        const qi=curTok?G.tokInfo(curTok,sel):null;
        tx('第 '+(UI.sock+1)+' 孔',948,462,20,SUB,'left',KAI(),null,600);tx(qi?qi.name:'空孔',1200,462,20,qi?GOLD:DIM,'right',KAI(),190,700);
        if(cur){const ci=G.tokInfo(cur.tok,sel);tx('换上',948,500,17,SUB,'left',KAI(),null,600);tx(nameOf(cur)+'　'+(ci&&ci.eff||effOf(cur,slot)),1200,500,17,ci&&ci.off?SUB:GREEN,'right',KAI(),220,600);}
        else if(qi)tx(qi.eff||'—',1200,500,19,qi.off?SUB:GREEN,'right',KAI(),250,600);
        else tx('在左边点一颗宝石',1068,500,16,DIM,'center',KAI(),null,500);
        if(qi&&qi.hint)tx(qi.hint,1068,532,13,DIM,'center',KAI(),280,500);
        tx(ruleOf(slot),1068,560,13,'#a8987c','center',KAI(),286,500);
        if(cur)plateBtn(B_BIG,curTok===cur.tok?'孔里就是这颗':curTok?'换上这一'+(cur.mat?'样':'颗'):'镶　上','big',curTok!==cur.tok);
        else plateBtn(B_BIG,'镶　上','big',false);}}
    if(PK)return pickerDraw(now,dOld);
    sayBar(now);drawDet();}
  function tap(tp){
    if(tapDet(tp))return;
    if(PK)return pickerTap(tp,tOld);
    const sel=UI.gsel&&ITEM_DB[UI.gsel]?UI.gsel:null,slot=sel?ITEM_DB[sel].slot:null,list=G.invList(slot,true),np=Math.max(1,Math.ceil(list.length/PER));
    if(inR(tp,MCR)||inR(tp,B_CHANGE)){PK=true;UI.arm=null;K.snd('ui_click');return;}
    if(sel&&tapAttr(tp,sel))return;
    if(np>1&&inR(tp,PG.prev)){if(P.p>0){P.p--;K.snd('ui_click');}return;}
    if(np>1&&inR(tp,PG.next)){if(P.p<np-1){P.p++;K.snd('ui_click');}return;}
    for(const h of rows)if(inR(tp,h.r)){const q=h.q;
      if(q.tok===UI.gsk&&!q.blocked){const qi=sel?G.tokInfo(q.tok,sel):null;detItem(q.gid,{title:nameOf(q),sub:effOf(q,slot)+'　'+lvTxt(q)+'　持有 ×'+q.n,body:(q.mat?'珍稀料镶进去就带进它那一条；取下来时连那一条一起退回行囊。':((ITEM_DB[q.gid]||{}).desc||''))+(qi&&qi.hint?'（'+qi.hint+'）':''),icon:(x,y)=>{img('slot',{x:x-42,y:y-42,w:84,h:84});R815.inlay(q.gid,q.tok,x,y,26);}});return;}
      const g0=UI.gmp;UI.gmp=Math.floor(h.idx/GPER);const r=tOld(ctr(gmR(h.idx%GPER)));UI.gmp=g0;return r;}
    const cur=list.find(q=>!q.blocked&&q.tok===UI.gsk);
    if(inR(tp,LM)){if(cur&&!cur.mat&&!cur.top&&!(cur.jy&&cur.lv>=5)){const g0=UI.gmp;const r=fwd(tOld,B_MERGE);UI.gmp=g0;return r;}return swapTab(IDX('宝石合成'));}
    if(!sel)return;const k=G.socksOf(sel);if(!k)return;
    for(let i=0;i<k;i++)if(inR(tp,SK(i,k))){const g=G.gemsOf(sel)[i];
      if(UI.sock===i&&g){const qi=G.tokInfo(g,sel)||{};DET={id:G.tokItem(g),title:qi.name||'宝石',sub:(qi.eff||'')+'　第 '+(i+1)+' 孔',body:((ITEM_DB[G.tokItem(g)]||{}).desc||'')+(qi.hint?'（'+qi.hint+'）':''),
        icon:(x,y)=>{img('slot',{x:x-42,y:y-42,w:84,h:84});R815.inlay(G.tokItem(g),g,x,y,26);},btns:[{label:'取　下',on:()=>fwd(tOld,B_OFF)},{label:'关　闭'}]};K.snd('ui_click');return;}
      return fwd(tOld,skR(i));}
    if(inR(tp,B_OFF2)&&G.gemsOf(sel)[UI.sock])return fwd(tOld,B_OFF);
    if(inR(tp,B_BIG)&&cur)return fwd(tOld,B_SET);
  }
  K.DRAW[T_INL]=function(now){try{return draw(now);}catch(e){console.warn('R1220B inlay',e);return dOld(now);}};
  K.TAP[T_INL]=tap;
}

// =====================================================================================================
// 三、回炉（同一套版式：中间放要熔的那件，左边出料，右边预览 + 主按钮）
// =====================================================================================================
const T_MELT=IDX('回炉');
if(T_MELT>=0){
  const dOld=K.DRAW[T_MELT],tOld=K.TAP[T_MELT];
  const ENTER={x:548,y:596,w:186,h:54},LC={x:96,y:600,w:228,h:52},IC=(i,y)=>({x:84+(i%4)*68,y:y+Math.floor(i/4)*68,w:60,h:60});
  let hits=[];
  const page831=()=>{try{return !!(window.R831&&R831.pageOpen&&R831.pageOpen());}catch(e){return false;}};
  function icons(ids,y){ids.slice(0,8).forEach((id,i)=>{const r=IC(i,y);slotIcon(r,id,20);hits.push({r,id});});return y+Math.ceil(Math.min(8,ids.length)/4)*68;}
  function draw(now){
    if(page831())return dOld(now);
    const id=UI.meltId&&ITEM_DB[UI.meltId]?UI.meltId:null,a=id&&window.R813&&R813.salvage(id),rc=UI.receipt;autoPick(!!id||!!rc);
    frame(false);hits=[];
    if(rc){pulse(now,'点这里再挑一件',MC.x,MC.y);tx('已回炉',600,289,20,GOLD,'center',BR(),150,400);tx('「'+rc.name+'」化进了炉火里',640,430,16,SUB,'center',KAI(),290,500);}
    else centerGear(now,a?id:null);
    if(a)slotHot(id,()=>{UI.meltId=null;UI.say='';});
    orn(212,172,250,rc?'分解所得':'出料预览',24);
    if(rc){const ids=Object.keys(rc.goods);let y=206;ids.slice(0,6).forEach(k=>{const r={x:84,y,w:52,h:52};slotIcon(r,k,18);hits.push({r:{x:78,y,w:290,h:52},id:k});
        tx(ITEM_DB[k]?ITEM_DB[k].name:k,150,y+26,18,(CR.MAT[k]&&CR.MAT[k].g===3)?GOLD:INK,'left',KAI(),150,600);tx('×'+rc.goods[k],356,y+26,18,GREEN,'right',NUM(),null,700);y+=60;});
      if(rc.returned&&rc.returned.length&&y<520){tx('已退回行囊',84,y+14,16,GOLD,'left',KAI(),null,600);icons(rc.returned,y+30);}}
    else if(a){tx('常料',84,214,16,SUB,'left',KAI(),null,600);let y=icons(a.normal,230);tx('珍料',84,y+16,16,GOLD,'left',KAI(),null,600);y=icons(a.treasure,y+32);
      const back=G.gemsOf(id).filter(Boolean);if(back.length&&y<540){tx('先退回',84,y+16,16,SUB,'left',KAI(),null,600);icons(back.map(t=>G.tokItem(t)),y+32);}}
    else wrapT('熔掉后可取回镶嵌的宝石和珍料，再按装备档次和五行炼出材料。品质和强化越高，出料越多，也越容易炼出珍料。',84,236,256,16,SUB,27,8);
    hline(78,360,584,.45);plateBtn(LC,'提炼属性石','m');
    orn(1068,172,250,'回炉预览',26);
    if(rc){tx('分解完成',1068,272,28,'#f2c27a','center',BR(),null,400);hline(930,1206,306,.4);wrapT('仅返还材料，不产出属性。点中间的格子再挑一件。',930,346,276,16,SUB,27,4);}
    else if(a){const range=Math.floor(a.amount)+(Number.isInteger(a.amount)?'':' 至 '+Math.ceil(a.amount));
      tx('预计出料',948,272,22,INK,'left',KAI(),null,700);tx(range+' 份',1200,270,34,'#f2c27a','right',NUM(),null,700);hline(930,1206,306,.4);
      const rowsR=[['档次',(window.GEAR6&&GEAR6.TIER_CN[a.tier])||''],['五行',a.el?WX5.WX[a.el].n+'性':'随机'],['强化','+'+a.lv],['每份出珍料',a.chance+'%']];
      rowsR.forEach(([k,v],i)=>{tx(k,948,346+i*38,19,SUB,'left',KAI(),null,600);tx(v,1200,346+i*38,19,INK,'right',KAI(),null,700);});
      wrapT('回炉会销毁这件装备和强化等级，无法撤回。',930,508,276,15,'#ffb492',24,2);
      plateBtn(B_BIG,btnLabel('melt','确认分解','回炉分解'),'big');}
    else{wrapT('从行囊里挑一件装备。正在穿戴的装备、仙器、角色专属和重要信物不能回炉。',930,236,276,16,SUB,27,6);if(UI.say)wrapT(UI.say,930,420,276,16,GOLD,26,3);plateBtn(B_BIG,'回炉分解','big',false);}
    if(PK)return pickerDraw(now,dOld);
    sayBar(now);drawDet();}
  function tap(tp){
    if(page831())return tOld(tp);
    if(tapDet(tp))return;
    if(PK)return pickerTap(tp,tOld);
    const id=UI.meltId&&ITEM_DB[UI.meltId]?UI.meltId:null;
    if(inR(tp,MCR)||inR(tp,B_CHANGE)){PK=true;UI.arm=null;K.snd('ui_click');return;}
    if(id&&tapAttr(tp,id))return;
    for(const h of hits)if(inR(tp,h.r)&&ITEM_DB[h.id]){detItem(h.id,{sub:'持有 '+have(h.id)});return;}
    if(inR(tp,LC))return fwd(tOld,ENTER);
    if(inR(tp,B_BIG)&&id)return fwd(tOld,K.B_REF);
  }
  K.DRAW[T_MELT]=function(now){try{return draw(now);}catch(e){console.warn('R1220B melt',e);return dOld(now);}};
  K.TAP[T_MELT]=tap;
}

// =====================================================================================================
// 四、精炼（左边挑料，中间放料，右边出精）
// =====================================================================================================
const T_JL=IDX('精炼');
if(T_JL>=0){
  const dOld=K.DRAW[T_JL],tOld=K.TAP[T_JL],MAT=CR.MAT;
  const MD={x:436,y:124,w:792,h:548},B_M1={x:MD.x+MD.w/2-180,y:MD.y+300,w:170,h:54},B_MA={x:MD.x+MD.w/2+10,y:MD.y+300,w:170,h:54};
  const canMelt=id=>!!MAT[id]&&!!MAT[id].c&&MAT[id].g<=2&&!!MAT[id].wx,meltN=id=>MAT[id].g>=2?2:3;
  const LR=i=>({x:62,y:198+i*96,w:312,h:88}),PER=4,PG={prev:{x:66,y:605,w:64,h:44},next:{x:306,y:605,w:64,h:44}},B_ONE={x:960,y:506,w:216,h:56};
  const P={p:0};let rows=[];
  const list=()=>Object.keys(MAT).filter(id=>have(id)>0&&ITEM_DB[id]&&canMelt(id)).sort((a,b)=>WX5.ORDER.indexOf(MAT[a].wx)-WX5.ORDER.indexOf(MAT[b].wx)||MAT[b].g-MAT[a].g);
  function draw(now){
    const L=list();let id=UI.msel&&MAT[UI.msel]&&have(UI.msel)>0?UI.msel:null;
    frame(true);rows=[];
    orn(212,172,250,'炼哪一样',24);
    const np=Math.max(1,Math.ceil(L.length/PER));P.p=Math.min(P.p,np-1);
    if(!L.length)wrapT('行囊里没有能炼的料。头目、妖王身上的珍稀料不在这儿炼——留着照秘籍打专属套装。',84,240,256,16,SUB,26,6);
    L.slice(P.p*PER,P.p*PER+PER).forEach((m,i)=>{const r=LR(i),on=id===m;rows.push({r,id:m});if(on)rowHi(r);
      slotIcon({x:r.x+10,y:r.y+6,w:76,h:76},m,24);tx(ITEM_DB[m].name,r.x+102,r.y+28,21,on?'#ffe7b0':INK,'left',BR(),160,400);
      tx(WX5.WX[MAT[m].wx].n+' · '+(MAT[m].g>=2?'上等':'寻常'),r.x+102,r.y+62,15,SUB,'left',KAI(),120,500);tx('×'+have(m),r.x+r.w-10,r.y+62,18,SUB,'right',NUM(),null,600);
      if(i<PER-1)hline(78,360,r.y+r.h+4,.22);});
    hline(78,360,590,.45);if(np>1){plateBtn(PG.prev,'‹','s',P.p>0);plateBtn(PG.next,'›','s',P.p<np-1);tx((P.p+1)+' / '+np,212,627,15,SUB,'center',NUM(),null,600);}
    orn(1068,172,250,'精炼预览',26);
    if(!id){pulse(now,'在左边挑一样',MC.x,MC.y);tx('材料',600,289,20,DIM,'center',BR(),150,400);
      wrapT('点左边的一样材料，把它炼成那一行的五行之精。寻常的料三样炼一枚，上等的两样炼一枚。带着副属性的料会留到最后才炼。',930,236,276,16,SUB,27,8);plateBtn(B_BIG,'全部炼掉','big',false);}
    else{const m=MAT[id],k=meltN(id),n=have(id),out='m_wx_'+m.wx,can=Math.floor(n/k);
      try{itemIcon(id,MC.x,MC.y,40);}catch(e){}
      tx(ITEM_DB[id].name,600,289,22,INK,'center',BR(),150,400);tx(WX5.WX[m.wx].n,701,289,15,GOLD,'center',KAI(),52,700);
      tx('持有',510,343,19,GOLD,'left',KAI(),null,700);tx('×'+n,770,343,19,GOLD,'right',NUM(),null,700);
      [['五行',WX5.WX[m.wx].n+'行'],['成色',m.g>=2?'上等':'寻常'],['每枚用料',k+' 样'],['能炼',can+' 枚']].forEach(([a,b],j)=>{const y=BOX_Y(j+1);tx(a,512,y,16,'#e4d3b0','left',KAI(),170,500);tx(b,768,y,16,j===3&&!can?RED:'#e4d3b0','right',KAI(),null,600);});
      const R0={x:1020,y:214,w:96,h:96};slotIcon(R0,out,32);
      tx(ITEM_DB[out]?ITEM_DB[out].name:'',1060,336,22,GOLD,'right',BR(),null,400);tx('× 1',1068,337,19,GOLD,'left',NUM(),null,600);
      tx(k+' 样'+ITEM_DB[id].name+'  →  一枚',1068,374,16,SUB,'center',KAI(),280,500);hline(930,1206,404,.4);
      tx('身上有',948,438,19,SUB,'left',KAI(),null,600);tx(n+' 样',1200,438,19,INK,'right',KAI(),null,700);
      tx('能炼',948,472,19,SUB,'left',KAI(),null,600);tx(can+' 枚',1200,472,19,can?GREEN:RED,'right',KAI(),null,700);
      plateBtn(B_ONE,'炼一枚','hi',n>=k);plateBtn(B_BIG,btnLabel('melt','再点 · 全炼','全部炼掉'+(can>1?' ×'+can:'')),'big',n>=k);}
    sayBar(now);drawDet();}
  function tap(tp){
    if(tapDet(tp))return;const L=list(),np=Math.max(1,Math.ceil(L.length/PER));
    if(np>1&&inR(tp,PG.prev)){if(P.p>0){P.p--;K.snd('ui_click');}return;}
    if(np>1&&inR(tp,PG.next)){if(P.p<np-1){P.p++;K.snd('ui_click');}return;}
    for(const h of rows)if(inR(tp,h.r)){if(UI.msel===h.id){detItem(h.id,{sub:WX5.WX[MAT[h.id].wx].n+'行 · '+(MAT[h.id].g>=2?'上等':'寻常')+' · 持有 '+have(h.id)});return;}UI.msel=h.id;UI.arm=null;UI.say='';K.snd('ui_click');return;}
    const id=UI.msel&&MAT[UI.msel]&&have(UI.msel)>0?UI.msel:null;if(!id)return;
    if(inR(tp,MCR)){detItem(id,{sub:'持有 '+have(id)});return;}
    if(inR(tp,{x:1020,y:214,w:96,h:96})){detItem('m_wx_'+MAT[id].wx,{sub:'持有 '+have('m_wx_'+MAT[id].wx)});return;}
    if(inR(tp,B_ONE))return fwd(tOld,B_M1);
    if(inR(tp,B_BIG))return fwd(tOld,B_MA);
  }
  K.DRAW[T_JL]=function(now){try{return draw(now);}catch(e){console.warn('R1220B jl',e);return dOld(now);}};
  K.TAP[T_JL]=tap;
}

// =====================================================================================================
// 五、星纹（左边五道星纹，中间星痕剑，右边点亮预览）
// =====================================================================================================
const T_RUNE=IDX('星纹');
if(T_RUNE>=0&&window.WX5){
  const dOld=K.DRAW[T_RUNE],tOld=K.TAP[T_RUNE],RUNE=R394.RUNE||[6,300],J=window.WXJ;
  const LR=i=>({x:62,y:196+i*84,w:312,h:78}),BODY={x:40,y:112},runeBtn=i=>({x:BODY.x+10+i*238+22,y:BODY.y+60+186,w:186,h:48});
  const xhId=()=>{try{const h=S.hero;return WX5.isXH(h.equip&&h.equip.weapon)?h.equip.weapon:['w_xinghen2','w_xinghen'].find(k=>have(k)>0)||null;}catch(e){return null;}};
  const S1={el:null};
  function draw(now){
    const o=WX5.XH(),ORDER=WX5.ORDER,WX=WX5.WX,id=xhId(),ng=H().gold||0;
    if(!S1.el||!ORDER.includes(S1.el))S1.el=ORDER.find(e=>!o.own[e])||ORDER[0];
    const el=S1.el,own=!!o.own[el],nq=J?J.count(el):0;
    frame(true);
    orn(212,172,250,'五行星纹',24);
    ORDER.forEach((e,i)=>{const r=LR(i),on=e===el,ow=!!o.own[e],q=J?J.count(e):0;if(on)rowHi(r);
      try{WX5.emblem(e,r.x+44,r.y+r.h/2,25,ow?1:.5);}catch(er){}
      tx(WX[e].n+'纹',r.x+90,r.y+26,22,on?'#ffe7b0':ow?GOLD:INK,'left',BR(),null,400);tx('克'+WX[WX5.KE[e]].n,r.x+90,r.y+56,15,SUB,'left',KAI(),null,500);
      tx(ow?'已点亮':WX[e].n+'精 '+q+' / '+RUNE[0],r.x+r.w-10,r.y+r.h/2,16,ow?GREEN:q>=RUNE[0]?GOLD:DIM,'right',KAI(),null,600);
      if(i<4)hline(78,360,r.y+r.h+3,.2);});
    // 中：星痕剑
    if(id){try{itemIcon(id,MC.x,MC.y,40);}catch(e){}tx(ITEM_DB[id].name.replace(/ \+\d+$/,''),600,289,22,(window.GEAR_COL&&GEAR_COL(id))||INK,'center',BR(),150,400);}
    else{tx('还没有星痕剑',MC.x,MC.y,15,DIM,'center',KAI(),100,600);tx('星痕剑',600,289,20,DIM,'center',BR(),150,400);}
    tx('星纹',701,289,15,GOLD,'center',KAI(),52,700);
    const lit=ORDER.filter(e=>o.own[e]).length;
    tx('已点亮',510,343,19,GOLD,'left',KAI(),null,700);tx(lit+' / 5',770,343,19,GOLD,'right',NUM(),null,700);
    [['当前五行',o.cur&&WX[o.cur]?WX[o.cur].n+'行':'—'],['选中',WX[el].n+'纹 · 克'+WX[WX5.KE[el]].n],['需要',WX[el].n+'精 '+nq+' / '+RUNE[0]],['灵石',ng+' / '+RUNE[1]],['状态',own?'已点亮':'未点亮']]
      .forEach(([a,b],j)=>{const y=BOX_Y(j+1);tx(a,512,y,16,'#e4d3b0','left',KAI(),120,500);tx(b,768,y,16,(j===2&&nq<RUNE[0]&&!own)||(j===3&&ng<RUNE[1]&&!own)?RED:j===4&&own?GREEN:'#e4d3b0','right',KAI(),null,600);});
    if(id&&window.GEAR_TIP)GEAR_TIP.hot(id,MCR,{tap:true});
    // 右：点亮预览
    orn(1068,172,250,'点亮预览',26);
    {const c={x:1068,y:262};if(!own){ctx.save();ctx.globalCompositeOperation='lighter';const gr=ctx.createRadialGradient(c.x,c.y,6,c.x,c.y,70);gr.addColorStop(0,'rgba(255,200,110,.22)');gr.addColorStop(1,'rgba(255,200,110,0)');ctx.fillStyle=gr;ctx.fillRect(c.x-72,c.y-72,144,144);ctx.restore();}
      try{WX5.emblem(el,c.x,c.y,44,own?1:.8);}catch(e){}}
    tx(WX[el].n+'纹',1068,340,30,GOLD,'center',BR(),null,400);tx('克'+WX[WX5.KE[el]].n,1068,374,16,SUB,'center',KAI(),null,500);hline(930,1206,398,.4);
    tx(WX[el].n+'精',948,430,19,SUB,'left',KAI(),null,600);tx(nq+' / '+RUNE[0],1200,430,19,own||nq>=RUNE[0]?GREEN:RED,'right',NUM(),null,700);
    tx('灵石',948,464,19,SUB,'left',KAI(),null,600);tx(String(RUNE[1]),1200,464,19,own||ng>=RUNE[1]?GREEN:RED,'right',NUM(),null,700);
    wrapT(own?'这一道已经亮了。打架时轮到叶孤星，点剑旁的星纹就能换成'+WX[el].n+'行。':'点亮后，打架时就多一样能换的五行。星辰宝库拿星辰点也能换，妖王身上也能得。',930,500,276,14,SUB,22,3);
    const lb=own?'已点亮':!id?'还没有星痕剑':nq<RUNE[0]?WX[el].n+'精不够':ng<RUNE[1]?'灵石不够':btnLabel('rune_'+el,'再点 · 点亮','点　亮');
    plateBtn(B_BIG,lb,'big',!own&&!!id&&nq>=RUNE[0]&&ng>=RUNE[1]);
    sayBar(now);drawDet();}
  function tap(tp){
    if(tapDet(tp))return;const ORDER=WX5.ORDER;
    for(let i=0;i<5;i++)if(inR(tp,LR(i))){const e=ORDER[i];if(S1.el===e){detItem(J?J.ID(e):null,{title:WX5.WX[e].n+'纹',sub:'克'+WX5.WX[WX5.KE[e]].n+'　'+(WX5.XH().own[e]?'已点亮':'未点亮'),body:'一道星纹：'+RUNE[0]+' 枚'+WX5.WX[e].n+'精，'+RUNE[1]+' 灵石。星痕剑是天底下唯一能换五行的剑。点亮哪一道星纹，打架时就多一样能换的属性。',icon:(x,y)=>WX5.emblem(e,x,y,32,1)});return;}
      S1.el=e;UI.arm=null;UI.say='';K.snd('ui_click');return;}
    if(inR(tp,B_BIG)){const i=ORDER.indexOf(S1.el);if(i>=0)return fwd(tOld,runeBtn(i));}
  }
  K.DRAW[T_RUNE]=function(now){try{return draw(now);}catch(e){console.warn('R1220B rune',e);return dOld(now);}};
  K.TAP[T_RUNE]=tap;
}

// =====================================================================================================
// 六、进阶（左边三件：星痕剑 / 昼夜轮 / 流云仙衣；中间那一件；右边进阶预览）
// =====================================================================================================
const T_ADV=IDX('进阶');
if(T_ADV>=0&&window.R844){
  const dOld=K.DRAW[T_ADV],tOld=K.TAP[T_ADV];
  const tab3=i=>({x:76+i*175,y:159,w:171,h:54}),advBtn={x:763,y:494,w:310,h:64},cmpBtn={x:172,y:506,w:324,h:53};
  const LR=i=>({x:62,y:200+i*110,w:312,h:100}),LC={x:96,y:600,w:228,h:52};
  const NAMES=['星痕剑','昼夜轮','流云仙衣'];
  // 只读：照 r394 advancePlan / r858 plan 抄一份来显示（点按仍走原来的）
  function plan(){const h=S.hero,i=UI.ly858?2:UI.wheel843?1:0;
    if(i===2){const RB=window.R858||{},stage=RB.stage?RB.stage():1,next=stage+1,mats=next<=9&&RB.matOf?[RB.matOf(next)]:[],has=!!(h.equip&&h.equip.armor==='a_liuyun'||(h.bag||{}).a_liuyun>0);
      const reason=!has?'尚未取得流云仙衣':next>9?'已达最高境界':R844.tier(h.lv)<next?R844.realm(next)+'境开放':mats[0]&&!(have(mats[0])>0)?ITEM_DB[mats[0]].name+'不足':'';
      return {i,id:has?'a_liuyun':null,prev:stage,stage:next,mats:mats.map(m=>[m,next===2?'玉佩 · 星辰宝库凝丹层（300 点）':'万妖塔冲层、塔里首领、妖王']),reason,key:'ly858_'+next,stat:[['基础防御',RB.DEF?RB.DEF[stage]:0,RB.DEF&&next<=9?RB.DEF[next]:null]]};}
    const wheel=i===1,w=h.equip&&h.equip.weapon;
    const id=wheel?((S.party||[]).includes(R818.LC)||(S.allyEq&&S.allyEq[R818.LC]&&S.allyEq[R818.LC].weapon===R818.ID)?R818.ID:null):WX5.isXH(w)?w:['w_xinghen2','w_xinghen'].find(k=>have(k)>0);
    const prev=R844.stage(wheel),stage=prev+1,mats=stage>9?[]:R844.materials(stage,wheel),lack=mats.find(m=>have(m[0])<1);
    const reason=!id?(wheel?'洛尘尚未入队':'尚未获得星痕剑'):stage>9?'已达最高境界':(stage===2&&!wheel?!(window.XH843&&XH843.unlocked()):R844.tier(h.lv)<stage)?R844.realm(stage)+'境开放':lack?ITEM_DB[lack[0]].name+'不足':'';
    const cur=R844.stats(prev,wheel),nx=R844.stats(Math.min(stage,9),wheel),st=[['基础攻击',cur.atk,stage<=9?nx.atk:null]];if(wheel)st.push(['基础治疗',cur.baseHeal,stage<=9?nx.baseHeal:null]);
    return {i,id,prev,stage,mats,reason,key:'advance_'+id+'_'+stage,stat:st};}
  const icoOf=i=>i===2?'a_liuyun':i===1?(window.R818&&R818.ID):(['w_xinghen2','w_xinghen'].find(k=>have(k)>0)||(WX5.isXH(S.hero.equip&&S.hero.equip.weapon)?S.hero.equip.weapon:'w_xinghen'));
  let mhits=[];
  function draw(now){
    if(UI.compare844)return dOld(now);
    const p=plan(),realm=R844.realm;frame(true);mhits=[];
    orn(212,172,250,'进阶装备',24);
    for(let i=0;i<3;i++){const r=LR(i),on=p.i===i,ic=icoOf(i);if(on)rowHi(r);slotIcon({x:r.x+10,y:r.y+10,w:80,h:80},ic&&ITEM_DB[ic]?ic:null,26);
      tx(NAMES[i],r.x+106,r.y+36,23,on?'#ffe7b0':INK,'left',BR(),null,400);
      tx(i===2?'叶孤星 · 仙衣':i===1?'洛尘 · 本命兵器':'叶孤星 · 本命剑',r.x+106,r.y+70,15,SUB,'left',KAI(),190,500);
      if(i<2)hline(78,360,r.y+r.h+5,.22);}
    hline(78,360,584,.45);if(p.i!==2)plateBtn(LC,'同阶主属性对比','m');
    // 中
    if(p.id&&ITEM_DB[p.id]){try{itemIcon(p.id,MC.x,MC.y,40);}catch(e){}tx(NAMES[p.i],600,289,22,(window.GEAR_COL&&GEAR_COL(p.id))||INK,'center',BR(),150,400);
      if(window.GEAR_TIP)GEAR_TIP.hot(p.id,MCR,{tap:true});}
    else{tx(p.reason||'—',MC.x,MC.y,14,DIM,'center',KAI(),100,600);tx(NAMES[p.i],600,289,20,DIM,'center',BR(),150,400);}
    tx(realm(p.prev),701,289,15,GOLD,'center',KAI(),52,700);
    tx('境界',510,343,19,GOLD,'left',KAI(),null,700);tx(realm(p.prev)+'境 '+((p.prev-1)*10+1)+'–'+(p.prev*10)+' 级',770,343,17,GOLD,'right',KAI(),null,700);
    const box=p.stat.map(([a,b])=>[a,String(b)]);
    if(p.id){box.push(['副属性',G.linesOf(p.id).length+' / 5']);box.push(['镶嵌',G.gemsOf(p.id).filter(Boolean).length+' / '+G.socksOf(p.id)]);box.push(['强化','+'+G.refLv(p.id)]);}
    box.slice(0,5).forEach(([a,b],j)=>{const y=BOX_Y(j+1);tx(a,512,y,16,'#e4d3b0','left',KAI(),120,500);tx(b,768,y,16,'#e4d3b0','right',NUM(),null,600);});
    // 右
    orn(1068,172,250,'进阶预览',26);
    tx(realm(p.prev)+(p.stage<=9?'  »  '+realm(p.stage):'境圆满'),1068,236,26,'#f2c27a','center',BR(),null,400);
    let y=282;for(const [a,b,c] of p.stat){tx(a,948,y,19,SUB,'left',KAI(),null,600);tx(String(b),1110,y,22,INK,'right',NUM(),null,700);if(c!=null){tx('»',1140,y,22,GOLD,'center',KAI(),null,700);tx(String(c),1200,y,22,GREEN,'right',NUM(),null,700);}y+=36;}
    hline(930,1206,y-10,.4);y+=16;
    if(p.stage<=9){for(const [m,src] of p.mats){const r={x:930,y:y,w:60,h:60};slotIcon(r,m,22);mhits.push({r:{x:926,y:y,w:290,h:64},id:m});
        tx(ITEM_DB[m]?ITEM_DB[m].name:m,1002,y+20,18,INK,'left',KAI(),150,700);tx(src,1002,y+46,12,DIM,'left',KAI(),196,500);
        tx(have(m)+' / 1',1206,y+20,18,have(m)?GREEN:RED,'right',NUM(),null,700);y+=72;}
      tx('灵石',948,y+10,17,SUB,'left',KAI(),null,600);tx('免费',1200,y+10,17,GOLD,'right',KAI(),null,600);}
    else tx('已达无上境',1068,y+20,22,GOLD,'center',BR(),null,400);
    plateBtn(B_BIG,p.reason||btnLabel(p.key,'再点 · 进阶','进　阶'),'big',!p.reason);
    wrapT(p.i===1?'日月材料各需一份。进阶保留副属性、已开孔位与宝石。':'逐境进阶，保留五属、孔位、宝石'+(p.i===2?'和强化':'、强化和星纹')+'。',930,530,276,13,DIM,19,2);
    sayBar(now);drawDet();}
  function tap(tp){
    if(UI.compare844)return tOld(tp);
    if(tapDet(tp))return;
    for(let i=0;i<3;i++)if(inR(tp,LR(i)))return fwd(tOld,tab3(i));
    if(inR(tp,LC)&&!UI.ly858)return fwd(tOld,cmpBtn);
    for(const h of mhits)if(inR(tp,h.r)&&ITEM_DB[h.id]){detItem(h.id,{sub:'持有 '+have(h.id)});return;}
    if(inR(tp,B_BIG))return fwd(tOld,advBtn);
  }
  K.DRAW[T_ADV]=function(now){try{return draw(now);}catch(e){console.warn('R1220B adv',e);return dOld(now);}};
  K.TAP[T_ADV]=tap;
}

// =====================================================================================================
// 七、宝石合成（左边行囊宝石，中间那一颗，右边合成预览）；宝石图鉴沿用原来那页
// =====================================================================================================
const GM=window.R1220GM,T_GM=GM?GM.idx:-1;
if(GM&&T_GM>=0&&K.TABS[T_GM]==='宝石合成'&&GM.st){
  const dOld=K.DRAW[T_GM],tOld=K.TAP[T_GM];
  const LR=i=>({x:62,y:198+i*96,w:312,h:88}),PER=4,PG={prev:{x:66,y:605,w:64,h:44},next:{x:306,y:605,w:64,h:44}},LM={x:140,y:600,w:156,h:52},B_ONE={x:960,y:506,w:216,h:56};
  const P={p:0};let rows=[];
  function draw(now){const g=GM.st();if(g.atlas)return dOld(now);try{GM.seenSync&&GM.seenSync();}catch(e){}
    const list=GM.stacks();let q=list.find(s=>s.gid===g.sel)||null;if(!q&&g.sel&&!have(g.sel))g.sel=null;
    frame(true);rows=[];
    orn(212,172,250,'行囊宝石',24);
    const np=Math.max(1,Math.ceil(list.length/PER));P.p=Math.min(P.p,np-1);
    if(!list.length)wrapT('行囊里没有宝石。普通宝石王铁匠铺子有一级的卖，首领、宝箱也会出；经验宝石极难得。',84,240,256,16,SUB,26,6);
    list.slice(P.p*PER,P.p*PER+PER).forEach((s,i)=>{const r=LR(i),on=g.sel===s.gid,can=!GM.why(s);rows.push({r,s});if(on)rowHi(r);
      slotIcon({x:r.x+10,y:r.y+6,w:76,h:76},s.gid,24);
      tx(GM.nameOf(s)+'　'+GM.lvOf(s),r.x+102,r.y+28,20,s.jy?'#f2c14e':on?'#ffe7b0':INK,'left',BR(),170,400);
      tx(GM.effText(s.gid).replace('经验加成 ','经验 '),r.x+102,r.y+62,15,GREEN,'left',KAI(),140,500);
      tx('×'+s.n,r.x+r.w-10,r.y+62,18,s.n>=2?GREEN:SUB,'right',NUM(),null,700);
      if(can){ctx.save();ctx.fillStyle='rgba(240,201,122,.9)';ctx.beginPath();ctx.arc(r.x+r.w-12,r.y+22,4,0,7);ctx.fill();ctx.restore();}
      if(i<PER-1)hline(78,360,r.y+r.h+4,.22);});
    hline(78,360,590,.45);if(np>1){plateBtn(PG.prev,'‹','s',P.p>0);plateBtn(PG.next,'›','s',P.p<np-1);}
    plateBtn(LM,'宝石图鉴','m');
    orn(1068,172,250,'合成预览',26);
    if(!q){pulse(now,'在左边挑一颗',MC.x,MC.y);tx('宝石',600,289,20,DIM,'center',BR(),150,400);
      wrapT('两颗一样的合成一颗高一级的：普通宝石 1～9 级（炼气一～三、凝丹一～三、引魂一～三，合进下一境要先到那一境），经验宝石 1～5 级。金点＝现在就能合。',930,236,276,16,SUB,27,9);plateBtn(B_BIG,'全部合成','big',false);}
    else{const it=ITEM_DB[q.gid];try{itemIcon(q.gid,MC.x,MC.y,40);}catch(e){}
      tx(GM.nameOf(q),600,289,22,q.jy?'#f2c14e':INK,'center',BR(),150,400);tx(GM.lvOf(q),701,289,15,GOLD,'center',KAI(),52,700);
      tx('效果',510,343,19,GOLD,'left',KAI(),null,700);tx(GM.effText(q.gid),770,343,17,GOLD,'right',KAI(),180,700);
      const top=q.jy?q.lv>=5:q.lv>=9,up=top?null:GM.upId(q),w=GM.why(q),nAll=Math.floor(q.n/2);
      [['持有','×'+q.n],['等级',GM.lvOf(q)],['合成','两颗同级 → 一颗'],['灵石',top?'—':GM.fee(q)+'（持有 '+(H().gold||0)+'）']].forEach(([a,b],j)=>{const y=BOX_Y(j+1);tx(a,512,y,16,'#e4d3b0','left',KAI(),120,500);tx(b,768,y,16,'#e4d3b0','right',KAI(),180,600);});
      if(top){tx('已是最高一级',1068,272,24,GOLD,'center',BR(),null,400);wrapT('不能再合了。',930,312,276,16,SUB,26,2,'center');}
      else{const y=262;slotIcon({x:930,y:y-30,w:60,h:60},q.gid,20);tx('＋',1006,y,18,SUB,'center',KAI(),null,700);slotIcon({x:1020,y:y-30,w:60,h:60},q.gid,20);
        tx('»',1100,y,26,GOLD,'center',KAI(),null,700);slotIcon({x:1118,y:y-42,w:84,h:84},up,28);
        tx(ITEM_DB[up]?ITEM_DB[up].name:'',1068,336,20,GOLD,'center',BR(),286,400);tx(GM.effText(up),1068,368,16,GREEN,'center',KAI(),286,600);hline(930,1206,394,.4);
        tx('灵石',948,426,18,SUB,'left',KAI(),null,600);tx(String(GM.fee(q)),1200,426,18,(H().gold||0)>=GM.fee(q)?INK:RED,'right',NUM(),null,700);
        if(w)tx(w,1068,464,15,RED,'center',KAI(),286,600);
        plateBtn(B_ONE,btnLabel('gm1','再点 · 合成','合成一颗'),'hi',!w);
        plateBtn(B_BIG,btnLabel('gmA','再点 · 全部合成','全部合成'+(nAll>1?' ×'+nAll:'')),'big',!w&&nAll>=1);}}
    if(g.fx){const t=now-g.fx.t;if(t<700){const k=t/700;ctx.save();ctx.globalCompositeOperation='lighter';const gr=ctx.createRadialGradient(1160,262,4,1160,262,120*(.4+.8*k));gr.addColorStop(0,'rgba(255,216,120,'+(.8*(1-k))+')');gr.addColorStop(1,'rgba(255,216,120,0)');ctx.fillStyle=gr;ctx.fillRect(1000,100,320,320);ctx.restore();}}
    sayBar(now);drawDet();}
  function tap(tp){const g=GM.st();if(g.atlas)return tOld(tp);
    if(tapDet(tp))return;
    const list=GM.stacks(),np=Math.max(1,Math.ceil(list.length/PER));
    if(inR(tp,LM))return fwd(tOld,GM.TG);
    if(np>1&&inR(tp,PG.prev)){if(P.p>0){P.p--;K.snd('ui_click');}return;}
    if(np>1&&inR(tp,PG.next)){if(P.p<np-1){P.p++;K.snd('ui_click');}return;}
    for(const h of rows)if(inR(tp,h.r)){if(g.sel===h.s.gid){detItem(h.s.gid,{sub:GM.effText(h.s.gid)+'　'+GM.lvOf(h.s)+'　持有 ×'+h.s.n});return;}g.sel=h.s.gid;UI.arm=null;UI.say='';K.snd('ui_click');return;}
    const q=list.find(s=>s.gid===g.sel);if(!q)return;
    if(inR(tp,MCR)){detItem(q.gid,{sub:GM.effText(q.gid)+'　持有 ×'+q.n});return;}
    if(inR(tp,{x:1118,y:220,w:84,h:84})&&!(q.jy?q.lv>=5:q.lv>=9)){const up=GM.upId(q);if(ITEM_DB[up])detItem(up,{sub:GM.effText(up)});return;}
    if(inR(tp,B_ONE))return fwd(tOld,GM.B_ONE);
    if(inR(tp,B_BIG))return fwd(tOld,GM.B_ALL);
  }
  K.DRAW[T_GM]=function(now){try{return draw(now);}catch(e){console.warn('R1220B gm',e);return dOld(now);}};
  K.TAP[T_GM]=tap;
}
window.R1220FB={MCR,B_CHANGE,B_BIG,PK:()=>PK,setPK:v=>{PK=v;},DET:()=>DET};
})();
