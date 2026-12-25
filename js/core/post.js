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
const fin=new FullScreenQuad(new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{tC:{value:rtB.texture},tD:{value:rtA.depthTexture},uS:{value:V()},uT:{value:0},uV:{value:0},uAs:{value:1},uE:{value:1},uBeam:U.uBeam,uSt:{value:new THREE.Vector4(1e6,0,0,0)},uLit:U.uLit,uNt:{value:0},uRt:{value:V()},uUp:{value:V()},uFw:{value:V()},uCy:{value:0},uCo:{value:0},uWn:{value:new THREE.Vector2(.91,.41)}},vertexShader:QV,fragmentShader:NOISE+`
varying vec2 vU;uniform sampler2D tC,tD;uniform vec4 uSt;uniform vec3 uLit,uRt,uUp,uFw;uniform float uNt,uCy;uniform vec2 uWn;uniform float uCo;uniform vec3 uS;uniform float uT,uV,uAs,uE;uniform vec3 uBeam;
float fb(vec2 p){return vn(p)*.5+vn(p*2.1+3.)*.27+vn(p*4.3+9.)*.15+vn(p*8.7)*.08;}
float murk(float an,float y){return fb(vec2(an*7.-uT*.9,y*9.+uT*.4))*.65+fb(vec2(an*21.-uT*2.2,y*30.))*.35;}
/* the storm: everything upwind of a front that is uSt.x metres off is full of sand */
vec3 storm(vec3 col,float z){vec2 q=vU*2.-1.;vec3 rw=uFw+uRt*q.x+uUp*q.y,d=normalize(rw);vec2 w=uWn;
  float L=z>.999999?1e6:${NEAR.toFixed(2)}*${FAR.toFixed(1)}/(${FAR.toFixed(1)}-z*${(FAR-NEAR).toFixed(2)})*length(rw),al=dot(d.xz,w),D=uSt.x,an=atan(d.x*w.y-d.z*w.x,-al);/* 0 looking into the wind */
  vec3 dust=mix(vec3(.40,.185,.085),vec3(.62,.34,.18),.4)*uLit;
  if(D>0.&&al<-.02){float t=D/-al,y=uCy+d.y*t;/* it leans out over you as it climbs */t=max(D*.35,D-.20*clamp(y,0.,4200.))/-al;y=uCy+d.y*t;if(t<L){vec2 q2=vec2(an,y/max(D,600.)*1.1)*mix(2.6,5.5,smoothstep(0.,4000.,D));vec2 qb=q2+1.1*vec2(fb(q2*.8+3.),fb(q2*.8+11.));/* bent before it is read, so no billow comes out round */float big=smoothstep(.22,.80,vn(qb*1.1+vec2(uT*.012,-uT*.02))),md=smoothstep(.15,.85,vn(qb*2.9+vec2(4.-uT*.02,-uT*.045))),roll=clamp(big*.55+md*.30+fb(q2*3.+vec2(uT*.03,-uT*.05))*.30-.08,0.,1.),lump=fb(q2*5.7+vec2(-uT*.05,uT*.02)),H=(2700.+2100.*fb(vec2(an*2.2,uT*.02)))*(.62+.62*roll);
    float a=(1.-smoothstep(H*.82,H,y))*smoothstep(-.02,-.22,al)*(1.-exp(-(L-t)*.02));vec3 c=dust*(.12+1.25*roll*roll+.45*lump*lump)*(.42+.85*smoothstep(0.,H,y));/* charge in the dust: one cell at a time flares, deep inside */float cell=floor(uT*.7),ha=hs(vec2(cell,3.)),hb=fract(uT*.7),fl=step(.45,ha)*exp(-hb*7.)*(.6+.4*sin(hb*60.));vec2 fp=vec2(an-(hs(vec2(cell,7.))-.5)*2.2,(y/H-.25-.4*hs(vec2(cell,11.)))*.7);
    c+=vec3(1.,.55,.30)*fl*exp(-dot(fp,fp)*38.)*(.25+roll)*.9;col=mix(col,c,a*.97);}}
  float len=max(0.,(D>0.?(al<0.?L-D/-al:0.):min(L,al>0.?-D/al:1e6))-uSt.z*26.),a=1.-exp(-len*mix(.006,.050,uSt.y));
  /* two copies, so the join behind you never shows */
  float n=murk(an,d.y),jn=smoothstep(2.3,3.14159,an);if(jn>0.)n=mix(n,murk(an-6.28318,d.y),jn);vec3 c=dust*(.34+.85*n)*(.72+.4*max(d.y,0.));return mix(col,c,a*min(1.,uSt.y*1.6)*.985);}
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){float z=texture2D(tD,vU).r,far=smoothstep(.9965,.9996,z);
  vec2 u=vU+vec2(sin(vU.y*170.+uT*5.),cos(vU.x*90.+uT*4.))*.0007*far*(1.-smoothstep(.5,.75,vU.y));
  /* speed bends the lens: the edges stretch outward, the centre holds still */
  vec2 c=u-.5;float r2=dot(c,c);u=.5+c*(1.-uV*r2*.17);c=u-.5;r2=dot(c,c);vec2 ca=c*r2*.011;
  vec3 col=vec3(texture2D(tC,u+ca).r,texture2D(tC,u).g,texture2D(tC,u-ca).b);
  if(uV>.02){vec3 b=vec3(0.);for(int i=0;i<8;i++)b+=texture2D(tC,.5+c*(1.-(float(i)+fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5))*.0060*uV*smoothstep(.02,.3,r2))).rgb;col=mix(col,b/8.,.85);}
  if(uSt.x<9e5)col=storm(col,texture2D(tD,u).r);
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
/* sharpness and blur samples for each graphics setting. Auto starts at High and drops when frames run slow */
const GFX={auto:[1.25,22],high:[1.25,22],medium:[.85,12],low:[.6,0]};
let qual=1;function setGfx(){const g=GFX[Opt.gfx]||GFX.auto;qual=min(g[0],devicePixelRatio||1);dof.material.uniforms.uN.value=g[1];resize()}
function resize(){const w=innerWidth,h=innerHeight,W=max(2,floor(w*qual)),H=max(2,floor(h*qual));renderer.setPixelRatio(1);renderer.setSize(W,H,false);rtA.setSize(W,H);rtB.setSize(W,H);bloom.setSize(W,H);dof.material.uniforms.uPx.value.set(1/W,1/H);dof.material.uniforms.uR.value=H/1080*17;Grain.mat.uniforms.uH.value=H;fin.material.uniforms.uAs.value=W/H;camera.aspect=W/H;camera.updateProjectionMatrix()}
addEventListener('resize',resize);
function draw(){sky.position.copy(camera.position);centreTerrain(base);updateFeatures(camera.position);Rock.update(camera.position);drift.uniforms.uC.value.copy(camera.position);drift.uniforms.uWd.value.copy(Wind.uw);drift.uniforms.uS.value=(1+G.speed*1.4)*(1-.97*(P.cave||0))*(Storm.phase==='calm'?.12:1+3.5*Storm.k);const rd=G.state==='ride';drift.uniforms.uV.value.set(rd?sin(Worm.yaw)*Rd.sp:0,rd?cos(Worm.yaw)*Rd.sp:0);drift.uniforms.uH.value=rd?1:0;Dust.mat.uniforms.uF.value=scene.fog.density;
  const big=!['walk','tap'].includes(G.state),ext=big?(G.state==='title'?60:200):24,sc=sun.shadow.camera;if(sc.right!==ext){sc.left=sc.bottom=-ext;sc.right=sc.top=ext;sc.updateProjectionMatrix();/* bias is distance along the sun ray, and at this low sun it slides a shadow 4x as far sideways: keep it tiny on foot */sun.shadow.bias=ext<30?-.00004:-.0006;sun.shadow.normalBias=ext<30?.012:.06}
  const st=ext/256;v2.copy(G.state==='doom'?Dm.p:P.pos);if(G.state==='approach')v2.addScaledVector(Ap.dir,clamp(Ap.d*.5,0,70));v2.set(Math.round(v2.x/st)*st,Math.round(v2.y/st)*st,Math.round(v2.z/st)*st);sun.target.position.copy(v2);sun.position.copy(v2).addScaledVector(SUN,440);
  Scar.render(renderer,P.pos);FarShadow.render(renderer,camera.position);
  renderer.setRenderTarget(rtA);renderer.clear();renderer.render(scene,camera);
  dof.material.uniforms.uF.value=G.focus;dof.material.uniforms.uA.value=G.ap;renderer.setRenderTarget(rtB);dof.render(renderer);
  bloom.render(renderer,null,rtB,0,false);
  v3.copy(camera.position).addScaledVector(SUN,1000).project(camera);camera.getWorldDirection(v1);const FU=fin.material.uniforms;FU.uS.value.set(v3.x*.5+.5,v3.y*.5+.5,ss(.15,.7,v1.dot(SUN))*lerp(1,.35,Day.night)*(Day.y>-.05?ss(-.05,.06,Day.y):1));FU.uE.value=Day.exp;FU.uSt.value.set(Storm.d,Storm.k,Storm.roof,G.state==='dead'?0:Storm.hurt);FU.uCo.value=G.state==='dead'?0:max(Cold.v,.22*Cold.k*(1-(P.cave||0)));FU.uNt.value=Day.night*(1-.8*(P.cave||0));{const h=Math.tan(camera.fov*PI/360),m=camera.matrixWorld;FU.uRt.value.setFromMatrixColumn(m,0).multiplyScalar(h*camera.aspect);FU.uUp.value.setFromMatrixColumn(m,1).multiplyScalar(h);FU.uFw.value.setFromMatrixColumn(m,2).negate();FU.uCy.value=camera.position.y;FU.uWn.value.set(WIND.x,WIND.z)}FU.uT.value=G.t%100;FU.uV.value=Opt.blur*(G.state==='ride'?G.speed*.6+Rd.push*.6:G.state==='fly'?G.speed*G.speed*.75:G.state==='approach'?.25*G.tremor:0);
  renderer.setRenderTarget(null);fin.render(renderer)}
