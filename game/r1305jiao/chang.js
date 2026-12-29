(function() {
  "use strict";
  if (window.JCH || !window.JL || !window.SUO) return;
  const DIR = "r1305jiao/ch/", VER = "?v=" + (window.JIAO_M && JIAO_M.v || "?v=1").split("=")[1], IM = {}, TAU = Math.PI * 2, clamp = (v, a, b) => v < a ? a : v > b ? b : v, sm = (t) => {
    t = clamp(t, 0, 1);
    return t * t * (3 - 2 * t);
  }, mix = (a, b, t) => a + (b - a) * t;
  const load = (f) => IM[f] || (IM[f] = (() => {
    const im = new Image();
    im.decoding = "async";
    im.onerror = () => {
      im._bad = 1;
    };
    im.src = DIR + f + ".webp" + VER;
    try {
      window.IMG_GUARD && IMG_GUARD.bump(im);
    } catch (e) {
    }
    return im;
  })()), ok = (im) => !!(im && im.complete && im.naturalWidth);
  const ONE = ["snap", "splash"], TWO = ["bg3", "wo", "eye", "pil", "pilr", "broken"], ready = (two = 1) => ONE.every((f) => ok(load(f))) && (!two || TWO.every((f) => ok(load(f))) && (!window.KUN || KUN.ready()));
  const bg1 = () => {
    const im = window.JCH && JCH.bg || typeof IMG !== "undefined" && IMG.bg_hantan;
    return ok(im) ? im : null;
  };
  const PK = 0.7843, PIL = [{ x: 14, y: 290, s: 0, w: 92, h: 224, r: [57, 78] }, { x: 768, y: 262, s: 96, w: 86, h: 206, r: [35, 74] }, { x: -30, y: 452, s: 186, w: 130, h: 324, r: [77, 108] }, { x: 668, y: 460, s: 320, w: 126, h: 316, r: [54, 106] }];
  const TIE = [{ n: 9.2, w: 20 }, { n: 10.9, w: 20 }, { n: 18.6, w: 25 }, { n: 13.7, w: 25 }];
  const VS = `#version 300 es
in vec2 p;out vec2 s;void main(){s=vec2(mix(-8.,972.,p.x),mix(398.,724.,p.y));gl_Position=vec4(s.x/640.-1.,1.-s.y/360.,0.,1.);}`;
  const FS = `#version 300 es
precision highp float;uniform sampler2D A,B,V;uniform float t,p2,ag,dry,vs,eye,spin;uniform vec4 imp[3];in vec2 s;out vec4 o;
const vec2 C=vec2(300.,553.);const float Y0=300.,F=650.;
vec2 plane(vec2 q){float d=max(24.,q.y-Y0),dc=C.y-Y0;return vec2((q.x-C.x)*dc/d,F*(1.-dc/d));}
vec2 rot(vec2 v,float a){float c=cos(a),n=sin(a);return vec2(c*v.x-n*v.y,n*v.x+c*v.y);}
void w1(inout vec2 g,vec2 v,vec2 d,float k,float w,float a){g+=d*k*a*cos(dot(v,d)*k-t*w);}
// 二阶段石台的崖边（照 R1313 描的）
float edge2(float y){return y<432.?mix(953.,897.,clamp((y-404.)/28.,0.,1.)):y<467.?mix(897.,890.,(y-432.)/35.):y<512.?mix(890.,827.,(y-467.)/45.):y<587.?mix(827.,821.,(y-512.)/75.):y<627.?mix(821.,797.,(y-587.)/40.):mix(797.,790.,clamp((y-627.)/93.,0.,1.));}
// 漩涡：外圈 (520,588)，越往里越往下沉，眼在 (533,617)
const vec2 VC=vec2(520.,588.),VR=vec2(462.,172.);
vec2 whirl(vec2 q){vec2 p=(q-VC)/VR;for(int i=0;i<4;i++){float k=1.-min(1.,length(p));p=(q-VC-vec2(13.,30.)*k*k)/VR;}return p;}
vec3 vx(vec2 v,float a,vec2 dx,vec2 dy){vec2 u=.5+.5*rot(v,a);return (textureGrad(V,clamp(u,.002,.998),dx,dy).rgb-.5)*1.24;}
void main(){vec2 v=plane(s);float far=(s.y-Y0)/260.,sx=604.-(s.y-400.)*.12-max(0.,s.y-500.)*.16,sx2=edge2(s.y),e=smoothstep(0.,70.,mix(sx,sx2,step(.5,p2))-s.x)*smoothstep(403.,428.,s.y);
vec2 g=vec2(0.);w1(g,v,vec2(.92,.38),.030,1.3,2.2);w1(g,v,vec2(-.6,.8),.047,1.7,1.5);w1(g,v,vec2(.2,.98),.071,2.1,.9);w1(g,v,vec2(.78,-.62),.11,2.8,.5);w1(g,v,vec2(-.95,-.3),.17,3.6,.26);g*=1.+ag*1.3;
float hi=0.;vec2 b0=v-plane(vec2(250.,553.));float rb=length(b0*vec2(.72,1.));float rp=sin(rb*.15-t*4.6)*exp(-rb/170.)*smoothstep(46.,86.,rb)*(1.-p2);g+=normalize(b0+.01)*rp*.10;hi+=max(0.,rp)*.16;
for(int i=0;i<3;i++){float ag0=t-imp[i].z;if(imp[i].w<=0.||ag0<0.||ag0>2.6)continue;vec2 d=v-imp[i].xy;float r=length(d),q=(r-ag0*230.)/(16.+ag0*16.),k=exp(-q*q)*exp(-ag0*1.5)*imp[i].w;g+=normalize(d+.01)*k*.34;hi+=k*.55;}
vec2 dp=vec2(g.x,g.y*.36)*46.*far*e;float sl=g.x*.55+g.y*.85,sp=smoothstep(.10,.30,sl)*.20*e*clamp(far,0.,1.2),y1=smoothstep(401.,405.,s.y),al=(1.-smoothstep(-9.,0.,s.x-sx))*y1;vec3 c=vec3(0.);
if(al>.001){c=texture(A,(s+dp)/vec2(1280.,720.)).rgb;c+=vec3(.42,.72,.86)*(sp+hi*e);}
if(p2>.002){vec2 sb=s+dp*.8;vec3 b=texture(B,sb/vec2(1280.,720.)).rgb;vec2 w0=whirl(s+dp*.45);float r=length(w0);vec2 gx=dFdx(w0)*.5,gy=dFdy(w0)*.5;
// 原画的光照（糊掉纹路）不动，水的纹路转：外圈慢、里圈快，越往里越往眼里收。spin 是转过的角度（跟快慢一起积出来的）
vec3 dt=mix(vx(w0*(1.+.03*sin(t*1.1+r*7.)),spin,gx,gy),vx(w0,spin*2.05+.7,gx,gy),smoothstep(.66,.40,r));
vec3 lo=textureLod(B,s/vec2(1280.,720.),4.6).rgb,k=max(lo+(dt*.35+dot(dt,vec3(.32,.42,.26))*vec3(.60,.98,1.16))*(1.42+.3*ag)*smoothstep(.15,.40,r),0.);
float m=smoothstep(1.02,.86,r)*smoothstep(.13,.36,r)*smoothstep(8.,60.,sx2-s.x)*smoothstep(404.,436.,s.y)*smoothstep(0.,.3,vs);b=mix(b,k,m);
b+=(vec3(.10,.42,1.)*exp(-r*r/.10)*.30+vec3(.5,.85,1.)*exp(-r*r/.012)*.45)*(eye-.72);b+=vec3(.42,.72,.9)*(sp*(1.-m)*1.1+hi*e*.8);
float a2=(1.-smoothstep(-14.,2.,s.x-sx2))*y1*p2;c=al>.001?mix(c,b,p2):b;al=max(al*(1.-p2),a2);}
if(dry>.001){float yb=398.+dry*344.+(7.*sin(s.x*.026+t*5.)+4.*sin(s.x*.071-t*7.))*sin(min(1.,dry)*3.1416),k=smoothstep(yb-5.,yb+5.,s.y),fm=exp(-pow((s.y-yb-3.)/(6.+2.5*sin(s.x*.031+t*1.7)),2.))*(.60+.22*sin(s.x*.037+t*2.3)+.16*sin(s.x*.083-t*3.1))+.30*exp(-pow((s.y-yb-19.-5.*sin(s.x*.043-t*2.1))/4.5,2.))*(.5+.5*sin(s.x*.061+t*1.9));c=mix(c,vec3(.80,.94,1.),fm*.75);al*=max(k,fm*.8);}
o=vec4(c,1.)*al;}`;
  let PG = null;
  const NONE = new Float32Array(12);
  function prog() {
    const G = JL.ensure();
    if (!G || G.dead) return null;
    if (PG && PG.G === G) return PG.bad ? null : PG;
    const gl = G.gl, P = PG = { G, gl, tx: {} };
    try {
      const sh = (t, s) => {
        const q = gl.createShader(t);
        gl.shaderSource(q, s);
        gl.compileShader(q);
        if (!gl.getShaderParameter(q, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(q));
        return q;
      };
      const p = gl.createProgram();
      gl.attachShader(p, sh(gl.VERTEX_SHADER, VS));
      gl.attachShader(p, sh(gl.FRAGMENT_SHADER, FS));
      gl.bindAttribLocation(p, 0, "p");
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
      P.p = p;
      P.u = {};
      for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) {
        const a = gl.getActiveUniform(p, i), n = a.name.replace("[0]", "");
        P.u[n] = gl.getUniformLocation(p, n);
      }
      P.va = gl.createVertexArray();
      gl.bindVertexArray(P.va);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
      gl.enableVertexAttribArray(0);
      gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
      gl.bindVertexArray(null);
    } catch (e) {
      console.warn("R1305 water", e);
      P.bad = 1;
      return null;
    }
    return P;
  }
  function tex(P, k, im, pm) {
    const gl = P.gl;
    let t = P.tx[k];
    if (t) return t;
    if (!ok(im)) return P.none || (P.none = (() => {
      const q = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, q);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      return q;
    })());
    t = P.tx[k] = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !!pm);
    gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }
  function water(c, X, t) {
    const P = prog(), im = bg1();
    if (!P || !im) return false;
    const gl = P.gl, G = P.G, u = P.u;
    gl.viewport(0, 0, G.cv.width, G.cv.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.disable(gl.BLEND);
    gl.useProgram(P.p);
    [["A", im, 0], ["B", load("bg3"), 0], ["V", load("wo"), 0]].forEach(([k, m, pm], i) => {
      gl.activeTexture(gl.TEXTURE0 + i);
      gl.bindTexture(gl.TEXTURE_2D, X.p2 > 2e-3 || !i ? tex(P, k, m, pm) : tex(P, "-", null));
      gl.uniform1i(u[k], i);
    });
    gl.uniform1f(u.t, t % 3600);
    gl.uniform1f(u.p2, X.p2);
    gl.uniform1f(u.ag, X.ag);
    gl.uniform1f(u.dry, X.dry);
    gl.uniform1f(u.eye, (1 + 0.22 * Math.sin(t * 2.2)) * (0.35 + 0.65 * X.glow) * (1 + 0.5 * clamp(X.flare || 0, 0, 1.2)));
    gl.uniform1f(u.vs, X.vs);
    {
      const dt = X.sp0 == null ? 0 : clamp(t - X.sp0, 0, 0.1);
      X.sp0 = t;
      X.spin = ((X.spin || 0) + dt * 0.62 * X.vs) % (TAU * 20);
      gl.uniform1f(u.spin, X.spin);
    }
    for (let i = 0; i < 3; i++) {
      const q2 = X.imp[i];
      IP[i * 4] = q2 ? q2[0] : 0;
      IP[i * 4 + 1] = q2 ? q2[1] : 0;
      IP[i * 4 + 2] = q2 ? q2[2] % 3600 : 0;
      IP[i * 4 + 3] = q2 ? q2[3] : 0;
    }
    gl.uniform4fv(u.imp, IP);
    gl.bindVertexArray(P.va);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    gl.bindVertexArray(null);
    gl.enable(gl.BLEND);
    const q = G.cv.width / 1280;
    const w = X.p2 > 2e-3 ? 960 : 616;
    c.drawImage(G.cv, 0, 398 * q, w * q, 322 * q, 0, 398, w, 322);
    return true;
  }
  const IP = new Float32Array(12), plane = (x, y) => {
    const d = Math.max(24, y - 300);
    return [(x - 300) * 260 / d, 650 * (1 - 260 / d)];
  };
  const cell = (c, im, i, n, cols, w, h, sx, sy, x, y, k, a = 1) => {
    if (!ok(im) || i < 0 || i >= n) return;
    const a0 = c.globalAlpha;
    c.globalAlpha = a0 * a;
    c.drawImage(im, sx + i % cols * w, sy + Math.floor(i / cols) * h, w, h, x - w * k / 2, y - h * k / 2, w * k, h * k);
    c.globalAlpha = a0;
  };
  const ring = (c, f, x, y, k, a) => cell(c, load("splash"), Math.floor(f) % 16, 16, 4, 480, 120, 0, 0, x, y, k, a), splash = (c, f, x, y, k, a) => cell(c, load("splash"), Math.floor(f), 16, 6, 320, 232, 0, 480, x, y - 92 * k, k, a), burst = (c, n, f, x, y, k, a) => cell(c, load(n), Math.floor(f), 16, 4, 256, 256, 0, 0, x, y, k, a);
  function make(L) {
    const S = SUO.make(L), X = { S, L, p2: 0, arr: 0, vs: 0, ag: 0, dry: 0, glow: 1, dark: 0, rise: [0, 0, 0, 0], lock: [0, 0, 0, 0], star: [0, 0, 0, 0], tether: 1, snapT: -9, imp: [], fx: [], bits: [], halo: 1, horn: 0, pre: [], mid: [], post: [], t: 0, len: {} }, ease = [];
    X.now = () => performance.now() / 1e3;
    X.to = (k, v, d = 0.5, i) => {
      const o = i == null ? X : X[k], key = i == null ? k : i;
      for (let j = ease.length; j--; ) if (ease[j].o === o && ease[j].key === key) ease.splice(j, 1);
      if (d <= 0) {
        o[key] = v;
        return;
      }
      ease.push({ o, key, a: o[key], v, t0: X.now(), d });
    };
    X.over = (k, i, v, d) => {
      ease.push({ o: X[k], key: i, a: X[k][i], v, t0: X.now(), d, back: 1 });
    };
    const run = (t) => {
      for (let j = ease.length; j--; ) {
        const e = ease[j], u = (t - e.t0) / e.d;
        if (u >= 1) {
          e.o[e.key] = e.v;
          ease.splice(j, 1);
          continue;
        }
        if (u < 0) continue;
        e.o[e.key] = e.back ? mix(e.a, e.v, 1 - Math.pow(1 - u, 3) * Math.cos(u * 5.2)) : mix(e.a, e.v, sm(u));
      }
    };
    X.hit = (x, y, k = 1, big = 0) => {
      const p = plane(x, y);
      X.imp.unshift([p[0], p[1], X.now(), k]);
      X.imp.length = Math.min(3, X.imp.length);
      if (big) X.fx.push({ k: "splash", x, y, s: big, t0: X.now(), d: 16 / 20, fps: 20 });
    };
    X.spark = (n, x, y, s = 1, at) => X.fx.push({ k: n, x, y, s, t0: X.now(), d: 16 / 24, fps: 24, at });
    function link(c, id, A, B, slack, w, glow, to, t, mx = 999) {
      const D = Math.hypot(B[0] - A[0], B[1] - A[1]), q = X.len[id] || (X.len[id] = { D0: D, v: 0, was: 1 });
      q.D0 += (D - q.D0) * 4e-3;
      const Lc = q.D0 * slack;
      let sag = D >= Lc ? 0 : Math.sqrt(3 * D * (Lc - D) / 8);
      if (sag > mx) sag = mx + (sag - mx) * 0.12;
      if (sag < 4 && !q.was) {
        q.was = 1;
        q.v = 7;
        X.pull && X.pull(id);
      } else if (sag > 12) q.was = 0;
      q.v *= 0.94;
      SUO.chain(c, A, B, { w, sag, t, vib: q.v, glow, to });
      return sag;
    }
    const flow = (k, base, amp, sp) => (u) => base + amp * Math.pow(0.5 + 0.5 * Math.sin((u * 2.4 - X.t * sp + k) * TAU), 5);
    const pillar = (c, i, t) => {
      const p = PIL[i], r = X.rise[i], im = load("pil");
      if (r <= 2e-3 || !ok(im)) return;
      const h = p.h * PK, w = p.w * PK, by = p.y + h, up = h * r, cx = p.x + w / 2;
      c.save();
      c.beginPath();
      c.rect(p.x - 40, by - h * 1.4, w + 80, h * 1.4 - 5);
      c.clip();
      c.drawImage(im, p.s, 0, p.w, p.h, p.x, by - up, w, h);
      const g = (0.9 + 0.35 * Math.sin(t * 2.2 + i) + 1.2 * (X.grip || 0) + 0.8 * clamp(X.flare || 0, 0, 1.2)) * X.star[i] * (0.25 + 0.75 * X.glow), rd = load("pilr");
      if (ok(rd)) {
        const a0 = c.globalAlpha;
        {
          const v = g * sm((r - 0.6) / 0.4);
          c.globalAlpha = a0 * Math.min(1, v);
          c.drawImage(rd, p.s, 0, p.w, p.h, p.x, by - up, w, h);
          if (v > 1) {
            c.globalCompositeOperation = "lighter";
            c.globalAlpha = a0 * Math.min(1, (v - 1) * 0.6);
            c.drawImage(rd, p.s, 0, p.w, p.h, p.x, by - up, w, h);
            c.globalCompositeOperation = "source-over";
          }
        }
        c.globalAlpha = a0;
        const G = window.GUANG && GUANG.of(c);
        if (G && g > 0.02) {
          G.save();
          G.beginPath();
          G.rect(p.x - 40, by - h * 1.4, w + 80, h * 1.4 - 5);
          G.clip();
          G.globalAlpha = Math.min(1, 0.8 * g * sm((r - 0.6) / 0.4));
          G.drawImage(rd, p.s, 0, p.w, p.h, p.x, by - up, w, h);
          G.restore();
        }
      }
      c.restore();
      ring(c, t * 12 + i * 5, cx, by - 7, w / 250, 0.8 * sm(r * 2));
    };
    const hang = (i) => {
      const p = PIL[i];
      return [p.x + p.r[0] * PK, p.y + p.r[1] * PK + p.h * PK * (1 - X.rise[i])];
    };
    X.draw = (c, opt = {}) => {
      const t = X.t = X.now();
      run(t);
      L.ag = X.ag * 0.6;
      L.wl = JL.WL + X.dry * 330;
      const im = bg1();
      c.save();
      c.imageSmoothingEnabled = true;
      c.imageSmoothingQuality = "high";
      if (X.p2 > 2e-3 && ok(load("bg3"))) {
        const b = load("bg3"), a0 = c.globalAlpha;
        c.globalAlpha = a0 * X.p2;
        if (opt.wide !== false) c.drawImage(b, -40, -22, 1360, 764);
        c.drawImage(b, 0, 0, 1280, 720);
        c.globalCompositeOperation = "lighter";
        c.globalAlpha = a0 * X.p2 * (0.1 + 0.08 * Math.sin(t * 1.4) + 0.3 * clamp(X.flare || 0, 0, 1.2));
        c.drawImage(b, 0, 0, b.width, b.height * 0.56, 0, 0, 1280, 403);
        c.globalCompositeOperation = "source-over";
        c.globalAlpha = a0;
      }
      if (X.dry > 2e-3 && ok(load("dry"))) {
        c.save();
        c.beginPath();
        c.moveTo(0, 403);
        c.lineTo(603, 403);
        c.lineTo(592, 500);
        c.lineTo(566, 600);
        c.lineTo(531, 720);
        c.lineTo(0, 720);
        c.closePath();
        c.clip();
        c.globalAlpha *= 1 - X.p2;
        c.drawImage(load("dry"), 0, 505 / 918 * 720, 800 / 1632 * 1280, 413 / 918 * 720);
        c.restore();
      }
      water(c, X, t);
      if (X.dark > 3e-3) {
        c.fillStyle = `rgba(3,8,28,${X.dark * (1 - 0.42 * X.p2)})`;
        c.fillRect(-40, -40, 1360, 800);
      }
      if (X.p2 > 0.02 && ok(load("eye"))) {
        const im2 = load("eye"), a0 = c.globalAlpha, k = X.p2 * (0.3 + 0.9 * X.dark + 0.12 * Math.sin(t * 2.2)) * (0.35 + 0.65 * X.glow) * (1 + 0.6 * clamp(X.flare || 0, 0, 1.2));
        c.globalCompositeOperation = "lighter";
        for (let q = k; q > 0.01; q -= 1) {
          c.globalAlpha = a0 * Math.min(1, q);
          c.drawImage(im2, 300, 500, 466, 200);
        }
        c.globalCompositeOperation = "source-over";
        c.globalAlpha = a0;
        const G = window.GUANG && GUANG.of(c);
        if (G) {
          G.save();
          G.globalAlpha = Math.min(1, 0.55 * X.p2 * (0.35 + 0.65 * X.glow));
          G.drawImage(im2, 300, 500, 466, 200);
          G.restore();
        }
      }
      for (const f of X.pre) f(c, t);
      L.dk = clamp(X.dark * 0.85, 0, 0.55);
      L.step();
      S.grip = (X.grip || 0) + 0.25 * X.p2;
      S.step(t);
      if (L.Q && !L.gone && !L.wv && !X.sink) {
        const u = L.tipU || 0, q = L.Q[37], px = clamp(q[0] * JL.K + JL.OX, 46, 560), py = clamp(q[1] * JL.K + JL.OY, 560, 690);
        if (X.tu0 > 0.3 && u <= 0.3) {
          X.hit(px, py, 1.3, 0.8);
          X.slap && X.slap();
        }
        X.tu0 = u;
        if (u < 0.05 && t > (X.rp || 0)) {
          X.rp = t + 1.15;
          X.hit(px, py - 16, 0.42);
        }
      }
      if (X.tether) {
        const A = [104, 90], B = S.hook(-1.75), e = t - X.snapT;
        if (e < 0 || X.snapT < 0) link(c, "old", A, B, 1.07, 24, flow(0, X.tg == null ? 0.5 : X.tg, 0.5, 0.55), 1, t);
        else if (e < 1.5) {
          const a0 = c.globalAlpha, q = e * e;
          c.globalAlpha = a0 * (1 - sm((e - 0.8) / 0.7));
          SUO.chain(c, A, [A[0] + 26 * Math.exp(-e * 2.4) * Math.cos(e * 7), A[1] + 60 + 90 * sm(e * 3)], { w: 24, sag: 0, t });
          SUO.chain(c, B, [B[0] - 30 + 34 * Math.sin(e * 6) * Math.exp(-e * 1.6), B[1] + 40 + 30 * sm(e * 4) + 160 * Math.max(0, e - 0.9) * Math.max(0, e - 0.9)], { w: 24, sag: 0, t });
          c.globalAlpha = a0;
        }
      }
      const tie = (i) => ({ n: TIE[i].n, from: hang(i), w: TIE[i].w, glow: (0.45 + 0.35 * Math.sin(t * 2.6 + i) + 1.2 * (X.grip || 0)) * (0.3 + 0.7 * X.glow), t, a: clamp((X.lock[i] - 0.72) * 4, 0, 1) }), tied = (i) => !L.gone && window.KUN && X.lock[i] > 0.72;
      const chainTo = (i) => {
        if (X.lock[i] <= 0.01 || L.gone || !window.KUN) return;
        const W = tie(i), A = W.from, B = KUN.hook(L, W), D = Math.hypot(B[0] - A[0], B[1] - A[1]), q = X.len[i] || (X.len[i] = { D0: D, was: 1 });
        q.D0 += (D - q.D0) * 6e-3;
        const Lc = q.D0 * 1.03;
        let sag = D >= Lc ? 0 : Math.sqrt(3 * D * (Lc - D) / 8);
        if (sag > 26) sag = 26 + (sag - 26) * 0.15;
        if (sag < 4 && !q.was) {
          q.was = 1;
          X.pull && X.pull(i);
        } else if (sag > 12) q.was = 0;
        const gk = 0.3 + 0.7 * X.glow, at = KUN.link(c, A, B, { w: W.w, sag, t, to: X.lock[i], glow: (u) => (0.25 + 1 * Math.pow(0.5 + 0.5 * Math.sin((u * 2.2 - t * 0.9 + i * 0.3) * TAU), 5) + 0.9 * (X.grip || 0)) * gk });
        const rd = SUO.img("zi");
        if (!ok(rd) || X.lock[i] < 0.9 || !at.len) return;
        const z = W.w * 1.75, gap = 58, n = Math.floor(at.len / gap), sh = t * 26 % gap, a0 = c.globalAlpha, G = window.GUANG && GUANG.of(c);
        c.save();
        for (let j = 0; j <= n; j++) {
          const s02 = j * gap + sh;
          if (s02 < 14 || s02 > at.len - 16) continue;
          const p = at(s02), id = ((j - Math.floor(t * 26 / gap)) % 12 + 12) % 12, e = Math.min(1, (s02 - 14) / 40, (at.len - 16 - s02) / 40), v = e * gk * (0.85 + 0.25 * Math.sin(t * 3 + j * 1.9) + 0.7 * (X.grip || 0));
          c.globalAlpha = a0 * Math.min(1, v);
          c.drawImage(rd, id * 96, 0, 96, 96, p[0] - z / 2, p[1] - z / 2 - W.w * 0.1, z, z);
          if (G) {
            G.globalAlpha = Math.min(1, 0.8 * v);
            G.drawImage(rd, id * 96, 0, 96, 96, p[0] - z / 2, p[1] - z / 2 - W.w * 0.1, z, z);
          }
        }
        c.restore();
        c.globalAlpha = a0;
      };
      for (const i of [0, 1]) pillar(c, i, t);
      for (let i = 0; i < 4; i++) if (tied(i)) KUN.wrap(c, L, tie(i), false);
      for (const i of [0, 1]) chainTo(i);
      for (const f of X.mid) f(c, t);
      if (!X.p2 && !L.gone) ring(c, t * 10, 252, 556 + X.dry * 200, 1.06, 0.75 * (1 - X.dry) * (1 - (X.sea || 0)));
      if (!L.gone) {
        const ra = X.sink ? 1 - sm((t - X.sink - 0.75) / 0.45) : 1, a0 = c.globalAlpha;
        c.globalAlpha = a0 * ra;
        if (ra > 0.01) S.back(c);
        c.globalAlpha = a0;
        L.drawBack(c);
        if (X.halo > 0) S.halo(c, X.halo * ra);
        c.globalAlpha = a0 * ra;
        if (ra > 0.01) S.front(c);
        for (let i = 0; i < 4; i++) if (tied(i)) KUN.wrap(c, L, tie(i), true);
        c.globalAlpha = a0;
      }
      if (X.p2 < 0.5 && X.dry < 0.02 && !L.gone) {
        c.save();
        c.beginPath();
        c.rect(0, 552, 600, 170);
        c.clip();
        ring(c, t * 10, 252, 556, 1.06, 0.75 * (1 - X.p2 * 2) * (1 - (X.sea || 0)));
        c.restore();
      }
      for (const i of [2, 3]) {
        pillar(c, i, t);
        chainTo(i);
      }
      for (let i = X.bits.length; i--; ) {
        const b = X.bits[i], e = t - b.t0;
        if (e > 1.6) {
          X.bits.splice(i, 1);
          continue;
        }
        const bi = load("broken");
        if (!ok(bi)) continue;
        c.save();
        c.globalAlpha *= 1 - sm((e - 1) / 0.6);
        c.translate(b.x + b.vx * e, b.y + b.vy * e + 620 * e * e);
        c.rotate(b.r + b.w * e);
        c.drawImage(bi, b.n * 96, 0, 96, 128, -24 * b.s, -32 * b.s, 48 * b.s, 64 * b.s);
        c.restore();
      }
      for (let i = X.fx.length; i--; ) {
        const f = X.fx[i], e = t - f.t0;
        if (e >= f.d) {
          X.fx.splice(i, 1);
          continue;
        }
        if (e < 0) continue;
        const p = f.at ? f.at() : [f.x, f.y];
        if (f.k === "splash") splash(c, e * f.fps, p[0], p[1], f.s, 1);
        else burst(c, f.k, e * f.fps, p[0], p[1], f.s, 1);
      }
      for (const f of X.post) f(c, t);
      c.restore();
    };
    X.snap = () => {
      X.snapT = X.now();
      S.t = X.t;
      const B = S.hook(-1.75), m = [mix(104, B[0], 0.55), mix(90, B[1], 0.55)];
      X.spark("snap", m[0], m[1], 1.25);
      for (let i = 0; i < 9; i++) X.bits.push({ n: i % 8, x: m[0], y: m[1], vx: -160 + 330 * Math.random(), vy: -340 + 200 * Math.random(), r: Math.random() * 6, w: -9 + 18 * Math.random(), s: 0.7 + 0.5 * Math.random(), t0: X.now() });
      S.snap();
    };
    X.pop = (i) => {
      const p = PIL[i];
      X.over("rise", i, 1, 0.75);
      const x = p.x + p.w * PK / 2, y = p.y + p.h * PK;
      if (x < 590) X.hit(Math.max(20, x), y, 1.2);
      X.fx.push({ k: "splash", x, y: y + 6, s: i < 2 ? 0.8 : 1.15, t0: X.now(), d: 0.8, fps: 20 });
    };
    X.ignite = (i) => X.to("star", 1, 0.42, i);
    X.latch = (i) => {
      X.to("lock", 1, 0.26, i);
      setTimeout(() => {
        X.spark("snap", 0, 0, 0.72, () => window.KUN ? KUN.hook(L, { n: TIE[i].n, from: hang(i), w: TIE[i].w }) : [0, -999]);
        X.grip = 1.35;
        X.to("grip", 0, 0.6);
      }, 220);
    };
    X.second = () => {
      X.p2 = 1;
      X.arr = 1;
      X.vs = 1;
      X.ag = 1;
      X.tether = 0;
      X.rise = [1, 1, 1, 1];
      X.lock = [1, 1, 1, 1];
      X.star = [1, 1, 1, 1];
      S.want = 0.3;
      S.glow = 1.4;
      S.broke = -99;
      S.fly = [];
      X.halo = 1.5;
      L.speed(1.45);
      L.amp = 1.25;
    };
    X.first = () => {
      X.p2 = X.arr = X.vs = X.ag = X.dry = X.dark = 0;
      X.tether = 1;
      X.snapT = -9;
      X.rise = [0, 0, 0, 0];
      X.lock = [0, 0, 0, 0];
      X.star = [0, 0, 0, 0];
      S.want = 0.11;
      S.whole();
      S.zh = 1;
      X.halo = 0.9;
      S.lit = null;
      L.speed(1);
      L.amp = 1;
      ease.length = 0;
    };
    X.lit = 0;
    S.lit = (n, N) => {
      const t = X.t, on = clamp(X.lit * N - n, 0, 1), dim = n % 3 === 0 ? 0.62 + 0.22 * Math.sin(t * 1.7 + n) : 0.1 + 0.5 * Math.pow(Math.max(0, Math.sin(t * 0.8 + n * 2.1)), 14);
      return mix(dim, 1.35 + 0.3 * Math.sin(t * 5 + n * 1.3), on) + (X.flare || 0);
    };
    const f0 = X.first;
    X.first = () => {
      const l = S.lit;
      f0();
      S.lit = l;
      X.lit = 0;
    };
    const s0 = X.second;
    X.second = () => {
      s0();
      X.lit = 1;
    };
    X.first();
    return X;
  }
  window.JCH = { make, TIE, load: (two) => {
    ONE.forEach(load);
    if (two) {
      TWO.forEach(load);
      window.KUN && KUN.load();
    }
  }, ready, PIL, splash, ring, burst, img: load, bg: null, plane, free() {
    for (const f in IM) delete IM[f];
    PG = null;
  } };
})();
