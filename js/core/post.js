'use strict';

/* ───────────── post: depth of field, bloom, light shafts, grade ───────────── */
const QV='varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}';
const rtA=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,samples:2});rtA.depthTexture=new THREE.DepthTexture(4,4);rtA.depthTexture.type=THREE.UnsignedIntType;
const rtB=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false});
const dof=new FullScreenQuad(new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tC:{value:rtA.texture},tD:{value:rtA.depthTexture},uF:{value:8},uA:{value:1.6},uR:{value:14},uN:{value:22},uPx:{value:new THREE.Vector2}},vertexShader:QV,fragmentShader:`
varying vec2 vU;uniform sampler2D tC,tD;uniform float uF,uA,uR,uN;uniform vec2 uPx;
float lin(vec2 u){float z=texture2D(tD,u).r;return ${NEAR.toFixed(2)}*${FAR.toFixed(1)}/(${FAR.toFixed(1)}-z*${(FAR-NEAR).toFixed(2)});}
float coc(float d){return clamp(abs(1./uF-1./d)*uA,0.,1.)*uR;}
void main(){float cd=lin(vU),cs=coc(cd);vec3 col=clamp(texture2D(tC,vU).rgb,0.,30.);float tot=1.;
  float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453)*.9;
  for(int i=0;i<22;i++){if(float(i)>=uN)break;float r=sqrt((float(i)+.5)/uN)*uR,a=float(i)*2.399963+j;vec2 u=vU+vec2(cos(a),sin(a))*r*uPx;
    float d=lin(u),s=coc(d);if(d>cd)s=min(s,cs*2.);float m=smoothstep(r-.6,r+.6,s);
    col+=mix(col/tot,clamp(texture2D(tC,u).rgb,0.,9.),m);tot+=1.;}
  gl_FragColor=vec4(col/tot,1.);}`}));
const bloom=new UnrealBloomPass(new THREE.Vector2(256,256),.42,.75,1.05);
const fin=new FullScreenQuad(new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tC:{value:rtB.texture},tS:{value:StormFx.rt.texture},uSz:{value:new THREE.Vector2(1,1)},tD:{value:rtA.depthTexture},uS:{value:V()},uT:{value:0},uV:{value:0},uAs:{value:1},uE:{value:1},uBeam:U.uBeam,uSt:{value:new THREE.Vector4(1e6,0,0,0)},uLit:U.uLit,uNt:{value:0},uRt:{value:V()},uUp:{value:V()},uFw:{value:V()},uCy:{value:0},uCo:{value:0},uWn:{value:new THREE.Vector2(.91,.41)},uSn:{value:new THREE.Vector4},uCm:{value:V()},uTw:U.uTw,uTwC:U.uTwC,uMa:{value:Mirage.a},uMb:{value:Mirage.b},uMn:{value:0}},vertexShader:QV,fragmentShader:NOISE+DUNE+WAY+`
uniform vec4 uMa[${MIRAGE.most}],uMb[${MIRAGE.most}];uniform int uMn;uniform vec4 uSn;uniform vec3 uCm;
varying vec2 vU;uniform sampler2D tC,tD;uniform vec4 uSt;uniform vec3 uLit,uRt,uUp,uFw;uniform float uNt,uCy;uniform vec2 uWn;uniform float uCo;uniform vec3 uS;uniform float uT,uV,uAs,uE;uniform vec3 uBeam;
/* the storm is drawn small (world/stormfx.js). Each point here takes it from the nearest of the sixteen around it that are at its own depth, so it does not smear over edges */
uniform sampler2D tS;uniform vec2 uSz;
vec3 storm(vec3 col,vec2 u,float z){vec2 p=u*uSz-.5,b=floor(p),f=p-b;vec4 s=vec4(0.);float w=0.,l=1./(1.0002-z);for(int i=0;i<16;i++){vec2 o=vec2(mod(float(i),4.),floor(float(i)*.25))-1.,q=(b+o+.5)/uSz,e=max(vec2(0.),1.-abs(o-f)/2.05);float g=1./(1.0002-texture2D(tD,q).r),k=(e.x*e.y+.0005)/(.03+abs(g-l)/l);s+=texture2D(tS,q)*k;w+=k;}s/=w;return col*s.a+s.rgb;}
float away(vec2 u){return ${(NEAR*FAR).toFixed(3)}/(${FAR.toFixed(1)}-texture2D(tD,u).r*${(FAR-NEAR).toFixed(2)});}
/* a coil at work: the air under the pack is drawn in towards the middle of the jet, shivers, and ripples run down it. Only what is behind it bends, and
   nobody who stands in front is smeared into it */
vec2 mirage(vec2 u){vec2 o=vec2(0.);for(int i=0;i<${MIRAGE.most};i++){if(i>=uMn)break;vec4 a=uMa[i],b=uMb[i];vec2 A=vec2(uAs,1.),p=(u-a.xy)*A,d=(b.xy-a.xy)*A;float t=clamp(dot(p,d)/max(dot(d,d),1e-6),0.,1.),r=a.z*(1.+1.5*t),l;vec2 q=p-d*t;l=length(q)/r;if(l>=1.)continue;
    float k=a.w*pow(1.-l*l,1.5)*(1.-t*t*.85),D=mix(b.z,b.w,t);/* the figure hangs right in front of it, or right behind: it stays as it is */k*=smoothstep(D+.55,D+1.0,away(u));if(k<.004)continue;
    vec2 s=vec2(dot(q,vec2(d.y,-d.x)/max(length(d),1e-4))/r,t*3.4);vec2 n=vec2(vn(vec2(s.x*3.+7.,s.y*3.2-uT*7.)),vn(vec2(s.x*3.4+31.,s.y*2.8-uT*8.3)))-.5;
    vec2 m=(q*(.42+.20*sin(t*19.-uT*31.))+n*r*.55)*k;/* never fetch the figure itself */vec2 w=m/A;/* the colours come from a little to either side of it: none of them may fetch the figure */if(min(away(u+w),min(away(u+w*1.26),away(u+w*.74)))<D+.55)w*=0.;o+=w;}return o;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){float z=texture2D(tD,vU).r,far=smoothstep(.9965,.9996,z);
  vec2 u=vU+vec2(sin(vU.y*170.+uT*5.),cos(vU.x*90.+uT*4.))*.0007*far*(1.-smoothstep(.5,.75,vU.y));vec2 mi=vec2(0.);if(uMn>0){mi=mirage(vU);u+=mi;}
  /* speed bends the lens: the edges stretch outward, the centre holds still */
  vec2 c=u-.5;float r2=dot(c,c);u=.5+c*(1.-uV*r2*.17);c=u-.5;r2=dot(c,c);vec2 ca=c*r2*.011+mi*.22;
  vec3 col=vec3(texture2D(tC,u+ca).r,texture2D(tC,u).g,texture2D(tC,u-ca).b);
  if(uV>.02){vec3 b=vec3(0.);for(int i=0;i<8;i++)b+=texture2D(tC,.5+c*(1.-(float(i)+fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5))*.0060*uV*smoothstep(.02,.3,r2))).rgb;col=mix(col,b/8.,.85);}
  if(uSt.x<9e5)col=storm(col,u,texture2D(tD,u).r);
  if(uS.z>.01){vec2 d=(uS.xy-vU)/14.;vec2 q=vU+d*fract(sin(dot(gl_FragCoord.xy,vec2(41.3,289.1)))*4758.5);float g=0.,w=1.;
    for(int i=0;i<14;i++){if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.)g+=step(.999998,texture2D(tD,q).r)*w;w*=.92;q+=d;}
    vec2 sd=(vU-uS.xy)*vec2(uAs,1.);col+=mix(vec3(.55),uBeam,1.2)*vec3(1.,.72,.55)*g/14.*uS.z*.5*exp(-dot(sd,sd)*2.2);}
  /* night eyes: in the dark, colour drains toward a cold blue-grey. Lamps, crystals and the Creditor are bright enough to keep theirs */
  if(uNt>.01){float rod=dot(col,vec3(.08,.52,.40)),br=max(col.r,max(col.g,col.b));col=mix(col,rod*vec3(.66,.95,1.28),uNt*.62*(1.-smoothstep(.03,.22,br)));}
  col*=1.22*uE;col=aces(col);col=mix(col,col*col*(3.-2.*col),.28);float l=dot(col,vec3(.3,.59,.11));
  col=mix(col,col*vec3(.86,1.0,1.1),(1.-l)*.35);col=mix(vec3(l),col,1.09);
  col*=1.-smoothstep(.16,.62,r2)*.55; col*=1.-uSt.w*smoothstep(.02,.40,r2+.05*uSt.w)*.9;
  /* frost creeping in from the edges of the mask */if(uCo>.01){vec2 q=vU*vec2(uAs,1.);mat2 m=mat2(.8,.6,-.6,.8);vec2 q1=m*q,q2=m*q1,q3=m*q2;/* ferns of ice: thin ridges, bent by a slower noise */vec2 bn=vec2(vn(q1*5.),vn(q2*5.+7.))*.5;float n=vn(q1*7.+bn)*.6+vn(q3*17.)*.4,rd=pow(1.-abs(vn(q1*23.+bn*9.)*2.-1.),4.)*.6+pow(1.-abs(vn(q3*51.+bn*17.)*2.-1.),5.)*.4,e=smoothstep(.60-.26*uCo,.84-.16*uCo,sqrt(r2)*1.12+(n-.5)*.34);col=mix(col,col*.7+vec3(.34,.46,.54)*(.10+.75*rd),e*.62*uCo);col=mix(col,vec3(dot(col,vec3(.33)))*vec3(.86,1.,1.12),.35*uCo);}
  col=pow(max(col,0.),vec3(1./2.2));
  /* the mask looks through the sand (world/tideway.js): the land turns into its own negative, outward from whoever looked, and the
     tideways stand in it in the blue of the mask's eyes. They glow a little into the air above them, so you see them behind a dune */
  if(uSn.w>.002){vec2 q=u*2.-1.;vec3 r=uFw+uRt*q.x+uUp*q.y;float zz=texture2D(tD,u).r,D=${(NEAR*FAR).toFixed(3)}/(${FAR.toFixed(1)}-zz*${(FAR-NEAR).toFixed(2)});bool sky=zz>.999998;
    vec3 W=uCm+r*D;float R=distance(W.xz,uSn.xy),on=sky||R>2900.?smoothstep(900.,2600.,uSn.z):1.-smoothstep(uSn.z*.93-12.,uSn.z,R);on*=uSn.w;
    float l2=dot(col,vec3(.3,.59,.11));vec3 neg=mix(vec3(1.-l2),1.-col,.34);neg=pow(neg,vec3(1.5))*vec3(.58,.60,.64)+.03;
    float gl=0.,jt=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453),fl=max(length(r.xz),.05);
    for(int i=0;i<20;i++){float s=(float(i)+jt)/20.,t=3200.*s*s/fl;vec3 w=uCm+r*t;float e=wayE(w.xz),h=max(w.y-14.,0.);if(w.y<-40.||distance(w.xz,uSn.xy)>uSn.z)continue;gl+=(1.-smoothstep(28.,48.,e))*exp(-h*.030)*(t<D?1.:.55)*s*(1.-smoothstep(2300.,3100.,t*fl));}
    gl=1.-exp(-gl*.30);vec3 eye=vec3(.498,.941,.863),deep=vec3(.015,.15,.19);
    if(!sky){float e=wayE(W.xz),rg=1.-smoothstep(2500.,3000.,R),/* 41: TIDE.half */in1=1.-smoothstep(39.,43.,e),wd=2.2+D*.005,ln=1.-smoothstep(0.,wd,abs(e-41.));
      /* only the sand itself: whatever stands on it, you and your murrow too, stays in the negative */in1*=1.-smoothstep(.13+D*.003,.30+D*.012,W.y-dune(W.xz));
      /* brighter to the edges, threads along it, and slow waves going out over it */float th=vn(vec2(e*.34+vn(W.xz*.02)*1.5,vn(W.xz*.008)*4.)),wv=.5+.5*sin(R*.045-uT*3.2),v=.10+.34*smoothstep(5.,41.,e)+.30*(1.-l2)*l2*2.+.26*smoothstep(.5,.85,th)+.13*wv*wv*wv;
      neg=mix(neg,mix(deep,eye,clamp(v,0.,1.)),in1*rg*.92);neg+=eye*ln*rg*.55;neg+=eye*exp(-abs(R-uSn.z*.965)/(5.+uSn.z*.02))*.75*step(uSn.z,3100.);}
    neg+=eye*gl*.50;col=mix(col,min(neg,1.),on);}
  col+=(fract(sin(dot(gl_FragCoord.xy+uT*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.028;
  gl_FragColor=vec4(col,1.);}`}));
/* The look: a memory of a place, not a photograph of it. The finished picture is kept whole and laid over a soft copy of
   itself, 460 lines tall. Colour comes from the soft copy, edges from the sharp one. Bright things glow a little into what is
   round them, colours part slightly towards the edges, the grain is as coarse as the soft copy, and it all breathes by less than a
   pixel. It began as what a slow graphics card did to the game by accident. Settings, Video, Look turns it off */
const LOOK={lines:460,edge:.50/* how much of the sharp detail is kept */,glow:.20,part:.0024,grain:.045,sway:1.1};
const rtC=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false}),rtS=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false});
const shrink=new FullScreenQuad(new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tC:{value:rtC.texture},uPx:{value:new THREE.Vector2}},vertexShader:QV,fragmentShader:`varying vec2 vU;uniform sampler2D tC;uniform vec2 uPx;
void main(){vec2 d=uPx*.25;gl_FragColor=vec4((texture2D(tC,vU+d).rgb+texture2D(tC,vU-d).rgb+texture2D(tC,vU+vec2(d.x,-d.y)).rgb+texture2D(tC,vU+vec2(-d.x,d.y)).rgb)*.25,1.);}`}));
const dream=new FullScreenQuad(new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tC:{value:rtC.texture},tS:{value:rtS.texture},uPx:{value:new THREE.Vector2},uT:{value:0}},vertexShader:QV,fragmentShader:NOISE+`varying vec2 vU;uniform sampler2D tC,tS;uniform vec2 uPx;uniform float uT;
vec3 soft(vec2 u){vec2 d=uPx*.42;return(texture2D(tS,u+d).rgb+texture2D(tS,u-d).rgb+texture2D(tS,u+vec2(d.x,-d.y)).rgb+texture2D(tS,u+vec2(-d.x,d.y)).rgb)*.25;}
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
void main(){vec2 c=vU-.5;float r2=dot(c,c);
  vec2 u=vU+(vec2(vn(vec2(vU.y*6.,uT*.40)),vn(vec2(vU.x*6.+17.,uT*.33)))-.5)*uPx*${LOOK.sway.toFixed(2)};
  vec2 ca=c*(${LOOK.part.toFixed(4)}+r2*.0042);vec3 s=vec3(soft(u+ca).r,soft(u).g,soft(u-ca).b),a=texture2D(tC,u).rgb;
  vec3 col=s+(lum(a)-lum(s))*${LOOK.edge.toFixed(2)};
  vec3 h=vec3(0.);for(int i=0;i<12;i++){float f=float(i),q=f*2.399963,r=sqrt((f+.5)/12.)*15.;h+=texture2D(tS,u+vec2(cos(q),sin(q))*r*uPx).rgb;}h/=12.;
  col=mix(col,1.-(1.-col)*(1.-h*h),${LOOK.glow.toFixed(2)});
  /* the grain sits in the middle tones, and changes eighteen times a second */
  vec2 g=vU/uPx+floor(uT*18.)*vec2(17.3,41.7);float n=vn(mod(g,911.))-.5,l=lum(col);col+=n*${LOOK.grain.toFixed(3)}*(.35+2.6*l*(1.-l));
  gl_FragColor=vec4(col,1.);}`}));
/* When a slow card draws fewer lines than the window has, the browser used to stretch the finished picture, look and all, and everything went to
   soup. Now the picture is brought up to the window's own lines here first, with its edges found again, and the look goes on after, at full
   size like on a fast card. `melt` and `shine` are the soft copy and the glow worked out small, where they cost next to nothing.
   A picture that already fills the window never comes this way */
const rtM=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false}),rtG=new THREE.WebGLRenderTarget(4,4,{depthBuffer:false});
const small=(f)=>new FullScreenQuad(new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tS:{value:rtS.texture},uPx:dream.material.uniforms.uPx},vertexShader:QV,fragmentShader:'varying vec2 vU;uniform sampler2D tS;uniform vec2 uPx;void main(){'+f+'}'})),
  melt=small('vec2 d=uPx*.42;gl_FragColor=vec4((texture2D(tS,vU+d).rgb+texture2D(tS,vU-d).rgb+texture2D(tS,vU+vec2(d.x,-d.y)).rgb+texture2D(tS,vU+vec2(-d.x,d.y)).rgb)*.25,1.);'),
  shine=small('vec3 h=vec3(0.);for(int i=0;i<12;i++){float f=float(i),q=f*2.399963,r=sqrt((f+.5)/12.)*15.;h+=texture2D(tS,vU+vec2(cos(q),sin(q))*r*uPx).rgb;}gl_FragColor=vec4(h/12.,1.);');
const lift=new FullScreenQuad(new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tC:{value:rtC.texture},tM:{value:rtM.texture},tG:{value:rtG.texture},uSz:{value:new THREE.Vector2(1,1)},uPx:dream.material.uniforms.uPx,uT:dream.material.uniforms.uT,uK:{value:1},uE:{value:.5},uSh:{value:.5}},vertexShader:QV,fragmentShader:NOISE+`varying vec2 vU;uniform sampler2D tC,tM,tG;uniform vec2 uSz,uPx;uniform float uT,uK,uE,uSh;
float lum(vec3 c){return dot(c,vec3(.3,.59,.11));}
/* Catmull-Rom in five reads, then sharpened, and held between the darkest and the lightest of its neighbours so no edge gets a halo */
vec3 big(vec2 u){vec2 p=u*uSz-.5,b=floor(p)+.5,f=p+.5-b;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,m=(b+w2/w)/uSz,l=(b-1.)/uSz,h=(b+2.)/uSz;
  vec3 s=texture2D(tC,m).rgb*w.x*w.y,A=texture2D(tC,vec2(m.x,l.y)).rgb,B=texture2D(tC,vec2(l.x,m.y)).rgb,C=texture2D(tC,vec2(h.x,m.y)).rgb,D=texture2D(tC,vec2(m.x,h.y)).rgb;
  float k=w.x*w0.y+w0.x*w.y+w3.x*w.y+w.x*w3.y;s=(s+A*w.x*w0.y+B*w0.x*w.y+C*w3.x*w.y+D*w.x*w3.y)/(w.x*w.y+k);
  vec2 q=1./uSz;vec3 n=texture2D(tC,u+vec2(0.,q.y)).rgb,e=texture2D(tC,u+vec2(q.x,0.)).rgb,o=texture2D(tC,u-vec2(0.,q.y)).rgb,t=texture2D(tC,u-vec2(q.x,0.)).rgb;
  vec3 lo=min(s,min(min(n,o),min(e,t))),hi=max(s,max(max(n,o),max(e,t)));return clamp(s+(s-(n+e+o+t)*.25)*uSh,lo,hi);}
void main(){if(uK<.5){gl_FragColor=vec4(big(vU),1.);return;}
  vec2 c=vU-.5;float r2=dot(c,c);
  vec2 u=vU+(vec2(vn(vec2(vU.y*6.,uT*.40)),vn(vec2(vU.x*6.+17.,uT*.33)))-.5)*uPx*${LOOK.sway.toFixed(2)};
  vec2 ca=c*(${LOOK.part.toFixed(4)}+r2*.0042);vec3 s=vec3(texture2D(tM,u+ca).r,texture2D(tM,u).g,texture2D(tM,u-ca).b),h=texture2D(tG,u).rgb;
  vec3 col=s+(lum(big(u))-lum(s))*uE;col=mix(col,1.-(1.-col)*(1.-h*h),${LOOK.glow.toFixed(2)});
  vec2 g=vU/uPx+floor(uT*18.)*vec2(17.3,41.7);float n=vn(mod(g,911.))-.5,l=lum(col);col+=n*${LOOK.grain.toFixed(3)}*(.35+2.6*l*(1.-l));
  gl_FragColor=vec4(col,1.);}`}));
const Look={get on(){return Opt.look!=='plain'},up:false,size(W,H,up){this.up=up;const h=min(H,LOOK.lines),w=max(2,floor(W*h/H)),k=this.on,u=lift.material.uniforms;rtM.setSize(k&&up?w:4,k&&up?h:4);rtG.setSize(k&&up?w>>1:4,k&&up?h>>1:4);u.uSz.value.set(W,H);u.uK.value=k?1:0;
    /* the fewer lines there were, the more of what is left of the edges is kept */const f=1-ss(500,1000,H);u.uE.value=lerp(LOOK.edge,.92,f);u.uSh.value=k?lerp(.35,1.1,f):lerp(.2,.7,f);rtC.setSize(k||up?W:4,k||up?H:4);rtS.setSize(k?w:4,k?h:4);shrink.material.uniforms.uPx.value.set(1/w,1/h);dream.material.uniforms.uPx.value.set(1/w,1/h)},
  draw(r){if(this.up){r.setRenderTarget(rtC);fin.render(r);if(this.on){r.setRenderTarget(rtS);shrink.render(r);r.setRenderTarget(rtM);melt.render(r);r.setRenderTarget(rtG);shine.render(r)}r.setRenderTarget(null);dream.material.uniforms.uT.value=fin.material.uniforms.uT.value;lift.render(r);return}if(!this.on){r.setRenderTarget(null);fin.render(r);return}r.setRenderTarget(rtC);fin.render(r);r.setRenderTarget(rtS);shrink.render(r);r.setRenderTarget(null);dream.material.uniforms.uT.value=fin.material.uniforms.uT.value;dream.render(r)}};
/* What each graphics setting means. Whatever is on Auto starts at High and comes down a ladder when frames run slow. The first rungs take a
   few lines away, then the other parts go to Medium together. Under 800 lines the picture suffers most, so from there on it only goes further
   down when the game is really struggling (`slow`), and never under `least` */
const GFX={dof:{high:22,medium:12,low:0},shad:{high:1536,medium:1024,low:512},haze:{high:2.6,medium:3.6,low:5}};
const RES={good:800,fair:660,least:540};
const Auto={lv:0,n:0,/* Auto never turns the background blur right off */of(k){const v=Opt[k];return GFX[k][v]??(k==='dof'&&this.lv===2?7:GFX[k][['high','medium','low'][this.lv]])},rest:()=>['shad','dof','haze'].some(k=>Opt[k]==='auto'),
  /* [lines, how far the other parts are down] */
  rungs(){const T=qTop*Box.h,f=l=>min(T,l);return[[T,0],[max(f(RES.good),T*.82),0],[f(RES.good),0],[f(RES.good),1],[f(RES.fair),1],[f(RES.fair),2],[f(RES.least),2]]},
  /* seconds a frame may take before it goes down a rung, and has to be under before it goes back up */
  get slow(){return this.n<3?.0215:.030},get quick(){return this.n>3?.0225:.0180},
  get down(){return this.n>0},
  /* one step down or up; false when there is nothing left to give */
  step(d){const L=this.rungs(),R=Opt.res==='auto',E=this.rest();for(let n=this.n-d;n>=0&&n<L.length;n-=d){const q=R?L[n][0]/Box.h:qual,l=E?L[n][1]:this.lv;if(abs(q-qual)<.004&&l===this.lv)continue;this.n=n;const was=this.lv;qual=q;this.lv=l;if(l!==was)this.put();resize();return true}if(d>0)this.n=0;return false},
  put(){dof.material.uniforms.uN.value=this.of('dof');StormFx.div=this.of('haze');const s=this.of('shad'),S=sun.shadow;if(S.mapSize.x!==s){S.mapSize.set(s,s);S.map?.dispose();S.map=null}}};
/* `qual` is how many lines are drawn for each line of the page. A resolution picked in Settings fixes the lines; Auto starts at the
   screen's own, up to 1.25 */
let qual=1,qTop=1;function setGfx(){Auto.lv=Auto.n=0;qual=qTop=min(1.25,devicePixelRatio||1);Auto.put();resize()}
/* the picture fills the window, or keeps the shape picked in Settings with black round it */
const Box={x:0,y:0,h:720,fit(){const[a,b]=String(Opt.ratio).split(':').map(Number),W=innerWidth,H=innerHeight,r=a/b;this.x=this.y=0;if(r>0){if(W/H>r)this.x=floor((W-H*r)/2);else this.y=floor((H-W/r)/2)}
  const e=document.documentElement;if(this.x<2)this.x=0;if(this.y<2)this.y=0;e?.classList?.toggle('boxed',this.x+this.y>0);e?.style?.setProperty('--bx',this.x+'px');e?.style?.setProperty('--by',this.y+'px');return[max(2,W-this.x*2),max(2,H-this.y*2)]}};
function resize(){const[w,h]=Box.fit();Box.h=h;if(+Opt.res)qual=qTop=+Opt.res/h;const W=max(2,floor(w*qual)),H=max(2,floor(h*qual));/* fewer lines than the window shows: the page keeps its own, up to 1080, and `lift` fills them */const full=min(1.25,devicePixelRatio||1,max(qual,1080/h)),up=qual<full*.97;renderer.setPixelRatio(1);renderer.setSize(up?max(2,floor(w*full)):W,up?max(2,floor(h*full)):H,false);rtA.setSize(W,H);rtB.setSize(W,H);StormFx.size(W,H);fin.material.uniforms.uSz.value.set(StormFx.rt.width,StormFx.rt.height);bloom.setSize(W,H);Look.size(W,H,up);dof.material.uniforms.uPx.value.set(1/W,1/H);dof.material.uniforms.uR.value=H/1080*17;Grain.mat.uniforms.uH.value=H;fin.material.uniforms.uAs.value=W/H;camera.aspect=W/H;camera.updateProjectionMatrix()}
addEventListener('resize',resize);
function draw(){sky.position.copy(camera.position);centreTerrain(base);updateFeatures(camera.position);Rock.update(camera.position);drift.uniforms.uC.value.copy(camera.position);drift.uniforms.uWd.value.copy(Wind.uw);drift.uniforms.uS.value=(1+G.speed*1.4)*(1-.97*(P.cave||0))*((1+3.5*Storm.k)*(1-.88*Storm.lull));const rd=G.state==='ride'||G.state==='pass'&&Pass.slot<9,ry=G.state==='pass'?P.yaw:Worm.yaw;drift.uniforms.uV.value.set(rd?sin(ry)*Rd.sp:0,rd?cos(ry)*Rd.sp:0);drift.uniforms.uH.value=rd?1:0;Dust.mat.uniforms.uF.value=scene.fog.density;
  const big=!['walk','tap'].includes(G.state),ext=big?(G.state==='title'?60:200):24,sc=sun.shadow.camera;if(sc.right!==ext){sc.left=sc.bottom=-ext;sc.right=sc.top=ext;sc.updateProjectionMatrix();/* bias is distance along the sun ray, and at this low sun it slides a shadow 4x as far sideways: keep it tiny on foot */sun.shadow.bias=ext<30?-.00004:-.0006;sun.shadow.normalBias=ext<30?.012:.06}
  const st=ext/256;v2.copy(G.state==='doom'?Dm.p:P.pos);if(G.state==='approach')v2.addScaledVector(Ap.dir,clamp(Ap.d*.5,0,70));v2.set(Math.round(v2.x/st)*st,Math.round(v2.y/st)*st,Math.round(v2.z/st)*st);sun.target.position.copy(v2);sun.position.copy(v2).addScaledVector(SUN,440);
  Scar.render(renderer,P.pos);Tide.render(renderer,P.pos);FarShadow.render(renderer,camera.position);
  renderer.setRenderTarget(rtA);renderer.clear();renderer.render(scene,camera);
  dof.material.uniforms.uF.value=G.focus;dof.material.uniforms.uA.value=G.ap;renderer.setRenderTarget(rtB);dof.render(renderer);
  bloom.render(renderer,null,rtB,0,false);
  v3.copy(camera.position).addScaledVector(SUN,1000).project(camera);camera.getWorldDirection(v1);const FU=fin.material.uniforms;FU.uS.value.set(v3.x*.5+.5,v3.y*.5+.5,ss(.15,.7,v1.dot(SUN))*lerp(1,.35,Day.night)*(Day.y>-.05?ss(-.05,.06,Day.y):1));FU.uE.value=Day.exp;FU.uSt.value.set(Storm.d,Storm.k,Storm.roof,G.state==='dead'?0:Storm.hurt);FU.uCo.value=G.state==='dead'?0:max(Cold.v,.22*Cold.k*(1-(P.cave||0)));FU.uNt.value=Day.night*(1-.8*(P.cave||0));{const h=Math.tan(camera.fov*PI/360),m=camera.matrixWorld;FU.uRt.value.setFromMatrixColumn(m,0).multiplyScalar(h*camera.aspect);FU.uUp.value.setFromMatrixColumn(m,1).multiplyScalar(h);FU.uFw.value.setFromMatrixColumn(m,2).negate();FU.uCy.value=camera.position.y;FU.uCm.value.copy(camera.position);Tide.look(FU.uSn.value);FU.uWn.value.set(WIND.x,WIND.z)}FU.uMn.value=Mirage.see();FU.uT.value=G.t%100;FU.uV.value=Opt.blur*(rd?G.speed*.6+Rd.push*.6:G.state==='fly'||G.state==='pass'?G.speed*G.speed*.75:G.state==='approach'?.25*G.tremor:0);
  if(StormFx.on())StormFx.render(renderer,FU);
  Look.draw(renderer)}
