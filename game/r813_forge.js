// R813 · 剑炉。盘面只保存选择，开炉时重新校验卷轴、材料、位置、库存和灵石。
(() => {
  const G=window.GEARFUSE, CR=window.CRAFT, K=window.R394?.K;
  if (!G || !K || !CR) return;
  const {D,T,C,BR,KAI,inR}=R386_KIT, u=K.UI, MAT=CR.MAT, WX=WX5.WX, names=['五行','七星','八卦'];
  const methods=[
    {n:5,min:3},
    {n:7,min:5,floor:1,id:'f_qixing813',desc:'七星连珠，五行相生；星位合得越多，成器越好。'},
    {n:8,min:6,floor:4,id:'f_bagua813',desc:'八方运转，卦象自成，件件带卦；料越好越容易出成语装备，放入首领核心料有机会出专属套装。'}
  ];
  const known=i=>i===0 || !!S.flags?.[methods[i]?.id];
  const scroll=id=>methods.findIndex(m=>m.id && m.id===id);
  const floorName=i=>'万妖塔第'+'一二三四五六七八九'[methods[i].floor-1]+'层首领';
  for (const [i,m] of methods.entries()) if (i) {
    ITEM_DB[m.id]={name:names[i]+'打造法卷轴',book:true,cat:'炼器秘籍',price:0,sell:0,
      desc:floorName(i)+'掉落。右键或点「使用」学习。'+m.desc};
  }
  function award(n) {
    const m=methods.find(a=>a.floor===n);
    if (m===methods[1]) return;   // 作者 12-22：七星打造先拿掉（以后改去炼丹），卷轴不再掉
    if (!m || !m.id || !S.flags['tw_clear_'+n] || S.flags[m.id] || itemCount(m.id)) return;
    addItem(m.id,1);
    return m.id;
  }
  function restore() { for (const m of methods.slice(1)) award(m.floor); }
  const use=useItemOn,button=useBtn,icon=itemIcon,bookIcon=window.R370_ICON;
  useBtn=function(L) {
    const id=S.menu?.sel;
    if (scroll(id)<1 || !itemCount(id)) return button.apply(this,arguments);
    return window.R380_BOOK?.on ? {x:959,y:602,w:212,h:57} :
      {x:L.body.x+L.body.w-170,y:L.body.y+L.body.h-92,w:150,h:56};
  };
  useItemOn=function(id) {
    const i=scroll(id);
    if (i<1) return use.apply(this,arguments);
    if (!itemCount(id)) return;
    if (known(i)) return toast('已学会'+names[i]+'打造法');
    CR.take(id,1);
    S.flags[id]=1;
    if (S.menu) { S.menu.sel=null; S.menu.bagPage=Math.max(0,Math.min(S.menu.bagPage||0,bagPages()-1)); }
    playSnd('jingle_levelup',.45);
    toast('已学会「'+names[i]+'打造法」',3200);
    if(S.toast)Object.assign(S.toast,{inBag:true,t:220});
  };
  cv.addEventListener('contextmenu',e=>{
    if (S.menu?.tab!==2 || u.open || window.GEAR_TIP?.isOpen()) return;
    const p=toLogical(e), c=bagCells(menuLayout()).find(r=>inR(p,r));
    if (!c || scroll(c.id)<1) return;
    e.preventDefault(); e.stopImmediatePropagation(); useItemOn(c.id,'hero');
  },true);
  itemIcon=function(id,x,y,r) {
    const i=scroll(id);
    if(id==='m_xuantu813')return icon.call(this,'m_shike',x,y,r);
    if(i<1)return icon.apply(this,arguments);
    const im=R394.art('book');
    if(im)ctx.drawImage(im,x-r,y-r,2*r,2*r);
    else icon.call(this,'juan4',x,y,r);
    ctx.save();ctx.font='700 '+Math.max(11,Math.round(r*.65))+'px '+KAI();
    ctx.textAlign='center';ctx.textBaseline='middle';
    textOutline(i===1?'斗':'卦',x+r*.5,y+r*.48,i===1?'#94dcff':'#ffd27a','#13202c',3);
    ctx.restore();
  };
  if(bookIcon)window.R370_ICON=id=>scroll(id)>0?null:bookIcon(id);

  // R847 · 点位、判料、图示共用同一份五行顺序。
  const stars=['天枢','天璇','天玑','天权','玉衡','开阳','摇光'];
  const trigrams=Array.from('乾坤震巽坎离艮兑'),bits=[7,0,1,6,2,5,4,3];
  const needs=[[],['jin','shui','mu','huo','tu','jin','shui'],['jin','tu','mu','mu','shui','huo','tu','jin']];
  const hours='卯午酉戌子';
  // 作者 12-21：七星打造与时辰无关。盘面固定不转，结果只看材料。
  function hour(){ return 1; }
  const idOf=q=>typeof q==='string'?q:q?.id;
  const elOf=q=>MAT[idOf(q)]?.wx;
  const seven=[[-114,-78],[-116,26],[-16,18],[-14,-88],[81,-79],[129,8],[99,109]];
  const edges7=[[0,1],[1,2],[2,3],[3,0],[3,4],[4,5],[5,6]];
  const seat=(m,i)=>{
    // R948：七星 / 八卦盘换成 Codex 手绘底图，槽位照它给的坐标（1024 图，画成 BD 宽，中心 652,358）
    if(m===1){const [x,y]=Q7[i];return [652+(x-512)*BS,358+(y-512)*BS];}
    if(m===2){const [x,y]=Q8[i];return [652+(x-512)*BS,358+(y-512)*BS];}
    const [x,y]=K.slotXY(i);return [652+(x-652)*.94,360+(y-356)*.94];
  };
  const BD=430,BS=BD/1024;
  const Q7=[[172,537],[283,766],[496,701],[395,513],[511,329],[673,210],[834,347]];
  const Q8=[[512,154],[154,512],[765,765],[512,870],[765,259],[259,765],[870,512],[259,259]];   // 下标：乾坤震巽坎离艮兑
  const R948={};for(const k of ['qixing','bagua']){const im=new Image();im.src='r948/'+k+'.webp?v=1';try{window.IMG_GUARD&&IMG_GUARD.bump&&IMG_GUARD.bump(im)}catch(e){}R948[k]=im;}
  const at=(m,p)=>Array.from({length:methods[m].n},(_,i)=>i).find(i=>{
    const [x,y]=seat(m,i); return Math.hypot(x-p.x,y-p.y)<40;
  });
  function analyze(slots,opts){
    const m=opts.method,rule=methods[m],index=opts.part??0;
    const a={method:m,n:slots.filter(Boolean).length,ok:false,edges:[],ns:0,nk:0};
    const fail=why=>Object.assign(a,{why});
    if(![1,2].includes(m)||!known(m))return fail('尚未学会该打造法');
    if(!Number.isInteger(index)||!R847.slots[index])return fail('请选部位');
    if(slots.length>rule.n)return fail('阵盘已满');
    a.edges=m===1?edges7:[0,4,6,2,3,5,1,7].map((v,k,r)=>[v,r[(k+1)%8]]);   // 八卦按盘上相邻顺序连
    const ids=slots.filter(Boolean).map(idOf);
    if(ids.some(id=>!R847.accepts(id,index)))return fail('请使用所选部位的材料');
    // R852 · 七星最少 5 份、八卦最少 6 份即可开炉。空位按位置留空，不算相生，也不算阴阳。
    if(a.n<rule.min)return fail('至少 '+rule.min+' 份材料，还差 '+(rule.min-a.n)+' 份');
    const EMPTY={c:null,wx:null,g:0,yin:null};
    const mats=Array.from({length:rule.n},(_,i)=>slots[i]?MAT[idOf(slots[i])]:EMPTY),cl=mats.filter(v=>v.c);
    const plan=R847.affinity(m,index,m===1?hour():0,mats,needs[m]);
    const {slot,el,suit,rate,H,gain,fit,phase}=plan;
    const rare=mats.some(v=>v.g>=3),p2=cl.length?cl.filter(v=>v.g>=2).length/cl.length:0;
    const cands=R847.pool(slot,el,p2,rare,rate*100/Math.max(1,100-plan.setRate),H,suit.who);
    const fee=rare?CR.FEE[3]:Math.round((CR.FEE[1]+(CR.FEE[2]-CR.FEE[1])*p2)/10)*10;
    const pSock=.20+.1*Math.min(1,fit*2)+gain*(m===1?.02+.04*phase:.52)+(plan.lianzhu?.35:0)+(plan.bal===4?.1:0);   // 七星连珠、八卦四宫调和多开窍
    if(m===2){
      // 作者 12-22（卦象版）：有核心料 → 出套装，概率看配料里引魂料占几成（全是引魂料必出，全是凝丹料约三成）；
      //   不成 / 没核心 → 成语装备（档次看料的多数）。出哪一套：核心件数最多那套，1 份约六成、2 份约八成五。
      const isCore=id=>R847.sets.some(s=>s.core===id);
      const coreIds=ids.filter(isCore),others=ids.filter(id=>!isCore(id)).map(id=>MAT[id]);
      const n3=others.filter(v=>v.g>=3).length,n2=others.filter(v=>v.g>=2).length,frac=others.length?n3/others.length:1;
      let suit=null,bc=0;
      for(const s of plan.eligible){const c=coreIds.filter(id=>id===s.core).length;if(c>bc){bc=c;suit=s;}}
      const share=bc>=2?.85:.6,ne=plan.eligible.length;
      const weights=suit?plan.eligible.map(s=>s===suit?(ne>1?share*(ne-1)/(1-share):1):1):null;
      const cnt={};for(const v of mats)if(v.wx)cnt[v.wx]=(cnt[v.wx]||0)+1;
      const el=Object.keys(cnt).sort((x,y)=>cnt[y]-cnt[x])[0]||plan.el;
      // 作者 12-22：出套装看配料——引魂蓝框 1、引魂无框 .5、凝丹蓝框 .35、凝丹无框 .25、炼气 0（跨境界太远，绝不出套装）
      const SV=v=>v.g>=3?(v.q==='blue'?1:.5):v.g===2?(v.q==='blue'?.35:.25):0;
      const val=others.length?others.reduce((t,v)=>t+SV(v),0)/others.length:1;
      const allM=ids.map(id=>MAT[id]),RL=v=>Math.max(1,Math.min(3,v.g||1));
      const resRealm=Math.max(1,Math.min(3,Math.round(allM.reduce((t,v)=>t+RL(v),0)/allM.length)));   // 混放往中间靠：两件引魂核心 + 六件炼气 → 凝丹
      const good=allM.reduce((t,v)=>t+(v.q==='gold'?3:v.q==='blue'||RL(v)>resRealm?1:0),0);
      const idiomP=Math.min(1,1.2*good/allM.length),idiomTier=resRealm;
      const setP=suit?Math.min(1,val):0;
      return Object.assign(a,plan,{ok:true,kind:'mix',cands:[],rare:idiomTier===3,p2,tier:idiomTier,mats,
        suit,weights,setP,idiomTier,resRealm,idiomP,el,fee:(CR.FEE[idiomTier]||800)+600,pSub:CR.ROLL(H)[2],pSock});
    }
    return Object.assign(a,plan,{ok:true,kind:'mix',cands,rare,p2,tier:rare?3:p2>=.5?2:1,
      fee:fee+(m===1?400:600),pSub:CR.ROLL(H)[2],pSock});
  }
  const tab=i=>({x:514+140*i,y:119,w:136,h:40}),TABS=[[0,0],[1,2]];
  const opt=i=>({x:895+i*64,y:253,w:60,h:39});
  const page=i=>({x:1051+i*81,y:143,w:77,h:36});
  const cycle=i=>({x:900+i*244,y:312,w:64,h:38});
  const center=(s,y,size=16,color=C.sub,x=652)=>T(s,x,y,size,color,KAI(),600,'center');
  let hover;
  cv.addEventListener('pointermove',e=>{if(u.open&&u.tab===0)hover=toLogical(e);});
  cv.addEventListener('pointerleave',()=>hover=null);
  function reset(method=0){
    if(TUT)tutEnd(false);
    Object.assign(u,{method,slots:Array(methods[method].n).fill(null),part:0,guide:0,target:null,
      arm:null,say:'',res:null,mp:0,mf:0,rp:0});
    hover=null;
  }
  const options=()=>({method:u.method,part:u.part});
  function line(p,q,color,w) {
    ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(q[0],q[1]);ctx.strokeStyle=color;ctx.lineWidth=w;ctx.stroke();
  }
  function circle(x,y,r,color,fill){
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);
    if(fill){ctx.fillStyle=fill;ctx.fill();}
    ctx.strokeStyle=color;ctx.lineWidth=1.5;ctx.stroke();
  }
  // 作者 12-22：七星/八卦第一次打开时，在真盘面上自动演示一遍；右上「？」可再看。演示期间盘上是假料，不碰库存、不能开炉。
  let TUT=null;
  const pickMat=(el,yin)=>Object.keys(MAT).find(k=>MAT[k].wx===el&&(!yin||MAT[k].yin===yin)&&ITEM_DB[k])||Object.keys(MAT).find(k=>MAT[k].wx===el);
  const TUTS={
    1:[[3000,null,'七星打造法：七个星位各要一种五行，\n空格上淡淡的五行标记就是答案。'],
       [1100,0,'斗勺四星（天枢·天璇·天玑·天权）\n放对越多，白字（基础属性）越高'],[1100,1],[1100,2],[1500,3],
       [1100,4,'斗柄三星（玉衡·开阳·摇光）\n放对越多，副属性越多、越好'],[1100,5],[1600,6],
       [3600,null,'七星全合 → 七星连珠：多开孔、多一条词条。\n相邻两星五行相生，会亮起绿色箭头。'],
       [3200,null,'轮到你了：先点星位，再点下方材料放进去。\n右上「？」可以再看一遍。']],
    2:[[3600,null,'八卦打造法：料越好越容易出成语装备，件件带卦。\n放进首领核心料，才有机会出专属套装。'],
       [1700,[0,1],'右边图鉴给了每套的配方，照着放就行'],[1700,[4,5]],[1700,[2,3]],[2000,[6,7]],
       [3600,null,'身上装备凑到的卦越多越强：四卦起有属性，八卦归一最强。\n配料换一换，出的卦也不同——自己去摸索。'],
       [3200,null,'轮到你了：先点卦位，再点下方材料放进去。\n右上「？」可以再看一遍。']]};
  function tutStart(m){
    if(TUT)tutEnd(true);
    TUT={m,t0:performance.now(),save:u.slots,target:u.target,part:u.part};
    u.slots=Array(methods[m].n).fill(null);u.target=null;u.res=null;
  }
  function tutEnd(restore){
    if(!TUT)return;
    S.flags['f_tut813_'+(TUT.m===2?'2g':TUT.m)]=1;
    if(restore!==false){u.slots=TUT.save;u.target=TUT.target;}
    TUT=null;
  }
  function tutTick(){
    if(!TUT)return null;
    if(u.method!==TUT.m){tutEnd();return null;}
    const steps=TUTS[TUT.m];let t=performance.now()-TUT.t0,cap='';
    const fill=Array(methods[TUT.m].n).fill(null);
    for(const [d,slot,c] of steps){
      if(c)cap=c;
      if(slot!=null)for(const i of [].concat(slot)){
        if(TUT.m===2){const st=R847.sets[u.guide]||R847.sets[0],list=[st.core,st.core,...recipe(st,u.part)];fill[i]={id:list[i]||list[2],demo:1};}   // 作者 12-22：演示照图鉴配方放
        else fill[i]={id:pickMat(needs[TUT.m][i],null),demo:1};
      }
      if(t<d){u.slots=fill;return cap;}
      t-=d;
    }
    tutEnd();return null;
  }
  const HELP={x:858,y:162,w:40,h:40},SKIP={x:840,y:196,w:66,h:32};
  function tutDraw(cap){
    if(!u.method||u.res)return;
    if(!cap){   // 平时只显示「？」
      ctx.save();circle(HELP.x+20,HELP.y+20,17,C.gold2,'#0b1a24dd');center('？',HELP.y+27,19,C.gold2,HELP.x+20);ctx.restore();return;
    }
    ctx.save();
    ctx.fillStyle='#08131cf0';ctx.fillRect(404,114,496,76);ctx.strokeStyle=C.gold2;ctx.lineWidth=1.5;ctx.strokeRect(404,114,496,76);   // 盖在三种打造法页签上，演示时页签用不到
    cap.split('\n').forEach((l,i)=>center(l,140+i*28,i?16:18,i?C.text:C.gold2,652));
    ctx.fillStyle='#0b1a24dd';ctx.fillRect(SKIP.x,SKIP.y,SKIP.w,SKIP.h);ctx.strokeStyle=C.sub;ctx.strokeRect(SKIP.x,SKIP.y,SKIP.w,SKIP.h);
    center('跳过 ›',SKIP.y+22,15,C.text,SKIP.x+SKIP.w/2);
    ctx.restore();
  }
  function board(now,a){
    const cap=tutTick();
    const m=u.method,hot=hover && at(m,hover);
    for(const [k,i] of TABS){   // 作者 12-22：只剩五行、八卦两种
      const r=tab(k),lock=!known(i);
      D(i===m?'category_s':'category_n',r.x,r.y,r.w,r.h);
      center(names[i]+'打造法',r.y+21,17,i===m?C.gold2:lock?C.sub:C.text,r.x+(lock?79:68));
      if(lock){
        ctx.save();ctx.strokeStyle=C.sub;ctx.lineWidth=2;ctx.beginPath();ctx.arc(r.x+21,136,5,Math.PI,0);ctx.stroke();
        ctx.fillStyle=C.sub;ctx.fillRect(r.x+14,136,14,10);ctx.restore();
      }
    }
    ctx.save();
    if(!m){
      ctx.translate(652,360);ctx.scale(.94,.94);ctx.translate(-652,-356);K.drawDisc(now,a);ctx.restore();ctx.save();
      if(hot!=null&&u.slots[hot]){
        const p=seat(m,hot);
        for(const j of [(hot+4)%5,(hot+1)%5])if(u.slots[j]){
          const q=seat(m,j),lerp=t=>p.map((x,i)=>x+(q[i]-x)*t);
          line(lerp(.21),lerp(.79),'#fff3b780',4);
        }
        circle(p[0],p[1],37,C.gold2);
      }
    } else if(u.res) {
      const ar=R394.art('array');
      if(ar){ctx.globalAlpha=.55;ctx.drawImage(ar,470,180,364,364);ctx.globalAlpha=1;}
      itemIcon(u.res.id,652,356,69);
    } else {
      const art=R948[m===1?'qixing':'bagua'];
      try{ctx.drawImage(art,652-BD/2,358-BD/2,BD,BD);}catch(e){}
      // 作者 12-21：放对要有提示。两头都合位、且五行相生的连线亮绿，并画一个流动的箭头指向「生」的一方。
      const ok=i=>{const v=u.slots[i];return m!==2&&!!v&&elOf(v)===needs[m][i];};   // 作者 12-22：八卦的规则都藏起来，盘上不提示
      for(const [i,j,rel] of a.edges){
        const ei=elOf(u.slots[i]),ej=elOf(u.slots[j]);
        const sheng=ok(i)&&ok(j)&&(WX5.SHENG[ei]===ej||WX5.SHENG[ej]===ei);
        const color=sheng?'#62f09a':m===1&&i>=3?C.gold2:'#83bbdd';
        ctx.shadowBlur=sheng?14:8;ctx.shadowColor=color;
        if(sheng)line(seat(m,i),seat(m,j),color,4);ctx.shadowBlur=0;   // 底图自带星轨，只在相生时叠一条绿光
        if(sheng){
          const [p,q]=WX5.SHENG[ei]===ej?[seat(m,i),seat(m,j)]:[seat(m,j),seat(m,i)];
          const t=(now/900)%1,x=p[0]+(q[0]-p[0])*(.3+.4*t),y=p[1]+(q[1]-p[1])*(.3+.4*t),ang=Math.atan2(q[1]-p[1],q[0]-p[0]);
          ctx.save();ctx.translate(x,y);ctx.rotate(ang);ctx.fillStyle='#b6ffd0';ctx.shadowColor='#62f09a';ctx.shadowBlur=10;
          ctx.beginPath();ctx.moveTo(9,0);ctx.lineTo(-6,-6);ctx.lineTo(-3,0);ctx.lineTo(-6,6);ctx.closePath();ctx.fill();ctx.restore();
        }
      }
      const hit=Array.from({length:methods[m].n},(_,i)=>i).filter(ok).length;
      const want=m===2?R847.sets[u.guide]:null;
      if(m===2){
        // 作者 12-22：八卦去掉阴阳和对宫调和——只看五行合了几格（合得越多成色越好）
        center(a.ok?'放料已足 · 开炉看卦象':'至少 6 份料 · 放核心料可出套装，配料越好越稳',614,16,a.ok?'#7dffb0':C.gold2);
      }else{
        const sp=[0,1,2,3].filter(ok).length,hd=[4,5,6].filter(ok).length;
        center(sp===4&&hd===3?'七星连珠！':'斗勺 '+sp+' / 4（定白字）　·　斗柄 '+hd+' / 3（定词条）',614,16,sp===4&&hd===3?'#ffe08a':hit?'#7dffb0':C.sub);
      }
      for(let i=0;i<methods[m].n;i++){
        const [x,y]=seat(m,i),v=u.slots[i],on=u.target===i||hot===i,good=ok(i);
        const color=good?'#62f09a':on?C.gold2:m===1&&i===0?'#f1c582':v?'#99d7c2':'#7193ab';
        R386_KIT.hit&&R386_KIT.hit.reg({x:x-36,y:y-36,w:72,h:72},1);ctx.shadowColor=color;ctx.shadowBlur=good?18:on?15:5;
        const rr=(m===1?72:81)*BS;if(good||on||v)circle(x,y,rr+1,color);ctx.shadowBlur=0;   // 槽是底图画的，这里只描一圈光
        if(v){itemIcon(v.id,x,y,23);if(elOf(v))WX5.emblem(elOf(v),x+20,y-20,11,1);
          if(good){ctx.save();ctx.shadowColor='#62f09a';ctx.shadowBlur=8;center('合',y+17,15,'#7dffb0',x+21);ctx.restore();}}
        else{
          // 空格：淡淡显示这一格要的五行；八卦再标出所选套装要的阴阳
          if(m!==2){ctx.save();ctx.globalAlpha=.75;WX5.emblem(needs[m][i],x,y,13,1);ctx.restore();}
        }
        if(v||m===1);
        else if(false)for(let j=0;j<3;j++){
          const z=y+9-j*9;
          if(bits[i]&(1<<j))line([x-16,z],[x+16,z],color,4);
          else for(const s of [-1,1])line([x+s*3,z],[x+s*16,z],color,4);
        }
        ctx.fillStyle='#0b1a24ee';ctx.fillRect(x-37,y+29,74,23);
        center((m===1?stars:trigrams)[i],y+41,16,color,x);
      }
    }
    ctx.restore();
    if(m)panel(a);
    if(m)tutDraw(cap);
  }
  const tint=q=>q==='阳'?'#ffd481':'#96d8ff';
  function report(s,y,dy=35){
    const st=R847.state(s);
    center(s.owner+' · '+s.name+'套'+(s.tag?'（'+s.tag+'）':''),y,23,C.gold2,1054);
    center('集齐 '+st.owned+'/5　·　穿戴 '+st.worn+'/5',y+34,17,C.text,1054);
    s.fx.forEach(([text],i)=>{
      const n=R847.levels[i],on=st.worn>=n;
      T(n+'件',905,y+(dy<35?68:75)+dy*i,16,on?C.green:C.gold2,KAI(),700);
      T(text,950,y+(dy<35?68:75)+dy*i,15,on?C.green:C.sub,KAI(),600);
    });
  }
  function panel(a){
    const m=u.method,star=m===1,x=1054;
    D('panel_well_9',880,124,348,548);
    const result=R847.of(u.res?.id);
    if(result){
      center('专属套装',177,26,C.gold2,x);
      for(let i=0;i<5;i++){
        const left=930+i*62;
        R847.tile(result,i,left,264,26);
        if(ITEM_DB[u.res.id].slot===result.parts[i])circle(left,264,36,C.gold2);
      }
      center(ITEM_DB[u.res.id].name,333,21,C.text,x);
      report(result,407);
      center('点炉中成品查看词条',622,16,C.sub,x);
      return;
    }
    center(star?'北斗七星':'八卦定象',165,25,C.gold2,x);
    center(star?'七星连珠，五行相生':'八方运转，卦象自成',205,17,C.text,x);
    center('选择锻造部位',233,15,C.sub,x);
    R847.titles.forEach((name,i)=>{
      const r=opt(i),on=u.part===i;
      D(on?'category_s':'category_n',r.x,r.y,r.w,r.h);
      center(name,r.y+20,15,on?C.gold2:C.text,r.x+r.w/2);
    });
    if(star){
      for(let i=0;i<7;i++){
        const y=338+i*35,mat=u.slots[i];
        T(stars[i],912,y,17,C.gold2,KAI(),600);
        if(elOf(mat))WX5.emblem(elOf(mat),985,y,13,1);
        T(mat?ITEM_DB[mat.id].name:'待放入',1021,y,16,mat?C.text:C.dim);
      }
      center('至少 5 份可开炉 · 空位不算相生',602,16,C.sub,x);
      center('开炉另收 400 灵石',635,16,C.gold2,x);
    }else{
      K.btn(cycle(0),'上套','n',15);K.btn(cycle(1),'下套','n',15);
      center('套装图鉴  '+(u.guide+1)+' / '+R847.sets.length,332,17,C.gold2,x);
      const s=R847.sets[u.guide];
      for(let i=0;i<5;i++)R847.tile(s,i,932+i*61,396,25);
      // 作者 12-21：图鉴写明要放什么料。五行对上、阴阳纹样摆得越贴，越容易出这一套。
      // 作者 12-22：每套只公开一张中性配方（刚柔各半、五行匀开）；别的配方玩家自己摸
      center('配方：'+ITEM_DB[s.core].name+'×2（'+R847.coreSrc(s)+'）',437,14,C.gold2,x);
      {const nm=recipe(s,u.part).map(id=>ITEM_DB[id].name);center(nm.slice(0,3).join('、')+(nm.length>3?'、':''),457,13,C.text,x);center(nm.slice(3).join('、'),476,13,C.text,x);}   // fix1222f：配方折两行
      report(s,500,29);
      center('他料亦可合成 · '+(a.ok?'本炉共收 '+a.fee:'每炉收 '+((CR.FEE[1]||800)+600)+'～'+((CR.FEE[3]||800)+600))+' 灵石',657,14,C.sub,x);
    }
  }
  // 中性配方：所选部位能用的引魂料，刚三柔三，尽量五行不重样
  const RCP={};
  function recipe(s,part){
    const key=s.id+'|'+part;if(RCP[key])return RCP[key];
    const ok=Object.keys(MAT).filter(id=>ITEM_DB[id]&&MAT[id].g>=3&&MAT[id].c&&R847.accepts(id,part)&&!R847.sets.some(t=>t.core===id));
    const out=[];
    for(const c of ['W','A']){const used=new Set();
      for(const id of ok)if(MAT[id].c===c&&!used.has(MAT[id].wx)&&out.filter(v=>MAT[v].c===c).length<3){out.push(id);used.add(MAT[id].wx);}
      for(const id of ok)if(MAT[id].c===c&&!out.includes(id)&&out.filter(v=>MAT[v].c===c).length<3)out.push(id);}
    for(const id of ok)if(out.length<6&&!out.includes(id))out.push(id);
    while(out.length<6&&out.length)out.push(out[out.length%Math.max(1,out.length)]);
    return RCP[key]=out.slice(0,6);
  }
  const catalog=()=>Object.keys(MAT).sort((a,b)=>WX5.ORDER.indexOf(MAT[a].wx)-WX5.ORDER.indexOf(MAT[b].wx));
  function pager(){
    const ids=catalog(),np=Math.ceil(ids.length/8),x=1054;
    D('panel_well_9',880,124,348,548);
    T('材料图鉴',904,161,23,C.gold2,BR(),400);
    K.btn(page(0),'上页',u.rp?'n':'d',15);K.btn(page(1),'下页',u.rp<np-1?'n':'d',15);
    ids.slice(u.rp*8,u.rp*8+8).forEach((id,i)=>{
      const y=216+i*46,q=MAT[id];
      if(i%2===0){ctx.fillStyle='#b2d7ed0b';ctx.fillRect(899,y-22,310,44);}
      itemIcon(id,925,y,18);T(ITEM_DB[id].name,957,y,16,C.text);
      center(q.wx?WX[q.wx].n:'无行',y,15,C.sub,1069);
      center(q.yin,y,16,tint(q.yin),1102);
      center(R847.usage(id),y,14,C.text,1140);
      center('×'+K.have(id),y,15,C.sub,1180);
    });
    center('星卦用料分类　·　第 '+(u.rp+1)+' / '+np+' 页',579,15,C.sub,x);
    center('三料饰鞋 · 四料腕鞋 · 五料兵甲',612,16,C.text,x);
    center('相生利成器 · 此法不出套装',640,16,C.gold2,x);
  }
  function tap(p){
    const m=u.method;
    if(TUT){if(inR(p,SKIP)){tutEnd();K.snd('ui_click');}return true;}   // 演示中只认「跳过」
    if(m&&!u.res&&inR(p,HELP)){tutStart(m);K.snd('ui_click');return true;}
    for(const [k,i] of TABS)if(inR(p,tab(k))){
      if(!known(i)){
        u.arm=null;
        K.speak(K.have(methods[i].id)?'行囊已有卷轴，使用后即可学习。':floorName(i)+'掉落「'+names[i]+'打造法卷轴」');
      }else if(i!==m){reset(i);if(i&&!S.flags['f_tut813_'+(i===2?'2g':i)])tutStart(i);}
      K.snd('ui_click');return true;
    }
    if(!m){
      for(let j=0;j<2;j++)if(inR(p,page(j))){
        u.rp=Math.max(0,Math.min(Math.ceil(catalog().length/8)-1,u.rp+(j?1:-1)));
        K.snd('ui_click');return true;
      }
    }else if(!R847.of(u.res?.id)){
      for(let i=0;i<R847.slots.length;i++)if(inR(p,opt(i))){
        if(u.part!==i){
          // 盘面只引用库存，切换部位时不相容的料自动撤下，不移动其他材料。
          u.slots=u.slots.map(v=>v&&R847.accepts(idOf(v),i)?v:null);
          Object.assign(u,{part:i,arm:null,target:null,say:'',mf:0,mp:0,res:null});
        }
        K.snd('ui_click');return true;
      }
      if(m===2)for(let i=0;i<2;i++)if(inR(p,cycle(i))){
        u.guide=(u.guide+(i?1:R847.sets.length-1))%R847.sets.length;K.snd('ui_click');return true;
      }
    }
    const i=at(m,p);
    if(i===undefined||u.res)return false;
    // 作者 12-20：任意格子可先点选，再点材料放进这一格（五行也一样）；已放料的格子：先点选中（再点材料就替换），再点一次取回。
    if(u.slots[i]&&u.target===i){u.slots[i]=null;u.target=null;}
    else u.target=i;
    u.arm=null;u.say='';
    K.snd('ui_click');return true;
  }
  function position(id){
    if(u.method&&!R847.accepts(id,u.part))return -1;
    const i=u.target??u.slots.findIndex(q=>!q);
    if(i<0)K.speak('阵盘已满，点一下盘中材料选中，再点一次取回。');
    return i;
  }
  // 土系原表没有三品料。沿用石蛛壳图标和现有防具材料的词条规则。
  const earth='m_xuantu813';
  ITEM_DB[earth]={name:'玄土晶壳',mat:true,wx:'tu',rare:1,price:0,sell:200,desc:'土性三品防具料。回炉土性装备有机会获得。'};
  MAT[earth]={c:'A',wx:'tu',g:3,sig:'fz'};
  CR.FIXED[earth]=CR.POOL.armor[3].tu.find(id=>GEAR6.rankOf(id)===0);
  function salvage(id){
    const it=ITEM_DB[id],base=GEAR6.baseOf(id),b=ITEM_DB[base];
    if(!it?.slot || !K.have(id) || !b || G.XIAN[base] || b.heroOnly || GEAR5.setOfItem(base)?.owner ||
      ['c_lingxi','c_token','w_ningshuang'].includes(base) || b.story852 || S.hero.fg?.[id]?.jp852 || (id.includes('~')&&!S.hero.fg?.[id]))return null;
    const tier=Math.min(3,G.tierOfId(id)), lv=G.refLv(id),grade=G.gradeOf(id);
    const el=WX5.GEAR[id]||it.wx||WX5.GEAR[base]||b.wx;
    const pool=g=>Object.keys(MAT).filter(k=>ITEM_DB[k]&&MAT[k].g===g&&MAT[k].c&&(!el||MAT[k].wx===el));
    const normal=pool(Math.min(tier,2)),treasure=pool(3);
    if(!normal.length||!treasure.length)return null;
    // R852 · 回炉按颜色返料：白 2、绿 3、蓝 4、紫 5、红 6（金同红），每强化两级再加 1 份。
    //        引魂件每份出珍料的机会 15% + 每档颜色 5%；练气、凝丹件沿用原概率。
    const color=[0,1,2,3,3,4,4][grade]||0;
    const amount=[2,3,4,5,5,6,6][grade]+Math.floor(lv/2);
    return {normal,treasure,el,tier,lv,amount,chance:tier===3?15+5*color:[0,3,8][tier]+grade*4+lv*4};
  }
  function melt(id){
    const a=salvage(id);
    if(battle||!a)return null;
    const returned=G.gemsOf(id).filter(Boolean).map(G.tokItem),name=ITEM_DB[id].name;
    G.eat(id);
    const count=Math.floor(a.amount+Math.random()),goods={};
    for(let i=0;i<count;i++){
      const pool=Math.random()*100<a.chance?a.treasure:a.normal;
      const item=pool[Math.floor(Math.random()*pool.length)];
      // 回炉所得为素料，不能走普通掉落的随机附属性钩子。
      S.hero.bag[item]=(S.hero.bag[item]||0)+1;
      goods[item]=(goods[item]||0)+1;
    }
    return {returned,goods,name};
  }
  function sockets(list,x,y,width,h=30) {
    const gap=5,w=(width-(list.length-1)*gap)/list.length;
    ctx.save();
    list.forEach((v,i)=>{
      const left=x+i*(w+gap);
      ctx.fillStyle=v?'#234340':'#152938';ctx.fillRect(left,y,w,h);
      ctx.strokeStyle=v?'#ba9b56':'#577384';ctx.lineWidth=1;ctx.strokeRect(left+.5,y+.5,w-1,h-1);
      const compact=w<120, r=Math.min(12,h/2-2), pad=v?2*r+6:0;
      if(v)R815.inlay(v.gid,v.tok,left+r+3,y+h/2,r,compact);
      const name=v && compact && ITEM_DB[v.gid]?.gem ? v.name.split(/[（·]/)[0].trim() : v?.name;
      ctx.fillStyle=v?C.gold2:'#bcd3e0';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='600 '+(compact?12:14)+'px '+KAI();
      ctx.fillText(v?name:'可镶嵌',left+(w+pad)/2,y+h/2+1,w-pad-5);
    });
    ctx.restore();
  }
  const holes=id=>G.gemsOf(id).map(tok=>tok?{tok,gid:G.tokItem(tok),name:ITEM_DB[G.tokItem(tok)]?.name||'宝石'}:null);
  function reconcile(){
    u.fu.t0=-1;u.res=null;u.mv=null;u.gsk=null;u.sock=0;
    if(!K.have(u.gsel)&&!u.gwho)u.gsel=null;
  }
  function enter(i){
    if(TUT)tutEnd();
    if(u.gsel && !K.have(u.gsel) && !u.gwho)u.gsel=null;
    if(i!==1 && u.fu)u.fu.t0=-1;
    if(i!==0)u.res=null;
    if(i===6){u.meltId=null;u.receipt=null;}
  }
  window.R813={award,restore,analyze,needs,hour,board,reset,options,pager,tap,position,methods,
    sockets,holes,salvage,melt,reconcile,enter,seat,tut:tutStart};
})();
