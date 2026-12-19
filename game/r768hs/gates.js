// R768/16 · 水亭、南阶、云径。使用地图投影，不取屏幕坐标。
window.R768Gates=function(spirit){
const z=1
let g
const cos=Math.cos,sin=Math.sin,pi=Math.PI,tau=pi*2,clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>clamp(x)*clamp(x)*(3-2*clamp(x)),S0=(a,b,x)=>smooth((x-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t
const cv=(w,h,mode)=>{let v=document.createElement('canvas');v.width=w;v.height=h;return v.getContext('2d',mode)}

const gates=[
 {x:114.4,y:1053,r:79,title:'下山·藏经阁外院',hue:'#ff971e',lit:'#ffe583',edge:'#fffad3',ink:'#491a20',jewel:'#bf5a18',n:8},
 {x:1271.4,y:1731.6,r:81,title:'云海大亭',hue:'#429dff',lit:'#86edff',edge:'#e9fcff',ink:'#081743',jewel:'#126aca',n:6},
 {x:2041,y:1280.5,r:92,title:'后山云径',hue:'#0ee7af',lit:'#95ffbf',edge:'#f2ffdc',ink:'#032c35',jewel:'#12816a',n:9,
  // R1219 云径法阵贴合：法阵外圈(本地半径83)对齐底图金边圆台内的青石椭圆（中心与横竖半轴，地图坐标，实测拟合）
  fit:[2024.5,1284.5,120.9,50.7]}
]
const gold='#ffe7a2',pearl='#fffce5',swatches=new Map()
function spr(col){
 if(swatches.has(col))return swatches.get(col)
 let q=cv(192,192),a=q.createRadialGradient(96,96,0,96,96,96)
 for(let [r,h]of [[0,'ff'],[.14,'d1'],[.33,'84'],[.55,'39'],[.8,'0d'],[1,'00']])a.addColorStop(r,col+h)
 q.fillStyle=a;q.fillRect(0,0,192,192);swatches.set(col,q.canvas);return q.canvas
}
function glow(x,y,w,h,col,alpha,mode='screen',q=g){
 if(alpha<=0)return
 q.save();q.globalAlpha*=clamp(alpha);q.globalCompositeOperation=mode;q.drawImage(spr(col),x-w,y-h,w*2,h*2);q.restore()
}
function line(q,d,co,w,a=1,fill=false){
 if(a<.001)return
 let p=typeof d==='string'?new Path2D(d):d
 q.save();q.globalAlpha*=clamp(a);q.lineJoin=q.lineCap='round'
 if(fill){q.fillStyle=co;q.fill(p)}else{q.strokeStyle=co;q.lineWidth=w;q.stroke(p)}
 q.restore()
}
function circle(q,r,col,w,a=1,u=0,v=tau){
 const p=new Path2D;p.arc(0,0,r,u,v);line(q,p,col,w,a)
}
function disc(q,r,col,a=1){const p=new Path2D;p.arc(0,0,r,0,tau);line(q,p,col,0,a,true)}
function repeat(q,n,k){
 for(let j=0;j<n;j++){q.save();q.rotate(j*tau/n);k(j);q.restore()}
}
const blade='M0 -89L2.65 -82L1.35 -66L-1.35 -66L-2.65 -82Z'
const guard='M-8.2 -68.3Q-7 -66 -4 -67L0 -68.8L4 -67Q7 -66 8.2 -68.3Q6.8 -64.1 3.4 -64.3L0 -63L-3.4 -64.3Q-7.1 -64.1 -8.2 -68.3Z'
function haloed(q,source,radius,color,mul){
 q.save();q.resetTransform();q.shadowBlur=radius;q.shadowColor=color;q.globalAlpha=mul
 q.drawImage(source,0,0);q.restore()
}
function pattern(p,id,inner){
 const q=cv(896,896);q.translate(448,448);q.scale(4.7,4.7)
 const {lit:L,edge:E,hue:B,n}=p
 if(!inner){
  circle(q,79.1,L,.57,.87);circle(q,77,E,.42,.91)
  circle(q,64.2,L,.8,.88);circle(q,61,E,.44,.8)
  repeat(q,n,j=>{
   const z0=tau/n
   line(q,blade,L,0,.92,true);line(q,'M0 -87L0 -66L2 -82Z',B,0,.92,true)
   line(q,blade,pearl,.52);line(q,guard,gold,.63);line(q,'M0 -64L0 -57M-1.3 -60L0 -57L1.3 -60',gold,1.1)
   line(q,'M-2 -66L0 -68L2 -66L0 -64Z',pearl,0,1,true)
   line(q,'M-3 -80L-6 -77L-4 -73M3 -80L6 -77L4 -73',gold,.66)
   circle(q,81.7,gold,.53,.96,-.109,.109)
   circle(q,81.3,E,.95,.89,.132,z0-.132)
   circle(q,83.5,L,.37,.74,.18,z0-.18)
   q.rotate(z0*.5)
   for(let j=-1;j<=1;j++){
    q.save();q.rotate(j*.041)
    line(q,'M0 -81L0 -86',L,j?.35:.74,.93);q.restore()
   }
   line(q,'M0 -89L2 -85L0 -82L-2 -85Z',E,.55)
   if(id===0){
    for(let k=-1;k<=1;k++){
     let y=-71+3.45*k
     if(k===0){line(q,'M-10 '+y+'h7.6 M2.4 '+y+'h7.6',L,1.75)}
     else line(q,'M-10 '+y+'h20',E,1.33)
    }
    for(let s of [-1,1]){
     q.save();q.scale(s,1)
     line(q,'M12 -68L12 -73L17 -72L17 -69.5L14 -70M12 -66L19 -68L19 -73L15 -74',gold,.65);q.restore()
    }
   }else if(id===1){
    for(let s of [-1,1]){
     q.save();q.scale(s,1)
     line(q,'M0 -72C2 -78 12 -77 11 -72C11 -68 5 -69 7 -72C8 -73 9 -72 9 -72Q8 -68 14 -72C21 -75 23 -66 18 -66Q16 -66 17 -68Q18 -70 25 -66L29 -65 M0 -68Q3 -71 5 -68C9 -65 12 -68 15 -67',E,.76,.97)
     q.restore()
    }
    line(q,'M-5 -75Q0 -71 5 -75Q0 -69 -5 -75',gold,.6)
   }else{
    line(q,'M-13 -67Q-5 -68 4 -75Q12 -78 15 -72Q6 -76 0 -69Q-6 -65 -13 -67 M-16 -69Q-12 -76 -1 -74Q-7 -69 -16 -69M3 -68Q10 -74 15 -68Q9 -67 3 -68',E,.77)
    line(q,'M-13 -67Q-5 -68 4 -75L-1 -69Z',L,1,.8,true)
   }
  })
 }else{
  circle(q,54.8,E,.65);circle(q,52,B,.83);circle(q,30,L,.63,.9)
  repeat(q,n,j=>{
   const a=tau/n
   if(id===0){
    line(q,'M0 -52L13 -33L0 -13L-13 -33Z',L,.68)
    line(q,'M0 -48L3 -42L0 -25L-3 -42Z',gold,.52)
    line(q,'M0 -47L1.5 -42L0 -30L-1.5 -42Z',E,.5,.73,true)
    line(q,'M0 -50L35.35 -35.35L50 0L35.35 35.35',E,.4,.63)
   }else if(id===1){
    line(q,'M0 -51C-12 -39 -16 -28 0 -12C16 -28 12 -39 0 -51Z M0 -46Q-7 -30 0 -25Q7 -30 0 -46',L,.7,.88)
    line(q,'M0 -56Q-5 -47 -12 -45Q-18 -42 -20 -36C-14 -40 -5 -36 0 -17C6 -35 23 -31 22 -42',gold,.46)
   }else{
    line(q,'M-2 -53Q10 -39 5 -26Q3 -20 -4 -13Q-11 -37 -2 -53 M-2 -53Q2 -35 -4 -13M8 -30Q10 -43 16 -46Q19 -38 8 -30',L,.72,.95)
    line(q,'M-2 -49Q3 -37 -4 -21Q-9 -35 -2 -49',E,.5,.39,true)
   }
   q.rotate(a*.5)
   line(q,'M0 -58L2 -54L0 -50L-2 -54Z',E,0,1,true)
   line(q,'M0 -52L0 -44M0 -25L0 -11',E,.6)
   for(let k=-3;k<=3;k++){q.save();q.rotate(k*a/9);line(q,'M0 -59L0 -57',gold,.63);q.restore()}
  })
  circle(q,19,E,1.1);circle(q,13.3,gold,.54)
 }
 const d=cv(896,896);haloed(d,q.canvas,14,B,1);return d.canvas
}
function plaque(p,i){
 const q=cv(832,188),w=i===0?83:54
 q.translate(416,88);q.scale(3.55556,3.55556)
 const tab=r=>new Path2D('M'+(-r+6)+' -13H'+(r-6)+'Q'+(r-5)+' -7 '+r+' -7L'+(r+7)+' 0L'+r+' 7Q'+(r-5)+' 7 '+(r-6)+' 13H'+(-r+6)+'Q'+(-r+5)+' 7 '+(-r)+' 7L'+(-r-7)+' 0L'+(-r)+' -7Q'+(-r+5)+' -7 '+(-r+6)+' -13Z')
 let bg=q.createLinearGradient(0,-13,0,13)
 bg.addColorStop(0,'#244453');bg.addColorStop(.42,'#102631');bg.addColorStop(1,'#0c1b29')
 q.save();q.shadowBlur=17;q.shadowColor='#061321';q.shadowOffsetY=5
 line(q,tab(w),bg,0,.97,true);q.restore()
 line(q,tab(w),gold,.75,.93)
 q.save();q.scale(1,.83);line(q,tab(w-2),p.lit,.35,.64);q.restore()
 for(let d of [1,-1]){
  q.save();q.scale(d,1);q.translate(w,0)
  line(q,'M-6 -13L0 -13Q1 -5 11 -4L6 0L11 4Q1 5 0 13H-6L-2 9M-3 -9Q4 -9 20 0Q10 4 6 3M10 0H24',gold,.67)
  line(q,'M-4 0L0 -5L5 0L0 5Z','#162737',0,1,true)
  line(q,'M-4 0L0 -5L5 0L0 5Z',gold,.64)
  glow(0,0,8,8,p.hue,.73,'screen',q)
  line(q,'M-2.6 0L0 -3.7L2.6 0L0 3.7Z',p.lit,0,1,true)
  line(q,'M0 -3L0 0L-2 0Z',pearl,.3,1,true)
  line(q,'M23 0L17 -1.6L19 0L17 1.6Z',p.edge,.32,.92,true)
  q.restore()
 }
 line(q,'M-21 13Q-6 13 0 18Q6 13 21 13M-7 -13L0 -15L7 -13 M-3 14L0 21L3 14',gold,.68)
 line(q,'M0 13L2 16L0 20L-2 16Z',p.lit,0,1,true)
 q.fillStyle='#fff7da';q.font='900 16.4px "Songti SC",serif';q.textAlign='center';q.textBaseline='middle';q.letterSpacing='0.6px'
 q.shadowColor='#020a15';q.shadowOffsetY=2;q.shadowBlur=3;q.fillText(p.title,0,-.2)
 return q.canvas
}
let seed=82303
const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
for(let [i,p] of gates.entries()){
 p.outer=pattern(p,i,0);p.inner=pattern(p,i,1);p.tag=plaque(p,i)
 p.sparks=Array.from({length:88},()=>Array.from({length:6},random))
}
function star(x,y,s,a,color){
 if(a<.01)return
 glow(x,y,s*2.95,s*2.95,color,a*.70,'lighter')
 g.save();g.translate(x,y);g.scale(s,s*1.27);g.globalCompositeOperation='lighter'
 line(g,'M0 -1Q.08 -.08 .86 0Q.09 .06 0 1Q-.07 .08 -.86 0Q-.07 -.08 0 -1Z',pearl,0,a,true);g.restore()
}
function rings(p,id,t){
 const {hue:B,lit:L,edge:E,n}=p,dir=id===1?-1:1,v=.87+.11*cos(t*2+id),spin=dir*t/n
 const f=p.fit
 g.save();f?g.scale(f[2]/83,f[3]/83):g.scale(p.r/82,p.r/82*.475)
 glow(0,1,142,139,p.ink,.82,'multiply')
 glow(0,1,111,101,p.ink,.74,'multiply')
 glow(0,1,131,123,B,.55)
 g.save()
 disc(g,80,p.ink,.28)
 circle(g,71.5,p.ink,14.3,.52)
 circle(g,71.5,B,14.3,.21)
 circle(g,70,B,25,.11)
 g.imageSmoothingQuality="high";g.rotate(spin);g.globalAlpha=.94
 const span=896/4.7;g.drawImage(p.outer,-span/2,-span/2,span,span)
 g.rotate(-spin*2)
 g.globalAlpha=.86;g.drawImage(p.inner,-span/2,-span/2,span,span)
 g.restore()
 g.save();g.globalCompositeOperation='lighter'
 for(let j=0;j<3;j++){
  let a=j*tau/3+t*1*dir,r=[83,59,79][j]
  for(let h=0;h<14;h++)circle(g,r,h<10?L:E,.94,.05+.58*(h/14)**2,a+(h-14)*.053,a+(h-13)*.053+.008)
  glow(r*cos(a),r*sin(a),8,7,L,.88)
 }
 g.restore()
 for(let j=0;j<n;j++){
  let a=spin+tau*j/n-pi/2,x=cos(a)*79,y=sin(a)*79
  glow(x,y,7,10,B,.83,'lighter');glow(x,y,3,4,E,.85,'lighter')
 }
 glow(0,0,70,65,B,.53);glow(0,0,38,32,L,.54*v,'lighter')
 glow(0,0,10,16,E,.68,'lighter');g.restore()
}
function wisps(p,id,t,front){
 const dir=id===1?-1:1,L=p.lit,E=p.edge
 for(let j=0;j<2;j++){
  let k=t*dir+pi*j+.24*id
  for(let b=0;b<39;b++){
   let a=k-.041*b,aa=a-.045
   if((sin(a)>.02)!==front)continue
   let r=60+6*sin(t*2+j*4+a),z=9+18*(1-b/39)+5*cos(a*2+t*2),x=r*cos(a),y=sin(a)*r*.34-z
   const u=(39-b)/39,path=new Path2D();path.moveTo(x,y);path.lineTo(r*cos(aa),sin(aa)*r*.34-z+.46)
   line(g,path,L,1.26,.41*sin(pi*u));line(g,path,E,.45,.85*sin(pi*u))
   if(b%3===0)glow(x,y,9,4,L,.18*sin(u*pi),'lighter')
   if(b===0)star(x,y,2.5,.9,L)
  }
 }
}
function beam(p,id,t){
 let {hue:B,lit:L,edge:E}=p
 g.save();g.globalCompositeOperation='screen'
 const ga=g.createLinearGradient(0,2,0,-96);ga.addColorStop(0,L);ga.addColorStop(.29,B+'97');ga.addColorStop(1,B+'00')
 g.fillStyle=ga
 for(let k=-5;k<=5;k++){
  let w=2.3+1.8*sin(3*t+k*9),x=k*6.1+2*cos(2*t+k)
  let u=x*1.31,dist=83+15*cos(k*11+t*2)
  g.globalAlpha=.087+.19*(.5+.5*sin(t*3-k*2.35))
  g.beginPath();g.moveTo(x-w,1);g.lineTo(x+w,1);g.lineTo(u+1.8*w,-dist);g.lineTo(u-1.7*w,-dist);g.fill()
 }
 g.globalAlpha=.33;g.fillRect(-.54,-85,1.08,85)
 g.restore()
}
function dust(p,t,front){
 for(let [u,v,s,h,d,a]of p.sparks){
  const progress=(v+t/tau*(h>.72?3:2))%1,angle=u*tau+t
  const r=16+65*s**.52,y0=sin(angle)*r*.42
  const x=cos(angle)*r+2*sin(t*3+4*progress+v*8),y=y0-progress*(38+d*101)
  if((y0>4)!==front)continue
  const intensity=sin(progress*pi)**1.25*(.48+.44*sin(5*t+a*37)**2)
  const color=h<.25?gold:p.lit
  if(h>.91)star(x,y,1.39+h,intensity,color)
  else{
   glow(x,y,2+1.4*a,3+2.1*h,color,intensity*.68,'lighter')
   glow(x,y,.7+a*.78,1.2+a*1.32,p.edge,intensity,'lighter')
  }
 }
}

function plume(p,t,i){
 const L=p.lit,B=p.hue
 glow(0,-14,19,36,L,.27,'lighter');glow(0,-20,56,48,B,.27)
 for(let k=0;k<4;k++){
  let d=k*pi/2,angle=t+d
  g.save();g.globalCompositeOperation='screen'
  const grad=g.createLinearGradient(0,-4,0,-55)
  grad.addColorStop(0,L+'00');grad.addColorStop(.26,L+'b2');grad.addColorStop(.68,B+'55');grad.addColorStop(1,L+'00')
  for(let j=0;j<8;j++){
    let pth=new Path2D()
    for(let h=0;h<=30;h++){
     let u=h/30,a=angle+t*.0+u*(2+.3*cos(2*t+d))+.023*j,r=6+u*52+2*sin(2*t+u*4)
     pth.lineTo(r*cos(a),-47*u-2+sin(a)*r*.185+j*.17)
    }
    line(g,pth,grad,.43,j===0?.64:.155)
  }
  g.restore()
 }
}
function gate(p,i,t){
 const {hue:B,edge:E,lit:L}=p
 g.save();g.translate(p.cx,p.cy);g.scale(z,z)
 glow(0,-55,130,134,'#031024',.73,'multiply')
 glow(0,-62,87,95,'#05132a',.57,'multiply')
 glow(0,-55,75,78,p.ink,.44,'multiply')
 glow(0,-43,91,105,B,.18)
 rings(p,i,t)
 beam(p,i,t);plume(p,t,i);wisps(p,i,t,false);dust(p,t,false)
 const symbol=[107,100,110][i],by=-70+2.68*sin(2*t+i*1.2),x=i===2?2.7*cos(t):0
 glow(x,by,66,57,p.ink,.56,'multiply');glow(x,by,56,54,B,.18)
 g.save()
 g.imageSmoothingQuality='high';g.globalCompositeOperation='screen';g.globalAlpha=.98
 g.drawImage(spirit,724*i,0,724,724,x-symbol*.5,by-symbol*.5,symbol,symbol)
 g.globalCompositeOperation='lighter';g.globalAlpha=.082+.043*cos(t*3+i)
 g.drawImage(spirit,724*i,0,724,724,x-symbol*.5,by-symbol*.5,symbol,symbol)
 g.restore()
 if(i===0)star(0,by-37,3.28,.62+cos(t*3)*.27,L)
 if(i===1)star(0,by-34,2.9,.66+sin(t*3)*.28,E)
 if(i===2)star(x-35,by-17,2.3,.63+.21*sin(t*4),L)
 wisps(p,i,t,true);dust(p,t,true)
 glow(0,-1,41,5,L,.41,'lighter');glow(0,-1,16,2,E,.36,'lighter')
 g.restore()

}

return (target,cam,ms,open,labels)=>{
 g=target
 for(let [i,p] of gates.entries()){
   if(!open(i)||p.x<cam.x-155||p.y<cam.y-70||p.x>cam.x+W/VZ()+155||p.y>cam.y+H/VZ()+205)continue
   const cx=p.fit?p.fit[0]:p.x,cy=p.fit?p.fit[1]:p.y
   if(labels){
     g.drawImage(p.tag,Math.max(0,cx-117),cy-(i===1?250:176),234,52.875)
     continue
   }
   p.cx=cx;p.cy=cy;gate(p,i,tau*ms/10000)
 }
}
}
