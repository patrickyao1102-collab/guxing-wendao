// R767 竖瞳 · R732B 原版眼和丝光。场景时间连续，命中按目标绑定。
(()=>{
'use strict';
const sheets734={},files=['rift','plumes','ink','magic','burst','spin','run','gold-rain','wet'];
const bank = new Map()
function tile(name,w,h,paint){
 if(bank.has(name))return bank.get(name)
 const canvas=document.createElement("canvas")
 canvas.width=w;canvas.height=h
 const c=canvas.getContext('2d',{willReadFrequently:true})
 c.imageSmoothingQuality='high';paint(c)
 bank.set(name,canvas);return canvas
}
const sat=n=>Math.max(0,Math.min(1,n)),ease=n=>(n=sat(n),n*n*(3-2*n))
function scratch(key,w,h,fn){
 const surface=tile(key,w,h,()=>{}),c=surface.getContext("2d");
 c.clearRect(0,0,w,h);c.save();fn(c);c.restore();return surface
}
function cut(c,key,fn){
 const {width:w,height:h}=c.canvas;
 const mask=tile(key,w,h,m=>{m.fillStyle='#fff';m.fillRect(0,0,w,h);matte(m,fn)});
 c.save();c.globalCompositeOperation='destination-in';c.drawImage(mask,0,0);c.restore()
}
function matte(c,fn){
 const {width:w,height:h}=c.canvas,p=c.getImageData(0,0,w,h)
 for(let y=0,k=3;y<h;y++)for(let x=0;x<w;x++,k+=4)p.data[k]*=fn(x,y,w,h)
 c.putImageData(p,0,0)
}
function draw(im,x,y,a=1,op='screen'){
 if(a<=0)return
 ctx.save();ctx.globalCompositeOperation=op;ctx.globalAlpha=sat(a);ctx.drawImage(im,x,y);ctx.restore()
}
function cel(sheet,rect,w,h,mask=null,key=''){
 return tile([sheet,rect,w,h,key].join(','),w,h,c=>{
  c.drawImage(sheets734[sheet],...rect,0,0,w,h)
  if(mask)matte(c,mask)
 })
}
function strip(name,i,n,m,w,h,mask){
 const a=sheets734[name], x=i%n,y=Math.floor(i/n),sx=a.width/n,sy=a.height/m
 return cel(name,[Math.round(x*sx)+1,Math.round(y*sy)+1,Math.round(sx)-2,Math.round(sy)-2],w,h,mask)
}
function keys(n,...pairs){
 if(n<=pairs[0])return pairs[1]
 for(let i=2;i<pairs.length;i+=2)if(n<=pairs[i]){
  const t=(n-pairs[i-2])/(pairs[i]-pairs[i-2])
  return (1-t)*pairs[i-1]+t*pairs[i+1]
 }
 return pairs[pairs.length-1]
}
const feather=(u,v,w,h)=>ease(Math.min(u,v,w-u,h-v)/15)
const names = Array.from({length:16},(_,n)=>String(n).padStart(2,'0'));
const extra=['core','veil','veins',...['w','a','b'].flatMap(c=>names.map(n=>c+n))];
const light=tile('star',64,64,c=>{
 let g=c.createRadialGradient(32,32,0,32,32,32);
 for(let [k,z] of [[0,'#ffffeb'],[.14,'#fff4bd'],[.39,'#ffbd39a0'],[1,'#ff690000']])g.addColorStop(k,z);
 c.fillStyle=g;c.fillRect(0,0,64,64);
});
function flare(x,y,w,h,alpha){
 if(alpha<=0)return;
 ctx.globalAlpha=sat(alpha);ctx.drawImage(light,x-w,y-h,w*2,h*2);
}
function phase(k,f,x,y,a,op='screen'){
 if(a<=0)return;
 const v=15-Math.abs(15-(f%30)),n=Math.floor(v),s=v-n;
 draw(sheets734[k+names[n]],x,y,a*(1-s),op);
 if(s>0)draw(sheets734[k+names[n+1]],x,y,a*s,op);
}
// R767 uses the same 730x259 master for the shut lid, the moving iris and the final stare.
// Only the inner disc changes coordinates while looking left. The locked gaze uses drawImage 1:1.
function iris(open,focus){
 const src=sheets734.core;
 if(open>=.9999&&focus>=.9999)return src;
 const master=tile('source-eye',730,259,c=>c.drawImage(src,0,0));
 const original=master._pixels??(master._pixels=master.getContext('2d').getImageData(0,0,730,259).data);
 const w=730,h=259,d=1-open,g=1-focus;
 const image=tile('eyeframe',w,h,()=>{}),c=image.getContext('2d');
 const buf=image._buf??(image._buf=c.createImageData(w,h)),o=buf.data;
 o.fill(0);
 for(let x=0;x<w;x++){
   const n=x-313,mid=134-.223*n,half=Math.max(0,1-((n-22)/193)**2)**1.29;
   const up=61*half,down=58*half;
   const lo=mid+down*open,hi=mid-up*open;
   const move=g*ease(1-Math.abs(n-25)/153);
   for(let y=0;y<h;y++){
     let px=x,py=y;
     if(y<hi)py-=d*up;
     else if(y>lo)py+=d*down;
     else if(move){
        const edge=ease(Math.min(y-mid+up,mid+down-y)/22);
        const r=move*edge;
        px-=r*39;py+=r*10;
        const j=px-313;px-=j*.40*r*ease(1-Math.abs(j)/63);
     }
     if(py<0||py>257.999)continue;
     const i=(x+y*w)*4,ix=px|0,iy=py|0,k=(ix+iy*w)*4;
     const dx=px-ix,dy=py-iy;
     if(dx===0&&dy===0){o[i]=original[k];o[i+1]=original[k+1];o[i+2]=original[k+2];o[i+3]=original[k+3];continue}
     for(let v=0;v<4;v++)o[i+v]=(original[k+v]*(1-dx)+original[k+v+4]*dx)*(1-dy)+(original[k+v+2920]*(1-dx)+original[k+v+2924]*dx)*dy;
   }
 }
 c.putImageData(buf,0,0);return image
}
function clouds(cx,t){
 const dark=ease(t/17)*ease((336-t)/26),gap=ease((t-16)/44)*ease((331-t)/31);
 const shine=ease((t-26)/50)*ease((318-t)/43),cross=ease((t-122)/24)*ease((292-t)/47);
 ctx.save();ctx.fillStyle='rgba(0,3,15,'+(.58*dark)+')';ctx.fillRect(0,0,1280,720);
 draw(sheets734.ink,0,0,dark*.42,'source-over');
 const base=tile('storm',1450,584,c=>{
   const s=sheets734.rift,w=s.width/3,h=s.height/4;
   c.drawImage(s,3,3,w-6,h-6,0,0,1450,584);
   const g=c.createLinearGradient(0,0,0,584);
   g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(.25,'black');g.addColorStop(.55,'black');g.addColorStop(1,'rgba(0,0,0,0)');
   c.globalCompositeOperation='destination-in';c.fillStyle=g;c.fillRect(0,0,1450,584);
 });
 // Two independent cloud banks open along the same slanted fissure.
 const sw=ease(t/42)*ease((336-t)/39);
 for(const side of [-1,1]){
   const bank=tile('bank'+side,1450,584,c=>{
     c.drawImage(base,0,0);matte(c,(x,y)=>ease((side*(y-287+.15*(x-735)+13*Math.sin(.022*x)+8*Math.sin(.047*x))+27)/47))
   });
   for(let j=0;j<2;j++){
    const dx=-85+side*(Math.sin(t*.023+j)*45+j*23),dy=-131+side*(gap*(64+j*28)+12*Math.sin(t*.071+side+j*.61));
    ctx.save();ctx.translate(dx,dy);ctx.globalAlpha=dark*(j?.34:.84);ctx.drawImage(bank,0,0);
    ctx.restore();
   }
 }
 // Shocks in the cloud deck draw out away from the lid hinge.
 ctx.save();ctx.translate(cx,138);ctx.rotate(-.196);
 let seam=ease((t-10)/25)*ease((332-t)/23);
 ctx.globalCompositeOperation='lighter';
 for(let b=0;b<2;b++){
  const p=(t*.245+b*6)%11,k=p|0;
  for(let q=k;q<=k+1;q++){
    const cloud=strip('plumes',q,2,6,1112,274,feather);
    ctx.globalAlpha=seam*(1-Math.abs(q-p))*(b?.39:.71);
    ctx.drawImage(cloud,-556,-137,1112,274)
  }
 }
 if(seam){
   const l=656*seam;
   const tint=ctx.createLinearGradient(-l,0,l,0);
   ['#ffc64a00','#ff961f','#fff6b3','#ffae36','#ffcd6200'].forEach((c,i)=>tint.addColorStop(.25*i,c));
   ctx.strokeStyle=tint;
   for(let side of [-1,1]){
     for(let q=0;q<5;q++){
       ctx.beginPath();
       for(let i=0;i<=200;i++){
         let x=l*(i/100-1),a=Math.max(0,1-(x/518)**2);
         let v=Math.sin(x*.038+q+t*.082)*8+Math.sin(x*.067+q*3-t*.031)*2+Math.sin(x*.13+q*4)*1.3;
         let y=side*(a*gap*(51+9*q)+q*2)+v*(.32+sw*.45);
         if(!i)ctx.moveTo(x,y);else ctx.lineTo(x,y);
       }
       ctx.globalAlpha=(q?.14:.72)*seam;ctx.lineWidth=q?1:1.8;ctx.stroke();
       if(!q){ctx.globalAlpha=.077*seam;ctx.lineWidth=14;ctx.stroke()}
     }
   }
 }
 ctx.restore();
 ctx.globalCompositeOperation='lighter';
 flare(cx,135,559,201,.14*shine+.16*cross);
 for(let i=0;i<233;i++){
   let a=i*2.39996+Math.sin(i*652.36)*3.84,f=(i*.72364+t*(.003+.0017*Math.sin(i)))%1,r=(1-f)*719;
   flare(cx+Math.cos(a)*r,141+Math.sin(a)*r*.34,1+i%2,1.6+i%2,Math.sin(Math.PI*f)*sw*.64)
 }
 ctx.restore()
}
function openEye(cx,t){
 const u=ease((t-41)/47)*ease((320-t)/40),a=ease((t-24)/23)*ease((330-t)/25);
 if(a<=0)return;
 const focus=ease((t-86)/16),lock=ease((t-98)/5)*ease((123-t)/20);
 const x=cx-313,shut=1-u;
 phase('w',t*.62+12,x-7,0,a*(.13+.60*u),'lighter');
 draw(iris(u,focus),x,0,a,'source-over');
 ctx.save();ctx.globalCompositeOperation='lighter';
 if(shut>.001){
   ctx.translate(cx,134);ctx.rotate(-.219);
   flare(0,0,215,3+3*shut,shut*a*.91);
   flare(0,0,253,23,shut*a*.59);ctx.rotate(.219);ctx.translate(-cx,-134)
 }
 if(lock){
   flare(cx-9,127,182,1.4,lock*.96);flare(cx-9,127,61,7,lock*.75);
   flare(cx-9,127,3,51,lock);
 }
 ctx.restore()
}
// A continuous curtain feeds three independent jets. The flow time of the fabric
// is independent of its opening envelope. Five wavefronts pass the feet 0.5 s apart.
function rain(cx,t){
 const load=ease((t-122)/28),end=ease((277-t)/20),strength=ease((t-135)/116);
 if(load*end<=0)return;
 const power=(.37+.37*strength)*load*end;
 const curtain=scratch('cascade',1280,720,c=>{
   c.globalCompositeOperation='screen';
   function lay(pic,x,y,a){c.globalAlpha=a;c.drawImage(pic,x,y)}
   lay(sheets734.veil,0,0,.62);
   for(let [id,x,y,amt] of [['a',2,125,.39],['b',-15,113,.48]]){
     const v=15-Math.abs(15-((.87*t+(id==='a'?2:5))%30)),n=Math.floor(v),s=v-n;
     lay(sheets734[id+names[n]],x,y,(1-s)*amt);
     if(s>0)lay(sheets734[id+names[n+1]],x,y,s*amt);
   }
   lay(sheets734.veins,6,107,.39);
   c.globalAlpha=1;c.globalCompositeOperation='destination-in';
   const height=169+648*ease((t-122)/36);
   const fade=c.createLinearGradient(0,height-136,0,height);
   fade.addColorStop(0,'white');fade.addColorStop(1,'transparent');
   c.fillStyle=fade;c.fillRect(0,0,1280,720);
   const side=c.createLinearGradient(0,0,1280,0);
   side.addColorStop(0,'transparent');side.addColorStop(.115,'black');side.addColorStop(.90,'black');side.addColorStop(1,'transparent');
   c.fillStyle=side;c.fillRect(0,0,1280,720);
 });
 ctx.save();ctx.translate(cx,176);ctx.scale(.79+.25*strength,1);
 draw(curtain,-657,-176,power);ctx.restore();
}
function jet(cx,unit,j,t){
 const age=t-unit.at,delay=t-122;
 const life=ease(delay/18)*ease((124-age)/22);
 if(!life||(!unit.t.alive&&!unit.hit))return;
 const e=unit.t, x=e.x+(e.ox||0), y=e.y+(e.oy||0), base=y-e.h*.48;
 const progress=ease((age+26)/26),thick=ease((delay-4)/124);
 const mass=.32+thick*.86;
 const start=cx-14,top=169,span=x-start;
 const bend=j===0?-61:j===1?38:-25;
 const flow=(q,w)=>[start+span*(1-(1-q)**2.24)+w+Math.sin(q*Math.PI)*(bend+Math.sin(t*.075+j)*11),top+(y-top)*q];
 ctx.save();ctx.globalCompositeOperation='lighter';
 // Trailing threads broaden at the foot. The leading edge reaches the target with the pulse.
 for(let i=-10;i<=10;i++){
   let k=i/10,r=k*mass*(64+14*Math.sin(t*.072+j));
   let dx=6*Math.cos(t*.094+k*4+j);
   const end=flow(1,r);
   let grad=ctx.createLinearGradient(0,top,0,top+(y-top)*progress+2);
   grad.addColorStop(0,'#ffd87700');grad.addColorStop(.21,'#ffb731');grad.addColorStop(.74,'#ffe39a');grad.addColorStop(.999,'#fff4bc00');
   ctx.beginPath();ctx.moveTo(start+r*.31,top);
   ctx.bezierCurveTo(start+.76*span+r*.52+dx+bend*1.31,top+.31*(y-top),x+dx+r*.73+bend*1.31,top+.66*(y-top),end[0],end[1]);
   ctx.strokeStyle=grad;ctx.lineWidth=i===0?2.7:1.18+.56*Math.cos(i+t*.135);
   ctx.globalAlpha=life*(i===0?.48:.11+.085*Math.cos(k*6+t*.135));ctx.stroke();
   ctx.globalAlpha=life*(.009+.008*thick);ctx.lineWidth=6+16*mass;ctx.stroke()
 }
 // Transport the luminous core down the curve, broadening with the waterfall.
 for(let k=0;k<84;k++){
   const q=(k+.5)/84;if(q>progress)continue;
   const [px,py]=flow(q,0);
   const radius=(18+36*q)*mass,hot=life*(.57+.43*Math.cos(t*.32-18*q+j)**4)*Math.sin(q*Math.PI);
   flare(px,py,30+radius,16+radius,.055*hot);
   flare(px,py,12+radius*.53,10+radius*.44,.089*hot)
 }
 // Golden droplets keep travelling the entire distance between impacts.
 for(let i=0;i<146;i++){
   let q=(i*.631+t*(.014+.0015*(i%8))+j*.24)%1;
   if(q>progress)continue;
   let [px,py]=flow(q,mass*(18+60*q)*Math.sin(i*21+j+.07*t));
   flare(px,py,1+i%3,3+i%9,life*Math.sin(Math.PI*q)*.77);
 }
 for(let k=0;k<5;k++){
   const u=(age+21-24*k)/21;
   if(u<0||u>1)continue;
   const line=Math.sin(u*Math.PI)**.7;
   for(let l=0;l<=32;l++){
     const q=Math.max(0,u-l*.0065);
     const [px,py]=flow(q,Math.sin(q*12+j*3+k)*11*q);
     const fade=(1-l/33)**1.7*line;
     flare(px,py,16+mass*26,19+mass*24,fade*.057);
     flare(px,py,4+mass*9,10,fade*.19)
   }
 }
 const pass=15-Math.abs(15-((t*.78+j*8)%30));
 const run=strip('run',Math.floor(pass),4,4,237,Math.round(e.h+124),(x,y,w,h)=>feather(x,y,w,h)*ease(y/92));
 ctx.translate(x,y);ctx.scale(.52+.84*thick,1);
 draw(run,-119,-e.h-115,life*ease((age+8)/11)*.68);
 flare(0,base-y,72,166,.26*life*progress);
 ctx.restore()
}
function impact(unit,j,t,front){
 const e=unit.t,dt=t-unit.at;
 if(!unit.hit||dt<0||dt>158)return;
 const x=e.x+(e.ox||0),y=e.y+(e.oy||0),body=y-e.h*.48;
 const alive=ease(dt/5)*ease((141-dt)/32);
 ctx.save();ctx.globalCompositeOperation='lighter';
 if(!front){
   draw(sheets734.sigil,x-117,y-38,.69*alive,'lighter');
   draw(strip('wet',Math.floor((dt*.46)%12),4,3,258,153,feather),x-129,y-84,.64*alive);
   flare(x,y,165,31,alive*.46);
 }
 for(let k=0;k<5;k++){
   const age=dt-24*k;if(age<0||age>=59)continue;
   const p=age/59,force=.72+.086*k;
   const fire=ease(age/3)*ease((21-age)/15)*force;
   if(!front){
     if(fire){
       const spray=cel('magic',[627,0,627,620],270,194,feather);
       ctx.save();ctx.translate(x,y);ctx.scale(.8+.11*k,.75+.09*k);
       draw(spray,-135,-129,fire*.93);ctx.restore()
     }
     continue;
   }
   if(fire){
     const w=Math.round(166+e.h*.46),f=Math.floor(age*.85);
     if(f<16)draw(strip('burst',f,4,4,w,177,feather),x-w*.5,body-105,fire*.78,'lighter');
     const tex=cel('magic',[0,0,627,540],228,161,feather);
     draw(tex,x-114,body-96,.51*fire);
     flare(x,body,105,19,fire);flare(x,body,20,63,fire);
     flare(x,y-6,148+18*k,21,fire);
     flare(x,y-31,36,95,fire*.91);
   }
   for(let w=0;w<2;w++){
     const v=p*1.65-w*.105;if(v<0||v>1)continue;
     const rad=24+(1-(1-v)**2)*(179+39*k);
     ctx.save();ctx.translate(x,y);ctx.scale(1,.24);
     ctx.globalAlpha=(1-v)**1.45*.91;ctx.strokeStyle='#ffb325';ctx.lineWidth=3;
     ctx.beginPath();ctx.ellipse(0,0,rad,rad,0,0,Math.PI*2);ctx.stroke();
     ctx.globalAlpha*=.21;ctx.lineWidth=12;ctx.stroke();ctx.restore()
   }
   for(let i=0;i<112;i++){
     const az=i*2.39996+j+k*19,u=((i*13)%23)/23,life=age/(27+u*31);if(life>=1)continue;
     let d=(.25+u*.91)*(1-(1-life)**2)*(176+20*k),dx=Math.cos(az)*d,dy=Math.sin(az)*d*.29;
     const py=y+dy-(41+(i%17)*10)*4*life*(1-life);
     const a=force*(1-life)**.68;
     flare(x+dx,py,1+u*2,1.5+u*4,a);
     if(i%9===0)flare(x+dx,py,13,1.2,a*.92)
   }
 }
 ctx.restore()
}
function fx767(front,clip){
 const t=clip.t,cx=clip.cx;
 if(!front){
   clouds(cx,t);rain(cx,t);
   for(const [i,e] of clip.targets.entries())jet(cx,e,i,t)
 }
 for(const [i,e] of clip.targets.entries())impact(e,i,t,front);
 if(front){
   const power=ease((t-124)/25)*ease((309-t)/47);
   if(power){
     const dust=strip('gold-rain',Math.floor(t*.58)%16,4,4,686,592,feather);
     draw(dust,cx-664,73,.38*power,'lighter');
     ctx.save();ctx.globalCompositeOperation='lighter';
     // The fine shower outlives the last ring and drops under gravity.
     for(let j=0;j<365;j++){
       let p=(j*.5873+(t-128)*(.0037+.0007*(j%8)))%1;
       let x=cx-701+(j*139.23)%810+18*Math.sin(j*.13+7*p),y=123+601*p**1.4;
       let a=power*Math.sin(Math.PI*p)*(.45+.47*Math.sin(t*.13+j)**2);
       flare(x,y,1+j%3,2+j%4,a);
       if(j%10===0)flare(x,y,10,1,a*.7);
     }
     for(let k=0;k<5;k++){
       const waveTime=t-150-k*24;
       const hit=ease((waveTime+4)/7)*ease((18-waveTime)/15);
       if(!hit)continue;
       flare(cx,164,302,110,hit*(.12+.036*k));
       flare(249,536,562,338,hit*(.15+.033*k))
     }
     ctx.restore();
   }
   const k=ease((t-57)/45)*ease((297-t)/40);
   if(k){
     const fist=strip('burst',Math.floor(t*.45)%16,4,4,93,77,feather);
     for(const dx of [-36,40])draw(fist,clip.L.x+dx-46,clip.L.y-263,k*.69,'lighter');
   }
   openEye(cx,t)
 }
}
function halo(t,age){
 const x=t.x+(t.ox||0),y=Math.max(26,t.y+(t.oy||0)-t.h-31)+Math.sin(age*.005)*3;
 const k=Math.floor(age*.024)%12;
 const ring=strip('spin',k,2,6,122,61,feather);
 ctx.save();ctx.globalCompositeOperation='lighter';
 draw(ring,x-61,y-30,.89);draw(ring,x-61,y-30,.96,'lighter');
 for(let j=0;j<3;j++){
  const a=j*2.094+age*.0043,px=x+49*Math.cos(a),py=y+10*Math.sin(a);
  flare(px,py,7,7,.89);flare(px,py,14,1.5,.94);flare(px,py,1.6,12,.97)
 }
 ctx.restore()
}
const spec=ALLY2_SKILLS.luochen.wanyao={
 name:'竖瞳·万妖辟易',kind:'mi',lv:0,cost:0,tag:'群攻',
 desc:'天裂睁目，金瀑重击全体。妖兽眩晕一回合，其余敌人下次出手攻击降低两成。'
};
const loaded=new Map();
let ready=false,epoch=0;
function releaseEye(){
 epoch++; ready=false; loaded.clear(); R846Memory.purge(sheets734);
}
R846Memory.onBattleEnd(releaseEye);
function preload(){
 const token=epoch;
 if(ready)return Promise.resolve(true);
 return Promise.all([...files,...extra,"sigil"].map(n=>{
  if(!loaded.has(n)){
   const img=new Image();img.src=extra.includes(n)?'r767/iris/'+n+'.png':n==='sigil'?'lc_zhulong_v7/gaze/seal.png':'r762/eye-'+n+'.webp';
   loaded.set(n,img.decode().then(()=>{if(epoch!==token)return false;sheets734[n]=img;return true},()=>{if(epoch===token)loaded.delete(n);return false}))
  }
  return loaded.get(n)
 })).then(v=>token===epoch&&(ready=v.every(Boolean)))
}
const secretList=window.MIZHUAN_LIST;
window.MIZHUAN_LIST=function(){
 const list=secretList.apply(this,arguments),P=battle?.P;
 if(P?.ally!=='luochen')return list;
 // 演出入口等待解码，打开秘传菜单不再分配帧图。
 const value=R762.state(battle).value;
 list.unshift({...spec,k:'wanyao',costLabel:'昼 +'+R762.tune.step,disabled:false,
  short:value===100?'满昼 · 强化并回复全队':value===-100?'逆向 · 威能降至四分之一':'金瀑降世，震慑万妖'});
 return list
};
function beast(t){
 if(typeof t.beast==='boolean')return t.beast;
 if(typeof t.isBeast==='boolean')return t.isBeast;
 if(t.kind==='beast'||t.race==='妖兽')return true;
 return /妖兽|灵兽|狼|虎|豹|犀|熊|蛇|蟒|蝎|猿|猴|蜥|蜈蚣|妖狐|蛟|野猪|妖蛛|妖禽|妖鹰|妖蝠|妖鹿|妖犬|妖蟒|妖鳄|妖蟹|妖鱼|蜃兽/.test(t.name||'')||/^(m|e)_(wolf|tiger|boar|rhino|leopard|monkey|snake|bear|fox|hawk|spider|scorpion|bat|beast)/.test(t.key||'')
}
const weakened=new WeakSet(),dmg=dmgCalc;
dmgCalc=function(a,t,...rest){
 if(!weakened.has(a))return dmg.apply(this,arguments);
 const atk=a.atk;
 try{a.atk=atk*.85;return dmg.apply(this,arguments)}finally{a.atk=atk}
};
const act=enemyAct;
enemyAct=async function(t){
 const down=weakened.has(t);
 try{return await act.apply(this,arguments)}finally{if(down)weakened.delete(t)}
};
const drawEye=drawFx;
drawFx=function(layer=0){
 const r=drawEye.apply(this,arguments),b=battle;
 if(!b||layer!==0&&layer!==1)return r;
 const clip=b._eye762;
 if(clip?.ok){
  ctx.save();
  try{fx767(layer===1,clip)}finally{ctx.restore()}
 }
 if(layer===1)for(const t of b.enemies||[]){
  if(!t._eyeStun)continue;
  if(!t.alive||!(t.buffs?.stun>0)){if(t._r76stun===t._eyeStun)delete t._r76stun;delete t._eyeStun;continue}
  const age=Math.max(0,performance.now()-t._eyeStun.at);
  halo(t,age)
 }
 return r
};
function hit(L,unit){
 const {t}=unit;unit.hit=true;if(!t.alive)return;
 const {d,crit}=dmgCalc(L,t,2.2,.1);
 applyDamage(t,d,crit);
 if(!t.alive)return;
 if(beast(t)){
  if(Math.random()<.8&&SK4.stun(t,1)&&unit.ok){
   // Pin the custom stun indicator to this status only. R78 skips its own duplicate ring.
   const own=!t._r76stun||t._r76stun===t._eyeStun;
   t._eyeStun={at:performance.now()};
   if(own)t._r76stun=t._eyeStun;
  }
 }else{
  weakened.add(t);unit.down=true;
  floatText(t.x,t.y-t.h-38,'降攻 20%','#e6c784',28)
 }
}
async function perform(L){
 const b=battle;
 let ok=await Promise.race([preload(),sleep(4000).then(()=>false)]);
 if(b!==battle)return;
 const targets=aliveEnemies().slice().sort((a,b)=>a.y-b.y).map((t,j)=>{
  const i=t.h<155?2:j===0?1:0;
  return {t,i,at:150+Math.min(j,4)*6,ok}
 });
 const old=L.pose,hide=b._cineHide,q=b.quietCrit;
 const mid=targets.reduce((sum,e)=>sum+e.t.x,0)/Math.max(1,targets.length);
 const cx=Math.round(Math.max(590,Math.min(735,mid+393)));
 const clip=b._eye762={L,targets,f:0,t:0,cx,ok};
 const start=performance.now();
 b._cineHide=true;b.quietCrit=true;
 try{
  let sounded=false;
  for(;;){
   if(battle!==b||b.state==='end')break;
   clip.t=Math.min(336,(performance.now()-start)*.048);
   const f=clip.f=Math.floor(clip.t+.00001);
   if(f>=126&&!sounded){R762.shout('wanyao');sounded=true}
   L.pose=f<7||f>=326?old:f<41||f>=298?'cast':'ult';
   for(const unit of targets)if(!unit.hit&&clip.t+.00001>=unit.at)hit(L,unit);
   if(performance.now()-start>=7000)break;
   await new Promise(requestAnimationFrame)
  }
 }finally{
  b._cineHide=hide;b.quietCrit=q;L.pose=old;delete b._eye762; if(battle===b)releaseEye()
 }
}
ALLY2_ACT.luochen.wanyao=L=>R762.cast(L,1,()=>perform(L));
R762.eye={preload,beast,down:t=>weakened.has(t)};
})();
