// R858 · 开局赠礼与剑炉教学（作者 12-18 定稿）
// 一、星痕剑开局五属三孔，五条为叶孤星最优组合、练气阶满值（孔空着）。
// 二、取得流云仙衣（父亲夜访当晚，仙衣两属一孔）后，叶擎苍再送：三件五属三孔衣甲（合成专用，锁死）、超级轮回石、宝石、强化材料、
//     一把三属三孔的剑（云霆、林雪也能用）和三把普通剑（给那把剑当合成副装备，真实随机，不锁）。
// 三、去云海大亭剑炉找铸剑师（头上蓝「!」）→ 聚光一步一步点：合成（固定四属三孔）→ 超级轮回石（固定五属三孔、五条满值，新旧二选一）
//     → 镶嵌 → 强化直升 +3 → 属性石（提那把剑偏低的攻击）→ 星纹（点亮火纹）。教完铸剑师再送轮回石、超级轮回石各一颗。
//     合成完成前不能跳过、不能关炉（跳过 / 关闭都回到这一步）。
// 四、藏经阁暗箱的「灵犀一点」改成三属二孔、不强化。
// 台词全是占位（LINES 表），由 Gemini 写；聚光引导条上的操作说明是界面文字。
(()=>{
'use strict';
const G=window.GEARFUSE,K=window.R394?.K,CR=window.CRAFT;
if(!G||!K||!CR||!window.SPOT||!window.R813||typeof ITEM_DB==='undefined')return;
const UI=K.UI,FUI=G.FUSE_UI,F=()=>(S.flags=S.flags||{}),H=()=>S.hero;
const ST=()=>(F().r858||(F().r858={}));
const ROBE='a_liuyun',SMITH='铸剑师',MAP='qingzhu_upper_pavilion';
const cap=k=>k+':'+G.valOf(k,1)[2];
// 最优组合（理由见改动清单）。星痕剑：攻击%、暴击、会心增伤、破防%、固定攻击。流云仙衣（只在衣甲词条池里挑）：气血%、防御%、固定气血、定心、固定灵力。
const XH_LINES=['atkP','crit','cd','pj','atkF'];
const ROBE_START=['hpP','defP'];                                   // 仙衣初始两属一孔，两条已是满值
const SUB_KEYS=['hpP','defP','hpF','dx','mpF'];                    // 合成专用衣甲：前两条与仙衣重复（不会重复加），后三条补进仙衣
const SUB_BASE='a_yunjin';                                         // 云锦长衫（练气普通衣甲）
const SWORD_BASE='w_yujin',SWORD_KEYS=['atkP','crit','pj'];        // 余烬未冷：练气成语剑，攻击 28（星痕剑 32），火行合云霆
const FODDER_BASE='w_chitong',FODDER=[[['cd','atkF'],3],[['cd','penFlat'],0],[['atkF','penFlat'],0]];   // 三把赤铜剑：[属性, 强化]。三种属性各在两把剑上，1000 次模拟见改动清单
const GEMS=[['g_def3',2],['g_hp3',2],['g_atk3',2]];
const QUENCH='q_sha',SAND='f_bolingsha',FIRE=()=>WXJ.ID('huo');
const TAG='合成专用·',NOTE='叶擎苍所赠，仅能作为流云仙衣的合成材料，合成后消耗。';
// ---------- 台词（Gemini 稿，见 _claude_tmp/智能体_1218/R861_NPC台词/R855_R858_台词.md）----------
const LINES={
  g01:['叶擎苍','孤星，流云仙衣沉睡了十八年，灵脉如今只醒了一半。匣子里备了三件衣甲，你带去剑炉，让铸剑师合进仙衣里。'],
  g02:['叶擎苍','里头那颗超级轮回石收好，若是合出来的灵纹不合心意，可以重炼一回，新旧任你挑选。'],
  g03:['叶擎苍','这几颗宝石留着，仙衣与兵器上开了孔，直接镶进去便是。'],
  g04:['叶擎苍','这些强化材料也一并带上，下山前把装备打磨稳妥些。'],
  g05:['叶擎苍','匣底还有一把新剑和三把旧剑。你已有星痕剑，这把新剑留给与你同行的人用，那三把旧剑正好拿去合进去。'],
  g06:['星旋','听见没？你爹可真舍得下本钱！别磨蹭了，赶紧去云海大亭的剑炉找铸剑师，本神仙也去开开眼。'],
  t01:[SMITH,'哟，少宗主这件仙衣底子极好，就是沉睡太久，灵脉还没全醒。把你带来那三件衣甲递过来，我教你合进去。'],
  back:[SMITH,'急什么？那三件衣甲还没合进仙衣里呢，办完正事再走！'],
  t07:[SMITH,'行了，门道都教给你了。这一颗轮回石、一颗超级轮回石你拿好，算老夫给少宗主下山添个彩头。'],
  pre:[SMITH,'炉子还没生火呢，不开炉。少宗主先把仙衣取回来再说吧。']
};
const line=async k=>{const [w,t]=LINES[k];await say(w,t);};
const ig=(items,title)=>window.itemGet?itemGet(items,title):Promise.resolve();
const card=(id,n,desc)=>({icon:'item:'+id,id,name:ITEM_DB[id].name,count:'×'+n,desc:desc||ITEM_DB[id].desc||''});
const give=(id,n)=>{const h=H();h.bag[id]=(h.bag[id]||0)+n;};
const rollIn=(k,hiCut)=>{const v=G.valOf(k,1),hi=Math.max(v[0],Math.min(v[1],v[2]-(hiCut||0)));return k+':'+(v[0]+Math.floor(Math.random()*(hi-v[0]+1)));};

// ---------- 星痕剑开局五属三孔（只改还没有属性的星痕剑，每份存档一次）----------
function xhInit(){
  const h=H();if(!h||!h.equip||h.xh858)return;
  const has=WX5.isXH(h.equip.weapon)||h.bag?.w_xinghen>0||h.bag?.w_xinghen2>0;if(!has)return;
  for(const id of ['w_xinghen','w_xinghen2']){const r=G.recOf(id);if(r&&!(r.s||[]).length){r.s=XH_LINES.map(cap);r.k=3;}}
  h.xh858=1;G.heroSync();
}
setInterval(()=>{try{xhInit();}catch(e){console.warn('R858 xh',e);}},700);

// ---------- 合成专用衣甲：标注 + 锁死 ----------
const locked=id=>!!(id&&H()?.fg?.[id]?.r858);
{const o=window.FG_REG;window.FG_REG=function(xid,it,e){const r=o?o.apply(this,arguments):undefined;
  try{if(e&&e.r858&&it){it.sell=0;
    if(!String(it.name).includes(TAG))it.name=TAG+it.name;
    const d=Object.getOwnPropertyDescriptor(it,'desc');
    Object.defineProperty(it,'desc',{configurable:true,enumerable:true,get:()=>NOTE+String(d?(d.get?d.get.call(it):d.value):''),set(v){}});}}catch(er){console.warn('R858 tag',er);}
  return r;};}
const say1=s=>{try{toast(s,2200);}catch(e){}};
{const o=window.equipItem;if(typeof o==='function'){window.equipItem=equipItem=function(id){if(locked(id)){say1(NOTE);return false;}return o.apply(this,arguments);};}}
{const o=window.equipAlly;if(typeof o==='function')window.equipAlly=function(k,id){if(locked(id)){say1(NOTE);return false;}return o.apply(this,arguments);};}
{const o=window.ALLY_EQ_OK;if(typeof o==='function')window.ALLY_EQ_OK=id=>locked(id)?false:o(id);}
{const o=R813.salvage;R813.salvage=id=>locked(id)?null:o(id);}           // 回炉、提炼属性石都不认它
setInterval(()=>{try{for(const id of Object.keys(H()?.fg||{}))if(locked(id)&&ITEM_DB[id]&&ITEM_DB[id].sell)ITEM_DB[id].sell=0;}catch(e){}},1000);
const T_FUSE=K.TABS.indexOf('合成'),B_STRIP={x:84,y:620,w:236,h:46};
const inR=(p,r)=>p.x>=r.x&&p.x<=r.x+r.w&&p.y>=r.y&&p.y<=r.y+r.h;

// ---------- 藏经阁暗箱：灵犀一点改三属二孔 ----------
if(window.R810)R810.openLingxi=async function(){
  const id=G.newInst('c_lingxi',['crit:2','atkP:4','spdP:3'],2);
  addItem(id,1);
  const rewards=[{id,icon:'item:'+id,name:ITEM_DB[id].name,desc:GEAR6.rankName(id)+' · 饰品　三条副属性 · 两个空孔'}];
  const bonus=window.R835?.hiddenReward();
  if(bonus){addItem(bonus,1);rewards.push({id:bonus,icon:'item:'+bonus,name:ITEM_DB[bonus].name,desc:ITEM_DB[bonus].desc});}
  if(window.itemGet)await itemGet(rewards,'打开宝箱');else await showPanel('打开宝箱',rewards.map(it=>'!'+it.name));
};

// ---------- 一、父亲赠礼 ----------
let BUSY=false;
function newSub(){const id=G.newInst(SUB_BASE,SUB_KEYS.map(cap),3,null,ITEM_DB[SUB_BASE].wx);H().fg[id].r858=1;CR.reg(id,true);give(id,1);return id;}
function newSword(){const id=G.newInst(SWORD_BASE,SWORD_KEYS.map(k=>rollIn(k,k==='atkP'?2:0)),3,null,ITEM_DB[SWORD_BASE].wx);give(id,1);return id;}
function newFodder([keys,lv]){const id=G.newInst(FODDER_BASE,keys.map(k=>rollIn(k)),0,null,ITEM_DB[FODDER_BASE].wx);give(id,1);if(lv)CR.setRefine(id,lv);return id;}
async function gifts(){
  const st=ST();if(st.gift||BUSY)return;BUSY=true;st.gift=1;
  const h=H(),lock0=world.locked;world.locked=true;
  try{
    const r=G.recOf(ROBE);
    if(r&&!(r.s||[]).length&&!((h.gems||{})[ROBE]||[]).some(Boolean)){r.s=ROBE_START.map(cap);r.k=1;}
    G.heroSync();
    await line('g01');
    const subs=[0,1,2].map(newSub);st.subs=subs;
    await ig(subs.map(id=>card(id,1,NOTE)),'父亲所赠 · 衣甲');
    await line('g02');
    give(G.FUSE.SUPER,1);await ig([card(G.FUSE.SUPER,1)],'父亲所赠');
    await line('g03');
    for(const [id,n] of GEMS)give(id,n);
    await ig(GEMS.map(([id,n])=>card(id,n)),'父亲所赠 · 宝石');
    await line('g04');
    give(QUENCH,30);give(SAND,16);
    await ig([card(QUENCH,30),card(SAND,16)],'父亲所赠 · 强化材料');
    await line('g05');
    const sw=newSword();st.sword=sw;const fod=FODDER.map(newFodder);st.fodder=fod;
    await ig([card(sw,1,'三条属性 · 三个空孔　叶孤星、云霆都能佩戴')].concat(fod.map(id=>card(id,1,'可作那把剑的合成副装备'))),'父亲所赠 · 剑');
    await line('g06');
    try{toast('去云海大亭的剑炉，找铸剑师',2600);}catch(e){}
  }finally{world.locked=lock0;BUSY=false;}
}
{const o=window.CH2_ROBE_NIGHT;if(typeof o==='function')window.CH2_ROBE_NIGHT=async function(){await gifts();return o.apply(this,arguments);};}
const freeNow=()=>typeof battle!=='undefined'&&!battle&&world&&world.map&&S.scene===drawMap&&!world.locked&&!dialog&&!choice&&!(typeof sysPanel!=='undefined'&&sysPanel)&&!R394.isOpen();
setInterval(()=>{try{const f=S.flags||{};if(f.ch2_liuyun&&!ST().gift&&!BUSY&&freeNow())gifts();}catch(e){}},1500);

// ---------- 二、剑炉教学 ----------
const subsLeft=()=>(ST().subs||[]).filter(id=>H()?.bag?.[id]>0);
const fused=()=>!!ST().fused;
const forgeOpen=()=>!!(F().ch2_liuyun||ST().gift);   // 打造、宝石（镶嵌）和剑炉一起：父亲赠礼之后才开
const pending=()=>!!(ST().gift&&!ST().done&&H()&&(H().equip?.armor===ROBE||H().bag?.[ROBE]>0));
const tabR=i=>[228+i*93,36,90,44];
const T_REF=K.TABS.indexOf('强化'),T_INLAY=K.TABS.indexOf('镶嵌'),T_RUNE=K.TABS.indexOf('星纹');
const wearer=id=>G.wearerOf(id);
// 合成结果按脚本：fuseRoll 依次取随机数（失败判定 1、五条候选是否命中 5、命中排序、孔位）。只在教学那两下替换 Math.random。
const SCRIPT={fuse:[.5,.99,.99,.01,.01,.99,.1,.2,.1,.1],redo:[.5,.99,.99,.01,.01,.01,.1,.2,.3,.1,.1]};
let scriptNext=null;
if(T_FUSE>=0){const t0=K.TAP[T_FUSE];K.TAP[T_FUSE]=function(tp){
  try{const f=FUI.FU(),m=f.main?.id,subs=f.subs||[];
    // 教学合成阶段：只认当前亮着的那颗按钮（合成 → 超级轮回石 → 保留新结果）
    if(ST().teach&&!robeDone()){
      const ch=f.snap?.choice,ok=!fused()?inR(tp,FUI.B_FUSE):ch?inR(tp,FUI.B_NEW):(f.res&&inR(tp,FUI.B_SUPER));
      if(!ok){K.speak(!fused()?'先点亮着的「合成」。':ch?(inR(tp,FUI.B_OLD)?'这回新结果更好，点「保留新结果」。':'点「保留新结果」。'):'先用「超级轮回石」重炼一回。');K.snd('ui_cancel');return;}
    }else if(f.pick==null&&!f.strip&&!f.snap?.choice){
      if(m&&locked(m)){K.speak(NOTE);K.snd('ui_cancel');f.main=null;return;}
      if(subs.some(locked)&&m!==ROBE&&inR(tp,FUI.B_FUSE)){K.speak(NOTE);K.snd('ui_cancel');return;}
      if(subs.some(locked)&&inR(tp,B_STRIP)){K.speak('合成专用的衣甲不能剥离。');K.snd('ui_cancel');return;}
    }}catch(e){}
  const q=ST().teach&&scriptNext&&SCRIPT[scriptNext];
  if(!q)return t0.apply(this,arguments);
  const r0=Math.random,list=q.slice(),which=scriptNext;let used=0;
  Math.random=()=>{if(list.length){used++;return list.shift();}return r0();};
  try{return t0.apply(this,arguments);}finally{Math.random=r0;if(used>=q.length-1){if(which==='fuse')ST().fused=1;scriptNext=null;}}
};}
try{window.addEventListener('pointerdown',e=>{try{
  if(!UI.open||!ST().teach||!fused()||robeDone())return;
  const p=toLogical(e),tab=K.TABS.some((_,i)=>{const r=tabR(i);return p.x>=r[0]&&p.x<=r[0]+r[2]&&p.y>=r[1]&&p.y<=r[1]+r[3];});
  if(inR(p,K.CLOSE)||tab){e.stopImmediatePropagation();e.preventDefault();K.speak('先用超级轮回石把这一炉做完。');K.snd('ui_cancel');}
}catch(er){}},true);}catch(e){}
const lineVal=(id,k)=>{const l=G.linesOf(id).find(x=>x.split(':')[0]===k);return l?+l.split(':')[1]:0;};
function later(cond,ms){let t=0;return ()=>{if(!cond()){t=0;return false;}if(!t)t=performance.now();return performance.now()-t>ms;};}
function gemRect(tok){const L=G.invList('armor',true),i=L.findIndex(q=>q.tok===tok);if(i<0)return null;const j=i%8;return [538+(j%4)*170,436+Math.floor(j/4)*66,162,60];}
const fuseSteps=()=>{const FU=FUI.FU;return [
  {title:'合成',text:'流云仙衣在主位，三件衣甲在副位（已放好）。点「合成」，再点一次确认。',
    rect:()=>[522,620,236,52],done:()=>!!(FU().res&&fused())},
  {title:'超级轮回石',text:'只合出四条属性。点「超级轮回石」，再点一次，用原料重炼一回。',
    rect:()=>[1046,596,188,48],done:()=>!!FU().snap?.choice},
  {title:'新旧二选一',text:'新结果五属三孔、五条都是满值。点「保留新结果」。',
    rect:()=>[744,585,236,56],done:later(()=>!FU().snap?.choice&&G.linesOf(ROBE).length===5,1500)}];};
function restSteps(){
  const FU=FUI.FU,st=ST();let base=0,cleared=false;
  const sel=()=>{UI.gsel=ROBE;UI.gwho=wearer(ROBE);UI.sock=0;};
  const sw=st.sword&&ITEM_DB[st.sword]&&(H().bag?.[st.sword]>0||wearer(st.sword))&&lineVal(st.sword,'atkP')<G.valOf('atkP',1)[2]?st.sword:null;
  const stone=sw?[
    {title:'回合成页',text:'属性石在「合成」页用。点「合成」页签。',rect:()=>tabR(T_FUSE),done:()=>UI.tab===T_FUSE},
    {title:'属性石',text:'属性数值有高有低。点「使用属性石」，把父亲给的那把剑的攻击往上提。',
      rect:()=>{if(!cleared){cleared=true;const f=FU();f.res=null;f.snap=null;f.fx=null;G.forgetResult();f.main={id:sw,who:wearer(sw)};f.subs=[null,null,null];}return [931,619,228,54];},tap:true},
    {title:'选一颗属性石',text:'点「攻击 +6%」这颗石头。',rect:()=>[547,365,317,48],tap:true},
    {title:'升级',text:'点「升级已有属性」，再点一次确认。每颗只提一级，提到石头的上限为止。',
      rect:()=>[959,591,234,54],done:()=>{const v=lineVal(st.sword,'atkP');if(!base)base=v||1;return v>base;}},
    {title:'返回',text:'点「返回合成」。另一颗之后自己用；三把旧剑也可以合进这把剑（结果随机）。',rect:()=>[1061,141,140,43],tap:true}]:[];
  return [
    {title:'镶嵌',text:'点「镶嵌」页签。',rect:()=>tabR(T_INLAY),done:()=>{if(UI.tab!==T_INLAY)return false;if(UI.gsel!==ROBE)sel();return true;}},
    {title:'选宝石',text:'点「玄铁石」。空孔不算品级，镶上宝石才算。',rect:()=>gemRect('def3')||[538,436,162,60],done:()=>UI.gsk==='def3'},
    {title:'镶上',text:'点「镶上」。三个孔都镶满，就是红装。',rect:()=>[1000,606,224,52],done:()=>G.gemsOf(ROBE).some(Boolean)},
    {title:'强化',text:'点「强化」页签。',rect:()=>tabR(T_REF),done:()=>{if(UI.tab!==T_REF)return false;if(UI.gsel!==ROBE)sel();return true;}},
    {title:'直升 +3',text:'前三级必成。点「直升 +3」，再点一次确认。+4、+5 可能失败，之后自己冲；红装 +5 就是金装。',
      rect:()=>[571,596,199,54],done:()=>G.refLv(ROBE)>=3},
  ].concat(stone,[
    {title:'星纹',text:'点「星纹」页签。星痕剑点亮几道星纹，就能在几种五行之间换。',rect:()=>tabR(T_RUNE),done:()=>UI.tab===T_RUNE},
    {title:'点亮火纹',text:'点「点亮」，再点一次确认。',
      rect:()=>{const i=WX5.ORDER.indexOf('huo');return [72+i*238,358,186,48];},done:()=>!!WX5.XH().own.huo}]);
}
function openWith(main,subs){
  const p=R394.open(0,SMITH);UI.tab=T_FUSE;
  const f=FUI.FU();f.main=main;if(subs)f.subs=[0,1,2].map(i=>subs[i]||null);
  return p;
}
const robeDone=()=>fused()&&G.linesOf(ROBE).length>=5&&!FUI.FU().snap?.choice;
const closedP=()=>new Promise(res=>{const iv=setInterval(()=>{if(!UI.open){clearInterval(iv);res('closed');}},150);});
// 头一回见铸剑师（原先第一章就能见到；现在剑炉要等仙衣到手才开）：先说他那两句见面话（原句，已配音）
async function intro(){const f=F();
  if(!f.forge_met){f.forge_met=1;await say(SMITH,'宗主家的公子？手伸出来。……茧子是有的，剑没白练。');await say(SMITH,'广场上人来人往，静不下心。往后我就在这后庭潭边待着，炉子在亭子那头。');}}
async function teach(){
  const st=ST(),h=H();if(BUSY)return;BUSY=true;world.locked=true;
  let watch=0;
  try{
    await intro();
    if(!st.kit){st.kit=1;await line('t01');
      window.R835?.giveStone('atkP:6',1);window.R835?.giveStone('atkP:6',1);
      give(FIRE(),6);
      const need=G.FUSE.FEE[1]+480+(R394.RUNE?.[1]||300);let add=0;if((h.gold||0)<need){add=need-(h.gold||0);h.gold=need;}
      await ig([card(window.R835?.stone||'f_attr835',2,'攻击 +6% 两颗'),card(FIRE(),6)].concat(add?[{icon:'gold',name:'灵石',count:'×'+add,desc:'炭火钱。'}]:[]),SMITH+' · 炉边的料');
    }else if(!robeDone())await line('back');
    st.teach=1;
    watch=setInterval(()=>{try{if(!UI.open)return;const f=FUI.FU();if(fused()&&f.res&&f.snap&&!f.snap.used&&!st.redoSet){st.redoSet=1;scriptNext='redo';}}catch(e){}},100);
    // 1) 合成 + 超级轮回：不能跳过（跳过就重放这一步）。合成之前关炉可以走，回来从这一步接着教；合成之后到选定新旧之前关不了炉。
    for(let guard=0;guard<30&&!robeDone();guard++){
      if(!fused()&&subsLeft().length<3)break;                                   // 衣甲不全（异常）→ 兜底
      if(fused()&&!H().choice835&&!(UI.open&&FUI.FU().res))break;             // 读档时停在合成与轮回之间（结果已不在）→ 兜底
      if(!fused())scriptNext='fuse';
      if(!UI.open)openWith({id:ROBE,who:wearer(ROBE)},fused()?null:subsLeft());
      const f=FUI.FU(),from=!fused()?0:f.snap?.choice?2:1;
      const r=await Promise.race([SPOT.run(fuseSteps().slice(from)),closedP()]);
      if(r==='closed'){SPOT.cancel('skip');if(!fused()){scriptNext=null;delete st.teach;toast('衣甲还没合进仙衣——回来找铸剑师接着教',2600);return;}continue;}
      if(r==='skip'&&!robeDone())toast('这三件衣甲必须先合进流云仙衣',2400);
    }
    // 兜底（旧档、意外中断）：仙衣补成五属三孔满值，三件衣甲收走
    for(const id of subsLeft())G.eat(id);
    if(G.linesOf(ROBE).length<5){const r=G.recOf(ROBE);r.s=ROBE_START.concat(SUB_KEYS.slice(2)).map(cap);r.k=3;G.heroSync();}
    st.fused=1;
    // 2) 其余各步（可跳过）
    if(!UI.open)openWith({id:ROBE,who:wearer(ROBE)},null);
    const closed=closedP();
    SPOT.run(restSteps()).then(r=>{if(r==='done'&&UI.open)K.speak('都会了。关上剑炉，来找我。');});
    await closed;SPOT.cancel('skip');
    st.done=1;delete st.teach;
    await line('t07');
    give(G.FUSE.REDO,1);give(G.FUSE.SUPER,1);
    await ig([card(G.FUSE.REDO,1,'轮完必须接受新结果。'),card(G.FUSE.SUPER,1,'轮完新旧结果二选一。')],SMITH+' · 赠');
  }catch(e){console.warn('R858 teach',e);}
  finally{clearInterval(watch);scriptNext=null;world.locked=false;BUSY=false;}
}
if(typeof doInteract==='function')doInteract=(orig=>async function(hit){
  try{if(hit&&hit.type==='npc'&&hit.a?.npc?.forge){
    if(pending()){const p=world.player,a=hit.a;if(p){p.moving=false;world.path=null;try{p.face=faceOf(a.x-p.x,a.y-p.y);}catch(e){}}
      await teach();return;}
    if(!forgeOpen()){const l0=world.locked;world.locked=true;try{await line('pre');}finally{world.locked=l0;}return;}}}catch(e){console.warn('R858 talk',e);}
  return orig.apply(this,arguments);})(doInteract);
if(typeof tileAmbientHigh==='function')tileAmbientHigh=(orig=>function(TT,cam,now){const r=orig.apply(this,arguments);
  try{if(pending()&&world.mapName===MAP)for(const a of world.actors||[]){if(!a.npc?.forge||a.hidden)continue;
    const b=Math.sin(now*4)*5,my=a.y-(a.h||108)-64+b;ctx.save();
    const g=ctx.createRadialGradient(a.x,my,2,a.x,my,46);g.addColorStop(0,'rgba(95,184,255,.45)');g.addColorStop(1,'rgba(95,184,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(a.x,my,46,0,7);ctx.fill();
    ctx.font=`900 68px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';textOutline('!',a.x,my,'#5fb8ff','#0a2a4a',9);ctx.restore();}}catch(e){try{ctx.restore();}catch(e2){}}
  return r;})(tileAmbientHigh);
{const M0=window.SQ_MARK;window.SQ_MARK=function(n){try{if(n&&n.forge&&pending())return ['!','#5fb8ff'];}catch(e){}return typeof M0==='function'?M0.apply(this,arguments):null;};}
window.R858=Object.assign(window.R858||{},{gifts,teach,pending,forgeOpen,ST,LINES,SCRIPT,locked,NOTE,XH_LINES,SUB_KEYS,ROBE_START,FODDER,xhInit});
})();
