// R850 青云问茶、伏牛镇。场号取自定稿，段内索引从 0 开始。
(() => {
  'use strict';
  if (!window.R850_LINES || !window.R718 || !window.R705 || window.R850) return;
  const lines = R850_LINES, ids = Object.keys(lines), F = () => S.flags;
  const sleepMs = ms => new Promise(resolve => setTimeout(resolve, ms));
  const party = ['yunting','linxue','luochen'], seven = ['秦朗','韩玄','叶凌','陈铭','白雨','顾青','李瑶'];
  const state = {busy:false, id:'', line:0};
  const evidence = ['半片虎蛟鳞','刘府账册','后院杂工的证词','石碾槽的绿白粉'];
  const bag = ['紫晶灵兰','碧幽花','七曜灵花','未知玉瓶','归元丹','同门结','解毒散','幽冥噬魂花', ...evidence];
  const key = n => 'k_r850_'+n;
  bag.forEach((name,i) => {
    ITEM_DB[key(i)] = {name,key:true,cat:'任务',price:0,sell:0,desc:[
      '青云峰花圃所赠的灵兰。','山中老者赠予的灵花。','冲击归元境时可用来稳固境界。','山中老者赠予的玉瓶，尚未开启。',
      '山中老者所赠，留待冲击归元境。','李瑶编的红蓝剑穗。','伏牛镇郎中所赠，能暂时压住毒性。','洛尘从噬魂花窟采下，以玉盒封好。',
      '取自刘府密室的木柜。','施粥棚、刘记生药铺和西院的往来账目。','苏芸和陈家两户的遭遇。','刘府后院磨药留下的粉末。'
    ][i]};
  });
  async function grant(flag, entries, title) {
    if (F()[flag]) return;
    for (const [n,count] of entries) addItem(typeof n==='number'?key(n):n,count);
    F()[flag]=1;
    if(title)await itemGet(entries.map(([n,count])=>{
      const id=typeof n==='number'?key(n):n, it=ITEM_DB[id];
      return {icon:'item:'+id,name:it.name,count:'×'+count,desc:it.desc};
    }),title);
  }
  const people = {苏芸:0,郎中:1,许云:2,刘员外:3,小男孩:4,刘恒:8,家丁阿四:7,山中老者:1};
  // R864：胖、瘦药修各用各的图（原先共用邪修 e_xiexiu）。
  const yaoxiu = {胖药修:'assets3/e_xiexiu_fat.webp',瘦药修:'assets3/e_xiexiu_thin.webp'};
  // R865：山中老者 A、刘员外 B 用专属四向行走图（R857，7 列 × 3 行，单格 160×240，脚点 232）和对话立绘。
  // 行走图和立绘常驻，不随场景释放；立绘没载好前不出占位剪影。
  const walks = {山中老者:['r850/elder_walk.webp','r850/p_elder.webp'],刘员外:['r850/liu_walk.webp','r850/p_liu.webp']};
  const keep = (k,u) => IMG[k] ? Promise.resolve() : new Promise(resolve => { const im=new Image(); im.onload=()=>{IMG[k]=im;resolve();}; im.onerror=()=>resolve(); im.src=u; });
  for (const n in walks) {
    WALK4['r850_'+n] = 'r850w_'+n;
    SPEAKERS[n] = Object.assign({}, SPEAKERS[n], {get p(){ return IMG['r850p_'+n] ? 'r850p_'+n : ''; }});
  }
  const cache = new Map();
  function load(k,url='r850/'+k+'.webp') {
    if (cache.has(k)) return cache.get(k);
    const p = new Promise(resolve => {
      const im=new Image();
      im.onload=()=>{IMG['r850_'+k]=im;resolve(im);};
      im.onerror=()=>{console.warn('R850 素材未载入',url);resolve(null);};
      im.src=url;
    });
    cache.set(k,p);
    return p;
  }
  function release() {
    for (const k of cache.keys()) delete IMG['r850_'+k];
    cache.clear();
    window.R865S?.release();
    art=null;
  }
  const pic=k=>IMG['r850_'+k];
  // R865：原整张画死的九个剧情场景改为拼接法（r850/scene.js），读不到时退回原整图。
  const scene=async k=>(window.R865S&&await R865S.load(k))||load(k);
  seven.forEach((n,i)=>{ SPEAKERS[n]={p:'r850_p'+i,color:'#ffe6a8'}; SPEAKERS[n+'·B']={p:'r850_p'+i+'b',name:n,color:'#ffe6a8'}; });
  async function castAssets(names) {
    for (const n in walks) keep('r850p_'+n, walks[n][1]);
    await Promise.all(names.map(n=>{
      const i=seven.indexOf(n);
      if (n in walks) return keep('r850w_'+n, walks[n][0]);
      if (i>=0) return Promise.all([load('p'+i),load('p'+i+'b'),load('n'+i)]);
      if (n in people) return load(n,'r718_funiu/s/r718_town_person'+people[n]+'.webp');
      if (n in yaoxiu) return load(n,yaoxiu[n]);
      if (n==='银翼天鹏') return load('roc','r718_funiu/s/r718_forest_roc.webp');
    }));
  }
  // 长句按标点分页。分割前后的字节串相同，心声外括号也保留。
  function pages(t) {
    const a=[];
    while ([...t].length>75) {
      let i=73;
      while(i>48&&!/[。！？；，、…]/.test(t[i-1]))i--;
      if (i===48) i=73;
      a.push(t.slice(0,i));t=t.slice(i);
    }
    return a.concat(t);
  }
  async function tell(l) {
    const p=l.indexOf('：'), who=l.slice(0,p), text=l.slice(p+1);
    for(const part of pages(text)){
      while(dialog || choice || sysPanel || window.IG_OPEN?.()) await sleepMs(50);
      world.locked=true;
      if(who==='旁白') await narrate(part); else await say(seven.includes(who)&&/[！!]|哈哈|嘿嘿|呵呵/.test(part)?who+'·B':who,part); // 七人两版立绘：激动、笑的句子用 B 版
    }
  }
  async function read(id,a=0,b=lines[id].length) {
    for(let i=a;i<b;i++){
      state.line=i;
      await tell(lines[id][i]);
    }
  }
  const tween=async(ms,fn)=>{
    const t=performance.now();
    for(;;){const u=Math.min(1,(performance.now()-t)/ms); fn(u);if(u>=1)break;await nextFrame();}
  };
  // 地图上的同伴由剧情演员临时接管。仅在剧情场景使用局部构图，退出时重建正常跟随。
  let art=null, cast=[], roc=0, tint='';
  const role={云霆:'yunting',林雪:'linxue',洛尘:'luochen'};
  function actor(n,x,y,face) {
    const k=role[n], i=seven.indexOf(n);
    const a={x,y,h:112,face,dir:face==='left'?-1:1,name:n,label:'',moving:false,alpha:1};
    if(n==='叶孤星')Object.assign(a,{key:world.player.key,hero:true});
    else if(k)a.key=PARTY_DB[k].walk;
    else if(n==='叶擎苍')a.key='ly_yeqingcang';
    else if(i>=0){a.key='r850_n'+i;a.h=121;}
    else if(n in people){a.key='r850_'+n;a.h=n==='小男孩'?81:108;}
    else if(n in yaoxiu)a.key='r850_'+n;
    else a.key='e_xiexiu';
    return a;
  }
  function compose(group) {
    const row=(ns,cx,y,gap,face)=>ns.map((n,j)=>actor(n,cx+(j-(ns.length-1)/2)*gap,y+Math.abs(j-(ns.length-1)/2)*8,face));
    const team=['云霆','叶孤星','林雪','洛尘'];
    if(group==='all'){
      cast=[...row(seven,679,285,94,'down'),...row(team,682,422,101,'up')];
    } else if(group==='pair'){
      cast=[actor('叶孤星',593,372,'right'),actor('洛尘',748,365,'left')];
    } else if(group==='tea'){
      cast=[actor('叶孤星',520,442,'up'),actor('洛尘',748,447,'up')];
    } else if(group==='solo'){
      cast=[actor('叶孤星',641,387,'up')];
    } else if(group==='empty')cast=[];
    else{
      const {guests=[],qin=false,team:members=team}=group;
      cast=[...row(guests,670,257,126,'down'),...row(members,677,400,108,'up')];
      if(qin)cast.push(actor('秦朗',...(Array.isArray(qin)?qin:[390,329]),'right'));
    }
    if(art?.r865)for(const e of art.extras)if(!cast.some(a=>a.name===e.n))cast.push(actor(e.n,e.x,e.y,e.face));
  }
  // 苏芸家借的是陈宅的屋子：草席、茶几、躺椅正好在人站的地方，这场戏里收起来（原文「屋内家徒四壁，墙角堆着几包尚未清扫的药渣」），墙边放两包药渣
  const BARE=/^r646_qy_home_chen_(0|13|14|15|16|19|20)$/;
  function bare(){
    const T=world.mapName==='qy_home_chen'&&world.map&&world.map.T;if(!T||!T.objs||T.r850bare===T.objs)return;
    T.objs=T.objs.filter(o=>!BARE.test(o.id)&&o.id!=='r850_dregs');
    T.objs.push({id:'r850_dregs',uid:'r850_dregs',bk:true,img:'r850_dregs',x:700,y:276,w:96,h:63,sy:339,flat:false,flip:false,noBlock:true,noPre:true});
    T.r850bare=T.objs;T.doors=[];   // 出口上写着「青阳镇」，这里是伏牛镇，一并收起来
  }
  function paint() {
    const now=performance.now()/1000;
    const flyer=()=>{
      if(!roc || !pic('roc'))return;
      const w=(cast.length?315:395)*roc;
      ctx.drawImage(pic('roc'),647-w/2,(cast.length?250:414)-w*.75+5*Math.sin(now*3),w,w*.75);
    };
    if(art?.r865)return R865S.paint(art,cast,{tint,under:flyer,actor:a=>one(a,now)});
    if(art){
      ctx.fillStyle='#8fc0d9';ctx.fillRect(0,0,W,H);ctx.drawImage(art,0,0,W,H);
    }else{bare();drawMap();}
    if(tint){ctx.fillStyle=tint;ctx.fillRect(0,0,W,H);}
    flyer();
    for (const a of cast) if(!a.hidden)one(a,now);
  }
  function one(a,now) {
    {
      const active=dialog?.who===a.name;
      if(active){
        ctx.save();ctx.fillStyle='rgba(255,223,135,.34)';ctx.beginPath();ctx.ellipse(a.x,a.y,36,10,0,0,Math.PI*2);ctx.fill();ctx.restore();
      }
      drawActorT(a,now);
      if(active){
        ctx.save();ctx.font='bold 19px '+FONT;ctx.textAlign='center';
        textOutline(a.name,a.x,a.y-a.h-10,'#fff0bb','#372314',4);ctx.restore();
      }
    }
  }
  const foot=(x,y)=>[x/64-.5,y/64-.8];
  async function stage(map,x,y,group,tone='') {
    if(S.fade<.95)await fadeOut(240);
    roc=0;art=null;tint=tone;
    if (TMAPS[map]) {
      if(map.startsWith('r718_'))await R718.go(map,x,y,'up');
      else tileSetMap(map,...foot(x,y),'up');
      world.locked=true;S.hud=false;
      for(const a of world.actors)a.hidden=true;
      if(world.banner)world.banner.t=99;
      const T=world.map.T,vw=W/VZ(),vh=H/VZ();
      const axis=(v,d,b)=>b<=d?(b-d)/2:Math.max(0,Math.min(v-d/2,b-d));
      world.cam={x:axis(x,vw,T.mw),y:axis(y,vh,T.mh)};
      world.camFocus=[x,y];
    } else {
      art=await scene(map);
    }
    compose(group);
    await castAssets(cast.map(a=>a.name));
    if(map==='qy_home_chen')await load('dregs','r718_funiu/s/r718_rear_packets.webp');
    world.locked=true;S.hud=false;S.scene=paint;
    await fadeIn(280);
  }
  const dusk='rgba(93,40,23,.14)', night='rgba(11,16,56,.32)';
  const town=(x,y,group,tone=night)=>stage('r718_town',x,y,group,tone);
  const su={guests:['苏芸'],qin:true};
  const home=()=>stage('qy_home_chen',720,560,su,night);
  const mountain={guests:['胖药修','刘员外','瘦药修']};
  const light=()=>{S.flashColor='#e2fbff';S.flash=.65;S.shake=6;};
  async function fly() {
    light();cast=[];F().r718_rocHidden=1;
    await tween(630,k=>roc=1-k);roc=0;
  }
  async function scene10(n,id){
    const r=(a,b)=>read(id,a,b);
    switch(n){
      case 1:
        SET_TOD('');S.party=['luochen'];
        await stage('qingzhu_court',1088,700,'pair');await bigTitle('第十章 · 青云问茶','',1650);
        return r();
      case 2:await stage('qingzhu_upper_pavilion',1030,1070,'pair');return r();
      case 3:await stage('trail',0,0,'pair');await r(0,8);await stage('path',0,0,'pair');return r(8);
      case 4:if(!art)await stage('path',0,0,'pair');await r(0,4);await castAssets(['山中老者']);cast.push(actor('山中老者',661,241,'down'));return r(4);
      case 5:
        await stage('garden',0,0,{team:['叶孤星','洛尘']});
        await r(0,22);await grant('r850_flowers',[[0,1],[1,1],[2,1],[3,3]],'获得物品');return;
      case 6:await stage('tea',0,0,'tea');return r();
      case 7:
        if(!art)await stage('tea',0,0,'tea');tint=dusk;await r(0,8);await grant('r850_guiyuan',[[4,1]],'获得物品');
        await tell(lines[id][8].replace(/^旁白：获得了「归元丹」。/,'旁白：'));cast=[];return r(9);
      case 8:
        await stage('qingzhu_court',1088,700,'pair',dusk);await r(0,14);
        delete S.hero.bag[key(3)];
        await grant('r850_pills',[['p_huihun_ling',12],['p_cuihun',6],['p_shengling',2]],'获得物品');return tell(lines[id][14].replace(/^旁白：获得了洛尘转赠的[^。]+。/,'旁白：'));
      case 9:
        await stage('qingzhu_court',1088,700,{});S.party=party.slice();partyRest();return r();
      case 10:
        await stage('tj_hall',845,980,'all'); await r(0,15);
        cast.unshift(actor('叶擎苍',676,164,'down'));return r(15);
      case 11:
        await castAssets(['银翼天鹏']);await stage('tj_front',2690,1200,'all');await r(0,5);
        light();await tween(560,k=>roc=k);await r(5,17);
        await fly();await r(17,18);cast=[actor('叶擎苍',656,346,'up')];return r(18);
      case 12:
        F().r718_rocHidden=1;await castAssets(['银翼天鹏']);await stage('r718_forest',1240,1120,'all',dusk);roc=1;
        await r(0,28);await grant('r850_knot',[[5,1]],'获得物品');await tell(lines[id][28].replace('获得了「同门结」。',''));await r(29,32);
        F().r718_rocHidden=1;roc=0;tint=night;return r(32);
    }
  }
  async function accuse(id){
    const opts=evidence.filter((_,j)=>itemCount(key(j+8)));
    if(opts.length<4)throw Error('刘府证物不齐');
    for(const [start,end,answer] of [[0,8,3],[10,13,1],[15,17,2]]){
      await read(id,start,end);
      for(;;){
        state.line=end;
        const pick=await choose(lines[id][end].split('：')[1],opts);
        if(opts[pick]===evidence[answer])break;
        await tell(lines[id][Math.random()<.5?22:23].replace(/（反应[一二]）/,''));
      }
    }
    await read(id,19,21);await read(id,24);
  }
  // 只在两场后山剧情战扩展出战位。三阶段共用同一场战斗和一条血条。
  B2.HS[4]=HERO_SLOTS[4]=[[814,568],[956,395],[1160,520],[986,646]];
  async function rescue(b,e) {
    b._cineHide=1;
    const lin=b.heroes.find(a=>a.ally==='linxue'), luo=b.heroes.find(a=>a.ally==='luochen');
    let advance=0,guard=0,slash=0,vanish=0;
    const shot=()=>{
      ctx.drawImage(pic('king'),0,0,W,H);
      ctx.fillStyle='rgba(3,12,24,.17)';ctx.fillRect(0,0,W,H);
      const bx=304+advance*286, by=446-65*Math.sin(advance*Math.PI);
      const f=Math.min(11,Math.floor(advance*12)),im=pic('bite');
      ctx.save();ctx.globalAlpha=1-vanish;
      if(im)ctx.drawImage(im,(f%3)*560,Math.floor(f/3)*432,560,432,bx-368,by-484,842,650);
      else drawSprite(e.key,bx,by,350);
      ctx.restore();
      drawSprite(lin.key,1004,449,235);
      if(guard)drawSprite(luo.key,1230-guard*400,454,265,false,guard);
      if(slash>0){
        ctx.save();ctx.globalCompositeOperation='lighter';
        ctx.shadowBlur=30;ctx.shadowColor='#58fada';ctx.lineWidth=5+slash*14;
        ctx.strokeStyle='rgba(255,244,178,'+slash+')';ctx.beginPath();ctx.moveTo(306,510);ctx.lineTo(961,57);ctx.stroke();ctx.restore();
      }
    };
    S.scene=shot;
    await read('11-13',12,13);
    await tween(580,k=>advance=k);
    await read('11-13',13,14);
    await tween(210,k=>guard=k);
    await read('11-13',14,15);
    playSnd('sfx_sword_ring',.8);light();
    await tween(510,k=>{slash=Math.sin(k*Math.PI);vanish=k;});
    await read('11-13',15,16);
    e.hp=0;e.alive=false;S.scene=drawBattle;
  }
  async function combat(kind) {
    const king=kind==='king',solo=kind==='chase';
    if(solo)await Promise.all(Object.keys(yaoxiu).map(n=>load(n,yaoxiu[n])));
    if(!solo)await Promise.all([load(kind,'r850/'+kind+'.jpg'),...(king?['e3','e4','e5','bite']:['e0','e1','e2']).map(k=>load(k))]);
    const make=(name,k,hp,h,atk,def,slot)=>({name,key:k,hp,maxhp:hp,h,atk,def,spd:solo?8:15,slot,color:'#71ddaa'});
    const enemies=solo?[make('胖药修',pic('胖药修')?'r850_胖药修':'e_xiexiu',230,211,26,5,[265,452]),make('瘦药修',pic('瘦药修')?'r850_瘦药修':'e_xiexiu',190,201,23,4,[370,627])]:
      king?[make('虎蛟王','r850_e3',5400,365,105,38,[330,581])]:
      ['铁脊','血斑','青雾'].map((n,i)=>make(n,'r850_e'+i,[1350,1050,960][i],182,77,i?26:42,[[333,410],[355,641],[148,535]][i]));
    let phase=1;
    const after=async(ev,b)=>{
      if(ev!=='after'||!king)return;
      const e=b.enemies[0];
      if(phase===1&&e.hp<=3600){
        phase=2;e.key='r850_e4';e.atk=118;light();await read('11-13',6,8);
      } else if(phase===2&&e.hp<=1800){
        phase=3;e.key='r850_e5';e.atk=133;e.spd=20;light();await read('11-13',9,11);
      } else if(phase===3&&e.hp<=1){
        phase=4;await rescue(b,e);
      }
    };
    const pr=startBattle({title:solo?'镇外树林 · 追捕药修':king?'蛟王池 · 虎蛟王':'虎蛟巢穴 · 三头领',
      bg:solo?'bg_youying':'r850_'+kind,enemies,solo,party:solo?[]:party.slice(),r850Four:!solo,
      forceLuochen:!solo,boss:king,cannotLose:true,exp:0,gold:0,onEvent:after});
    const b=battle;
    if(king){
      const e=b.enemies[0];let hp=e.hp;
      // 过量伤害停在当前阶段末，连击、反击也不能越过阶段对白或先触发胜利。
      Object.defineProperty(e,'hp',{configurable:true,enumerable:true,get:()=>hp,set:v=>{hp=Math.max([0,3600,1800,1,0][phase],v);}});
    }
    await pr; // 战斗载入画面不再写底层地图名，见 loading.js（R850 修补）
    S.scene=paint;world.locked=true;S.hud=false;
  }
  async function scene11(n,id) {
    const r=(a,b)=>read(id,a,b);
    switch(n) {
      case 1:
        S.party=party.slice();F().r718_rocHidden=1;SET_TOD('night');
        await town(1830,1490,{guests:['苏芸','刘员外'],qin:true},dusk);
        await bigTitle('第十一章 · 伏牛镇','虎蛟毒案',1650);await r(0,16);
        cast=cast.filter(a=>a.name!=='刘员外');return r(16);
      case 2:await home();return r();
      case 3:{
        const remaining=new Map([['医馆',[0,5,3205,1440,'郎中']],['刘记生药铺',[5,11,3430,1400,'云霆']],['陈寡妇家',[11,14,698,1480,'林雪']],['茶摊',[14,19,2480,2390,'家丁阿四']]]);
        while(remaining.size){
          const opts=[...remaining.keys()];if(opts.length===1&&remaining.has('茶摊'))opts.push('结束走访');
          const dest=opts[await choose('伏牛镇 · 分头走访',opts)];
          if(!remaining.has(dest))break;
          const [a,b,x,y,name]=remaining.get(dest);
          await town(x,y,{team:['叶孤星','洛尘'],guests:[name]},dusk);
          if(a===14){await tell(lines[id][a].replace('（可选·茶摊）',''));await r(a+1,b);}
          else if(a===0){await r(a,b-1);await grant('r850_antidote',[[6,5]],'获得物品');}
          else await r(a,b);
          remaining.delete(dest);
        }
        return r(19);
      }
      case 4:await town(620,1440,{guests:['小男孩'],qin:true});await r(0,6);cast=cast.filter(a=>a.name!=='小男孩');return r(6);
      case 5:await stage('r718_west',1120,1040,{guests:['胖药修','瘦药修'],qin:true},night);await r(0,10);await town(981,1480,{qin:true});return r(10);
      case 6:await home();await r();await grant('r850_testimony',[[10,1]],'获得证物');return;
      case 7:
        await stage('r718_rear',1540,809,{qin:true},night);await r(0,3);
        await grant('r850_powder',[[11,1]],'获得证物');
        await stage('r718_rear',601,1150,{qin:true},night);await r(4,8);
        F().r718_cupboard=1;
        await stage('r718_secret',720,770,{qin:true},night);await r(8,11);
        await grant('r850_book',[[8,1],[9,1]],'获得证物');F().r718_halfScale=1;return r(12);
      case 8:
        await stage('r718_master',803,743,{guests:['刘员外'],qin:[456,336]},night);return accuse(id);
      case 9:
        await stage('r718_west',1140,950,'solo',night);await r(0,3);
        await stage('r718_forest',1530,1270,{team:['叶孤星'],guests:['胖药修','瘦药修']},night);
        await r(3,11);await combat('chase');return r(12);
      case 10:
        await stage('r718_master',803,743,{...mountain,qin:[456,336]},night);await r();
        F().r850_qinTown=1;return;
      case 11:
        await stage('hill',0,0,mountain,night);await r(0,3);
        await stage('valley',0,0,mountain,night);await r(3,12);light();compose({});return r(12);
      case 12:
        await castAssets(['银翼天鹏']);await stage('cave',0,0,{});
        roc=.9;await r(0,3);light();await r(3,6);light();await r(6,12);roc=0;
        await combat('elite');return r(13);
      case 13:
        await stage('cave',0,0,{});
        await r(0,4);await tell(lines[id][4].split('进入战斗')[0]);
        await combat('king');F().r850_kingSlain='luochen';return r(16);
      case 14:
        if(!art)await stage('cave',0,0,{});await r(0,6);F().r850_coreFor='秦朗';await r(6,8);
        await stage('bloom',0,0,{});await r(8,17);art=await scene('picked');await r(17,19);
        await grant('r850_flower',[[7,1]],'获得物品');return;
      case 15:
        SET_TOD('');F().r850_coreGiven=F().r850_coreFor==='秦朗';F().r850_qinTown=0;
        await town(880,1530,{guests:['苏芸']},'');await r(0,6);light();await castAssets(mountain.guests);compose(mountain);return r(6);
      case 16:if(!cast.length)await town(880,1530,mountain,'');await castAssets(['苏芸']);await r(0,4);light();await r(4,7);compose({guests:['苏芸','刘员外']});return r(7);
      case 17:
        if(!cast.length)await town(880,1530,{},'');await castAssets(['许云','刘恒','苏芸','刘员外']);compose({guests:['苏芸','许云','刘员外']});await r(0,4);
        F().r718_drinking=1;await stage('r718_heng',1020,850,{team:['叶孤星','许云','刘员外']});
        await r(4,12);F().r718_drinking=0;compose({team:['叶孤星','许云'],guests:['刘员外','刘恒']});
        await r(12,16);
        for(const a of cast)if(a.name==='许云'||a.name==='刘恒')a.key=a.name==='许云'?'r850_刘恒':'r850_许云';
        await r(16,25);await stage('r718_rear',550,1000,'empty');return r(25);
      case 18:{
        await stage('r718_rear',1000,990,{team:['叶孤星','许云'],guests:['刘员外','刘恒']});
        await r(0,10);light();await r(10,17);await fadeOut(300);
        // 复用魂灯殿原图；该处灯由暗转亮，与第四章熄灭的顺序相反。
        const base=await load('lampBase','r635/base.webp');
        const [flame,figure,stand]=await Promise.all([load('flame','r635/l4_lit.jpg'),load('figure','r635/breath.webp'),load('stand','r635/o04.webp')]);
        let on=0;
        S.scene=()=>{
          const frame=Math.floor(performance.now()*.024)%48;
          ctx.save();ctx.translate(-160,-70);
          if(base)ctx.drawImage(base,0,0);
          for(let j=0;j<7;j++){
            const x=380+140*j,i=(frame+j*5)%48;
            if(stand)ctx.drawImage(stand,x-37,224,74,70);
            if(!flame)continue;
            ctx.save();ctx.globalCompositeOperation='lighter';ctx.globalAlpha=j===3?on:1;
            ctx.drawImage(flame,(i%8)*320,Math.floor(i/8)*320,320,320,x-160,75,320,320);
            ctx.restore();
          }
          if(figure)ctx.drawImage(figure,(frame%8)*192,Math.floor(frame/8)*192,192,192,704,438,192,192);
          ctx.restore();
        };
        await fadeIn(360);
        await tween(580,k=>on=k);
        return r(18);
      }
      case 19:await town(1880,1480,{guests:['苏芸'],qin:true},'');await r(0,3);await castAssets(seven);compose('all');return r(3);
      case 20:
        F().r718_rocHidden=1;await castAssets(['银翼天鹏']);
        await stage('r718_forest',1240,1120,'all');roc=1;await r(0,5);await fly();
        await castAssets(['苏芸','许云','刘员外','刘恒']);
        compose({team:['苏芸','许云'],guests:['刘员外','刘恒']});await r(5,8);
        await stage('cloud',0,0,'empty');roc=1;await r(8,11);await fly();await r(11);
        await bigTitle('孤星问道','第一卷 · 完',2300);return;
    }
  }
  // 每场落一个断点。自由活动阶段用原任务栏寻路，抵达目的地才继续。
  const gates={
    '10-1':['qingzhu_court','第十章 · 青云问茶：回青竹小院见洛尘'],
    '10-2':['qingzhu_upper_pavilion','青云问茶：与洛尘去云海大亭'],
    '10-9':['tj_hall','青云问茶：休整后前往天剑大殿集合'],
    '11-20':['r718_town','伏牛镇：到迎来客栈休整后启程','迎来客栈']
  };
  for(const [id,[map,q,pick]] of Object.entries(gates)){
    QUEST_ROUTE.RULES.unshift([new RegExp('^'+q),()=>({map,pick})]);
  }
  function checkpoint(id) {
    F().r850_next=id;
    S.quest=gates[id]?.[1]||(id==='done'?'第一卷 · 完':id.startsWith('10-')?'第十章 · 青云问茶':'第十一章 · 伏牛镇');
    (saveGame.ckpt||saveGame)();
  }
  async function restore(id) {
    await fadeOut(240);world.camFocus=null;SET_TOD('');
    if(id==='10-2'||id==='10-9')tileSetMap('qingzhu_court',...foot(1068,700),'down');
    else await R718.go('r718_town',id==='done'?1840:1400,id==='done'?1490:2370,'down');
    S.scene=drawMap;world.locked=true;release();cast=[];await fadeIn(320);
  }
  async function run(id) {
    if(state.busy||!lines[id])return;
    state.busy=true;
    world.locked=true;world.path=null;world.walkTarget=null;world.pending=null;
    window.QUEST_NAV?.stop();
    const hold=setInterval(()=>{if(!battle){world.locked=true;S.hud=false;}},90);
    try{
      while(dialog||choice||sysPanel||window.IG_OPEN?.()||R705.busy.v)await sleepMs(80);
      S.hud=false;
      if(!world.player)tileSetMap('qingzhu_court',...foot(1068,700),'down');
      for(let j=ids.indexOf(id);j<ids.length;j++){
        const k=ids[j], [chapter,n]=k.split('-').map(Number);
        if(k==='11-15'){await fadeOut(220);release();cast=[];}
        if(k==='11-11'){await fadeOut(220);release();cast=[];}
        state.id=k;state.line=0;
        if(chapter===11||n>=9)S.party=party.slice();
        else S.party=['luochen'];
        checkpoint(k);
        if(chapter===10)await scene10(n,k);
        else await scene11(n,k);
        const next=ids[j+1]||'done';
        if(next==='done'||gates[next]){
          await restore(next);checkpoint(next);break;
        }
      }
    }catch(e){
      console.error('R850',state.id,state.line,e);
      S.fade=0;S.scene=drawMap;
      state.error=String(e);
    }finally{
      clearInterval(hold);world.camFocus=null;world.locked=false;S.hud=true;state.busy=false;
    }
  }
  const oldSpot=R718.hooks.spot;
  R718.hooks.spot=async(map,spot)=>{
    if(map==='r718_town'&&spot.label==='迎来客栈'&&F().r850_next==='11-20'){
      if(await choose('迎来客栈',['休整一日，明早启程','再逛逛'])===0){partyRest();await run('11-20');}
      return true;
    }
    if(F().r850_next&&/天鹏/.test(spot.label))return true;
    return oldSpot?oldSpot(map,spot):false;
  };
  // 兼容 R705 结尾留在小院的旧档，以及中途退出后从上一场重开的自动档。
  setInterval(()=>{
    if(state.busy||!S.started||!S.flags||F().c9!==7||!world.map||R705.busy.v||battle||S.menu||world.locked||
      S.scene!==drawMap||dialog||choice||sysPanel||S.fade>.05||state.error||window.IG_OPEN?.())return;
    const k=F().r850_next||'10-1';
    if(!lines[k]||k==='11-20')return;
    const gate=gates[k];
    if(gate && world.mapName!==gate[0]){if(!F().r850_next)S.quest=gate[1];return;}
    run(k);
  },320);
  window.R850={state};
})();
