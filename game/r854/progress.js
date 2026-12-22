// R854 · 十级一境。存量、首通和卷册跟随存档。只在实际胜利后记战点。
window.R854=(()=>{
 const flags=()=>S.flags||={}, hero=()=>S.hero;
 const table=[1450,1650,1900,2150,2420,2700,2960,3200,3380,3540,3700,3890,4110,4360,4630,4920,5220,5530,5850,6180,6520];
 const need=l=>table[l-10]??Math.round(40*l**1.5);
 const sealed=()=>!window.R395_SKIP&&!flags().r854Awake&&!flags().c9&&!(flags().zm>=3);
 function projected(extra=0){
   let {lv,exp}=hero();exp+=extra;
   while(lv<90&&exp>=need(lv))exp-=need(lv++);
   return lv;
 }
 function label(){
   const h=hero();
   return h.lv>=90?'已圆满':h.lv===20&&sealed()&&h.exp>=need(20)?'暂存 '+h.exp+' · 引魂后 '+projected()+' 级':h.exp+' / '+need(h.lv);
 }
 function chapter(){
   const f=flags();
   return f.c9||f.zm>=6?9:f.zm?8:f.ly>=9?7:f.ly||f.auc>=3?6:f.auc||f.r854_c4?5:f.ch4?4:f.ch2_done||f.ch3_report?3:f.ch2_roam||f.ch2_depart?2:1;
 }
 function room(){
   const f=flags(),h=hero();if(f.tw_clear_6)return Infinity;
   let cap=[0,10,17,20,20,20,20,20,23,24][chapter()]+1;
   for(let i=1;i<=5;i++)if(f['tw_clear_'+i])cap=Math.max(cap,[0,25,27,28,30,31][i]);
   let left=-h.exp;for(let l=h.lv;l<cap;l++)left+=need(l);return Math.max(0,left);
 }
 const extra=n=>Math.min(n,room());
 function pill(){
   const f=flags(),h=hero();
   if(h.lv>=90||!itemCount('p_cuihun')||!f.tw_clear_6&&(f.r854Pills||0)>=3||!room()){toast('暂不能服用，淬魂丹已保留',1800);return 0}
   f.r854Pills=(f.r854Pills||0)+1;return extra(Math.round(need(h.lv)*.15));
 }
 function ensure(lv){
   const h=hero();if(h.lv>=lv)return;
   let x=-h.exp;for(let i=h.lv;i<lv;i++)x+=need(i);
   gainExp(Math.max(0,x));
 }
 function floor(){if(flags().c9>=7&&flags().tw_clear_5)ensure(29)}
 function story(id,n){
   const f=flags();if(f['r854_'+id])return;
   f['r854_'+id]=1;
   if(id==='c8'){f.r854Awake=1;gainExp(0);ensure(21)}
   if(n){gainExp(n);toast('修为 +'+n+' · '+hero().lv+' 级',2200)}
   if(id==='c9')floor();
   supply();
 }
 const king=[0,1886,2524,3220,3971,4500,5400],bonus=[0,700,800,900,1000,1100,0];
 function tower(n){return {r854Tower:n,exp:king[n]+bonus[n]}}
 function field(a,raw){
   const m=world.mapName;
   const x=/^wyt_f[12]/.test(m)?raw/4:/^(m_yy_|m_xx_b1|xt_road)/.test(m)||m==='lin_forest'&&flags().ch3_report?Math.round(raw)/4:raw;
   return {exp:Math.max(1,Math.round(x)),r854Point:m+'#'+a.r854Slot};
 }
 function victory(c,base){
   const f=flags(),n=c.r854Tower;
   if(n&&f['tw_clear_'+n])return 0;
   if(c.trial){
     if(!c.boss||f['r854Trial'+c.trial])return 0;
     f['r854Trial'+c.trial]=1;return extra([0,120,180,300][+c.trial.slice(-1)]||0);
   }
   let x=c.exp||base;
   if(c.r854Point){
     const points=f.r854Points||={},count=points[c.r854Point]||0;
     points[c.r854Point]=count+1;
     if(count){
       const k='r854Repeat'+chapter(),spent=f[k]||0,limit=Math.floor(need([0,10,15,18,19,19,20,20,21,24][chapter()])/2);
       x=extra(Math.min(Math.max(0,limit-spent),Math.round(x*(count===1?.35:.1))));
       f[k]=spent+x;return x;
     }
   }
   return x+Math.min(Math.max(0,room()-x),Math.round(x*(c.r854Wu||0)));
 }
 function ledger(){
   const h=hero();
   if(!h.books854){
     const total=h.books854=[2,3,4,5].map(v=>itemCount('juan'+v));
     for(const t of Object.values(S.skillLv||{}))for(let v=2;v<=t;v++)total[Math.min(v,5)-2]+=v>5?v-4:1;
   }
   return h.books854;
 }
 function book(id,n){if(/^juan[2345]$/.test(id)&&n>0)ledger()[+id[4]-2]+=n}
 function supply(){
   const f=flags(),total=ledger();
   const goals=f.c9>=7?[8,8,4,1]:f.r854_c4||f.auc?[6,5,2,0]:f.ch2_done?[4,2,0,0]:f.jiuyao_full?[1,0,0,0]:[0,0,0,0];
   const plus=f.tw_clear_5?[2,2,2,1]:f.tw_clear_4?[2,1,1,0]:f.tw_clear_2?[1,1,0,0]:[0,0,0,0];
   goals.forEach((g,i)=>{const d=g+plus[i]-total[i];if(d>0){const id='juan'+(2+i);addItem(id,d);tell(id,d)}});
 }
 // 走查 12-23：剧情补发的剑诀原来直接进包，玩家不知道拿到了 → 记下来，等没有对话、没有战斗、没有别的窗口的空当再弹「获得物品」
 const got={};let timer=0,calm=0;
 const free=()=>{try{return !!(S.started&&S.scene===drawMap&&world.map&&world.player&&!world.locked&&!world.hold&&!battle&&!dialog&&!choice&&!sysPanel&&!S.menu&&S.hud!==false&&!(S.fade>.05)
   &&!(window.IG_OPEN&&IG_OPEN())&&!(window.ITEMGET_ACTIVE&&ITEMGET_ACTIVE())&&!(window.LOADING_SHOWN&&LOADING_SHOWN()>0)&&!(window.MAP_LOADING&&MAP_LOADING()))}catch(e){return false}};
 function tell(id,n){
   if(!window.itemGet||!ITEM_DB[id])return;
   got[id]=(got[id]||0)+n;
   if(!timer)timer=setInterval(show,300);
 }
 async function show(){
   calm=free()?calm+1:0;if(calm<3)return;
   clearInterval(timer);timer=calm=0;
   const L=Object.entries(got).map(([id,n])=>({icon:'item:'+id,id,name:ITEM_DB[id].name,count:'×'+n,desc:ITEM_DB[id].desc||''}));
   for(const k of Object.keys(got))delete got[k];
   if(!L.length)return;
   world.locked=true;if(world.player)world.player.moving=false;
   try{await itemGet(L)}finally{world.locked=false}
 }
 function clear(n){flags()['tw_clear_'+n]=1;supply();floor()}
 function quota(){return Math.max(0,2-(flags()['r854Shop'+chapter()]||0))}
 function buy(n){flags()['r854Shop'+chapter()]=2-quota()+n}
 return {need,projected,sealed,label,chapter,room,pill,story,tower,field,victory,book,supply,clear,quota,buy};
})();
