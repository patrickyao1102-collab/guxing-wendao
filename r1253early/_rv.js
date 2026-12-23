(()=>{ // 测试页内的自动玩家助手（只读状态 + 模拟点击）
const ids=new WeakMap();let nid=0;const oid=o=>{if(!o)return 0;if(!ids.has(o))ids.set(o,++nid);return ids.get(o);};
window.__st=()=>{const w=world,p=w.player;let ch=null;if(choice){let r=[];try{r=choiceRects().map(a=>[a.x,a.y,a.w,a.h]);}catch(e){}ch={id:oid(choice),t:String(choice.title),o:choice.options.map(o=>typeof o==='string'?o:(o&&(o.text||o.label||o.t))||JSON.stringify(o)),r};}
 return{map:w.mapName,x:p&&Math.round(p.x),y:p&&Math.round(p.y),lock:!!w.locked,hold:!!w.hold,fade:+S.fade||0,
 dlg:dialog?{id:oid(dialog),who:dialog.who||'',text:String(dialog.text),done:dialog.shown>=[...dialog.text].length,p:dialog.p||null}:null,cho:ch,
 pan:sysPanel?{id:oid(sysPanel),t:String(sysPanel.title),l:(sysPanel.lines||[]).map(String)}:null,ig:!!(window.ITEMGET_ACTIVE&&ITEMGET_ACTIVE()),
 bat:battle?{s:battle.state,over:!!battle.over,act:battle.active&&battle.active.name}:null,menu:!!S.menu,cap:S.caption||'',toast:S.toast?String(S.toast.text):'',load:!!((window.LOADING_SHOWN&&LOADING_SHOWN())||(window.MAP_LOADING&&MAP_LOADING())),q:String(S.quest||''),cine:!!window.CINE_PAUSE};};
let lastT=0,avg=130;window.__vid=()=>{let k=0;try{for(const v of __V.vids){if(!v.paused&&!v.ended&&v.readyState>=2&&(v.duration||0)<60&&!v.loop){k++;v.playbackRate=Math.max(.1,Math.min(2,83.3/avg));}}}catch(e){}return k;};
let ring=null;window.__ring=(x,y,w,h)=>{ring=w?{x,y,w,h}:null;};
window.__pts=()=>{try{ // 「凑近看」那类自己画的画面：该点哪几处
 if(world.mapName==='xt_wanbao_store'&&S.hud===false){const c=IMG['r219c_xt_wanbao_store_sword_case'];if(!c)return null;const w=Math.min(W*.5,660),k=w/c.width,x=(W-w)/2,y=H*.2;return [[x+345*k,y+86*k],[x+112*k,y+70*k],[W/2,H*.78+30]];}
 }catch(e){}return null;};
window.__cloth=()=>{try{if(!S.hero||!window.YEGX_OUTFIT)return;if(S.hero.outfit!=='baipao')S.hero.outfit='baipao';if(YEGX_OUTFIT.get()!=='baipao')YEGX_OUTFIT.setQuiet('baipao');if(window.BP_NEW&&S.hero.bpNew!==1)BP_NEW.set(1);}catch(e){}};
window.__tick=(n,ms,cap,q)=>{__cloth();const r0=__V.real.now();if(lastT&&r0-lastT<1000)avg=avg*.9+(r0-lastT)*.1;lastT=r0;const vid=__vid();for(let i=0;i<n;i++)__V.step(ms);const st=__st();st.vid=vid;
 if(cap){if(ring){ctx.save();ctx.setTransform(1,0,0,1,0,0);ctx.lineWidth=5;ctx.strokeStyle='#ffe27a';ctx.shadowColor='#ffcf4a';ctx.shadowBlur=18;ctx.strokeRect(ring.x-4,ring.y-4,ring.w+8,ring.h+8);ctx.restore();}
  st.j=cv.toDataURL('image/jpeg',q||.88).slice(23);}return st;};
window.__tap=(x,y)=>{input.tapped={x,y};};
window.__act=n=>{const a=(world.actors||[]).find(a=>a.npc&&a.npc.name===n&&!a.hidden)||(world.actors||[]).find(a=>a.npc&&a.npc.name===n);return a?{x:a.x,y:a.y,hid:!!a.hidden}:null;};
window.__near=(x,y,r0=60)=>{const T=world.map.T;const ok=(a,b)=>{try{return canStand(T,a,b);}catch(e){return false;}};for(let d=r0;d<420;d+=10)for(const k of [1,7,0,8,2,6,3,5,15,9,4,14,10,13,11,12]){const a=k*Math.PI/8,px=x+Math.cos(a)*d,py=y+Math.sin(a)*d;if(ok(px,py))return[px,py];}return null;};
window.__npcs=()=>(world.actors||[]).filter(a=>a.npc).map(a=>[a.npc.name,Math.round(a.x),Math.round(a.y),a.hidden?1:0]);
window.__scr=(x,y)=>{const c=world.cam||{x:0,y:0};return[(x-c.x)*VZ(),(y-c.y)*VZ()];};
window.__goalQ=id=>{try{const g=R140Q.goSide?null:null;}catch(e){}const q=SQ_DEFS.find(q=>q.id===id);return q&&{name:q.name,goal:q.goal,s:(S.flags.sq||{})[id]};};
})();

// ---------- 逐帧录像 + 自动点对话（全走虚拟时钟，画面一帧不掉）----------
window.__cloth=()=>{};
window.loadP=(id,fl,map,x,y,q)=>{const d=JSON.parse(JSON.stringify(TJ1220_PRESETS.find(p=>p.id===id).save));Object.assign(d.flags,fl||{});if(map){d.map=map;d.x=x;d.y=y}if(q!=null)d.quest=q;GX_SNAP.applyLoad(d)};
window.__clk=(x,y)=>{const r=cv.getBoundingClientRect(),o={bubbles:true,cancelable:true,clientX:r.left+r.width*x/1280,clientY:r.top+r.height*y/720,pointerId:1,isPrimary:true,button:0};for(const t of ['pointerdown','mousedown','pointerup','mouseup','click'])cv.dispatchEvent(t[0]==='p'?new PointerEvent(t,o):new MouseEvent(t,o))};
window.VR={fv:[],dlg:[],log:[],tm:0,on:false,hide:false,out:{}};
{const mc=new MessageChannel();let rs=null;mc.port1.onmessage=()=>{const r=rs;rs=null;r&&r()};const yl=()=>new Promise(r=>{rs=r;mc.port2.postMessage(0)});const real=ms=>new Promise(r=>__V.real.st(r,ms));window.__real=real;
const V=VR,FPS=30;let enc=null,ch=[],n=0;
V.F=async k=>{let st;for(let i=0;i<(k||1);i++){__V.step(1000/FPS);await yl();st=__st();if(st.load){await real(25);continue}V.tm+=1/FPS;
  if(V.on&&!V.hide){const f=new VideoFrame(cv,{timestamp:Math.round(n*1e6/FPS),duration:Math.round(1e6/FPS)});enc.encode(f,{keyFrame:n%60===0});f.close();n++;V.fv.push(__V.vt);while(enc.encodeQueueSize>6)await real(4)}}return st||__st()};
V.sec=t=>V.F(Math.max(1,Math.round(t*FPS)));
V.open=()=>{V.bg0=(window.AUD&&0,(()=>{try{return AUD.bgm.a.src}catch(e){return ''}})());ch=[];n=0;V.fv=[];V.dlg=[];V.a0=__AL.length;enc=new VideoEncoder({output:c=>{const b=new Uint8Array(c.byteLength);c.copyTo(b);ch.push(b)},error:e=>{V.err=String(e)}});enc.configure({codec:'avc1.640028',width:cv.width,height:cv.height,bitrate:14e6,framerate:FPS,avc:{format:'annexb'},latencyMode:'quality'});V.on=true};
V.close=async name=>{V.on=false;await enc.flush();enc.close();const b=new Blob(ch);V.out[name]={v:b,j:JSON.stringify({fps:FPS,fv:V.fv,al:__AL.slice(V.a0),bg:V.bg0,dlg:V.dlg,du:__DU})};V.log.push('录好 '+name+' '+(V.fv.length/FPS).toFixed(1)+'秒 '+b.size)};
const tap=(x,y)=>{input.tapped={x,y}};
V.play=async(until,maxt=400,navd=.8,bat=2.5)=>{let cur=null,t1=0,vt0=0,vd=0,lock=0,idle=0;const t0=V.tm;let st=await V.F();
 while(V.tm-t0<maxt){if(until(st))return st;if(st.load){st=await V.F();continue}
  if(st.dlg){lock=idle=0;const d=st.dlg;if(d.id!==cur){cur=d.id;t1=V.tm;vt0=__V.vt;vd=0;V.log.push(V.tm.toFixed(1)+' '+(d.who||'旁白')+'：'+d.text.slice(0,24));V.dlg.push([V.fv.length,d.who,d.text])}
   if(V.tm-t1>.35&&!vd){const L=__AL.filter(x=>x[1]==='play'&&x[0]>=vt0-60&&/vo/.test(x[3])&&!/lib29/.test(x[3]));const x=L.length?__DUR(L[L.length-1][2]):.01;if(x)vd=x;else await real(30)}
   const need=Math.max(.7,[...d.text].length/9,vd+.25);st=await V.F(2);if(st.dlg&&st.dlg.id===cur&&V.tm-t1>=need){tap(640,200);st=await V.F(2)}continue}
  cur=null;
  if(st.cho&&!st.pan){V.log.push(V.tm.toFixed(1)+' [选] '+st.cho.t);await V.sec(1.2);const r=st.cho.r[0];tap(r[0]+r[2]/2,r[1]+r[3]/2);st=await V.F(6);continue}
  if(st.pan||st.ig){await V.sec(1.8);tap(640,360);st=await V.F(5);continue}
  if(st.bat){V.log.push(V.tm.toFixed(1)+' [战]');await V.sec(bat);await V.skip();st=__st();continue}
  if(st.dlg||st.lock||st.load||st.fade>.05||st.cap||st.cine){idle=0;lock++;st=await V.F();if(lock%60===0&&!st.cap)__clk(640,648);continue}
  lock=0;idle++;st=await V.F();if(idle>navd*FPS&&st.q&&!world.path&&!world.walkTarget&&!QUEST_NAV.on){idle=0;V.log.push(V.tm.toFixed(1)+' [走] '+st.q);QUEST_NAV.start();st=await V.F()}}
 V.log.push('!! 超时');return st};
V.skip=async()=>{V.hide=true;const b=battle;if(b){for(const e of b.enemies){e.hp=0;e.alive=false}try{endBattle(true)}catch(e){}}for(let i=0;i<900&&__st().bat;i++){await V.F();if(i%30===29){__clk(924,622)}}V.hide=false};
}
