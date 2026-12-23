Storage.prototype.setItem=function(){};Storage.prototype.removeItem=function(){};Storage.prototype.clear=function(){};
(()=>{ // 测试页注入：可控时钟（不改游戏文件）
const R={now:performance.now.bind(performance),raf:window.requestAnimationFrame.bind(window),st:window.setTimeout.bind(window),D:Date};
let vt=R.now(),d0=R.D.now()-vt,manual=false,id=1e6,rafs=[],timers=new Map(),speed=1;
performance.now=()=>vt;
class VD extends R.D{constructor(...a){if(a.length)super(...a);else super(d0+vt);} static now(){return Math.floor(d0+vt);}}
window.Date=VD;
window.requestAnimationFrame=f=>{const i=++id;rafs.push([i,f]);return i;};
window.cancelAnimationFrame=i=>{rafs=rafs.filter(r=>r[0]!==i);};
window.setTimeout=(f,ms=0,...a)=>{const i=++id;timers.set(i,{t:vt+Math.max(0,+ms||0),f,a});return i;};
window.setInterval=(f,ms=0,...a)=>{const i=++id,p=Math.max(4,+ms||0);timers.set(i,{t:vt+p,f,a,p});return i;};
window.clearTimeout=window.clearInterval=i=>{timers.delete(i);};
function run(f,a){try{typeof f==='function'?f(...a):(0,eval)(f);}catch(e){(window.__vterr=window.__vterr||[]).push(String(e&&e.stack||e).slice(0,300));}}
function step(ms){const end=vt+ms;const due=[...timers.entries()].filter(([i,x])=>x.t<=end).sort((a,b)=>a[1].t-b[1].t);
 for(const [i,x] of due){if(!timers.has(i))continue;vt=Math.max(vt,x.t);if(x.p){x.t=Math.max(x.t+x.p,vt);}else timers.delete(i);run(x.f,x.a);}
 vt=end;const q=rafs;rafs=[];for(const r of q)run(r[1],[vt]);}
let lastReal=R.now();
const pump=()=>{const n=R.now(),d=Math.min(100,n-lastReal);lastReal=n;if(!manual)step(d*speed);R.raf(pump);};R.raf(pump);
R.st(function bg(){R.st(bg,50);},50);
const vids=new Set();{const P=HTMLVideoElement.prototype,p0=P.play;P.play=function(){vids.add(this);return p0.apply(this,arguments);};}
window.__V={vids,step,manual(v){manual=v;},speed(v){speed=v;},real:R,get vt(){return vt;}};
})();

(()=>{ // 只记账：哪条声音什么时候开始、停
const L=window.__AL=[];let n=0;const EL=new Map();window.__DUR=i=>{const e=EL.get(i);return e&&isFinite(e.duration)?e.duration:0};const DU=window.__DU={};const nm=u=>{if(/^data:/.test(u)){const k='data#'+u.length;DU[k]=u;return k}return u.replace(location.origin,'')};
const ab0=Response.prototype.arrayBuffer;Response.prototype.arrayBuffer=async function(){const b=await ab0.call(this);try{b.__u=nm(this.url)}catch(e){}return b};const dd=BaseAudioContext.prototype.decodeAudioData;BaseAudioContext.prototype.decodeAudioData=function(b,...a){const u=b&&b.__u;const p=dd.call(this,b,...a);if(p&&p.then)p.then(x=>{x.__u=u},()=>{});return p};
const cn0=AudioNode.prototype.connect;AudioNode.prototype.connect=function(d){try{if(this instanceof AudioBufferSourceNode)this.__g=d}catch(e){}return cn0.apply(this,arguments)};const P=HTMLMediaElement.prototype,p0=P.play,q0=P.pause;const now=()=>window.__V?__V.vt:performance.now();
P.play=function(){try{if(!this.__id)this.__id=++n;EL.set(this.__id,this);L.push([now(),'play',this.__id,nm(String(this.src)),this.volume,this.loop?1:0,this.currentTime]);}catch(e){}return p0.apply(this,arguments);};
P.pause=function(){try{if(this.__id)L.push([now(),'pause',this.__id]);}catch(e){}return q0.apply(this,arguments);};
const d=Object.getOwnPropertyDescriptor(P,'volume');Object.defineProperty(P,'volume',{configurable:true,get(){return d.get.call(this);},set(v){try{if(this.__id&&Math.abs(v-d.get.call(this))>.04)L.push([now(),'vol',this.__id,v]);}catch(e){}d.set.call(this,v);}});
const S0=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(){try{L.push([now(),'buf',(this.buffer&&this.buffer.__u)||'?',this.playbackRate.value,this.loop?1:0,this.__g&&this.__g.gain?this.__g.gain.value:1,this.buffer?this.buffer.duration:0]);}catch(e){}return S0.apply(this,arguments);};
})();
