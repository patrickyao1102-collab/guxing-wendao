(function() {
  "use strict";
  if (window.ZL) return;
  const N = 41, LAGS = 9, DL = 0.03, TAU = Math.PI * 2, BK = 0.4867;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, sm = (t) => {
    t = clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  }, mix = (a, b, t) => a + (b - a) * t;
  const P = [[1150, 356], [1085, 300], [1e3, 245], [900, 222], [800, 212], [710, 222], [640, 262], [600, 325], [610, 392], [665, 440], [735, 482], [775, 535], [755, 590], [690, 622], [600, 618], [510, 592], [420, 572], [330, 590], [262, 640], [228, 710], [252, 780], [320, 835], [410, 868], [500, 872], [580, 848], [665, 828], [750, 838], [815, 880], [832, 940], [800, 1e3], [725, 1040], [630, 1055], [530, 1050], [430, 1020], [330, 1e3], [235, 1025], [175, 1090], [175, 1160], [250, 1205], [360, 1205], [470, 1215]];
  const ARC = [0];
  for (let i = 1; i < N; i++) ARC.push(ARC[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]));
  const SL = ARC[N - 1], SN = ARC.map((a) => a / SL);
  const tangs = (Q) => Q.map((q, i) => {
    const a = Q[Math.max(0, i - 1)], b = Q[Math.min(N - 1, i + 1)];
    return Math.atan2(a[1] - b[1], a[0] - b[0]);
  });
  const TAILR = { 34: [2, 10], 35: [5, 9], 36: [-17, -16], 37: [-77, -46], 38: [-230, -45], 39: [-440, -5], 40: [-655, 11] }, PT = P.map((p, i) => TAILR[i] ? [p[0] + TAILR[i][0], p[1] + TAILR[i][1]] : p);
  const TH00 = tangs(P), NOR = tangs(PT).map((a) => [-Math.sin(a), Math.cos(a)]);
  function curve(...k) {
    const n = k.length / 2, x = [], y = [], h = [], d = [], m = new Array(n).fill(0);
    for (let i = 0; i < n; i++) {
      x.push(k[2 * i]);
      y.push(k[2 * i + 1]);
    }
    for (let i = 0; i < n - 1; i++) {
      h.push(x[i + 1] - x[i]);
      d.push((y[i + 1] - y[i]) / h[i]);
    }
    for (let i = 1; i < n - 1; i++) if (d[i - 1] * d[i] > 0) {
      const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1];
      m[i] = (a + b) / (a / d[i - 1] + b / d[i]);
    }
    return (t) => {
      if (t <= x[0]) return y[0];
      if (t >= x[n - 1]) return y[n - 1];
      let i = 0;
      while (t > x[i + 1]) i++;
      const u = (t - x[i]) / h[i], v = 1 - u;
      return y[i] * (1 + 2 * u) * v * v + m[i] * h[i] * u * v * v + y[i + 1] * u * u * (3 - 2 * u) - m[i + 1] * h[i] * u * u * v;
    };
  }
  const SK = {
    jiao: { P2: [[632, 1063], [532, 1070], [428, 1062], [326, 1053], [233, 1078], [163, 1132], [96, 1151], [11, 1173], [-95, 1199], [-204, 1221]], dir: "r1305jiao/ql/", rig: () => window.R1305RIG, C0: [1096, 338], bits: ["jc", "jo", "wh"], c1: [70, 176, 255, 196, 232, 255], c2: [84, 190, 255, 214, 240, 255], g: [0.78, 0.68], halo: "rgb(70,170,255)", piv: [778, 468, 815, 536, 484, 606, 592, 862] },
    // 金龙：骨架、网格、每一根毛怎么动都用寒蛟的，只换贴图（Codex R1316 照寒蛟轮廓画的；tool/mkjin.py）→ 变身就是沿身子从尾到头换贴图，不会跳
    long: { dir: "r1320lt/jin/", rig: () => window.R1305RIG, C0: [1096, 338], bits: ["jc", "jo", "wh"], c1: [150, 104, 34, 196, 160, 92], c2: [150, 118, 58, 204, 180, 130], g: [0.4, 0.26], halo: "rgb(255,200,104)", mul: [1.03, 1, 0.97], hk: 0.95, piv: [778, 468, 815, 536, 484, 606, 592, 862] }
  };
  SK.long.P2 = SK.jiao.P2;
  const IM = {}, ver = () => "?v=" + (window.R1320V || 1), load = (f) => IM[f] || (IM[f] = (() => {
    const im = new Image();
    im.decoding = "async";
    im.onerror = () => {
      im._bad = 1;
    };
    im.src = f + ".webp" + ver();
    try {
      window.IMG_GUARD && IMG_GUARD.bump(im);
    } catch (e) {
    }
    return im;
  })()), ok = (im) => !!(im && im.complete && im.naturalWidth);
  const FILES = ["body", "glow", "bits"], preload = (s) => FILES.forEach((f) => load(SK[s].dir + f)), ready = (s) => !!SK[s].rig() && FILES.every((f) => ok(load(SK[s].dir + f)));
  const bin = (s) => {
    const b = atob(s), a = new Uint8Array(b.length);
    for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i);
    return a.buffer;
  };
  const BONE = `vec2 bone(int k,int l,vec2 p){vec4 b=texelFetch(B,ivec2(k,l),0),m=texelFetch(B,ivec2(k,10),0);vec2 d=p-texelFetch(B,ivec2(k,9),0).xy;if(m.z<0.)d=2.*dot(d,m.xy)*m.xy-d;return vec2(b.x*d.x-b.y*d.y,b.y*d.x+b.x*d.y)+b.zw;}`;
  const VS1 = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
in vec4 a0,a1,a2,a3,a4;uniform vec4 lo[5],rg[5];uniform sampler2D B;uniform float wt,hair,lagK;uniform vec4 view,legR,legH;uniform vec2 wind;uniform vec2 pv[4];out vec2 uv,sp;out float sv,la,mk,sc,br,dv;
${BONE}
void main(){vec4 v0=lo[0]+a0*rg[0],v1=lo[1]+a1*rg[1],w0=lo[2]+a2*rg[2],v3=lo[3]+a3*rg[3],v4=lo[4]+a4*rg[4];uv=v0.xy;sv=v3.w;
int li=(uv.y<530.&&uv.x>735.)?0:(uv.y<690.&&uv.x>790.)?1:(uv.y<765.&&uv.x<640.)?2:3;float Dd=v3.z,lg=lagK*(min(.17*(1.-exp(-Dd/150.)),.2099)+v4.z*.03*smoothstep(40.,150.,distance(uv,pv[li])))/.03;int i=int(lg);float f=lg-float(i);int k[6];float w[6];k[0]=int(v0.z+.5);k[1]=int(v0.w+.5);k[2]=int(v1.x+.5);k[3]=int(v1.y+.5);k[4]=int(v1.z+.5);k[5]=int(v1.w+.5);w[0]=w0.x;w[1]=w0.y;w[2]=w0.z;w[3]=w0.w;w[4]=v3.x;w[5]=v3.y;
float c9=v4.w,wkr=c9<5.?c9:0.;mk=c9<5.||c9>15.?1.:c9-10.;br=c9>15.?1.:0.;vec2 q=uv;float r=distance(uv,vec2(1145.,358.));q+=wkr*vec2(6.*cos(wt-r/80.),13.*sin(2.*wt-r/62.));
float a=min(21.,.092*Dd)*hair,ph=2.*wt-Dd/40.-sv/190.;q+=v4.xy*a*(sin(ph)+.35*sin(wt*3.-Dd/23.-sv/110.));
vec2 d=q-pv[li];float an=legR[li]*v4.z*smoothstep(26.,112.,length(d)),ca=cos(an),sa=sin(an);q=pv[li]+vec2(ca*d.x-sa*d.y,sa*d.x+ca*d.y);
if(Dd>1.){vec4 m0=texelFetch(B,ivec2(k[0],10),0);float k0=0.,k1=0.;for(int j=0;j<6;j++){vec2 z=texelFetch(B,ivec2(k[j],11),0).xy;k0+=w[j]*z.x;k1+=w[j]*z.y;}vec2 ou=vec2(v4.y,-v4.x);float sd=dot(ou,vec2(-m0.y,m0.x))<0.?-1.:1.;if(m0.z<0.)k1=-k1;float b=-sd*(k1-.35*k0),D0=Dd+50.;if(b>1e-5){float x=min(D0*b/.70,6.);q-=ou*(D0-D0/pow(1.+pow(x,8.),.125))*smoothstep(0.,30.,Dd);}}
vec2 pw=bone(k[0],i,q);float vv=0.;vec2 p=vec2(0.);float s=0.,al=0.,sz=0.;for(int j=0;j<6;j++){if(w[j]<=0.)continue;vec2 pj=mix(bone(k[j],i,q),bone(k[j],i+1,q),f);p+=w[j]*pj;vv+=w[j]*dot(pj-pw,pj-pw);vec4 b=texelFetch(B,ivec2(k[j],0),0);sz+=w[j]*length(b.xy);s+=w[j];al+=w[j]*texelFetch(B,ivec2(k[j],10),0).w;}p/=s;sz/=s;vv=vv/s-dot(p-pw,p-pw);dv=sqrt(max(vv,0.))/max(sz,1e-5);la=smoothstep(.25,.85,al/s)*(1.-legH[li]*smoothstep(.04,.30,v4.z));
sc=sz*view.x*view.w;p+=wind*sz*(1.-exp(-Dd/170.));p=p*view.x+view.yz;sp=p;gl_Position=vec4(p.x/640.-1.,1.-p.y/360.,0.,1.);}`;
  const WATER = `uniform vec4 wat;uniform float wat2,wfd;uniform vec3 wcol;
float wd(vec2 s,float w){return s.y-(wat.x+2.4*sin(s.x*.031+w*1.6)+1.6*sin(s.x*.073-w*2.3));}
vec2 wob(vec2 s,float w,float n){float d=wd(s,w),k=smoothstep(0.,10.,d)*n;return vec2((2.4+d*.045)*sin(s.y*.21+w*2.1+s.x*.012)+1.6*sin(s.y*.47-w*2.9),1.3*sin(s.x*.07+w*1.7))*k;}
vec4 water(vec4 c,vec2 s,float w,float n){float d=wd(s,w),k=smoothstep(-1.,7.,d)*n;float ca=pow(max(0.,.5+.5*sin(s.x*.058+sin(s.y*.066+w*1.1)*1.7+w*.9)*sin(s.y*.15-s.x*.026+sin(s.x*.04-w*.8)*1.5)),5.);
vec3 u=c.rgb*mix(vec3(.5),wcol*1.5,.75)*.72+wcol*c.a*.30+vec3(.24,.62,.66)*ca*c.a*.42;float f=clamp(wat2-d/wfd,wfd<200.?0.:.08,.86)*(1.-smoothstep(wat.z-3.,wat.z+1.,s.y)),ln=exp(-(d-1.)*(d-1.)/7.)*n*(.5+.5*sin(s.x*.21+w*2.3+sin(s.x*.05-w)*2.))*.5;return vec4(mix(c.rgb,u,k)+vec3(.72,.95,1.)*ln*c.a,c.a)*(1.-k+k*f);}`;
  const FS1 = `#version 300 es
precision highp float;uniform sampler2D T,G;uniform float wt,Pw,fade,ghost;uniform vec3 cA0,cA1,cB0,cB1,tint,rim;uniform vec2 gk;uniform vec3 fl;uniform vec4 run,rv;in vec2 uv,sp;in float sv,la,mk,sc,br,dv;out vec4 o;
${WATER}
float cl(float v){return clamp(v,0.,1.);}
float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x*7.13);}
vec2 hx(vec2 p,out float rd){const vec2 s=vec2(1.,1.7320508);vec4 a=floor(vec4(p,p-vec2(.5,1.))/s.xyxy)+.5;vec4 h=vec4(p-a.xy*s,p-(a.zw+.5)*s);if(dot(h.xy,h.xy)<dot(h.zw,h.zw)){rd=length(h.xy);return a.xy;}rd=length(h.zw);return a.zw+.5;}
void main(){vec2 jx=dFdx(uv),jy=dFdy(uv);float ja=dot(jx,jx),jb=dot(jx,jy),jc=dot(jy,jy),jt=ja+jc,jd=sqrt(max(0.,jt*jt-4.*(ja*jc-jb*jb))),jr=(jt+jd)/max(1e-6,jt-jd);if(jr>420.)discard;float st=1./(sqrt(max(.5*(jt-jd),1e-10))*max(sc,1e-5));if(st>9.)discard;
float n=wat.y*smoothstep(wat.w-90.,wat.w+30.,sv);vec2 uw=uv;if(n>0.){vec2 z=wob(sp,wt,n);uw+=jx*z.x-jy*z.y;}
vec4 t=texture(T,uw/1254.);vec3 g=texture(G,uw/1254.).rgb;
float U=uv.x*.7177,Z=uv.y*.7177,ti=.5+.5*sin(Z*.022+U*.005-wt),lv=Pw*.29+.74,ge=(.35+.67*ti+.25*Pw)*lv,me=(.58+.42*sin(.031*U+wt+.012*Z))*lv;
vec3 c1=mix(cA0,cA1,g.b),c2=mix(cB0,cB1,g.b),e=c1*cl(g.r*ge)*gk.x+c2*cl(g.g)*me*gk.y;float q=cl((Pw-.12)/.88);e*=(1.-.42*q*q*(3.-2.*q))*(1.-.45*t.rgb);
if(fl.x>0.){float a=.5+.5*sin(sv/215.+wt*2.),b=.5+.5*sin(sv/360.+wt*3.-1.),d=a*a*a*a+.55*b*b*b*b*b*b;e+=(c1*(g.r*1.35+.035)+c2*(g.g*.85+.03))*d*fl.x*t.a;}
if(fl.z>0.)e*=1.-.42*smoothstep(870.,950.,uv.x)*(1.-smoothstep(410.,450.,uv.y));
if(fl.y>0.){float h=smoothstep(800.,840.,uv.x)*(1.-smoothstep(235.,285.,uv.y-(uv.x-830.)*.16))*(fl.z>0.?g.b*fl.z:smoothstep(.12,.42,t.r-t.b));e+=c1*h*fl.y*(.75+.25*sin(wt*3.+uv.x*.02))*t.a;}
if(run.y>0.){float d=(sv-run.x)/run.z,b=exp(-d*d)*run.y;e+=(c1*(g.r*1.5+.10)+c2*(g.g*1.1+.05))*b*t.a+vec3(.95,.98,1.)*b*b*.10*t.a;}
if(rim.x+rim.y+rim.z>0.){float up=texture(T,(uw+jy*5.)/1254.).a,u2=texture(T,(uw+jy*11.)/1254.).a;e+=rim*(1.-.6*up-.4*u2)*t.a;}
float m=1.;if(rv.z>0.){float rd;vec2 id=hx(uv/19.,rd);float th=sv+(h2(id)-.5)*rv.y,d=(rv.x-th)/28.,q=clamp(d*.55+.5,0.,1.);if(rv.z>1.5)q=1.-q;m=smoothstep(rd-.07,rd+.07,q*.72);e+=mix(c1,vec3(1.),.45)*exp(-d*d*.35)*rv.w*(.35+.65*smoothstep(.26,.50,rd))*t.a;}
vec3 L0=mix(c2,vec3(1.),.35)*(.55+.6*dot(t.rgb,vec3(.33,.45,.22)))*t.a;
o=vec4(mix(t.rgb*tint+e,L0,ghost),t.a)*fade*la*m*smoothstep(-.10,.10,mk)*(1.-smoothstep(5.,8.5,st))*(1.-br*smoothstep(16.,40.,dv))*(1.-smoothstep(170.,400.,jr));if(n>0.)o=water(o,sp,wt,n);o.rgb=min(o.rgb,vec3(o.a));}`;
  const VS2 = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;in vec2 p;uniform sampler2D B;uniform mat3 J;uniform float wt,wh;uniform vec4 view,box;uniform vec2 asz;out vec2 uv;
${BONE}
void main(){uv=(p-box.xy+box.zw)/asz;vec2 q=(J*vec3(p,1.)).xy;float r=distance(p,vec2(1140.,358.)),lg=wh*.10*(1.-exp(-r/220.))/.03;int i=int(lg);
float u=clamp((r-20.)/300.,0.,1.),a=wh*17.*u*u*(3.-2.*u);q+=vec2(.5*a*cos(wt-r/90.),a*sin(2.*wt-r/70.));vec2 s=mix(bone(1,i,q),bone(1,i+1,q),lg-float(i));s=s*view.x+view.yz;gl_Position=vec4(s.x/640.-1.,1.-s.y/360.,0.,1.);}`;
  const FS2 = `#version 300 es
precision highp float;uniform sampler2D T;uniform float fade,ghost;uniform vec3 tint;in vec2 uv;out vec4 o;void main(){vec4 t=texture(T,uv);o=vec4(min(mix(t.rgb*tint,vec3(1.)*t.a,ghost),vec3(t.a)),t.a)*fade;}`;
  let G = null;
  function progOf(gl, v, f, at) {
    const sh = (t, s) => {
      const o = gl.createShader(t);
      gl.shaderSource(o, s);
      gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error("ZL " + gl.getShaderInfoLog(o));
      return o;
    };
    {
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, v));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f));
      at.forEach((n, i) => gl.bindAttribLocation(p, i, n));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error("ZL link " + gl.getProgramInfoLog(p));
      const u = {};
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const a = gl.getActiveUniform(p, i);
        u[a.name.replace("[0]", "")] = gl.getUniformLocation(p, a.name);
      }
      return { p, u };
    }
  }
  function gpu() {
    if (G) return G.dead ? null : G;
    const cv = document.createElement("canvas");
    let q = 1.5;
    try {
      const real = window.cv && window.cv.width ? window.cv.width / 1280 : 1.5;
      q = window.R1320Q || clamp(real, 1, window.R846Memory && R846Memory.mobile ? 1.35 : 2);
    } catch (e) {
    }
    cv.width = Math.round(1280 * q);
    cv.height = Math.round(720 * q);
    const gl = cv.getContext("webgl2", { premultipliedAlpha: true, alpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false });
    G = { cv, gl, q, dead: !gl, sk: {} };
    if (!gl) return null;
    const prog = (v, f, at) => progOf(gl, v, f, at);
    try {
      G.A = prog(VS1, FS1, ["a0", "a1", "a2", "a3", "a4"]);
      G.B = prog(VS2, FS2, ["p"]);
      G.bt = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, G.bt);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      G.ex = gl.getExtension("EXT_texture_filter_anisotropic");
      const g0 = G;
      cv.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
        if (G === g0) G = null;
      });
    } catch (e) {
      console.warn("R1320 zl", e);
      G.dead = true;
      return null;
    }
    return G;
  }
  const GAP = 130;
  function seam(R, fix) {
    const v0 = new Uint16Array(bin(R.v)), t = new Uint16Array(bin(R.t)), n0 = v0.length / 20, F0 = new Float32Array(v0.length);
    for (let i = 0; i < v0.length; i++) {
      const c = i % 20;
      F0[i] = R.lo[c] + (R.hi[c] - R.lo[c]) * v0[i] / 65535;
    }
    const F = F0.slice(), ch = new Uint8Array(n0), M = new Float32Array(n0).fill(1);
    {
      const HO = [[822, 82], [836, -10], [955, -10], [962, 58], [1040, 8], [1112, 36], [1116, 150], [1100, 266], [1046, 272], [985, 228], [930, 178], [870, 138], [826, 114]];
      for (let i = 0; i < n0; i++) {
        const o = i * 20, x = F[o], y = F[o + 1];
        let inn = false, d = 1e9;
        for (let a = 0, b = HO.length - 1; a < HO.length; b = a++) {
          const [ax, ay] = HO[a], [bx, by] = HO[b];
          if (ay > y !== by > y && x < (bx - ax) * (y - ay) / (by - ay) + ax) inn = !inn;
          const u = clamp(((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2), 0, 1);
          d = Math.min(d, Math.hypot(x - ax - (bx - ax) * u, y - ay - (by - ay) * u));
        }
        if (inn || x > 1040 && y > 200 && y < 420 && F[o + 19] < 0.01) d = 0;
        if (d > 130) continue;
        F[o + 14] *= sm((d - 16) / 90);
        const k = 1 - sm(d / 125);
        if (k <= 0) continue;
        const W = /* @__PURE__ */ new Map();
        for (let j = 0; j < 6; j++) {
          const n2 = Math.round(F[o + 2 + j]), w = Math.max(0, F[o + 8 + j]);
          if (w > 0) W.set(n2, (W.get(n2) || 0) + w * (1 - k));
        }
        W.set(1, (W.get(1) || 0) + k);
        const L = [...W].sort((a, b) => b[1] - a[1]).slice(0, 6), tw = L.reduce((a, q) => a + q[1], 0);
        for (let j = 0; j < 6; j++) {
          F[o + 2 + j] = L[j] ? L[j][0] : 1;
          F[o + 8 + j] = L[j] ? L[j][1] / tw : 0;
        }
      }
    }
    for (let i = 0; i < n0; i++) {
      const o = i * 20, W = [];
      for (let j = 0; j < 6; j++) {
        const k = Math.round(F[o + 2 + j]), w = Math.max(0, F[o + 8 + j]);
        F[o + 2 + j] = k;
        if (w > 5e-4) W.push([k, w]);
      }
      if (W.length < 2) continue;
      W.sort((a, b) => a[0] - b[0]);
      const G2 = [[W[0]]];
      for (let j = 1; j < W.length; j++) {
        if (W[j - 1][0] >= 5 && W[j][0] - W[j - 1][0] >= 3) G2.push([]);
        G2[G2.length - 1].push(W[j]);
      }
      if (G2.length < 2) continue;
      let best = G2[0], bw = 0, all = 0;
      for (const g of G2) {
        const s = g.reduce((a, q) => a + q[1], 0);
        all += s;
        if (s > bw) {
          bw = s;
          best = g;
        }
      }
      let sv2 = 0;
      for (let j = 0; j < 6; j++) {
        const q = best[j];
        F[o + 2 + j] = q ? q[0] : best[0][0];
        F[o + 8 + j] = q ? q[1] / bw : 0;
        if (q) sv2 += q[1] / bw * ARC[q[0]];
      }
      F[o + 15] = sv2;
      ch[i] = 1;
      M[i] = clamp(2 * bw / all - 1, 0, 1);
    }
    for (const [pl, n0_, n1_] of fix || []) for (let i = 0; i < n0; i++) {
      const o = i * 20, x = F[o], y = F[o + 1];
      let inn = false;
      for (let a = 0, b = pl.length - 1; a < pl.length; b = a++) if (pl[a][1] > y !== pl[b][1] > y && x < (pl[b][0] - pl[a][0]) * (y - pl[a][1]) / (pl[b][1] - pl[a][1]) + pl[a][0]) inn = !inn;
      if (!inn || F[o + 15] > ARC[n0_] - 70 && F[o + 15] < ARC[n1_] + 70) continue;
      const D = [];
      for (let k = n0_; k <= n1_; k++) D.push([k, Math.hypot(x - P[k][0], y - P[k][1])]);
      D.sort((a, b) => a[1] - b[1]);
      const W = D.slice(0, 4).map(([k, d]) => [k, Math.exp(-(d * d - D[0][1] * D[0][1]) / (2 * 80 * 80))]), tw = W.reduce((a, q) => a + q[1], 0);
      let sv2 = 0;
      for (let j = 0; j < 6; j++) {
        F[o + 2 + j] = W[j] ? W[j][0] : W[0][0];
        F[o + 8 + j] = W[j] ? W[j][1] / tw : 0;
        if (W[j]) sv2 += W[j][1] / tw * ARC[W[j][0]];
      }
      F[o + 15] = sv2;
      F[o + 18] = 0;
      ch[i] = 1;
      M[i] = 1;
    }
    {
      const E = Array.from({ length: n0 }, () => []), sv0 = (i) => F[i * 20 + 15];
      for (let q = 0; q < t.length; q += 3) for (const [a, b] of [[0, 1], [1, 2], [2, 0]]) {
        E[t[q + a]].push(t[q + b]);
        E[t[q + b]].push(t[q + a]);
      }
      const id = new Int32Array(n0).fill(-1), C = [];
      for (let i = 0; i < n0; i++) {
        if (id[i] >= 0) continue;
        const Q3 = [i];
        id[i] = C.length;
        for (let h = 0; h < Q3.length; h++) for (const j of E[Q3[h]]) if (id[j] < 0 && Math.abs(sv0(j) - sv0(Q3[h])) < GAP) {
          id[j] = C.length;
          Q3.push(j);
        }
        C.push(Q3);
      }
      const big = C.map((q) => q.length >= 160), from = new Int32Array(n0).fill(-1);
      let Q2 = [];
      for (let i = 0; i < n0; i++) if (big[id[i]]) {
        from[i] = i;
        if (E[i].some((j) => !big[id[j]])) Q2.push(i);
      }
      for (let h = 0; h < Q2.length; h++) for (const j of E[Q2[h]]) if (from[j] < 0) {
        from[j] = from[Q2[h]];
        Q2.push(j);
      }
      for (let i = 0; i < n0; i++) if (!big[id[i]] && from[i] >= 0) {
        const a = i * 20, b = from[i] * 20;
        for (let j = 2; j < 14; j++) F[a + j] = F[b + j];
        F[a + 15] = F[b + 15];
        ch[i] = 1;
        M[i] = 1;
      }
    }
    const sv = (i) => F[i * 20 + 15], X = [], T2 = [], seen = /* @__PURE__ */ new Map(), copy = (i, src) => {
      const k = i * 131072 + src + 1;
      let j = seen.get(k);
      if (j == null) {
        j = n0 + X.length;
        X.push([i, src]);
        seen.set(k, j);
      }
      return j;
    };
    let cut = 0;
    for (let q = 0; q < t.length; q += 3) {
      const a = [t[q], t[q + 1], t[q + 2]], z = a.map(sv), o = [0, 1, 2].sort((x, y) => z[x] - z[y]), g0 = z[o[1]] - z[o[0]], g1 = z[o[2]] - z[o[1]], sm3 = Math.max(g0, g1) >= GAP && z[o[0]] >= 480;
      if (!sm3) T2.push(...a);
      else {
        cut++;
        const A = g0 > g1 ? [o[0]] : [o[0], o[1]], B = [0, 1, 2].filter((i) => !A.includes(i));
        for (const own of [A, B]) T2.push(...a.map((i, k) => {
          if (own.includes(k)) return i;
          let b = own[0], d = 1e9;
          for (const m of own) {
            const e = Math.hypot(F[a[m] * 20] - F[i * 20], F[a[m] * 20 + 1] - F[i * 20 + 1]);
            if (e < d) {
              d = e;
              b = m;
            }
          }
          return copy(i, a[b]);
        }));
      }
      if (sm3 || ch[a[0]] || ch[a[1]] || ch[a[2]]) T2.push(...a.map((i) => copy(i, -1)));
    }
    const n = n0 + X.length, Q = new Float32Array(n * 20);
    Q.set(F);
    X.forEach(([i, src], k) => {
      const o = (n0 + k) * 20;
      if (src < 0) {
        for (let j = 0; j < 20; j++) Q[o + j] = F0[i * 20 + j];
        Q[o + 19] = 20;
      } else {
        for (let j = 0; j < 20; j++) Q[o + j] = F[(j < 2 ? i : src) * 20 + j];
        Q[o + 19] = 10 - Math.max(0.12, M[i]);
      }
    });
    for (let i = 0; i < n0; i++) {
      const w = Q[i * 20 + 19];
      Q[i * 20 + 19] = w > 2e-3 ? Math.min(1, w) : 10 + Math.max(0.12, M[i]);
    }
    const lo = [], hi = [];
    for (let c = 0; c < 20; c++) {
      let a = 1e9, b = -1e9;
      for (let i = c; i < Q.length; i += 20) {
        if (Q[i] < a) a = Q[i];
        if (Q[i] > b) b = Q[i];
      }
      lo.push(a);
      hi.push(b - a < 1e-6 ? a + 1 : b);
    }
    const V = new Uint16Array(n * 20);
    for (let i = 0; i < V.length; i++) {
      const c = i % 20;
      V[i] = Math.round((Q[i] - lo[c]) / (hi[c] - lo[c]) * 65535);
    }
    return { v: V, t: new Uint16Array(T2), lo, hi, nt: T2.length / 3, cut, n };
  }
  function skin(s) {
    const g = gpu();
    if (!g) return null;
    let k = g.sk[s];
    if (k) return k;
    if (!ready(s)) return null;
    const gl = g.gl, d = SK[s], R = d.rig();
    k = { R, d, box: R.box, pos: R.pos };
    const buf = (t, a) => {
      const b = gl.createBuffer();
      gl.bindBuffer(t, b);
      gl.bufferData(t, a, gl.STATIC_DRAW);
      return b;
    };
    const M_ = seam(R, d.fix);
    k.cut = M_.cut;
    k.va = gl.createVertexArray();
    gl.bindVertexArray(k.va);
    buf(gl.ARRAY_BUFFER, M_.v);
    for (let i = 0; i < 5; i++) {
      gl.enableVertexAttribArray(i);
      gl.vertexAttribPointer(i, 4, gl.UNSIGNED_SHORT, true, 40, i * 8);
    }
    buf(gl.ELEMENT_ARRAY_BUFFER, M_.t);
    k.nt = M_.nt;
    const grid = (b, st) => {
      const [x, y, w, h] = b, nx = Math.ceil(w / st), ny = Math.ceil(h / st), v = [], t = [];
      for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v.push(x + w * i / nx, y + h * j / ny);
      for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
        const a = j * (nx + 1) + i;
        t.push(a, a + 1, a + nx + 1, a + nx + 1, a + 1, a + nx + 2);
      }
      const va = gl.createVertexArray();
      gl.bindVertexArray(va);
      buf(gl.ARRAY_BUFFER, new Float32Array(v));
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(t));
      return { va, n: t.length };
    };
    k.g = {};
    for (const n of d.bits) k.g[n] = grid(R.box[n], n === "wh" ? 9 : 200);
    gl.bindVertexArray(null);
    const tex = (f, pm) => {
      const t = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pm);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, load(d.dir + f));
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      if (g.ex) gl.texParameterf(gl.TEXTURE_2D, g.ex.TEXTURE_MAX_ANISOTROPY_EXT, 4);
      return t;
    };
    k.T = tex("body", true);
    k.G = tex("glow", false);
    k.I = tex("bits", true);
    k.lo = [];
    k.rg = [];
    for (let i = 0; i < 20; i++) {
      k.lo.push(M_.lo[i]);
      k.rg.push(M_.hi[i] - M_.lo[i]);
    }
    return g.sk[s] = k;
  }
  function sway(im, mk, rect, t, amp, tint) {
    const g = gpu();
    if (!g || !ok(im) || !ok(mk)) return null;
    const { gl } = g;
    if (!g.C) {
      g.C = progOf(gl, `#version 300 es
in vec2 p;uniform vec4 r;out vec2 uv;void main(){uv=p;vec2 s=r.xy+p*r.zw;gl_Position=vec4(s.x/640.-1.,1.-s.y/360.,0.,1.);}`, `#version 300 es
precision highp float;uniform sampler2D T,M;uniform float t,A;uniform vec3 tint;in vec2 uv;out vec4 o;void main(){vec3 m=texture(M,uv).rgb;float h=uv.x*8.5+uv.y*5.;vec2 d=m.r*A*vec2(.0035*sin(h*1.2+t*.9),.0062*sin(h+t*1.5)+.0026*sin(h*2.1+t*2.3))+m.g*A*vec2(.0012*sin(t*1.3+uv.y*9.),.0046*sin(uv.x*9.+t*1.8));vec4 c=texture(T,clamp(uv-d,.0008,.9992));float w=smoothstep(.0,.35,sin(uv.x*3.2-uv.y*2.6+t*.8))*.10*dot(c.rgb,vec3(.33));o=vec4(c.rgb*tint+w*c.a,c.a);}`, ["p"]);
      g.Cv = gl.createVertexArray();
      gl.bindVertexArray(g.Cv);
      const b2 = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, b2);
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);
      g.Ct = {};
    }
    const tx = (q, pm) => g.Ct[q.src] || (g.Ct[q.src] = (() => {
      const x = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, x);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pm);
      gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, q);
      gl.generateMipmap(gl.TEXTURE_2D);
      for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      return x;
    })());
    const a = tx(im, true), b = tx(mk, false), u = g.C.u;
    gl.viewport(0, 0, g.cv.width, g.cv.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.useProgram(g.C.p);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, a);
    gl.uniform1i(u.T, 1);
    gl.activeTexture(gl.TEXTURE2);
    gl.bindTexture(gl.TEXTURE_2D, b);
    gl.uniform1i(u.M, 2);
    gl.uniform4fv(u.r, rect);
    gl.uniform1f(u.t, t);
    gl.uniform1f(u.A, amp == null ? 1 : amp);
    gl.uniform3fv(u.tint, tint || [1, 1, 1]);
    gl.bindVertexArray(g.Cv);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindVertexArray(null);
    return snap(g.cv);
  }
  function free() {
    if (G && G.gl) try {
      const x = G.gl.getExtension("WEBGL_lose_context");
      x && x.loseContext();
    } catch (e) {
    }
    G = null;
    for (const f in IM) delete IM[f];
  }
  const JN = [-Math.sin(31 * Math.PI / 180), Math.cos(31 * Math.PI / 180)], v3 = (a, i) => [a[i] / 255, a[i + 1] / 255, a[i + 2] / 255];
  function road(key) {
    const pts = [], K3 = key.map((q) => [q[0], q[1], q.length > 2 ? q[2] : 1]);
    for (let i = 0; i < K3.length - 1; i++) {
      const a = K3[Math.max(0, i - 1)], b = K3[i], c = K3[i + 1], d = K3[Math.min(K3.length - 1, i + 2)];
      for (let j = 0; j < 16; j++) {
        const t = j / 16, f = (q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t * t + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t * t * t);
        pts.push([f(0), f(1), f(2)]);
      }
    }
    pts.push(K3[K3.length - 1]);
    const L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    return { pts, L, len: L[L.length - 1] };
  }
  function along(R0, a, o) {
    const { pts, L, len } = R0, n = pts.length;
    o = o || [0, 0, 1];
    if (a <= 0) {
      const d = Math.hypot(pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]) || 1;
      o[0] = pts[0][0] + (pts[1][0] - pts[0][0]) / d * a;
      o[1] = pts[0][1] + (pts[1][1] - pts[0][1]) / d * a;
      o[2] = pts[0][2];
      return o;
    }
    if (a >= len) {
      const p = pts[n - 1], q = pts[n - 2], d = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1;
      o[0] = p[0] + (p[0] - q[0]) / d * (a - len);
      o[1] = p[1] + (p[1] - q[1]) / d * (a - len);
      o[2] = p[2];
      return o;
    }
    let lo = 0, hi = L.length - 1;
    while (hi - lo > 1) {
      const m = lo + hi >> 1;
      if (L[m] <= a) lo = m;
      else hi = m;
    }
    const u = (a - L[lo]) / (L[hi] - L[lo] || 1);
    o[0] = mix(pts[lo][0], pts[hi][0], u);
    o[1] = mix(pts[lo][1], pts[hi][1], u);
    o[2] = mix(pts[lo][2], pts[hi][2], u);
    return o;
  }
  function follow(R0, u, k, Q, st) {
    st = st || 1;
    let a = u;
    const o = [0, 0, 1];
    for (let i = 0; i < N; i++) {
      along(R0, a, o);
      const s = o[2] * k;
      Q[i][0] = o[0];
      Q[i][1] = o[1];
      Q[i][2] = s;
      Q[i][3] = 1;
      Q[i][4] = a;
      if (i < N - 1) a -= (ARC[i + 1] - ARC[i]) * s * st;
    }
    return Q;
  }
  function wave(Q, f) {
    const T = Q.map((q, i) => {
      const a = Q[Math.max(0, i - 1)], b = Q[Math.min(N - 1, i + 1)], l = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
      return [-(a[1] - b[1]) / l, (a[0] - b[0]) / l];
    });
    for (let i = 0; i < N; i++) {
      const w = f(SN[i], i) * Q[i][2];
      Q[i][0] += T[i][0] * w;
      Q[i][1] += T[i][1] * w;
    }
    return Q;
  }
  function relen(Q, i0, k, w) {
    if (w <= 0) return Q;
    for (let i = i0 - 1; i >= 0; i--) step(Q, i, i + 1, (ARC[i + 1] - ARC[i]) * k, w);
    for (let i = i0 + 1; i < N; i++) step(Q, i, i - 1, (ARC[i] - ARC[i - 1]) * k, w);
    return Q;
  }
  function step(Q, i, j, l, w) {
    const dx = Q[i][0] - Q[j][0], dy = Q[i][1] - Q[j][1], d = Math.hypot(dx, dy) || 1, f = mix(1, l / d, w);
    Q[i][0] = Q[j][0] + dx * f;
    Q[i][1] = Q[j][1] + dy * f;
  }
  function fan(Q, i0, k, sway2, nar, mir) {
    const wr = (a) => Math.atan2(Math.sin(a), Math.cos(a)), a0 = Math.atan2(P[i0][1] - P[i0 - 1][1], P[i0][0] - P[i0 - 1][0]), j0 = Math.max(0, i0 - 8), h0 = Math.atan2(Q[i0][1] - Q[j0][1], Q[i0][0] - Q[j0][0]), sg = mir ? -1 : 1, s = Q[i0][2], O = [];
    for (let i = i0 + 1; i < N; i++) O.push([Math.atan2(Q[i][1] - Q[i - 1][1], Q[i][0] - Q[i - 1][0]), Math.hypot(Q[i][0] - Q[i - 1][0], Q[i][1] - Q[i - 1][1])]);
    let x = Q[i0][0], y = Q[i0][1], tau = 0, pa = a0, D = 0, pt = h0, pq = h0;
    for (let i = i0 + 1; i < N; i++) {
      const a1 = Math.atan2(P[i][1] - P[i - 1][1], P[i][0] - P[i - 1][0]), [qa, ql] = O[i - i0 - 1];
      tau += wr(a1 - pa);
      pa = a1;
      const tg = h0 + sg * tau + (sway2 ? sway2(i - i0) : 0);
      D += wr(tg - pt - (qa - pq));
      pt = tg;
      pq = qa;
      const an = qa + D * k, l = mix(ql, Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) * s, k);
      x += Math.cos(an) * l;
      y += Math.sin(an) * l;
      Q[i][0] = x;
      Q[i][1] = y;
      Q[i][2] = mix(Q[i][2], s * mix(1, nar || 1, Math.min(1, (i - i0) / 4)), k);
    }
    return Q;
  }
  const TI = 3.2;
  function idle(t, amp, Q) {
    const ph = TAU * t / TI;
    for (let i = 0; i < N; i++) {
      const s = SN[i], a = (11 + 22 * sm(s / 0.35) + 8 * sm((s - 0.6) / 0.3)) * amp * Math.sin(ph - TAU * SL * s / 1650), hd = (1 - sm(s / 0.3)) * amp, w2 = sm((s - 0.7) / 0.2), b = w2 * (20 + 26 * sm((s - 0.8) / 0.2)) * amp * Math.sin(ph * 1.5 - TAU * SL * s / 900);
      Q[i][0] = PT[i][0] + NOR[i][0] * (a + b) + hd * 13 * Math.sin(ph + 0.6);
      Q[i][1] = PT[i][1] + NOR[i][1] * (a + b) + hd * 21 * Math.sin(ph - 0.4) + 5 * amp * Math.sin(ph * 0.5);
      Q[i][2] = 1;
      Q[i][3] = 1;
    }
    return Q;
  }
  function make(sk) {
    const BT = new Float32Array(N * 12 * 4), tmp = Array.from({ length: LAGS + 1 }, () => Array.from({ length: N }, () => [0, 0, 1, 1, 0]));
    let PR = P, TH0 = TH00;
    const rest = () => {
      const q = SK[sk].P2;
      if (!q) return;
      PR = P.map((p, i) => i < 31 ? p : q[i - 31]);
      TH0 = tangs(PR);
    };
    const lay = () => {
      rest();
      for (let k = 0; k < N; k++) {
        BT[(9 * N + k) * 4] = PR[k][0];
        BT[(9 * N + k) * 4 + 1] = PR[k][1];
        const o = (10 * N + k) * 4;
        BT[o] = Math.cos(TH0[k]);
        BT[o + 1] = Math.sin(TH0[k]);
        BT[o + 2] = 1;
        BT[o + 3] = 1;
      }
    };
    lay();
    const wrA = (a) => Math.atan2(Math.sin(a), Math.cos(a)), K0 = [], K1 = new Float32Array(N), bend = (Q, a) => {
      for (let i = 0; i < N; i++) {
        const m = Math.max(0, i - 1), p = Math.min(N - 1, i + 1);
        if (K0.length < N) K0.push(wrA(TH0[p] - TH0[m]) / (ARC[p] - ARC[m]));
        const l = (Math.hypot(Q[i][0] - Q[m][0], Q[i][1] - Q[m][1]) + Math.hypot(Q[p][0] - Q[i][0], Q[p][1] - Q[i][1])) / Math.max(1e-4, Q[i][2]);
        K1[i] = wrA(a[p] - a[m]) / Math.max(20, l);
      }
      for (let i = 0; i < N; i++) {
        const m = Math.max(0, i - 1), p = Math.min(N - 1, i + 1), o = (11 * N + i) * 4;
        BT[o] = (K0[m] + 2 * K0[i] + K0[p]) / 4;
        BT[o + 1] = (K1[m] + 2 * K1[i] + K1[p]) / 4;
      }
    };
    const L = { sk, jaw: 0, pw: 0.12, fade: 1, ghost: 0, hair: 1, lagK: 1, wind: [0, 0], legs: [0, 0, 0, 0], legH: [0, 0, 0, 0], run: [0, 0, 1, 0], rv: [0, 1, 0, 0], tint: [1, 1, 1], rim: [0, 0, 0], wat: [0, 0, 0, 0], wcol: [0.1, 0.42, 0.46], wa: 0.8, wfd: 260, shade: null, wh: 1, flow: 0, horn: 0, dir: 1, wt: 0, halo: 0.3, Q: tmp[0], t: 0 };
    L.BT = BT;
    L.step = (t, spine, wt) => {
      L.t = t;
      L.wt = wt == null ? TAU * t / TI : wt;
      for (let l = 0; l < LAGS; l++) {
        const Q = tmp[l];
        spine(t - l * DL, Q);
        const a = tangs(Q);
        if (!l) bend(Q, a);
        for (let i = 0; i < N; i++) {
          const d = a[i] - TH0[i], s = Q[i][2], o = (l * N + i) * 4;
          BT[o] = Math.cos(d) * s;
          BT[o + 1] = Math.sin(d) * s;
          BT[o + 2] = Q[i][0];
          BT[o + 3] = Q[i][1];
        }
      }
      for (let i = 0; i < N; i++) {
        const o = (10 * N + i) * 4;
        BT[o + 2] = L.dir;
        BT[o + 3] = tmp[0][i][3];
      }
    };
    L.mask = (f) => {
      for (let i = 0; i < N; i++) {
        const o = (10 * N + i) * 4, r = f(i);
        BT[o + 2] = r[1];
        BT[o + 3] = r[0];
      }
    };
    L.at = (n, x, y) => {
      const o = n * 4;
      let dx = x - PR[n][0], dy = y - PR[n][1];
      if (BT[(10 * N + n) * 4 + 2] < 0) {
        const c = Math.cos(TH0[n]), s = Math.sin(TH0[n]), q = 2 * (dx * c + dy * s);
        dx = q * c - dx;
        dy = q * s - dy;
      }
      return [BT[o] * dx - BT[o + 1] * dy + BT[o + 2], BT[o + 1] * dx + BT[o] * dy + BT[o + 3]];
    };
    L.rot = (n) => Math.atan2(BT[n * 4 + 1], BT[n * 4]);
    L.size = (n) => Math.hypot(BT[n * 4], BT[n * 4 + 1]) / BK;
    L.nose = () => L.at(1, 1158, 366);
    L.eye = () => L.at(1, 1090, 298);
    L.mouth = () => L.at(1, 1112, 362 + 34 * L.jaw);
    L.horns = () => [L.at(1, 905, 60), L.at(1, 1052, 92)];
    L.render = (view) => {
      const k = skin(L.sk), g = G;
      if (!k) return null;
      const { gl } = g, wt = L.wt % (TAU * 60), d = k.d;
      gl.viewport(0, 0, g.cv.width, g.cv.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      gl.disable(gl.CULL_FACE);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, g.bt);
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, N, 12, 0, gl.RGBA, gl.FLOAT, BT);
      let u = g.A.u;
      gl.useProgram(g.A.p);
      gl.uniform1i(u.B, 0);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, k.T);
      gl.uniform1i(u.T, 1);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, k.G);
      gl.uniform1i(u.G, 2);
      gl.uniform4fv(u.lo, k.lo);
      gl.uniform4fv(u.rg, k.rg);
      gl.uniform1f(u.wt, wt);
      gl.uniform1f(u.hair, L.hair);
      gl.uniform1f(u.lagK, L.lagK);
      gl.uniform4f(u.view, view[0], view[1], view[2], g.q);
      gl.uniform4fv(u.legR, L.legs);
      gl.uniform4fv(u.legH, L.legH);
      gl.uniform2fv(u.wind, L.wind);
      gl.uniform2fv(u.pv, d.piv);
      gl.uniform1f(u.Pw, L.pw);
      gl.uniform1f(u.fade, L.fade);
      gl.uniform1f(u.ghost, L.ghost);
      gl.uniform3fv(u.cA0, v3(d.c1, 0));
      gl.uniform3fv(u.cA1, v3(d.c1, 3));
      gl.uniform3fv(u.cB0, v3(d.c2, 0));
      gl.uniform3fv(u.cB1, v3(d.c2, 3));
      gl.uniform3fv(u.tint, d.mul ? L.tint.map((v, i) => v * d.mul[i]) : L.tint);
      gl.uniform3fv(u.rim, L.rim);
      gl.uniform2fv(u.gk, d.g);
      gl.uniform3f(u.fl, L.flow, L.horn, d.hk || 0);
      gl.uniform4fv(u.run, L.run);
      gl.uniform4fv(u.rv, L.rv);
      gl.uniform4fv(u.wat, L.wat);
      gl.uniform1f(u.wat2, L.wa);
      gl.uniform1f(u.wfd, L.wfd);
      gl.uniform3fv(u.wcol, L.wcol);
      gl.bindVertexArray(k.va);
      gl.drawElements(gl.TRIANGLES, k.nt * 3, gl.UNSIGNED_SHORT, 0);
      let hd = L.fade * BT[(10 * N + 1) * 4 + 3];
      if (L.rv[2]) {
        const on = L.rv[0] > 120 === L.rv[2] < 1.5;
        if (!on) hd = 0;
      }
      if (hd > 0.01) {
        u = g.B.u;
        gl.useProgram(g.B.p);
        gl.uniform1i(u.B, 0);
        gl.activeTexture(gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, k.I);
        gl.uniform1i(u.T, 1);
        gl.uniform1f(u.wt, wt);
        gl.uniform4f(u.view, view[0], view[1], view[2], 0);
        gl.uniform2f(u.asz, k.R.size[0], k.R.size[1]);
        gl.uniform3fv(u.tint, d.mul ? L.tint.map((v, i) => v * d.mul[i]) : L.tint);
        gl.uniform1f(u.ghost, L.ghost);
        const bit = (n, J, wh, a = 1) => {
          gl.uniform1f(u.fade, hd * a);
          gl.uniformMatrix3fv(u.J, false, J);
          gl.uniform1f(u.wh, wh);
          gl.uniform4f(u.box, k.box[n][0], k.box[n][1], k.pos[n][0], k.pos[n][1]);
          gl.bindVertexArray(k.g[n].va);
          gl.drawElements(gl.TRIANGLES, k.g[n].n, gl.UNSIGNED_SHORT, 0);
        }, I = [1, 0, 0, 0, 1, 0, 0, 0, 1], C0 = d.C0;
        if (L.jaw <= 0.02) bit("jc", I, 0);
        else {
          const o = L.jaw * 0.9 - 1, a = 1 + o * JN[0] * JN[0], b = o * JN[0] * JN[1], e = 1 + o * JN[1] * JN[1];
          bit("jo", [a, b, 0, b, e, 0, C0[0] - a * C0[0] - b * C0[1], C0[1] - b * C0[0] - e * C0[1], 1], 0);
        }
        bit("wh", I, L.wh);
      }
      gl.bindVertexArray(null);
      return snap(g.cv);
    };
    L.draw = (c, view) => {
      const im = L.render(view);
      if (!im) return false;
      const a0 = c.globalAlpha;
      c.save();
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = "high";
      if (L.halo > 0.01) {
        const [s, h] = small(), g = s.getContext("2d"), h2 = h.getContext("2d");
        g.globalCompositeOperation = "copy";
        g.imageSmoothingQuality = "high";
        g.drawImage(im, 0, 0, 160, 90);
        g.globalCompositeOperation = "source-in";
        g.fillStyle = SK[L.sk].halo;
        g.fillRect(0, 0, 160, 90);
        h2.globalCompositeOperation = "copy";
        h2.imageSmoothingQuality = "high";
        h2.drawImage(s, 0, 0, 64, 36);
        c.globalCompositeOperation = "screen";
        c.globalAlpha = a0 * L.halo;
        c.drawImage(h, 0, 0, 1280, 720);
        c.globalCompositeOperation = "source-over";
        c.globalAlpha = a0;
      }
      if (L.shade && L.shade.a > 0.02) {
        const q = L.shade, [s] = small(), g = s.getContext("2d");
        g.globalCompositeOperation = "copy";
        g.imageSmoothingQuality = "high";
        g.drawImage(im, 0, 0, 160, 90);
        g.globalCompositeOperation = "source-in";
        g.fillStyle = "#040816";
        g.fillRect(0, 0, 160, 90);
        c.save();
        c.beginPath();
        c.rect(0, q.y0, 1280, 720 - q.y0);
        c.clip();
        c.globalAlpha = a0 * q.a;
        c.drawImage(s, q.dx, q.dy, 1280, 720);
        c.restore();
      }
      c.drawImage(im, 0, 0, 1280, 720);
      c.restore();
      return true;
    };
    return L;
  }
  const snap = (cv) => {
    if (!window.R1320SNAP) return cv;
    const k = G.sn || (G.sn = (() => {
      const c = document.createElement("canvas");
      c.width = cv.width;
      c.height = cv.height;
      return c;
    })()), q = k.getContext("2d");
    q.globalCompositeOperation = "copy";
    q.drawImage(cv, 0, 0);
    return k;
  };
  let SM = null;
  const small = () => SM || (SM = [[160, 90], [64, 36]].map(([w, h]) => {
    const c = document.createElement("canvas");
    c.width = w;
    c.height = h;
    return c;
  }));
  window.ZL = { canvas: () => G && (window.R1320SNAP && G.sn || G.cv), N, P, ARC, SL, SN, NOR, TH0: TH00, TI, BK, curve, sm, clamp, mix, make, road, along, follow, wave, fan, relen, idle, tangs, preload, ready, warm: (s) => !!skin(s), sway, free, img: load, ok };
})();
