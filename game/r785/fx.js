// R785 · 五招定稿画表。1280×720 战斗坐标，绘制接正式 FX 的人物前、后层。
// 画格来自试剑副本，黑底、羽化、前后层在打包时处理。无固定战斗、模拟伤害或音轨。
(() => {
'use strict';
const W=1280,H=720,pi=Math.PI,tau=2*pi,cs=Math.cos,sn=Math.sin;
const cl=x=>Math.min(1,Math.max(0,x)),ease=x=>(x=cl(x),x*x*(3-2*x));
const ramp=(x,a,b)=>ease((x-a)/(b-a)),env=(x,a,b,c,d)=>ramp(x,a,b)*(1-ramp(x,c,d));
const out=x=>1-(1-cl(x))**3, ping=(n,r=16)=>r-1-Math.abs((n%(2*r-2))-r+1);
const surface=()=>{
 const c=document.createElement('canvas');c.width=W;c.height=H;return c.getContext('2d');
};
const image=async path=>{
 const im=new Image();im.decoding='async';im.src=new URL(path,document.baseURI).href;
 try{await im.decode();return im}catch(e){console.warn('R785 画表未载入',path);return null}
};
async function load(id){
 const cells=window.R785Atlas?.[id]||{},images={};
 const extra=id==='sword'?{pose:'xl1/xl1.webp'}:id==='clean'?{music:'r78lib/r78_59.webp',poison:'r78lib/r78_84.webp',stun:'r78lib/r78_82.webp',frozen:'r78lib/r78_83.webp',burn:'r78lib/r78_85.webp'}:{};
 const paths=Object.entries(cells).map(([k])=>[k,'r785/'+id+'/'+k+'.webp']);
 paths.push(...Object.entries(extra));
 // 限制并发解码。慢网缺图时按同一时间轴结算，图到即画。
 async function work(){while(paths.length){const [k,path]=paths.shift();images[k]=await image(path)}}
 const all=Promise.all(Array.from({length:4},work));
 await Promise.race([all,new Promise(ok=>setTimeout(ok,3000))]);
 return {images,cells};
}
// R803：只在技能前景给头脸留空，避免邻位的亮边横穿面部。
function clearFaces(q,U){
 q.save();q.globalCompositeOperation='destination-out';
 for(const u of U){
  if(!u.alive)continue;
  const x=u.x,y=u.y-u.h*.89,r=u.h*.32;
  const mask=q.createRadialGradient(x,y,r*.46,x,y,r);
  mask.addColorStop(0,'#000');mask.addColorStop(1,'transparent');
  q.fillStyle=mask;q.fillRect(x-r,y-r,r*2,r*2);
 }
 q.restore();
}
function attach(s){
 const {id,images,cells}=s,ice=id==='ice',sword=id==='sword';
 const layers=Array.from({length:ice?4:sword?3:2},surface);
 let prev=-1;
 const paint=drawers[id];
 function cell(q,k,i,x,y,w,h,ax,ay,rot,opacity,op,top=0,bot=1){
  const im=images[k],r=cells[k]?.[i];
  if(!im||!r||opacity<=0||w<1||h<1||top>=bot)return;
  const [sx,sy,sw,sh]=r;
  q.save();q.translate(x,y);q.rotate(rot);q.globalAlpha=cl(opacity);q.globalCompositeOperation=op;
  q.drawImage(im,sx,sy+top*sh,sw,(bot-top)*sh,-ax*w,(top-ay)*h,w,(bot-top)*h);q.restore();
 }
 const art=(L,k,i,x,y,w,h,rot=0,op=1,ax=.5,ay=.5,top=0,bot=1)=>
  cell(layers[L],k,i,x,y,w,h,ax,ay,rot,op,k==='duet'||k==='dial'?'source-over':'screen',top,bot);
 const lay=(L,k,i,x,y,w,h,ax=.5,ay=.5,rot=0)=>
  cell(layers[L],k,i,x,y,w,h,ax,ay,rot,1,L===0||L===3?'screen':'source-over');
 const blade=(L,k,i,x,y,w,h,op=1,rot=0,ax=.5,ay=.5,top=0,bot=1)=>
  cell(layers[L],k,i,x,y,w,h,ax,ay,rot,op,k==='qi'?'destination-over':k==='jian'||k==='yue'?'source-over':'screen',top,bot);
 function draw(layer,fx){
  if(battle!==s.b||s.done){fx.t=fx.life;return}
  const f=s.frame();
  if(prev!==f){
   prev=f;for(const q of layers)q.clearRect(0,0,W,H);
   paint(s,f,sword?blade:ice?lay:art,layers);
   if(s.U.length>1){
    if(ice && f>=62)for(const q of layers)clearFaces(q,s.U);
    if(id==='bell'||id==='clean'||id==='flow')clearFaces(layers[1],s.U);
   }
  }
  if(s.done)return;
  ctx.save();
  const blit=(i,screen)=>{ctx.globalCompositeOperation=screen?'screen':'source-over';ctx.drawImage(layers[i].canvas,0,0)};
  if(ice){for(let i=0;i<4;i++)blit(i,i===0||i===3)}
  else{blit(layer,layer===1&&!sword);if(sword&&layer)blit(2,true)}
  ctx.restore();
 }
 for(const layer of ice?[1]:[0,1])addFx({layer,life:1e9,draw:fx=>draw(layer,fx)});
}

// 七柄翠剑，三组双剑各用一处落点，追剑另取最低气血者。
function sword({P,E,weak,hits,finish,images,cells},f,art,layers){
 if(f>=116)return;
 const caster=P._r785Pose?.i??-1;
 // The mountain never translates or scales. Ink alpha only reveals and conceals it.
 const q=layers[0],m=f<29?f-5:101-f
 const lift=11
 q.save();q.translate(0,-lift)
 if(m>=0){
  art(0,'yue',0,353,13,696,273,.815,0,.5,0)
  if(m<24){
   q.save();q.globalCompositeOperation='destination-in'
   if(f>70){q.translate(706,299);q.scale(-1,-1)}
   if(images.wu)q.drawImage(images.wu,...cells.wu[m],5,13,696,273);q.restore()
  }
 }
 // Painted summit vapour is behind the crags, separate from the ink matte.
 for(let [t,x,y,w,h] of [[3,301,120,520,302],[10,108,174,286,223],[16,555,176,322,229],[23,304,120,520,302],[34,115,172,266,228],[41,543,171,322,241],[45,304,120,520,302],[55,106,177,284,217],[60,540,180,315,227],[63,300,121,520,302]]){
  art(0,'qi',f-t,x,y,w,h,.83)
 }
 for(let [start,x,y,w,h] of [[3,312,153,302,276],[12,132,207,188,184],[18,548,202,234,195],[27,323,152,281,273],[39,145,212,193,176],[45,541,211,236,183],[54,349,151,307,286],[63,238,170,221,224],[67,451,157,243,240]]){
  art(0,'ling',f-start,x,y,w,h,.62)
 }
 for(let [start,x,y,w,h,dx] of [[0,327,231,540,142,2],[8,414,185,565,149,-3],[17,183,210,392,122,3],[25,438,235,527,126,3],[35,327,145,396,117,-4],[44,183,239,399,133,4],[52,438,195,516,119,-4],[62,297,162,376,117,3],[71,347,250,656,160,-3],[82,343,140,552,157,2]]){
  let n=f-start;art(0,'yun',n,x+(n-10)*dx,y,w,h,.51)
 }
 q.restore()
 // Hand-painted flash on the raised tip of Ye's own sword.
 if(caster>=0)art(2,'xin',f+3,P.x+[-112,-92,0,3,-145,-145][caster],P.y+[-42,-45,-273,-273,-301,-301][caster],211,184,.98)
 art(2,'xin',f-18,P.x-145,P.y-301,146,130,.88*(1-ramp(f,41,46)))
 // Each interrupted action still has one damage event. The second blade follows
 // into the same burst. The large seventh sword follows the low-HP target.
 // target, source x/y, birth, contact, offset on body, suspended height, strike height
 const swords=[
  [E[0],437,155,23,hits[0],-16,237,315],
  [E[0],511,182,27,hits[0]+3,29,177,240],
  [E[1],196,135,29,hits[1],-29,215,298],
  [E[1],272,80,32,hits[1]+3,11,179,236],
  [E[2],54,166,35,hits[2],-37,228,311],
  [E[2],115,125,38,hits[2]+3,3,182,241],
  [weak,406,117,57,finish,0,325,443]
 ]
 for(const [i,[e,rx,sy,start,hit,dx,base,full]] of swords.entries()){
  const ry=sy-lift, last=i===6, small=i%2===1, n=f-hit,k=f-start
  const tx=e.x+dx,ty=e.y-e.h*(small?.37:.41),a=Math.atan2(rx-tx,ty-ry)
  const span=Math.hypot(tx-rx,ty-ry),tag=i+1
  // A painted star blossoms in a fissure before the blade comes out.
  if(k<16)art(2,'sui',k+5,rx,ry,last?173:small?92:130,last?122:small?69:94,.95*(1-ramp(k,7,16)),0,.5,.52,0,1,tag)
  if(k>=3&&k<19)art(2,'sui',Math.min(7,Math.floor((k-2)*.58)),rx,ry,small?68:113,small?62:95,.84*(1-ramp(k,13,19)),0,.5,.52,0,1,tag)
  if(k>=0&&n<=6){
   const emerge=ramp(k,-1,hit-start-11),fall=cl((n+10)/10)**2.45
   const size=base+(full-base)*fall
   const dist=(.035+.9*emerge)*base*(1-fall)+span*fall+Math.max(0,n)*full*.275
   const x=rx-dist*Math.sin(a),y=ry+dist*Math.cos(a)
   const floor=(e.y+4-ry)/Math.cos(a)
   // Align all three painted layers to one moving tip. Clip at the rock and ground.
   function blade(key,j,w,h,op,tip,offset=0){
    const at=dist-offset
    art(1,key,j,x+offset*Math.sin(a),y-offset*Math.cos(a),w,h,op,a,.5,tip,
        key==='jian'?cl(tip-at/h):0,cl(tip+(floor-at)/h),tag)
   }
   const tailFrame=n+12
   const tailAnchor=Math.min(size*.69,dist*.64)
   const length=Math.min(size*1.25,Math.max(32,dist-tailAnchor+54)*1.29)
   blade('wei',tailFrame,size*.48,length,.97,.872,tailAnchor)
   blade('hui',Math.min(17,Math.floor((k/(hit-start))*17)),size*.32,Math.min(dist+33,size*1.04),.83,.927)
   blade('jian',(Math.floor(k/2)+i*3)%8,size*.474,size,1-ramp(n,1,4),.949)
  }
  if(n<0)continue
  // Star at body contact, then emerald stone spray on the ground.
  const j=n+4
  art(2,'sui',j,tx,ty,last?359:small?139:204,last?277:small?116:166,last?.98:small?.78:.97,0,.5,.52,0,1,tag)
  if(!small){
   if(n>=34)continue
   const foot=[190,396,604,817,1026,1235][Math.floor(n/6)]-209*Math.floor(n/6)
   art(2,'po',n,tx-(e.y+3-ty)*Math.tan(a),e.y+3,last?417:285,last?281:194,(last?.96:.91)*(1-ramp(n,25,34)),0,.5,foot/209,0,1,tag)
  }
 }
}

// 霜甲第七版。每个冰盘独立计时，受击后才启动降盘、升墙和碎裂。
const rise=[[43,294,280],[38,294,277],[34,294,274],[30,293,272],[40,285,284],[36,285,280],[31,285,276],[26,285,275],[37,253,285],[32,253,281],[27,253,278],[23,252,275],[33,245,287],[29,245,283],[24,245,279],[21,245,278]]
function ice(s,f,lay){
 if(f<62||!s.granted)return;
 let visible=false;
 s.U.forEach((u,i)=>{
  const j=f-62,hit=s.hit.get(u),d=hit==null?-32+j%16-16:f-hit-31;
  if(!u.alive||(!u._r785Ice&&hit==null)||d>=47)return;
  visible=true;
  // 默认三人相距很近。冰墙连同裂片、撞点一并绕脚点缩放，悬盘另按头顶净空定位。
  const compact=s.U.some(v=>v!==u&&Math.hypot(v.x-u.x,v.y-u.y)<265);
  const scale=compact ? .64 : 1;
  const x=u.x-[121,146,146][i],floor=u.y+6,y=floor-117,n=d;
  const a=(L,k,idx,cx,cy,w,h=w,ax=.5,ay=.5,r=0)=>
   lay(L,k,idx,u.x+(cx-u.x)*scale,floor+(cy-floor)*scale,w*scale,h*scale,ax,ay,r,i)
  const diameter=compact?62:76;
  const near=s.U.some(v=>v!==u&&v.y<u.y&&Math.abs(v.x-u.x)<118);
  const px=Math.min(W-diameter*.7,u.x+(near?58:0));
  const py=Math.max(144+diameter*.55,u.y-u.h-80);
  const homeX=u.x+(px-u.x)/scale,dy=floor+(py-floor)/scale,size=diameter/scale;
  const t=ramp(d,-29,-13),dx=homeX+(x-homeX)*t-31*sn(pi*t)
  const ym=dy+(y-dy)*t,diam=size+(124-size)*t
  const spin=(j-38)*.012-.28*(1-ramp(d,-29,-4))
  const w=i===0?225:251,h=263
  if(d>=-31&&d<=-16)a(0,'gossamer',d+31,(u.x+x)/2-22,(dy+y)/2+12,161,Math.max(170,y-dy+75),.5,.5,.52)
  if(j<16)a(3,'hoarfrost',j,homeX,dy,size*1.82)
  // All planes use a common floor and the impact point on the left bevel.
  const left=x-63,right=u.x+[96,117,103][i],span=right-left
  const mid=(left+right)/2,ground=floor+[20,12,23][i],ht=Math.min([230,222,226][i],u.h+5)
  const len=span/.805,hei=ht/.60
  const pane=(L,k,id)=>a(L,k,id,mid,ground,len,hei,.511,.831)
  if(d>=-22&&d<=-7){
   const id=d+22, [lo,bot,hi]=rise[id]
   a(1,'lift',id,mid,ground,span*312/(hi-lo),ht*315/215,(lo+hi)/624,bot/315)
   a(0,'rime',id,mid,ground-10,len*1.11,149)
  }
  a(0,'hoarfrost',d+17,mid,y+32,span*1.25,h*1.08)
  a(0,'rime',d+8,mid,ground-10,len*1.09,92)
  a(0,'rippleice',d+12,mid,ground-7,span*1.19,154)
  pane(1,'frazil',d+6)
  pane(1,'arcice',d+6)
  pane(1,'nacre',d+5)
  pane(1,'incluse',d+6)
  a(3,'caustic',d+10,x+15,y,w,h)
  a(3,'lamella',d+8,mid,ground-ht*.43,span*.86,ht*.86)
  pane(1,'glaze',d+6)
  if(d<6){
   if(j<16)a(2,'birth',j,dx,ym,diam*1.04,diam*1.04,.5,.494,spin)
   else a(2,'mirror',(j-16)%16,dx,ym,diam,diam,.5,.494,spin)
   if(j>=10)a(3,'rimlight',(j-10+3*i)%16,dx,ym,diam*1.22,diam*1.22,.5,.5,spin)
   if(j>=12)a(3,'runes',((d+10)%16+16)%16,dx,ym,diam*(.802+.128*t),diam*(.802+.128*t),.5,.485,spin)
  }
  if(n<0)return
  a(3,'iceflash',n,x-67,y,231,238,.64,.51)
  a(3,'shear',n,x-53,y+4,w*.95,h*.91,.323,.52)
  a(2,'sharddisc',n-6,x,y,132,132,.5,.494)
  pane(1,'fault',n)
  a(2,'spalls',n,x-26,ground-89,271,222)
  a(1,'cleave',n-16,mid,ground,len,hei,.503,([264,269,273,274,282,282,284,286,269,269,269,270,262,263,263,263][n-16]||263)/313)
  a(0,'rime',n-19,mid,ground-5,len*1.16,165)
  a(2,'brash',n-17,mid+31,ground+3,span*.72,203,.5,[.948,.966,.925,.866][(n-17)>>2]||.95)
  a(2,'scree',n-19,x-8,ground-3,242,220,.50,.92)
  a(2,'skid',n-19,mid+25,ground+4,span*.78,156,.5,.922)
  a(1,'drift',n-31,mid,ground,len,h,.505,.914)
  a(0,'snowdust',n-20,mid-19,ground-3,len*1.19,186,.5,.70)
  a(3,'powder',n-24,mid-13,ground-1,len,149,.5,.84)
  a(3,'hoarfrost',n-31,mid-42,y+21,333,219)
 })
 s.done=!visible;
}

// Painted pearl positions in degrees relative to the centre of the aperture.
const pearl=[-42,-27,-6,10,20,36,49,61,73,85,101,115,127,142,185,206]
const dialIndex=t=>[0,1,3,2][Math.floor(t/5)%4]
function flow(state,f,art){
 const {P,U}=state;
 let visible=f<75;
 const X=526,Y=305,s=.17+.83*ramp(f,4,28),a=env(f,-1,11,53,69)
 // A travelling seed reaches the dial from the palm.
 let p=ramp(f,-1,14)
 art(0,'stream',f,P.x-58+(X-P.x+58)*p,P.y-141+(Y-P.y+141)*p,232,84,Math.atan2(Y-P.y+141,X-P.x+58),env(f,-1,4,11,18),.88,.5)
 // Maintain the two pearls’ angular velocity as the painted tails change.
 let n=Math.max(0,f-3),j=ping(n)
 let rot=(n*8.1-45-pearl[j])*pi/180
 const halo=env(f,6,24,53,69),spin=.082*(f-8)
 const sweep=ping(Math.max(0,Math.floor((f-6)*.47)))
 // The spill of starlight sits outside the moving engraved rim.
 let span=(428+3*ramp(f,38,62))*s
 art(0,'spray',sweep,X,Y,span,span,spin-[-139,-139,-143,-138,-134,-122,-98,-61,-44,-25,-2,37,53,73,92,107][sweep]*pi/180-.55,halo)
 art(0,'duet',j,X,Y,274*s,274*s,rot,env(f,2,12,51,66))
 art(0,'dial',dialIndex(f),X,Y,346*s,346*s,-.026*f+.24,env(f,5,20,51,68))
 let dust=Math.round(1+14*cl(1-ramp(f,2,28)+ramp(f,42,72)))
 art(0,'stars',dust,X,Y,427*s,427*s,.017*f,a)
 U.forEach((u,i)=>{
  const x=u.x,y=u.y,first=[43,39,47][i],t=f-first,p=ramp(t,-1,24),bend=sn(pi*p)
  const tx=x-28,ty=y-95,dx=tx-X,dy=ty-Y
  const bx=[-78,0,138][i],by=[32,-92,-96][i]
  let px=X+dx*p+bx*bend,py=Y+dy*p+by*bend
  const lag=ramp(t,8,34),lx=X+dx*lag+bx*sn(pi*lag),ly=Y+dy*lag+by*sn(pi*lag)
  let angle=Math.atan2(py-ly,px-lx),w=Math.hypot(px-lx,py-ly)*1.21+78
  art(0,'stream',ping(t,18),px,py,w,Math.min(88+39*bend,w*.52),angle,env(t,-1,5,24,33),.88,.51)
  if(!u.alive)return;
  // 分流加速，三人小轮各自从落身起按原 24 fps 播放，满条后原速淡出。
  const ringF=first+18+Math.floor((t-18)*24/state.fps);
  if(state.granted&&!u._r785Flow&&!state.hit.has(u))state.hit.set(u,ringF);
  const h=state.hit.get(u)??ringF+24,d=ringF-h,m=ringF-first-18;
  if(d<10)visible=true;
  if(m>=0&&d<10){
   const size=(.42+.58*ramp(m,0,18))*(1+.14*ramp(d,-5,9))
   const alpha=env(m,-1,12,h-first-22,h-first-9)
   art(0,'dial',dialIndex(m),x,y-106,249*size,249*size,.6-.022*m,alpha*.95)
   art(0,'duet',ping(m),x,y-106,195*size,195*size,-.3+(m*10-45-pearl[ping(m)])*pi/180,.64*alpha)
   // Ground plate and winding silk are split in depth at shoulder level.
   art(0,'stars',Math.max(2,ping(m)),x,y-1,302,98,-.025,env(m,-1,6,h-first-21,h-first-11))
   let index=m<5?m:5+ping(Math.floor((m-5)*.72),8)
   if(d>=-6)index=Math.round(index+(15-index)*ramp(d,-6,5))
   const g=env(m,-1,6,h-first-16,h-first-9),hh=296+9*sn(m*.13)
   art(0,'wrap',index,x,y+11,298,hh,0,g,.5,.846,0,1)
   art(1,'hem',index,x,y+11,298,hh,0,.54*g,.5,.846,0,1,'前')
   art(0,'stars',d+6,x,y-94,298,284,.014*d,env(d,-7,-3,4,10))
  }
 })
 state.done=!visible;
}

// 清商第二版。只显示角色实际持有的异常，片中的两次验证普攻不属于此招。
function clean({P,U,hits,images},f,art,layers){
 if(f>=100)return;
 const t=ramp(f,0,44);
 // 声鸟从状态卡下方掠向队首，三羽各自跟随净化对象。
 const lead=Math.min(...U.map(u=>u.x));
 const endX=lead-105,endY=Math.max(235,Math.min(...U.map(u=>u.y-u.h)));
 art(0,'soundbird',f,489+(endX-489)*t,282+(endY-282)*t,610,376);
 function symbol(im,j,x,y,size){
  if(!im||j<0||j>=16)return;
  const q=layers[1],w=im.width/4,h=im.height/4;
  q.save();q.globalCompositeOperation='screen';
  q.drawImage(im,j%4*w,Math.floor(j/4)*h,w,h,x-size/2,y-size/2,size,size);q.restore();
 }
 symbol(images.music,f-15,P.x-109,P.y-178,307);
 U.forEach((u,i)=>{
 const d=f-hits[i],x=u.x,y=u.y,j=d+38,q=ramp(j,3,35);
 if(d<0){
  const bf=u.buffs||{};
  if(bf.frozen>0)symbol(images.frozen,f%16,x,y-96,231);
  if(bf.stun>0)symbol(images.stun,f%16,x,y-173,171);
  if(bf.poison>0)symbol(images.poison,f%16,x,y-66,164);
  else if(bf.burn>0||u._burn>0)symbol(images.burn,f%16,x,y-68,155);
 }
const a=endX-248+87*i,b=endY+[32,4,58][i]
art(1,'plume',j,a+(x-57-a)*q-45*sn(pi*q),b+(y-79-b)*q,225,246,-.24*sn(pi*q))
art(0,'cleansing',d+19,x,y-97,415,340,0,1,.5,.54)
art(1,'cleansing',d+8,x-11,y-27,326,190,0,1,.5,.56)
})
const back=ramp(f,52,99),startX=lead-92;
art(0,'plume',f-52,startX+(P.x-65-startX)*back,P.y-40-(P.h*.82-40)*back,189,202)

}

// 精修音障。前后钟面共用相位，击点、破盾和到期分别按每人的真实护盾更新。
function bell(s,f,art){
 const {U,P}=s;
 const mouthX=P.x-13,mouthY=P.y-P.h*.855;
// Every visible mark comes from a hand-painted cell. These tracks only place the sprites.
function glyph(L,j,x,y,size,roll,opacity){
 const ax=[.55,.53,.54,.52][j%4],ay=[.51,.47,.44,.44][j>>2]
 art(L,'notes',j,x,y,size,size,roll,opacity,ax,ay)
}
function pickup(f){
 // Breath starts at the flute tip. A shared pickup leads into three phrases.
 if(f>=21)return
 const p=ramp(f,0,16)
 art(0,'melody',ping(f,18),mouthX-6-89*sn(p*pi)-17*p,mouthY+1-126*p,
  27+278*ramp(f,0,13),19+98*ramp(f,0,13),.34*cs(pi*p),env(f,-1,4,10,21)*.84)
 for(let j=0;j<9;j++){
  const t=f-j*1.37
  if(t<0||t>10)continue
  const a=t/10
  glyph(1,12+j%4,mouthX-94*sn(1.64*a),mouthY-73*a*a-7*sn(a*5+j),
   (j%2?14:23)*(1-.26*a),a,env(t,-1,2,5,10))
 }
}
function procession(f,i,x,y,w){
 // A phrase starts on the same breath, travels to a shoulder, circles once,
 // and comes to rest on the sloping stave. The high arc passes behind the player.
 const start=[0,3,6][i],arrival=[11,16,20][i]
 const rx=.394*w,cy=y-146
 const rel=f-arrival
 if(rel>=-10 && rel<29){
  const fly=ramp(rel,-11,4),sweep=ramp(rel,0,22)
  const midX=(mouthX+11)+(x-(mouthX+11))*fly, midY=mouthY+(cy+14-16*sweep-mouthY)*fly
  const a=env(rel,-10,1,13,29)
  // The score is a loop of painted ripples, split around the actor at its equator.
  const span=w*(.36+.62*fly-.19*ramp(rel,14,29))
  const tilt=-.15+.04*sn(.16*rel)
  const frame=7+Math.floor(sweep*4)
  for(const L of [0,1]){
   art(fly<.96?0:L,'waves',frame,midX,midY,span,span*.68,tilt,a*.91,.5,.5,.5*L,.5*(1+L))
  }
  if(i!==0)art(0,'melody',ping(rel+10,18),midX-.24*span*(1-sweep),
   midY-43-32*sn(pi*fly),span*.93,99,i===1?-.21:.29,a*.7)
 }
 for(let j=0;j<8;j++){
  const t=f-j*1.53-start,fly=arrival-start,turn=(t-fly)/20
  if(t<0||turn>1.24)continue
  const u=cl(t/fly),theta=cl(turn)*tau
  const reach=1-.24*ramp(turn,.74,1.2)
  const X=x-rx*cs(theta)*reach,Y=cy+67*sn(theta)+22*cs(theta)+13*ramp(turn,.75,1.17)
  const s=u*u*(3-2*u),arch=4*u*(1-u)
  let xx=mouthX+(X-mouthX)*s-[46,115,87][i]*arch*(1-u)
  let yy=mouthY+(Y-mouthY)*s+[-28,-97,-43][i]*arch
  const loud=[1,.7,.82,.6,.98,.63,.8,.58][j]
  const scale=(20+25*loud)*(.46+.54*ramp(t,0,6))*(1+.15*sn(theta))*(1-.46*ramp(turn,.84,1.22))
  const roll=.34*sn(.33*t+i)+.19*cs(theta)
  const layer=(turn>=0&&turn<.52||turn>.96)?1:0
  const a=env(turn,-.91,-.29,.95,1.24)*ramp(t,-1,2)
  glyph(layer,(j*5+3*i)%12,xx,yy,scale,roll,a)
  glyph(layer,12+(i+j)%4,xx+13*cs(t*.16+j),yy+16*sn(t*.23+j),12+7*loud,roll,a*.87)
 }
}
function tassels(i,t,x,bottom,w,angle,a){
 const length=[86,51,61][i]
 for(let j=0;j<26;j++){
  const k=(j*17)%26
  const u=((t+7*i+j*21+5*(j%3))%(37+j%4*3))/(37+j%4*3)
  const wind=sn(4.3*u+1.31*j+i),s=(k+.5)/26-.5
  const X=x+s*w*(.79+.086*u)+12*wind*u+3*sn(j*4.73)
  const Y=bottom+10-36*s*s+length*(.78+.20*sn(1.8*j))*u
  const note=j%4===0,size=note?27+6*cs(j):14+6*sn(3.5*j)
  glyph(1,note?(j*5/4+i)%12:12+(j+i)%4,X,Y,size*(1-.20*u),angle+.48*wind,
    a*env(u,0,.14,.69,1)*(.86+.14*cs(9*u+j)))
 }
}
function releaseNotes(d,x,y){
 // Alternate the crown, flanks and lip as sources. Keep the field inside the upper player's lane.
 for(let j=0;j<59;j++){
  const mote=j>=27,delay=1.6+3.9*(.5+.5*sn(j*7.49))
  const t=(d-delay)/(14.9+1.5*cs(j*5.17))
  if(t<=0||t>=1)continue
  const a=2.39996*j-.4,p=1-(1-t)**2,rx=cs(a),ry=sn(a)
  const X=x+(87+88*p)*rx-47*p+14*sn(5*t+j)*p
  const Y=y+(90+40*p)*ry-(37+27*cs(j*1.735))*p-10*t+8*sn(5*t+a)
  const size=(mote?17:37)*(1+.31*sn(3.87*j))*(1-.5*t)
  glyph(Math.abs(X-x)<56&&Y<y+10?0:1,mote?12+j%4:j%12,X,Y,size,.61*sn(a+3*t)+.36*rx,env(t,0,.2,.62,1))
 }
}

 pickup(f);
 let visible=f<78;
 U.forEach((u,i)=>{
 if(!u.alive)return;
 const hs=u.bx?.hs;
 if(s.granted&&!(hs?.r701&&hs.v>0&&hs.n>0)&&!s.end.has(u))s.end.set(u,f);
 const d=f-(s.end.get(u)??Infinity),broken=s.broken.has(u);
 if(d>=21)return;
 visible=true;
 const x=u.x+[-3,-5,-6][i],y=u.y+4
 const close=U.some(v=>v!==u&&Math.hypot(v.x-u.x,v.y-u.y)<265);
 const w=Math.min(close?248:[317,368,328][i],(W-x)*2.08);
 const h=Math.min([370,348,342][i],u.h*1.44,(y-157)/.82);
 procession(f,i,x,y,w)
 // Inward notes gather while the crown appears and the lip settles.
 const b=f-[26,30,34][i];
 if(b>=-9&&b<17){
  let j=15-Math.round(ramp(b,-10,16)*15)
  art(0,'coda',j,x,y-127,342,313,.025*b,env(b,-10,-3,5,14)*.74)
 }
 if(b<0||d>=21)return
 const hit=f-(s.hit.get(u)??Infinity);
 const recoil=[1,6,8,5,-1,-5,-4,0,3,2,0,-1,0][hit]||0
 let dx=x+recoil,angle=-.0034*recoil,open=ramp(b,0,21)
 const alpha=ramp(b,-1,12)*(1-ramp(d,0,broken?8:12))
 const height=h*(.86+.14*open),width=w*(.32+.68*open+.12*ramp(d,0,11))
 const bottom=y-26-(h-height)*.79-6*ramp(d,0,11),j=Math.floor(b*.43)%16

 // Two complementary cutouts of the same drawing keep the face clear.
 const crest=.80,neck=(.48-.37*crest)/(.48-.37)
 for(const layer of [0,1]){
  const key=layer?'bellFront':'bell'
  art(layer,key,j,dx,bottom,width,height*crest,angle,alpha*.94,.5,.88/crest,0,.37)
  art(layer,key,j,dx,bottom,width,height*neck,angle,alpha*.94,.5,.48+.40/neck,.37,.48)
  art(layer,key,j,dx,bottom,width,height,angle,alpha*.94,.5,.88,.48,1)
 }
 // Painted curtain hangs behind the face. Only the lower folds cross the sleeves.
 if(b>=4&&d<12){
  const fall=ramp(b,4,25),m=b-4,end=alpha*(1-ramp(d,0,10))
  const top=bottom-height*.638,fold=Math.floor(m*.56)%16
  art(0,'gauze',fold,dx,top,width*.99,height*.81,angle,.62*end*fall,.5,.09)
  art(1,'gauzeFront',fold,dx,top,width*.99,height*.81,angle,.49*end*fall,.5,.09)
  const hemFrame=Math.floor(m*.64)%18,reg=(68-2.66667*Math.floor(hemFrame/3))/170.6667
  const veil=end*ramp(b,9,22),drop=[147,99,114][i]
  art(1,'fringe',hemFrame,dx,bottom-9,width*.98,drop,angle,.76*veil,.5,reg)
  const silkFrame=Math.floor(m*.55+i*5)%18
  const pin=(20-Math.floor(silkFrame/3)*3.35)/170.66667
  art(1,'silk',silkFrame,dx,bottom-10,width*.932,[117,73,89][i],angle,veil,.5,pin)
  const tail=(silkFrame+8)%18
  art(0,'silk',tail,dx,bottom-5,width*.946,[112,65,83][i],angle,.65*veil,.5,(20-Math.floor(tail/3)*3.35)/170.67)
  tassels(i,m,dx,bottom,width,angle,veil)
  // A painted wave and a soft reflected caustic travel together.
  for(let age=m%20;age<40;age+=20){
   const phase=age/40,mid=top+phase*.63*height
   const r=Math.floor(phase*18),rw=width*(.78+.23*phase),rh=85+23*phase
   const opacity=env(age,-1,8,30,40)*end
   const reach=1-(1-phase)**2,span=width*(.32+.81*reach)
   const idx=7+Math.floor(phase*5)
   for(const side of [0,1]){
    const L=side&&phase>.39?1:0
    art(L,'ripples',r,dx,mid,rw,rh,angle,.34*opacity,.5,.5,.5*side,.5*(1+side))
    art(L,'waves',idx,dx,mid,span,span*.296,angle,.83*opacity,.5,.5,.5*side,.5*(1+side))
   }
  }
  for(let n=m%24;n<43;n+=24){
   const q=n/43,span=width*(.55+.69*(1-(1-q)**2))
   art(1,'waves',7+Math.floor(5*q),dx,bottom+21+q*5,span,span*.259,angle,end*.85*env(n,0,9,24,43))
  }
 }
 if(d>=0&&broken){
  releaseNotes(d,dx,bottom-111)
  const spread=ramp(d,0,10)
  // The first crack curls behind the head before its shards fly out.
  art(d<7?0:1,'fracture',d,dx-31+28*spread,bottom-98-20*spread,width*(.91+.17*spread),276+35*spread,angle,1)
 }
 if(d>=0){
  let r=Math.max(0,d-3),a=env(d,-1,4,13,19)
  art(0,'coda',r,dx,y-122-d*1.46,w*.95,307,.018*d,a)
  art(1,'melody',d,dx+2.2*d,y-68-d*2,w*.87,110,-.026*d,a*(broken?.35:.86))
 }
 if(hit>=0&&hit<16){
  const d=hit,x=u.x-w*.38,y=u.y-121;
   const ring=ramp(d,0,10),reach=out(d/14)
   art(1,'impact',d,x,y,156,187,-.11,broken?.48:.66)
   const X=x+ring*104,Y=y-15*ring,D=157+reach*184
   art(0,'chime',d,X,Y,D,D*.75,-.06,broken?.79:1,.5,.5,0,.32)
   art(1,'chime',d,X,Y,D,D*.75,-.06,broken?.79:1,.5,.5,.32,1)
 }
 })
 s.done=!visible;
}
const drawers={sword,ice,flow,clean,bell};
window.R785FX={load,attach};
})();
