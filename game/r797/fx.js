// R797 · 第五轮手绘画格。直接接战斗人物前后层，随正式战斗镜头缩放。
(() => {
  'use strict';
  const sn=Math.sin;
  const cl=x=>Math.min(1,Math.max(0,x)), ease=x=>(x=cl(x),x*x*(3-2*x));
  const ramp=(x,a,b)=>ease((x-a)/(b-a)), env=(x,a,b,c,d)=>ramp(x,a,b)*(1-ramp(x,c,d));

  async function load(id) {
    const cells=R797Atlas[id], images={}, keys=Object.keys(cells);
    async function decode() {
      while (keys.length) {
        const key=keys.shift(), im=new Image();
        im.decoding='async';
        im.src='r797/'+id+'/'+key+'.webp';
        try { await im.decode(); images[key]=im; }
        catch (err) { console.warn('R797 画表未载入',im.src); }
      }
    }
    await Promise.race([Promise.all(Array.from({length:4},decode)),sleep(3000)]);
    return {cells,images};
  }

  function attach(s) {
    const {images,cells}=s;
    const solid=new Set(['bind','crystal','fold','mark','chain']);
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
        ctx.globalCompositeOperation=!solid.has(k)?'screen':'source-over';
        ctx.drawImage(im,sx,sy+offset*sh,sw,sh*scale,-ax*w,(offset-ay)*h,w,h*scale);
        ctx.restore();
      };
    }
    for (const layer of [0,1]) {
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
        // 取已结算帧，避免渲染先于落印时空一帧。
        fengmai(s,s.finished ? s.frame() : s.current,art);
      }});
    }
  }

  function fengmai({P,E,hits,marks},f,art) {
    // 起手主符和三条直线共用同一原点。掌雷随正式战斗中云霆的身高与站位。
    const cx=625, cy=285, px=P.x-30*P.h/227, py=P.y-189*P.h/227;
    const foot=e=>e.y+(e.oy||0);
    const chest=e=>[e.x+(e.ox||0), foot(e)-e.h*(e._scale||1)*.39];
    // 序列帧妖兽绘制名牌时会临时抬高血条，印也要跟随实际名牌高度。
    function markY(e) {
      const sprite=window.VSPRITES?.[e._vk||e.key];
      const height=Math.max(e.h, (sprite?.h||0)*(window.VS_SCALE?.[e.key]||1)*.9);
      return Math.max(104, foot(e)-height*(e._scale||1)-110);
    }
    function shackle(k,x,y,w,h,rot) {
      for (const L of [0,1]) art(L,'chain',k,x,y,w,h,rot);
    }

    // 直飞、贴身收折、化印上浮共用一条轨迹，全程正立。
    function sealTrack(e,i){
      const d=f-hits[i],age=d+16;
      if(age<0||!e.alive||(d>=0&&!marks.has(e)))return;
      const [x,y]=chest(e),above=markY(e);
      const u=ramp(d,-16,-3);
      let tx=cx+(x-cx)*u,ty=cy+(y-cy)*u;
      let key,cell,w,h,ay=.5;
      if(d<0){
        const dist=Math.hypot(tx-cx,ty-cy),dir=Math.atan2(cy-ty,cx-tx);
        const k=d<-11?age:d<-2?[4,5,6,7][(d+11)%4]:d+8;
        art(0,'bind',k,tx,ty,dist*1.07,Math.min(88,dist*.33),dir,.04,.5,.94);
      }
      if(d<-5){
        key='crystal';cell=[11,10,9,8,6,5,6,7,8,9,10][age];
        w=h=177*ramp(d,-17,-11)*(1-.105*u);
      }else if(d<5){
        key='fold';cell=[0,1,2,3,4,5,6,8,10,11][d+5];
        const compress=ramp(d,-3,4);
        h=158-75*compress;w=h*(1+.34*compress);
      }else{
        const lift=ramp(d,5,14),beat=env(d,29,33,33,40);
        const scale=1-.06*env(d,4,5,5,7)+.062*env(d,11,14,14,19)+.09*beat;
        ty=y+(above-y)*lift+1.6*sn(d*.19)*lift;
        key='mark';cell=(d+3)%9;ay=.489;
        w=113*scale;h=86*scale;
      }
      if(d>=0&&d<8)art(1,'spark',8+d,x,y,183,183,i*.65);
      art(1,key,cell,tx,ty,w,h,0,.5,ay);
      if(d===0||d===1)art(1,'spark',d+3,x,y,112-24*d,112-24*d,0,.5,.5,d ? .58 : 1);
    }

    if(f<=107){
      const rise=ramp(f,2,22),sx=px-5+(cx+5-px)*rise,sy=py-5+(cy+5-py)*rise;
      const scale=(.06+.94*rise)*(1-.65*ramp(f,41,48));
      art(0,'ground',f,P.x,P.y-1,363,145);
      art(0,'recoil',f-8,P.x+1,P.y-2,240,305,-.08,.5,.87,.71);
      art(0,'ground',f-24,P.x,P.y-1,390,155);
      if(f<48){
        const ang=Math.atan2(py-3-sy,px-sx),len=Math.hypot(px-sx,py-3-sy);
        art(0,'coil',f<10?f-2:f<42?8+f%4:12+f-42,sx,sy,len*1.1,58,ang,.055,.5,.91);
        const k=f<20?f-10:f<=40?[9,10,11,10][f%4]:12+f-41;
        shackle(k,sx,sy+54*scale,403*scale,146*scale,-.16);
        if(f>=4){
          const j=f<24?Math.floor((f-4)*.56):[11,10,9,8,9,10,11][(f-24)%7];
          art(0,'crystal',j,sx,sy,326*scale,326*scale,0,.5,.5,1-ramp(f,42,48));
        }
        if(f>=2){
          const s=70+15*sn(.31*(f-2))+12*env(f,17,23,23,28);
          art(1,'spark',(f-2)%8,px,py-1,s,s,-.11*f,.5,.5,1-ramp(f,39,48));
        }
      }
      art(0,'motes',f-43,cx,cy,330,326,.12,.5,.4,.77);
      E.forEach((e,i)=>{
        if(!e.alive)return;
        const d=f-hits[i],[x,y]=chest(e);
        if(d>=-10&&d<=16){
          const ring=d<-6?d+10:d<=8?4+(d+6)%6:d+1;
          const scale=1+.24*(1-ramp(d,-10,1))-.23*ramp(d,7,16);
          shackle(ring,x,y,246*scale,100*scale,i===1?.16:-.16);
        }
        art(0,'ground',d-1,x,foot(e),336,157);
        art(0,'recoil',d-1,x,foot(e)-6,210,261,0,.5,.87,.81);
        shackle(d-25,x,y,252,99,i===1?.16:-.16);
        art(0,'ground',d-26,x,foot(e),267,127,0,.5,.5,.68);
        art(1,'implode',d-21,x,y,189,191,0,.5,.5,.8);
      });
    }
    E.forEach(sealTrack);
  }
  window.R797FX={load,attach};
})();
