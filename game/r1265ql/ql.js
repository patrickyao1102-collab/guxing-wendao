// ================= R1265 · 青龙（开场第一战）身子怎么动、怎么画 =================
// 作者 12-23：1309 那条龙和雷认可；「非常不流畅」「远不如之前」→ 不再逐格重画，就用那张原画，沿脊柱整条连着弯。
//   · 原画 body.webp（Codex R1051 无光本体）、glow.webp（鳞光 / 鬃光的强弱）、bits.webp（下颌闭 / 张、左边长须）；rig.js = 41 节脊柱和每个点的权重。
//   · 每帧：先算 41 节脊柱在哪（idle 起伏 + 招式的几个架势按曲线叠加），显卡上把网格点跟着走；离脊柱越远的鬃毛晚一点点到，所以会拖、会甩。
//   · 雷全是 Codex R1058 的手绘帧（fx.js），这里只负责贴在嘴上、角上。没有代码画的光圈线条。
// 对外：QL.make() → 一条龙 { t, act(name), draw 三层, mouth, horns }；打法在 fight.js
(function () {
  'use strict';
  const R = window.R1265RIG; if (!R || window.QL) return;
  const DIR = 'r1265ql/', VER = '?v=1', TAU = Math.PI * 2, N = 41, K = .47953, OX = 17.33, OY = 22.67, LAGS = 9, DL = .03;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, sm = t => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); }, mix = (a, b, t) => a + (b - a) * t;
  const P = R.P, ARC = [0]; for (let i = 1; i < N; i++) ARC.push(ARC[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); const SL = ARC[N - 1], SN = ARC.map(a => a / SL);
  const tangs = Q => Q.map((q, i) => { const a = Q[Math.max(0, i - 1)], b = Q[Math.min(N - 1, i + 1)]; return Math.atan2(a[1] - b[1], a[0] - b[0]); });
  const TH0 = tangs(P), NOR = TH0.map(a => [-Math.sin(a), Math.cos(a)]);
  // ---------- 曲线：经过每个关键点、不冲过头（单调三次） ----------
  function curve(...k) {
    const n = k.length / 2, x = [], y = [], h = [], d = [], m = new Array(n).fill(0); for (let i = 0; i < n; i++) { x.push(k[2 * i]); y.push(k[2 * i + 1]); }
    for (let i = 0; i < n - 1; i++) { h.push(x[i + 1] - x[i]); d.push((y[i + 1] - y[i]) / h[i]); }
    for (let i = 1; i < n - 1; i++) if (d[i - 1] * d[i] > 0) { const a = 2 * h[i] + h[i - 1], b = h[i] + 2 * h[i - 1]; m[i] = (a + b) / (a / d[i - 1] + b / d[i]); }
    return t => { if (t <= x[0]) return y[0]; if (t >= x[n - 1]) return y[n - 1]; let i = 0; while (t > x[i + 1]) i++; const u = (t - x[i]) / h[i], v = 1 - u; return y[i] * (1 + 2 * u) * v * v + m[i] * h[i] * u * v * v + y[i + 1] * u * u * (3 - 2 * u) - m[i + 1] * h[i] * u * u * v; };
  }
  // ---------- 几个架势（原图坐标，头在前、尾在后，和 rig 的 41 节一一对应） ----------
  const S = s => s.split(' ').map(p => p.split(',').map(Number)), D = Q => Q.map((q, i) => [q[0] - P[i][0], q[1] - P[i][1]]);
  const SHAPE = {
    back: D(S('1030,345 966,283 890,220 795,188 698,186 612,212 552,266 534,338 560,404 620,450 686,490 732,540 718,594 660,627 576,624 492,599 406,582 324,602 263,653 233,719 257,785 322,836 410,866 496,869 573,845 652,824 731,833 793,875 809,935 777,991 706,1031 615,1048 519,1043 424,1015 328,999 238,1027 180,1091 179,1160 250,1205 356,1207 466,1215')),
    lunge: D(S('1352,462 1286,404 1204,344 1106,300 1002,274 896,262 794,272 706,308 652,366 652,436 698,494 742,546 738,604 680,641 594,642 503,613 414,590 323,603 250,650 212,718 233,790 302,846 394,881 487,887 572,862 660,841 750,849 822,891 844,955 813,1018 739,1061 641,1078 539,1072 436,1042 331,1019 231,1043 168,1107 167,1179 244,1225 357,1225 470,1233')),
    up: D(S('1122,250 1050,203 960,162 862,146 764,154 682,186 622,240 594,312 610,386 668,437 738,480 778,534 758,590 692,623 602,619 512,593 422,572 332,589 264,638 230,708 253,779 321,835 411,868 501,872 581,848 666,828 751,838 816,880 833,940 801,1000 726,1040 631,1055 531,1050 431,1020 331,1000 236,1025 176,1090 176,1160 251,1205 361,1205 471,1215')),
    // 昂首：脖子立起来，头仰着往后收
    rear: D(S('1006,122 928,112 838,116 742,132 656,164 592,214 558,284 556,358 592,424 656,470 722,510 764,558 744,610 682,638 594,630 506,602 418,580 330,598 264,648 230,716 252,786 320,840 410,872 500,876 580,852 664,832 748,841 812,883 829,942 797,1001 722,1041 628,1056 528,1051 429,1021 330,1001 235,1026 175,1091 175,1161 250,1206 360,1206 470,1216')),
    // 往下一点：头从最高处劈下来，下巴压低
    nod: D(S('1246,486 1196,414 1122,346 1030,292 930,256 828,244 730,262 658,312 628,376 654,440 712,490 754,540 742,598 682,632 594,630 504,602 415,581 325,597 256,645 221,714 244,785 313,841 403,875 494,880 576,856 662,835 748,844 816,886 834,946 803,1006 729,1046 633,1062 533,1056 432,1026 330,1005 234,1030 173,1095 173,1166 249,1211 360,1211 471,1221')),
    // 挨打：胸口凹进去，头被带开
    hurt: D(S('1046,250 988,190 906,150 808,146 716,170 640,218 588,284 568,356 588,420 634,462 688,500 722,548 704,600 646,630 562,626 476,598 390,578 306,598 244,650 212,720 236,790 306,844 396,876 486,880 566,856 650,835 734,844 798,886 814,946 782,1004 708,1044 614,1059 515,1053 417,1023 318,1003 224,1028 166,1093 166,1162 242,1207 352,1207 462,1217')),
    // 压低从左扫起：头探到左下
    sweepL: D(S('1010,640 950,566 896,486 836,410 764,350 684,316 612,326 564,378 570,440 624,484 690,520 734,566 722,618 664,646 578,642 490,614 402,592 316,606 250,654 218,722 240,792 310,846 400,880 490,885 571,861 657,840 743,849 808,891 826,950 794,1010 720,1050 625,1065 526,1059 427,1029 328,1008 234,1033 175,1097 175,1167 250,1212 360,1212 471,1222')),
    sweepR: D(S('1420,420 1346,372 1258,328 1158,300 1052,286 946,284 844,300 756,336 696,392 688,458 728,512 768,560 760,616 702,652 616,652 524,624 432,598 340,608 264,654 224,722 244,794 312,850 402,885 494,891 578,866 666,845 754,853 826,895 847,959 815,1022 741,1065 643,1081 541,1075 438,1045 333,1022 232,1046 169,1110 168,1182 246,1228 359,1228 472,1236'))
  };
  // ---------- 待机：一道起伏从脖子走到尾巴，头稳一点 ----------
  const TI = 2.4;
  function idle(t, amp, Q) { const ph = TAU * t / TI; for (let i = 0; i < N; i++) { const s = SN[i], a = (12 + 25 * sm(s / .35) + 9 * sm((s - .6) / .4)) * amp * Math.sin(ph - TAU * SL * s / 1650), hd = (1 - sm(s / .3)) * amp; Q[i][0] = P[i][0] + NOR[i][0] * a + hd * 13 * Math.sin(ph + .6); Q[i][1] = P[i][1] + NOR[i][1] * a + hd * 23 * Math.sin(ph - .4); } return Q; }
  // ---------- 招式：每个架势什么时候上来、什么时候下去。lead>0 尾巴先动（力从尾巴窜上来），<0 头先动、尾巴最后归位 ----------
  const MOVES = {
    beam: { dur: 2.75, amp: curve(0, 1, .3, .25, 2.1, .25, 2.75, 1), jaw: curve(0, 0, .12, 0, .45, .22, .58, .35, .7, 1, 1.5, 1, 1.86, 0), pw: curve(0, .12, .5, .8, .74, 1, 1.5, .9, 2.3, .12), shake: [.74, 1.58],
      s: [['back', curve(0, 0, .16, .25, .42, .92, .56, 1, .66, .3, .72, 0), .054], ['lunge', curve(0, 0, .55, 0, .6, .1, .7, .86, .76, 1.05, .86, 1, 1.58, 1), .09, curve(1.58, 1, 1.7, .38, 1.82, 0), -.16], ['up', curve(1.56, 0, 1.8, .92, 1.92, 1, 2.1, .62, 2.42, .1, 2.7, 0), -.16]] },
    horn: { dur: 2.2, amp: curve(0, 1, .3, .3, 1.6, .3, 2.2, 1), jaw: curve(0, 0, .5, 0, .72, .5, .95, .62, 1.4, .1, 1.6, 0), pw: curve(0, .12, .5, .85, .8, 1, 1.3, .6, 2, .12), shake: [.8, 1.15],
      s: [['rear', curve(0, 0, .2, .3, .5, 1, .66, 1.04, .78, .15, .84, 0), .05], ['nod', curve(.64, 0, .72, .2, .8, 1, .86, 1.08, .96, 1, 1.2, .96), .08, curve(1.2, 1, 1.46, .4, 1.8, 0), -.18]] },
    sky: { dur: 2.9, amp: curve(0, 1, .4, .3, 2.1, .3, 2.9, 1), jaw: curve(0, 0, .3, 0, .62, 1, 1.75, .9, 2.2, 0), pw: curve(0, .12, .6, 1, 1.8, 1, 2.6, .12), shake: [.62, 1.8],
      s: [['back', curve(0, 0, .22, .6, .4, .2, .5, 0), .05], ['rear', curve(.18, 0, .5, .9, .64, 1.18, .8, 1.1, 1.8, 1.12), .07, curve(1.8, 1, 2.1, .5, 2.6, 0), -.16]] },
    sweep: { dur: 2.7, amp: curve(0, 1, .3, .2, 1.7, .2, 2.7, 1), jaw: curve(0, 0, .3, .1, .5, .9, .62, 1, 1.45, 1, 1.85, 0), pw: curve(0, .12, .4, .8, .6, 1, 1.45, .9, 2.3, .12), shake: [.6, 1.42],
      s: [['back', curve(0, 0, .2, .7, .34, .3, .44, 0), .05], ['sweepL', curve(.2, 0, .42, .85, .54, 1, .66, .96, .95, .5, 1.22, .1, 1.36, 0), .06], ['sweepR', curve(.68, 0, .95, .5, 1.22, .95, 1.38, 1.04, 1.5, 1), .02, curve(1.5, 1, 1.85, .45, 2.4, 0), -.16]] },
    hurt: { dur: .85, amp: curve(0, 1, .06, .4, .85, 1), jaw: curve(0, 0, .05, .5, .3, .3, .5, 0), pw: curve(0, .12, .06, .5, .6, .12), s: [['hurt', curve(0, 0, .06, .8, .12, 1.05, .22, .8, .42, .2, .56, -.12, .72, 0), -.05]] },
    roar: { dur: 2.1, amp: curve(0, 1, .3, .4, 1.6, .4, 2.1, 1), jaw: curve(0, 0, .3, 0, .5, 1, 1.45, 1, 1.8, 0), pw: curve(0, .12, .5, 1, 1.4, .9, 2.1, .12), shake: [.5, 1.45],
      s: [['back', curve(0, 0, .24, .9, .38, .5, .5, 0), .05], ['rear', curve(.3, 0, .5, 1.1, .6, 1.2, .72, 1.1, 1.4, 1.1), .06, curve(1.4, 1, 1.7, .4, 2.05, 0), -.14]] }
  };
  // ---------- 整条身子顺着一条路走：头先到，后面一节一节跟过来 ----------
  // enter 从青龙剑里抽出来，绕场半圈，从尾巴那头钻进来盘好；back 真身从右上角外头扑回来；up 冲天而去；soul 整条化成光，流进一颗珠子
  const SWORD = [783, 283], toRaw = p => [(p[0] - OX) / K, (p[1] - OY) / K], TAIL = P.slice().reverse();
  function road(w0, w1) {
    const all = (w0 || []).map(toRaw).concat(TAIL, (w1 || []).map(toRaw)), pts = [];
    for (let i = 0; i < all.length - 1; i++) { const a = all[Math.max(0, i - 1)], b = all[i], c = all[i + 1], d = all[Math.min(all.length - 1, i + 2)]; for (let j = 0; j < 10; j++) { const t = j / 10, f = (p, q, r, s) => .5 * (2 * q + (r - p) * t + (2 * p - 5 * q + 4 * r - s) * t * t + (3 * q - p - 3 * r + s) * t * t * t); pts.push([f(a[0], b[0], c[0], d[0]), f(a[1], b[1], c[1], d[1])]); } } pts.push(all[all.length - 1]);
    const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, L, len: L[L.length - 1], head: L[((w0 || []).length + N - 1) * 10] };
  }
  function along(R0, a) { const { pts, L, len } = R0; if (a <= 0) return pts[0]; if (a >= len) return pts[pts.length - 1]; let lo = 0, hi = L.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (L[m] <= a) lo = m; else hi = m; } const u = (a - L[lo]) / (L[hi] - L[lo]); return [mix(pts[lo][0], pts[hi][0], u), mix(pts[lo][1], pts[hi][1], u)]; }
  // go(e) = 走到第几秒时头在路上多远；sc(a, 路) = 身子在这一点多粗；k(e) = 几成回到平常的样子
  const WAYS = {
    enter: at => { const R0 = road(at || [[-760, 200], [-420, 60], [-40, 10], [380, 14], [760, 30], [1040, 120], [1150, 300], [1090, 500], [900, 640], [660, 690], [430, 650], [300, 618]]); return { R0, dur: 2.7, go: curve(0, 260, .5, R0.len * .2, 1.2, R0.len * .5, 1.9, R0.len * .8, 2.4, R0.len * .985, 2.7, R0.len), sc: () => 1, k: e => sm((e - 2.0) / 1.1) }; },
    back: () => { const R0 = road([[1500, -900], [1420, -420], [1350, -90], [1290, 180], [1180, 400], [1010, 560], [800, 660], [560, 690], [380, 650], [300, 620]]); return { R0, dur: 2.2, go: curve(0, 900, .5, R0.len * .4, 1.3, R0.len * .8, 1.9, R0.len * .985, 2.2, R0.len), sc: () => 1, k: e => sm((e - 1.5) / 1.1) }; },
    surge: () => { const R0 = road([[520, 1500], [360, 1100], [330, 820], [310, 690]]); return { R0, dur: 1.25, go: curve(0, R0.len * .12, .35, R0.len * .45, .8, R0.len * .86, 1.1, R0.len * .985, 1.25, R0.len), sc: () => 1, k: e => sm((e - .85) / .6) }; },
    dive: () => { const R0 = road(null, [[606, 92], [684, 96], [742, 176], [752, 330], [724, 560], [700, 900], [700, 2800]]); return { R0, dur: 1.5, hold: 1, go: curve(0, R0.head, .2, R0.head - 40, .55, R0.head + 640, 1.5, R0.len), sc: () => 1, k: () => 0, wig: 1 }; },
    up: () => { const R0 = road(null, [[590, 170], [640, 90], [660, -20], [650, -200], [650, -900], [650, -1900]]); return { R0, dur: 1.5, hold: 1, go: curve(0, R0.head, .22, R0.head - 60, .5, R0.head + 500, 1.0, R0.head + 3000, 1.5, R0.len), sc: () => 1, k: () => 0, wig: 1 }; },
    soul: at => { const R0 = road(null, [[600, 230], [690, 300], [790, 330], [870, 300], [at[0] - 40, at[1] + 18], at]); return { R0, dur: 2.4, hold: 1, go: curve(0, R0.head, .35, R0.head + 30, 1.1, R0.head + 900, 2.4, R0.len + SL), sc: a => clamp((R0.len - a) / 620, 0, 1), k: () => 0, wig: 1, ghost: curve(0, 0, .5, .35, 1.2, 1, 2.4, 1) }; }
  };

  // ---------- 图 ----------
  const IM = {}, load = f => IM[f] || (IM[f] = (() => { const im = new Image(); im.decoding = 'async'; im.src = DIR + f + '.webp' + VER; try { window.IMG_GUARD && IMG_GUARD.bump(im); } catch (e) {} return im; })()), ok = im => !!(im && im.complete && im.naturalWidth);
  const ready = () => ['body', 'glow', 'bits'].every(f => ok(load(f)));
  // ---------- 显卡 ----------
  const bin = s => { const b = atob(s), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); return a.buffer; };
  const VS1 = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
in vec4 a0,a1,a2,a3,a4;uniform vec4 lo[5],rg[5];uniform sampler2D B;uniform float wt,hair;uniform vec4 view;uniform float ly;out vec2 uv;out float sv,la,sgv;
vec2 bone(int k,int l,vec2 p){vec4 b=texelFetch(B,ivec2(k,l),0),m=texelFetch(B,ivec2(k,10),0);vec2 d=p-texelFetch(B,ivec2(k,9),0).xy;if(m.z<0.)d=2.*dot(d,m.xy)*m.xy-d;return vec2(b.x*d.x-b.y*d.y,b.y*d.x+b.x*d.y)+b.zw;}
void main(){vec4 v0=lo[0]+a0*rg[0],v1=lo[1]+a1*rg[1],w0=lo[2]+a2*rg[2],v3=lo[3]+a3*rg[3],v4=lo[4]+a4*rg[4];uv=v0.xy;sv=v3.w;
float Dd=v3.z,lg=(min(.17*(1.-exp(-Dd/150.)),.2099)+v4.z*.03)/.03;int i=int(lg);float f=lg-float(i);int k[6];float w[6];k[0]=int(v0.z+.5);k[1]=int(v0.w+.5);k[2]=int(v1.x+.5);k[3]=int(v1.y+.5);k[4]=int(v1.z+.5);k[5]=int(v1.w+.5);w[0]=w0.x;w[1]=w0.y;w[2]=w0.z;w[3]=w0.w;w[4]=v3.x;w[5]=v3.y;
int m=0;for(int j=1;j<6;j++)if(w[j]>w[m])m=j;float sg=floor(texelFetch(B,ivec2(k[m],10),0).w/16.);vec2 p=vec2(0.);float s=0.,al=0.;la=0.;for(int j=0;j<6;j++){float q=texelFetch(B,ivec2(k[j],10),0).w,g=floor(q/16.);al+=w[j];if(g!=sg)continue;p+=w[j]*mix(bone(k[j],i,uv),bone(k[j],i+1,uv),f);s+=w[j];la+=w[j]*(abs(q-g*16.-ly)<.5?1.:0.);}p/=s;la=smoothstep(.3,.8,la/al);sgv=sg;
float a=min(21.,.092*Dd)*hair,ph=2.*wt-Dd/40.-sv/190.;p+=v4.xy*a*(sin(ph)+.35*sin(wt*3.-Dd/23.-sv/110.));
float r=distance(uv,vec2(1145.,358.));p+=v4.w*vec2(6.*cos(wt-r/80.),13.*sin(2.*wt-r/62.));
p=p*view.x+view.yz;gl_Position=vec4(p.x/640.-1.,1.-p.y/360.,0.,1.);}`;
  const FS1 = `#version 300 es
precision highp float;uniform sampler2D T,G;uniform float wt,Pw,fade,gh;in vec2 uv;in float sv,la,sgv;out vec4 o;
float cl(float v){return clamp(v,0.,1.);}
void main(){vec2 jx=dFdx(uv),jy=dFdy(uv);float ja=dot(jx,jx),jb=dot(jx,jy),jc=dot(jy,jy),jt=ja+jc,jd=sqrt(max(0.,jt*jt-4.*(ja*jc-jb*jb))),jr=(jt+jd)/max(1e-6,jt-jd);if(abs(sgv-floor(sgv+.5))>.004||jr>90.)discard;vec4 t=texture(T,uv/1254.);vec3 g=texture(G,uv/1254.).rgb;float U=uv.x*.71770,Z=uv.y*.71770,ti=.5+.5*sin(Z*.022+U*.005-wt),lv=Pw*.29+.74,ge=(.35+.67*ti+.25*Pw)*lv,me=(.58+.42*sin(.031*U+wt+.012*Z))*lv;
vec3 c1=mix(vec3(28.,255.,218.),vec3(248.,194.,53.),g.b)/255.,c2=mix(vec3(27.,255.,216.),vec3(255.,206.,80.),g.b)/255.,e=c1*cl(g.r*ge)*.78+c2*cl(g.g)*me*.68;
float q=cl((Pw-.12)/.88);e*=(1.-.42*q*q*(3.-2.*q))*(1.-.45*t.rgb);
vec3 L0=c1*(.25+.95*dot(t.rgb,vec3(.33,.45,.22)))*t.a;
o=vec4(mix(t.rgb+e,L0*1.25+e*1.5,gh),t.a*(1.-.72*gh))*fade*la*(1.-smoothstep(30.,80.,jr));}`;
  const VS2 = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;in vec2 p;uniform sampler2D B;uniform mat3 J;uniform float wt,wh;uniform vec4 view,box;out vec2 uv;
vec2 bone(int l,vec2 q){vec4 b=texelFetch(B,ivec2(1,l),0),m=texelFetch(B,ivec2(1,10),0);vec2 d=q-texelFetch(B,ivec2(1,9),0).xy;if(m.z<0.)d=2.*dot(d,m.xy)*m.xy-d;return vec2(b.x*d.x-b.y*d.y,b.y*d.x+b.x*d.y)+b.zw;}
void main(){uv=(p-box.xy+box.zw)/vec2(${R.size[0]}.,${R.size[1]}.);vec2 q=(J*vec3(p,1.)).xy;float r=distance(p,vec2(1140.,358.)),lg=wh*.10*(1.-exp(-r/220.))/.03;int i=int(lg);vec2 s=mix(bone(i,q),bone(i+1,q),lg-float(i));
float u=clamp((r-20.)/330.,0.,1.),a=wh*17.*u*u*(3.-2.*u);s+=vec2(.5*a*cos(wt-r/90.),a*sin(2.*wt-r/70.));s=s*view.x+view.yz;gl_Position=vec4(s.x/640.-1.,1.-s.y/360.,0.,1.);}`;
  const FS2 = `#version 300 es
precision highp float;uniform sampler2D T;uniform float fade;in vec2 uv;out vec4 o;void main(){o=texture(T,uv)*fade;}`;
  let G = null;
  function gpu() {
    if (G) return G.dead ? null : G; const cv = document.createElement('canvas'); let q = 1.5; try { const real = window.cv && window.cv.width ? window.cv.width / 1280 : 1.5; q = clamp(real, 1, window.R846Memory && R846Memory.mobile ? 1.35 : 2); } catch (e) {}
    cv.width = Math.round(1280 * q); cv.height = Math.round(720 * q); const gl = cv.getContext('webgl2', { premultipliedAlpha: true, alpha: true, antialias: false, depth: false, stencil: false, preserveDrawingBuffer: false }); G = { cv, gl, q, dead: !gl }; if (!gl) return null;
    const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error('QL ' + gl.getShaderInfoLog(o)); return o; };
    const prog = (v, f, at) => { const p = gl.createProgram(); gl.attachShader(p, sh(gl.VERTEX_SHADER, v)); gl.attachShader(p, sh(gl.FRAGMENT_SHADER, f)); at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('QL link ' + gl.getProgramInfoLog(p)); const u = {}; for (let i = 0; i < gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = gl.getUniformLocation(p, a.name); } return { p, u }; };
    try {
      G.A = prog(VS1, FS1, ['a0', 'a1', 'a2', 'a3', 'a4']); G.B = prog(VS2, FS2, ['p']);
      const buf = (t, d) => { const b = gl.createBuffer(); gl.bindBuffer(t, b); gl.bufferData(t, d, gl.STATIC_DRAW); return b; };
      G.va = gl.createVertexArray(); gl.bindVertexArray(G.va); buf(gl.ARRAY_BUFFER, new Uint16Array(bin(R.v))); for (let i = 0; i < 5; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.UNSIGNED_SHORT, true, 40, i * 8); } buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(bin(R.t)));
      const grid = (b, st) => { const [x, y, w, h] = b, nx = Math.ceil(w / st), ny = Math.ceil(h / st), v = [], t = []; for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) v.push(x + w * i / nx, y + h * j / ny); for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i; t.push(a, a + 1, a + nx + 1, a + nx + 1, a + 1, a + nx + 2); } const va = gl.createVertexArray(); gl.bindVertexArray(va); buf(gl.ARRAY_BUFFER, new Float32Array(v)); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); buf(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(t)); return { va, n: t.length }; };
      G.g = { jc: grid(R.box.jc, 200), jo: grid(R.box.jo, 200), wh: grid(R.box.wh, 9) }; gl.bindVertexArray(null);
      G.bt = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, G.bt); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
      const ex = gl.getExtension('EXT_texture_filter_anisotropic'); G.tx = {};
      G.tex = (f, pm) => { if (G.tx[f]) return G.tx[f]; const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, pm); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, load(f)); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); if (ex) gl.texParameterf(gl.TEXTURE_2D, ex.TEXTURE_MAX_ANISOTROPY_EXT, 4); return G.tx[f] = t; };
      G.lo = []; G.rg = []; for (let i = 0; i < 20; i++) { G.lo.push(R.lo[i]); G.rg.push(R.hi[i] - R.lo[i]); }
      cv.addEventListener('webglcontextlost', e => { e.preventDefault(); G = null; });
    } catch (e) { console.warn('R1265', e); G.dead = true; return null; }
    return G;
  }
  function free() { if (!G || !G.gl) { G = null; return; } try { const x = G.gl.getExtension('WEBGL_lose_context'); x && x.loseContext(); } catch (e) {} G = null; for (const f in IM) delete IM[f]; }

  const BT0 = new Float32Array(N * 11 * 4); for (let k = 0; k < N; k++) { BT0[(9 * N + k) * 4] = P[k][0]; BT0[(9 * N + k) * 4 + 1] = P[k][1]; const o = (10 * N + k) * 4; BT0[o] = Math.cos(TH0[k]); BT0[o + 1] = Math.sin(TH0[k]); BT0[o + 2] = 1; BT0[o + 3] = 0; }
  const JN = [-Math.sin(31 * Math.PI / 180), Math.cos(31 * Math.PI / 180)], C0 = [1096, 338];

  // ================= 一条龙 =================
  function make() {
    const BT = Float32Array.from(BT0);   // 每条龙自己的一份骨架
    const L = { t: 0, mv: null, m0: 0, way: null, ghost: 0, fade: 1, scale: 1, dx: 0, dy: 0, zoom: null };
    const now = () => performance.now() / 1000; let base = now(); L.now = () => L.fix != null ? L.fix : now() - base;
    const tmp = Array.from({ length: LAGS + 1 }, () => Array.from({ length: N }, () => [0, 0, 1]));
    L.act = (name, o = {}) => { L.mv = Object.assign({ m: MOVES[name], name }, o); L.m0 = L.now(); return MOVES[name].dur; };
    L.go = (name, at) => { if (at && L.scale !== 1) at = [((at[0] - OX) / K - L.dx - 600) / L.scale + 600, ((at[1] - OY) / K - L.dy - 1215) / L.scale + 1215].map((v, i) => v * K + (i ? OY : OX)); const w = L.way = WAYS[name](at); w.name = name; w.t0 = L.now(); L.mv = null; return w.dur; };
    // ---- 在云里穿 ----
    // 一段 = { L: 第几层, k: 身子多粗, dir: 肚皮朝哪边, p: 屏幕上经过的几个点, h: [进口藏多长, 出口藏多长]（像素，藏在云后面那截不画） }
    // 龙身没有尽头：头和前半截只有一份，中段（第 9–29 节）一截接一截地重复，尾巴从来不画 —— 神龙见首不见尾
    L.jolt = () => { L.jt = L.now(); };
    const M0 = 9, M1 = 29, LM = ARC[M1] - ARC[M0], INST = []; L.INST = INST;
    function seg(s) { const key = s.p.map(toRaw), pts = []; for (let q = 0; q < key.length - 1; q++) { const A = key[Math.max(0, q - 1)], B0 = key[q], C = key[q + 1], D0 = key[Math.min(key.length - 1, q + 2)]; for (let j = 0; j < 14; j++) { const t = j / 14, f = (p, q0, r0, s0) => .5 * (2 * q0 + (r0 - p) * t + (2 * p - 5 * q0 + 4 * r0 - s0) * t * t + (3 * q0 - p - 3 * r0 + s0) * t * t * t); pts.push([f(A[0], B0[0], C[0], D0[0]), f(A[1], B0[1], C[1], D0[1])]); } } pts.push(key[key.length - 1]);
      const Ls = [0]; for (let q = 1; q < pts.length; q++) Ls.push(Ls[q - 1] + Math.hypot(pts[q][0] - pts[q - 1][0], pts[q][1] - pts[q - 1][1])); const len = Ls[Ls.length - 1]; return { L: s.L, k: s.k, dir: s.dir, R0: { pts, L: Ls, len }, u: len / s.k, h0: Math.max(s.h ? s.h[0] : 0, 118 * s.k) / K, h1: Math.max(s.h ? s.h[1] : 0, 118 * s.k) / K }; }
    L.fly = (segs, o = {}) => { const S1 = segs.map(seg), A = [0]; for (const h of S1) A.push(A[A.length - 1] + h.u); L.wv = { t: L.now(), at: 0, v: o.v || 2450, hold: 1, want: 1, S: S1, A, len: o.len || 4300, loop: o.loop !== false }; L.way = null; L.mv = null; };
    L.flyAt = () => { const W = L.wv; if (!W) return 9; const n = W.S.length - 1; return n + (W.at - W.A[n]) / W.S[n].u; };   // 头走到第几段（2.6 = 第三段走了六成）
    L.leave = () => { const W = L.wv; if (W && W.loop) { W.loop = W.only = false; W.len = Math.max(0, W.at - W.A[W.S.length - 1]); W.want = 1; W.v = 2900; } };   // 远处那截身子也抽走
    L.flyDone = () => { const W = L.wv; return !W || !W.loop && W.at - W.len > W.A[W.S.length]; };
    const place = (W, q, out) => { let lo = 0, hi = W.S.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (W.A[m] <= q) lo = m; else hi = m - 1; } const h = W.S[lo], d = (q - W.A[lo]) * h.k, p = along(h.R0, d); out[0] = p[0]; out[1] = p[1]; if (d < 0 || d > h.R0.len) { const e = d < 0 ? [h.R0.pts[0], h.R0.pts[1], d] : [h.R0.pts[h.R0.pts.length - 2], h.R0.pts[h.R0.pts.length - 1], d - h.R0.len], l = Math.hypot(e[1][0] - e[0][0], e[1][1] - e[0][1]) || 1; out[0] += (e[1][0] - e[0][0]) / l * e[2]; out[1] += (e[1][1] - e[0][1]) / l * e[2]; } out[2] = h.k; out[3] = h; out[4] = d; return out; };
    function weaveStep(t) {
      const W = L.wv, dt = Math.min(.1, Math.max(0, t - W.t)), n = W.S.length - 1; W.t = t; W.hold += (W.want - W.hold) * Math.min(1, dt * 4); W.at += dt * W.v * W.hold; const past = W.at - W.A[n + 1]; if (W.loop && past > 700) { W.v += (300 - W.v) * Math.min(1, dt * 2.2); if (past > LM * 2 + ARC[M0]) W.at -= LM; }
if (W.loop && W.at - W.len > W.A[n]) W.only = true; const from = Math.max(0, W.only ? W.A[n] : W.loop ? Math.min(W.at - W.len, W.A[n]) : W.at - W.len), cnt = Math.min(6, Math.max(1, Math.ceil((W.at - ARC[M0] - from) / LM) + 1)); INST.length = 0; const jx = t - (L.jt || -9), B1 = [], C1 = [];
      for (let j = 0; j < cnt; j++) { const bt = (L._bt || (L._bt = []))[j] || (L._bt[j] = Float32Array.from(BT)), on = [0, 0, 0]; let any = 0;
        for (let l = 0; l < LAGS; l++) { const Q = tmp[l], u = W.at - l * DL * W.v * W.hold - j * LM; for (let i = 0; i < N; i++) { const o = Q[i], r = place(W, u - ARC[i], o), q = u - ARC[i], h = r[3], w = Math.sin((t - l * DL) * 4.6 + q / 230) * 15 * h.k + (jx > 0 && jx < 1 ? 40 * h.k * Math.exp(-5 * jx) * Math.sin(jx * 30 - ARC[i] / 260) : 0), b = along(h.R0, r[4] - 20), c = along(h.R0, r[4] + 20), g = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1; o[0] -= (c[1] - b[1]) / g * w; o[1] += (c[0] - b[0]) / g * w;
              if (!l) { const hid = q < from || r[4] < h.h0 || r[4] > h.R0.len - h.h1 || i > M1 + 1 || j && i < M0 - 1, m = (10 * N + i) * 4; bt[m] = BT[m]; bt[m + 1] = BT[m + 1]; bt[m + 2] = h.dir; bt[m + 3] = W.S.indexOf(h) * 16 + (hid ? 15 : h.L); if (!hid) { on[h.L] = 1; any = 1; } } }
          const a = tangs(Q); for (let i = 0; i < N; i++) { const d = a[i] - TH0[i], s = Q[i][2], o = (l * N + i) * 4; bt[o] = Math.cos(d) * s; bt[o + 1] = Math.sin(d) * s; bt[o + 2] = Q[i][0]; bt[o + 3] = Q[i][1]; } }
        if (any) INST.push({ bt, on }); if (!j) { for (let i = 0; i < LAGS * N * 4; i++) BT[i] = bt[i]; L.Q = tmp[0].map(q => [q[0], q[1]]); } }
      // 头和龙身进出云的地方（给云里的雷光、炸开的云用）
      const hq = place(W, W.at, [0, 0]); { const z = place(W, from, [0, 0]); L.rump = W.only || from <= 0 || z[4] < z[3].h0 || z[4] > z[3].R0.len - z[3].h1 ? null : { x: z[0] * K + OX, y: z[1] * K + OY, k: z[3].k, L: z[3].L }; } L.nose = { x: hq[0] * K + OX, y: hq[1] * K + OY, k: hq[3].k, L: hq[3].L, i: W.S.indexOf(hq[3]), in: hq[4] < hq[3].h0 || hq[4] > hq[3].R0.len - hq[3].h1 };
    }
    // t 时刻 41 节脊柱在哪
    function spine(t, Q) {
      const M = L.mv && L.mv.m, x = M ? t - L.m0 : 0, on = M && x > -.3; idle(t, on ? M.amp(x) : 1, Q);
      if (on) { let rc = 0; if (M.shake && x > M.shake[0] && x < M.shake[1]) { const d = M.shake[1] - M.shake[0], q = (x - M.shake[0]) / d; rc = sm(q / .08) * sm((1 - q) / .1) * (.085 * (.5 - .5 * Math.cos(TAU * 5.2 * (x - M.shake[0]))) + .02 * Math.sin(TAU * 13 * x)); }
        for (const [n, f, ld, g, lg] of M.s) { const S0 = SHAPE[n]; for (let i = 0; i < N; i++) { const s = SN[i]; let w = f(x + ld * s); if (g) w *= g(x + lg * s); if (rc && w > .3) w -= rc * (1 - s * .6); if (w) { Q[i][0] += S0[i][0] * w; Q[i][1] += S0[i][1] * w; } } } }
      for (let i = 0; i < N; i++) Q[i][2] = 1;
      const w = L.way; if (w) { const e = t - w.t0; if (e < w.dur + .5 || w.hold) { const u = w.go(e), k = w.k(e); for (let i = 0; i < N; i++) { const a = u - ARC[i], p = along(w.R0, a); Q[i][0] = mix(p[0], Q[i][0], k); Q[i][1] = mix(p[1], Q[i][1], k); Q[i][2] = mix(w.sc(a), 1, k); if (a > 0 && k < 1) { const g = 26 * (1 - k) * (w.wig ? sm(e / .8) : sm(a / 500)) * Math.sin(e * 9 - ARC[i] / 170), b = along(w.R0, a - 30), c = along(w.R0, a + 30), l = Math.hypot(c[0] - b[0], c[1] - b[1]) || 1; Q[i][0] -= (c[1] - b[1]) / l * g; Q[i][1] += (c[0] - b[0]) / l * g; } } } }
      if (L.scale !== 1 || L.dx || L.dy) for (let i = 0; i < N; i++) { Q[i][0] = (Q[i][0] - 600) * L.scale + 600 + L.dx; Q[i][1] = (Q[i][1] - 1215) * L.scale + 1215 + L.dy; Q[i][2] *= L.scale; }
      return Q;
    }
    let H = [1, 0, 0, 0];
    const pt = (x, y) => { const dx = x - P[1][0], dy = y - P[1][1]; return [(H[0] * dx - H[1] * dy + H[2]) * K + OX, (H[1] * dx + H[0] * dy + H[3]) * K + OY]; };
    L.jaw = 0; L.pw = .12;
    L.step = () => {   // 算这一帧
      const t = L.t = L.now(); if (L.mv && t - L.m0 > L.mv.m.dur + .35) L.mv = null; const M = L.mv && L.mv.m, x = M ? t - L.m0 : 0;
      L.jaw = M ? M.jaw(x) + (M.shake && x > M.shake[0] && x < M.shake[1] ? .05 * Math.sin(TAU * 9 * x) : 0) : 0; L.pw = Math.max(L.pw0 || .12, M ? M.pw(x) : .12); if (L.way && !L.way.hold && t - L.way.t0 > L.way.dur + .5) L.way = null; if (L.way) { const e = t - L.way.t0; L.pw = Math.max(L.pw, L.way.hold ? sm(e / .4) : 1 - sm((e - 1.6) / 1.4)); L.ghost = L.way.ghost ? L.way.ghost(e) : 0; } else L.ghost = 0;
      if (L.wv) { L.pw = Math.max(L.pw, .3, 1 - (t - (L.jt || -9)) * 1.6); weaveStep(t); L.wt = TAU * t / TI; return; }
      INST.length = 0; for (let k = 0; k < N; k++) { const o = (10 * N + k) * 4; BT[o + 2] = 1; BT[o + 3] = k > (L.tailOff || 99) ? 15 : 0; }
      for (let l = 0; l < LAGS; l++) { const Q = spine(t - l * DL, tmp[l]), a = tangs(Q); for (let i = 0; i < N; i++) { const d = a[i] - TH0[i], s = Q[i][2], o = (l * N + i) * 4; BT[o] = Math.cos(d) * s; BT[o + 1] = Math.sin(d) * s; BT[o + 2] = Q[i][0]; BT[o + 3] = Q[i][1]; } }
      H = [BT[4], BT[5], BT[6], BT[7]]; L.mouth = pt(1106, 356 + 34 * L.jaw); { const h = (k, x, y) => { const o = k * 4, dx = x - P[k][0], dy = y - P[k][1]; return [(BT[o] * dx - BT[o + 1] * dy + BT[o + 2]) * K + OX, (BT[o + 1] * dx + BT[o] * dy + BT[o + 3]) * K + OY]; }; L.horns = [h(4, 560, 40), h(2, 838, 48)]; } L.head = pt(P[1][0], P[1][1]); L.chest = [tmp[0][11][0] * K + OX, tmp[0][11][1] * K + OY]; L.Q = tmp[0]; L.wt = TAU * t / TI;
    };
    L.render = (ly = 0, bt = BT) => {
      const g = gpu(); if (!g || !ready()) return null; const { gl } = g, wt = L.wt % (TAU * 60);
      gl.viewport(0, 0, g.cv.width, g.cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.disable(gl.CULL_FACE);
      const T = g.tex('body', true), GL = g.tex('glow', false), BI = g.tex('bits', true);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, g.bt); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, N, 11, 0, gl.RGBA, gl.FLOAT, bt);
      let u = g.A.u; gl.useProgram(g.A.p); gl.uniform1i(u.B, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, T); gl.uniform1i(u.T, 1); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, GL); gl.uniform1i(u.G, 2);
      gl.uniform4fv(u.lo, g.lo); gl.uniform4fv(u.rg, g.rg); gl.uniform1f(u.wt, wt); gl.uniform1f(u.hair, 1); gl.uniform4f(u.view, K, OX, OY, 0); gl.uniform1f(u.Pw, L.pw); gl.uniform1f(u.fade, L.fade); gl.uniform1f(u.gh, L.ghost); gl.uniform1f(u.ly, ly); gl.bindVertexArray(g.va); gl.drawElements(gl.TRIANGLES, R.nt * 3, gl.UNSIGNED_SHORT, 0);
      const head = L.fade * (Math.abs(bt[(10 * N + 1) * 4 + 3] % 16 - ly) < .5 ? 1 : 0); if (!head) { gl.bindVertexArray(null); return g.cv; }
      u = g.B.u; gl.useProgram(g.B.p); gl.uniform1i(u.B, 0); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, BI); gl.uniform1i(u.T, 1); gl.uniform1f(u.wt, wt); gl.uniform4f(u.view, K, OX, OY, 0); gl.uniform1f(u.fade, head * (1 - .8 * L.ghost));
      const bit = (n, J, wh) => { gl.uniformMatrix3fv(u.J, false, J); gl.uniform1f(u.wh, wh); gl.uniform4f(u.box, R.box[n][0], R.box[n][1], R.pos[n][0], R.pos[n][1]); gl.bindVertexArray(g.g[n].va); gl.drawElements(gl.TRIANGLES, g.g[n].n, gl.UNSIGNED_SHORT, 0); }, I = [1, 0, 0, 0, 1, 0, 0, 0, 1];
      if (L.jaw <= .02) bit('jc', I, 0); bit('wh', I, 1);
      if (L.jaw > .02) { const o = L.jaw * .9 - 1, a = 1 + o * JN[0] * JN[0], b = o * JN[0] * JN[1], d = 1 + o * JN[1] * JN[1]; bit('jo', [a, b, 0, b, d, 0, C0[0] - a * C0[0] - b * C0[1], C0[1] - b * C0[0] - d * C0[1], 1], 0); }
      gl.bindVertexArray(null); return g.cv;
    };
    // ---- 身后的光、龙、鬃上飘的光丝 ----
    const sml = document.createElement('canvas'), s2 = document.createElement('canvas'); sml.width = 160; sml.height = 90; s2.width = 64; s2.height = 36;
    L.drawBack = c => {
      L.step(); const im = L.render(); if (!im) return false; const a0 = c.globalAlpha, FX = window.QLFX; c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high';
      if (FX && !L.noFloor) FX.loop(c, 'floor', L.t, (.42 + .36 * L.pw) * L.fade, 2.4);
      const g = sml.getContext('2d'), h = s2.getContext('2d'); g.globalCompositeOperation = 'copy'; g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, 160, 90); g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgb(9,233,199)'; g.fillRect(0, 0, 160, 90); h.globalCompositeOperation = 'copy'; h.imageSmoothingQuality = 'high'; h.drawImage(sml, 0, 0, 64, 36);
      c.globalCompositeOperation = 'screen'; c.globalAlpha = a0 * (.72 + .51 * L.pw) * .5; c.drawImage(s2, 0, 0, 1280, 720); c.globalCompositeOperation = 'source-over'; c.globalAlpha = a0; c.drawImage(im, 0, 0, 1280, 720);
      const w = ok(load('wisp')) && IM.wisp; if (w && (!L.way || L.way.k(L.t - L.way.t0) > .4)) { const s1 = Math.sin(L.wt), put = (i, k, dx, dy, z, an, op) => { const q = L.Q[k], S = L.scale, x = (q[0] + dx * S) * K + OX, y = (q[1] + dy * S) * K + OY, e = z * S / 443; c.save(); c.translate(x, y); c.rotate(an * Math.PI / 180); c.scale(e, e); c.globalAlpha = a0 * op * L.fade; c.globalCompositeOperation = 'lighter'; c.drawImage(w, (i & 1) * 443, (i >> 1) * 221, 443, 221, -.84 * 443, -.48 * 221, 443, 221); c.restore(); };
        put(2, 2, -4, 2, 517, 13 + 3 * s1, (.4 + .3 * L.pw) * .62); put(0, 4, -28, -85, 427, 4 + 3 * s1, (.3 + .18 * L.pw) * .62); put(3, 32, 10, -31, 313, 8 + 6 * s1, (.5 + .22 * L.pw) * .62); put(1, 16, -8, -45, 277, -18 + 5 * Math.cos(L.wt), .27); }
      c.restore(); return true;
    };
    L.drawLayer = (c, ly) => { if (L.wv) { for (let j = INST.length - 1; j >= 0; j--) if (INST[j].on[ly]) one(c, ly, INST[j].bt); } else one(c, ly, BT); };
    const one = (c, ly, bt) => { const im = L.render(ly, bt); if (!im) return; const a0 = c.globalAlpha; c.save(); c.imageSmoothingEnabled = true; c.imageSmoothingQuality = 'high'; const g = sml.getContext('2d'), h = s2.getContext('2d'); g.globalCompositeOperation = 'copy'; g.imageSmoothingQuality = 'high'; g.drawImage(im, 0, 0, 160, 90); g.globalCompositeOperation = 'source-in'; g.fillStyle = 'rgb(9,233,199)'; g.fillRect(0, 0, 160, 90); h.globalCompositeOperation = 'copy'; h.imageSmoothingQuality = 'high'; h.drawImage(sml, 0, 0, 64, 36);
      c.globalCompositeOperation = 'screen'; c.globalAlpha = a0 * (.72 + .51 * L.pw) * .5; c.drawImage(s2, 0, 0, 1280, 720); c.globalCompositeOperation = 'source-over'; c.globalAlpha = a0; c.drawImage(im, 0, 0, 1280, 720); c.restore(); };
    L.drawFront = c => { if (window.QLFX) QLFX.loop(c, 'dust', L.t, .5 * L.fade, 2.4); };
    return L;
  }
  window.QL = { make, MOVES, SWORD, curve, sm, ready, free, load: () => { ['body', 'glow', 'bits', 'wisp'].forEach(load); }, get gpu() { return G; }, K, OX, OY, spineToScreen: p => [p[0] * K + OX, p[1] * K + OY] };
})();
