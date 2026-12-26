'use strict';
/* ───────────── everybody else's murrows ─────────────
   Your own murrow is built on the CPU, vertex by vertex. That is fine once, not eight times. These are drawn by the
   graphics card from one shared mesh: the CPU only writes a short path per murrow (96 points) into a texture, and
   the vertex shader bends the tube along it. Skin, spines and head are the same as yours. Far away they use a
   coarser mesh. `Herd.get()` hands out a murrow with the same at/frame calls as `Worm`, so a rider can stand on it. */
const HERD={max:8,pts:96,rings:220,round:32,far:[70,14],lod:420,gone:5200};
const Herd=(()=>{const N=HERD.max,W=HERD.pts,data=new Float32Array(W*N*4),tex=new THREE.DataTexture(data,W,N,THREE.RGBAFormat,THREE.FloatType);tex.needsUpdate=true;
  const VS=`uniform sampler2D uPa;attribute vec4 iA,iB;varying vec3 vTi;
vec4 pth(float u,float r){float x=clamp(u,0.,1.)*${f(W-1)};float i=floor(x),t=x-i;/* a smooth curve through the points, not a chain of straight pieces */
  vec4 a=texelFetch(uPa,ivec2(int(max(i-1.,0.)),int(r)),0),b=texelFetch(uPa,ivec2(int(i),int(r)),0),c=texelFetch(uPa,ivec2(int(min(i+1.,${f(W-1)})),int(r)),0),d=texelFetch(uPa,ivec2(int(min(i+2.,${f(W-1)})),int(r)),0);
  float t2=t*t,t3=t2*t;return .5*((2.*b)+(c-a)*t+(2.*a-5.*b+4.*c-d)*t2+(3.*b-a-3.*c+d)*t3);}
float hBody(float s){return s<=140.?s:140.+(s-140.)*(iA.y-140.)/${f(LEN-140)};}
float hRad(float s){float neck=mix(.93,1.,smoothstep(0.,70.,s)),tail=(1.-.92*pow(smoothstep(${f(LEN*.45)},${f(LEN)},s),1.3))*sqrt(max(0.,1.-pow(clamp((s-${f(LEN-15)})/15.,0.,1.),2.))),fo=fract(hBody(s)/18.);return ${f(BR)}*neck*tail*(1.-(1.-iA.z)*smoothstep(90.,260.,s))*(1.-.068*(1.-smoothstep(0.,.62,fo)*(1.-smoothstep(.84,1.,fo))));}
void hFrame(float s,out vec3 P,out vec3 T,out vec3 S,out vec3 Q){float u=hBody(s)/iA.y,e=4./iA.y;vec4 c=pth(u,iA.x),a=pth(max(0.,u-e),iA.x),b=pth(min(1.,u+e),iA.x);P=c.xyz;T=normalize(a.xyz-b.xyz);S=vec3(cos(c.w),0.,-sin(c.w));S=normalize(S-T*dot(S,T));Q=cross(T,S);
  float ro=iA.w*exp(-s/210.),k=sin(ro),q=cos(ro);vec3 S0=S;S=S*q-Q*k;Q=Q*q+S0*k;}
`;
  const bend=s=>{s.uniforms.uPa={value:tex};s.uniforms.uT=U.uT;s.vertexShader='uniform float uT;\n'+VS+s.vertexShader};
  const POS=`vec3 hP,hT,hS,hN;hFrame(position.y,hP,hT,hS,hN);float hr=hRad(position.y)*(1.+.03*sin(position.y*.05-uT*2.4)*smoothstep(50.,160.,position.y));float hc=cos(position.x),hs1=sin(position.x);\n`;
  const mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8,metalness:0});
  mat.onBeforeCompile=s=>{hideMat.onBeforeCompile(s);bend(s);s.vertexShader=s.vertexShader.replace('#include <beginnormal_vertex>',POS+'vec3 objectNormal=normalize(hS*hc+hN*hs1);').replace('#include <begin_vertex>','vec3 transformed=hP+hS*hc*hr*1.06+hN*hs1*hr*.94;vTi=iB.xyz;').replace('vM=aM;','vM=vec2(aM.x,hBody(position.y));');
    s.fragmentShader='varying vec3 vTi;\n'+s.fragmentShader.replace('diffuseColor.rgb*=diffuse;','diffuseColor.rgb*=vTi;')};
  const deep=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking});deep.onBeforeCompile=s=>{bend(s);s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',POS+'vec3 transformed=hP+hS*hc*hr*1.06+hN*hs1*hr*.94;vTi=iB.xyz;')};
  const tube=(R1,R2)=>{const g=new THREE.InstancedBufferGeometry,p=[],m=[],ix=[],Q=R2+1;for(let j=0;j<R1;j++)for(let i=0;i<Q;i++){const a=i/R2*2*PI-PI/2;p.push(a,LEN*j/(R1-1),0);m.push((.5-i/R2)*2*PI*BR,0);if(j<R1-1&&i<R2){const q=j*Q+i;ix.push(q,q+Q,q+1,q+Q,q+Q+1,q+1)}}
    g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(new Float32Array(p.length).fill(.577),3));g.setAttribute('aM',new THREE.Float32BufferAttribute(m,2));g.setIndex(ix);
    const A=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4),B=new THREE.InstancedBufferAttribute(new Float32Array(N*4),4);g.setAttribute('iA',A);g.setAttribute('iB',B);g.instanceCount=0;const o=mesh(g,mat);o.customDepthMaterial=deep;o.frustumCulled=false;o.layers.disable(1);/* the far shadow pass draws with its own material, which knows nothing about bending */o.visible=false;scene.add(o);return{g,A,B,o}};
  const near=tube(HERD.rings,HERD.round),far=tube(...HERD.far);
  const NF=Worm.fins.count,fins=new THREE.InstancedMesh(Worm.fins.geometry,hornMat,NF*N);fins.castShadow=true;fins.frustumCulled=false;fins.count=0;scene.add(fins);
  const all=[],mt=new THREE.Matrix4(),a1=V(),a2=V(),a3=V(),a4=V(),qa={},qb={},qc={},FR={P:V(),T:V(),S:V(),N:V()};
  class Murrow{constructor(i){this.i=i;this.free=true;this.pos=V();this.hist=[];this.yaw=this.roll=this.look=this.sink=this.open=this.spd=0;this.mark=1;this.len=800;this.girth=1;this.on=false;this.tint=[1,1,1];this.whip=0;this.sweep=0;this.acc=0;this.vel=V();this.adrift=0;
      this.hm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8,metalness:0});this.hm.onBeforeCompile=hideMat.onBeforeCompile;this.head=Worm.head.clone(true);this.head.traverse(o=>{if(o.material===hideMat)o.material=this.hm});this.upper=this.head.children[0];this.lower=this.head.children[1];this.throat=this.head.children[2];this.head.visible=false;scene.add(this.head)}
    size(len,tint=1,warm=0){this.len=len;this.girth=lerp(.80,1,clamp((len-400)/400));this.tint=[tint*(1+warm),tint,tint*(1-warm)];this.hm.color.setRGB(...this.tint)}
    bs(s){return s<=140?s:140+(s-140)*(this.len-140)/(LEN-140)}
    r(s){return bodyR(s)/(1-(1-Body.girth)*ss(90,260,s))*(1-(1-this.girth)*ss(90,260,s))}
    place(x,y,z,yaw){this.cut=null;this.pos.set(x,y,z);this.yaw=yaw;this.hist.length=0;const n=ceil(LEN/6)+4;for(let i=n;i>0;i--){const px=x-sin(yaw)*i*6,pz=z-cos(yaw)*i*6,g=dune(px,pz);this.hist.push({x:px,y:min(y,g+(y-dune(x,z))),z:pz,w:yaw,g})}this.on=true}
    move(x,y,z,yaw){if(!this.on||hypot(x-this.pos.x,z-this.pos.z)>120){this.place(x,y,z,yaw);return}const H=this.hist;let l=H[H.length-1],d=hypot(x-l.x,y-l.y,z-l.z),n=0;/* angles are kept unwrapped, so the shader can blend them */yaw=l.w+atan2(sin(yaw-l.w),cos(yaw-l.w));while(d>=6&&n++<30){const t=6/d;l={x:lerp(l.x,x,t),y:lerp(l.y,y,t),z:lerp(l.z,z,t),w:lerp(l.w,yaw,t)};l.g=dune(l.x,l.z);H.push(l);d=hypot(x-l.x,y-l.y,z-l.z)}if(H.length>420)H.splice(0,180);this.pos.set(x,y,z);this.yaw=yaw}
    at(s,o){return this.raw(this.bs(s),o)}
    raw(s,o){const H=this.hist,h=this.pos,l=H[H.length-1],r=hypot(h.x-l.x,h.y-l.y,h.z-l.z);let A,B,t;if(s<r){A=h;B=l;t=s/r;o.w=lerp(this.yaw,l.w,t)}else{const k=(s-r)/6,i=floor(k);A=H[max(0,H.length-1-i)];B=H[max(0,H.length-2-i)];t=k-i;o.w=lerp(A.w,B.w,t)}o.x=lerp(A.x,B.x,t);o.y=lerp(A.y,B.y,t);o.z=lerp(A.z,B.z,t);const tw=tailAt(s,this.len,o,lerp(A.g??B.g,B.g,t),this.whip);o.y-=this.sink;const sw=ss(70,320,s)*7*this.mark*sin(s*.021-G.t*1.1)+tw;o.x+=cos(o.w)*sw;o.z-=sin(o.w)*sw;return o}
    frame(s,F,h=5){const a=this.at(max(0,s-h),qa),b=this.at(s+h,qb),c=this.at(s,qc),w=c.w;F.T.set(a.x-b.x,a.y-b.y,a.z-b.z).normalize();F.S.set(cos(w),0,-sin(w));F.S.addScaledVector(F.T,-F.S.dot(F.T)).normalize();F.N.crossVectors(F.T,F.S);const ro=this.roll*exp(-s/210);if(abs(ro)>.001){const q=cos(ro),k=sin(ro);a4.copy(F.S);F.S.multiplyScalar(q).addScaledVector(F.N,-k);F.N.multiplyScalar(q).addScaledVector(a4,k)}F.P.set(c.x,c.y,c.z);return F}
    hide(){this.on=false;this.head.visible=false}
    drop(){this.hide();this.free=true;this.adrift=0}
    /* its rider is dead, gone or has let go. It finishes what it was doing, arcs over, dives and is gone under the sand */
    loose(){if(!this.on||this.mark<.03){this.drop();return}this.adrift=.001;this.ridden=false;this.who='';this.x0=this.pos.x;this.z0=this.pos.z}
    swim(dt){const v=this.vel,p=this.pos,g=dune(p.x,p.z);this.adrift+=dt;const s=sin(this.yaw),c=cos(this.yaw),want=p.y>g?26+max(0,40-v.y)*.5:85;let sp=damp(max(0,v.x*s+v.z*c),want,1.3,dt);v.x=s*sp;v.z=c*sp;if(p.y>g-55)v.y=max(-78,v.y-30*dt);else v.y=damp(v.y,0,2.2,dt);let x=p.x+v.x*dt,z=p.z+v.z*dt,y=this.yaw;if(p.y<g){y=Reef.swim(p,y,y,sp,.8,dt);x=SW.x;z=SW.z}this.open=damp(this.open,0,2,dt);this.roll=damp(this.roll,0,1.5,dt);this.look=damp(this.look,0,1.5,dt);this.spd=hypot(v.x,v.y,v.z);this.move(x,p.y+v.y*dt,z,y);
      this.whip=damp(this.whip,1,1.2,dt);if(this.adrift>16)this.sink+=dt*7;if(this.adrift>14)this.mark=damp(this.mark,0,.5,dt);let up=false;for(let q=0;q<this.len*.95&&!up;q+=40){const w=this.raw(q,wq);up=w.y+BR>dune(w.x,w.z)-2}if(!up&&this.adrift>2||this.adrift>26)this.drop()}}
  const wq={};
  /* sand thrown up by one that is close enough to see */
  const spray=(m,dt,d)=>{const k=clamp(1-d/1500)*m.mark;if(k<=.05)return;m.acc+=dt*min(m.spd,80)*.55*k;while(m.acc>1){m.acc--;const s=random()<.55?rnd(0,60):rnd(0,LEN*.6),c=m.at(s,wq),g=dune(c.x,c.z),r=m.r(s),top=c.y+r-g;if(top<-26||c.y-r>g+4)continue;const q=random()<.5?-1:1,w=c.w,l=q*r*rnd(.8,1.2),x=c.x+cos(w)*l,z=c.z-sin(w)*l,p=top>0?1:.4;Dust.add(x,g+1,z,cos(w)*q*rnd(4,16)*p,rnd(5,26)*p,-sin(w)*q*rnd(4,16)*p,rnd(6,17)*(.6+.4*p),rnd(1.6,3.4),.36);Grain.add(x,g+.5,z,cos(w)*q*rnd(3,16)*p,rnd(6,24)*p,-sin(w)*q*rnd(3,16)*p,rnd(.1,.36),2.4)}
};
  /* the same furrow or ridge your own leaves (see plough in body.js): the sand really moves, and stays moved. The
     trail is laid by distance, so a late message cannot leave gaps in it */
  const furrow=(m,d)=>{const c=m.at(38,wq),q=m.cut;if(!q||hypot(c.x-q.x,c.z-q.z)>160){m.cut={x:c.x,z:c.z};return}const L=hypot(c.x-q.x,c.z-q.z);if(L<8)return;const n=floor(L/8),x0=q.x,z0=q.z;m.cut={x:c.x,z:c.z};if(d>900||m.mark<.05)return;for(let i=1;i<=n;i++){const x=lerp(x0,c.x,i/n),z=lerp(z0,c.z,i/n),g=dune(x,z),top=c.y+BR*.94-g,low=c.y-BR*.94-g,k=m.mark;if(top<-30||low>2)continue;if(top>4)Scar.dig(x,z,31,4.2*k*ss(4,18,top)*(1-ss(-14,2,low)),2.1*k);else Scar.dig(x,z,lerp(12,24,ss(-30,4,top)),k*lerp(.2,.9,ss(-30,4,top)),k*lerp(.25,1.1,ss(-30,4,top)))}};
  /* sand heaved up over the stretch of it nearest to you: four mounds each for the two closest */
  const heave=()=>{const L=[];for(const m of all)if(!m.free&&m.on&&m.nd<700)L.push(m);L.sort((a,b)=>a.nd-b.nd);for(let j=0;j<2;j++){const m=L[j];for(let i=0;i<4;i++){const b=bulge[NW+j*4+i];if(!m){b.w=0;continue}const k=floor(m.ns/26)-1+i,s=k*26;if(k<0||s>m.len*.85){b.w=0;continue}const c=m.raw(s,wq),top=c.y+BR*.94-dune(c.x,c.z);b.set(c.x,c.z,34,(top<-34?0:top<2?5*ss(-34,2,top):lerp(5,0,ss(2,16,top)))*(.12+.88*m.mark)*(1-ss(30,52,abs(s-m.ns))))}}};
  return{all,trem:0,/* how much of the nearest one there is to hear */loud:0,
    get(){let m=all.find(m=>m.free);if(!m&&all.length>=N){/* a loose one gives up its place */m=all.filter(q=>q.adrift).sort((a,b)=>b.adrift-a.adrift)[0];m?.drop()}if(!m&&all.length<N){m=new Murrow(all.length);all.push(m)}if(m){m.free=false;m.hist.length=0;m.on=false;m.duet=false;m.who='';m.spd=0;m.sink=0;m.roll=m.look=m.open=0;m.mark=1;m.adrift=m.whip=0;m.vel.set(0,0,0)}return m||null},
    nearest(x,z){let b=null,bd=1e9;for(const m of all)if(!m.free&&m.on){const d=hypot(m.pos.x-x,m.pos.z-z);if(d<bd){bd=d;b=m}}return{m:b,d:bd}},
    update(dt){let nn=0,nf=0,fi=0,tr=0,ld=0;const c=camera.position;for(const m of all){if(m.adrift&&!m.free&&dt>0)m.swim(dt);if(m.free||!m.on){m.head.visible=false;continue}let d=1e9;m.nd=1e9;for(let s=0;s<m.len;s+=50){const q=m.raw(s,wq),e=hypot(q.x-c.x,q.z-c.z);if(e<d){d=e;m.ns=s}}m.nd=d;tr=max(tr,clamp(1-d/420)**2*m.mark*min(1,m.spd/70)*.8);ld=max(ld,clamp(1-d/750)**1.5*m.mark*min(1,m.spd/70));if(dt>0)furrow(m,d);if(d>HERD.gone){m.head.visible=false;continue}
        const o=m.i*W*4,p={};for(let k=0;k<W;k++){m.raw(m.len*k/(W-1),p);data[o+k*4]=p.x;data[o+k*4+1]=p.y;data[o+k*4+2]=p.z;data[o+k*4+3]=p.w}
        const T=d<HERD.lod?near:far,j=T===near?nn++:nf++;T.A.setXYZW(j,m.i,m.len,m.girth,m.roll);T.B.setXYZW(j,...m.tint,1);
        m.frame(0,FR);mt.makeBasis(FR.S,FR.N,FR.T);m.head.visible=true;m.head.quaternion.setFromRotationMatrix(mt);m.head.rotateY(m.look);m.head.position.copy(FR.P);m.head.scale.setScalar(K);m.upper.rotation.x=-m.open*.60;m.lower.rotation.x=m.open*.80;m.throat.visible=m.open>.10;
        if(d<1800){let last=-1;for(let i=0;i<NF;i++){const s=80+i*14,b=floor(m.bs(s)/12);if(b===last)continue;last=b;const H=Worm.SPH[i];m.frame(s,FR,16);a1.copy(FR.P).addScaledVector(FR.N,m.r(s)*.9);a2.copy(FR.S).multiplyScalar(H*.42);a3.copy(FR.N).multiplyScalar(H);a4.copy(FR.T).multiplyScalar(H*.5);mt.makeBasis(a2,a3,a4).setPosition(a1);fins.setMatrixAt(fi++,mt)}}
        if(dt>0){spray(m,dt,d);if(d<700)comb(m,dt,m.spd,m.mark)}}
      this.trem=tr;this.loud=ld;heave();if(nn+nf){tex.needsUpdate=true;for(const T of[near,far])T.A.needsUpdate=T.B.needsUpdate=true;fins.instanceMatrix.needsUpdate=true}near.g.instanceCount=nn;far.g.instanceCount=nf;near.o.visible=nn>0;far.o.visible=nf>0;fins.count=fi;fins.visible=fi>0}}})();
