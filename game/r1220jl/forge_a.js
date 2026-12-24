// R1220 · 剑炉界面 A 方案「悬剑铜炉」（Codex R880d 定稿，页签在上）+ 合成 / 轮回新流程（作者 12-20 00:25）
//   · 合成前勾「使用轮回石」或「使用超级轮回石」，不勾就不能轮回。
//   · 普通轮回石：轮一次，必须接受新结果。
//   · 超级轮回石：一颗可轮两次，每次显示轮回前 / 后对比：「满意（保留新）」「保留旧的」「再轮一次」，最多两次。
//   · 每次开炉前弹「是否合成？」，可点「不合」。
// 底图、按钮都是从 Codex 定稿图上裁下来的（r1220jl/*.webp），文字由代码写上去。
// 挑装备单子、剥离单子、属性石页沿用原来的（r467 / r831），只是外面换了底。
(()=>{
'use strict';
const G=window.GEARFUSE,K=window.R394&&R394.K,CR=window.CRAFT;
if(!G||!K||!CR||!window.R386_KIT)return;
const {BR,KAI,NUM,inR}=R386_KIT,UI=K.UI,FUSE=G.FUSE,H=()=>S.hero;
const T_FUSE=K.TABS.indexOf('合成');if(T_FUSE<0)return;
const have=id=>((H().bag||{})[id]||0);
// ---------- 图 ----------
const ART={};
function art(n,dir){const k=(dir||'r1220jl/')+n;let o=ART[k];if(!o){o=ART[k]={ok:false,im:new Image()};o.im.onload=()=>{o.ok=true;};o.im.src=k+'.webp?v=1';try{window.IMG_GUARD&&IMG_GUARD.bump(o.im);}catch(e){}}return o.ok?o.im:null;}
['bg_fuse','bg_plain','btn_s','btn_big','btn_hi','btn_m','tab_on','chk_on','chk_off','slot'].forEach(n=>art(n));
['panel','confirm_yes','confirm_no'].forEach(n=>art(n,'r505ui/'));
const img=(n,r,a,dir)=>{const im=art(n,dir);if(!im)return false;ctx.save();if(a!=null)ctx.globalAlpha*=a;ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(im,r.x,r.y,r.w,r.h);ctx.restore();return true;};
function nine(im,x,y,w,h,c,d){const W0=im.naturalWidth,H0=im.naturalHeight;d=Math.min(d,w/2,h/2);const sx=[0,c,W0-c,W0],sy=[0,c,H0-c,H0],dx=[x,x+d,x+w-d,x+w],dy=[y,y+d,y+h-d,y+h];
  for(let i=0;i<3;i++)for(let j=0;j<3;j++){const sw=sx[i+1]-sx[i],sh=sy[j+1]-sy[j],dw=dx[i+1]-dx[i],dh=dy[j+1]-dy[j];if(sw>0&&sh>0&&dw>0&&dh>0)ctx.drawImage(im,sx[i],sy[j],sw,sh,dx[i],dy[j],dw,dh);}}
function panel(x,y,w,h){R386_KIT.hit&&R386_KIT.hit.clear();const im=art('panel','r505ui/');ctx.save();ctx.shadowColor='rgba(0,0,0,.6)';ctx.shadowBlur=18;ctx.shadowOffsetY=6;if(im)nine(im,x,y,w,h,92,46);else{ctx.fillStyle='#1b120b';ctx.fillRect(x,y,w,h);ctx.strokeStyle='#b8925a';ctx.strokeRect(x+2,y+2,w-4,h-4);}ctx.restore();}
// ---------- 字 ----------
const INK='#f3e2c0',GOLD='#f0c97a',DIM='#8f8270',GREEN='#9fe0a0',RED='#ff8a72',DARK='#3a2410';
function tx(s,x,y,z,col,al,font,w,bold){ctx.save();ctx.font=(bold||600)+' '+z+'px '+(font||KAI());ctx.textAlign=al||'left';ctx.textBaseline='middle';ctx.fillStyle=col||INK;ctx.shadowColor='rgba(0,0,0,.85)';ctx.shadowBlur=3;ctx.shadowOffsetY=1;
  let t=String(s);if(w){while(t.length>1&&ctx.measureText(t).width>w)t=t.slice(0,-1);if(t!==String(s))t=t.slice(0,-1)+'…';}ctx.fillText(t,x,y);ctx.restore();}
function plateBtn(r,label,kind,on){   // kind: 'big' 金底大钮 / 'hi' 金底 / 'm' 乌木 / 's' 乌木小
  const n=kind==='big'?'btn_big':kind==='hi'?'btn_hi':kind==='s'?'btn_s':'btn_m',dis=on===false;
  R386_KIT.hit&&R386_KIT.hit.reg(r);
  ctx.save();if(dis)ctx.filter='grayscale(70%) brightness(.65)';img(n,r);ctx.restore();
  const gold=kind==='big'||kind==='hi';
  let z=kind==='big'?32:Math.min(19,r.h*.42);const fam=KAI(),wt=gold?900:700,room=r.w-(kind==='big'?70:36);
  ctx.save();ctx.textAlign='center';ctx.textBaseline='middle';
  do{ctx.font=wt+' '+z+'px '+fam;if(ctx.measureText(label).width<=room)break;z-=1;}while(z>11);
  if(gold&&!dis){ctx.fillStyle='rgba(255,226,170,.45)';ctx.fillText(label,r.x+r.w/2,r.y+r.h/2+2);}
  ctx.fillStyle=dis?'#8a7a66':gold?'#1c0c02':'#f4e4c2';if(!gold){ctx.shadowColor='rgba(0,0,0,.85)';ctx.shadowBlur=3;}
  ctx.fillText(label,r.x+r.w/2,r.y+r.h/2+1);ctx.restore();
}
function orn(x,y,w,title,z){   // 标题两边的小金线
  tx(title,x,y,z||24,GOLD,'center',BR(),null,400);
  ctx.save();ctx.strokeStyle='rgba(214,170,98,.75)';ctx.lineWidth=1.2;const hw=w/2;ctx.font='400 '+(z||24)+'px '+BR();const tw=ctx.measureText(title).width/2+14;
  ctx.beginPath();ctx.moveTo(x-hw,y);ctx.lineTo(x-tw,y);ctx.moveTo(x+tw,y);ctx.lineTo(x+hw,y);ctx.stroke();
  ctx.fillStyle='rgba(232,190,110,.9)';for(const s of [-1,1]){ctx.beginPath();const cx=x+s*(tw+2);ctx.moveTo(cx,y-3);ctx.lineTo(cx+s*4,y);ctx.lineTo(cx,y+3);ctx.lineTo(cx-s*4,y);ctx.fill();}ctx.restore();
}
const hline=(x0,x1,y,a)=>{ctx.save();ctx.fillStyle='rgba(190,150,92,'+(a||.35)+')';ctx.fillRect(x0,y,x1-x0,1);ctx.restore();};
// ---------- 外框：所有页签共用（页签在上）----------
const tabR=i=>K.TABS.length>8?{x:210+i*85.4,y:36,w:83,h:44}:{x:228+i*93,y:36,w:90,h:44};   // 12-20 02:17：加了「宝石合成」页，九个页签再挤一挤（同 r394 / r858）
if(K.TIPB){K.TIPB.x=1003;K.TIPB.y=58;K.TIPB.r=22;}   // 「五行」小贴士挪到页签右边（原位置和标题重叠）
function frame(kind){
  ctx.save();ctx.fillStyle='#120c08';ctx.fillRect(0,0,1280,720);ctx.restore();
  if(!img(kind==='fuse'?'bg_fuse':'bg_plain',{x:0,y:0,w:1280,h:720})){ctx.save();ctx.fillStyle='#1d140d';ctx.fillRect(0,0,1280,720);ctx.restore();}
  K.TABS.forEach((t,i)=>{const r=tabR(i),on=UI.tab===i;
    if(on)img('tab_on',{x:r.x-6,y:r.y-4,w:r.w+12,h:r.h+10});
    if(i&&!on&&UI.tab!==i-1){ctx.save();ctx.fillStyle='rgba(170,130,80,.45)';ctx.fillRect(r.x-3,r.y+10,1,r.h-18);ctx.restore();}
    tx(t,r.x+r.w/2,r.y+r.h/2+1,t.length>2?18:22,on?'#ffe7b0':'#e6d3ad','center',KAI(),null,on?800:600);});
  if(K.TABS.length>8){tx('灵石',1106,46,14,GOLD,'right',KAI(),null,600);tx(H().gold||0,1106,68,14,GOLD,'right',NUM(),null,600);}   // fix1222f：分两行，不再被「五行」圆钮盖住
  else tx('灵石 '+(H().gold||0),1104,58,15,GOLD,'right',NUM(),null,600);
  {const X=R386_KIT.hit;if(X){X.clear();K.TABS.forEach((t,i)=>X.reg(tabR(i)));X.reg(K.CLOSE);if(K.TIPB)X.reg({x:K.TIPB.x-K.TIPB.r,y:K.TIPB.y-K.TIPB.r,w:K.TIPB.r*2,h:K.TIPB.r*2});}}
}
// 其他页签：换 A 方案外框 + 原来的内容；原来那套青黑面板件（r209）在剑炉里临时换成乌木描金件（r1220jl/kit/，画完换回）
const KITS=['panel_well_9','panel_detail_9','panel_main_9','card_n_9','card_s_9','card_d_9','button_n','button_p','button_d'];
KITS.forEach(n=>art(n,'r1220jl/kit/'));
function swapKit(){const K0=R386_KIT.KIT,sv={};if(!K0)return sv;for(const n of KITS){const im=art(n,'r1220jl/kit/');if(im&&K0[n]){sv[n]=K0[n];K0[n]=im;}}return sv;}
function unswap(sv){const K0=R386_KIT.KIT;for(const n in sv)K0[n]=sv[n];}
const wood=fn=>function(){const sv=swapKit();try{return fn.apply(this,arguments);}finally{unswap(sv);}};
for(let i=0;i<K.DRAW.length;i++){if(i===T_FUSE)continue;const d=wood(K.DRAW[i]);K.DRAW[i]=function(now){frame('plain');return d.apply(this,arguments);};}

// ---------- 合成页 ----------
const FU=G.FUSE_UI.FU;
const MCR={x:586,y:150,w:110,h:110},MC={x:641,y:205},B_CHANGE={x:757,y:151,w:106,h:38};
const SCR=i=>({x:68,y:206+i*122,w:300,h:104}),SFR=i=>({x:78,y:214+i*122,w:88,h:88});
const B_STRIPA={x:66,y:603,w:154,h:48},B_STONE={x:236,y:603,w:122,h:48};
const WARD_R={x:922,y:388,w:146,h:44},DP_R={x:1074,y:388,w:146,h:44};
const CHK_REDO={x:922,y:461,w:298,h:44},CHK_SUPER={x:922,y:510,w:298,h:44};
const B_FUSE={x:947,y:583,w:243,h:68};
const ASK={x:432,y:592,w:416,h:62},ASK_NO={x:642,y:600,w:84,h:46},ASK_YES={x:736,y:600,w:84,h:46};
const B_AGAIN={x:1078,y:545,w:136,h:46},B_KEEP_OLD={x:922,y:600,w:117,h:46},B_KEEP_NEW={x:1050,y:600,w:166,h:46};
const CF={x:340,y:196,w:600,h:320},CF_YES={x:CF.x+330,y:CF.y+232,w:150,h:56},CF_NO={x:CF.x+120,y:CF.y+232,w:150,h:56};
const BOX_Y=j=>j===0?343:375+(j-1)*27;
const hooks={};
let dOld=null,tOld=null;
const kept=f=>{if(f._t1220!==UI.t0){Object.assign(f,{_t1220:UI.t0,useR:null,ask:false,cmp:null,left:0,status:'',sub:'',confirm:null,confirm2:null,tipAttr:null,redoPair:null});
    const c=H().choice835;if(f.snap&&f.snap.choice){f.cmp='super';f.left=c&&c.left1220!=null?c.left1220:0;f.useR='super';}}
  return f;};
const mainOf=f=>f.main&&ITEM_DB[f.main.id]?f.main:null;
const GR=id=>{const g=Math.max(0,G.gradeOf(id));return G.GRADES[g];};
function mainStat(id){const it=ITEM_DB[id]||{},ord=['weapon','wrist','acc'].includes(it.slot)?['atk','baseHeal','def','maxhp','spd','maxmp']:['def','maxhp','spd','maxmp','atk'];
  for(const k of ord)if(it[k]>0)return [K.STAT_NAME[k]||k,'+'+it[k]];return ['主属性','—'];}
function splitLine(ln){const t=CR.lineText(ln).replace('会心','暴击'),m=/^(.*?)\s*([+-][\d.]+.*)$/.exec(t);return m?[m[1],m[2]]:[t,''];}
const isJySword=id=>{try{return G.linesOf(id).filter(l=>CR.parse(l)[0]==='jy').length>=3;}catch(e){return false;}};
function say(s){K.speak(s);}
const allow=(act,f)=>{try{const m=hooks.allow&&hooks.allow(act,f);if(m){say(m);K.snd('ui_cancel');return false;}}catch(e){}return true;};

function drawFuse(now){
  const f=kept(FU()),main=mainOf(f);if(!main)f.main=null;
  // 属性石页 / 挑装备单子 / 剥离单子：沿用原来的，外面换底
  if(window.R831&&R831.pageOpen&&R831.pageOpen()){frame('plain');return dOld(now);}
  frame('fuse');
  if(f.pick!=null||f.strip){drawMain(now,f,main);ctx.save();R386_KIT.hit&&R386_KIT.hit.clear();ctx.fillStyle='rgba(6,3,1,.72)';ctx.fillRect(0,98,1280,622);const R0=f.pick!=null?G.FUSE_UI.PK:(G.SP||{x:235,y:113,w:810,h:574});ctx.beginPath();ctx.rect(R0.x,R0.y,R0.w,R0.h);ctx.clip();dOld(now);ctx.restore();return;}
  drawMain(now,f,main);
  if(f.confirm)drawConfirm(f);
  if(f.confirm2)drawS2(f);
  if(f.tipAttr)drawTipAttr(f);
  if(K.saying(now)){ctx.save();ctx.font='600 16px '+KAI();const w=Math.min(1180,ctx.measureText(K.smith()+'：'+UI.say).width+40);ctx.fillStyle='rgba(12,7,3,.88)';ctx.fillRect(640-w/2,684,w,32);ctx.restore();tx(K.smith()+'：'+UI.say,640,700,16,GOLD,'center',KAI(),1160);}
}
function drawMain(now,f,main){
  const subs=f.subs.filter(Boolean);
  // ---- 左：副装备 ----
  orn(212,172,250,'副装备 '+subs.length+' / 3',24);
  for(let i=0;i<3;i++){const r=SFR(i),id=f.subs[i];img('slot',r);
    if(id&&ITEM_DB[id]){try{itemIcon(id,r.x+r.w/2,r.y+r.h/2,30);}catch(e){}
      const l=G.linesOf(id);tx(ITEM_DB[id].name.replace(/ \+\d+$/,''),186,r.y+28,21,(window.GEAR_COL&&GEAR_COL(id))||INK,'left',KAI(),176,700);
      tx(l.length?l.slice(0,2).map(x=>CR.lineText(x,true).replace('会心','暴击')).join('　'):'没有副属性',186,r.y+62,16,isJySword(id)?'#f2c14e':'#cdbb98','left',KAI(),176,500);}
    else tx(main?'点这里放入副装备':'先选主装备',186,r.y+44,17,DIM,'left',KAI(),176,500);
    if(i<2)hline(78,360,r.y+104,.28);}
  hline(78,360,585,.45);
  const r0=f.snap&&!f.snap.used&&f.res&&have(FUSE.UNDO)>0;
  plateBtn(B_STRIPA,'剥离属性','m',!!main);
  plateBtn(B_STONE,r0?(K.armed('undo')?'再点·撤回':'溯洄玉×'+have(FUSE.UNDO)):'属性石','m',!!(r0||!f.res||f.status));
  // ---- 中：主装备 + 属性 ----
  if(main){const rl=G.refLv(main.id),FX=window.REFINE_FX;if(rl&&FX)try{FX.under(MC.x,MC.y,40,Math.min(5,rl),now);}catch(e){}
    try{itemIcon(main.id,MC.x,MC.y,40);}catch(e){}if(rl&&FX)try{FX.slot(MCR.x,MCR.y,MCR.w,MCR.h,Math.min(5,rl),now);}catch(e){}
    const g=GR(main.id),nm=ITEM_DB[main.id].name.replace(/ \+\d+$/,'')+(rl?' +'+rl:'');
    tx(nm,600,289,22,(window.GEAR_COL&&GEAR_COL(main.id))||INK,'center',BR(),150,400);
    tx(g[0]+'装',701,289,15,g[1],'center',KAI(),52,700);
    const ms=mainStat(main.id);tx(ms[0],510,343,19,GOLD,'left',KAI(),null,700);tx(ms[1],770,343,19,GOLD,'right',NUM(),null,700);
    const ls=G.linesOf(main.id),k=G.socksOf(main.id),t=G.tierOfId(main.id);
    for(let j=0;j<5;j++){const y=BOX_Y(j+1),ln=ls[j];
      if(ln){const [a,b]=splitLine(ln);tx(a,512,y,16,'#e4d3b0','left',KAI(),170,500);tx(b,768,y,16,G.isTop(ln,t)?'#ffd75a':'#e4d3b0','right',NUM(),null,600);}
      else if(j===ls.length)tx('空位（最多五条）',512,y,15,'#6f6556','left',KAI(),200,500);}
    const ref=G.refSpecial&&G.refSpecial(main.id);
    tx('孔 '+k+'/3',652,343,15,'#cdbb98','center',KAI(),80,600);
    if(ref)tx('强化领悟　'+CR.lineText(ref),640,530,15,'#ffd75a','center',KAI(),300,700);}
  else{ctx.save();ctx.globalAlpha=.55+.25*Math.sin(now/400);tx('点这里选主装备',MC.x,MC.y,15,GOLD,'center',KAI(),100,600);ctx.restore();
    tx('主装备',600,289,20,DIM,'center',BR(),150,400);tx('先选一件主装备，再放三件同部位副装备',640,430,15,DIM,'center',KAI(),290,500);}
  // 合成那一下的光
  if(f.fx){const t=now-f.fx.t;if(t<700){const q=t/700,c=f.fx.ok?'255,216,120':'220,60,40';ctx.save();ctx.globalCompositeOperation='lighter';const gr=ctx.createRadialGradient(MC.x,MC.y,4,MC.x,MC.y,150*(.4+.8*q));gr.addColorStop(0,'rgba('+c+','+(.85*(1-q))+')');gr.addColorStop(1,'rgba('+c+',0)');ctx.fillStyle=gr;ctx.beginPath();ctx.arc(MC.x,MC.y,170,0,7);ctx.fill();ctx.restore();}}
  // 是否重新轮回？
  if(f.ask&&f.res){img('btn_m',ASK);tx('是否重新轮回？',548,623,20,'#f4e4c2','center',KAI(),null,700);plateBtn(ASK_NO,'否','m');plateBtn(ASK_YES,'是','hi');}
  // ---- 右 ----
  if(f.res||f.cmp)drawCompare(now,f,main);else drawPreview(now,f,main);
  // 详情（作者硬规则：点开都能看）：结果栏里那件
  if(window.GEAR_TIP&&main&&f.res&&!f.confirm&&!f.tipAttr&&!f.confirm2)GEAR_TIP.hot(main.id,{x:1098,y:232,w:98,h:98},{tap:true});
}
function drawPreview(now,f,main){
  orn(1068,172,250,'合成预览',26);
  const subs=f.subs.filter(Boolean),p=Math.round(100-100*G.failP(subs,f.dp));
  tx('成功率',948,260,22,INK,'left',KAI(),null,700);tx(main?p+'%':'—',1192,258,46,'#f2c27a','right',NUM(),null,700);
  hline(930,1206,296,.4);
  tx('随机继承副属性',1068,325,19,INK,'center',KAI(),null,600);tx('最多 5 条副属性、3 个孔',1068,357,16,'#cdbb98','center',KAI(),null,500);
  const chk=(x,y,on)=>img(on?'chk_on':'chk_off',{x,y,w:28,h:28});
  // 护灵符 / 定魄香
  for(const [r,id,on,label] of [[WARD_R,FUSE.WARD,f.ward,'护灵符'],[DP_R,FUSE.DP,f.dp,'定魄香']]){const n=have(id);
    try{itemIcon(id,r.x+18,r.y+20,15);}catch(e){}tx(label,r.x+40,r.y+20,16,INK,'left',KAI(),null,600);chk(r.x+r.w-34,r.y+6,on&&n>0);
    tx(n?'×'+n:(K.armed(id===FUSE.WARD?'buyw':'buyd')?'再点·买':(id===FUSE.WARD?FUSE.WARD_PRICE:FUSE.DP_PRICE)+'灵石'),r.x+r.w-40,r.y+40,11,n?'#bfae8c':'#9b8b72','right',KAI(),null,500);}
  // 轮回石
  for(const [r,key,id,label] of [[CHK_REDO,'redo',FUSE.REDO,'使用轮回石'],[CHK_SUPER,'super',FUSE.SUPER,'使用超级轮回石']]){const on=f.useR===key,n=have(id);
    if(on){ctx.save();const g=ctx.createLinearGradient(r.x,0,r.x+r.w,0);g.addColorStop(0,'rgba(210,160,80,.28)');g.addColorStop(1,'rgba(210,160,80,.04)');ctx.fillStyle=g;ctx.fillRect(r.x,r.y,r.w,r.h);ctx.restore();}
    chk(r.x+10,r.y+8,on);tx(label,r.x+54,r.y+22,19,on?GOLD:n?INK:DIM,'left',KAI(),null,700);tx('持有 '+n,r.x+r.w-12,r.y+22,16,n?'#cdbb98':DIM,'right',KAI(),null,500);}
  const ok=!!main&&subs.length===3;
  plateBtn(B_FUSE,'合　成','big',ok);
  if(main&&subs.length<3)tx('还需 '+(3-subs.length)+' 件副装备',1068,664,14,'#bfae8c','center',KAI(),null,500);
  else if(main&&!f.useR)tx('不勾轮回石，合完就不能轮回',1068,664,14,'#bfae8c','center',KAI(),null,500);
}
function colData(f){
  const s=f.snap;
  if(f.cmp==='super'&&s&&s.choice)return {L:s.original,R:s.choice,lt:'轮回前',rt:'轮回后'};
  if(f.res)return {L:f.res.before,R:f.res.res,lt:f.res.lt||'合成前',rt:f.res.rt||'合成后'};
  return null;
}
function drawCompare(now,f,main){
  orn(1068,168,250,'结果对比',26);
  const d=colData(f);if(!d||!main)return;
  const id=main.id,t=G.tierOfId(id),ms=mainStat(id);
  ctx.save();ctx.fillStyle='rgba(190,150,92,.32)';ctx.fillRect(1068,200,1,340);ctx.restore();
  // 两边不一样的行打金底
  for(let j=0;j<5;j++){const a=(d.L.s||[])[j],b=(d.R.s||[])[j];if(a!==b){ctx.save();ctx.fillStyle='rgba(225,170,61,.16)';ctx.fillRect(922,402+j*30-14,298,28);ctx.restore();}}
  for(const [c,title,fx,nx,vx] of [[d.L,d.lt,942,930,1052],[d.R,d.rt,1098,1086,1208]]){
    tx(title,fx+49,215,18,GOLD,'center',KAI(),140,700);img('slot',{x:fx,y:232,w:98,h:98});try{itemIcon(id,fx+49,281,30);}catch(e){}
    tx((c.s||[]).length+' 属 · '+(c.k||0)+' 孔'+(c.fail?' · 没合好':''),fx+49,345,14,c.fail?RED:'#bfae8c','center',KAI(),140,600);
    tx(ms[0],nx,372,15,'#e4d3b0','left',KAI(),60,600);tx(ms[1],vx,372,15,'#e4d3b0','right',NUM(),null,600);
    for(let j=0;j<5;j++){const ln=(c.s||[])[j],y=402+j*30;
      if(ln){const [a,b]=splitLine(ln);tx(a,nx,y,15,'#e4d3b0','left',KAI(),80,500);tx(b,vx,y,15,G.isTop(ln,t)?'#ffd75a':'#e4d3b0','right',NUM(),null,600);}
      else tx('—',nx+60,y,15,'#6f6556','center',KAI(),null,500);}
  }
  if(f.cmp==='super'){
    if(f.left>0){tx('超级轮回石',932,556,15,'#cdbb98','left',KAI(),140,600);tx('还可再轮 1 次',932,579,15,GOLD,'left',KAI(),140,600);}
    else tx('超级轮回石已轮两次，挑一边留下',1068,567,15,'#cdbb98','center',KAI(),290,500);
    if(f.left>0)plateBtn(B_AGAIN,'再轮一次','hi');
    plateBtn(B_KEEP_OLD,'保留旧的','m');plateBtn(B_KEEP_NEW,'满意（保留新）','hi');
  }else{
    const ok=!(f.res&&f.res.res&&f.res.res.fail);
    tx(f.status||(ok?'合成成功':'没合好'),1068,598,24,f.status?GOLD:ok?GREEN:RED,'center',BR(),null,400);
    const stoneN=f.useR==='super'?'超级轮回石 持有 '+have(FUSE.SUPER):f.useR==='redo'?'轮回石 持有 '+have(FUSE.REDO):'';
    tx(f.sub||(f.ask?stoneN:'本炉结果已定'),1068,634,15,'#cdbb98','center',KAI(),280,500);
  }
}
function drawConfirm(f){
  ctx.save();ctx.fillStyle='rgba(4,2,1,.66)';ctx.fillRect(0,0,1280,720);ctx.restore();
  panel(CF.x,CF.y,CF.w,CF.h);
  tx('是否合成？',CF.x+CF.w/2,CF.y+66,30,GOLD,'center',BR(),null,400);
  const c=f.confirm;let y=CF.y+118;
  for(const l of c.lines){tx(l[0],CF.x+CF.w/2,y,17,l[1]||INK,'center',KAI(),CF.w-90,600);y+=30;}
  if(!img('confirm_no',CF_NO,null,'r505ui/'))plateBtn(CF_NO,'','m');
  if(!img('confirm_yes',CF_YES,null,'r505ui/'))plateBtn(CF_YES,'','hi');
  tx('不　合',CF_NO.x+CF_NO.w/2,CF_NO.y+CF_NO.h/2+1,20,'#f4e4c2','center',KAI(),null,700);
  tx('合　成',CF_YES.x+CF_YES.w/2,CF_YES.y+CF_YES.h/2+1,20,'#fff1cf','center',KAI(),null,700);
}
function drawTipAttr(f){
  const q=f.tipAttr;ctx.save();ctx.fillStyle='rgba(4,2,1,.5)';ctx.fillRect(0,0,1280,720);ctx.restore();
  const w=560,x=640-w/2;ctx.save();ctx.font='600 17px '+KAI();const lines=[];let s='';for(const ch of q.body){if(ctx.measureText(s+ch).width>w-100&&!/[，。、；：！？」）%]/.test(ch)){lines.push(s);s=ch;}else s+=ch;}if(s)lines.push(s);ctx.restore();
  const h=140+lines.length*28,y=360-h/2;panel(x,y,w,h);
  tx(q.title,640,y+56,26,GOLD,'center',BR(),null,400);lines.forEach((l,i)=>tx(l,x+50,y+98+i*28,17,INK,'left',KAI(),null,600));
  tx('点任意处关闭',640,y+h-30,13,DIM,'center',KAI(),null,500);
}
// 剥离：有强化领悟的特殊属性时，先问剥哪一种
const S2={x:390,y:220,w:500,h:280},S2_A={x:S2.x+44,y:S2.y+184,w:200,h:56},S2_B={x:S2.x+256,y:S2.y+184,w:200,h:56};
function drawS2(f){const c=f.confirm2;ctx.save();ctx.fillStyle='rgba(4,2,1,.6)';ctx.fillRect(0,0,1280,720);ctx.restore();panel(S2.x,S2.y,S2.w,S2.h);
  tx('剥离哪一种？',640,S2.y+60,26,GOLD,'center',BR(),null,400);
  tx('强化领悟：'+CR.lineText(c.ln)+'　→ 返还一颗属性石',640,S2.y+106,16,'#ffd75a','center',KAI(),420,600);
  tx('剥灵砂 ×1 · 属性石只能再贴到同类部位',640,S2.y+136,14,'#cdbb98','center',KAI(),420,500);
  plateBtn(S2_A,'剥离领悟属性','hi');plateBtn(S2_B,'剥离普通属性','m');}
// ---------- 点按 ----------
function tapFuse(tp){
  const f=kept(FU()),main=mainOf(f);
  if(window.R831&&R831.pageOpen&&R831.pageOpen())return tOld(tp);
  if(f.pick!=null||f.strip)return tOld(tp);
  if(f.tipAttr){f.tipAttr=null;K.snd('ui_click');return;}
  if(f.confirm2){f.confirm2=null;
    if(inR(tp,S2_A)&&main){const r=R1220ATTR.stripLearn(main.id);if(r.err){say(r.err+'。');K.snd('ui_cancel');return;}K.snd('sfx_sword_ring',.55);say('领悟的「'+CR.lineText(r.ln)+'」剥下来了，化成一颗属性石。');return;}
    if(inR(tp,S2_B))return tOld({x:202,y:643});
    return;}
  if(f.confirm){if(inR(tp,CF_YES)){f.confirm=null;if(!allow('fuse',f))return;doFuse(f);}else if(inR(tp,CF_NO)||!inR(tp,CF)){f.confirm=null;try{hooks.declined&&hooks.declined(f);}catch(e){}say('好，这一炉先不合。');K.snd('ui_cancel');}return;}
  // 超级轮回对比
  if(f.cmp==='super'&&f.snap&&f.snap.choice){
    if(inR(tp,B_KEEP_NEW))return choose(f,'new');
    if(inR(tp,B_KEEP_OLD))return choose(f,'old');
    if(f.left>0&&inR(tp,B_AGAIN))return again(f);
    return;}
  if(f.ask&&f.res){
    if(inR(tp,ASK_NO)){if(!allow('no',f))return;f.ask=false;f.status=f.res.res.fail?'没合好':'合成成功';f.sub='没有轮回，本炉结果已定';K.snd('ui_click');return;}
    if(inR(tp,ASK_YES)){if(!allow('yes',f))return;return rebirth(f);}
  }
  // 点属性行看解释
  if(main){for(let j=0;j<6;j++){const y=BOX_Y(j),r={x:492,y:y-13,w:296,h:26};if(inR(tp,r)){const ln=j?G.linesOf(main.id)[j-1]:null;if(j&&!ln)break;showAttr(j?CR.parse(ln)[0]:null,main.id);return;}}}
  if(f.res&&!f.status&&f.ask)return;   // 还没决定要不要轮回：先回答
  if(inR(tp,MCR)||inR(tp,B_CHANGE)){if(!allow('pickMain',f))return;clearRes(f);f.pick='main';f.pp=0;UI.arm=null;K.snd('ui_click');return;}
  for(let i=0;i<3;i++)if(inR(tp,SCR(i))){if(!main){say('先选主装备（中间那个格子，或点「更换」）。');K.snd('ui_cancel');return;}
    if(!allow('pickSub',f))return;clearRes(f);f.pick=i;f.pp=0;UI.arm=null;K.snd('ui_click');return;}
  if(inR(tp,B_STRIPA)){if(!main)return;if(!allow('strip',f))return;clearRes(f);const r=G.recOf(main.id);
    if(r&&r.refine841){f.confirm2={ln:r.refine841};K.snd('ui_click');return;}
    return tOld({x:202,y:643});}
  if(inR(tp,B_STONE)){
    if(f.snap&&!f.snap.used&&f.res&&have(FUSE.UNDO)>0){if(!allow('undo',f))return;tOld({x:1045,y:670});if(!f.res){f.ask=false;f.cmp=null;f.status='';}return;}
    clearRes(f);return tOld({x:941,y:629});}
  if(f.res&&!f.status)return;
  if(f.res&&inR(tp,{x:900,y:380,w:340,h:290})){clearRes(f);K.snd('ui_click');return;}   // 结果看完，点右栏回到预览
  if(inR(tp,WARD_R))return buy(f,'ward',FUSE.WARD,FUSE.WARD_PRICE,'buyw');
  if(inR(tp,DP_R))return buy(f,'dp',FUSE.DP,FUSE.DP_PRICE,'buyd');
  for(const [r,key,id] of [[CHK_REDO,'redo',FUSE.REDO],[CHK_SUPER,'super',FUSE.SUPER]])if(inR(tp,r)){
    if(!allow('chk_'+key,f))return;
    if(f.useR===key){f.useR=null;K.snd('ui_click');return;}
    if(!have(id)){say(key==='super'?'超级轮回石只在首领和隐藏宝箱中获得。':'打怪或开宝箱可获得轮回石。');K.snd('ui_cancel');return;}
    f.useR=key;K.snd('ui_click');
    say(key==='super'?'勾上了：合成后可用一颗超级轮回石重炼，最多轮两次，每次新旧对比自己挑。':'勾上了：合成后可用一颗轮回石重炼一次，必须接受新结果。');return;}
  if(inR(tp,B_FUSE)){
    if(!main){say('先点中间的格子选主装备。');K.snd('ui_cancel');return;}
    const subs=f.subs.filter(Boolean);if(subs.length!==3){say('请放入三件同部位的副装备（兵器须同类）。');K.snd('ui_cancel');return;}
    if(!allow('fuseBtn',f))return;
    if(f.useR&&!have(f.useR==='super'?FUSE.SUPER:FUSE.REDO))f.useR=null;
    if(!have(FUSE.WARD))f.ward=false;if(!have(FUSE.DP))f.dp=false;
    const lines=[['把三件副装备合进「'+ITEM_DB[main.id].name.replace(/ \+\d+$/,'')+'」，副装备会消耗掉。']];
    if(subs.some(s=>G.refLv(s)>0))lines.push(['副装备上的强化也会一起没了。','#ffb68c']);
    if(subs.some(isJySword))lines.push(['副装备里有经验剑（五条经验加成），合掉就没了。','#f2c14e']);
    lines.push([f.useR==='super'?'已勾「超级轮回石」：合完可轮两次，新旧自己挑。':f.useR==='redo'?'已勾「轮回石」：合完可轮一次，必须接受新结果。':'没勾轮回石：合完就不能轮回。',f.useR?GREEN:'#cdbb98']);
    f.confirm={lines};K.snd('ui_click');return;}
}
function clearRes(f){if(f.res&&(f.status||!f.snap||f.snap.used)){f.res=null;f.snap=null;f.ask=false;f.cmp=null;f.status='';f.sub='';f.redoPair=null;try{G.forgetResult();}catch(e){}}}
function buy(f,key,id,price,arm){
  if(have(id)>0){f[key]=!f[key];K.snd('ui_click');return;}
  if((H().gold||0)<price){say('一'+(key==='ward'?'张护灵符 ':'支定魄香 ')+price+' 灵石。');K.snd('ui_cancel');return;}
  if(!K.armed(arm)){UI.arm={k:arm,t:performance.now()};K.snd('ui_click');return;}
  UI.arm=null;H().gold-=price;addItem(id,1);f[key]=true;K.snd('ui_confirm');say(key==='ward'?'护灵符贴上了：合砸了也散不了原有属性。':'定魄香点上了：这一炉合砸的机会减半。');
}
function doFuse(f){
  const main=mainOf(f),subs=f.subs.filter(Boolean);if(!main)return;
  const r=G.fuse(main,subs,f.ward,f.dp);
  if(r.err){say(r.err==='gold'?'炭火钱不够。':r.err==='ward'?'护灵符没了。':'东西不齐了（兵器须同类）。');K.snd('ui_cancel');return;}
  UI.gsel=r.id;UI.gwho=main.who;f.main={id:r.id,who:main.who};f.subs=[null,null,null];
  if(f.ward&&!have(FUSE.WARD))f.ward=false;if(f.dp&&!have(FUSE.DP))f.dp=false;
  f.res={id:r.id,res:r.res,before:r.before,snap:r.snap};f.snap=r.snap;f.cmp=null;f.status='';f.sub='';
  f.fx={ok:!r.res.fail,t:performance.now()};
  const stone=f.useR==='super'?FUSE.SUPER:f.useR==='redo'?FUSE.REDO:null;
  f.ask=!!(stone&&have(stone)>0);
  if(!f.ask){f.status=r.res.fail?'没合好':'合成成功';f.sub=f.useR?'轮回石不够，本炉结果已定':'没勾轮回石，本炉结果已定';}
  try{hooks.fused&&hooks.fused(f);}catch(e){console.warn('R1220 hook fused',e);}
  if(f.res.res.fail){try{S.flash=.2;S.flashColor='#7a2a1a';S.shake=6;playSnd('sfx_hurt',.5);}catch(e){}}
  else{if(G.gradeOf(r.id)>=5)K.burst(MC.x,MC.y,'jin',1.4);try{S.flash=.18;S.flashColor='#ffe9b8';playSnd('jingle_levelup',.45);}catch(e){}K.snd('sfx_sword_ring',.6);}
  const a=f.res.res;
  if(!f.sayLock)say(a.fail?'火候没压住'+(a.lost.length?'——「'+CR.lineText(a.lost[0])+'」散了':'')+(a.lostK?'，还闭了一个孔':'')+'。':(a.gained.length?'继承了 '+a.gained.length+' 条属性':'没有继承新属性')+(a.k>f.res.before.k?'，多开了 '+(a.k-f.res.before.k)+' 个孔':'')+'。'+(f.ask?'要不要轮回，下面选「是 / 否」。':''));
}
function rebirth(f){
  const s=f.snap,key=f.useR,stone=key==='super'?FUSE.SUPER:FUSE.REDO;
  if(!s||s.used){say('本炉无法轮回。');f.ask=false;return;}
  if(!have(stone)){say('没有'+ITEM_DB[stone].name+'了。');K.snd('ui_cancel');return;}
  const original=s.original;
  const out=G.redo(s,stone);
  if(out.err){say(out.err==='back'?'退回的珠子不足，轮不了。':'本炉无法轮回。');K.snd('ui_cancel');return;}
  f.ask=false;f.fx=null;K.snd('sfx_sword_ring',.6);
  if(key==='super'){f.cmp='super';f.left=1;try{H().choice835.left1220=1;}catch(e){}
    try{hooks.rolled&&hooks.rolled(f,1);}catch(e){console.warn('R1220 hook rolled',e);}
    say('第一次轮回。左边轮回前，右边轮回后——满意就留新的，不满意可以保留旧的，或者再轮一次。');}
  else{f.cmp=null;f.res={id:out.id,res:out.res,before:original,snap:s,lt:'轮回前',rt:'轮回后'};f.status='已接受新结果';f.sub='轮回石已用，本炉结果已定';
    f.fx={ok:!out.res.fail,t:performance.now()};
    try{hooks.chosen&&hooks.chosen(f,'redo');}catch(e){}
    say('轮回石化了，新结果替换了原结果。');}
}
function again(f){
  const s=f.snap;if(!allow('again',f))return;
  if(!s||!s.choice||f.left<=0)return;
  const res=G.fuseRoll(s.before,s.slot,s.tier,s.subRecs,s.ward,s.dp);
  s.choice=res;try{H().choice835.choice=res;H().choice835.left1220=0;}catch(e){}
  f.left=0;K.snd('sfx_sword_ring',.6);
  try{hooks.rolled&&hooks.rolled(f,2);}catch(e){console.warn('R1220 hook rolled2',e);}
  say('第二次轮回，这是最后一次了。左边轮回前、右边轮回后，挑一边留下。');
}
function choose(f,side){
  if(!allow(side==='new'?'keepNew':'keepOld',f))return;
  const s=f.snap,orig=s.original,nu=s.choice;
  const r=G.chooseRedo(s,side);
  if(r.err==='back'){say('退回的珠子不足，请保留旧的。');K.snd('ui_cancel');return;}
  if(r.err){try{delete H().choice835;}catch(e){}f.snap=null;f.res=null;f.cmp=null;try{G.forgetResult();}catch(e){}say('装备状态已改变，本炉已结束。');return;}
  f.cmp=null;f.res={id:r.id,res:side==='new'?nu:orig,before:orig,snap:s,lt:'轮回前',rt:side==='new'?'保留新的':'保留旧的'};
  if(side==='old')f.res.before=nu,f.res.lt='没要的新结果';
  f.status=side==='new'?'已保留新结果':'已保留旧的结果';f.sub='超级轮回石已用，本炉结果已定';
  K.snd('ui_confirm');f.fx={ok:true,t:performance.now()};
  try{hooks.chosen&&hooks.chosen(f,side);}catch(e){console.warn('R1220 hook chosen',e);}
  if(!f.sayLock)say(f.status+'。');
}
function showAttr(k,id){
  const TIP=window.R1219ATTR_TIP||{},f=FU();
  if(!k){const ms=mainStat(id);f.tipAttr={title:ms[0]+' '+ms[1],body:'主属性：装备本身的数，合成不动它，只有强化会提升。'};K.snd('ui_click');return;}
  const key=/^dmg_/.test(k)?'dmgX':/^el_/.test(k)?'el':k,t=TIP[key],nm=(G.SUB2[k]||[k])[0];
  const sp=window.R1220ATTR&&R1220ATTR.isSpecial(k)?'（特殊属性）':'';
  f.tipAttr={title:(t?t[0]:nm)+sp,body:t?t[1]:'装备副属性「'+nm+'」。'};K.snd('ui_click');
}
// ---------- 接上 ----------
dOld=wood(K.DRAW[T_FUSE]);tOld=K.TAP[T_FUSE];
K.DRAW[T_FUSE]=drawFuse;K.TAP[T_FUSE]=tapFuse;
// 给教学 / 测试用的方框（r858 的 hint 指这些）
Object.assign(G.FUSE_UI,{MCR,SCR,B_FUSE,B_CHANGE,CHK_REDO,CHK_SUPER,ASK_YES,ASK_NO,B_AGAIN,B_KEEP_OLD,B_KEEP_NEW,B_OLD:B_KEEP_OLD,B_NEW:B_KEEP_NEW,B_SUPER:ASK_YES,CF_YES,CF_NO,B_STRIPA,B_STONE});
window.R1220F={hooks,FU,kept,frame,art,plateBtn,tx,panel,say,MCR,SCR,B_FUSE,CHK_REDO,CHK_SUPER,ASK_YES,ASK_NO,B_AGAIN,B_KEEP_OLD,B_KEEP_NEW,CF_YES,CF_NO,B_STRIPA,B_STONE,B_CHANGE};
})();
