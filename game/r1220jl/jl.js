// R1220JL · 剑炉仙器（作者 12-20 00:25～00:50 定）：属性池重排、特殊属性只靠强化 +5 领悟、+5 部位规则、仙器 +7 与仙器天赋、
//   新宝石体系（十种 × 境界三级）、先机新规则、冰/雷/风「废物属性」、流云仙衣起手完美、经验加成每人算自己的（12-20 02:17）、剑炉「宝石合成」页（第十节）。
// 只在这里加规则；r467 / r831 / r477 / r389 / r1219jy 里各留了一两行挂钩（搜 R1220ATTR / R1220GEM / R1220JL）。
(()=>{
'use strict';
const G=window.GEARFUSE,CR=window.CRAFT;
if(!G||!CR||typeof ITEM_DB==='undefined'||typeof S==='undefined')return;
const H=()=>S.hero,F=()=>(S.flags=S.flags||{});
const SUB2=G.SUB2,VAL2=G.VAL2;

// ---------- 一、属性分类 ----------
// 特殊 9 条：只能靠强化 +5 领悟（武器池 / 饰品池），可剥离成属性石，只能转贴到同类部位。
const SPECIAL=['xj','dx','ke','jc','wu','xb','ny','fz','hlP'];
const POOL_W=['xj','ny','ke'], POOL_A=['dx','fz','hlP','jc','wu','xb'];
const JUNK={jbing:['冰系伤害','冰伤'],jlei:['雷系伤害','雷伤'],jfeng:['风系伤害','风伤']};
const isSpecial=k=>SPECIAL.includes(k);
for(const k of SPECIAL)if(SUB2[k])SUB2[k][2]='S';
if(SUB2.xx)SUB2.xx[2]='P';                       // 吸血回普通池
for(const [k,[n,s]] of Object.entries(JUNK)){
  SUB2[k]=[n,'%','J'];
  CR.SUB[k]=[n,s,'%'];
  VAL2[1][k]=[1,1,2];VAL2[2][k]=[1,2,3];          // 数值很小：真实生效（见第六节），只是没多大用
}
try{const SC=GEAR5.SUB_CAP;SC.xj=.3;SC.jbing=SC.jlei=SC.jfeng=.1;}catch(e){}
// 每个部位能出的普通属性（替换特殊属性时按这个顺序挑一条路数里还没有的）
const NORMAL={
  weapon:['atkP','crit','cd','pj','penFlat','atkF','xx','heal'],
  wrist:['atkP','crit','pj','penFlat','atkF','hpP','defF','xx'],
  armor:['defP','hpP','defF','hpF','mpF','spdF'],
  shoe:['spdP','spdF','defP','hpP','hpF','defF'],
  acc:['crit','atkP','cd','heal','mpF','spdP','hpF']};
const JUNK_K=Object.keys(JUNK);
const hash=s=>{let h=0;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h;};
function cleanKeys(keys,slot,seed){
  if(!Array.isArray(keys))return;
  const pool=NORMAL[slot]||NORMAL.weapon;
  for(let i=0;i<keys.length;i++)if(isSpecial(keys[i])){
    const nk=pool.find(k=>!keys.includes(k));
    if(nk)keys[i]=nk;else{keys.splice(i,1);i--;}
  }
  if(!keys.some(k=>JUNK_K.includes(k)))keys.push(JUNK_K[hash(seed||slot)%3]);   // 每条路数掺一条废物属性
}
function cleanPools(){
  try{for(const sl in G.ROUTES)for(const r of G.ROUTES[sl])cleanKeys(r[1],sl,sl+r[0]);
    for(const sl in G.POOL2){const a=G.POOL2[sl];for(let i=a.length-1;i>=0;i--)if(isSpecial(a[i]))a.splice(i,1);for(const j of JUNK_K)if(!a.includes(j))a.push(j);}}catch(e){console.warn('R1220 routes',e);}
  try{const RG=window.R831Gear;if(RG){const seen=new Set();
    for(const row of RG.rows)for(const id of row.ids){const g=RG.find(id,row.el);const rt=g&&g.route;if(!rt||seen.has(rt))continue;seen.add(rt);
      cleanKeys(rt.keys,row.slot==='weapon'||row.type==='di'?'weapon':row.slot,id+row.el);}}}catch(e){console.warn('R1220 r831',e);}
}
cleanPools();
// 新摇出来的副属性：万一还有特殊属性（别处的表），换成本部位的普通属性（r467 rollLines 末尾调用）
function clean(out,base){
  try{const it=ITEM_DB[(window.GEAR6&&GEAR6.baseOf(base))||base]||ITEM_DB[base]||{},sl=it.slot||'weapon',t=G.tierOfId(base);
    for(const l of out)if(isSpecial(l[0])){const nk=(NORMAL[sl]||NORMAL.weapon).find(k=>!out.some(x=>x[0]===k));if(nk){l[0]=nk;l[1]=G.rollVal(nk,t,.1,[0,1]);}}}catch(e){}
  return out;
}
// 新到手的料上那条副属性：特殊属性换成普通（老存档里已有的料不动）
const MAT_N={W:['atkP','crit','cd','pj','penFlat','atkF','xx'],A:['hpP','defP','hpF','defF','spdP','mpF']};
if(typeof addItem==='function')addItem=(orig=>function(id){
  let n0=0;try{const q=H()&&H().mq;n0=q&&q[id]?q[id].length:0;}catch(e){}
  const r=orig.apply(this,arguments);
  try{const m=CR.MAT[id],a=H().mq&&H().mq[id];if(m&&a)for(let i=n0;i<a.length;i++){const [k]=CR.parse(a[i]);if(isSpecial(k)){const ks=MAT_N[m.c]||MAT_N.W,nk=ks[Math.floor(Math.random()*ks.length)];a[i]=nk+':'+G.rollVal(nk,m.g>=2?2:1,.04);}}}catch(e){}
  return r;})(addItem);
// 送装备（r1219jy 表）里写的特殊属性 → 同部位普通属性（只影响以后新送的）
setTimeout(()=>{try{const J=window.R1219JY;if(!J)return;for(const tb of [J.GIVEN,J.GIFT_SHOP])for(const [id,ks] of Object.entries(tb||{})){const sl=(ITEM_DB[id]||{}).slot||'acc';
  for(let i=0;i<ks.length;i++)if(isSpecial(ks[i])){const nk=(NORMAL[sl]||NORMAL.acc).find(k=>!ks.includes(k));if(nk)ks[i]=nk;}}}catch(e){console.warn('R1220 given',e);}},0);

// ---------- 二、强化 +5 / +7 ----------
const XIAN7={w_xinghen:1,w_xinghen2:1,a_liuyun:1};
const WHEEL=()=>window.R818&&R818.ID;
const slotOf=id=>{const it=ITEM_DB[id];if(it&&it.slot)return it.slot;try{const b=H().fg&&H().fg[id]&&H().fg[id].b;return b&&ITEM_DB[b]?ITEM_DB[b].slot:null;}catch(e){return null;}};
const isXian=id=>!!XIAN7[id]||id===WHEEL();
const maxLv=id=>isXian(id)?7:(ITEM_DB[id]&&ITEM_DB[id].set847)?6:5;   // 作者 12-21：套装可以炼到 +6；仙器 +7；其余 +5
// +5 固定加成：武器无（作者：武器 +5 不再加暴击）；护腕 暴击 +3%；衣甲、鞋履 减伤 +3%；饰品无（饰品 / 武器靠领悟）
function plus5(slot,id){
  if(slot==='wrist')return ['crit',3];
  if(slot==='armor'||slot==='shoe')return ['guard',3];
  return null;
}
function poolOf(id){const sl=slotOf(id);if(sl==='weapon')return POOL_W;if(sl==='acc'||id==='a_liuyun')return POOL_A;return null;}   // 流云仙衣（仙器）例外：衣甲也领悟，走饰品池
const CNK=k=>(SUB2[k]||[k])[0];
// 强化成功升到 +5 时调用（r831/system.js）。返回领悟到的整条属性或 null。普通装备 20%，仙器 100%。
function learn5(id){
  const pool=poolOf(id);if(!pool)return null;
  if(!isXian(id)&&Math.random()>=.20)return null;
  const k=pool[Math.floor(Math.random()*pool.length)],t=G.tierOfId(id);
  if(k==='xj')return 'xj:20';
  const a=G.valOf(k,t);
  return k+':'+(isXian(id)&&a?a[2]:G.rollVal(k,t,.1,[0,1]));
}
const p5Text=id=>{const p=plus5(slotOf(id),id);return p?CR.subText(p[0],p[1]).replace('会心','暴击'):'';};
const poolText=id=>{const p=poolOf(id);return p?p.map(CNK).join('/'):'';};
function p5Preview(id,saved){
  const a=[],t=p5Text(id);if(t)a.push(t);
  const p=poolOf(id);
  if(saved)a.push('恢复 '+CR.lineText(saved));
  else if(p)a.push((isXian(id)?'必定':'20% ')+'领悟特殊属性（'+poolText(id)+'）');
  return a.join(' · ')||'+5 无额外加成';
}
// 详情卡「强化」区（r477）
function refModel(id,lv,line,saved){
  const mx=maxLv(id),done=lv>=5;
  return {lv,max:mx,done,bonus:(p5Text(id)||'')+(lv>=7&&talentOf(id)?(p5Text(id)?' · ':'')+'仙器天赋已激活':''),special:line?CR.lineText(line):'',
    preview:p5Preview(id,saved),line2:done?(p5Text(id)||(line?'':'未领悟特殊属性'))+(mx===7&&lv<7?'　（仙器可强化到 +7，+7 激活仙器天赋）':mx===6&&lv<6?'　（套装可强化到 +6）':''):'到 +5：'+p5Preview(id,saved)};
}

// ---------- 三、仙器天赋（+7 激活，随境界成长；独立于特殊属性）----------
function realm(){const lv=(H()&&H().lv)||1,N=typeof GXLV==='function'?GXLV(10):10;return lv<N?1:2+Math.floor((lv-N)/10);}
const RN=['','炼气','凝丹','引魂','归元','化神','合体','渡劫','大乘','无上'];
const lyHeal=r=>r<=1?0:Math.min(40,10+(r-2)*5);          // 凝丹 10%，往上每境 +5%
const dayHeal=r=>Math.min(30,6+(r-1)*4);                 // 满昼全队额外回血（气血上限 %）
const nightPen=r=>Math.min(40,10+(r-1)*5);               // 满夜无视防御（%）
function talentOf(id){
  if(id==='a_liuyun')return {name:'流云护体',text:()=>{const r=realm(),h=lyHeal(r);return '每场战斗一次：受到致命伤害时不倒，留 1 点气血'+(h?'，并回复 '+h+'% 气血':'（凝丹起另回 10% 气血，境界越高回得越多）')+'。当前 '+RN[Math.min(9,r)]+'境。';}};
  if(id===WHEEL())return {name:'昼夜同辉',text:()=>{const r=realm();return '满昼时全队额外回复 '+dayHeal(r)+'% 气血；满夜时洛尘的攻击再无视 '+nightPen(r)+'% 防御。随境界增强，当前 '+RN[Math.min(9,r)]+'境。';}};
  return null;
}
const FUNC={w_xinghen:'仙器功能 · 星纹换五行：点亮几道星纹，战斗里就能在几种五行之间切换（星痕剑不另设天赋）。',w_xinghen2:'仙器功能 · 星纹换五行：点亮几道星纹，战斗里就能在几种五行之间切换（星痕剑不另设天赋）。',
  a_liuyun:'仙器功能 · 随意幻化模样（流云仙衣可变换外观）。'};
function talentModel(id){
  const base=(H()&&H().fg&&H().fg[id]&&H().fg[id].b)||id,t=talentOf(base),f=FUNC[base];
  if(!t&&!f)return null;
  const lv=base===WHEEL()?7:G.refLv(base);
  return {func:f||'',name:t?t.name:'',text:t?t.text():'',on:!!t&&lv>=7,need:t&&lv<7?'强化 +7 激活':''};
}
const talentOn=id=>{const t=talentOf(id);if(!t)return false;return id===WHEEL()?true:G.refLv(id)>=7;};

// ---------- 四、强化页：仙器 +6 / +7 ----------
const K=window.R394&&R394.K;
const RATE67={5:1,6:.8},COST67={5:8,6:10},SAND67={5:0,6:0};   // 作者 12-21：+5→+6 必成、+6→+7 八成；不再要剥灵砂，只用淬灵料（淬灵料本身难得）
const UP67=id=>!!(XIAN7[id]||(ITEM_DB[id]&&ITEM_DB[id].set847)),CAP67=id=>XIAN7[id]?7:6;   // 作者 12-21：套装也能过 +5，最高 +6
function canUp(id){return UP67(id)&&G.refLv(id)>=5&&G.refLv(id)<CAP67(id);}
if(K){
  const T_REF=K.TABS.indexOf('强化'),{D,T,C,KAI,NUM,inR}=R386_KIT,UI=K.UI,GD=K.GD;
  const SAND='f_bolingsha',have=id=>((H().bag||{})[id]||0);
  const d0=K.DRAW[T_REF],t0=K.TAP[T_REF];
  K.DRAW[T_REF]=function(now){
    const r=d0.apply(this,arguments);
    try{const sel=UI.gsel&&ITEM_DB[UI.gsel]?UI.gsel:null;
      if(sel&&!UI.mv&&UP67(sel)&&G.refLv(sel)>=5){
        const l=G.refLv(sel),y1=GD.y+150,x=GD.x+24,w=GD.w-48;
        ctx.save();const gr=ctx.createLinearGradient(0,GD.y+128,0,GD.y+GD.h);gr.addColorStop(0,'#211710');gr.addColorStop(1,'#17100b');ctx.fillStyle=gr;ctx.fillRect(GD.x+8,GD.y+126,GD.w-16,GD.h-132);ctx.fillStyle='rgba(190,150,92,.45)';ctx.fillRect(GD.x+20,GD.y+128,GD.w-40,1);ctx.restore();
        T((XIAN7[sel]?'仙器强化':'套装强化')+'  +'+l+(l<CAP67(sel)?'　→　+'+(l+1):'（已满）'),x+6,y1,24,C.gold2,KAI(),700);
        const tl=talentModel(sel),line=G.refSpecial(sel);
        let y=y1+40;
        const pt=p5Text(sel);if(pt){T(pt,x+6,y,18,C.green,KAI(),600);y+=30;}
        if(line){T('强化特殊属性　'+CR.lineText(line),x+6,y,18,'#ffd75a',KAI(),700);y+=30;}
        if(tl&&tl.name&&!tl.func.includes('星纹')){T('仙器天赋 · '+tl.name+(tl.on?'（已激活）':'（+7 激活）'),x+6,y,19,tl.on?'#ffd75a':'#9a8f7a',KAI(),700);y+=26;
          ctx.font='500 15px '+KAI();const words=tl.text;let s='',yy=y;for(const ch of words){if(ctx.measureText(s+ch).width>w-20&&!/[，。、；：！？）」』》…—,.!?;:%]/.test(ch)){T(s,x+6,yy,15,tl.on?C.text:'#8d8576',KAI(),500);yy+=22;s=ch;}else s+=ch;}if(s)T(s,x+6,yy,15,tl.on?C.text:'#8d8576',KAI(),500);y=yy+30;}
        if(tl&&tl.func){ctx.font='500 15px '+KAI();let s2='',yy=y;for(const ch of tl.func){if(ctx.measureText(s2+ch).width>w-20&&!/[，。、；：！？）」』》…—,.!?;:%]/.test(ch)){T(s2,x+6,yy,15,'#cdbb98',KAI(),500);yy+=22;s2=ch;}else s2+=ch;}if(s2)T(s2,x+6,yy,15,'#cdbb98',KAI(),500);y=yy+30;}
        if(l<CAP67(sel)){const n=COST67[l],sd=SAND67[l],m=K.quenchOf?K.quenchOf(sel):'q_sha',hv=have(m);
          T('要用的料　'+(ITEM_DB[m]?ITEM_DB[m].name:'淬灵')+' ×'+n+'（持有 '+hv+'）'+(sd?'　剥灵砂 ×'+sd+'（持有 '+have(SAND)+'）':''),x+6,y,16,hv>=n&&have(SAND)>=sd?C.green:C.red,KAI(),600);y+=28;
          T('成功率 '+Math.round(RATE67[l]*100)+'% · 失败只耗料，不降级',x+6,y,17,C.gold2,KAI(),700);
          const ok=hv>=n&&have(SAND)>=sd,lb=!ok?'料不够':K.armed('x67')?'再点一次 · 下锤':'强化 +'+(l+1);if(window.R1220F)R1220F.plateBtn(K.B_REF,lb,ok?'hi':'m',ok);else K.btn(K.B_REF,lb,!ok?'d':K.armed('x67')?'p':'n',18);}
        if(K.saying(now))T(K.smith()+'：'+UI.say,GD.x+30,GD.y+GD.h-100,16,C.gold2);
      }}catch(e){console.warn('R1220 ref67',e);}
    return r;};
  K.TAP[T_REF]=function(tp){
    try{const sel=UI.gsel&&ITEM_DB[UI.gsel]?UI.gsel:null;
      if(sel&&!UI.mv&&UP67(sel)&&G.refLv(sel)>=5&&(inR(tp,K.B_REF)||inR(tp,K.B_MOVE))){
        const l=G.refLv(sel);if(l>=CAP67(sel)||!inR(tp,K.B_REF))return;
        const n=COST67[l],sd=SAND67[l],m=K.quenchOf?K.quenchOf(sel):'q_sha';
        if(have(m)<n||have(SAND)<sd){K.speak('料不够：'+(ITEM_DB[m]?ITEM_DB[m].name:'淬灵')+' ×'+n+(sd?'、剥灵砂 ×'+sd:'')+'。');K.snd('ui_cancel');return;}
        if(!K.armed('x67')){UI.arm={k:'x67',t:performance.now()};K.snd('ui_click');return;}
        UI.arm=null;CR.take(m,n);CR.take(SAND,sd);
        if(Math.random()<RATE67[l]){setLv(sel,l+1);K.burst(GD.x+66,GD.y+70,WX5.GEAR[sel]||'jin',1.2);try{S.flash=.22;S.flashColor='#ffe9b8';playSnd('jingle_levelup',.45);}catch(e){}
          K.speak('+'+(l+1)+' 成功。'+(l+1===7&&talentOf(sel)?'仙器天赋「'+talentOf(sel).name+'」激活了。':''));}
        else{K.snd('ui_cancel');K.speak('火候差了一点，没成——料耗掉了，等级没掉。');}
        return;}
    }catch(e){console.warn('R1220 tap67',e);}
    return t0.apply(this,arguments);};
}
// 作者 12-23：+6/+7 也加主属性（17%、19%，见 equip_plus）。先把老存档补齐，再按正常强化记等级、补身上的差额
function setLv(id,l){try{REFINE_WRAP.migrate67(H());}catch(e){}CR.setRefine(id,l,true);try{G.heroSync();}catch(e){}}

// ---------- 五、战斗：先机（每次出手后 20% 再出手一次，之后 3 回合不再触发）/ 流云护体 / 昼夜同辉 / 废物属性 ----------
const whoKey=u=>u&&u.side==='hero'?(u.ally||'hero'):null;
const fxOf=u=>{const w=whoKey(u);if(!w)return {};try{return GEAR5.activeFx(w)||{};}catch(e){return {};}};
if(typeof doHeroAction==='function')doHeroAction=(orig=>async function(){
  const b=typeof battle!=='undefined'?battle:null,u=b&&b.active;
  const r=await orig.apply(this,arguments);
  try{if(b&&battle===b&&u&&u.alive&&u.side==='hero'&&b.state!=='end'){
    if(u._xjCd>0)u._xjCd--;
    else{const p=Math.min(.3,fxOf(u).xj||0);
      if(p>0&&Math.random()<p&&b.units&&b.units.some(e=>e.side==='enemy'&&e.alive)){u._xjCd=3;u.gauge=Math.max(u.gauge||0,100)+1;
        try{floatText(u.x,u.y-u.h-36,'先机 · 再动','#f0d890',30);}catch(e){}}}}}catch(e){}
  return r;})(doHeroAction);
const robeOn=u=>whoKey(u)==='hero'&&H()&&H().equip&&H().equip.armor==='a_liuyun'&&talentOn('a_liuyun');
if(typeof applyDamage==='function')applyDamage=(orig=>function(t,d){
  const b=typeof battle!=='undefined'?battle:null;const args=Array.from(arguments);
  try{
    // 废物属性：冰 / 雷 / 风系伤害，按出手者身上的合计多打这几成
    const a=b&&b.active;if(a&&a.side==='hero'&&t&&t.side==='enemy'&&typeof d==='number'&&d>0){const f=fxOf(a),v=(f.jbing||0)+(f.jlei||0)+(f.jfeng||0);if(v>0)args[1]=Math.round(d*(1+Math.min(.3,v)));}
    // 流云护体：每场一次免死
    if(b&&t&&robeOn(t)&&!b._ly1220&&typeof args[1]==='number'&&args[1]>=t.hp+(t.shield||0)&&t.hp>0){b._ly1220=1;args[1]=Math.max(0,t.hp-1+(t.shield||0));
      const r=orig.apply(this,args);
      try{t.hp=Math.max(1,t.hp);const h=lyHeal(realm());if(h){const add=Math.round(t.maxhp*h/100);t.hp=Math.min(t.maxhp,t.hp+add);}
        floatText(t.x,t.y-t.h-40,'流云护体',"#bfe8ff",36);}catch(e){}
      return r;}
  }catch(e){}
  return orig.apply(this,args);})(applyDamage);
// 昼夜同辉：满昼全队多回、满夜多无视防御
try{if(window.R818&&R818.fullDay){const fd=R818.fullDay;R818.fullDay=function(u,n){try{if(talentOn(WHEEL())&&u&&u.maxhp)n=n+u.maxhp*dayHeal(realm())/100;}catch(e){}return fd.call(this,u,n);};}}catch(e){}
if(typeof dmgCalc==='function')dmgCalc=(orig=>function(a,t){
  try{const s=window.R762&&battle&&R762.state(battle);if(s&&s.power&&s.power.night&&a&&a.ally==='luochen'&&t&&talentOn(WHEEL())){
    const args=Array.from(arguments);args[1]=Object.assign({},t,{def:(t.def||0)*(1-nightPen(realm())/100)});return orig.apply(this,args);}}catch(e){}
  return orig.apply(this,arguments);})(dmgCalc);

// ---------- 六、流云仙衣起手完美（五属三孔满值，挑叶孤星最优五条）；老存档自动修复 ----------
const ROBE_LINES=['hpP','defP','spdP','hpF','defF'];
const robeLines=()=>ROBE_LINES.map(k=>k+':'+G.valOf(k,1)[2]);
function robeFix(){
  const h=H();if(!h||!h.equip)return;
  const has=h.equip.armor==='a_liuyun'||(h.bag&&h.bag.a_liuyun>0)||(F().ch2_liuyun);if(!has)return;
  const r=G.recOf('a_liuyun');if(!r||r.ly1220)return;
  const want=robeLines(),cur=(r.s||[]).slice();
  // 老存档：已有的五条满值就不动；否则换成最优五条（宝石原样保留）
  const full=cur.length>=5&&cur.every(l=>G.isTop(l,1));
  if(!full)r.s=want;
  r.k=3;r.ly1220=1;try{G.heroSync();}catch(e){}
}
setInterval(()=>{try{robeFix();}catch(e){}},900);

// ---------- 七、经验加成：12-20 02:17 作者改为每人只算自己兵器上的（见 r1219jy/jy.js 第二节），不再全队合计、不再有 300% 上限；悟性另算全队 ----------
function partyJy(){const J=window.R1219JY;return J?J.pct('hero'):0;}   // 兼容旧调用：只返回叶孤星本人的

// ---------- 八、新宝石：十种 × 炼气/凝丹/引魂各三级（1～9 级），经验宝石照旧（1～5 级，只镶兵器）----------
const GEMS={   // [名, 加哪一条, 可镶部位, 九级的数, 图标前缀]
  zat:['攻击',  'atkF',  ['weapon','wrist','acc'],[2,3,4,6,8,10,13,16,20]],
  zap:['攻击%', 'atkP',  ['weapon','wrist','acc'],[1,2,3,4,5,6,7,8,10]],
  zpt:['穿透',  'penFlat',['weapon','wrist','acc'],[1,1,2,2,3,3,4,4,5]],
  zxx:['吸血%', 'xx',    ['weapon','wrist','acc'],[1,1,2,2,3,3,4,4,5]],
  zcr:['暴击',  'crit',  ['weapon','wrist','acc'],[1,1,2,2,3,3,4,4,5]],
  zcd:['暴击增伤','cd',  ['weapon','wrist','acc'],[2,3,4,5,6,8,9,11,13]],
  zhl:['治疗',  'heal',  ['weapon','acc'],[2,3,4,5,6,8,9,11,13]],
  zdf:['防御%', 'defP',  ['armor','wrist','shoe'],[1,2,3,4,5,6,7,8,10]],
  zhp:['气血%', 'hpP',   ['armor','wrist','shoe'],[1,2,3,4,5,6,7,8,10]],
  zsp:['身法',  'spdF',  ['shoe'],[1,1,2,2,3,3,4,5,6]]};
const GNAME={zat:'攻击石',zap:'锐金石',zpt:'破甲石',zxx:'噬血石',zcr:'暴击石',zcd:'裂魂石',zhl:'回春石',zdf:'磐岩石',zhp:'长生石',zsp:'疾风石'};
const SLOTCN={weapon:'兵器',wrist:'护腕',armor:'衣甲',shoe:'鞋履',acc:'饰品'};
const LVN=n=>RN[1+Math.floor((n-1)/3)]+'一二三'[(n-1)%3];
const LVS=n=>RN[1+Math.floor((n-1)/3)][0]+'一二三'[(n-1)%3];
const tokEl=t=>String(t||'').replace(/\d+$/,''),tokLv=t=>+((/(\d+)$/.exec(String(t||''))||[])[1]||1);
const isZ=t=>!!GEMS[tokEl(t)]&&!String(t).startsWith('m:');
const gid=(k,n)=>CR.gemId(k,n);
const MERGE_FEE=n=>100*n*n;
for(const k in GEMS)for(let n=1;n<=9;n++){const q=GEMS[k],v=q[3][n-1];
  ITEM_DB[gid(k,n)]=Object.assign(ITEM_DB[gid(k,n)]||{},{name:GNAME[k]+'·'+LVN(n),gem:k,glv:n,r1220:1,price:n===1?300:0,sell:60*n*n,rare:n>=7?1:0,cat:'宝石',
    desc:q[0]+'宝石。镶进'+q[2].map(s=>SLOTCN[s]).join('、')+'的孔里：「'+CR.subText(q[1],v).replace('会心','暴击')+'」。'+RN[1+Math.floor((n-1)/3)]+'境宝石，境界越高的宝石加得越多。'+(n<9?'两颗一样的可在剑炉「宝石合成」页合成高一级（灵石 '+MERGE_FEE(n)+'）'+((n%3===0)?'，合进下一境要先到'+RN[2+Math.floor((n-1)/3)]+'境':'')+'。':'已是最高一级。')});}
const GEM={
  isZ,
  line(tok){if(!isZ(tok))return null;const q=GEMS[tokEl(tok)];return [q[1],q[3][Math.min(9,tokLv(tok))-1]];},
  block(tok,slot){if(!isZ(tok))return null;const q=GEMS[tokEl(tok)];if(!slot)return '';return q[2].includes(slot)?'':q[0]+'宝石只能镶在'+q[2].map(s=>SLOTCN[s]).join('、')+'上';},
  text(tok){const l=GEM.line(tok);return l?LVS(Math.min(9,tokLv(tok)))+' '+CR.subText(l[0],l[1],true).replace('会心','暴击'):'';},
  short(tok){return GNAME[tokEl(tok)]||'宝石';},
  inv(out,slot,showBlocked,have){for(const k in GEMS)for(let n=9;n>=1;n--){const g=gid(k,n),c=have(g);if(c>0){const bl=!!GEM.block(k+n,slot);if(bl&&!showBlocked)continue;out.push({gid:g,el:k,lv:n,n:c,tok:k+n,blocked:bl,z9:1});}}},
  merge(cur){
    const n=cur.lv;if(n>=9)return '已是最高一级';
    if(cur.n<2)return '要两颗一样的才能合';
    if(n%3===0&&realm()<2+Math.floor((n-1)/3))return '先到'+RN[2+Math.floor((n-1)/3)]+'境才能合进下一境';
    if((H().gold||0)<MERGE_FEE(n))return '灵石不够（要 '+MERGE_FEE(n)+'）';
    return '';},
  doMerge(cur){const why=GEM.merge(cur);if(why)return {err:why};CR.take(cur.gid,2);H().gold-=MERGE_FEE(cur.lv);const up=gid(cur.el,cur.lv+1);addItem(up,1);return {id:up};},
  GEMS,gid,MERGE_FEE};
// 图标（Codex R916）：r1220jl/gem/<种类><级>.webp；经验宝石 jy1～jy5
const ICON={};
function icon(id){
  const it=ITEM_DB[id];if(!it||!it.gem)return null;
  let n=null;if(GEMS[it.gem])n=it.gem+it.glv;else if(it.gem==='jy')n='jy'+(it.glv||1);
  if(!n)return null;let im=ICON[n];if(!im){im=ICON[n]=new Image();im.src='r1220jl/gem/'+n+'.webp?v=1';try{window.IMG_GUARD&&IMG_GUARD.bump(im);}catch(e){}}
  return im.complete&&im.naturalWidth?im:null;
}
if(typeof itemIcon==='function')itemIcon=(orig=>function(id,x,y,r){const im=icon(id);if(!im)return orig.apply(this,arguments);ctx.drawImage(im,x-r*1.1,y-r*1.1,r*2.2,r*2.2);})(itemIcon);
try{if(window.R815){const i0=R815.inlay,m0=R815.mini;
  R815.inlay=function(id,tok,x,y,r){const im=icon(id);if(im){ctx.drawImage(im,x-r*1.1,y-r*1.1,r*2.2,r*2.2);return;}return i0.apply(this,arguments);};
  R815.mini=function(id,tok,x,y,r){const im=icon(id);if(im){ctx.drawImage(im,x-r*1.2,y-r*1.2,r*2.4,r*2.4);return true;}return m0.apply(this,arguments);};}}catch(e){}
try{const ob=window.R370_ICON;if(ob)window.R370_ICON=function(id){return icon(id)||ob.apply(this,arguments);};}catch(e){}
// 一级的放进卖淬灵砂的铺子（王铁匠）
try{for(const m of Object.keys(TMAPS))for(const n of (TMAPS[m].npcs||[]))if(Array.isArray(n.shop)&&n.shop.includes('q_sha'))for(const k of Object.keys(GEMS).reverse()){const id=gid(k,1);if(!n.shop.includes(id))n.shop.push(id);}}catch(e){}

// ---------- 九、特殊属性石只能贴到同类部位 ----------
function stoneSlotErr(k,slot){if(!isSpecial(k))return '';if(POOL_W.includes(k)&&slot!=='weapon')return CNK(k)+'只能转移到兵器上';if(POOL_A.includes(k)&&slot!=='acc')return CNK(k)+'只能转移到饰品上';return '';}
// 剥离强化领悟的特殊属性（剥灵砂 ×1 + 灵石），返还一颗同值属性石
function stripLearn(id){
  const r=G.recOf(id);if(!r||!r.refine841)return {err:'这件没有领悟的特殊属性'};
  if(((H().bag||{}).f_bolingsha||0)<1)return {err:'需要一颗剥灵砂'};
  const fee=G.tierOfId(id)>=2?300:120;if((H().gold||0)<fee)return {err:'灵石不够（要 '+fee+'）'};
  const ln=r.refine841;CR.take('f_bolingsha',1);H().gold-=fee;delete r.refine841;
  try{window.R835.giveStone(ln,G.tierOfId(id));}catch(e){}
  try{G.heroSync();}catch(e){}
  return {ln,fee};
}

// ---------- 十、剑炉「宝石合成」页（12-20 02:17 作者）：两颗 N 级 → 一颗 N+1 级 ----------
//   普通宝石（十种 × 炼气/凝丹/引魂，1～9 级，合进下一境要先到那一境）和经验宝石（1～5 级，不垫料）都在这里合。
//   乌木描金：外框 / 按钮沿用 forge_a（Codex R880d 切图）+ r1220jl/kit 乌木件；点一颗宝石，右边看详情和合成预览。
// 宝石图鉴的「曾获得」：S.flags.gemSeen[物品 id]=1。到手（addItem）就记；老存档按行囊里的和装备上镶着的补登记（每 3 秒对一次账）。
const SEEN=()=>{const f=F();return f.gemSeen||(f.gemSeen={});};
const isGemId=id=>{const it=ITEM_DB[id];return !!(it&&((GEMS[it.gem]&&it.r1220)||(it.gem==='jy'&&/^g_jy\d?$/.test(id))));};
function seenSync(){try{const h=H();if(!h)return;const s0=SEEN();
  for(const id in (h.bag||{}))if(h.bag[id]>0&&!s0[id]&&isGemId(id))s0[id]=1;
  for(const a of Object.values(h.gems||{}))for(const t of (a||[])){if(!t||String(t).startsWith('m:'))continue;const id=gid(tokEl(t),tokLv(t));if(!s0[id]&&isGemId(id))s0[id]=1;}}catch(e){}}
if(typeof addItem==='function')addItem=(orig=>function(id){const r=orig.apply(this,arguments);try{if(isGemId(id))SEEN()[id]=1;}catch(e){}return r;})(addItem);
setInterval(seenSync,3000);
const GM=(()=>{
  const K=window.R394&&R394.K,F1=window.R1220F;if(!K||!F1||!window.R386_KIT)return null;
  const {D,KAI,BR,NUM,inR}=R386_KIT,UI=K.UI,{tx,plateBtn,frame,art}=F1;
  const have=id=>((H().bag||{})[id]||0);
  const JYN='一二三四五';
  const jyId=n=>CR.gemId('jy',n),JYFEE=n=>100*n;
  // 行囊里的：经验宝石在前（高级在前），普通宝石按种类、等级
  function stacks(){const out=[];
    for(let n=5;n>=1;n--){const id=jyId(n),c=have(id);if(c>0&&ITEM_DB[id])out.push({gid:id,el:'jy',lv:n,n:c,jy:1});}
    for(const k in GEMS)for(let n=9;n>=1;n--){const id=gid(k,n),c=have(id);if(c>0)out.push({gid:id,el:k,lv:n,n:c,z9:1});}
    return out;}
  function why(q){
    if(!q)return '先点一颗宝石';
    if(q.jy){if(q.lv>=5)return '已是最高一级';if(q.n<2)return '要两颗一样的才能合';if((H().gold||0)<JYFEE(q.lv))return '灵石不够（要 '+JYFEE(q.lv)+'）';return '';}
    return GEM.merge(q);}
  const fee=q=>q.jy?JYFEE(q.lv):MERGE_FEE(q.lv);
  const upId=q=>q.jy?jyId(q.lv+1):gid(q.el,q.lv+1);
  function merge1(q){
    const w=why(q);if(w)return {err:w};
    if(q.jy){CR.take(q.gid,2);H().gold-=JYFEE(q.lv);const up=jyId(q.lv+1);addItem(up,1);return {id:up};}
    return GEM.doMerge(q);}
  const effText=(id)=>{const it=ITEM_DB[id];if(!it)return '';if(it.gem==='jy')return '经验加成 +'+G.JY_V[(it.glv||1)-1]+'%';const l=GEM.line(it.gem+it.glv);return l?CR.subText(l[0],l[1],true).replace('会心','暴击'):'';};
  const nameOf=q=>q.jy?'经验宝石':GNAME[q.el];
  const lvOf=q=>q.jy?JYN[q.lv-1]+'级':LVN(q.lv);
  // 版面
  const LP={x:46,y:112,w:720,h:586},RP={x:782,y:112,w:452,h:586};
  const cR=i=>({x:LP.x+22+(i%4)*170,y:LP.y+70+Math.floor(i/4)*92,w:160,h:84}),PER=20;
  const PG={prev:{x:LP.x+LP.w-236,y:LP.y+14,w:100,h:40},next:{x:LP.x+LP.w-124,y:LP.y+14,w:100,h:40}};
  const B_ONE={x:RP.x+30,y:RP.y+500,w:186,h:60},B_ALL={x:RP.x+236,y:RP.y+500,w:186,h:60};
  const KITS=['panel_well_9','panel_detail_9','card_n_9','card_s_9','card_d_9','button_n','button_p','button_d'];
  function swap(){const K0=R386_KIT.KIT,sv={};if(!K0)return sv;for(const n of KITS){const im=art(n,'r1220jl/kit/');if(im&&K0[n]){sv[n]=K0[n];K0[n]=im;}}return sv;}
  function wrapT(s,x,y,w,z,col,lh,maxL){ctx.save();ctx.font='500 '+z+'px '+KAI();const L=[];let t='';for(const ch of String(s)){if(ctx.measureText(t+ch).width>w&&!/[，。、；：！？」）%]/.test(ch)){L.push(t);t=ch;}else t+=ch;}if(t)L.push(t);ctx.restore();
    L.slice(0,maxL||99).forEach((l,i)=>tx(l,x,y+i*lh,z,col,'left',KAI(),null,500));return Math.min(L.length,maxL||99);}
  const st=()=>(UI.gm1220=UI.gm1220||{p:0,sel:null,fx:null});
  function cur(list){const g=st();return list.find(q=>q.gid===g.sel)||null;}
  function drawBag(now){
    frame('plain');const sv=swap();
    try{
      const g=st(),list=stacks(),np=Math.max(1,Math.ceil(list.length/PER));g.p=Math.min(g.p,np-1);
      let q=cur(list);if(!q&&g.sel&&!have(g.sel))g.sel=null;
      D('panel_well_9',LP.x,LP.y,LP.w,LP.h);D('panel_detail_9',RP.x,RP.y,RP.w,RP.h);
      tx('行囊宝石',LP.x+28,LP.y+34,26,'#f0c97a','left',BR(),null,400);
      tx('两颗同级合一颗高一级',LP.x+150,LP.y+36,15,'#bfae8c','left',KAI(),null,500);
      if(np>1){plateBtn(PG.prev,'上一页','s',g.p>0);plateBtn(PG.next,'下一页','s',g.p<np-1);tx((g.p+1)+' / '+np,PG.prev.x-14,PG.prev.y+20,15,'#bfae8c','right',NUM(),null,600);}
      if(!list.length){tx('行囊里没有宝石。',LP.x+LP.w/2,LP.y+260,20,'#9a8f7a','center',KAI(),null,600);
        wrapT('普通宝石：王铁匠铺子有一级的卖，首领、宝箱也会出。经验宝石极难得：绛蘅、悬赏榜大悬赏、万妖塔一层宝箱各一颗五级，少数藏得深的宝箱里有低级的，日常小悬赏偶尔给一颗一级，星辰宝库可换一级、二级。',LP.x+90,LP.y+300,LP.w-180,16,'#8f8270',26);}
      list.slice(g.p*PER,g.p*PER+PER).forEach((s,i)=>{const r=cR(i),on=g.sel===s.gid,can=!why(s);
        D(on?'card_s_9':'card_n_9',r.x,r.y,r.w,r.h);
        try{itemIcon(s.gid,r.x+38,r.y+r.h/2,24);}catch(e){}
        tx(nameOf(s),r.x+70,r.y+24,17,s.jy?'#f2c14e':'#f3e2c0','left',KAI(),r.w-76,700);
        tx(lvOf(s),r.x+70,r.y+48,15,'#cdbb98','left',KAI(),60,600);
        tx('×'+s.n,r.x+r.w-12,r.y+48,16,s.n>=2?'#9fe0a0':'#bfae8c','right',NUM(),null,700);
        if(can){ctx.save();ctx.fillStyle='rgba(240,201,122,.9)';ctx.beginPath();ctx.arc(r.x+r.w-14,r.y+16,4,0,7);ctx.fill();ctx.restore();}
        tx(effText(s.gid).replace('经验加成 ','经验 '),r.x+70,r.y+70,13,'#9fe0a0','left',KAI(),r.w-78,500);});
      // ---- 右：详情 + 合成预览 ----
      if(!q){tx('宝石详情',RP.x+RP.w/2,RP.y+44,26,'#f0c97a','center',BR(),null,400);
        wrapT('点左边一颗宝石，这里看它的详情。两颗一样的合成一颗高一级的：普通宝石 1～9 级（炼气一～三、凝丹一～三、引魂一～三，合进下一境要先到那一境），经验宝石 1～5 级。金点＝现在就能合。',RP.x+34,RP.y+96,RP.w-68,16,'#cdbb98',28);}
      else{const it=ITEM_DB[q.gid];
        tx(it.name,RP.x+RP.w/2,RP.y+44,24,q.jy?'#f2c14e':'#f0c97a','center',BR(),RP.w-40,400);
        try{itemIcon(q.gid,RP.x+76,RP.y+122,40);}catch(e){}
        tx(effText(q.gid),RP.x+136,RP.y+104,19,'#9fe0a0','left',KAI(),RP.w-160,700);
        tx('持有 ×'+q.n,RP.x+136,RP.y+136,16,'#cdbb98','left',KAI(),null,600);
        wrapT(it.desc||'',RP.x+34,RP.y+182,RP.w-68,15,'#e4d3b0',21,6);
        let y=RP.y+296;ctx.save();ctx.fillStyle='rgba(190,150,92,.4)';ctx.fillRect(RP.x+30,y,RP.w-60,1);ctx.restore();y+=34;
        const top=q.jy?q.lv>=5:q.lv>=9;
        if(top)tx('已是最高一级，不能再合。',RP.x+RP.w/2,y+40,18,'#cdbb98','center',KAI(),null,600);
        else{const up=upId(q);
          tx('合成预览',RP.x+34,y,18,'#f0c97a','left',KAI(),null,700);
          const cy=y+58;try{itemIcon(q.gid,RP.x+70,cy,24);itemIcon(q.gid,RP.x+126,cy,24);}catch(e){}
          tx('＋',RP.x+98,cy,18,'#cdbb98','center',KAI(),null,700);tx('→',RP.x+176,cy,24,'#f0c97a','center',KAI(),null,700);
          try{itemIcon(up,RP.x+226,cy,30);}catch(e){}
          tx(ITEM_DB[up]?ITEM_DB[up].name:'',RP.x+268,cy-12,15,'#f3e2c0','left',KAI(),RP.w-290,700);
          tx(effText(up),RP.x+268,cy+14,15,'#9fe0a0','left',KAI(),RP.w-290,600);
          const w=why(q);
          tx('灵石 '+fee(q)+'（持有 '+(H().gold||0)+'）',RP.x+34,cy+52,16,(H().gold||0)>=fee(q)?'#cdbb98':'#ff8a72','left',KAI(),null,600);
          if(w)tx(w,RP.x+34,cy+78,16,'#ff8a72','left',KAI(),RP.w-68,600);
          const nAll=Math.floor(q.n/2);
          plateBtn(B_ONE,K.armed('gm1')?'再点一次 · 合成':'合成一颗',K.armed('gm1')?'hi':'hi',!w);
          plateBtn(B_ALL,K.armed('gmA')?'再点 · 全部合成':'全部合成'+(nAll>1?' ×'+nAll:''),'m',!w&&nAll>=1);}}
      if(g.fx){const t=now-g.fx.t;if(t<700){const k=t/700;ctx.save();ctx.globalCompositeOperation='lighter';const gr=ctx.createRadialGradient(g.fx.x,g.fx.y,4,g.fx.x,g.fx.y,120*(.4+.8*k));gr.addColorStop(0,'rgba(255,216,120,'+(.8*(1-k))+')');gr.addColorStop(1,'rgba(255,216,120,0)');ctx.fillStyle=gr;ctx.fillRect(g.fx.x-160,g.fx.y-160,320,320);ctx.restore();}else g.fx=null;}
      if(K.saying(now)){ctx.save();ctx.font='600 16px '+KAI();const w=Math.min(1180,ctx.measureText(K.smith()+'：'+UI.say).width+40);ctx.fillStyle='rgba(12,7,3,.88)';ctx.fillRect(640-w/2,684,w,32);ctx.restore();tx(K.smith()+'：'+UI.say,640,700,16,'#f0c97a','center',KAI(),1160);}
    }finally{const K0=R386_KIT.KIT;for(const n in sv)K0[n]=sv[n];}
  }
  function tapBag(tp){
    const g=st(),list=stacks(),np=Math.max(1,Math.ceil(list.length/PER));
    if(np>1&&inR(tp,PG.prev)){if(g.p>0){g.p--;K.snd('ui_click');}return;}
    if(np>1&&inR(tp,PG.next)){if(g.p<np-1){g.p++;K.snd('ui_click');}return;}
    const page=list.slice(g.p*PER,g.p*PER+PER);
    for(let i=0;i<page.length;i++)if(inR(tp,cR(i))){if(g.sel!==page[i].gid){g.sel=page[i].gid;UI.arm=null;UI.say='';K.snd('ui_click');}return;}
    const q=cur(list);if(!q)return;
    const one=inR(tp,B_ONE),all=inR(tp,B_ALL);if(!one&&!all)return;
    const w=why(q);if(w){K.speak(w+'。');K.snd('ui_cancel');return;}
    const key=one?'gm1':'gmA';
    if(!K.armed(key)){UI.arm={k:key,t:performance.now()};K.snd('ui_click');return;}
    UI.arm=null;let made=0,last=null,r;
    do{const qq=stacks().find(s=>s.gid===q.gid);if(!qq||why(qq))break;r=merge1(qq);if(r.err)break;made++;last=r.id;}while(all);
    if(!made){K.speak((r&&r.err)||'没合成。');K.snd('ui_cancel');return;}
    g.sel=have(q.gid)>=1?q.gid:last;
    g.fx={x:RP.x+226,y:RP.y+400,t:performance.now()};
    try{K.burst(RP.x+226,RP.y+400,q.jy?'jin':'jin',.9);}catch(e){}
    K.snd('ui_confirm');try{playSnd('jingle_levelup',.4);}catch(e){}
    K.speak('两颗并作一颗：「'+ITEM_DB[last].name+'」'+(made>1?' ×'+made:'')+'。');
  }
  // ---- 宝石图鉴（12-20 作者：「出一个宝石图鉴，没出的宝石就说待探索，玩家就知道有什么宝石」）----
  //   十种宝石 × 炼气 / 凝丹 / 引魂各三级 + 经验宝石一～五级；得到过的（存档 S.flags.gemSeen）显示图标、名字、效果，没得到过的是暗影「待探索」。点格子右边看详情。
  const TG={x:LP.x+326,y:LP.y+14,w:104,h:40};
  const RT=['炼气境','凝丹境','引魂境','经验宝石'];
  const atTab=i=>({x:LP.x+24+i*126,y:LP.y+66,w:118,h:40});
  const atCell=(r,c)=>({x:LP.x+122+c*196,y:LP.y+118+r*46,w:188,h:42});
  function atRows(p){if(p<3)return Object.keys(GEMS).map(k=>({label:GNAME[k],sub:GEMS[k][0],ids:[1,2,3].map(j=>gid(k,p*3+j))}));
    return [{label:'经验宝石',sub:'修为',ids:[1,2,3].map(jyId)},{label:'',sub:'',ids:[4,5].map(jyId)}];}
  const ALL=()=>{const o=[];for(let p=0;p<4;p++)for(const r of atRows(p))o.push(...r.ids);return o.filter(id=>ITEM_DB[id]);};
  const lvName=id=>{const it=ITEM_DB[id]||{};return it.gem==='jy'?JYN[(it.glv||1)-1]+'级':LVN(it.glv||1);};
  const SIL={};
  function sil(id,x,y,r){let c=SIL[id];if(!c){const im=icon(id);if(im){c=document.createElement('canvas');c.width=c.height=96;const g2=c.getContext('2d');g2.drawImage(im,0,0,96,96);g2.globalCompositeOperation='source-in';g2.fillStyle='#5b4735';g2.fillRect(0,0,96,96);SIL[id]=c;}}
    ctx.save();if(c){ctx.globalAlpha*=.95;ctx.drawImage(c,x-r*1.1,y-r*1.1,r*2.2,r*2.2);}else{ctx.fillStyle='rgba(58,45,34,.9)';ctx.beginPath();ctx.arc(x,y,r*.8,0,7);ctx.fill();}ctx.restore();}
  function hint(id){const it=ITEM_DB[id]||{};
    if(it.gem==='jy')return '经验宝石极难得：绛蘅、悬赏榜大悬赏、万妖塔一层宝箱各一颗五级，少数藏得深的宝箱里有低级的，日常小悬赏偶尔给一颗一级，星辰宝库可换一级、二级。两颗同级可合成高一级。';
    const n=it.glv||1;return n===1?'王铁匠铺子有卖一级的；首领、宝箱也会出。':'两颗低一级的在剑炉合成，或在首领、宝箱、悬赏里碰碰运气。'+(n%3===1?'这是'+RN[1+Math.floor((n-1)/3)]+'境的宝石，合进这一境要先到'+RN[1+Math.floor((n-1)/3)]+'境。':'');}
  function drawAtlas(g,now){
    D('panel_well_9',LP.x,LP.y,LP.w,LP.h);D('panel_detail_9',RP.x,RP.y,RP.w,RP.h);
    const S0=SEEN(),all=ALL(),got=all.filter(id=>S0[id]).length;
    tx('宝石图鉴',LP.x+28,LP.y+34,26,'#f0c97a','left',BR(),null,400);
    tx('已探索 '+got+' / '+all.length,LP.x+160,LP.y+36,15,'#bfae8c','left',KAI(),null,500);
    RT.forEach((t,i)=>plateBtn(atTab(i),t,i===g.ap?'hi':'s',true));
    atRows(g.ap).forEach((row,ri)=>{const y=atCell(ri,0).y;
      if(row.label){tx(row.label,LP.x+28,y+14,16,'#f3e2c0','left',KAI(),92,700);tx(row.sub,LP.x+28,y+32,12,'#9a8f7a','left',KAI(),92,500);}
      row.ids.forEach((id,ci)=>{if(!ITEM_DB[id])return;const r=atCell(ri,ci),seen=!!S0[id],on=g.asel===id;
        D(on?'card_s_9':'card_n_9',r.x,r.y,r.w,r.h);
        if(seen){try{itemIcon(id,r.x+24,r.y+r.h/2,15);}catch(e){}
          tx(lvName(id),r.x+48,r.y+14,14,'#f3e2c0','left',KAI(),r.w-54,700);
          tx(effText(id).replace('经验加成 ','经验 '),r.x+48,r.y+31,13,'#9fe0a0','left',KAI(),r.w-54,500);
          const n=have(id);if(n)tx('×'+n,r.x+r.w-10,r.y+14,13,'#cdbb98','right',NUM(),null,600);}
        else{sil(id,r.x+24,r.y+r.h/2,15);tx('待探索',r.x+48,r.y+r.h/2,15,'#7d7262','left',KAI(),null,600);}});});
    // 右：详情
    const id=g.asel;
    if(!id||!ITEM_DB[id]){tx('宝石图鉴',RP.x+RP.w/2,RP.y+44,26,'#f0c97a','center',BR(),null,400);
      wrapT('九州一共 '+all.length+' 种宝石：十种普通宝石，各分炼气、凝丹、引魂三境、每境三级；另有经验宝石一～五级。得到过的会记在这里——镶进装备、合成掉了也算。暗着的是还没见过的，写着「待探索」。点一格看详情。',RP.x+34,RP.y+96,RP.w-68,16,'#cdbb98',28);return;}
    const it=ITEM_DB[id],seen=!!S0[id];
    if(seen){tx(it.name,RP.x+RP.w/2,RP.y+44,24,it.gem==='jy'?'#f2c14e':'#f0c97a','center',BR(),RP.w-40,400);
      try{itemIcon(id,RP.x+76,RP.y+122,40);}catch(e){}
      tx(effText(id),RP.x+136,RP.y+104,19,'#9fe0a0','left',KAI(),RP.w-160,700);
      tx('持有 ×'+have(id),RP.x+136,RP.y+136,16,'#cdbb98','left',KAI(),null,600);
      wrapT(it.desc||'',RP.x+34,RP.y+190,RP.w-68,15,'#e4d3b0',22,10);}
    else{tx('待探索',RP.x+RP.w/2,RP.y+44,26,'#a89a82','center',BR(),null,400);
      sil(id,RP.x+76,RP.y+122,40);
      tx(it.name,RP.x+136,RP.y+104,18,'#a89a82','left',KAI(),RP.w-160,700);tx('尚未得到过',RP.x+136,RP.y+136,16,'#8a7d68','left',KAI(),null,600);
      wrapT(hint(id),RP.x+34,RP.y+190,RP.w-68,15,'#bfae8c',22,8);}
  }
  function tapAtlas(tp){const g=st();
    for(let i=0;i<RT.length;i++)if(inR(tp,atTab(i))){if(g.ap!==i){g.ap=i;g.asel=null;K.snd('ui_click');}return;}
    const rows=atRows(g.ap);for(let ri=0;ri<rows.length;ri++)for(let ci=0;ci<rows[ri].ids.length;ci++){const id=rows[ri].ids[ci];if(ITEM_DB[id]&&inR(tp,atCell(ri,ci))){g.asel=id;K.snd('ui_click');return;}}}
  function draw(now){const g=st();seenSync();
    if(!g.atlas)drawBag(now);
    else{frame('plain');const sv=swap();try{drawAtlas(g,now);
      if(K.saying(now)){ctx.save();ctx.font='600 16px '+KAI();const w=Math.min(1180,ctx.measureText(K.smith()+'：'+UI.say).width+40);ctx.fillStyle='rgba(12,7,3,.88)';ctx.fillRect(640-w/2,684,w,32);ctx.restore();tx(K.smith()+'：'+UI.say,640,700,16,'#f0c97a','center',KAI(),1160);}
    }finally{const K0=R386_KIT.KIT;for(const n in sv)K0[n]=sv[n];}}
    plateBtn(TG,g.atlas?'返回合成':'宝石图鉴','s',true);}
  function tap(tp){const g=st();
    if(inR(tp,TG)){g.atlas=!g.atlas;if(g.atlas&&g.ap==null)g.ap=0;K.snd('ui_click');return;}
    if(g.atlas)tapAtlas(tp);else tapBag(tp);}
  K.TABS.push('宝石合成');K.TABK.push('xiangqian');K.DRAW.push(draw);K.TAP.push(tap);
  return {stacks,why,merge1,draw,tap,LP,RP,cR,B_ONE,B_ALL,PG,idx:K.TABS.length-1,TG,atTab,atCell,atRows,ALL,seenSync,nameOf,lvOf,effText,upId,fee,st};   // st / nameOf…：给 r1220jl/forge_b.js 新版式读
})();

window.R1220ATTR={UP67,CAP67,SPECIAL,POOL_W,POOL_A,JUNK,NORMAL,isSpecial,clean,cleanPools,plus5,learn5,p5Text,p5Preview,poolText,refModel,talentOf,talentModel,talentOn,maxLv,isXian,XIAN7,realm,stoneSlotErr,stripLearn,canUp,setLv,RATE67,COST67,SAND67};
window.R1220GEM=GEM;
window.R1220GM=GM;
window.R1220JL={partyJy,robeFix,ROBE_LINES,robeLines,realm,lyHeal,dayHeal,nightPen};
})();
