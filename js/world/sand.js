'use strict';
/* ───────────── terrain: morphing clipmap ───────────── */
/* the first NW lift the sand over your own murrow (the last of them is for a strike); the other 8 are for other murrows near you */
const NW=20,NB=28,bulge=Array.from({length:NB},()=>new THREE.Vector4(0,0,16,0));
const rip=Array.from({length:4},()=>new THREE.Vector4(0,0,99,0));let ripI=0;
const U={uT:{value:0},uB:{value:bulge},uRip:{value:rip},uCym:{value:new THREE.Vector4()},uS:{value:Scar.tex},uSC:{value:Scar.cen},uL:{value:new THREE.Vector4(0,0,100,0)},uMe:{value:1},uFill:{value:0},uKey:{value:SUN.clone()},uKeyC:{value:V(1,.56,.255)},uLit:{value:V(1,1,1)},uNight:{value:0},uBeam:{value:V(1,.8,.56)},uGl:{value:V()},uCv:{value:null},uCvM:{value:new THREE.Vector4(1e9,1e9,1,0)},uTw:{value:null},/* the staffs of the others: where, and how bright (net/lamps.js) */uLm:{value:Array.from({length:7},()=>new THREE.Vector4)},uLn:{value:0},uTwC:{value:new THREE.Vector3(0,0,0)}};
function groundH(x,z){let h=dune(x,z);for(const b of bulge)if(b.w){const d=(x-b.x)**2+(z-b.y)**2;h+=b.w*exp(-d/(b.z*b.z))}return h+Scar.height(x,z)}
/* Sand displacement field: a wrapped 46 m window that follows the player. Feet, the knell
   and dragged steps push its cells down and pile rims up; the clipmap mesh is displaced by it. */
const Sand=(()=>{const N=768,C=.06,W=N*C,H=new Float32Array(N*N),D=new Uint16Array(N*N),half=THREE.DataUtils.toHalfFloat;
  const t=new THREE.DataTexture(D,N,N,THREE.RedFormat,THREE.HalfFloatType);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.magFilter=t.minFilter=THREE.LinearFilter;t.needsUpdate=true;
  const m=i=>((i%N)+N)%N,cen=new THREE.Vector2(1e9,1e9);let ck=0,cx=1e9,cz=1e9,dirty=false,acc=0,row=0;
  const clearCol=i=>{const x=m(i);for(let z=0;z<N;z++){H[z*N+x]=0;D[z*N+x]=0}},clearRow=j=>{const z=m(j)*N;H.fill(0,z,z+N);D.fill(0,z,z+N)};
  return{tex:t,cen,W,C,
   stamp(x,z,yaw,w,l,depth,rim=.35,friend){if(P.rock&&!friend)return;const sx=sin(yaw),cx_=cos(yaw),R=max(w,l)*1.8,i0=floor((x-R)/C),i1=floor((x+R)/C),j0=floor((z-R)/C),j1=floor((z+R)/C);
     for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const dx=(i+.5)*C-x,dz=(j+.5)*C-z,a=(dx*cx_-dz*sx)/w,b=(dx*sx+dz*cx_)/l,q=sqrt(a*a+b*b);if(q>1.8)continue;const k=m(j)*N+m(i);
       const e=(q-1.25)/.24,want=q<1?-depth*(1-q*q*q*q):depth*rim*exp(-e*e);H[k]=clamp(q<1?min(H[k],want):H[k]+want*(1-clamp(H[k]/(depth*rim+.001))),-.3,.14);D[k]=half(H[k])}dirty=true},
   /* a soft handful put down (a above 0) or taken away. Never deepens a print, and hardly fills one */
   pile(x,z,r,a){if(max(abs(x-cen.x),abs(z-cen.y))>W/2-1)return;const i0=floor((x-r)/C),i1=floor((x+r)/C),j0=floor((z-r)/C),j1=floor((z+r)/C);for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){const q=(((i+.5)*C-x)**2+((j+.5)*C-z)**2)/(r*r);if(q>=1)continue;const k=m(j)*N+m(i),h=H[k],w=a*(1-q)*(1-q);H[k]=a<0?h>-.05?max(-.05,h+w):h:h<=-.0549?min(-.055,h+w*.12):min(max(h,.075),h+w);D[k]=half(H[k])}dirty=true},
   at(x,z){return H[m(floor(z/C))*N+m(floor(x/C))]},
   update(p,dt){const nx=Math.round(p.x/C),nz=Math.round(p.z/C),h=N/2;if(abs(nx-cx)>=N||abs(nz-cz)>=N){H.fill(0);D.fill(0);dirty=true}else{
       for(let i=cx;i<nx;i++)clearCol(i+h);for(let i=cx;i>nx;i--)clearCol(i-h-1);for(let j=cz;j<nz;j++)clearRow(j+h);for(let j=cz;j>nz;j--)clearRow(j-h-1);if(nx!==cx||nz!==cz)dirty=true}
     cx=nx;cz=nz;cen.set(nx*C,nz*C);
     /* the wind fills the prints in over some minutes, a few rows per frame */
     for(let q=0;q<8;q++){const a=row*N;for(let i=a;i<a+N;i++)if(H[i]){H[i]*=.9975;if(abs(H[i])<.002)H[i]=0;D[i]=half(H[i])}row=(row+1)%N}
     /* walking back over an old trail brings its prints back */
     if((ck+=dt)>.4){ck=0;const T=64,a=floor(p.x/T),b=floor(p.z/T);for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){const L=Scar.feet.get(i+','+j);if(L)for(const f of L){const inn=max(abs(f.x-p.x),abs(f.z-p.z))<W/2-1;if(inn&&f.out){const k=Scar.fade(f);if(k>.08)this.stamp(f.x,f.z,f.yaw,f.w,f.l,f.dep*.85*k,f.rim)}f.out=!inn}}}
     acc+=dt;if(dirty&&acc>.03){acc=0;dirty=false;t.needsUpdate=true}}}})();
U.uD={value:Sand.tex};U.uDC={value:Sand.cen};
/* goes in after three's own lights, in any standard material that has `uLm` and `uLn` */
const LAMPU='uniform vec4 uLm[7];uniform int uLn;\n',LAMPL=`
    for(int i=0;i<7;i++){if(i>=uLn)break;vec3 l=(viewMatrix*vec4(uLm[i].xyz,1.)).xyz-geometryPosition;float d=length(l);if(d>34.)continue;IncidentLight q;q.direction=l/d;q.color=vec3(1.,.451,.195)*uLm[i].w*getDistanceAttenuation(d,34.,1.6);q.visible=true;RE_Direct(q,geometryPosition,geometryNormal,geometryViewDir,geometryClearcoatNormal,material,reflectedLight);}
`;
/* metres from the middle of the nearest tideway (world/tideway.js) */
const WAY=`uniform sampler2D uTw;uniform vec3 uTwC;
float wayE(vec2 p){vec2 q=(p-uTwC.xy)/7168.+.5;if(uTwC.z<.5||q.x<.002||q.y<.002||q.x>.998||q.y>.998)return 1e4;return texture2D(uTw,q).r;}
`;
const DEF=WAY+`uniform sampler2D uD;uniform vec2 uDC;
float defm(vec2 p){vec2 q=abs(p-uDC);float e=max(q.x,q.y);if(e>22.5)return 0.;return texture2D(uD,p/${Sand.W.toFixed(4)}).r*(1.-smoothstep(19.5,22.4,e));}
uniform sampler2D uS;uniform vec2 uSC;uniform vec4 uL;
vec3 scar(vec2 p){vec2 q=abs(p-uSC);float e=max(q.x,q.y);if(e>505.)return vec3(0.);return texture2D(uS,p/${Scar.W.toFixed(1)}).rgb*(1.-smoothstep(440.,500.,e));}
float scarH(vec3 s){return s.g*(1.-smoothstep(0.,1.5,s.r))-s.r;}
/* how liquid the sand is here: the worm shakes it loose for about 100 m around itself */
float liq(vec2 p){return uL.w*(1.-smoothstep(uL.z*.5,uL.z,distance(p,uL.xy)));}
`;
