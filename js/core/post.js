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
const fin=new FullScreenQuad(new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tC:{value:rtB.texture},tS:{value:StormFx.rt.texture},uSz:{value:new THREE.Vector2(1,1)},tD:{value:rtA.depthTexture},uS:{value:V()},uT:{value:0},uV:{value:0},uAs:{value:1},uE:{value:1},uBeam:U.uBeam,uSt:{value:new THREE.Vector4(1e6,0,0,0)},uLit:U.uLit,uNt:{value:0},uRt:{value:V()},uUp:{value:V()},uFw:{value:V()},uCy:{value:0},uCo:{value:0},uWn:{value:new THREE.Vector2(.91,.41)}},vertexShader:QV,fragmentShader:NOISE+`
varying vec2 vU;uniform sampler2D tC,tD;uniform vec4 uSt;uniform vec3 uLit,uRt,uUp,uFw;uniform float uNt,uCy;uniform vec2 uWn;uniform float uCo;uniform vec3 uS;uniform float uT,uV,uAs,uE;uniform vec3 uBeam;
/* the storm is drawn small (world/stormfx.js). Each point here takes it from the nearest of the sixteen around it that are at its own depth, so it does not smear over edges */
uniform sampler2D tS;uniform vec2 uSz;
vec3 storm(vec3 col,vec2 u,float z){vec2 p=u*uSz-.5,b=floor(p),f=p-b;vec4 s=vec4(0.);float w=0.,l=1./(1.0002-z);for(int i=0;i<16;i++){vec2 o=vec2(mod(float(i),4.),floor(float(i)*.25))-1.,q=(b+o+.5)/uSz,e=max(vec2(0.),1.-abs(o-f)/2.05);float g=1./(1.0002-texture2D(tD,q).r),k=(e.x*e.y+.0005)/(.03+abs(g-l)/l);s+=texture2D(tS,q)*k;w+=k;}s/=w;return col*s.a+s.rgb;}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){float z=texture2D(tD,vU).r,far=smoothstep(.9965,.9996,z);
  vec2 u=vU+vec2(sin(vU.y*170.+uT*5.),cos(vU.x*90.+uT*4.))*.0007*far*(1.-smoothstep(.5,.75,vU.y));
  /* speed bends the lens: the edges stretch outward, the centre holds still */
  vec2 c=u-.5;float r2=dot(c,c);u=.5+c*(1.-uV*r2*.17);c=u-.5;r2=dot(c,c);vec2 ca=c*r2*.011;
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
  col=pow(max(col,0.),vec3(1./2.2));col+=(fract(sin(dot(gl_FragCoord.xy+uT*61.,vec2(12.9898,78.233)))*43758.5453)-.5)*.028;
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
const Look={get on(){return Opt.look!=='plain'},size(W,H){const h=min(H,LOOK.lines),w=max(2,floor(W*h/H)),k=this.on;rtC.setSize(k?W:4,k?H:4);rtS.setSize(k?w:4,k?h:4);shrink.material.uniforms.uPx.value.set(1/w,1/h);dream.material.uniforms.uPx.value.set(1/w,1/h)},
  draw(r){if(!this.on){r.setRenderTarget(null);fin.render(r);return}r.setRenderTarget(rtC);fin.render(r);r.setRenderTarget(rtS);shrink.render(r);r.setRenderTarget(null);dream.material.uniforms.uT.value=fin.material.uniforms.uT.value;dream.render(r)}};
/* What each graphics setting means. Whatever is on Auto starts at High. When frames run slow the picture gets softer
   first, and if that is not enough the other parts on Auto come down together, `Auto.lv` steps below High */
const GFX={dof:{high:22,medium:12,low:0},shad:{high:1536,medium:1024,low:512},haze:{high:2.6,medium:3.6,low:5}};
const Auto={lv:0,of(k){const v=Opt[k];return GFX[k][v]??GFX[k][['high','medium','low'][this.lv]]},rest:()=>['shad','dof','haze'].some(k=>Opt[k]==='auto'),
  /* one step down or up; false when there is nothing left to give */
  step(d){if(Opt.res==='auto'){const lo=min(qTop,max(.5,RES.least/Box.h));if(d<0&&qual>lo+.001){qual=max(lo,qual*.82);resize();return true}if(d>0&&!this.lv&&qual<qTop){qual=min(qTop,qual/.82);resize();return true}}
    const l=clamp(this.lv-d,0,2);if(!this.rest()||l===this.lv)return false;this.lv=l;this.put();resize();return true},
  put(){dof.material.uniforms.uN.value=this.of('dof');StormFx.div=this.of('haze');const s=this.of('shad'),S=sun.shadow;if(S.mapSize.x!==s){S.mapSize.set(s,s);S.map?.dispose();S.map=null}}};
/* `qual` is how many lines are drawn for each line of the page. A resolution picked in Settings fixes the lines; Auto starts at the
   screen's own, up to 1.25, and never goes under `least` */
const RES={least:480};
let qual=1,qTop=1;function setGfx(){Auto.lv=0;qual=qTop=min(1.25,devicePixelRatio||1);Auto.put();resize()}
/* the picture fills the window, or keeps the shape picked in Settings with black round it */
const Box={x:0,y:0,h:720,fit(){const[a,b]=String(Opt.ratio).split(':').map(Number),W=innerWidth,H=innerHeight,r=a/b;this.x=this.y=0;if(r>0){if(W/H>r)this.x=floor((W-H*r)/2);else this.y=floor((H-W/r)/2)}
  const e=document.documentElement;if(this.x<2)this.x=0;if(this.y<2)this.y=0;e?.classList?.toggle('boxed',this.x+this.y>0);e?.style?.setProperty('--bx',this.x+'px');e?.style?.setProperty('--by',this.y+'px');return[max(2,W-this.x*2),max(2,H-this.y*2)]}};
function resize(){const[w,h]=Box.fit();Box.h=h;if(+Opt.res)qual=qTop=+Opt.res/h;const W=max(2,floor(w*qual)),H=max(2,floor(h*qual));renderer.setPixelRatio(1);renderer.setSize(W,H,false);rtA.setSize(W,H);rtB.setSize(W,H);StormFx.size(W,H);fin.material.uniforms.uSz.value.set(StormFx.rt.width,StormFx.rt.height);bloom.setSize(W,H);Look.size(W,H);dof.material.uniforms.uPx.value.set(1/W,1/H);dof.material.uniforms.uR.value=H/1080*17;Grain.mat.uniforms.uH.value=H;fin.material.uniforms.uAs.value=W/H;camera.aspect=W/H;camera.updateProjectionMatrix()}
addEventListener('resize',resize);
function draw(){sky.position.copy(camera.position);centreTerrain(base);updateFeatures(camera.position);Rock.update(camera.position);drift.uniforms.uC.value.copy(camera.position);drift.uniforms.uWd.value.copy(Wind.uw);drift.uniforms.uS.value=(1+G.speed*1.4)*(1-.97*(P.cave||0))*((1+3.5*Storm.k)*(1-.88*Storm.lull));const rd=G.state==='ride'||G.state==='pass'&&Pass.slot<9,ry=G.state==='pass'?P.yaw:Worm.yaw;drift.uniforms.uV.value.set(rd?sin(ry)*Rd.sp:0,rd?cos(ry)*Rd.sp:0);drift.uniforms.uH.value=rd?1:0;Dust.mat.uniforms.uF.value=scene.fog.density;
  const big=!['walk','tap'].includes(G.state),ext=big?(G.state==='title'?60:200):24,sc=sun.shadow.camera;if(sc.right!==ext){sc.left=sc.bottom=-ext;sc.right=sc.top=ext;sc.updateProjectionMatrix();/* bias is distance along the sun ray, and at this low sun it slides a shadow 4x as far sideways: keep it tiny on foot */sun.shadow.bias=ext<30?-.00004:-.0006;sun.shadow.normalBias=ext<30?.012:.06}
  const st=ext/256;v2.copy(G.state==='doom'?Dm.p:P.pos);if(G.state==='approach')v2.addScaledVector(Ap.dir,clamp(Ap.d*.5,0,70));v2.set(Math.round(v2.x/st)*st,Math.round(v2.y/st)*st,Math.round(v2.z/st)*st);sun.target.position.copy(v2);sun.position.copy(v2).addScaledVector(SUN,440);
  Scar.render(renderer,P.pos);FarShadow.render(renderer,camera.position);
  renderer.setRenderTarget(rtA);renderer.clear();renderer.render(scene,camera);
  dof.material.uniforms.uF.value=G.focus;dof.material.uniforms.uA.value=G.ap;renderer.setRenderTarget(rtB);dof.render(renderer);
  bloom.render(renderer,null,rtB,0,false);
  v3.copy(camera.position).addScaledVector(SUN,1000).project(camera);camera.getWorldDirection(v1);const FU=fin.material.uniforms;FU.uS.value.set(v3.x*.5+.5,v3.y*.5+.5,ss(.15,.7,v1.dot(SUN))*lerp(1,.35,Day.night)*(Day.y>-.05?ss(-.05,.06,Day.y):1));FU.uE.value=Day.exp;FU.uSt.value.set(Storm.d,Storm.k,Storm.roof,G.state==='dead'?0:Storm.hurt);FU.uCo.value=G.state==='dead'?0:max(Cold.v,.22*Cold.k*(1-(P.cave||0)));FU.uNt.value=Day.night*(1-.8*(P.cave||0));{const h=Math.tan(camera.fov*PI/360),m=camera.matrixWorld;FU.uRt.value.setFromMatrixColumn(m,0).multiplyScalar(h*camera.aspect);FU.uUp.value.setFromMatrixColumn(m,1).multiplyScalar(h);FU.uFw.value.setFromMatrixColumn(m,2).negate();FU.uCy.value=camera.position.y;FU.uWn.value.set(WIND.x,WIND.z)}FU.uT.value=G.t%100;FU.uV.value=Opt.blur*(rd?G.speed*.6+Rd.push*.6:G.state==='fly'||G.state==='pass'?G.speed*G.speed*.75:G.state==='approach'?.25*G.tremor:0);
  if(StormFx.on())StormFx.render(renderer,FU);
  Look.draw(renderer)}
