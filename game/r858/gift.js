// R858 · 开局赠礼与剑炉教学（作者 12-18 定稿；12-19 改两处）
// 一、星痕剑开局五属三孔，五条为叶孤星最优组合、练气阶满值（孔空着）。
// 二、（12-19 作者：取仙衣那晚叶擎苍根本不在场）取得流云仙衣后不再有父亲赠礼。星旋一句话把人引去云海大亭剑炉，任务栏 / 自动寻路指向铸剑师（头上蓝「!」）。
//     铸剑师说宗主早交代过，一样一样转交：三件五属三孔衣甲（合成专用，锁死）、两颗超级轮回石、宝石、强化材料、一新三旧四把剑、灵石 5000。
// 三、（12-19 作者：引导太无脑，玩家动手不了）剑炉教学改成玩家自己点，代码只在规则里保证结果、只用金框 + 一句提示指位置，不压暗、不锁别的按钮：
//     必做：①自己把仙衣放主位、三件衣甲放副位、点合成（结果保证四属，不满）→ ②第一次超级轮回（新结果保证不满五属三孔，新旧自己挑）
//     → ③第二次超级轮回（保证五属三孔、五条满值）→ ④第一次强化必成、直接 +5（之后恢复正常概率）。
//     其余页签放手自己逛，每个页签第一次点开时出一条可关掉的小提示。合成之后第一次关炉，铸剑师送轮回石、超级轮回石各一颗（t07）。
//     合成前关炉可以走，回来接着这一步；合成到第二次轮回之间关不了炉（关了这一炉的结果就没了）。
// 四、藏经阁暗箱的「灵犀一点」改成三属二孔、不强化。
// 五、星辰宝库第一次引导：踏入凝丹、星辰点够 300（12-19 凝丹层炼器料降到 300）而凝丹层还没换过东西 → 星旋提醒，玉佩里金框指路，玩家自己点兑换。
// R1220（作者 12-20 00:25～00:29）：
//   · 流云仙衣起手就是五属三孔满值（r1220jl/jl.js），不再给三件「合成专用」衣甲，也不再拿仙衣教合成。
//   · 超级轮回石只给一颗；教学改成拿新剑「余烬未冷」+ 三把旧剑练合成：先勾「使用超级轮回石」→ 合成 → 是 → 第一次轮回（保证不满）
//     → 「再轮一次」（保证五属三孔满值）→ 满意（保留新）。开炉前弹「是否合成？」，点「不合」就跳过这一步，不强制。
//   · 礼包：补「金」属性打造材料；新宝石第一批多给；3 颗五级经验宝石；3 把经验剑（每把五条经验 +20%，三人各带一把刷怪）。
// R1252（作者 12-23：别一次塞三十一样）：铸剑师只递过来一只「新手大礼包」（GIFTBOX，画法在 r1252gift/giftbox.js），
//   在乾坤袋里点开、一件件落进托盘、「全部收下」才发东西；清单和数量还是原来五份 + 炉边的料，一样不多一样不少。
//   st.g[键] 记每一份领没领：老档领过的不再给，老档领到一半断掉的，礼包里只装剩下的。礼包没开不挡主线（可以照常回屋歇息）。
// 台词由 Gemini 写（12-19 稿见 _claude_tmp/智能体_1219/仙衣铸剑师/新台词.md），配音 r858/vo/<键>.mp3（小云雀）。界面上的操作提示是界面文字。
(()=>{
'use strict';
const G=window.GEARFUSE,K=window.R394?.K,CR=window.CRAFT;
if(!G||!K||!CR||!window.R813||typeof ITEM_DB==='undefined')return;
const UI=K.UI,FUI=G.FUSE_UI,F=()=>(S.flags=S.flags||{}),H=()=>S.hero;
const ST=()=>(F().r858||(F().r858={}));
const ROBE='a_liuyun',SMITH='铸剑师',MAP='qingzhu_upper_pavilion',QUEST='去云海大亭剑炉找铸剑师';
const cap=k=>k+':'+G.valOf(k,1)[2];
// 最优组合（理由见改动清单）。星痕剑：攻击%、暴击、会心增伤、破防%、固定攻击。流云仙衣（只在衣甲词条池里挑）：气血%、防御%、固定气血、定心、固定灵力。
const XH_LINES=['atkP','crit','cd','pj','atkF'];
const ROBE_START=['hpP','defP'];                                   // 仙衣初始两属一孔，两条已是满值
const SUB_KEYS=['hpP','defP','hpF','dx','mpF'];                    // 合成专用衣甲：前两条与仙衣重复（不会重复加），后三条补进仙衣
const SUB_BASE='a_yunjin';                                         // 云锦长衫（练气普通衣甲）
const SWORD_BASE='w_yujin',SWORD_KEYS=['atkP','crit','pj'];        // 余烬未冷：练气成语剑，攻击 28（星痕剑 32），火行合云霆
const FODDER_BASE='w_chitong',FODDER=[[['cd','atkF'],3],[['cd','penFlat'],0],[['atkF','penFlat'],0]];   // 三把赤铜剑：[属性, 强化]
const GEMS=[['g_def3',2],['g_hp3',2],['g_atk3',2],['g_zat',4],['g_zap',3],['g_zcr',3],['g_zcd',2],['g_zpt',2],['g_zxx',2],['g_zhl',2],['g_zdf',3],['g_zhp',3],['g_zsp',2]];   // R1220：新宝石第一批多给
const JY_GEM=['g_jy5',3];                                          // R1220：三颗五级经验宝石（各 +20%）
const JIN_MATS=[['m_duanren',3],['m_jiapian',2],['m_tooth',2],['m_tielin',1]];   // R1220：「金」属性打造材料（之前只有水木土火，第一次打造凑不齐五行相生）
const JY_SWORD='w_chitong';                                        // R1220：经验剑底子（谁都能佩）
const QUENCH='q_sha',SAND='f_bolingsha',FIRE=()=>WXJ.ID('huo'),GOLD=5000;
const TAG='合成专用·',NOTE='宗主托铸剑师转交，只能合进流云仙衣，合成后消耗。',TITLE='宗主所托 · 铸剑师转交';
// ---------- 台词（12-19 Gemini 稿；back / pre 是 12-18 Gemini 稿）----------
const LINES={
  x01:['星旋','你爹留的仙衣虽是至宝，灵力却还没全醒，穿身上可白瞎了！快听本神仙的，赶紧去云海大亭的剑炉，找铸剑师替你炼一炼！'],
  // R1252 新手大礼包（Gemini 12-23 12:36 定稿，待配音）
  zb1:[SMITH,'少宗主头一回来开炉？来，这包「新手大礼包」送你，里头都是现成的锻剑料。'],
  zb2:['叶孤星','还有这等好事？那我不客气了，这就直接开炉？'],
  zb3:[SMITH,'急什么！包还系着呢，先在行囊里把它拆开，再回来找我开炉。'],
  zb4:['叶孤星','好嘞，我这就去行囊里拆开，马上回来！'],
  zr:[SMITH,'我说少宗主，行囊里的「新手大礼包」还没拆呢，拆出料来咱们再开炉！'],
  zk:[SMITH,'嗯，料都齐活了！站稳了少宗主，这就给你拉风箱开炉！'],
  zc:[SMITH,'哼，还差了一口气，灵纹没透，再来一回。'],
  zd:[SMITH,'嗯，这回像点样子了，灵脉也顺了不少。'],
  ze:[SMITH,'去试试强化吧，头一回，老夫替你稳住火候，别手抖。'],
  zf:[SMITH,'正事办完了，剩下的镶嵌、强化、星纹，少宗主自己摸索去，老夫可不伺候了。'],
  t07:[SMITH,'且慢，这一颗轮回石、一颗超级轮回石是老夫私下添的，权当少宗主下山的彩头，拿好。'],
  x02:['星旋','喂，星辰点攒够啦！快打开玉佩去星辰宝库换点好东西，本神仙可等不及瞧热闹了！'],
  back:[SMITH,'少宗主往哪儿溜？新剑还没试着合成呢！'],
  pre:[SMITH,'炉子还没生火呢，不开炉。少宗主先把仙衣取回来再说吧。']
};
// ---------- 配音：r858/vo/<键>.mp3。静音 / 关配音（r227_vo_off）时不放；这句话讲完就停 ----------
const VO=new Set(['zb1','zb2','zb3','zb4','zr','zk','zc','zd','ze','zf','t07','x02']);   // R1220：z2/z3/z4/z5/z7 台词改了，旧配音不再放（待 Gemini 定稿后重配）
let voA=null;
const voOff=()=>{try{return document.hidden||typeof AUD==='undefined'||AUD.muted||!AUD.mode||localStorage.getItem('r227_vo_off')==='1';}catch(e){return true;}};
function voStop(){const a=voA;voA=null;if(a)try{a.pause();a.removeAttribute('src');a.load();}catch(e){}}
function voPlay(k){voStop();if(!VO.has(k)||voOff())return;try{const a=new Audio('r858/vo/'+k+'.mp3?v=1');a.volume=.95;voA=a;a.onended=()=>{if(voA===a)voA=null;};a.play().catch(()=>{});}catch(e){}}
const line=async k=>{const [w,t]=LINES[k];voPlay(k);try{await say(w,t);}finally{voStop();}};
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


// ---------- 一、宗主托铸剑师转交 ----------
let BUSY=false;
function newSub(){const id=G.newInst(SUB_BASE,SUB_KEYS.map(cap),3,null,ITEM_DB[SUB_BASE].wx);H().fg[id].r858=1;CR.reg(id,true);give(id,1);return id;}
function newSword(){const id=G.newInst(SWORD_BASE,SWORD_KEYS.map(k=>rollIn(k,k==='atkP'?2:0)),3,null,ITEM_DB[SWORD_BASE].wx);give(id,1);return id;}
function newFodder([keys,lv]){const id=G.newInst(FODDER_BASE,keys.map(k=>rollIn(k)),0,null,ITEM_DB[FODDER_BASE].wx);give(id,1);if(lv)CR.setRefine(id,lv);return id;}
function robeInit(){try{window.R1220JL&&R1220JL.robeFix();}catch(e){}}   // R1220：流云仙衣起手完美（五属三孔满值），见 r1220jl/jl.js
function newJySword(){const id=G.newInst(JY_SWORD,[0,1,2,3,4].map(()=>'jy:20'),0,null,ITEM_DB[JY_SWORD].wx);give(id,1);return id;}
// 五份 + 炉边的料：[键, 这一份里的东西]。make = 现打一把（带属性的剑每把各是各的）
const BOX='gb_newbie',SWN='赤铜剑';
const PACK=()=>[
  ['sword',[{id:SWORD_BASE,n:1,f:'blue',make:()=>{ST().sword=newSword();ST().fodder=[];}},
    {id:FODDER_BASE,n:1,name:SWN+' +3',f:'green',make:()=>{ST().fodder.push(newFodder(FODDER[0]));}},
    {id:FODDER_BASE,n:2,f:'green',make:()=>{ST().fodder.push(newFodder(FODDER[1]),newFodder(FODDER[2]));}},
    {id:JY_SWORD,n:3,name:SWN+'（经验）',f:'blue',make:()=>{ST().jysw=[0,1,2].map(newJySword);}}]],
  ['sup',[{id:G.FUSE.SUPER,n:1,make:r=>give(r.id,1)}]],
  ['gems',[[JY_GEM[0],JY_GEM[1]],...GEMS].filter(([id])=>ITEM_DB[id]).map(([id,n])=>({id,n,make:r=>give(r.id,r.n)}))],
  ['mat',[{id:QUENCH,n:30,make:r=>give(r.id,r.n)},{id:SAND,n:16,make:r=>give(r.id,r.n)}].concat(JIN_MATS.filter(([id])=>ITEM_DB[id]).map(([id,n])=>({id,n})))],
  ['kit',[{id:window.R835?.stone||'f_attr835',n:2,make:()=>{window.R835?.giveStone('atkP:6',1);window.R835?.giveStone('atkP:6',1);}},{id:FIRE(),n:6,make:r=>give(r.id,r.n)}]],
  ['gold',[{id:'gold',n:GOLD}]]];
const got=k=>k==='kit'?!!ST().kit:!!ST().g?.[k];
const left=()=>{migrate();return PACK().filter(([k])=>!got(k));};
const hasBox=()=>!!window.GIFTBOX&&GIFTBOX.has(BOX);
const defBox=()=>{if(!window.GIFTBOX||GIFTBOX.BOX[BOX])return;GIFTBOX.define(BOX,{name:'新手大礼包',from:'铸剑师',desc:'开炉要用的剑、宝石、强化和打造的料，还有五千灵石，都在里头。点「打开」一次拿齐。',icon:'r1252gift/icon.webp',
  art:{closed:'r1252gift/box_closed.webp',open:'r1252gift/box_open.webp',frames:['r1252gift/box_lid.webp',12,480,400],glow:['r1252gift/box_glow.webp',16,8]},
  items:()=>left().flatMap(([,L])=>L),onClaim:()=>{const st=ST();for(const [k] of left())if(k!=='kit')st.g[k]=1;st.kit=1;st.gift=1;}});};
defBox();setTimeout(defBox,0);
function migrate(){const st=ST();if(st.g)return;
  st.g={};
  if(!st.gift)return;
  // 旧档（12-18 版）：父亲赠礼已领（除了 5000 灵石）；旧流程合满了的算教学做完
  Object.assign(st.g,{sup:1,gems:1,mat:1,sword:1});
  if(st.fused&&G.linesOf(ROBE).length>=5&&G.socksOf(ROBE)>=3)st.redo1=st.redo2=1;
  if(st.done){st.redo1=st.redo2=1;st.t07=1;}
}
// 取得仙衣那晚：星旋把人引去剑炉（原先这里是父亲赠礼，作者 12-19：叶擎苍那时不在场）
{const o=window.CH2_ROBE_NIGHT;if(typeof o==='function')window.CH2_ROBE_NIGHT=async function(){
  if(ST().t07||ST().done)return o.apply(this,arguments);
  robeInit();const l0=world.locked;world.locked=true;
  try{await line('x01');}finally{world.locked=false;}
  S.quest=QUEST;try{toast('点任务栏可以自动寻路去剑炉',2600);}catch(e){}};}
const night=()=>{const f=F();return !!f.ch2_night&&!f.ch2_roam&&!f.ch2_hall;};
const smithDue=()=>!!F().ch2_liuyun&&!ST().t07&&!ST().done;
const mustGo=()=>smithDue()&&!ST().box;   // 礼包已经到手就不再拦着回屋歇息
function backToNight(){if(night()){S.quest='今夜：回青竹小院歇息';try{toast('从南边白玉石阶下山，回青竹小院',2400);}catch(e){}}else if(S.quest===QUEST)S.quest='';}
// 没去剑炉就回屋睡：先不睡，提醒去剑炉
{const o=window.CH2_DAWN;if(typeof o==='function')window.CH2_DAWN=async function(){
  if(night()&&mustGo()){S.quest=QUEST;try{toast('仙衣的灵脉还没醒全——先去云海大亭剑炉找铸剑师',2800);}catch(e){}return;}
  return o.apply(this,arguments);};}
try{const R=window.QUEST_ROUTE;if(R&&Array.isArray(R.RULES))R.RULES.unshift([/剑炉找铸剑师/,()=>({map:MAP,pick:SMITH})]);}catch(e){}

// ---------- 二、剑炉教学（玩家自己点）----------
const subsLeft=()=>(ST().subs||[]).filter(id=>H()?.bag?.[id]>0);
const forgeOpen=()=>!!(F().ch2_liuyun||ST().gift);   // 剑炉要等仙衣到手才开
const pending=()=>{if(!F().ch2_liuyun||!H())return false;migrate();const st=ST();return !st.done&&!(st.fused&&st.redo2)&&(H().equip?.armor===ROBE||H().bag?.[ROBE]>0);};
const tabR=i=>K.TABS.length>8?{x:210+i*85.4,y:36,w:83,h:44}:{x:228+i*93,y:36,w:90,h:44};   // 12-20：九个页签（同 r394 / forge_a）
const T_REF=K.TABS.indexOf('强化'),T_INLAY=K.TABS.indexOf('镶嵌'),T_RUNE=K.TABS.indexOf('星纹');
const wearer=id=>G.wearerOf(id);
const COACH={on:false,ref:false,say:'',sayT:0,tip:null,tipTab:-1,lastTab:-1};
const midFuse=()=>{const st=ST();return COACH.on&&st.fused&&!st.redo2;};   // 合成之后、第二次轮回之前
function sayIn(k){const [w,t]=LINES[k];COACH.say=w+'：'+t;COACH.sayT=performance.now();voPlay(k);}
const sigOf=id=>JSON.stringify([{s:G.linesOf(id),k:G.socksOf(id),quality:G.gradeOf(id),lv:G.refLv(id)},G.gemsOf(id)]);
let SKR=null;   // 「跳过」钮的位置，贴在提示条旁边
function skipTeach(){const st=ST();if(midFuse())return;if(!st.redo2){st.fused=st.redo1=st.redo2=1;st.skipFuse=1;}COACH.on=false;COACH.ref=false;SKR=null;voStop();K.snd('ui_click');K.speak('教学先跳过。往后想合、想强化，随时来炉边。');}
try{window.addEventListener('pointerdown',e=>{try{if(!COACH.on||!UI.open||!SKR)return;const p=toLogical(e);if(!inR(p,{x:SKR.x-6,y:SKR.y-6,w:SKR.w+12,h:SKR.h+12}))return;e.stopImmediatePropagation();e.preventDefault();skipTeach();}catch(er){}},true);}catch(e){}
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const EXTRA=SUB_KEYS.slice(2);
// R1220：教学拿新剑练合成（主：余烬未冷；副：三把旧剑）。结果只在规则里保证：合成四条不满 → 第一次轮回不满 → 第二次五属三孔满值
const SW_FULL=SWORD_KEYS.concat(['cd','atkF']);
const teachMain=()=>ST().sword;
const isTeachFuse=f=>!!(f&&f.main&&f.main.id===teachMain());
function fixFuse(f){
  const id=f.snap.id,res=f.res.res,before=f.snap.before;
  const s0=(before.s||[]).slice(0,3),add=shuffle(['cd','atkF'].slice()).slice(0,1).map(cap);
  const s=s0.concat(add);
  Object.assign(res,{fail:false,lost:[],lostK:0,s,gained:add.slice(),k:Math.max(2,Math.min(3,res.k||2))});
  const r=G.recOf(id);r.s=s.slice();r.k=res.k;G.heroSync();f.snap.signature=sigOf(id);f.snap.original=res;
  f.fx={ok:true,t:performance.now()};f.status='';
  K.speak('继承了 1 条属性。四条属性——还差一条。下面点「是」，用超级轮回石重炼。');
}
function fixChoice(f,full){
  const c=f.snap.choice;let s,k;
  if(full){s=SW_FULL.map(cap);k=3;}
  else if(Math.random()<.5){s=SWORD_KEYS.map(k=>k+':'+G.valOf(k,1)[0]).concat(['cd','atkF'].map(cap));k=2;}
  else{s=SWORD_KEYS.map(cap).concat(['cd'].map(cap));k=3;}
  const b=new Set((f.snap.before.s||[]).map(l=>l.split(':')[0]));
  Object.assign(c,{fail:false,lost:[],lostK:0,s,k,gained:s.filter(l=>!b.has(l.split(':')[0]))});
  try{if(H().choice835)H().choice835.choice=c;}catch(e){}
}
const robeFull=()=>G.linesOf(ROBE).length>=5&&G.socksOf(ROBE)>=3;
function coachStep(){const st=ST();if(!COACH.on||st.redo2)return null;return st.fused?'cycle':'fuse';}
if(window.R1220F){const HK=R1220F.hooks;
  HK.allow=(act,f)=>{const st=ST(),step=coachStep();if(!step)return '';
    if(step==='fuse'){
      if(act==='fuseBtn'&&isTeachFuse(f)&&f.useR!=='super')return '先勾上右边的「使用超级轮回石」——不勾，合完就不能轮回。';
      return '';}
    // 合成之后、第二次轮回之前
    if(['pickMain','pickSub','strip','undo'].includes(act))return '这一炉先用超级轮回石重炼完。';
    if(act==='no')return '先点「是」，用超级轮回石重炼。';
    if(f.cmp==='super'&&f.left>0&&(act==='keepNew'||act==='keepOld'))return '这回还差一口气——点「再轮一次」，一颗超级轮回石能轮两次。';
    if(f.cmp==='super'&&f.left===0&&act==='keepOld')return '这回新结果五条满值、三孔，点「满意（保留新）」。';
    return '';};
  HK.fused=f=>{const st=ST();if(coachStep()==='fuse'&&isTeachFuse(f)){fixFuse(f);st.fused=1;f.ask=true;f.useR='super';}};
  HK.rolled=(f,n)=>{const st=ST();if(coachStep()==='cycle'){fixChoice(f,n>=2);if(n>=2){st.redo1=1;}else setTimeout(()=>sayIn('zc'),700);}};
  HK.chosen=(f,side)=>{const st=ST();if(coachStep()==='cycle'&&side==='new'){st.redo1=st.redo2=1;sayIn('zd');setTimeout(()=>{if(UI.open&&!ST().ref5){COACH.ref=true;sayIn('ze');}},4200);}};
  HK.declined=f=>{const st=ST();if(coachStep()==='fuse'){st.fused=st.redo1=st.redo2=1;st.skipFuse=1;K.speak('不合也行，那几把剑留着。往后想合，随时来炉边。');setTimeout(()=>{if(UI.open&&!ST().ref5){COACH.ref=true;sayIn('ze');}},2600);}};
}
// 第一次强化：必成，直接 +5（之后照常）
if(T_REF>=0){const t0=K.TAP[T_REF];K.TAP[T_REF]=function(tp){
  const st=ST(),mv0=UI.mv,q0=quenchN(),lv0=UI.gsel?G.refLv(UI.gsel):0;
  const r=t0.apply(this,arguments);
  try{if(st.gift&&!st.ref5&&!mv0&&!UI.mv&&UI.gsel&&ITEM_DB[UI.gsel]&&(quenchN()<q0||G.refLv(UI.gsel)>lv0)){   // 真的下了一锤（耗了淬灵料）
    const id=UI.gsel;st.ref5=1;
    if(G.refLv(id)<5){CR.setRefine(id,5);try{G.heroSync();}catch(e){}}
    K.burst(GD_X+66,GD_Y+70,WX5.GEAR[id]||'jin',1.3);try{S.flash=.25;S.flashColor='#ffe9b8';playSnd('jingle_levelup',.5);}catch(e){}
    K.speak('+5 成功 · 头一回，铸剑师替你稳住了火候。'+(window.R1220ATTR?(R1220ATTR.p5Text(id)?'+5 另加'+R1220ATTR.p5Text(id)+'。':''):'+5 另加暴击率 3%。'));
    if(COACH.on){COACH.ref=false;setTimeout(()=>sayIn('zf'),2600);}}}catch(e){console.warn('R858 ref',e);}
  return r;};}
const GD_X=516,GD_Y=124;
const quenchN=()=>{const b=H()?.bag||{};let n=0;for(const k in b)if(/^q_/.test(k))n+=b[k]||0;return n;};
// 合成到第二次轮回之间：关炉 / 换页签都拦下（关了这一炉的结果就没了）
try{window.addEventListener('pointerdown',e=>{try{
  if(!UI.open||!midFuse()||!FUI.FU().res)return;
  const p=toLogical(e),tab=K.TABS.some((_,i)=>inR(p,tabR(i)));
  if(inR(p,K.CLOSE)||tab){e.stopImmediatePropagation();e.preventDefault();K.speak('先把这一炉的超级轮回做完，结果才算数。');K.snd('ui_cancel');}
}catch(er){}},true);}catch(e){}
// 每个页签第一次点开：一条小提示（可点 × 关掉，不挡按钮）。界面文字。
const TIPS={'打造':'打造：先选要打的部位，再放 3～5 份料；挨着的两份相生，出的东西更好。右上角「五行」可随时看相生相克。',
  '合成':'合成：一主三副，副装备的属性有机会传进主装备，最多五属三孔。合成前勾上轮回石，合完才能轮回。',
  '强化':'强化：前三级必成。+5 护腕加暴击、衣鞋加减伤；兵器饰品有机会领悟特殊属性。仙器可到 +7。',
  '镶嵌':'镶嵌：把宝石镶进装备的孔里。三个孔都镶满，就是红装。',
  '精炼':'精炼：调整装备的五行，让它和佩戴的人更合。',
  '星纹':'星纹：给星痕剑点亮五行星纹，亮了几道，战斗里就能在几种五行之间切换。',
  '回炉':'回炉：拆掉用不上的装备，换回材料或属性石。',
  '进阶':'进阶：星痕剑、昼夜轮、流云仙衣随境界进阶，提升基础属性。'};
const TIP_R={x:205,y:84,w:1020,h:40},TIP_X={x:1165,y:78,w:74,h:52};
const tipsSeen=()=>(F().r858tips||(F().r858tips={}));
function tipTick(){
  if(!UI.open){COACH.lastTab=-1;COACH.tip=null;return;}
  const busyCoach=COACH.on&&(!ST().redo2||COACH.ref);if(busyCoach){COACH.lastTab=-1;COACH.tip=null;}
  if(!busyCoach&&UI.tab!==COACH.lastTab){COACH.lastTab=UI.tab;COACH.tip=null;const n=K.TABS[UI.tab],seen=tipsSeen();
    if(TIPS[n]&&!seen[n]&&!(COACH.on&&(!ST().redo2||COACH.ref))){seen[n]=1;COACH.tip=TIPS[n];}}   // 必做的几步还在指位置时先不出，留到之后第一次点开
}
try{window.addEventListener('pointerdown',e=>{try{
  if(!UI.open||!COACH.tip)return;const p=toLogical(e);
  if(inR(p,TIP_X)){COACH.tip=null;e.stopImmediatePropagation();e.preventDefault();K.snd('ui_click');}
}catch(er){}},true);}catch(e){}
// 指位置：金框 + 箭头 + 一句提示，不压暗、不拦别的点按
function hint(){
  const st=ST(),f=FUI.FU(),Rf=window.R1220F;
  if(!COACH.on||!UI.open||!Rf)return null;
  if(!st.redo2){
    if(UI.tab!==T_FUSE)return {r:[tabR(T_FUSE)],t:'回「合成」页，拿新剑练一次合成'};
    if(!st.fused){
      if(f.strip)return null;
      if(f.confirm)return {r:[Rf.CF_YES,Rf.CF_NO],t:'点「合成」开炉；不想合就点「不合」'};
      const sw=teachMain(),fod=(ST().fodder||[]).filter(id=>H()?.bag?.[id]>0);
      if(f.pick==='main'){const L=FUI.pickList(),i=L.findIndex(e=>e.id===sw);return i>=0&&Math.floor(i/24)===(f.pp||0)?{r:[FUI.pkR(i%24)],t:'点「余烬未冷」，放进主装备格'}:{t:'在单子里找到「余烬未冷」'};}
      if(typeof f.pick==='number'){const L=FUI.pickList(),i=L.findIndex(e=>fod.includes(e.id));return i>=0&&Math.floor(i/24)===(f.pp||0)?{r:[FUI.pkR(i%24)],t:'点一把旧剑（赤铜剑）'}:{t:'在单子里找旧剑（赤铜剑）'};}
      if(f.main?.id!==sw)return {r:[Rf.MCR],t:'点中间的格子，放入新剑「余烬未冷」'};
      const j=(f.subs||[]).findIndex(x=>!x);if(j>=0)return {r:[Rf.SCR(j)],t:'点左边的副装备格，放入一把旧剑'};
      if(f.useR!=='super')return {r:[Rf.CHK_SUPER],t:'勾上「使用超级轮回石」——不勾，合完就不能轮回'};
      return {r:[Rf.B_FUSE],t:'点「合成」'};
    }
    if(f.ask)return {r:[Rf.ASK_YES],t:'只合出四条。点「是」，用超级轮回石重炼'};
    if(f.cmp==='super'&&f.left>0)return {r:[Rf.B_AGAIN],t:'还差一口气——点「再轮一次」（一颗超级轮回石能轮两次）'};
    if(f.cmp==='super')return {r:[Rf.B_KEEP_NEW],t:'这回五条满值、三孔——点「满意（保留新）」'};
    return null;
  }
  if(COACH.ref&&!st.ref5){
    if(UI.tab!==T_REF)return {r:[tabR(T_REF)],t:'点「强化」页签'};
    if(!UI.gsel)return {t:'在左边点一件要强化的装备，比如流云仙衣'};
    return {r:[K.B_REF],t:'点「强化」，再点一次下锤'};
  }
  return null;
}
function rr(x,y,w,h,r){ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();}
function bubble(txt,cx,cy,size,col){ctx.font=`600 ${size}px ${FONT}`;const w=Math.min(1180,ctx.measureText(txt).width+40),h=size+22,x=Math.max(10,Math.min(1270-w,cx-w/2)),y=cy-h/2;
  rr(x,y,w,h,12);ctx.fillStyle='rgba(16,14,22,.93)';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(232,194,122,.9)';ctx.stroke();
  ctx.fillStyle=col||'#f6e7c4';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,x+w/2,y+h/2+1);return {x,y,w,h};}
const coachOv={draw(){try{
  tipTick();if(!UI.open)return;
  const t=performance.now()/1000;ctx.save();
  if(COACH.tip){const R=TIP_R;rr(R.x,R.y,R.w,R.h,10);ctx.fillStyle='rgba(10,20,26,.94)';ctx.fill();ctx.lineWidth=1.5;ctx.strokeStyle='rgba(194,173,120,.85)';ctx.stroke();
    ctx.font=`600 17px ${FONT}`;ctx.fillStyle='#f1e6cc';ctx.textAlign='left';ctx.textBaseline='middle';ctx.fillText(COACH.tip,R.x+16,R.y+R.h/2+1,R.w-90);
    ctx.font=`700 22px ${FONT}`;ctx.fillStyle='#e8c27a';ctx.textAlign='center';ctx.fillText('×',TIP_X.x+TIP_X.w/2,TIP_X.y+TIP_X.h/2);}
  const sy=COACH.say&&performance.now()-COACH.sayT<6500;
  if(sy)bubble(COACH.say,640,COACH.tip?146:104,18,'#ffd98a');
  const h=(typeof GEAR_TIP!=='undefined'&&GEAR_TIP.isOpen&&GEAR_TIP.isOpen())?null:hint();
  if(h){const p=.5+.5*Math.sin(t*5);
    for(const R0 of h.r||[]){const R=Array.isArray(R0)?{x:R0[0],y:R0[1],w:R0[2],h:R0[3]}:R0;
      ctx.save();ctx.shadowColor='#ffc24a';ctx.shadowBlur=16+10*p;ctx.lineWidth=3+p*1.5;ctx.strokeStyle='#ffd77a';rr(R.x-7,R.y-7,R.w+14,R.h+14,12);ctx.stroke();ctx.restore();
      const cx=R.x+R.w/2,top=R.y>300,ay=top?R.y-14-7*p:R.y+R.h+14+7*p;
      ctx.save();ctx.translate(cx,ay);if(!top)ctx.rotate(Math.PI);ctx.fillStyle='#ffe08a';ctx.strokeStyle='rgba(60,36,8,.7)';ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(0,0);ctx.lineTo(-13,-18);ctx.lineTo(-5,-18);ctx.lineTo(-5,-32);ctx.lineTo(5,-32);ctx.lineTo(5,-18);ctx.lineTo(13,-18);ctx.closePath();ctx.stroke();ctx.fill();ctx.restore();}
    const R=h.r&&h.r[0]?(Array.isArray(h.r[0])?{x:h.r[0][0],y:h.r[0][1],w:h.r[0][2],h:h.r[0][3]}:h.r[0]):null;
    let by=R?(R.y>300?R.y-66:R.y+R.h+62):690;if(h.r&&h.r.length>1)by=R.y-66;
    if(sy&&Math.abs(by-(COACH.tip?146:104))<40)by+=48;
    const bb=bubble(h.t,R?R.x+R.w/2+(h.r.length>1?(h.r[h.r.length-1].x-R.x)/2:0):640,by,18);
    SKR=midFuse()?null:bubble('跳过 ›',bb.x+bb.w+110>1270?bb.x-54:bb.x+bb.w+54,by,18,'#ffe9b8');}else SKR=null;
  ctx.restore();}catch(e){try{ctx.restore();}catch(e2){}}}};
try{S.overlay.push(coachOv);}catch(e){}
// 剑炉里点装备格：弹详情（名称品质、五行、主副属性、孔位宝石、强化），带「更换」「卸下」
function slotBtns(f,which){const lockNow=midFuse();
  const no=()=>K.speak('这一炉还没做完，先别动它。');
  return [{label:'更　换',ok:!lockNow,no,on:()=>{f.pick=which;f.pp=0;UI.arm=null;}},
    {label:'卸　下',ok:!lockNow,no,on:()=>{if(which==='main'){f.main=null;f.subs=[null,null,null];f.res=null;f.snap=null;f.fx=null;try{G.forgetResult();}catch(e){}}else{f.subs[which]=null;f.res=null;}UI.arm=null;K.snd('ui_click');}},
    {label:'关　闭'}];}
if(T_FUSE>=0&&window.GEAR_TIP){const d0=K.DRAW[T_FUSE];K.DRAW[T_FUSE]=function(now){const r=d0.apply(this,arguments);
  try{const f=FUI.FU();if(f.pick==null&&!f.strip&&!f.snap?.choice&&!f.confirm&&!f.confirm2&&!f.tipAttr&&!window.R831?.pageOpen?.()){   // R1219JY：属性石 / 经验符石页开着时不登记主装备格（否则点页上的属性条会弹出主装备详情）
    if(f.main&&ITEM_DB[f.main.id])GEAR_TIP.hot(f.main.id,FUI.MCR,{tap:true,tip:{btns:slotBtns(f,'main')}});
    for(let i=0;i<3;i++){const id=f.subs?.[i];if(id&&ITEM_DB[id])GEAR_TIP.hot(id,FUI.SCR(i),{tap:true,tip:{btns:slotBtns(f,i)}});}}}catch(e){}
  return r;};}
for(const T of [T_REF,T_INLAY])if(T>=0&&window.GEAR_TIP){const d0=K.DRAW[T];K.DRAW[T]=function(now){const r=d0.apply(this,arguments);
  try{const id=UI.gsel;if(id&&ITEM_DB[id]&&!UI.mv){const b=[{label:'卸　下',on:()=>{UI.gsel=null;UI.gwho=null;UI.arm=null;UI.say='';}},{label:'关　闭'}];
    GEAR_TIP.hot(id,{x:GD_X+6,y:GD_Y+12,w:120,h:120},{tap:true,tip:{btns:b}});GEAR_TIP.hot(id,{x:GD_X+712-96,y:GD_Y+16,w:80,h:34},{tap:true,tip:{btns:b}});}}catch(e){}
  return r;};}
const closedP=()=>new Promise(res=>{const iv=setInterval(()=>{if(!UI.open){clearInterval(iv);res('closed');}},150);});
// 头一回见铸剑师：先说他那两句见面话（原句，已配音）
async function intro(){const f=F();
  if(!f.forge_met){f.forge_met=1;await say(SMITH,'宗主家的公子？手伸出来。……茧子是有的，剑没白练。');await say(SMITH,'广场上人来人往，静不下心。往后我就在这后庭潭边待着，炉子在亭子那头。');}}
async function teach(){
  const st=ST(),h=H();if(BUSY)return;let then=null;BUSY=true;const l0=world.locked;world.locked=true;
  try{
    await intro();robeInit();defBox();
    if(left().length){   // 礼包还没拆：没有就递一只，有就催一句，然后手指带着去乾坤袋里拆
      if(!hasBox()){await line('zb1');GIFTBOX.grant(BOX);st.box=1;await ig([card(BOX,1)],'铸剑师送的');for(const k of ['zb2','zb3','zb4'])await line(k);}else await line('zr');
      then=unpack;return;}
    const fresh=!st.saw7;st.saw7=1;
    // 读档时停在合成与第二次轮回之间（这一炉的结果已经不在了）→ 兜底：仙衣补成五属三孔满值
    if(st.fused&&!st.redo2&&!h.choice835){st.redo1=st.redo2=1;}   // R1220：读档时这一炉的结果已不在，教学直接算过
    for(const id of subsLeft())G.eat(id);   // R1220：老档里没用上的「合成专用」衣甲收回（仙衣已起手完美）
    if(!st.fused&&(!st.sword||!(H().bag?.[st.sword]>0)||(st.fodder||[]).filter(id=>H().bag?.[id]>0).length<3)){st.fused=st.redo1=st.redo2=1;st.skipFuse=1;}   // 剑不全（异常 / 老档）：跳过合成教学
    if(!st.fused)await line(fresh?'zk':'back');
    COACH.on=true;COACH.ref=!!st.redo2&&!st.ref5;COACH.say='';
    const p=R394.open(0,SMITH);UI.tab=T_FUSE;   // r467 把 R394.open 的老页号往后挪了一位：先按 0 开，再切到「合成」
    if(COACH.ref)setTimeout(()=>sayIn('ze'),600);
    await p;await closedP();
    COACH.on=false;COACH.ref=false;voStop();
    if(st.fused&&!st.t07){st.t07=1;await line('t07');
      give(G.FUSE.REDO,1);give(G.FUSE.SUPER,1);
      await ig([card(G.FUSE.REDO,1,'轮完必须接受新结果。'),card(G.FUSE.SUPER,1,'轮完新旧结果二选一。')],SMITH+' · 赠');
      backToNight();}
    if(st.fused&&st.redo2)st.done=1;
  }catch(e){console.warn('R858 teach',e);}
  finally{COACH.on=false;world.locked=false;BUSY=false;if(then)setTimeout(then,60);}
}
// 手指带路：问道录 → 乾坤袋 → 点礼包 → 打开 → 全部收下 → 回到铸剑师跟前开炉。每一步都能跳过；没拆完就走开的，礼包留着，下次找铸剑师接着来
async function unpack(){
  if(!hasBox())return;const r=await GIFTBOX.guide(BOX);
  try{if(S.menu)closeMenu();}catch(e){}
  if(r!=='claimed'||left().length||world.mapName!==MAP||BUSY)return;
  const sm=()=>(world.actors||[]).find(a=>a.npc&&a.npc.forge&&!a.hidden);
  const R=()=>{const a=sm(),c=world.cam;if(!a||!c||S.menu)return null;const z=VZ(),h=(a.h||108)*z,x=(a.x-c.x)*z,y=(a.y-c.y)*z;return x<40||x>1240||y<80||y>700?null:[x-42,y-h,84,h+8];};
  if(R())await SPOT.run([{title:'回到剑炉',text:'点铸剑师，拿新剑开第一炉。',rect:R,done:()=>BUSY||!!dialog||R394.isOpen()}]);
  if(!BUSY&&!R394.isOpen())await teach();}
// 拿了礼包又走开的：任务栏不再赖在「去找铸剑师」上，主线照常
setInterval(()=>{try{if(ST().box&&S.quest===QUEST&&world.mapName!==MAP&&!BUSY)backToNight();}catch(e){}},900);
if(typeof doInteract==='function')doInteract=(orig=>async function(hit){
  try{if(hit&&hit.type==='npc'&&hit.a?.npc?.forge){
    if(pending()||smithDue()){const p=world.player,a=hit.a;if(p){p.moving=false;world.path=null;try{p.face=faceOf(a.x-p.x,a.y-p.y);}catch(e){}}
      await teach();return;}
    if(!forgeOpen()){const l0=world.locked;world.locked=true;try{await line('pre');}finally{world.locked=l0;}return;}}}catch(e){console.warn('R858 talk',e);}
  return orig.apply(this,arguments);})(doInteract);
if(typeof tileAmbientHigh==='function')tileAmbientHigh=(orig=>function(TT,cam,now){const r=orig.apply(this,arguments);
  try{if((pending()||smithDue())&&world.mapName===MAP)for(const a of world.actors||[]){if(!a.npc?.forge||a.hidden)continue;
    const b=Math.sin(now*4)*5,my=a.y-(a.h||108)-64+b;ctx.save();
    const g=ctx.createRadialGradient(a.x,my,2,a.x,my,46);g.addColorStop(0,'rgba(95,184,255,.45)');g.addColorStop(1,'rgba(95,184,255,0)');ctx.fillStyle=g;ctx.beginPath();ctx.arc(a.x,my,46,0,7);ctx.fill();
    ctx.font=`900 68px ${FONT}`;ctx.textAlign='center';ctx.textBaseline='middle';textOutline('!',a.x,my,'#5fb8ff','#0a2a4a',9);ctx.restore();}}catch(e){try{ctx.restore();}catch(e2){}}
  return r;})(tileAmbientHigh);
{const M0=window.SQ_MARK;window.SQ_MARK=function(n){try{if(n&&n.forge&&(pending()||smithDue()))return ['!','#5fb8ff'];}catch(e){}return typeof M0==='function'?M0.apply(this,arguments):null;};}

// ---------- 三、星辰宝库第一次引导 ----------
const LY_MAT='m_858_ly2',JADE_PRICE=300;
// 作者 12-19：前期任务做完只有 340 点，凝丹层两样炼器料要 350 买不起 → 降到 300
try{for(const it of (window.R386?.SHOP||[]))if(it.id==='m_xcsha'||it.id===LY_MAT)it.price=JADE_PRICE;
  const d=ITEM_DB[LY_MAT];if(d&&d.desc)d.desc=d.desc.replace('（350 点）','（300 点）');}catch(e){}
const tier2Open=()=>{try{return H().lv>=GXLV(10)||!!window.XH843?.unlocked();}catch(e){return false;}};
const boughtT2=()=>{try{const b=R386.J().bought||{};return !!(b.m_xcsha||b[LY_MAT]);}catch(e){return false;}};
const freeMap=()=>typeof battle!=='undefined'&&!battle&&world&&world.map&&S.scene===drawMap&&!world.locked&&!dialog&&!choice&&!(typeof sysPanel!=='undefined'&&sysPanel)&&!R394.isOpen()&&!(window.R386&&R386.isOpen());
setInterval(()=>{try{const f=F();if(f.r858jade||!window.R386||!ST().t07&&!ST().done)return;
  if(!tier2Open()||(H().points||0)<JADE_PRICE||boughtT2()||!freeMap())return;
  f.r858jade=1;f.r858jadeHint=1;world.locked=true;
  line('x02').finally(()=>{world.locked=false;try{toast('点「玉佩」→「宝库」→「凝丹层」，挑一件兑换',3200);}catch(e){}});}catch(e){}},1500);
// 玉佩开着、引导还没完成：金框依次标出 宝库页签 → 凝丹层 → 流云纱 → 兑换（玩家自己点）
// 12-20 玉佩换乌木「侧栏卷轴」版：位置都问 R386.GUIDE 要（兑换要再点「确认兑换」）
const GD=()=>window.R386&&R386.GUIDE;
const J_TAB=()=>GD()?GD().tab():{x:30,y:238,w:76,h:104},J_CHIP=()=>GD()?GD().chip(1):{x:558,y:132,w:124,h:38},J_BUY=()=>GD()?(GD().ok()||GD().buy()):{x:1014,y:598,w:196,h:56};
// 星痕剑升阶任务（R134 / XH843）还没做 → 指星辰砂（第 1 格）；否则指流云纱（第 2 格）
const xhWant=()=>{try{return !!window.XH843?.pending()&&!(H().bag?.m_xcsha>0);}catch(e){return false;}};
const jCard=()=>{const r=GD()&&GD().row(xhWant()?'m_xcsha':LY_MAT);return r||(xhWant()?{x:422,y:182,w:262,h:134}:{x:692,y:182,w:262,h:134});};
let jStep=0;
try{window.addEventListener('pointerdown',e=>{try{if(!F().r858jadeHint||!window.R386||!R386.isOpen())return;const p=toLogical(e);
  if(inR(p,J_TAB()))jStep=Math.max(jStep,1);else if(jStep>=1&&inR(p,J_CHIP()))jStep=Math.max(jStep,2);else if(jStep>=2&&inR(p,jCard()))jStep=Math.max(jStep,3);}catch(er){}},true);}catch(e){}
const jadeOv={draw(){try{if(!F().r858jadeHint||!window.R386||!R386.isOpen()){if(!(window.R386&&R386.isOpen()))jStep=0;return;}
  if(boughtT2()){F().r858jadeHint=0;return;}
  const R=[J_TAB(),J_CHIP(),jCard(),J_BUY()][Math.min(3,jStep)],T=['点「宝库」','点「凝丹层」',xhWant()?'点「星辰砂」（星痕剑升阶要用）':'点「流云纱」（流云仙衣进阶要用）',GD()&&GD().ok()?'点「确认兑换」':'点「兑换」'][Math.min(3,jStep)];
  const t=performance.now()/1000,p=.5+.5*Math.sin(t*5);ctx.save();ctx.shadowColor='#ffc24a';ctx.shadowBlur=16+10*p;ctx.lineWidth=3+p*1.5;ctx.strokeStyle='#ffd77a';rr(R.x-7,R.y-7,R.w+14,R.h+14,12);ctx.stroke();ctx.restore();
  ctx.save();bubble(T,Math.max(180,R.x+R.w/2+(R.x<200?160:0)),R.y>300?R.y-40:R.y+R.h+34,18);ctx.restore();}catch(e){try{ctx.restore();}catch(e2){}}}};
try{S.overlay.push(jadeOv);}catch(e){}
// ---------- 四、铸剑师地图立绘（作者 12-19：比叶孤星矮一截、单薄）----------
// 原因：R550「人物大小统一」第一次画 NPC 时量不透明高度，比叶孤星高 2% 以上就缩到叶孤星那么高。铸剑师举着剑、头顶发髻，
// 剑尖和发髻都算进了高度，于是整个人被缩了约一成多，身子反倒比叶孤星矮一截。这里让 R550 不缩他（脚点、影子、名字、蓝「!」都照原来的算法），
// 并留一个整体比例 SMITH_K（以脚点为中心放大，影子一起放大，a.h 跟着加高，头顶名字和「!」随之上移）。12-19 量：不缩以后身子与叶孤星同高，K 取 1。
const SMITH_K=1;
const isSmith=a=>a&&a.npc&&a.npc.forge&&a.npc.cx==='spirit_swordsmith';
const noShrink=()=>{try{if(window.R858_NO_R550_FIX)return;for(const a of world.actors||[])if(isSmith(a)){a._r550m=world.mapName;a._r550f=1;}}catch(e){}};
setInterval(noShrink,250);
if(typeof drawActorT==='function')drawActorT=(orig=>function(a,now){
  if(!isSmith(a)||a.hidden)return orig.apply(this,arguments);
  noShrink();
  const k=window.R858_SMITH_K||SMITH_K;a.h=Math.round(120*k);   // 不缩以后头顶高了：蓝「!」跟着上移一点
  if(k===1)return orig.apply(this,arguments);
  ctx.save();ctx.translate(a.x,a.y);ctx.scale(k,k);ctx.translate(-a.x,-a.y);
  try{return orig.apply(this,arguments);}finally{ctx.restore();}})(drawActorT);
window.R858=Object.assign(window.R858||{},{BOX,PACK,left,unpack,teach,pending,forgeOpen,ST,LINES,COACH,locked,NOTE,XH_LINES,SUB_KEYS,ROBE_START,FODDER,xhInit,hint,smithDue,VO});
})();
