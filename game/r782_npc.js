// R782 只覆盖已审的站姿，不修改原人物数据、逻辑或共享图集。
(() => {
  if (window.R782 || new URLSearchParams(location.search).get('npc782') === 'old') return;
  const actors = {
    tj_front: {胖师兄:'A1',赵师弟:'A2',壮汉弟子:'A4',大师兄:'A5',书生弟子:'A8',持剑女弟子:'H1',
      守殿弟子:'B1',执事:'B2',女执事:'B3',小弟子:'B4',守像老人:'D6'},
    tj_hall: {'宗主·叶擎苍':'I1',记功执事:'D8'},
    tj_shanmen: {山门执事:'C1',守碑长老:'C2',扫落叶的老仆:'C3',歇脚的行商:'C4',求道的少年:'C5',送儿子拜山的妇人:'C6'},
    tj_yunjie: {扫阶的杂役:'D2',巡山弟子:'D3'},
    tj_market: {灶膳摊大娘:'F5',百草轩:'H5',悬赏执事:'B2'},   // 12-19 长老悬赏：集市悬赏榜旁的悬赏执事借用已审的执事站姿
    qingzhu_garden2: {庄稼汉老秦:'F8'},
    xt_sect_court: {看榜的弟子:'I6',对练的女弟子:'H1',池边洗剑的女弟子:'A7'},
    xt_sect_hall: {侍立弟子:'B6',禀事弟子:'I6',候命弟子:'B7'}
  };
  const crowd = {c_a2:'A1',c_d1:'H2',c_a4:'H4',c_b6:'A8',c_d3:'H3',c_a6:'B4',c_d6:'A3',c_b5:'A4',c_d4:'A6'};
  const market = {npc_alchemist:'G1',npc_storyteller:'G2',npc_artificer:'G3',npc_peddler:'G4',
    npc_beast_keeper:'H6',npc_board_keeper:'G6','onlooker-2':'G7','onlooker-7':'G8'};
  'E1 E2 E3 E4 E5 E6 E7 E8 F1 F2 F3 F4'.split(' ').forEach((k,i)=>market['visitor-'+i]=k);
  function actor(a) {
    const id=world.mapName, group=actors[id];
    if (!group || !a || a.home || a.npc?.wander || a===world.player) return;
    const n=a.npc;
    if (id==='tj_front') {
      if (!n && a.label==='弟子') return crowd[a.key];
      if (!n && a.label==='赵师弟' && a.key==='w_zhao') return 'A2';
      if (n?.name==='女弟子') return n.key==='c_d3'?'A7':n.key==='c_d4'?'A6':null;
      if (n?.name==='外门弟子' && n.key==='c_d6') return 'A3';
    }
    if (n?.name) return group[n.name.replace(/\s/g,'')];
  }
  function baked(o) {
    if (!o) return;
    switch(world.mapName) {
      case 'tj_shanmen':
        if(o.id==='sf143_守山弟子_左') return 'C7';
        if(o.id==='sf143_守山弟子_右') return 'C8';
        break;
      case 'tj_scripture':
        if(o.id==='tianjian_guard_left_r14'||o.id==='tianjian_guard_right_r14') return 'D4';
        break;
      case 'tj_market':
        // 旧图访客会走动，不能使用单向站姿。
        if(o.r60 && o.pose?.action==='stand' && window.R779Maps?.get()?.market) return market[o.r60];
        break;
      case 'wbg_gate':
        if(o.r704 && o.clip==='guard0') return 'H7';
        if(o.r704 && o.clip==='guard1') return 'H8';
    }
  }
  const {boxes,tracks}={"boxes":{"A1":[94,15,228,483,110],"A2":[481,12,205,487,108],"A3":[842,14,203,480,122],"A4":[1236,9,192,490,94],"A5":[1638,5,226,493,108],"A6":[2015,27,216,470,106],"A7":[2405,5,175,493,85],"A8":[2782,11,186,486,96],"B1":[104,521,192,496,99],"B2":[484,517,202,502,93],"B3":[873,521,182,494,94],"B4":[1266,529,149,489,77],"B6":[1621,518,219,498,108],"B7":[2028,521,169,494,78],"C1":[2393,521,219,493,110],"C2":[2776,521,206,491,109],"C3":[100,1059,211,467,124],"C4":[458,1045,228,481,115],"C5":[874,1033,170,488,97],"C6":[1242,1040,172,481,101],"C7":[1638,1029,164,494,87],"C8":[2036,1032,165,491,84],"D2":[2371,1038,229,467,82],"D3":[2790,1031,187,481,95],"D4":[97,1543,190,480,100],"D6":[486,1547,193,488,94],"D7":[856,1544,208,494,107],"D8":[1247,1541,212,499,96],"E1":[1632,1546,220,492,111],"E2":[2011,1582,205,446,103],"E3":[2392,1541,229,502,111],"E4":[2768,1552,223,484,118],"E5":[60,2057,272,493,152],"E6":[461,2057,233,492,123],"E7":[790,2057,329,496,182],"E8":[1207,2056,261,495,148],"F1":[1637,2064,218,480,101],"F2":[2021,2063,184,481,89],"F3":[2375,2056,242,489,124],"F4":[2722,2062,295,482,148],"F5":[103,2578,209,483,109],"F8":[467,2564,240,497,120],"G1":[848,2571,231,493,117],"G2":[1234,2567,229,496,116],"G3":[1624,2568,212,498,110],"G4":[2002,2570,217,494,109],"G6":[2395,2562,209,500,102],"G7":[2782,2562,196,503,100],"G8":[69,3081,246,493,119],"H1":[439,3078,299,489,151],"H2":[865,3080,201,484,114],"H3":[1218,3079,209,485,102],"H4":[1624,3080,187,485,92],"H5":[1985,3074,245,501,149],"H6":[2398,3074,217,497,109],"H7":[2714,3074,247,500,135],"H8":[86,3586,236,500,101],"I1":[459,3594,243,492,122],"I6":[858,3592,200,495,103]},"tracks":{"G1":[0,0.58,0.73,0.58,0,-0.57,-0.71,-0.57],"G2":[0,0.62,0.79,0.62,0,-0.63,-0.8,-0.63],"G3":[0,0.45,0.57,0.45,0,-0.46,-0.58,-0.46],"G4":[0,0.51,0.66,0.51,0,-0.51,-0.65,-0.51],"H6":[0,0.49,0.63,0.49,0,-0.49,-0.62,-0.49],"G6":[0,0.53,0.67,0.53,0,-0.51,-0.65,-0.51],"H7":[0,-0.02,0.06,0.05,0.09,0.3,0.38,0.45,0.23,0.41,0.49,0.61,0.39,0.47,0.6,0.59,0.56,0.63,0.66,0.65,0.59,0.7,0.73,0.72,0.74,0.78,0.83,0.8,0.76,0.7,0.68,0.61,0.37,0.19,0.13,0.09,0.06,0.01,-0.03,-0.09,-0.1,-0.1],"H8":[0,0.02,0.05,0.1,0.13,0.18,0.23,0.31,0.35,0.43,0.52,0.6,0.48,0.51,0.77,0.88,0.85,0.88,0.88,0.86,0.89,0.87,0.88,0.87,0.88,0.89,0.87,0.9,0.84,0.83,0.73,0.63,0.61,0.5,0.41,0.39,0.26,0.11,0.11,0.07,0.05,0.08]}};
  const sheet=new Image();
  let ready=false;
  sheet.onload=()=>{ ready=sheet.naturalWidth===3072 && sheet.naturalHeight===4096; };
  sheet.src='r782/stand.webp?v=dsxD1219';
  // 仅在旧渲染器画人物的这一次调用内替换身体。保留原脚点、缩放、镜像、阴影、光环、标记及帧时钟。
  function render(fn,self,args,key) {
    const box=boxes[key];
    if (!box) return fn.apply(self,args);
    const prev=ctx.drawImage, own=Object.hasOwn(ctx,'drawImage');
    let used=false;
    ctx.drawImage=function(im,...p) {
      const [x,y,w,h]=p.slice(-4), sw=p.length===8?p[2]:im.width, sh=p.length===8?p[3]:im.height;
      if(used || (p.length!==4 && p.length!==8) || sw>=sh || sh<100 || !(h>0)) return prev.call(this,im,...p);
      used=true;
      const [sx,sy,bw,bh,foot]=box;
      const base=y+h*(sh===240?232/240:1);
      const f=tracks[key];
      const frame=f && p.length===8 ? p[0]/sw+8*p[1]/sh : 0;
      const rise=(f?.[frame]||0)*h/sh;
      const height=(sh===240?(key==='G8'?120:h)*.90:h)+rise;
      const scale=height/bh;
      return prev.call(this,sheet,sx,sy,bw,bh,x+w/2-foot*scale,base-height,bw*scale,height);
    };
    try { return fn.apply(self,args); }
    finally { if(own) ctx.drawImage=prev; else delete ctx.drawImage; }
  }
  const oldActor=drawActorT, oldBaked=drawBaked;
  drawActorT=function(a){const k=ready && actor(a);return k?render(oldActor,this,arguments,k):oldActor.apply(this,arguments);};
  drawBaked=function(o){const k=ready && baked(o);return k?render(oldBaked,this,arguments,k):oldBaked.apply(this,arguments);};
  window.R782={get ready(){return ready},actor,baked,render};   // 12-19 NPC换新：render 给 r1219npc/swap.js 用
})();
