'use strict';
/* ───────────── the sandstorm, drawn as a real volume ─────────────
   A bank of dust two kilometres high with a front that bulges, leans out over you and rolls. For every point of the picture
   a ray walks through it and adds up what it meets, and each step asks how much dust is between it and the sun, so the
   billows have lit sides and dark ones and near ones slide across far ones. The same dust is there when the front has gone
   over you: sheets of it run past at head height. Drawn small and spread out again in post.js, only while there is a storm. */
const StormFx=(()=>{
  /* two layers of noise packed side by side, so one look-up gives a point between them: noise in depth for the price of flat */
  const N=256,a=new Uint8Array(N*N),b=new Uint8Array(N*N*4);let s=77;for(let i=0;i<a.length;i++){s=(s*1103515245+12345)&0x7fffffff;a[i]=(s>>12)&255}
  for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=(y*N+x)*4;b[k]=a[y*N+x];b[k+1]=a[((y+17)&255)*N+((x+37)&255)];b[k+3]=255}
  const tx=new THREE.DataTexture(b,N,N,THREE.RGBAFormat);tx.wrapS=tx.wrapT=THREE.RepeatWrapping;tx.minFilter=tx.magFilter=THREE.LinearFilter;tx.needsUpdate=true;
  const rt=new THREE.WebGLRenderTarget(4,4,{type:THREE.HalfFloatType,depthBuffer:false});
  const uni={tD:{value:null},tN:{value:tx},uSt:{value:new THREE.Vector4},uLit:U.uLit,uSun:{value:SUN},uRt:{value:V()},uUp:{value:V()},uFw:{value:V()},uCy:{value:0},uGy:{value:0},uLat:{value:0},uT:{value:0},uWn:{value:new THREE.Vector2(1,0)},uIn:{value:0}};
  const q=new FullScreenQuad(new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:uni,vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`
varying vec2 vU;uniform sampler2D tD,tN;uniform vec4 uSt;uniform vec3 uLit,uSun,uRt,uUp,uFw;uniform float uCy,uGy,uLat,uT,uIn;uniform vec2 uWn;
float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 u=(i.xy+vec2(37.,17.)*i.z+f.xy+.5)/256.;vec2 r=texture2D(tN,u).xy;return mix(r.x,r.y,f.z);}
/* each finer layer is turned against the last, so no grid shows through. Cut into round heads like a cauliflower: high in the middle, sharp in the creases */
const mat3 M3=mat3(.00,.80,.60,-.80,.36,-.48,-.60,-.48,.64);
float head(vec3 p){float n=n3(p);return 1.-pow(abs(n*2.-1.),1.4);}
/* q: metres into the storm, l: metres along the front, y: metres up */
float dens(vec3 p,float fine){float y=max(p.y,0.);vec3 r=vec3(p.x+uT*6.,p.y-uT*9.,p.z);
  vec3 a=M3*r;float b0=n3(a/760.),b1=head(a/330.+4.),e=p.x+.22*min(y,1700.)-330.+b0*420.+b1*170.;vec3 b=M3*(a+b0*90.);float b2=head(b/120.+9.);e+=b2*80.;
  if(fine>.5){vec3 c=M3*(b+b2*20.);e+=head(c/46.)*34.;e+=n3(M3*c/17.)*17.;}
  float H=1350.+1300.*n3(vec3(p.z/1100.,uT*.008,2.))+260.*b1;H*=mix(.03,1.,uIn*uIn*(3.-2.*uIn));/* it stands up over the horizon */
  return smoothstep(0.,120.,e)*(1.-smoothstep(H*.70,H,y));}
/* close to, it comes in sheets, long down the wind and thin across it, thickest at the ground */
float near(vec3 p){float h=max(0.,p.y),w=p.x+uT*31.;float a=n3(vec3(w/34.,h/4.2-uT*.35,p.z/9.)),b=n3(vec3(w/13.+5.,h/1.9,p.z/3.6)),c=n3(vec3(w/90.,h/26.,p.z/40.+uT*.2));
  return pow(smoothstep(.34,.86,a*.44+b*.36+c*.40),1.6)*(.6+1.1*exp(-h/6.));}
void main(){float z=texture2D(tD,vU).r;vec2 k=vU*2.-1.;vec3 rw=uFw+uRt*k.x+uUp*k.y,d=normalize(rw);
  float L=z>.999999?9000.:${NEAR.toFixed(2)}*${FAR.toFixed(1)}/(${FAR.toFixed(1)}-z*${(FAR-NEAR).toFixed(2)})*length(rw),D=uSt.x,up=-dot(d.xz,uWn),la=dot(d.xz,vec2(uWn.y,-uWn.x)),j=.15+.7*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  vec3 dir=vec3(up,d.y,la),o=vec3(-D,uCy-uGy,uLat),S=vec3(-dot(uSun.xz,uWn),max(uSun.y,.10),dot(uSun.xz,vec2(uWn.y,-uWn.x)));S=normalize(S);
  vec3 dust=vec3(.375,.172,.082)*uLit,lit=vec3(1.35,1.02,.76),C=vec3(0.);float T=1.,g=pow(max(dot(dir,S),0.),5.);
  /* what is around you */
  float K=uSt.y;
  if(K>.01){float t0=uSt.z*26.,t1=min(L,190.);float pt=t0;for(int i=0;i<20;i++){float u=(float(i)+j)/20.,t=t0+u*u*(t1-t0);if(t>=t1||T<.02)break;float dt=max(.05,t-pt);pt=t;vec3 p=o+dir*t;float n=near(p),w=p.x+uT*31.,m=smoothstep(.30,.68,n3(vec3(w/120.+3.,p.y/15.-uT*.5+w/90.,p.z/26.))*.7+n3(vec3(w/38.,p.y/5.-uT*.8+w/40.,p.z/9.+9.))*.3),e=K*(.008+.13*n*(.25+m));/* light and dark bands streaming by */
      float sh=near(p+S*7.);vec3 c=dust*((.10+.45*clamp(p.y/40.,0.,1.))*(.45+.9*m)+lit*(.75+1.6*g)*exp(-sh*3.4)*(.45+.55*clamp(p.y/25.,0.,1.)))*(.22+1.7*m);float q=1.-exp(-e*dt);C+=T*q*c;T*=1.-q;}
    if(pt<t1){float q=1.-exp(-K*.045*(t1-pt));C+=T*q*dust*(.62+.25*max(d.y,0.)+.7*g);T*=1.-q;}}
  /* the bank itself. Once it is over you it thins into what is around you, slowly */
  float bk=smoothstep(0.,.22,uIn)*smoothstep(-620.,-40.,D);
  if(bk>.003&&T>.02){float den=up+.24*d.y,t0=0.,t1=min(L,9000.);float gap=D-280.;if(gap>0.)t0=den>.02?gap/den:1e6;
    if(t0<t1){t1=min(t1,t0+1300.+t0*.12);float st=(t1-t0)/40.,t=t0+st*j;for(int i=0;i<40;i++){if(T<.02)break;vec3 p=o+dir*t;float e=dens(p,1.)*bk;
        if(e>.004){float s1=dens(p+S*38.,1.)*.9+dens(p+S*120.,0.)*1.5+dens(p+S*330.,0.)*2.2,h=clamp(p.y/1700.,0.,1.);
          vec3 c=dust*(.10+.34*h+lit*(1.55+1.1*g)*exp(-s1*1.15)+.10*lit*exp(-s1*.25));
          /* charge in the dust: one cell at a time, deep inside */float ce=floor(uT*.7),hb=fract(uT*.7),r1=fract(sin(ce*12.9)*43758.5),r2=fract(sin(ce*78.2)*43758.5);vec3 q=(p-vec3(260.,250.+500.*r2,uLat+(r1-.5)*2600.))/vec3(260.,300.,300.);c+=vec3(1.1,.55,.28)*step(.5,r2)*exp(-hb*7.)*exp(-dot(q,q));
          float a=1.-exp(-e*st*.032);C+=T*a*c;T*=1.-a;}
        t+=st;}}}
  gl_FragColor=vec4(C,T);}`}));
  return{rt,div:2.6,size(w,h){rt.setSize(max(2,ceil(w/this.div)),max(2,ceil(h/this.div)))},on:()=>Storm.d<9e5,
    render(r,F){uni.tD.value=rtA.depthTexture;uni.uSt.value.copy(F.uSt.value);for(const k of['uRt','uUp','uFw'])uni[k].value.copy(F[k].value);uni.uCy.value=F.uCy.value;uni.uGy.value=dune(camera.position.x,camera.position.z);uni.uT.value=G.t%4096;uni.uIn.value=Storm.up;uni.uWn.value.copy(F.uWn.value);uni.uLat.value=camera.position.x*WIND.z-camera.position.z*WIND.x;r.setRenderTarget(rt);q.render(r)},q}})();
