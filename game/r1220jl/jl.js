// R1220JL · 剑炉仙器（作者 12-20 00:25～00:50 定）：属性池重排、特殊属性只靠强化 +5 领悟、+5 部位规则、仙器 +7 与仙器天赋、
//   新宝石体系（十种 × 境界三级）、先机新规则、冰/雷/风「废物属性」、流云仙衣起手完美、经验加成按各人兵器合计。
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
const maxLv=id=>isXian(id)?7:5;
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
    preview:p5Preview(id,saved),line2:done?(p5Text(id)||(line?'':'未领悟特殊属性'))+(mx>5&&lv<7?'　（仙器可强化到 +7，+7 激活仙器天赋）':''):'到 +5：'+p5Preview(id,saved)};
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
const RATE67={5:.5,6:.35},COST67={5:8,6:10},SAND67={5:6,6:8};
function canUp(id){return XIAN7[id]&&G.refLv(id)>=5&&G.refLv(id)<7;}
if(K){
  const T_REF=K.TABS.indexOf('强化'),{D,T,C,KAI,NUM,inR}=R386_KIT,UI=K.UI,GD=K.GD;
  const SAND='f_bolingsha',have=id=>((H().bag||{})[id]||0);
  const d0=K.DRAW[T_REF],t0=K.TAP[T_REF];
  K.DRAW[T_REF]=function(now){
    const r=d0.apply(this,arguments);
    try{const sel=UI.gsel&&ITEM_DB[UI.gsel]?UI.gsel:null;
      if(sel&&!UI.mv&&XIAN7[sel]&&G.refLv(sel)>=5){
        const l=G.refLv(sel),y1=GD.y+150,x=GD.x+24,w=GD.w-48;
        ctx.save();const gr=ctx.createLinearGradient(0,GD.y+128,0,GD.y+GD.h);gr.addColorStop(0,'#211710');gr.addColorStop(1,'#17100b');ctx.fillStyle=gr;ctx.fillRect(GD.x+8,GD.y+126,GD.w-16,GD.h-132);ctx.fillStyle='rgba(190,150,92,.45)';ctx.fillRect(GD.x+20,GD.y+128,GD.w-40,1);ctx.restore();
        T('仙器强化  +'+l+(l<7?'　→　+'+(l+1):'（已满）'),x+6,y1,24,C.gold2,KAI(),700);
        const tl=talentModel(sel),line=G.refSpecial(sel);
        let y=y1+40;
        const pt=p5Text(sel);if(pt){T(pt,x+6,y,18,C.green,KAI(),600);y+=30;}
        if(line){T('强化特殊属性　'+CR.lineText(line),x+6,y,18,'#ffd75a',KAI(),700);y+=30;}
        if(tl&&tl.name&&!tl.func.includes('星纹')){T('仙器天赋 · '+tl.name+(tl.on?'（已激活）':'（+7 激活）'),x+6,y,19,tl.on?'#ffd75a':'#9a8f7a',KAI(),700);y+=26;
          ctx.font='500 15px '+KAI();const words=tl.text;let s='',yy=y;for(const ch of words){if(ctx.measureText(s+ch).width>w-20){T(s,x+6,yy,15,tl.on?C.text:'#8d8576',KAI(),500);yy+=22;s=ch;}else s+=ch;}if(s)T(s,x+6,yy,15,tl.on?C.text:'#8d8576',KAI(),500);y=yy+30;}
        if(tl&&tl.func){ctx.font='500 15px '+KAI();let s2='',yy=y;for(const ch of tl.func){if(ctx.measureText(s2+ch).width>w-20){T(s2,x+6,yy,15,'#cdbb98',KAI(),500);yy+=22;s2=ch;}else s2+=ch;}if(s2)T(s2,x+6,yy,15,'#cdbb98',KAI(),500);y=yy+30;}
        if(l<7){const n=COST67[l],sd=SAND67[l],m=K.quenchOf?K.quenchOf(sel):'q_sha',hv=have(m);
          T('要用的料　'+(ITEM_DB[m]?ITEM_DB[m].name:'淬灵')+' ×'+n+'（持有 '+hv+'）　剥灵砂 ×'+sd+'（持有 '+have(SAND)+'）',x+6,y,16,hv>=n&&have(SAND)>=sd?C.green:C.red,KAI(),600);y+=28;
          T('成功率 '+Math.round(RATE67[l]*100)+'% · 失败只耗料，不降级',x+6,y,17,C.gold2,KAI(),700);
          const ok=hv>=n&&have(SAND)>=sd,lb=!ok?'料不够':K.armed('x67')?'再点一次 · 下锤':'强化 +'+(l+1);if(window.R1220F)R1220F.plateBtn(K.B_REF,lb,ok?'hi':'m',ok);else K.btn(K.B_REF,lb,!ok?'d':K.armed('x67')?'p':'n',18);}
        if(K.saying(now))T(K.smith()+'：'+UI.say,GD.x+30,GD.y+GD.h-100,16,C.gold2);
      }}catch(e){console.warn('R1220 ref67',e);}
    return r;};
  K.TAP[T_REF]=function(tp){
    try{const sel=UI.gsel&&ITEM_DB[UI.gsel]?UI.gsel:null;
      if(sel&&!UI.mv&&XIAN7[sel]&&G.refLv(sel)>=5&&(inR(tp,K.B_REF)||inR(tp,K.B_MOVE))){
        const l=G.refLv(sel);if(l>=7||!inR(tp,K.B_REF))return;
        const n=COST67[l],sd=SAND67[l],m=K.quenchOf?K.quenchOf(sel):'q_sha';
        if(have(m)<n||have(SAND)<sd){K.speak('料不够：'+(ITEM_DB[m]?ITEM_DB[m].name:'淬灵')+' ×'+n+'、剥灵砂 ×'+sd+'。');K.snd('ui_cancel');return;}
        if(!K.armed('x67')){UI.arm={k:'x67',t:performance.now()};K.snd('ui_click');return;}
        UI.arm=null;CR.take(m,n);CR.take(SAND,sd);
        if(Math.random()<RATE67[l]){setLv(sel,l+1);K.burst(GD.x+66,GD.y+70,WX5.GEAR[sel]||'jin',1.2);try{S.flash=.22;S.flashColor='#ffe9b8';playSnd('jingle_levelup',.45);}catch(e){}
          K.speak('+'+(l+1)+' 成功。'+(l+1===7&&talentOf(sel)?'仙器天赋「'+talentOf(sel).name+'」激活了。':''));}
        else{K.snd('ui_cancel');K.speak('火候差了一点，没成——料耗掉了，等级没掉。');}
        return;}
    }catch(e){console.warn('R1220 tap67',e);}
    return t0.apply(this,arguments);};
}
// +6/+7 只记等级，不再加主属性（主属性的强化加成到 +5 为止），+7 激活天赋
function setLv(id,l){const R=(H().refine=H().refine||{});R[id]=l;try{G.heroSync();}catch(e){}}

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

// ---------- 七、经验加成：叶孤星和出战队友各自兵器上的经验加成合起来算（修为全队共用）；悟性另算全队 ----------
function partyJy(){
  const J=window.R1219JY;if(!J)return 0;
  const who=['hero'];try{const L=(S.lineup&&S.lineup.length?S.lineup:(S.party||[]).slice(0,2));for(const k of L)if(k&&!who.includes(k))who.push(k);}catch(e){}
  let t=0;for(const w of who)t+=J.ofItem(J.weaponOf(w)).total;
  return Math.min(300,t);
}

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
    desc:q[0]+'宝石。镶进'+q[2].map(s=>SLOTCN[s]).join('、')+'的孔里：「'+CR.subText(q[1],v).replace('会心','暴击')+'」。'+RN[1+Math.floor((n-1)/3)]+'境宝石，境界越高的宝石加得越多。'+(n<9?'两颗一样的可在剑炉「镶嵌」页合成高一级（灵石 '+MERGE_FEE(n)+'）'+((n%3===0)?'，合进下一境要先到'+RN[2+Math.floor((n-1)/3)]+'境':'')+'。':'已是最高一级。')});}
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

window.R1220ATTR={SPECIAL,POOL_W,POOL_A,JUNK,NORMAL,isSpecial,clean,cleanPools,plus5,learn5,p5Text,p5Preview,poolText,refModel,talentOf,talentModel,talentOn,maxLv,isXian,XIAN7,realm,stoneSlotErr,stripLearn,canUp,setLv};
window.R1220GEM=GEM;
window.R1220JL={partyJy,robeFix,ROBE_LINES,robeLines,realm,lyHeal,dayHeal,nightPen};
})();
