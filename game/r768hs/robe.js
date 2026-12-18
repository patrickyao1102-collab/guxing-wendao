// R768/13 · 三片布料独立摆动，九曜连线与剧情用同一时钟。
window.R768Robe=function(atlasSilk){
let g
const cos=Math.cos,sin=Math.sin,pi=Math.PI,tau=pi*2,clamp=x=>Math.max(0,Math.min(1,x))
const smooth=x=>clamp(x)*clamp(x)*(3-2*clamp(x)),S0=(a,b,x)=>smooth((x-a)/(b-a)),mix=(a,b,t)=>a+(b-a)*t
const cv=(w,h,mode)=>{let v=document.createElement('canvas');v.width=w;v.height=h;return v.getContext('2d',mode)}

let seed=7535
const rnd=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
const bell=(v,mu,k)=>Math.exp(-((v-mu)*(v-mu))/(k*k))

// Three independently anchored cloth meshes. Damped second-order bending is solved along the length of each panel.
function makeRig(){
 const canvas=document.createElement('canvas');canvas.width=832;canvas.height=832
 const gl=canvas.getContext('webgl2',{alpha:true,premultipliedAlpha:true,antialias:true,preserveDrawingBuffer:true,depth:true})
 const prog=gl.createProgram()
 function shader(type,src){let s=gl.createShader(type);gl.shaderSource(s,'#version 300 es\n'+src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(prog,s)}
 shader(gl.VERTEX_SHADER,`
 precision highp float;
 layout(location=0) in vec2 q;
 uniform float panel, time, surge, gust, yaw;
 uniform float bending[65];
 out vec2 uv;
 out vec3 worldPos;
 out float layer;
 void main(){
  float side=sign(panel);
  bool arm=abs(panel)>.5;
  float v=q.y, a=q.x*2.-1.;
  float wave=bending[int(round(v*64.))];
  vec3 p;
  if(arm){
    float px=mix(0.,367.,q.x);
    uv=vec2(side<0.?px:1254.-px,45.+601.*v)/1254.;
    float d=px-293.;
    float h=26.+v*558.;
    float phi=.03+.095*sin(time*1.42+side*.56)+.095*surge+.04*gust+.078*wave*side;
    float flare=v*v;
    float x=141.-d+flare*47.+(h-68.)*phi+side*wave*25.;
    float y=h-13.*v+(d-56.)*phi+flare*(12.*sin(3.*a+time*1.65+side)-24.*surge+wave*13.);
    float z=-21.+v*36.+(1.-a*a)*(26.+34.*v)+9.*sin(12.*a+v*4.+time)*v+flare*wave*40.;
    p=vec3(side*x,y,z);
  }else{
    float sy=v*1254.;
    float px=627.+a*489.;
    uv=vec2(px,sy)/1254.;
    float skirt=smoothstep(.218,.99,v),waist=smoothstep(.16,.50,v);
    float span=110.+skirt*295.+56.*(1.-smoothstep(.07,.218,v));
    float az=(px-627.)/span;
    float phase=2.04*time-5.8*v+2.1*az;
    float folds=(10.+skirt*16.)*sin(az*14.+wave*1.36+1.7*v)+skirt*12.*sin(az*7.-.98*v+phase);
    float depth=(1.-min(1.8,az*az))*(75.+skirt*72.)+folds+18.*skirt*wave;
    float x=(px-627.)*(.94-.10*waist)+skirt*(wave*55.+22.*sin(phase)+gust*33.+az*surge*38.);
    float y=sy+skirt*(13.*sin(phase+.9*az)+12.*sin(6.2*az+phase)-abs(az)*surge*27.);
    p=vec3(x,y,depth);
  }
  float sn=sin(yaw),cs=cos(yaw);
  vec3 r=vec3(p.x*cs+p.z*sn,p.y-627.,p.z*cs-p.x*sn);
  vec2 screen=vec2(r.x,-r.y+r.z*.069);
  worldPos=r;layer=panel;
  gl_Position=vec4(screen/880.,-r.z/1400.,1.-r.z/6000.);
 }`)
 shader(gl.FRAGMENT_SHADER,`
 precision highp float;
 in vec2 uv;
 in vec3 worldPos;
 in float layer;
 uniform sampler2D atlas;
 uniform float time, surge;
 out vec4 outColor;
 void main(){
   vec3 nr=normalize(cross(dFdx(worldPos),dFdy(worldPos)));
   vec4 m=texture(atlas,uv);
   if(abs(layer)<.5 && uv.y<.51 && abs(uv.x-.5)>.19)discard;
   if(m.a<.038)discard;
   vec3 albedo=m.rgb/max(.01,m.a);
   float warm=smoothstep(.065,.28,albedo.r-albedo.b);
   float sheen=pow(max(.0,dot(nr,normalize(vec3(.23*sin(time),.3,-1.)))),8.);
   float glint=pow(max(.0,cos(uv.y*9.+uv.x*4.-time*1.8)),20.);
   float aura=.36+.34*sin(time*1.8+uv.y*4.);
   vec3 tint=mix(vec3(.90,.977,1.06),vec3(1.07,1.02,.95),warm);
   vec3 color=albedo*tint*(.968+.047*sheen+.052*surge)+vec3(.07,.115,.14)*(aura*.3+glint*.21)+warm*vec3(.13,.068,.014)*(.3+glint);
   float opacity=m.a*(.974-.048*max(0.,uv.y-.6)-.06*surge);
   outColor=vec4(color*opacity,opacity);
 }`)
 gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(prog))
 gl.useProgram(prog);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,atlasSilk)
 gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.generateMipmap(gl.TEXTURE_2D)
 let coords=[],idx=[];for(let j=0;j<=64;j++)for(let i=0;i<=64;i++){coords.push(i/64,j/64);if(j<64&&i<64){let k=j*65+i;idx.push(k,k+1,k+65,k+1,k+66,k+65)}}
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(coords),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0)
 gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(idx),gl.STATIC_DRAW)
 gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.enable(gl.DEPTH_TEST)
 const loc=Object.fromEntries(['panel','time','bending','surge','gust','yaw'].map(n=>[n,gl.getUniformLocation(prog,n)]))
 const fabric=[-1,1,0].map(id=>({id,d:new Float32Array(65),v:new Float32Array(65)}))
 let last=-360
 function advance(frame){
  if(frame<last||frame-last>360){last=frame-360;for(let {d,v} of fabric){d.fill(0);v.fill(0)}}
  while(last<frame){
   let t=++last/60
   for(let {id,d,v}of fabric){
    for(let j=1;j<=64;j++){
     let s=j/64,acc=34*(sin(1.65*t-3.3*s+id*.73)+.33*cos(t*2.34-s*6.3-id)+1.1*bell(t,7+.2*s,.61))
     v[j]+=(acc*s-39*d[j]-8.7*v[j]+440*(d[j-1]+d[Math.min(64,j+1)]-2*d[j]))/60
    }
    for(let j=1;j<=64;j++)d[j]+=v[j]/60
   }
  }
 }
 return (time,surge,gust)=>{
  advance(Math.round(time*60));gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
  gl.uniform1f(loc.time,time);gl.uniform1f(loc.surge,surge);gl.uniform1f(loc.gust,gust);gl.uniform1f(loc.yaw,.108*sin(time*1.22)+.04*gust)
  for(let {id,d} of fabric){
   gl.uniform1f(loc.panel,id);gl.uniform1fv(loc.bending,d)
   gl.drawElements(gl.TRIANGLES,idx.length,gl.UNSIGNED_SHORT,0)
  }
  return gl.isContextLost()?flat(time):canvas
 }
}
const panel=cv(600,600)
function flat(t){
 panel.clearRect(0,0,600,600)
 panel.save();panel.translate(300,300);panel.scale(.34,.34)
 for(let j=0;j<1254;j+=6)panel.drawImage(atlasSilk,0,j,1254,6,-627+18*(j/1254)**2*sin(t*1.5-j*.003),j-627,1254,6)
 panel.restore();return panel.canvas
}
let rig
try {rig=makeRig();R768HS.cloth='webgl2'}catch(err){rig=flat;R768HS.cloth='canvas'}
const ice='#96e8ff',white='#fffdf1',honey='#ffdb91',iris='#bbdafa'
const pearls={}
function grad(col){
 if(pearls[col])return pearls[col]
 const d=cv(200,200),a=d.createRadialGradient(100,100,0,100,100,100)
 for(const [u,k] of [[0,255],[.125,213],[.29,140],[.47,76],[.68,26],[.85,6],[1,0]])a.addColorStop(u,col+k.toString(16).padStart(2,'0'))
 d.fillStyle=a;d.fillRect(0,0,200,200);return pearls[col]=d.canvas
}
function glow(x,y,w,h,col,a,op='screen'){
 if(a<.001||w<.01||h<.01)return
 g.save();g.globalAlpha*=clamp(a);g.globalCompositeOperation=op;g.drawImage(grad(col),x-w,y-h,w*2,h*2);g.restore()
}
function shine(x,y,s,a,col=ice,rot=0){
 if(a<=.002)return
 glow(x,y,s*2.4,s*2.4,col,a*.68,'lighter')
 g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha*=clamp(a);g.globalCompositeOperation='lighter'
 for(let k=0;k<2;k++){
  g.rotate(pi*.25);g.fillStyle=k?white:col;let r=k?s:.42*s
  g.beginPath();g.moveTo(0,-r);for(let i=0;i<4;i++){g.quadraticCurveTo(.054*r,-.048*r,r,0);g.rotate(pi/2)}g.closePath();g.fill()
 }
 g.restore()
}
function thread(a,b,w,col,alpha){
 if(alpha<.001)return
 g.save();g.globalAlpha=clamp(alpha);g.strokeStyle=col;g.lineWidth=w;g.beginPath();g.moveTo(...a);g.lineTo(...b);g.stroke();g.restore()
}
const starDust=Array.from({length:275},()=>[rnd(),rnd(),rnd(),rnd(),rnd()])
const stones=Array.from({length:9},(_,i)=>{let a=-pi/2+(2*i+1)*pi/9;return [130*cos(a),39*sin(a)]})
const order=[8,3,7,2,6,1,5,0,4]
const pinTime=i=>1.65+i*.465
function constellation(t,charge,flash,unravel,drop){
 const dim=S0(6.65,8.3,t),fade=1-dim,pulse=.5+.5*sin(t*2.31),line=clamp(S0(1.1,2.25,t)+.1)
 const ring=S0(5.18,6.34,t)*(1-S0(6.95,8.22,t))
 glow(0,9,212,72,'#081729',.56,'multiply')
 glow(0,4,216,71,ice,.1+.17*pulse+.23*charge+.32*flash)
 g.save();g.scale(1,.30)
 for(let [r,w,col] of [[70,.81,ice],[76,1,honey],[123,.92,ice],[131,1.48,honey],[137,.52,white]]){
  g.strokeStyle=col;g.lineWidth=w;g.globalAlpha=.115+fade*(.16+.16*line+.22*ring)
  g.beginPath();g.arc(0,0,r,0,tau);g.stroke()
 }
 for(let j=0;j<72;j++){
  const u=j*tau/72-.06*t
  thread([112*cos(u),112*sin(u)],[(j%8?116:122)*cos(u),(j%8?116:122)*sin(u)],j%8?.65:1.9,honey,fade*(.17+.58*ring))
 }
 g.restore()
 const when=i=>S0(pinTime(i)-.18,pinTime(i)+.14,t)
 for(let i=0;i<9;i++){
  let p=stones[order[i]],q=stones[order[(i+1)%9]]
  const z=S0(pinTime(i)+.02,pinTime(i+1)-.015,t)
  let e=[mix(p[0],q[0],z),mix(p[1],q[1],z)]
  thread(p,q,.79,'#c8e4ff',.17*fade)
  if(z>0){
   thread(p,e,4.3,ice,.17*fade);thread(p,e,1.2,ice,.81*fade);thread(p,e,.5,white,.95*fade)
   if(z<1){let amp=sin(z*pi);glow(...e,23,9,ice,amp);shine(...e,5.6,amp,honey);for(let k=1;k<5;k++){const d=Math.max(0,z-k*.025);glow(mix(p[0],q[0],d),mix(p[1],q[1],d),8,2.4,white,.46*amp)}}
   if(ring>0)thread([p[0],p[1]-21*ring],[0,-23*ring],.8,honey,ring*.72)
  }
 }
 for(let i=0;i<9;i++){
  const [x,y]=stones[order[i]],a=pinTime(i)
  const on=when(i)*(1-S0(7.05+i*.083,8.12+i*.093,t)),burst=bell(t,a+.105,.21),chargeCol=i%3?ice:honey
  glow(x,y+2,20,6,'#031323',.68,'multiply');glow(x,y,26,8,chargeCol,.08+on*.67)
  if(IMG.cx2_hs4_seal_pin)g.drawImage(IMG.cx2_hs4_seal_pin,x-13,y-38,26,42)
  const lit=.055+.105*fade+.28*on+.16*on*sin(t*3+i)*.32+.48*burst
  glow(x,y-23,15,19,chargeCol,lit*.72,'lighter')
  glow(x,y-21,36,35,chargeCol,lit*.83)
  if(on>.002){
   let rr=5.5+burst*12+ring*2.2
   shine(x,y-23,rr,.82*on,chargeCol,.14*sin(t+i))
   glow(x,y-24,10,40+burst*42,chargeCol,.24*on+.33*burst)
   glow(x,y-24,22+burst*17,1.38,white,.51*on)
   let lift=clamp((t-a)*1.55)
   for(let j=0;j<8;j++){
    const u=j*2.4,r=(8+9*sin(j))*lift
    glow(x+r*cos(u),y-23+r*sin(u)-lift*24,1.8,2.3,white,on*sin(lift*pi))
   }
  }
 }
 glow(0,0,49+41*charge,13+12*charge,ice,.24+charge*.65)
 glow(0,0,21+36*charge,6+9*charge,white,.15+ring*.85,'lighter')
 if(t>6.34)for(let j=0;j<2;j++){
   let k=clamp((t-6.34-.22*j)/1.65)
   if(!k||k>=1)continue
   const r=176*(1-(1-k)**2)
   g.save();g.globalCompositeOperation='lighter';g.globalAlpha=.68*(1-k)*S0(0,.12,k)
   g.beginPath();g.ellipse(0,0,r,r*.30,0,0,tau)
   g.lineWidth=1.6;g.strokeStyle=j?honey:ice;g.stroke();g.restore()
 }
}
// A volume of pale light climbs from the floor, with separate narrow light filaments.
const pillarLayers=[[2,.13,'#6dd9ff'],[1.15,.23,'#98e4ff'],[.62,.18,'#fff2ce'],[.26,.29,'#fffef3']].map(([f,k,col])=>{
 const d=cv(384,720),gr=d.createLinearGradient(0,0,384,0)
 for(let [u,a] of [[0,'00'],[.18,'55'],[.43,'f5'],[.5,'ff'],[.57,'f5'],[.82,'55'],[1,'00']])gr.addColorStop(u,col+a)
 d.fillStyle=gr;d.fillRect(0,0,384,720)
 let m=d.createLinearGradient(0,720,0,0);for(let i=0;i<=48;i++){let u=i/48;m.addColorStop(u,'rgba(0,0,0,'+((1-S0(.48,1,u))*(1-.5*u))+')')}
 d.globalCompositeOperation='destination-in';d.fillStyle=m;d.fillRect(0,0,384,720)
 return [d.canvas,f,k]
})
function shaft(t){
 const rise=S0(6.26,7.06,t),out=1-S0(7.27,9.29,t)
 if(!rise||!out)return
 const amp=S0(6.21,6.6,t)*out,h=438*rise,w=22+35*rise+23*(1-out)
 const pulse=bell(t,6.97,.52)
 g.save()
 g.globalCompositeOperation='lighter'
 for(let [pic,f,k]of pillarLayers){g.globalAlpha=k*amp;g.drawImage(pic,-w*f,-h,2*w*f,h)}
 for(let i=0;i<80;i++){
  let [p,q,r,s]=starDust[i],off=(q+t*(.25+.24*r))%1
  let x=cos(t*.59+p*tau)*w*(.35+r),y=-h*off*.82
  const z=-(25+s*134)*rise
  const col=i%5===0?honey:ice
  let d=g.createLinearGradient(x,y,x,y+z);d.addColorStop(0,col+'00');d.addColorStop(.69,col);d.addColorStop(1,col+'00')
  g.globalAlpha=(.24+.58*q)*amp*sin(pi*off)
  g.fillStyle=d;g.fillRect(x,y+z,.27+s*.96,-z)
 }
 g.restore()
 glow(0,-8-h*.61,110,230,ice,amp*.27)
 glow(0,0,98,20,white,.67*amp,'lighter')
 glow(0,-235*rise,172,4.6,white,.5*pulse)
 glow(0,-235*rise,180,76,iris,.34*pulse)
 for(let [p,q,r,s] of starDust.slice(0,117)){
  const u=clamp((t-6.25-.62*q)/(1.63+1.54*s)),a=sin(pi*u)**1.3
  let dx=(28+r*159)*u**.82*cos(tau*p),dy=-(108+283*q)*u+u*u*128
  if(a>.001)shine(dx,dy,(1+r*3.5),a*(.43+s*.56),s>.66?honey:ice,t+p)
 }
}
// Three-dimensional airy streamers behind the costume, pinned near the belt and caught by the rising current.
function gauze(t,surge,front){
 for(let sign of [-1,1]){
  for(let k=0;k<2;k++){
   if(front!==(k===1))continue
   const a=sign,f=.65*t+.3*a+k*.71
   const band=(s,r)=>{
    let wave=sin(f*2.15-7.6*s),zz=sin(4.8*s-f*1.71+a)
    let x=sign*(11+40*s+18*sin(pi*s)+8*wave*s+surge*21*s)+s*(11*sin(t*1.65-5*s)+wave*10)
    let y=-45+121*s-24*s*surge+7*s*cos(2*f-6.3*s)
    let width=(4.6+8.4*sin(s*pi))*(.75+.25*cos(s*10-t*2))*(1-.92*S0(.82,1,s))
    if(k){x=sign*(8+27*s+4*wave*s)+7*s*sin(s*6-1.85*t);y=-46+103*s+4*zz; width*=.38}
    return [x+r*width*(.23+.77*zz),y+r*width*.38*cos(s*9+f)]
   }
   g.save();g.globalCompositeOperation='screen'
   for(let j=0;j<6;j++){
    g.beginPath();let u=j/3-1
    for(let i=0;i<=58;i++)g.lineTo(...band(i/58,u))
    for(let i=58;i>=0;i--)g.lineTo(...band(i/58,u+.34))
    g.closePath();g.globalAlpha=k?.13:.28;g.fillStyle=j===0||j===5?'#fef8df':'#acdcff';g.fill()
   }
   for(let r of [-1,.74,1]){
    g.beginPath();for(let i=0;i<=68;i++)g.lineTo(...band(i/68,r))
    g.strokeStyle=r===1?'#ffdaa2':'#c3eaff';g.globalAlpha=k?.29:.6;g.lineWidth=r===1?.64:.36;g.stroke()
   }
   g.restore()
  }
 }
}
// Flowing mist built from smooth multi-scale density fields. Local lighting follows the orbital phase.
function sheet(id){
 const v=cv(512,196),d=v.createImageData(512,196),a=d.data,b=new Float32Array(128*128)
 for(let i=0;i<b.length;i++)b[i]=rnd()
 function N(x,y){
  let u=Math.floor(x),v=Math.floor(y),p=u&127,q=(p+1)&127,l=(v&127)*128,m=(v+1&127)*128
  return mix(mix(b[p+l],b[q+l],smooth(x-u)),mix(b[p+m],b[q+m],smooth(x-u)),smooth(y-v))
 }
 function F(x,y){return .51*N(x,y)+.28*N(x*2,y*2)+.13*N(x*4,y*4)+.08*N(x*8,y*8)}
 for(let y=0;y<196;y++)for(let x=0;x<512;x++){
  let i=4*(512*y+x),u=x/512,v=(y-98)/98,h=F(u*7+id,v*2+id)-.5,
    q=v+.86*h+.23*sin(7*u+id)+.16*cos(u*16+id)
  let m=F(u*5+20+h*1.4,q*4.5+id)*.76+.24*F(u*9,q*15)
  let fade=Math.max(0,1-v*v)**2*sin(u*pi)**1.55
  let al=fade*clamp(1.57*m-.34-q*q*1.04+.12*sin(q*16+5*h))*1.48
  a[i]=180+72*m;a[i+1]=221+34*m;a[i+2]=255;a[i+3]=al*255
 }
 v.putImageData(d,0,0);return v.canvas
}
const wisps=[sheet(2),sheet(53),sheet(116)]
function drifting(t,x,y,front,e){
 const apart=S0(6.45,9.28,e),left=1-S0(7.09,9.62,e)
 if(left<.003)return
 g.save();g.translate(x,y);g.globalCompositeOperation='screen'
 for(let k=0;k<14;k++){
  const phase=t*(.476+.047*(k%3))+k*2.398
  const z=sin(phase),h=k%4,cross=S0(-.17,.17,z),near=front?cross:1-cross
  if(near<.0005)continue
  let dx=(71+h*5+apart*130)*cos(phase),dy=33+19*z+10*h+sin(1.1*t+k)*5-(apart*56)
  if(k%5===0)dy-=86-18*z
  let alpha=(.45+.20*cos(k*3.13+t*.9))*left*near*(.29+.71*S0(0,.38,Math.abs(z)))*(.76+.20*cos(phase)**2)
  if(front)alpha*=.37+.63*S0(9,22,dy)
  const w=(123+18*h)*(1+apart*.33),r=49+h*7
  g.save();g.translate(dx,dy);g.rotate(sin(phase+1.34)*.138+sin(t*.56+k)*.095)
  g.globalAlpha=alpha;g.drawImage(wisps[k%3],-w*.5,-r*.5,w,r);g.restore()
 }
 // fine cloud trails, projected into two halves for the front/back occlusion
 for(let j=0;j<5;j++){
   g.beginPath()
   for(let l=0;l<=90;l++){
    let a=(front?0:pi)+pi*l/90,r=80+apart*134+3.8*j+6*cos(a*3-t*1.13)
    let v=47+18*sin(a)+j*3+6*sin(a*3-t*1.33)-apart*64
    g.lineTo(cos(a)*r,v)
   }
   const m=122+apart*125
   let gg=g.createLinearGradient(-m,0,m,0)
   gg.addColorStop(0,'#d5f5ff00');gg.addColorStop(.3,'#b6e9ffae');gg.addColorStop(.6,'#cff5ff55');gg.addColorStop(1,'#dcfeff00')
   g.lineWidth=j===1?1.33:.63;g.globalAlpha=left*(.4+.15*sin(t+j));g.strokeStyle=gg;g.stroke()
 }
 g.restore()
}
const halo=cv(336,336)
function show(t,e){
 const surge=bell(e,6.98,.84),gust=bell(e,7.42,1.42),charge=S0(1.5,5.85,e)*(1-S0(6.82,8.22,e))
 const fall=S0(7.4,11.92,e),settle=bell(e,11.79,.52)
 const x=2179-24*fall+2.8*sin(.9*t)*(1-.7*fall)+5*gust
 const y=511+4.3*cos(1.62*t)*(1-.71*fall)-15*gust+173*fall+2.5*settle
 const sz=(1-.346*fall)*(1+.042*surge)
 const robe=rig(t,surge,gust)
 g.save();g.translate(2179,661)
 const day=.08+.26*S0(1.2,4.26,e)-.12*surge-.21*S0(9.1,12.88,e)
 glow(0,-88,700,560,'#0b2040',day,'multiply')
 glow(0,-137,168,187,'#053759',.45,'multiply')
 constellation(e,charge,surge,0,fall)
 for(let [u,v,a,r] of starDust.slice(0,71)){
   const p=(v+t*(.084+.068*r))%1
   const dx=(78+46*r)*cos(u*tau+.39*t)+.08*a,dy=-12-p*(186+94*a)
   const k=(.44+.39*charge)*sin(pi*p)**2*(1-.89*fall)
   if(a>.8)shine(dx,dy,1.42+r*1.68,k,u>.69?honey:ice,t*.3+v)
   else glow(dx,dy,r*1.8+.78,r*1.8+.78,white,k,'lighter')
 }
 shaft(e);g.restore()
 // robe-to-floor reflection that follows the shrinking distance from the ground
 glow(x,657+fall*98,62-24*fall,14-4*fall,ice,.19+fall*.51+surge*.22,'lighter')
 glow(x,y,157*sz,178*sz,'#88d9ff',.51+.076*sin(1.45*t)+surge*.34)
 glow(x,y,95*sz,155*sz,'#e3f6ff',.23+surge*.4)
 drifting(t,x,510-10*gust,false,e)
 g.save();g.translate(x,y);g.scale(sz,sz)
 gauze(t,surge,false)
 halo.clearRect(0,0,336,336);halo.drawImage(robe,0,0,336,336)
 halo.globalCompositeOperation='source-in';halo.fillStyle='#b2edff';halo.fillRect(0,0,336,336);halo.globalCompositeOperation='source-over'
 g.save();g.globalCompositeOperation='screen';g.globalAlpha=.7
 g.shadowColor='#9eeaff';g.shadowBlur=35*sz;g.drawImage(halo.canvas,-121,-121,242,242);g.restore()
 g.save();g.shadowBlur=9*sz;g.shadowColor='#e1fcff';g.globalAlpha=.96-.08*surge;g.drawImage(robe,-120,-120,240,240);g.restore()
 gauze(t,surge,true)
 shine(2.5,-47,3.6+sin(t),.13+.12*cos(t*2)+surge*.28,honey,.16)
 for(let k=0;k<29;k++){
   let a=t*(.37+.005*k)+k*2.4,s=(t*.18+k*.618)%1
   glow((55+12*cos(a))*sin(a),78-144*s,2.8,2.8,k%2?ice:honey,sin(pi*s)**2*(.47+.36*surge),'lighter')
 }
 g.restore()
 drifting(t,x,510-10*gust,true,e)
 glow(2181,664,194,41,ice,.22*gust)
 const reach=bell(e,11.58,.67)
 glow(x,y+36,90,72,ice,.38*reach)
 for(let i=0;i<42;i++){
  let [u,v,a,r]=starDust[i],d=clamp((e-10.85-v*.58)*.68)
  if(d>0&&d<1)glow(x+sin(u*tau)*(27+36*d),y+30-83*d*a,2+r*3,2+r*4,honey,sin(d*pi)**1.2*.75,'lighter')
 }
 
}

const epoch=performance.now()
return (target,ms)=>{
 g=target
 const st=S.flags.ch2_liuyun?'claimed':SEAL_LIUYUN.st()
 if(st==='claimed'){
   if(IMG.cx2_hs4_seal_pin)for(const [x,y] of stones)g.drawImage(IMG.cx2_hs4_seal_pin,2179+x-13,661+y-38,26,42)
   return
 }
 const e=st==='released'?13.5:['awakening','breaking','vanishing'].includes(st)?Math.min(13.5,(ms-SEAL_LIUYUN.t0)/1000):0
 g.save();show((ms-epoch)/1000,Math.max(0,e));g.restore()
}
}
