// R790 · 第四轮手绘画格。直接接战斗人物前后层，随正式战斗镜头缩放。
(() => {
  'use strict';
  const pi=Math.PI, tau=2*pi, cs=Math.cos, sn=Math.sin;
  const cl=x=>Math.min(1,Math.max(0,x)), ease=x=>(x=cl(x),x*x*(3-2*x));
  const ramp=(x,a,b)=>ease((x-a)/(b-a)), env=(x,a,b,c,d)=>ramp(x,a,b)*(1-ramp(x,c,d));

  async function load(id) {
    const cells=R790Atlas[id], images={}, keys=Object.keys(cells);
    async function decode() {
      while (keys.length) {
        const key=keys.shift(), im=new Image();
        im.decoding='async';
        im.src='r790/'+id+'/'+key+'.webp';
        try { await im.decode(); images[key]=im; }
        catch (err) { console.warn('R790 画表未载入',im.src); }
      }
    }
    await Promise.race([Promise.all(Array.from({length:4},decode)),sleep(3000)]);
    return {cells,images};
  }

  function attach(s) {
    const {images,cells,id}=s, seal=id==='fengmai';
    const solid=new Set(['crystal','fold','mark','chain']);
    // 链条按上下半格分别贴到人物身后和身前。
    function paint(layer) {
      return (L,k,i,x,y,w,h=w,rot=0,ax=.5,ay=.5,opacity=1)=>{
        if (L!==layer || w<=0 || h<=0 || opacity<=0) return;
        const im=images[k], cell=cells[k]?.[i];
        if (!im || !cell) return;
        const [sx,sy,sw,sh]=cell;
        const scale=k==='chain' ? .5 : 1, offset=k==='chain'?L*.5:0;
        ctx.save();
        ctx.translate(x,y);
        ctx.rotate(rot);
        ctx.globalAlpha=cl(opacity);
        ctx.imageSmoothingQuality='high';
        ctx.globalCompositeOperation=seal&&!solid.has(k)?'screen':'source-over';
        ctx.drawImage(im,sx,sy+offset*sh,sw,sh*scale,-ax*w,(offset-ay)*h,w,h*scale);
        ctx.restore();
      };
    }
    for (const layer of seal?[0,1]:[1]) {
      const art=paint(layer);
      addFx({layer,life:1e9,update(fx) {
        if (layer===1) s.cleanup?.();
        if (s.finished && layer===0) {
          // 常驻阶段只需头顶小印，释放起手和命中的画表。
          for (const key of Object.keys(images)) if (key!=='mark') delete images[key];
          fx.t=fx.life;
        }
        if (s.done || battle!==s.b || s.b.state==='end') fx.t=fx.life;
      },draw(fx) {
        if (battle!==s.b || s.b.state==='end' || s.done) { fx.t=fx.life; return; }
        // 取已结算帧，避免渲染先于出剑或落印时空一帧。
        if (seal) fengmai(s,s.finished ? s.frame() : s.current,art);
        else pogang(s,s.current,art);
      }});
    }
  }

  const point=(x,y)=>({x,y}), mix=(a,b,t)=>point(a.x+(b.x-a.x)*t,a.y+(b.y-a.y)*t);
  const dist=(a,b)=>Math.hypot(b.x-a.x,b.y-a.y), ang=(a,b)=>Math.atan2(b.y-a.y,b.x-a.x);
  const shift=(p,r,w)=>point(p.x+w*cs(r),p.y+w*sn(r));
  const body=e=>point(e.x+(e.ox||0),e.y+(e.oy||0)-e.h*.455);
  const grip=P=>point(P.x-66*P.h/227,P.y-107*P.h/227);
  const finger=P=>point(P.x-30*P.h/227,P.y-189*P.h/227);
  const inside=p=>point(Math.max(23,Math.min(W-23,p.x)),Math.max(32,Math.min(H-37,p.y)));

  // F8 从实站位取折点。近乎共线时从两个侧向折点中选一个。
  function route({P,E,hits}) {
    let from=grip(P);
    return E.map((e,i)=>{
      const target=body(e), next=E[i+1]?body(E[i+1]):grip(P);
      const r=dist(from,target)>.1?ang(from,target):ang(next,target);
      const stop=shift(target,r,Math.min(35,e.h*.24));
      let turn=inside(shift(target,r,Math.min(102,64+dist(target,next)*.09)));
      if (Math.abs(sn(ang(turn,next)-r))<.37 || dist(turn,next)<60 || dist(turn,stop)<24) {
        const candidates=[1,-1].map(s=>inside(shift(stop,r+s*1.02,94)));
        const score=p=>dist(stop,p)+.2*dist(next,p)-.05*Math.abs(p.y-340);
        turn=candidates.sort((a,b)=>score(b)-score(a))[0];
      }
      const leg={from,target,r,stop,turn,hit:hits[i]};
      from=turn;
      return leg;
    });
  }

  // 去程锚剑尖，命中停两帧，返程锚剑柄。少于三敌时提前折返。
  function pogang({P,path,E},F,art) {
    const skip=(3-E.length)*7;
    if (F>=46-skip || (F>=8 && !path)) return;
    const g=grip(P), h=finger(P);
    function blade(p,r,w,h,held=false,fire=1,opacity=1){
      const j=F%4
      if(fire<1)art(1,'jian',0,p.x,p.y,w,w*.261,r-pi,.85,.505,opacity*(1-fire))
      if(fire>0)art(1,'sword',j,p.x,p.y,w,h,r-pi,held ? .858 : .057,[.528,.522,.520,.485][j],opacity*fire)
    }
    function wake(p,d,w,h,op=1){
      art(1,'wake',F%4,p.x,p.y,w,h,d-pi,.046,.50,op)
    }
    function flash(p,age,incoming,outgoing){
      if(age<0||age>3)return
      const a=incoming+pi,r=a+.5*Math.atan2(sn(outgoing-a),cs(outgoing-a))
      const j=[1,2,0,3][age],w=[132,150,114,153][age]
      art(1,'turn',j,p.x,p.y,w,w,r,[.451,.289,.393,.388][j],[.457,.468,.436,.435][j],[1,.92,.64,.48][age])
    }
    function flower(l,i,d){
      if(d<0||d>5)return
      const w=[252,267,285][i]*[.96,.95,1,1.06,1.16,1.21][d]
      art(1,'bloom',d,l.target.x,l.target.y,w,w,[.19,-.37,-1.59][i],
          [.502,.492,.504,.504,.504,.504][d],d<3 ? .484 : .478,[1,1,1,.98,.91,.65][d])
    }
    function turnBack(a){
      const top=Math.min(...path.map(l=>l.target.y))
      return point(mix(a,h,.116).x,Math.max(66,top-193))
    }
    let f=F;
    if(f<8){
      const r=pi+[.35,.55,.76,.93,1.02,.98,.76,.34][f]
      blade(h,r,[118,172,214,224,231,237,241,233][f],[28,38,46,57,66,76,79,80][f],true,ramp(f,1,4),ramp(f,-1,2))
      return
    }
    const a=path[path.length-1].turn,corner=turnBack(a)
    for(const [i,l] of path.entries()){
      const {from,r,stop,turn,hit}=l,d=f-hit
      const start=i?hit-4:8
      if(f<start||d>=3)continue
      const t=i?[0,.19,.44,.74,1][f-start]:[.43,.5,.59,.71,.86,1][f-start]
      const tip=d<0?mix(from,stop,t):d<2?stop:mix(stop,turn,.63)
      const face=d===2?ang(stop,turn):r
      const w=d>=0?195:i?[131,158,179,197][f-start]:[147,156,174,186,194][f-start]
      const thick=d>=0?76:i?[60,67,75,78][f-start]:[65,69,73,77,79][f-start]
      const len=d>=0?[181,132,93][d]:i?[0,92,174,227][f-start]:[56,92,135,168,196][f-start]
      wake(shift(tip,face,-w*.57),face,len,Math.min(61,len*.44),d>=0?[.91,.68,.45][d]:.96)
      blade(tip,face,w,thick)
    }
    if(F>=30-skip){
      f=F+skip
      const catchAt=mix(h,g,ramp(f,38,40))
      const u=[0,.27,.63,1][f-30],t=[0,.16,.4,.71,1][f-33]
      const p=f<33?mix(a,corner,u):f<37?mix(corner,h,t):h
      if(f<37){
        const back=f<33?ang(corner,a):ang(h,corner),j=f-30
        const w=[120,163,194,167,191,209,222][j]
        wake(shift(p,back,w*.60),back+pi,[0,90,207,76,144,235,310][j],[0,47,59,34,51,57,59][j],.98)
        blade(p,back,w,[54,68,77,72,75,79,80][j],true)
      }else{
        const back=ang(h,corner),j=f-37
        const r=back+Math.atan2(sn(2.46-back),cs(2.46-back))*ramp(f,37,40)
        const w=224-90*ramp(f,38,44)
        if(j<3)wake(shift(catchAt,r,w*.62),r+pi,[276,192,117][j],[54,45,36][j],[.9,.69,.48][j])
        blade(catchAt,r,w,78-42*ramp(f,38,43),true,1-ramp(f,40,43),1-ramp(f,42,46))
        if(j<6){
          const center=shift(catchAt,r,w*[.54,.51,.47,.43,.39,.35][j]),s=[192,177,159,135,108,86][j]
          art(1,'coil',j,center.x,center.y,s,s*.83,r+.14*j,.5,.5,[.75,.91,1,1,1,1][j])
        }
      }
      flash(corner,f-33,ang(a,corner),ang(corner,h))
    }
    for(const [i,l] of path.entries()){
      const d=F-l.hit
      if(d<0)continue
      flower(l,i,d)
      flash(l.turn,d-3,ang(l.stop,l.turn),ang(l.turn,path[i+1]?.stop||corner))
    }
  }

  function fengmai({P,E,hits,marks},f,art) {
    // 主符下移避开正式战斗上方的状态卡，分符也从同一锚点出发。
    const split=26, cx=625, cy=218;
    function shackle(k,x,y,w,h,rot) {
      for (const L of [0,1]) art(L,'chain',k,x,y,w,h,rot);
    }
    // F26 仍是一张长符，之后每个目标只有一条连续的化印轨迹。
    function sealTrack(e,i){
      const d=f-hits[i]
      if(f<split||!e.alive||(d>=0&&!marks.has(e)))return
      const age=f-split,span=hits[i]-split
      const u=age/span, fan=1-(1-cl(age/7))**2
      const x=e.x+(e.ox||0),y=Math.max(102,e.y+(e.oy||0)-e.h-110)
      let tx=x,ty=y,angle=0,w=113,h=86,cell,key,ay=.489
      if(d<0){
        const t=cl(.76*u+.24*ease(u))
        const bow=sn(pi*t)
        tx=cx+(x-cx)*t+[77,-46,-43][i]*bow
        ty=cy+(y-cy)*t+[24,-34,79][i]*bow-17*env(d,-10,-3,-3,0)
        if(i===2)ty+=68*env(age,4,16,19,29)
        const spin=ramp(age,2+i,span+1)
        angle=-.09*(1-t)+[1,-1,1][i]*(tau*(.32*t+.68*spin)+.23*sn(pi*fan))
        const length=269-100*fan-75*t-22*ramp(d,-5,0)
        if(d < -13){
          key='crystal';cell=[11,10,9,8,7,6,5,4,3,4,5,6][Math.min(11,age)]
          w=h=length/.826;ay=.5
        }else if(d < -1){
          key='fold';cell=d+13
          h=length/.85;w=h*(1+.38*ramp(d,-12,0));ay=.5
        }else{
          key='mark';cell=8;h=length/.834;w=h*113/86
        }
      }else{
        key='mark';cell=d%9
        const scale=1-.105*env(d,-1,0,0,2)+.067*env(d,0,2,2,6)+.09*env(d,29,33,33,40)
        w*=scale;h*=scale;ty+=1.6*sn(d*.19)*ramp(d,1,6)
      }
      if(d>=0&&d<8)art(1,'spark',8+d,x,y,178,178,i*.65)
      art(1,key,cell,tx,ty,w,h,angle,.5,ay)
      if(d===0||d===1)art(1,'spark',d+3,x,y,112-24*d,112-24*d,0,.5,.5,d ? .58 : 1)
    }
    const palm=finger(P);
    if(f<=107){
      const rise=ramp(f,2,22),sx=palm.x-5+(cx+5-palm.x)*rise,sy=palm.y-5+(cy+5-palm.y)*rise
      const scale=.06+.94*rise
      art(0,'ground',f,P.x,P.y-1,363,145)
      art(0,'recoil',f-8,P.x+1,P.y-2,240,305,-.08,.5,.87,.71)
      art(0,'ground',f-24,P.x,P.y-1,390,155)
      if(f<36){
        const ang=Math.atan2(palm.y-3-sy,palm.x-sx),len=Math.hypot(palm.x-sx,palm.y-3-sy)
        art(0,'coil',f<10?f-2:f<30?8+f%4:12+f-30,sx,sy,len*1.1,58,ang,.055,.5,.91)
        const k=f<20?f-10:f<split?[9,10,11,10][f%4]:12+f-split
        shackle(k,sx,sy+54*scale,403*scale,146*scale,-.16)
        if(f>=4&&f<split){
          const j=Math.min(11,Math.floor((f-4)*.56))
          art(0,'crystal',j,sx,sy,326*scale,326*scale,-.09-.12*(1-rise))
        }
        if(f>=2){
          const s=70+15*sn(.31*(f-2))+12*env(f,17,23,23,28)
          art(1,'spark',(f-2)%8,palm.x,palm.y-1,s,s,-.11*f,.5,.5,1-ramp(f,27,36))
        }
      }
      art(0,'motes',f-split,cx,cy,330,326,.12,.5,.4,.77)
      E.forEach((e,i)=>{
        if(!e.alive)return
        const d=f-hits[i],x=e.x+(e.ox||0),y=e.y+(e.oy||0)-e.h*.39
        if(d>=0&&d<18){
          shackle(d,x,y,246,100,i===1?.16:-.16)
        }
        art(0,'ground',d-1,x,e.y,336,157)
        art(0,'recoil',d-1,x,e.y-6,210,261,0,.5,.87,.81)
        shackle(d-25,x,y,252,99,i===1?.16:-.16)
        art(0,'ground',d-26,x,e.y,267,127,0,.5,.5,.68)
        art(1,'implode',d-21,x,y,189,191,0,.5,.5,.8)
      })
    }
    if(f===split){
      art(1,'crystal',11,cx,cy,326,326,-.09)
    }
    else E.forEach(sealTrack)
  }
  window.R790FX={load,attach,route};
})();
