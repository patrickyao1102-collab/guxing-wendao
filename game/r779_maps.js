// R777 二轮。单图解码、校验、整组提交。?maps=old 重载原图。
(()=>{
  const market='tj_market', ids=['qingzhu_bamboo', 'qingzhu_garden2', 'qingzhu_garden2_watch_room', 'qingzhu_kitchen', 'qingzhu_room_afu', 'qingzhu_room_qinghe', 'qingzhu_room_xiaotao', 'qingzhu_steward_room', 'r634_study', 'tj_forbidden', 'tj_front', 'tj_hall', 'tj_library', 'tj_luoxing', 'tj_market', 'tj_room', 'tj_scripture', 'tj_shanmen', 'tj_xiashan', 'tj_yj_b', 'tj_yj_c', 'tj_yunjie', 'wbg_gate', 'wbg_vault', 'xt_sect_court', 'xt_sect_hall', 'xt_sect_rest'];
  ids.push('xt_road','hf_valley','hf_camp','qy_shelter');
  // 天剑宗实玩修整A 12-18：作者实玩说新版藏经阁一层太暗、布局也变了、往左走会卡住——一层先整张换回 R777 之前的老版（r646 拼接版）。
  //   r777/tj_library 的文件都留着不删；要接回新版把下面这行删掉即可。（卡住的病根是竹林侧廊落脚点，已在 r1218a/tj_fix.js 修）
  if(ids.includes('tj_library'))ids.splice(ids.indexOf('tj_library'),1);
  // 作者 12-19 17:30：黑风谷、黑风寨的 R777 第28轮是整张生成（剪切法）太糊——两张都换回原来的拼接版（cx2 旧图）。r777/hf_* 文件留着不删。
  ['hf_valley','hf_camp'].forEach(k=>{if(ids.includes(k))ids.splice(ids.indexOf(k),1);});
  const ready=new Map(),failed={},old=new URLSearchParams(location.search).get('maps')==='old';
  const P=([x,y])=>[x/64-.5,y/64-.8];
  const get=(id=world.mapName)=>ready.get(id);
  const worldRect=(b,name)=>ctx.drawImage(b.images[name],b.x0,b.y0,b.w,b.h);
  function marketSky18(ctx,b,t){
   if(!b.clouds18||!b.images['mist18.png'])return;
   const sky=b.images['mist18.png'],cam=world.cam;
   if(cam && cam.y>425)return;
   ctx.save();
   const alpha=ctx.globalAlpha,s=t*Math.PI/18,dx=132*Math.sin(s),dy=10*Math.cos(s);
   function bank(x,y,w,h,a,idx){
    ctx.globalAlpha=alpha*a;
    ctx.drawImage(sky,0,[0,291,431][idx],2172,[275,160,292][idx],x,y,w,h);
   }
   bank(-452+dx,-26+dy,2220,220,.58,2);
   bank(1087-.74*dx,-38-dy,2400,188,.6,0);
   bank(2937+dx,0,2510,266,.47,2);
   function crane(x,y,sc,phase){
    ctx.save();ctx.translate(x,y);ctx.scale(sc,sc);ctx.rotate(-.08+.042*Math.sin(phase-.7));
    const ink='#253b55',snow='#fffdf5',wing='#dee9f8';
    function shape(d,fill,line,width=.8){
     const p=new Path2D(d);
     if(fill){ctx.fillStyle=fill;ctx.fill(p)}
     if(line){ctx.lineWidth=width;ctx.strokeStyle=line;ctx.stroke(p)}
    }
    ctx.globalAlpha=alpha*.91;ctx.lineJoin='round';ctx.lineCap='round';
    shape('M-8 0L-32 4M-9 2L-31 6',null,ink,1.25);
    function flap(f){
     ctx.save();ctx.translate(1,0);
     let u=Math.sin(phase+.12*f),v=Math.sin(phase-.49+.12*f);
     ctx.transform(f===1?1:.88,0,.28*f,-(.73*u+.26*v+.21*f),0,0);
     shape('M-10 2 Q-12 15 -23 27 Q-19 27 -17 25 L-19 29 L-13 26 L-14 29 Q-1 25 3 15 L7 3Z',ink);
     shape('M-11 0Q-10 10 -16 19L-11 16L-11 19L-7 16L-7 18Q-1 16 3 13Q10 5 7 0Z',f===1?wing:snow,'#6b839f');
     shape('M4 1 Q4 8 -8 14 Q-1 4 -3 2',f===1?'#99aecb':'#c7d5ea');
     ctx.restore();
    }
    flap(1);
    shape('M-16 0Q-5 -5 6 -3L23 -6L26 -4 Q10 -1 7 1 Q-2 6 -16 0Z',snow,'#58677c');
    shape('M9 -.8L21 -5 Q25 -10 28 -5 L36 -5L26 -3L22 -3L10 .4Z',ink);
    shape('M21 -5Q24 -10 27 -6Z','#cb4435');
    flap(-1);ctx.restore();
   }
   const x=((t*76+1550)%5650)-130;
   for(let i=0;i<2;i++){
     const k=t-i*.7;
     crane(x-96*i,87+45*i+18*Math.sin(.71*k)+3.2*Math.sin(k*4.3),i?.72:.97,4.3*k+.43*Math.sin(1.4*k));
   }
   bank(-500-dx*.6,130+dy,1953,147,.35,1);
   bank(2151+dx*.53,84-dy,2384,165,.29,1);
   ctx.restore();
  }
  function loop(b,plane,t){
    for(const f of b.fx)if(f.plane===plane){
      const i=Math.floor(t*f.fps+(f.phase||0))%f.n;
      ctx.save();ctx.globalCompositeOperation=f.blend||'source-over';
      ctx.drawImage(b.images[f.file],i%f.cols*f.fw,Math.floor(i/f.cols)*f.fh,f.fw,f.fh,f.x,f.y,f.w,f.h);ctx.restore();
    }
  }
  // 天剑宗实玩修整A 12-18：夜色层浓度由 r1218a/tj_fix.js 的 R1218A_DIM 给（天剑宗各图 .5；二层点灯后褪到 0），没有就照旧。
  const DIM1218=id=>{try{const v=window.R1218A_DIM?.(id);return typeof v==='number'?v:1}catch(e){return 1}};
  const period=b=>['r634_study','tj_luoxing'].includes(b.mapId)||(/^tj_(scripture|library|forbidden)$/.test(b.mapId)&&S.flags.lib_ch1)?'night':window.TOD?.();
  // 第28轮只换美术件。谷门继续调用 R704 的开门状态机和门后光效，门楼沿用新图。
  if(!old){
    const drawBase28=drawBaked;
    let opening28=null;
    drawBaked=function(o,now){
      if(o?.r60 && (o.r60==='onlooker-4'||o.r60==='m-deer'||o.r60==='m-crane') && get()?.market && window.R80_MODE?.()!=='day')return track35(o,()=>drawBase28.apply(this,arguments));
      if(!o?.r704||o.kind!=='gate'||!get('wbg_gate')?.retain28)return drawBase28.apply(this,arguments);
      if(!S.flags.wbg_gate){opening28=null;return}
      // 只露出原动画的门洞，双扇沿自己的纹理滑走，闭门时不叠旧门。
      if(opening28===null)opening28=R704.ST.glow>0?now:now-1;
      const half=Math.min(97,Math.max(0,Math.floor((now-opening28)*24)*97/7));
      {
        const b=get('wbg_gate'),facade=b.objects.find(p=>p.uid==='r28_wbg_gate_0');
        const [file,u,v]=facade.src;
        for(const i of [-1,1]){
          const X=i<0?1039:1200;
          ctx.save();ctx.beginPath();ctx.rect(X,233,161,355);ctx.clip();
          ctx.drawImage(b.images[file],u+X-facade.x,v+233-facade.y,161,355,X+i*half,233,161,355);
          ctx.restore();
        }
      }
      ctx.save();ctx.beginPath();ctx.rect(1200-half,233,2*half,355);ctx.clip();
      try{return drawBase28.apply(this,arguments)}finally{ctx.restore()}
    };
  }
  function motion28(b,t){
    if(!b.retain28)return;
    ctx.save();ctx.globalCompositeOperation='screen';
    for(const [x,y,w,h] of b.water28){
      const falls=h>w;
      ctx.save();ctx.beginPath();ctx.ellipse(x,y,w,h,0,0,Math.PI*2);ctx.clip();
      ctx.strokeStyle='#b2f6ff';
      for(let i=0;i<19;i++){
        const phase=(t*(falls?.54:.17)+i*.618034)%1;
        const u=Math.sin(35.78*i),v=(phase-.5)*1.8;
        ctx.globalAlpha=(falls?.34:.37)*Math.sin(phase*Math.PI)**2;
        ctx.lineWidth=1+(i%3)*.62;ctx.beginPath();
        if(falls){ctx.moveTo(x+u*w*.85,y+v*h);ctx.lineTo(x+u*w*.8,y+(v+.38)*h)}
        else {const a=x+u*.68*w+4*Math.sin(t+i),z=y+v*h;ctx.moveTo(a-7,z);ctx.quadraticCurveTo(a,z+1.7,a+9,z)}
        ctx.stroke()
      }
      ctx.restore()
    }
    for(const [x,y] of b.fire28)for(let i=0;i<11;i++){
      const f=(t*.68+i*.618)%1;
      ctx.fillStyle=i%2?'#ffe47e':'#ff8c44';ctx.globalAlpha=.88*Math.sin(f*Math.PI);
      ctx.beginPath();ctx.ellipse(x+Math.sin(i*17+t*2)*(16-10*f),y-f*f*47,1.8,8*(1-f)+1,.17*Math.sin(t*5+i),0,Math.PI*2);ctx.fill()
    }
    ctx.restore()
  }
  // 仅记录实际提交的帧和变换，避免沿用旧图人物位置、默认比例或动画首帧。
  const rim35=[];
  function track35(o,draw){
    const prev=ctx.drawImage, own=Object.hasOwn(ctx,'drawImage');
    ctx.drawImage=function(im,...r){
      if(r.length===8)rim35.push({o,im,r,m:ctx.getTransform()});
      return prev.call(this,im,...r);
    };
    try{return draw()}finally{if(own)ctx.drawImage=prev;else delete ctx.drawImage}
  }
  // 取脚底排序后的可见画面，以活动精灵轮廓作月光遮罩。前景玩家不会被重绘的灵兽盖住。
  function marketLight35(b){
    if(!b.market||!rim35.length)return;
    const patches=[];
    for(const {o,im,r,m} of rim35){
      const [x,y,w,h]=r.slice(4), u=m.a*x+m.e,v=m.d*y+m.f;
      const left=Math.floor(Math.min(u,u+m.a*w))-2,top=Math.floor(Math.min(v,v+m.d*h))-2;
      const width=Math.ceil(Math.abs(m.a*w))+5,height=Math.ceil(Math.abs(m.d*h))+5;
      if(left>=ctx.canvas.width||top>=ctx.canvas.height||left+width<=0||top+height<=0)continue;
      const buf=o.moon35??=document.createElement('canvas');
      if(buf.width!==width||buf.height!==height){buf.width=width;buf.height=height}
      const c=buf.getContext('2d');
      c.clearRect(0,0,width,height);c.save();
      c.setTransform(m.a,m.b,m.c,m.d,m.e-left,m.f-top);
      c.drawImage(im,...r);
      c.resetTransform();c.globalCompositeOperation='source-in';
      c.drawImage(ctx.canvas,left,top,width,height,0,0,width,height);
      c.restore();
      patches.push([buf,left,top,o.r60==='onlooker-4'?.54:.44]);
    }
    rim35.length=0;
    return patches;
  }
  function high(b,t){
    if(b.r871)return b.r871.high(t);   // R871 星湖：自带 207/208 夜层
    motion28(b,t);
    loop(b,'front',t);
    const day=period(b);
    const night=b.market?window.R80_MODE?.()!=='day':day==='night';
    // 天剑宗实玩修整A 12-18：作者「夜里不要太暗，宁亮勿暗」——天剑宗各图夜色层只盖一半（外院 / 二层接近老版的明快）。
    const k=(night?1:day==='dusk'?.55:day==='dawn'?.24:0)*DIM1218(b.mapId);
    if(k){
      const moon=marketLight35(b);
      ctx.save();ctx.globalAlpha*=k;ctx.globalCompositeOperation=b.nightBlend||'source-over';worldRect(b,b.night);
      ctx.globalCompositeOperation='screen';worldRect(b,b.glow);
      if(moon?.length){
        ctx.save();ctx.resetTransform();ctx.globalCompositeOperation='source-over';
        for(const [image,x,y,gain] of moon){ctx.globalAlpha=k*gain;ctx.drawImage(image,x,y)}
        ctx.restore();
      }
      // 同一帧的灵兽透明像素回填月光，避免照亮整片湖。
      if(b.market&&b.images['life24.webp']){
        const emit24=b.tick24??performance.now()*.001;
        for(const o of b.objects)if(o.loop24){
          const frames=o.loop24,frame=frames[Math.floor(emit24*frames.length/8)%frames.length];
          if(!frame)continue;
          const [l,u,w,h,dx,dy]=frame;
          ctx.globalAlpha=k*(o.id==='白螭24'?.7:.27);
          ctx.drawImage(b.images['life24.webp'],l,u,w,h,o.x+o.w/2+dx,o.y+o.h/2+dy,w,h);
        }
      }
      ctx.restore();}
  }
  // 大殿两种灯共用原图集。分离贴图自带的蓝灰底色，按灯座轮廓另投接地影。
  function prepareHallLamps(b) {
    const cache=new Map();
    for(const o of b.objects){
      if(o.id!=='cloud_lamp_r33')continue;
      const [file,x,y,w,h]=o.src,key=o.src.join('/');
      if(!cache.has(key)){
        const layer=document.createElement('canvas'),pad=8;
        layer.width=w+pad*2;layer.height=h+pad;
        const c=layer.getContext('2d');
        c.drawImage(b.images[file],x,y,w,h,pad,0,w,h);
        const pixels=c.getImageData(pad,0,w,h),rgba=pixels.data;
        for(let i=3;i<rgba.length;i+=4){
          const a=rgba[i],foot=i>4*w*h*.75;
          const floor=foot?157:96;
          rgba[i]=255*Math.max(0,a-floor)/(255-floor);
        }
        c.putImageData(pixels,pad,0);
        c.globalCompositeOperation='destination-over';
        c.translate(layer.width/2,h*.95);c.scale(1,.235);
        const shadow=c.createRadialGradient(0,0,0,0,0,w*.58);
        shadow.addColorStop(0,'rgba(45,33,26,.52)');
        shadow.addColorStop(.52,'rgba(55,41,31,.29)');
        shadow.addColorStop(1,'rgba(59,46,36,0)');
        c.fillStyle=shadow;c.fillRect(-w,-w,2*w,2*w);
        cache.set(key,{layer,pad});
      }
      o.hallLamp=cache.get(key);
    }
  }
  function placeGateScribe(def){
    const n=def.npcs.find(o=>o.cx==='gate_scribe');
    if(!n)return;
    // 与对话共用落脚点。若角色先于新图资源创建，同步本次入场。
    [n.c,n.r]=P([1416,1778]);
    if(world.mapName==='tj_shanmen'){
      const actor=world.actors.find(a=>a.npc===n);
      if(actor){actor.x=1416;actor.y=1778;}
    }
  }
  // R793 只处理这两张图的物件和脚底格。异步读档时与正常跨图时共用。
  function place793(b,T){
    const block=(x,y,w,h,value=1)=>{
      for(let row=y;row<y+h;row++)T.block[row].fill(value,x,x+w);
    };
    if(b.mapId==='tj_yj_c'){
      // 原东桥标点贴右边界。提示移至出口内可站立的格中心，触发区和落脚点不变。
      const bridge=T.doors.find(d=>d.edge&&d.to==='tj_luoxing');
      if(bridge){bridge.spotAt=[1848,552];bridge.label='落星坡';}
      block(18,33,3,3,0); // 旧青龙底座南侧
      block(18,31,5,3);  // 青龙
      block(14,48,5,3);  // 白虎避开西栏
      block(59,33,3,1,0);
      block(58,30,5,3);  // 朱雀
      block(59,52,5,4);  // 玄武
      block(72,9,10,3);  // 玉台
    }else if(b.mapId==='tj_luoxing'){
      // 法阵已在地面层。只关旧光圈，保留原来的双向出口和落脚点。
      const gate=T.doors.find(d=>d.edge&&d.to==='tj_yj_c');
      if(gate)gate.noGlow=true;
      block(18,18,3,2);block(36,18,3,2);
      block(20,26,2,1);block(35,25,2,1);
    }
  }

  // 原夜色乘色层含旧剑魂和九环仪的轮廓。只在内存中柔化旧轮廓，
  // 再按物件透明度让出自身亮度。原地面、星图、夜色和光晕文件均不改。
  function lights793(b){
    const shade=document.createElement('canvas');
    const original=b.images[b.night];
    shade.width=original.width;shade.height=original.height;
    const c=shade.getContext('2d'),sx=shade.width/b.w,sy=shade.height/b.h;
    c.drawImage(original,0,0);
    c.scale(sx,sy);
    if(b.mapId==='tj_yj_c'){
      // 剑后两盆松随剑格让位，去掉旧位置的夜光剪影。
      const patches=[[884,211,105,95],[293,318,99,91],
        [256,331,123,213],[179,584,112,212],[900,305,129,213],[929,670,114,218],[1145,3,178,190]];
      for(const [x,y,w,h] of patches){
        const small=document.createElement('canvas');
        small.width=5;small.height=h<100?3:9;
        const s=small.getContext('2d');
        s.imageSmoothingQuality='high';
        s.drawImage(original,x*sx,y*sy,w*sx,h*sy,0,0,small.width,small.height);
        c.save();c.beginPath();c.rect(x,y,w,h);c.clip();
        c.drawImage(small,x,y,w,h);c.restore();
      }
    }
    const atlas=b.images['r793.webp'],mask=document.createElement('canvas');
    mask.width=atlas.width;mask.height=atlas.height;
    const m=mask.getContext('2d');
    m.drawImage(atlas,0,0);m.globalCompositeOperation='source-in';
    m.fillStyle='#eef5ff';m.fillRect(0,0,mask.width,mask.height);
    for(const o of b.objects){
      if(o.src[0]!=='r793.webp')continue;
      const [,u,v,w,h]=o.src;
      c.globalAlpha=o.sword793 ? .54 : ({armillary:.66,arch:.43,portal:.85,path:0}[o.id]||0);
      if(c.globalAlpha)c.drawImage(mask,o.nightU??u,v,w,h,o.x,o.y,o.w,o.h);
    }
    b.images[b.night]=shade;
  }

  function paint793(c,o,x,y,w,h,r){
    const im=o.r777['r793.webp'],t=performance.now()/1000;
    if(o.nightU && window.TOD?.()==='night')r[0]=o.nightU;
    if(o.id==='armillary'){
      c.save();c.translate(x+w/2,y+h*.93);c.scale(1,.17);
      const g=c.createRadialGradient(0,0,0,0,0,w*.56);
      g.addColorStop(0,'rgba(38,27,23,.52)');g.addColorStop(1,'rgba(38,27,23,0)');
      c.fillStyle=g;c.fillRect(-w,-w,2*w,2*w);c.restore();
    }
    if(o.id==='path')c.globalAlpha*=.73;
    const p=c===ctx&&world.player;
    if(p&&p.y<o.sy&&p.y>o.y+25&&
       (o.sword793&&Math.abs(p.x-o.ax)<54||o.nightU&&Math.abs(p.x-o.ax)<100))c.globalAlpha*=.42;
    c.drawImage(im,...r,x,y,w,h);
    if(c!==ctx)return;
    if(o.id==='portal'){
      c.globalCompositeOperation='lighter';
      c.globalAlpha=.19+.09*Math.sin(t*2.3);
      c.drawImage(im,...r,x,y,w,h);
      c.fillStyle='#92fff9';
      for(let i=0;i<16;i++){
        const k=(t*.53+i*.618)%1;
        c.globalAlpha=.86*Math.sin(k*Math.PI);
        c.beginPath();c.arc(x+w*(.5+.29*Math.sin(43*i+t*.3)),y+h*(.49-k*1.12),1+i%3*.42,0,7);c.fill();
      }
    }else if(o.sword793||o.nightU){
      const lit=o.sword793&&(S.flags?.yw_xingwolf||S.flags?.r544_lit);
      c.globalCompositeOperation='screen';
      c.globalAlpha*=(lit ? .26 : .055)+.04*Math.sin(t*1.8+o.sy);
      c.drawImage(im,...r,x,y,w,h);
    }
  }
  function paint(c,o,x=o.x,y=o.y,w=o.w,h=o.h){
    const [file,...r]=o.src;
    if(o.loop24){
      const frames=o.loop24,t=get(market)?.tick24??performance.now()*.001;
      const z=frames[Math.floor(t*frames.length/8)%frames.length];
      if(z){
        const [l,u,a,b,dx,dy]=z, sx=w/o.w,sy=h/o.h;
        c.drawImage(o.r777[file],l,u,a,b,x+w/2+dx*sx,y+h/2+dy*sy,a*sx,b*sy);
      }
      return;
    }
    c.save();
    if(c===ctx && /streetGate|board|兵甲|典籍|符箓|灵草|云茶|丹药|商阁|灵兽/.test(o.id)){
      const p=world.player;
      if(p.x>=o.x-30&&p.x<=o.x+o.w+30&&p.y>=o.y-15&&p.y<=o.y+o.h+105)c.globalAlpha*=.38;
    }
    // 12-23：宗门旗放大后旗面到人胸口高，人站到旗后面时旗子淡下去，不把人整个盖住
    if(c===ctx && o.id==='r874' && world.player){
      const p=world.player,hit=p.y<o.sy&&p.y>o.y+o.h*.4&&p.x>o.x-20&&p.x<o.x+o.w+20,a=o._fa==null?1:o._fa;
      o._fa=a+((hit?.42:1)-a)*.12;c.globalAlpha*=o._fa;
    }
    if(file==='r793.webp')paint793(c,o,x,y,w,h,r);
    else if(o.hallLamp){
      const {layer,pad}=o.hallLamp;
      const dx=pad*w/o.src[3],dy=pad*h/o.src[4];
      c.drawImage(layer,x-dx,y,w+2*dx,h+dy);
    }else c.drawImage(o.r777[file],...r,x,y,w,h);
    c.restore();
  }
  function merge(b,os){
    const rest=b.retain28?os.filter(o=>b.retain28.includes(o.kind||o.uid||o.id)):b.mode==='replace'?[]:os.slice();
    function take(q){
      if(!q)return;
      let i=q.uid?rest.findIndex(o=>o.uid===q.uid):-1;
      if(i<0)i=rest.findIndex(o=>(o.id===q.id||o.r704&&o.kind===q.id)&&Math.abs(o.x-q.x)<=2&&Math.abs(o.y-q.y)<=2);
      if(i<0)throw Error('物件未匹配 '+JSON.stringify(q));
      return rest.splice(i,1)[0];
    }
    b.remove.forEach(take);
    for(const move of b.moves||[])rest.push({...take(move.match),...move});
    const replacements=b.objects.map(o=>{
      const prev=take(o.match);
      return {...prev,...o,bk:true,flip:false,img:null,sfw:null,r777:b.images};
    });
    return rest.filter(o=>!o.r646light).concat(replacements);
  }
  function bazaar(b,D){
    const a=b.market,cs=8,cols=b.w/cs,rows=b.h/cs,lines=Array.from({length:rows},()=>new Uint8Array(cols).fill(1));
    const fill=([x,y,w,h],v)=>{
      for(let r=Math.max(0,Math.ceil(y/cs-.5));r<Math.min(rows,Math.ceil((y+h)/cs-.5));r++)
        lines[r].fill(v,Math.max(0,Math.ceil(x/cs-.5)),Math.ceil((x+w)/cs-.5));
    };
    a.walkRects.forEach(r=>fill(r,0));a.blockRects.forEach(r=>fill(r,1));
    const valid=([x,y])=>lines[Math.floor(y/cs)]?.[Math.floor(x/cs)]===0;
    const near=([x,y])=>{
      for(let r=0;r<520;r+=8)for(let dx=-r;dx<=r;dx+=8)for(const dy of [-r,r]){
        if(valid([x+dx,y+dy]))return [x+dx,y+dy];
      }
      return a.spawn;
    };
    b.valid=valid;
    const s=a.shops,w=a.waypoints,place={典籍阁:s.skills,兵甲坊:s.armory,丹药铺:s.medicine,符阵坊:s.talismans,灵兽苑:s.beasts,天剑商阁:s.special,五曜商阁:s.special,宗门贡献榜:w.notice,松风茶歇:s.tea,灶膳摊大娘:[1760,2270]};
    const visitors=[...w.teaGuests,[2060,1570],[3040,1740],[1700,1250],[2440,1920],[2670,2270],b.clouds18?[3897,1722]:[3960,1510],w.porter,[1890,3010],[2540,3480],[3340,3130],
      [2030,2670],[1250,2240],[2040,3200],[2460,1410],[4110,3130],[2080,2170],[3740,2300],[2370,3000],[4200,3140],[4520,3190]];
    const poses={},owners=[s.medicine,s.skills,s.armory,s.talismans,s.beasts,[s.special[0],s.special[1]+20]]/* 集市排查1219：宗务值事是天剑商阁（旧五曜商阁）的掌柜，老版站在商阁门口，R777 误挪去告示牌，挪回 */;
    const npcs=D.npcs.map(n=>{
      let p=place[n.name];
      if(n.r60){
        const idx=['npc_alchemist','npc_storyteller','npc_artificer','npc_peddler','npc_beast_keeper','npc_board_keeper'].indexOf(n.r60);
        p=idx<0?near(visitors.shift()||w.porter):[owners[idx][0],owners[idx][1]-55];
        poses[n.r60]=p;
      }
      if(!p)return null;
      const [c,r]=P(p);return {...n,c,r};
    }).filter(Boolean);
    function station(p,name,cx,talk,forge=false){
      const [c,r]=P(p);npcs.push({key:'none',cx,c,r,h:118,name,mapLabel:'shop',talk,forge});
    }
    station(s.herb,'百草轩','kitchen_helper',()=>openShop(['moon_dew'],'百草轩'));
    station(s.forge,'铸剑师','spirit_swordsmith',()=>R394.talk(),true);   // 12-19 作者：集市剑炉要放人——铸剑师的分身（与云海大亭同一人、同一剑炉），形象同用 R782 D7（r1219npc/swap.js）
    const [x,y,width,height]=a.exit;
    const gate={...D.exits.find(e=>e.to===a.exitTarget),x:x/cs,y:y/cs,w:width/cs,h:height/cs,spotAt:[x+width/2,y+height/2],pScale:1.5};   // 1223：南口补上全游戏统一的传送光阵，落在地上那圈花纹正中
    const blocked=lines.map(row=>row.join('')).join('');
    Object.assign(D,{start:P(a.spawn),npcs,exits:[gate],open:[],block:[],doors:[]});
    Object.assign(D.baked,{cols,rows,cs,blocked});
    for(const e of TMAPS.tj_front.exits)if(e.to===market)e.at=D.start;
    const life=R60_MARKET.actors().filter(p=>poses[p.uid]).map(p=>({...p,anchor:poses[p.uid],row:0,action:'stand'}));
    R60_MARKET.actors=()=>life;
    b.people=life.map(p=>({bk:true,r60:p.uid,pose:p,x:p.anchor[0]-68,y:p.anchor[1]-160,w:136,h:180,sy:p.anchor[1]}));
    if(!b.clouds18)window.R93_PILLARS?.NODES.forEach((p,i)=>{[p.x,p.y]=a.pillars[i];});
  }
  // R777 文件版本按本地资源 SHA-256 更新。
  const floorRev={
  "tj_front/ground.webp": "99cd7b6161a6",
  "tj_hall/ground.webp": "14e31a156aaf",
  "tj_shanmen/map.json": "r990sm2",
  "tj_shanmen/rim20.png": "4a03d411dd72",
  "tj_shanmen/bank18.png": "1596e8da1666",
  "tj_shanmen/ground.webp": "dca4f5cf84f0",
  "tj_yunjie/ground.webp": "05534e21c2ab",
  "tj_scripture/ground.webp": "c1d58a829c27",
  "tj_forbidden/ground.webp": "4a23cf734fbf",
  "tj_xiashan/ground.webp": "3a0261032147",
  "qingzhu_upper_pavilion/ground.webp": "8110149409b5",
  "qingzhu_court/ground.webp": "4cf94d260ac4",
  "qingzhu_kitchen/ground.webp": "a507f9033284",
  "qingzhu_bamboo/ground.webp": "693f921d981e",
  "tj_yj_b/ground.webp": "4dda6f457d95",
  "tj_yj_c/ground.webp": "18e4e9f2cb65",
  "tj_luoxing/ground.webp": "1d8a81eb3df8",
  "tj_luoxing/groundNight.webp": "52036f29b33e",
  "xt_sect_court/ground.webp": "aad4f489e7e9",
  "xt_sect_hall/ground.webp": "e62b00ed0b44",
  "xt_sect_rest/ground.webp": "d3ca4197c883",
  "wbg_gate/ground.webp": "a6602b0c46ac",
  "wbg_vault/ground.webp": "9616c46a4d21",
  "tj_shanmen/night.webp": "0307ae4cd6db",
  "tj_market/glow.webp": "2dd1ea92253a",
  "tj_market/ground.webp": "fk1223r990",
  "tj_market/map.json": "sz1223b",
  "tj_market/mist18.png": "f904536066c7",
  "tj_market/night.webp": "1f394b78217f",
  "tj_market/spring18.webp": "026d1751ed62",
  "qingzhu_bamboo/glow.webp": "d4b064080f2e",
  "qingzhu_bamboo/lantern22.png": "077ef85ae990",
  "qingzhu_bamboo/map.json": "34241108818f",
  "qingzhu_bamboo/night.webp": "4fdf66064e0b",
  "qingzhu_bamboo/trim22.webp": "9120887e5793",
  "qingzhu_court/glow.webp": "962a28f8c06e",
  "qingzhu_court/lantern22.png": "077ef85ae990",
  "qingzhu_court/light22.webp": "295cfe88f07d",
  "qingzhu_court/map.json": "b850bd1a3b59",
  "qingzhu_court/night.webp": "541b09e55a4f",
  "qingzhu_court/shade22.webp": "16820d6ed6d6",
  "qingzhu_court/trim22.webp": "9120887e5793",
  "qingzhu_garden2/glow.webp": "35c24b2240fe",
  "qingzhu_garden2/lantern22.png": "077ef85ae990",
  "qingzhu_garden2/light22.webp": "af6b2907bba8",
  "qingzhu_garden2/map.json": "0c3bd136f3f7",
  "qingzhu_garden2/night.webp": "e2557ae9704b",
  "qingzhu_garden2/shade22.webp": "aa9335fd2811",
  "qingzhu_garden2/trim22.webp": "9120887e5793",
  "qingzhu_garden2_watch_room/glow.webp": "97cbc02d7016",
  "qingzhu_garden2_watch_room/lantern22.png": "077ef85ae990",
  "qingzhu_garden2_watch_room/map.json": "28624d1199e9",
  "qingzhu_garden2_watch_room/night.webp": "549a0e71b4ba",
  "qingzhu_kitchen/glow.webp": "6ae35e5d4e8f",
  "qingzhu_kitchen/lantern22.png": "077ef85ae990",
  "qingzhu_kitchen/map.json": "84367d1c1cca",
  "qingzhu_kitchen/night.webp": "393587116cd8",
  "qingzhu_room_afu/glow.webp": "8f025f38fc04",
  "qingzhu_room_afu/lantern22.png": "077ef85ae990",
  "qingzhu_room_afu/map.json": "f06315e3a30c",
  "qingzhu_room_afu/night.webp": "47e14cde5b5f",
  "qingzhu_room_qinghe/glow.webp": "50511156d31c",
  "qingzhu_room_qinghe/lantern22.png": "077ef85ae990",
  "qingzhu_room_qinghe/map.json": "d9211fb963ea",
  "qingzhu_room_qinghe/night.webp": "1d2eecc2bcc6",
  "qingzhu_room_xiaotao/glow.webp": "42663f6899e3",
  "qingzhu_room_xiaotao/lantern22.png": "077ef85ae990",
  "qingzhu_room_xiaotao/map.json": "9602596c3cf2",
  "qingzhu_room_xiaotao/night.webp": "1c76ea0df72f",
  "qingzhu_steward_room/glow.webp": "9852d91ad1a9",
  "qingzhu_steward_room/lantern22.png": "077ef85ae990",
  "qingzhu_steward_room/map.json": "1c83fa098437",
  "qingzhu_steward_room/night.webp": "85e0573ee993",
  "qingzhu_upper_pavilion/glow.webp": "07f075ff0f61",
  "qingzhu_upper_pavilion/lantern22.png": "077ef85ae990",
  "qingzhu_upper_pavilion/map.json": "4471ebf88d1e",
  "qingzhu_upper_pavilion/night.webp": "ac913d6040af",
  "qingzhu_upper_pavilion/trim22.webp": "9120887e5793",
  "r634_study/glow.webp": "162c2f92ae2b",
  "r634_study/lantern22.png": "077ef85ae990",
  "r634_study/map.json": "e1b7145729f0",
  "r634_study/night.webp": "9d5cb39ec0ba",
  "tj_forbidden/glow.webp": "c9fac4f02a38",
  "tj_forbidden/lantern22.png": "077ef85ae990",
  "tj_forbidden/map.json": "26e031ff6126",
  "tj_forbidden/night.webp": "64910594626e",
  "tj_front/glow.webp": "207c016f4c3d",
  "tj_front/lantern22.png": "077ef85ae990",
  "tj_front/map.json": "124938d67b95",
  "tj_front/night.webp": "a38951c9d80a",
  "tj_hall/glow.webp": "4efae9f75c79",
  "tj_hall/lantern22.png": "077ef85ae990",
  "tj_hall/map.json": "99c15c223b66",
  "tj_hall/night.webp": "dade2af06c18",
  "tj_library/glow.webp": "26a2536b02a2",
  "tj_library/lantern22.png": "077ef85ae990",
  "tj_library/map.json": "18353ad96643",
  "tj_library/night.webp": "84282a072f59",
  "tj_luoxing/glow.webp": "77b861f11c52",
  "tj_luoxing/lantern22.png": "077ef85ae990",
  "tj_luoxing/light22.webp": "5dc60c69f8dd",
  "tj_luoxing/r793.webp": "59daad919f70",
  "tj_luoxing/map.json": "87e89c00e6d2",
  "tj_luoxing/night.webp": "6f2092e76ab3",
  "tj_luoxing/shade22.webp": "7ea695ffa694",
  "tj_market/lantern22.png": "077ef85ae990",
  "tj_room/glow.webp": "d7d84782cb4b",
  "tj_room/lantern22.png": "077ef85ae990",
  "tj_room/map.json": "76c36c1330fa",
  "tj_room/night.webp": "08dad0d15297",
  "tj_scripture/glow.webp": "3af06215d226",
  "tj_scripture/lantern22.png": "077ef85ae990",
  "tj_scripture/map.json": "fk1223a",
  "tj_scripture/night.webp": "2b19faf1039f",
  "tj_scripture/trim22.webp": "9120887e5793",
  "tj_shanmen/glow.webp": "c127f88a33c7",
  "tj_shanmen/lantern22.png": "077ef85ae990",
  "tj_shanmen/light22.webp": "e20483d56dea",
  "tj_shanmen/shade22.webp": "0750b33f3f41",
  "tj_shanmen/trim22.webp": "9120887e5793",
  "tj_xiashan/glow.webp": "485b03a36390",
  "tj_xiashan/lantern22.png": "077ef85ae990",
  "tj_xiashan/map.json": "5ef4a7a4ec07",
  "tj_xiashan/night.webp": "5ce5741a04a9",
  "tj_yj_b/glow.webp": "4b7d930096f4",
  "tj_yj_b/lantern22.png": "077ef85ae990",
  "tj_yj_b/map.json": "12cc15248172",
  "tj_yj_b/night.webp": "d46fb8e94345",
  "tj_yj_c/glow.webp": "5466d0e3fffa",
  "tj_yj_c/lantern22.png": "077ef85ae990",
  "tj_yj_c/r793.webp": "113e87b78d0a",
  "tj_yj_c/map.json": "43625f92f23c",
  "tj_yj_c/night.webp": "5fdc63bdb630",
  "tj_yunjie/glow.webp": "829b97278037",
  "tj_yunjie/lantern22.png": "077ef85ae990",
  "tj_yunjie/map.json": "d049334939fc",
  "tj_yunjie/night.webp": "5640caba6487",
  "wbg_gate/glow.webp": "de16dfe826dc",
  "wbg_gate/lantern22.png": "077ef85ae990",
  "wbg_gate/map.json": "4a8b1cc5256c",
  "wbg_gate/floor73.webp": "6793bd1f7089",
  "wbg_gate/step73.webp": "79e46017a67e",
  "wbg_gate/night.webp": "3dc81ce5f48f",
  "wbg_gate/trim22.webp": "9120887e5793",
  "wbg_vault/glow.webp": "8c59428578aa",
  "wbg_vault/lantern22.png": "077ef85ae990",
  "wbg_vault/map.json": "5d191f543bf9",
  "wbg_vault/night.webp": "3f8121d5cb6a",
  "xt_sect_court/glow.webp": "fc6b022a7c15",
  "xt_sect_court/lantern22.png": "077ef85ae990",
  "xt_sect_court/map.json": "c4521207abe2",
  "xt_sect_court/night.webp": "21b298603fd3",
  "xt_sect_court/trim22.webp": "9120887e5793",
  "xt_sect_hall/glow.webp": "837389676bcb",
  "xt_sect_hall/lantern22.png": "077ef85ae990",
  "xt_sect_hall/map.json": "a4d4b6f06335",
  "xt_sect_hall/night.webp": "fc5b98644103",
  "xt_sect_rest/glow.webp": "d5baa7ef1f68",
  "xt_sect_rest/lantern22.png": "077ef85ae990",
  "xt_sect_rest/map.json": "f8f7620a363f",
  "xt_sect_rest/night.webp": "d46044f48895",
  "tj_market/east24.webp": "354ebd2a6585",
  "tj_market/life24.webp": "03e0528c54ef",
  "tj_market/store24.png": "44197cfa2cb2",
  "tj_yunjie/original26.webp": "ea9530aa0f16",
  "tj_front/reflection.png": "404e9814dea2",
  "wbg_gate/floor28.webp": "83ce38a6d407",
  "wbg_gate/glow28.webp": "35ce56172aed",
  "wbg_gate/objects28.webp": "134c93246df2",
  "wbg_gate/shade28.webp": "feed75806a79",
  "wbg_vault/floor28.webp": "281781cf3fa6",
  "wbg_vault/glow28.webp": "969e5f9ef087",
  "wbg_vault/objects28.webp": "6e8f102140ba",
  "wbg_vault/shade28.webp": "9b5d39c302d7",
  "xt_sect_court/floor28.webp": "653aa837f5d9",
  "xt_sect_court/glow28.webp": "55a6f5d13357",
  "xt_sect_court/objects28.webp": "0274bcd9866b",
  "xt_sect_court/shade28.webp": "cf9ebad76fdd",
  "xt_sect_hall/floor28.webp": "cd6504a460ab",
  "xt_sect_hall/glow28.webp": "427ee9f19c08",
  "xt_sect_hall/objects28.webp": "725b8d074ced",
  "xt_sect_hall/shade28.webp": "787cb49bb36d",
  "xt_sect_rest/floor28.webp": "193533b5fe8c",
  "xt_sect_rest/glow28.webp": "a899bb305f2f",
  "xt_sect_rest/objects28.webp": "b23f8252f81b",
  "xt_sect_rest/shade28.webp": "30fb0e7da72e",
  "xt_road/floor28.webp": "58bd580c8afe",
  "xt_road/glow28.webp": "38e8452d3953",
  "xt_road/map.json": "adc9478a97c9",
  "xt_road/objects28.webp": "7b276ad4eaf0",
  "xt_road/shade28.webp": "28e8dae5ce8d",
  "hf_valley/floor28.webp": "ae253c0cf49c",
  "hf_valley/glow28.webp": "f4238a621843",
  "hf_valley/map.json": "201729f2b883",
  "hf_valley/objects28.webp": "e90b55c9fca1",
  "hf_valley/shade28.webp": "d2ca3c4f586b",
  "hf_camp/floor28.webp": "d0cc639d227c",
  "hf_camp/glow28.webp": "6bf04a7a2d36",
  "hf_camp/map.json": "1f41e1c531c5",
  "hf_camp/objects28.webp": "0148c04ac834",
  "hf_camp/shade28.webp": "a1af04ce3f7f",
  "qy_shelter/floor28.webp": "c2e1be9129a8",
  "qy_shelter/glow28.webp": "6944e4b52792",
  "qy_shelter/map.json": "bcdadc89fb33",
  "qy_shelter/objects28.webp": "8fa973a2612f",
  "qy_shelter/shade28.webp": "d70e1950296d",
  "tj_market/glow35.webp": "4c0ens1220",
  "tj_market/shade35.webp": "e36bns1220",
  "tj_yunjie/bank35.webp": "dce77e21e926",
  "tj_yunjie/shade35.webp": "e3d786509aec",
  "wbg_gate/glow35.webp": "46b81c48d93e",
  "wbg_gate/shade35.webp": "8b357e9d733a",
  "wbg_gate/sward35.webp": "995c23b2cd6a"
};
  // 首次进图可能早于地面解码完成。两处共用定位逻辑，存档仍按原坐标读写。
  function placeFrontChest() {
    if (!ready.has('tj_front')) return;
    const chest=world.chests?.find(o=>o.c===29.5 && o.r===15.5);
    if (!chest) return;
    chest.saveAt='chest_tj_front_29.5_15.5';
    chest.c=32; // 与当前内门弟子保持间距，避免 R425 二次挪动后产生额外的领取键。
    chest.r=19.5;
  }
  async function load(id){
    try{
      // 仅进天剑坊时提升柜台人物优先级，避免在开局低优先队列里等候。
      if(id===market)window.IMG_GUARD?.bumpMatch?.([
        'r60_life_beast_keeper.webp','r60_life_keeper_beast_keeper.webp',
        'r60_life_guest_aheng.webp','r60_life_crane.webp','r60_life_deer.webp','r782/stand.webp'
      ]);
      const own871=window.R871?.claims?.(id)?R871:window.R872?.claims?.(id)?R872:null;   // R872 藏经阁一层（?lib872）同一接口   // 星湖与藏经阁一层 12-18：R871 星湖由 r871/xinghu.js 按 301 布局现场拼（?xh871off 回本版）
      const dir='r777/'+id+'/',r=own871?null:await fetch(dir+'map.json?v='+(floorRev[id+'/map.json']||'7814'));
      if(r&&!r.ok)throw Error(r.status);
      const b=own871?await own871.pack(id):await r.json();
      if(window.R646?.pending(id))await R646.prep(id);
      const D=TMAPS[id];
      if(b.mapId!==id||b.version!==2||b.w+b.x0!==D.baked.w||b.h!==D.baked.h)throw Error('地图版本或尺寸错误');
      const files=own871?new Set():new Set([b.ground,b.groundNight||b.ground,b.glow,b.night,...b.objects.map(o=>o.src[0]),...b.fx.map(f=>f.file)]);
      if(id===market&&b.clouds18)files.add('mist18.png');
      if(!own871)b.images={};
      await Promise.all([...files].map(async f=>{const i=new Image();
        await new Promise((ok,fail)=>{
          i.onload=ok; i.onerror=()=>fail(Error(f));
          i.src=dir+f+'?v='+(floorRev[id+'/'+f]||'7814');
          window.IMG_GUARD?.bump?.(i);
        });
        i.onload=i.onerror=null; b.images[f]=i;}));
      for(const {src:[f,x,y,w,h]} of b.objects)if(x<0||y<0||x+w>b.images[f].width||y+h>b.images[f].height)throw Error(f+' 裁切越界');
      if(b.images['r793.webp'])lights793(b);
      if(id==='tj_hall')prepareHallLamps(b);
      if(b.market){
        // 首次进坊的地图就绪信号包含柜前人物与灵兽，和地图图块并行加载。
        await Promise.all([window.R60_MARKET?.frontReady, window.R66_NPC?.frontReady]);
        const objs=merge(b,[]);
        bazaar(b,D);
        D.baked={...D.baked,objs,ground:'r777_'+id};IMG[D.baked.ground]=b.images[b.ground];
      }else{
        const T=world.mapName===id?world.map.T:buildTileMap(D);
        const objs=merge(b,T.objs);
        if(b.images['r793.webp'])place793(b,T);
        if(world.mapName===id)T.objs=objs;
      }
      if(id==='tj_shanmen')placeGateScribe(D);
      ready.set(id,b);
      if (id==='tj_front' && world.mapName===id) placeFrontChest();
      window.MM_CLEAR?.(id);
      if(world.mapName===id&&b.market)tileSetMap(id,...D.start,'up');
    }catch(e){failed[id]=String(e);console.warn('R777 保留原图',id,String(e));}
  }
  const baseBuild=buildTileMap;
  buildTileMap=function(def){
    const t=baseBuild.apply(this,arguments),b=def.name&&get(def.name);
    if(b&&!b.market){
      try{t.objs=merge(b,t.objs);if(b.images['r793.webp'])place793(b,t);}catch(e){failed[def.name]=String(e);ready.delete(def.name);}
    }
    return t;
  };
  const pending=new Map();
  // 坊市保留原有地图定义和物件共用的字典，返场时原位补齐贴图。
  const empty=document.createElement('canvas');
  empty.width=empty.height=1;
  function unloadMarket(b){
    if(b.urls)return;
    b.urls={};
    rim35.length=0;
    for(const o of b.people)if(o.moon35){R846Memory.drop(o.moon35);delete o.moon35;}
    for(const key in b.images){
      const im=b.images[key];
      if(!(im instanceof HTMLImageElement))continue;
      b.urls[key]=im.src || b.sources?.[key];
      b.images[key]=empty;
      R846Memory.drop(im);
    }
    delete IMG['r777_'+market];
    pending.delete(market);
  }
  async function restoreMarket(b){
    const urls=b.sources=b.urls; b.left=false;
    const assets=await Promise.all(Object.keys(urls).map(key=>new Promise(resolve=>{
      const im=new Image();
      im.onload=()=>resolve([key,im]);
      im.onerror=()=>{if(!window.IMG_GUARD)resolve([key,null]);};
      im._r849Failed=()=>resolve([key,null]);
      im.src=urls[key]; window.IMG_GUARD?.bump?.(im);
    })));
    if(b.urls!==urls)return;
    for(const [key,im] of assets){
      if(!im){failed[market]='贴图载入失败 '+key;continue;}
      delete im._r849Failed;
      im.onload=im.onerror=null; b.images[key]=im;
    }
    b.urls=null;
    IMG['r777_'+market]=b.images[b.ground];
    window.MM_CLEAR?.(market);
    if(b.left && world.mapName!==market)unloadMarket(b);
  }
  R846Memory.onLeave(name=>{
    for(const [id,b] of ready) if(id!==name){
      if(id===market){b.left=true;unloadMarket(b);continue;}
      ready.delete(id); pending.delete(id);
    }
  });
  function prepare(id){
    if(old||!ids.includes(id))return;
    if(id===market && get(id))get(id).left=false;
    if(!pending.has(id))pending.set(id,id===market && get(id)?.urls ? restoreMarket(get(id)) : load(id));
    return pending.get(id);
  }
  const go=goMap;
  goMap=async function(id){
    const p=prepare(id);
    if(p&&(!ready.has(id)||get(id)?.urls)){const locked=world.locked;world.locked=true;
      try{await Promise.race([p,new Promise(r=>setTimeout(r,1700))]);}finally{world.locked=locked;}}
    return go.apply(this,arguments);
  };
  const enter=tileSetMap;
  tileSetMap=function(name,c,r,face){
    prepare(name);
    const b=get(name);
    if(!b?.market)return enter.apply(this,arguments);
    const p=[(c+.5)*64,(r+.8)*64],dest=b.valid(p)?p:b.market.spawn;
    const result=enter(name,...P(dest),face);
    const t=world.map.T;
    t.objs=t.objs.filter(o=>o.r777).concat(b.people);
    for(const a of [world.player,...world.followers]){[a.x,a.y]=dest;}
    world.cam=null;return result;
  };
  window.R779Maps={ids,placeFrontChest,prepare,get,ready,failed,paint,high,ground(b,t){
    if(b.r871)return b.r871.ground(t);   // R871 星湖：地面静态段与水效段按表交替
    rim35.length=0;
    const key=period(b)==='night'&&b.groundNight||b.ground, im=b.images[key];
    if(R846Memory.mobile && !b.x0 && !b.y0 && im.width===b.w && im.height===b.h && b.w*b.h>4194304)
      drawGroundTiles(im,world.cam || {x:0,y:0});
    else worldRect(b,key);
    if(b.market)b.tick24=t; if(b.market&&b.clouds18)marketSky18(ctx,b,t);
    loop(b,'ground',t);
  },old};
  if(!old)R779Maps.loaded=Promise.all(['tj_room','tj_front'].map(prepare));
})();
