// R848 §7、§9 · 人物等级和各重主效果（百分数或点数），固定技只有一档。
R854.skills={
 hero:{
  dianxing:{lv:[6, 8, 11, 21, 31],v:[140,155,170,185,200]}, // 天剑一式·点星
  xingluo2:{lv:[6, 9, 12, 22, 32],v:[125,138,151,164,177]}, // 星落
  zhenyue785:{lv:[20],v:[90]}, // 剑啸·震岳（天剑宗实玩修整A 12-18：作者要求 20 级才领悟；原为 6）
  pojun:{lv:[9, 10, 13, 21, 31],v:[105,117,130,143,156]}, // 破军剑意·天璇
  xingluo:{lv:[12, 15, 18, 23, 33],v:[140,155,170,185,200]}, // 破军剑阵·星罗
  xingyun:{lv:[21, 23, 26, 29, 35],v:[165,185,205,225,245]}, // 破军剑意·星陨
  tanlang:{lv:[9, 10, 13, 21, 31],v:[380,425,470,520,570]}, // 贪狼剑意·追魂
  jueying:{lv:[17, 19, 21, 25, 33],v:[500,560,625,690,755]}, // 贪狼剑意·绝影
  duopo:{lv:[25, 27, 29, 31, 36],v:[540,625,710,800,890]}, // 贪狼剑意·夺魄
  huti:{lv:[9, 10, 13, 21, 31],v:[18,20,22,24,26]}, // 护体
  ningshen:{lv:[13, 15, 18, 23, 32],v:[25,30,35,40,45]}, // 凝神
  juling:{lv:[16, 18, 20, 24, 33],v:[24,28,32,36,40]}, // 聚灵
  doubleStar:{lv:[13],v:[12]}, // 九曜·双星照
  tunshi:{lv:[15, 17, 20, 24, 32],v:[165,180,195,210,225]}, // 纳月·吞噬
  sun:{lv:[81],v:[400]}, // 破军剑阵·太阳
 },
 yunting:{
  dianxing:{lv:[6, 8, 11, 21, 31],v:[165,180,195,210,225]}, // 天剑一式·点星
  qunxing:{lv:[6, 9, 12, 22, 32],v:[135,150,165,180,195]}, // 天剑二式·群星
  shaxing:{lv:[21, 23, 26, 29, 35],v:[270,300,330,360,390]}, // 天剑三式·杀星
  qianggong:{lv:[6, 9, 13, 21, 31],v:[15,17,19,21,23]}, // 强攻
  jifeng:{lv:[15, 17, 20, 24, 33],v:[18,21,24,27,30]}, // 疾风
  boming:{lv:[18, 20, 23, 27, 34],v:[35,40,45,50,55]}, // 搏命
  fengmai797:{lv:[15],v:[100]}, // 雷印·封脉（12-23 挪后：什么时候会了看 r1004/fengmai.js）
  ult:{lv:[11],v:[340]}, // 九天神雷
  yunlei:{lv:[13, 16, 20, 24, 33],v:[140,155,170,185,200]}, // 云雷踏影
 },
 linxue:{
  dianxing:{lv:[6, 8, 11, 21, 31],v:[150,165,180,195,210]}, // 天剑一式·点星
  qunxing:{lv:[6, 9, 12, 22, 32],v:[120,135,150,165,180]}, // 天剑二式·群星
  shaxing:{lv:[21, 23, 26, 29, 35],v:[240,270,300,330,360]}, // 杀星（寒冰）
  shuangjia:{lv:[13, 15, 18, 23, 32],v:[8,9,10,11,12]}, // 霜甲
  bingxin:{lv:[15, 17, 20, 24, 33],v:[1,1,1,1,2]}, // 冰心
  bingdun:{lv:[18, 20, 23, 27, 34],v:[28,32,36,40,44]}, // 冰盾
  ult:{lv:[15],v:[150]}, // 大雪纷飞
  bingfeng:{lv:[17, 19, 21, 25, 33],v:[90,100,110,120,130]}, // 冰封
  r681xh:{lv:[19, 21, 24, 28, 34],v:[8,9,10,11,12]}, // 雪落回春
 },
 shenle:{
  qingxin:{lv:[11, 13, 16, 19, 23, 31, 36],v:[60,84,108,132,156,180,240]}, // 九音录·仙音镇魂
  qxq:{lv:[11, 13, 16, 21, 31],v:[30,34,38,42,46]}, // 清心曲
  yinzhang:{lv:[21, 23, 26, 29, 35],v:[16,18,20,22,24]}, // 音障
  r681fx:{lv:[18],v:[100]}, // 风弦
  dichen785:{lv:[11],v:[5]}, // 清商·涤尘
  ult:{lv:[15],v:[185]}, // 九音录·寂灭仙曲
  r681wl:{lv:[21],v:[60]}, // 九音录·万籁归元
  shenfa:{lv:[22, 24, 27, 30, 35],v:[135,150,165,180,195]}, // 神罚仙音
  jiuyinhe:{lv:[24, 26, 28, 30, 36],v:[16,18,20,22,24]}, // 九音灵河
  r681tm:{lv:[24],v:[1]}, // 心弦·替命
  r681hh:{lv:[22],v:[30]}, // 回魂引
 },
 luochen:{
  guangming:{lv:[1],v:[135]}, // 光明本源
  heian:{lv:[1],v:[335]}, // 黑暗本源
  riyue:{lv:[21],v:[180]}, // 日月轮转
  shikong:{lv:[24],v:[150]}, // 时空错乱
  liuguang785:{lv:[1],v:[1.6]}, // 昼夜·流光
 }
};
(()=>{
 const R=R854, db=R.skills;
 const pre={xingluo:['pojun',2,'天璇'],xingyun:['xingluo',3,'星罗'],jueying:['tanlang',3,'追魂'],duopo:['jueying',4,'绝影']};
 const extra={zhouye:1,jinwu:1,distortion:18,wanyao:21,r666_hm:21,tunshi:15,xl_wushang:6};
 const h=()=>S.hero,f=()=>S.flags||={},level=(w,k)=>k==='fengmai797'&&f().r1004_fm?1:db[w]?.[k]?.lv[0]??extra[k]??1;
 const gate=(w,k)=>k!=='fengmai797'||!!f().r1004_fm;
 const cap=(w,k)=>k==='fengmai797'?(gate(w,k)?1:0):(db[w]?.[k]?.lv||[1]).filter(x=>x<=h().lv).length;
 const val=(w,k,t=SKILL_TIER(w,k))=>{
   const a=db[k==='tunshi'?'hero':w]?.[k]?.v;
   return a?.[Math.min(t,a.length)-1];
 };
 const team=w=>w==='hero'||S.party?.includes(w);
 const pass=k=>{const q=pre[k];return !!(q&&h().skills.includes(q[0])&&SKILL_TIER('hero',q[0])>=q[1])};
 const granted=k=>f()['r854_'+k]||k==='xingluo'&&f().ch2_done||k==='xingyun'&&f().r854Awake||k==='tunshi'&&f().yt_tunshi;
 window.SK_REQ=k=>{
   if(h().lv<level('hero',k))return false;
   if(pre[k])return granted(k)||pass(k);
   if(k==='tunshi')return !!granted(k);
   if(k==='sun')return !!(f().jiuyao_full&&f().sun_unlocked);
   if(k==='tanlang'||k==='pojun')return !!f().jiuyao_full;
   return true;
 };
 function sync(){
   const s=h().skills;if(!s)return;
   for(const k of [...Object.keys(pre),'tunshi','sun']){
     if(!s.includes(k)&&SK_REQ(k)){s.push(k);(h().learnQ||=[]).push(k)}
   }
   if(f().r854Thunder&&h().lv>=11&&team('yunting'))f().yt_jiutian=1;
 }
 function grant(k){f()['r854_'+k]=1;sync()}
 const ignore={jueying:[0,0,30,30,50],duopo:[20,25,35,40,45],shaxing:[10,15,20,25,30]};
 function tiers(w,k){
   return db[w]?.[k]?.v.map((v,i)=>{
     const p=v+'%',a='群体 · 威力 '+p,b='单体 · 威力 '+p,ig=ignore[k]?.[i];
     const text={
      dianxing:b+'，穿盾',tanlang:b+'，穿盾',jueying:b+(ig?'，忽防 '+ig+'%':'，穿盾'),
      duopo:'主目标 '+p+'，仅首段忽防 '+ig+'%，群段 '+(50+10*i)+'%',
      zhenyue785:a+'，追击最低血量者 95%',pojun:a+'，自身减伤 20% 两回合',
      xingluo:a+'，全队减伤 10% 一回合',xingyun:a+'，全队减伤 15% 两回合',
      huti:'全队减伤 '+p+'，持续 '+(i>=2?3:2)+' 回合',ningshen:'下一招伤害 +'+p,juling:'全队回复 '+v+' 灵力',
      doubleStar:'天璇命中后，下次追魂命中同一敌人增伤 12%',tunshi:b+'，吸取实伤的 '+(30+2*i)+'%，邪修 ×1.25',
      sun:'剑雨合计 400%，终击每敌 320%，仅终击忽防 40%',shaxing:b+'，本击忽防 '+ig+'%',
      qianggong:'全队攻击 +'+p,jifeng:'全队速度 +'+p+'，推条 10',boming:'自身攻击 +'+p+'，受伤 +25%',
      fengmai797:'最多三敌禁疗至下次行动结束',yunlei:b+'，行动条至少 '+(40+i*2),
      shuangjia:'全队回复 '+p+'，两回合内抵挡一次直伤',bingxin:'全队解控，免控 '+v+' 回合，回灵 '+Math.min(12,i*4),
      bingdun:'单人护盾 '+p+'，破盾反冻',bingfeng:b+'，冻结一回合',r681xh:'群疗 '+p+'，之后三回合各回 '+v/2+'%',
      qingxin:a+'，忽防 70%，定身 '+[15,18,21,24,27,30,40][i]+'%',qxq:'单体治疗 '+p+'，解除冻晕',
      yinzhang:'全队护盾 '+p+'，减伤 '+(8+i)+'% 两回合',r681fx:'指定另一队友立即行动',dichen785:'全队净化毒、烧、冻、晕、慢',
      r681wl:'存活队友治疗 60%、回灵 50%，净化异常',shenfa:a+'，三段各忽防 70%',jiuyinhe:'群体治疗 '+p+'，回怒 '+(8+i)+'，自身减半',
      r681tm:'三回合内抵挡一次致命伤，保留 1 血',r681hh:'复活一人，基础治疗 30%，每战一次',
      guangming:a+'，复起队友，气血至少 40%',heian:'最高血者 335%，仅重击忽防 35%，其余各 90%',
      riyue:a+'，全队治疗 12%，敌条 −40',shikong:'群伤 150%，忽防 30%（满夜同向 50%），群疗 8%',
      liuguang785:'全队行动加速至 1.6 倍，流转时 2 倍',
      ult:w==='shenle'?a+'，忽防 70%，群疗 15%':w==='yunting'?a+'，麻痹 30%':a+'，冻结一回合'
     };
     return text[k]||a;
   });
 }
 function info(w,k,I){
   const d=db[w]?.[k];if(!d)return I;
   I.max=d.lv.length;I.tier=Math.min(I.max,SKILL_TIER(w,k));I.desc=tiers(w,k)[I.tier-1];
   if(k==='yunlei'){I.book=null;I.why='装备云雷四件或第九章永久领悟'}
   if(k==='sun'){I.learned=SK_REQ(k);I.why='81 级、剑典完本并领悟终式'}
   if(k==='fengmai797'){I.learned=gate(w,k);I.why=I.learned?'林雪入队以后领悟':I.why}
   if(k==='tunshi'&&!I.learned)I.why='15 级，白衣传授';
   if(I.book){I.book.lv=d.lv[0];I.book.lvok=team(w)&&cap(w,k)>0}
   if(!team(w)||!cap(w,k)){
     I.learned=false;I.ready=false;I.why=!team(w)?'等待入队':k==='fengmai797'?'林雪入队以后，15 级领悟':d.lv[0]+' 级可学';
   }
   return I;
 }
 function need(w,k,I){
   const t=I.tier+1;if(t>I.max)return null;
   const v=Math.min(t,5),lv=db[w][k].lv[t-1],free=w==='hero'&&t===2&&pass(k);
   return {t,lv,item:'juan'+v,n:free?0:Math.max(1,t-4),cap:cap(w,k),capTxt:'升重需 '+lv+' 级',label:free?'前招已成，免卷二':'《剑诀·卷'+SKT.CN[v]+'》'};
 }
 Object.assign(R,{val,ignore,level,cap,gate,grant,sync,tiers,info,skillNeed:need,team});
 for(const [w,list] of Object.entries(db))for(const [k,d] of Object.entries(list)){
   const x=SK4.X[w]?.[k],lv=d.lv[0];
   if(x){x.lv=lv;x.max=d.lv.length;
     const b=ITEM_DB[SK4.bookId(w,k)];
     if(b?.sk4){b.eff=lv+' 级参悟';b.desc=tiers(w,k)[0]+'。'+lv+' 级在技能页参悟。'}
   }
   if(w==='hero'&&SKILL_DB[k]&&!x)SKILL_DB[k].lv=lv;
   if(ALLY_SKILLS[k]&&w==='yunting')ALLY_SKILLS[k].lv=lv;
   if(SK4.LVNEED[k])SK4.LVNEED[k]=lv;
 }
 for(const q of SQ_DEFS){
   const x={hide:30,gold:75,spider:100,elite:125,yy_ghost:105,qy_ledger:190,qy_wine:75,qy_tassel:90,qy_dice:80,xt_story:70,xt_lamps:155,xt_room3:170,xt_fake:190,xt_thirty:225,xt_lamp:275,dx_east:225,r375_qin:65,r375_yun:55,r375_yan:50}[q.id];
   if(x)q.reward.exp=x;
 }
 Object.assign(ITEM_DB.juan5,{price:1200,xs:100,desc:'31 级起，典籍阁每章可兑换两册。'});
 ITEM_DB.bk_yt_jiutian.desc='云霆 11 级可参悟。四雷群攻合计 340%，麻痹 30%。';
 function exchange(){
   const n=itemCount('bk_yunting_yunlei');if(n){delete h().bag.bk_yunting_yunlei;addItem('juan3',n);toast('云雷旧谱换得卷三 ×'+n,2200)}
 }
 R.restore=()=>{exchange();sync();R.supply()};
 const books=R779Books;
 window.R779Books=()=>{
   const ids=books();
   if(h().lv>=31&&R.quota())ids.push('juan5');
   for(const [w,k] of [['linxue','r681xh'],...['r681hh','r681tm','shenfa','jiuyinhe'].map(k=>['shenle',k])]){
     const id=SK4.bookId(w,k);
     if(team(w)&&!SK4.learned(w,k)&&!itemCount(id))ids.push(id);
   }
   return [...new Set(ids)];
 };
})();
// R854 补 · 学习弹窗和技能说明里的旧数值，改成 R848 一重数值（只改文字，不动特效和动作）。
(()=>{
 const D={
  hero:{
   zhenyue785:'全体剑伤 90%，打断可打断的蓄力与吟唱。再对出手时气血最低者追击 95%。冷却 2 回合。',
   xingyun:'星陨剑阵：剑芒坠击全体敌人，全队减伤 15%，持续两回合',
   huti:'破军剑气化作屏障：全队减伤 18%，两回合',
   ningshen:'闭目凝意，星光聚于剑尖：自身下一招伤害 +25%',
   juling:'九曜星辰洒落星光：全队回复 24 灵力（冷却 2 回合）',
   tunshi:'以纳月之力吞噬敌人：实际伤害的 30% 化为自身气血（整招最多回自身上限 25%），对邪修伤害 +25%'
  },
  yunting:{
   qianggong:'雷纹落在全队武器上：全队攻击 +15%，两回合',
   jifeng:'雷霆绕场一周：全队速度 +18%、行动条推进 10，两回合',
   boming:'周身雷光暴涨：自身攻击 +35% 三回合，但所受伤害 +25%',
   yunlei:'化雷光残影瞬至敌前先手一剑：单体 140%，出招后行动条至少 40'
  },
  linxue:{
   shuangjia:'全队回复 8% 气血，两回合内各抵挡一次直接攻击（单次最多挡 30% 气血，冷却 3 回合）。冰盘不会叠加',
   bingxin:'冰莲绽放：全队解除冰封、麻痹、定身，一回合内免疫控制（冷却 3 回合）',
   bingdun:'给气血最少的队友凝一面冰晶盾：吸收其 28% 上限气血的伤害，两回合',
   bingfeng:'寒气自地面升起封住单体：伤害 90%，尝试冻结一回合（首领冻后两回合免疫）',
   r681xh:'细雪落满全队：立刻回复 8% 气血，之后三回合每回合再回 4%（冷却四回合）'
  },
  shenle:{
   yinzhang:'无数音符结成音律之墙：全队护盾 16% 上限气血，并减伤 8%，两回合（冷却 3 回合）',
   shenfa:'漫天音符与音波环压落：全体敌人 135% 魂伤（三段，对普通目标各忽防 70%）'
  }
 };
 for(const [w,list] of Object.entries(D))for(const [k,t] of Object.entries(list)){
   const x=SK4.X[w]?.[k];if(x){if('desc' in x||!('d' in x))x.desc=t;if('d' in x)x.d=t}
   if(w==='hero'&&SKILL_DB[k])SKILL_DB[k].desc=t;
   if(w!=='hero'&&window.ALLY_SKILLS?.[k]&&w==='yunting')ALLY_SKILLS[k].desc=t;
 }
})();
