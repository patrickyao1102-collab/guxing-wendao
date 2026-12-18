// 1750 x 1313 design space. Flow lines follow individual rock lips, never the image gradient.
// Each cross section: y, left bank, right bank, optional trajectory centre.
(function(exports){
const runs=[
[.65,[65,968,1014],[78,980,1028],[94,992,1035]],
[.5,[82,1125,1164],[91,1115,1151],[100,1101,1134]],
[.57,[105,950,986],[115,944,980],[133,934,970]],
[.8,[121,926,975],[150,915,965],[184,908,955],[217,895,942],[240,914,941]],
[1,[114,1001,1036,1020],[129,976,1033,994],[168,956,1023,977],[216,939,1006,963],[266,927,996,952],[320,916,980,938],[385,901,955,924],[438,879,943,908],[480,856,936,893]],
[.78,[119,1074,1108],[137,1095,1137],[146,1103,1139]],
[.65,[141,1069,1088],[153,1064,1081],[210,1054,1069]],
[.71,[144,1104,1136],[155,1088,1126],[190,1077,1114]],
[.99,[180,1092,1124,1111],[194,1063,1114,1081],[225,1028,1091,1055],[260,1009,1072,1032],[313,984,1047,1004],[345,969,999,981],[402,947,984,963],[481,915,980,935]],
[1.04,[221,1096,1113,1110],[263,1066,1104,1083],[302,1035,1078,1056],[340,1016,1068,1039],[409,1000,1057,1019],[497,971,1057,1003]],
[.83,[246,1098,1116,1110],[294,1082,1110,1096],[374,1072,1109,1093],[471,1051,1105,1082]],
[.69,[321,1131,1153],[337,1139,1151],[413,1133,1148],[464,1123,1150]],
[.58,[151,766,786],[184,771,788],[266,773,790],[310,772,790]],
[.52,[178,808,832],[194,816,826],[268,817,826]],
[.61,[268,813,839],[285,821,838],[351,822,842]],
[.72,[217,873,907,894],[234,870,895,881],[300,856,879,868],[354,846,874,858]],
[.66,[224,914,936],[249,903,932],[349,891,926],[420,878,900]],
[.62,[305,795,821],[326,806,827],[360,806,830]],
[.72,[316,758,794],[335,773,800],[380,779,803],[452,773,815]],
[.65,[371,800,821],[384,790,809],[449,784,809]],
[.54,[346,840,860],[370,845,870],[396,845,871]],
[.56,[386,842,866],[410,848,870],[461,837,875]],
[.8,[210,1511,1536,1524],[227,1486,1525,1504],[259,1470,1512,1494],[320,1459,1501,1477]],
[.85,[310,1450,1491,1473],[333,1427,1476,1451],[390,1418,1460,1437],[443,1396,1447,1429]],
[.72,[622,91,112],[657,88,111],[705,75,112]],
[.72,[619,151,193],[639,140,191],[681,139,186],[702,135,155]],
[.64,[620,237,267],[632,237,266],[656,230,265]],
[.88,[764,738,774,759],[781,742,775,753],[810,723,770,741],[854,690,751,722],[870,684,741,718]],
[1,[766,793,818,804],[795,765,811,786],[825,748,801,772],[875,727,789,753]],
[1,[764,866,893,880],[782,841,884,863],[830,821,860,843],[882,808,851,831]],
[.92,[786,888,924],[811,870,908],[888,845,883]],
[1.06,[763,925,955],[786,913,949],[844,891,935],[897,878,926]],
[.87,[769,982,1006],[802,964,998],[853,954,984],[879,948,971]],
[.62,[815,642,685],[829,652,697],[852,671,715]],
[.55,[837,603,639],[845,614,657],[863,618,653]],
[.69,[855,659,697],[868,640,686],[888,621,670]],
[.73,[929,218,269],[952,185,243],[995,156,218]],
[.84,[1027,126,172],[1050,94,138],[1102,68,113],[1171,38,94],[1183,49,83]],
[1,[1031,181,250,213],[1053,146,222,178],[1080,113,186,151],[1140,87,168,124],[1208,72,147,104],[1269,55,130,94]],
[.84,[1071,310,352,326],[1096,251,324,277],[1130,213,252,232],[1180,181,226,205],[1250,147,207,181]],
[.69,[730,1599,1623],[755,1581,1611],[786,1572,1608]],
[.82,[786,1522,1568,1540],[814,1487,1547,1513],[849,1465,1513,1496]],
[.82,[1021,1368,1398],[1055,1358,1391],[1110,1344,1387]],
[.92,[1042,1437,1537],[1058,1408,1528],[1118,1391,1516],[1132,1384,1503]]
]
const pools=[
[1,[472,826,1092],[494,772,1103],[511,664,1163],[540,677,1190],[576,708,1235],[608,734,1235],[626,1169,1222]],
[2,[869,614,811],[897,404,957],[919,300,915],[950,233,852],[971,227,821],[993,155,693],[1014,103,625],[1045,143,543],[1074,264,421],[1100,307,360]],
[3,[91,982,1106],[99,943,1143],[111,945,1118],[118,997,1094]]
]
// Static islands excluded from the pool field; no drifting or displacing background UVs.
const rock=[[785,420,13,18],[749,374,21,31],[1148,432,39,8],[1063,770,30,48],[1375,1011,53,13],[1470,1017,50,25],[360,1087,35,32],[1209,515,35,25],[111,1178,3,10],[718,790,26,16],[801,481,35,17],[1139,488,40,19],[496,886,71,21],[523,907,55,21],[441,900,34,17],[414,879,35,9],[797,883,23,12],[769,905,34,8],[943,880,35,16],[490,993,79,26],[277,958,66,23],[278,1067,54,23],[357,1058,36,15],[635,847,36,13],[700,871,24,12],[688,616,40,44],[1075,615,35,49],[1125,605,8,39],[787,972,9,26],[123,649,22,48],[801,348,21,13],[789,426,8,10]]
const splash=[
[1009,91,29,6],[1125,97,30,6],[937,223,21,10],[1084,187,20,6],[825,356,24,7],
[801,449,35,15],[863,453,47,24],[908,468,63,26],[966,476,76,32],[1028,481,67,30],[1080,482,43,28],[1136,454,21,11],
[1446,316,35,9],[1418,438,39,15],[104,702,48,10],[718,851,34,17],[760,861,39,16],[826,866,35,18],[865,878,40,20],[907,884,34,17],[966,863,23,9],[657,880,38,8],[199,989,43,11],[1487,837,32,8],[1430,1103,56,34],[110,1183,43,28]]
// Refit the two-tier grotto cascade to the new rock cut. Coordinates in water field units.
runs[22]=[.8,[203,1408,1466,1441],[224,1389,1467,1434],[252,1380,1453,1418],[303,1351,1434,1397],[322,1358,1417,1388]]
runs[23]=[.85,[304,1332,1415,1377],[330,1317,1396,1358],[365,1304,1385,1343],[432,1277,1354,1317],[449,1265,1346,1303]]
splash[12]=[1371,316,39,10];splash[13]=[1310,440,45,15]
pools.push([2,[443,1266,1384],[449,1241,1392],[466,1244,1372],[478,1273,1351]])
exports.geometry={runs,pools,rock,splash}
})(typeof module==='object'?module.exports:window.HSWater={})
;(function(api){
'use strict'
const {runs,pools,rock,splash}=api.geometry
const rate=60,period=360,n=256,H=1440,area=n*H
const cl=x=>x<0?0:x>1?1:x,fade=x=>cl(x)*cl(x)*(3-2*cl(x))
let seed=836762
function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function texture(octaves,kind){
 const f=new Float32Array(area),buf=new Int16Array(area*2)
 for(let [w,h,k]of octaves){
  let grid=Float32Array.from({length:w*h},()=>random()*2-1)
  for(let j=0;j<H;j++){
   let v=j*h/H,y=v|0,b=fade(v-y),r=y*w,t=(y+1)%h*w
   for(let i=0;i<n;i++){
    let u=i*w/n,x=u|0,a=fade(u-x),l=(x+1)%w
    f[j*n+i]+=k*((grid[r+x]*(1-a)+grid[r+l]*a)*(1-b)+(grid[t+x]*(1-a)+grid[t+l]*a)*b)
   }
  }
 }
 for(let i=0;i<area;i++){
   let x=f[i],v=kind===0?x*69+fade((x-.34)*2.8)*91:kind===1?x*53+fade((x-.27)*3.4)*88:kind===2?x*40+fade((x-.42)*3.6)*78:kind===3?(Math.exp(-x*x*49)*72-16+x*20):kind===4?fade((x+.22)*1.5)*130:fade((x+.42)*1.2)*94
   buf[i]=buf[area+i]=Math.round(v)
 }
 return buf
}
function strips(){
 seed=836762
 return [
 texture([[14,6,.83],[29,11,.44],[42,18,.22],[84,26,.10]],0),
 texture([[20,9,.52],[52,18,.66],[93,26,.31],[127,37,.17]],1),
 texture([[29,16,.39],[59,21,.56],[91,34,.46],[116,48,.16]],2),
 texture([[13,11,.74],[29,21,.42],[63,33,.21],[105,67,.09]],3),
 texture([[9,6,.48],[23,11,.45],[41,27,.51],[89,43,.30],[144,75,.12]],4),
 texture([[5,3,.84],[9,6,.47],[22,12,.16]],5)]
}
function bake(width,height,rgba,quality=1){
 const w=Math.round(1750*quality),h=Math.round(1312.5*quality),sx=1750/w,sy=1313/h
 const tiles=new Map(),size=128
 const point=(x,y)=>4*((x*width/1750|0)+(y*height/1313|0)*width)
 function put(i,j,type,p,q,r,a){
  const x=i>>7,y=j>>7,key=(x+64*y)*4+type
  let z=tiles.get(key)
  if(!z){z={x:x*size,y:y*size,type,items:[]};tiles.set(key,z)}
  z.items.push((j&127)*size+(i&127),p,q,r,Math.min(255,Math.round(a*255)))
 }
 const uv=(x,y)=>((Math.round(y)%H+H)%H)*256+(Math.round(x)&255)
 const occupied=new Float32Array(w*h),index=new Uint8Array(w*h)
 const flows=runs.concat(pools)
 for(let [id,row] of flows.entries()){
  const [speed,...line]=row,fall=id<runs.length,first=line[0][0],last=line.at(-1)[0]
  let k=1
  for(let j=Math.max(0,Math.floor(first/sy));j<h;j++){
   let y=(j+.5)*sy
   if(y<first)continue
   if(y>=last)break
   while(y>=line[k][0])k++
   const a=line[k-1],b=line[k],m=(y-a[0])/(b[0]-a[0]),l=a[1]*(1-m)+b[1]*m,r=a[2]*(1-m)+b[2]*m
   const edge=Math.min(15,(last-first)*.23),rowGain=fade((y-first)/edge)*fade((last-y)/edge)
   for(let i=0|l/sx;i<w;i++){
    const x=(i+.5)*sx;if(x>=r)break
    const lateral=fade(Math.min(x-l,r-x)/Math.min((r-l)*.32,fall?9:27))
    const p=i+w*j,gain=lateral*rowGain
    if(gain>.001&&(!occupied[p]||fall&&gain>occupied[p])){occupied[p]=gain;index[p]=id}
   }
  }
 }
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  const pos=j*w+i,id=index[pos],x=(i+.5)*sx,y=(j+.5)*sy
  if(!occupied[pos])continue
  const p=point(x,y),R=rgba[p],G=rgba[p+1],B=rgba[p+2],fall=id<runs.length
  let weight=occupied[pos]
  let blue=fade((B-R-16)/53)*fade((B-G+8)/25)*fade((B-102)/85)
  let white=fade((Math.min(G,B)-175)/55)*fade((B-R+4)/13)
  let teal=fade((Math.min(G,B)-R-12)/50)*fade((G-60)/70)
  weight*=fall?Math.max(blue,white):Math.max(teal,white)
  if(y>1116&&x<400)weight*=fade((1225-y)/100);if(y>1075&&x>1310)weight*=fade((1127-y)/52);if(weight<.008)continue
  for(const [rx,ry,rw,rh] of rock){
    const d=((x-rx)/rw)**2+((y-ry)/rh)**2
    if(d<1.3)weight*=fade((d-.89)/.41)
  }
  if(y>1116&&x<400)weight*=fade((1225-y)/100);if(y>1075&&x>1310)weight*=fade((1127-y)/52);if(weight<.008)continue
  let [speed,...nodes]=flows[id]
  if(fall){
   const first=nodes[0][0],last=nodes.at(-1)[0],range=last-first,progress=(y-first)/range
   const center=k=>{let a=nodes[k];return a[3]??(a[1]+a[2])*.5}
   let k=1;while(y>=nodes[k][0])k++
   let j0=Math.max(k-2,0),j1=Math.min(k+1,nodes.length-1),dy=nodes[k][0]-nodes[k-1][0],t=(y-nodes[k-1][0])/dy
   const u0=center(k-1),u1=center(k),d0=(u1-center(j0))/(nodes[k][0]-nodes[j0][0]),d1=(center(j1)-u0)/(nodes[j1][0]-nodes[k-1][0])
   const centre=u0+(u1-u0)*fade(t)+dy*t*(1-t)*(d0*(1-t)-d1*t)
   let u=x-centre+id*127+.83*Math.sin(.041*y+id)+.58*Math.sin(.025*y+x*.008)
   let v=range*(progress*1.24-.24*progress**2)/speed+id*113
   const A=uv(u*2.3+Math.sin(y*.026),v*2.9+u*.71)
   const C=uv(u*2.97+Math.sin(y*.038+u*.11)*1.7,v*3.38-u*.96)
   const E=uv(u*3.13+Math.sin(y*.055-u*.09),v*3.88+u*.56)
   put(i,j,0,A,C,E,weight)
  }else{
   let u,v
   if(speed===1){u=(x-952)*.57;v=Math.hypot(u*.47,y-465)}
   else {u=(x+2.92*y)*.44;v=-(x*.36-y*.96)}
   let q=3.4*Math.sin(x*.064+y*.083)+2.7*Math.cos(y*.24-x*.024)
   put(i,j,1,uv(u*1.42,v*11+q),uv(u*1.93+90,v*17+q*1.3),uv(u*3.3,v*20+q*3.2),weight*.80)
  }
 }
 const mist=new Float32Array(w*h),foam=new Float32Array(w*h)
 for(let [cx,cy,rx,ry] of splash){
  for(let j=Math.max(0,Math.floor((cy-2.7*ry)/sy));j<Math.min(h,(cy+1.3*ry)/sy);j++)
  for(let i=Math.max(0,Math.floor((cx-1.4*rx)/sx));i<Math.min(w,(cx+1.4*rx)/sx);i++){
   const x=(i+.5)*sx,y=(j+.5)*sy,p=j*w+i,dx=(x-cx)/rx,dy=(y-cy)/ry
   const k=point(x,y),r=rgba[k],g=rgba[k+1],b=rgba[k+2]
   let a=fade((b-r+12)/25)*fade((g-94)/80)*fade((b-116)/82)
   for(let [xx,yy,ww,hh]of rock)a*=fade((((x-xx)/ww)**2+((y-yy)/hh)**2-.93)/.4)
   foam[p]=Math.max(foam[p],a*fade(1-dx*dx*.65-dy*dy*.82))
   mist[p]=Math.max(mist[p],a*fade(1-dx*dx*.68-(dy+.84)**2*.36))
  }
 }
 for(let j=0;j<h;j++)for(let i=0;i<w;i++){
  let x=(i+.5)*sx,y=(j+.5)*sy,p=j*w+i
  if(foam[p]>.009)put(i,j,2,uv(x*2.8,-y*9+26*Math.sin(x*.075)),uv(-x*3.2,-y*12.5+17*Math.cos(x*.12)),0,foam[p])
  if(mist[p]>.009)put(i,j,3,uv(x*1.3-y*.26,-y*6.6),uv(x*1.4+y*.7,-y*8.8),0,mist[p])
 }
 return {w,h,tiles:[...tiles.values()].sort((a,b)=>a.type-b.type).map(t=>({...t,items:new Int32Array(t.items)}))}
}
function paint(tile,f,textures,out){
 let a=tile.items,kind=tile.type
 const [r,s,z,l,b,g]=textures,off=k=>((k*f)%H)*256
 // 360 frames, integer winding numbers per strip. At 60 Hz the principal sheet
 // advances 83, 142 and 186 design pixels/sec, faster below each lip.
 const h=area-off(4),j=area-off(8),k=area-off(12),m=area-off(16)
 if(kind===0){
  for(let i=0;i<a.length;i+=5){
   let v=r[a[i+1]+h]+s[a[i+2]+j]+z[a[i+3]+k]
   out[a[i]]=v>0?((Math.min(201,v*1.25)*a[i+4]/255)<<24)|0xfffdf0:((Math.min(126,-v*1.43)*a[i+4]/255)<<24)|0xd17c33
  }
 }else if(kind===1){
  for(let i=0;i<a.length;i+=5){
   let v=l[a[i+1]+h]+l[a[i+2]+j]*.64+z[a[i+3]+j]*.51
   out[a[i]]=v>0?((Math.min(125,v*1.08)*a[i+4]/255)<<24)|0xfffeca:((Math.min(83,-v)*a[i+4]/255)<<24)|0x824701
  }
 }else if(kind===2){
  for(let i=0;i<a.length;i+=5){
   let v=b[a[i+1]+h]*1.06+b[a[i+2]+h]*.89
   out[a[i]]=((Math.min(192,v)*a[i+4]/255)<<24)|0xfffefc
  }
 }else{
  for(let i=0;i<a.length;i+=5){
   // slow rising mist, independent from the whitewater
   let p=a[i+1],q=a[i+2],v=g[p+h]*1.04+g[q+h]*.72
   out[a[i]]=((v*a[i+4]/255)<<24)|0xffefcc
  }
 }
}
Object.assign(api,{bake,strips,paint,rate,period})
})(typeof module==='object'?module.exports:window.HSWater)
