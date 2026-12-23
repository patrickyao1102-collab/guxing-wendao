// 只在试看分支里用的自动试玩脚本，不并进正式版
window.__clk=(x,y)=>{const r=cv.getBoundingClientRect(),o={bubbles:true,cancelable:true,clientX:r.left+r.width*x/1280,clientY:r.top+r.height*y/720,pointerId:1,isPrimary:true,button:0};for(const t of ['pointerdown','mousedown','pointerup','mouseup','click'])cv.dispatchEvent(t[0]==='p'?new PointerEvent(t,o):new MouseEvent(t,o))};
window.loadP=(id,fl,map,x,y,q)=>{const d=JSON.parse(JSON.stringify(TJ1220_PRESETS.find(p=>p.id===id).save));Object.assign(d.flags,fl||{});if(map){d.map=map;d.x=x;d.y=y}if(q!=null)d.quest=q;GX_SNAP.applyLoad(d)};
window.__LG=[];window.T5={play:0,on:true,vo:false,nav:true,bat:2500,pick:0,navs:0};
{let l=performance.now();setInterval(()=>{const n=performance.now(),ld=(window.LOADING_SHOWN&&LOADING_SHOWN()>0)||(window.MAP_LOADING&&MAP_LOADING());if(!ld&&!battle&&T5.on)T5.play+=n-l;l=n},50)}
window.__log=(k,t)=>__LG.push([+(T5.play/1000).toFixed(1),k,t]);
window.__voB=0;{const p=HTMLMediaElement.prototype.play;HTMLMediaElement.prototype.play=function(){const s=String(this.src||'');if(/vo|r1251|r1253/.test(s)&&!/lib29|bgm/.test(s)){__log('声',s.split('/').slice(-3).join('/'));this.__vo=1;window.__cv=this}return p.apply(this,arguments)}}
(async()=>{let cur=null,t0=0,idle=0,nv=0;
for(;;){await nap(50);if(!T5.on)continue;try{
 if(dialog){idle=nv=0;if(dialog!==cur){cur=dialog;t0=performance.now();__log(dialog.who||'旁白',dialog.text)}
  const need=Math.max(700,[...dialog.text].length/9*1000);const v=window.__cv;const talking=T5.vo&&v&&!v.paused&&!v.ended&&performance.now()-t0<14000;
  if(performance.now()-t0>need&&!talking){input.tapped={x:640,y:200};await nap(60)}continue}
 cur=null;
 if(choice){idle=nv=0;const c=choice;await nap(900);if(choice===c){const r=choiceRects()[T5.pick];__log('选',String(c.title)+'→'+String(c.options[T5.pick]&&(c.options[T5.pick].text||c.options[T5.pick])));input.tapped={x:r.x+r.w/2,y:r.y+r.h/2};await nap(250)}continue}
 if(sysPanel){idle=nv=0;const c=sysPanel;__log('框',String(c.title));await nap(1800);if(sysPanel===c)input.tapped={x:640,y:360};await nap(200);continue}
 if(window.ITEMGET_ACTIVE&&ITEMGET_ACTIVE()){idle=nv=0;__log('框','获得物品');await nap(1600);input.tapped={x:640,y:360};await nap(300);continue}
 if(battle){idle=nv=0;if(T5.bat&&!battle.__sk&&battle.enemies){const b=battle;b.__sk=1;__log('战','开打');await nap(T5.bat);if(battle===b){for(const e of b.enemies){e.hp=0;e.alive=false}endBattle(true)}}else if(battle.__sk){await nap(1800);if(battle&&battle.__sk&&!dialog)__clk(924,622)}continue}
 if(world.locked&&S.fade<.1){if(++idle>=44){idle=0;__clk(640,648);__log('框','收下')}}else idle=0;
 if(!world.locked&&T5.nav&&S.quest&&S.fade<.1&&!(window.MAP_LOADING&&MAP_LOADING())){if(!world.path&&!world.walkTarget&&!QUEST_NAV.on){if(++nv>=14){nv=0;T5.navs++;__log('走','点任务栏：'+S.quest+' @'+world.mapName+' '+Math.round(world.player.x)+','+Math.round(world.player.y));QUEST_NAV.start()}}else nv=0}else nv=0;
}catch(e){__E.push('drv '+e)}}})();
// 录像：硬件编码（h264）+ 画布降到 1600 宽，少占机器，不掉帧
window.recH=(name,w)=>{if(w){Object.defineProperty(window,'devicePixelRatio',{configurable:true,get:()=>w/innerWidth});dispatchEvent(new Event('resize'))}
const v=cv.captureStream(30).getVideoTracks()[0],st=new MediaStream([v,__RD.stream.getAudioTracks()[0]]);const mt=['video/webm;codecs=h264,opus','video/webm;codecs=avc1,opus','video/webm;codecs=vp8,opus'].find(t=>MediaRecorder.isTypeSupported(t));
const R=new MediaRecorder(st,{mimeType:mt,videoBitsPerSecond:14e6,audioBitsPerSecond:160e3});R.ch=[];R.ondataavailable=e=>e.data.size&&R.ch.push(e.data);R.start(1000);R.name=name;window.__R0=R;window.__r0=performance.now();window.__log=(k,t)=>__LG.push([+((performance.now()-__r0)/1000).toFixed(1),k,t]);return mt+' '+cv.width+'x'+cv.height};
// 站姿大图（3072×4096）先解成位图再画：免得浏览器反复重新解码，一顿 0.25 秒
window.bigBM=async()=>{const im=new Image();im.src='r782/stand.webp?v=dsxD1219';await im.decode();const b=await createImageBitmap(im),o=ctx.drawImage;ctx.drawImage=function(i,...a){if(i&&i.src&&/r782\/stand/.test(i.src))i=b;return o.call(this,i,...a)}};
