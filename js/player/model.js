'use strict';
/* ───────────── the tidewright ───────────── */
/* the figure loses the sun when a dune is between it and them, exactly like the sand around it */
const sunlit=m=>{m.onBeforeCompile=s=>{s.uniforms.uMe=U.uMe;s.uniforms.uFill=U.uFill;s.uniforms.uLm=U.uLm;s.uniforms.uLn=U.uLn;s.fragmentShader=LAMPU+'uniform float uMe,uFill;\n'+s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>'+LAMPL).replace('#include <lights_fragment_begin>',THREE.ShaderChunk.lights_fragment_begin.replace('? getShadow( directionalShadowMap','? uMe*getShadow( directionalShadowMap')).replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n/* sky and sand bounce, so the rider reads against the hide */reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(.62,.44,.34)*uFill*(.6+.4*normal.y);')};return m};
const cloth=(c,o={})=>sunlit(new THREE.MeshStandardMaterial({color:c,map:weave,bumpMap:weave,bumpScale:1.2,roughness:.92,side:THREE.DoubleSide,...o}));
const mRobe=cloth(0x2c3338),mWrap=cloth(0x6b5140),mScarf=cloth(0xc8391f),mBoot=cloth(0x2a211f),mMask=new THREE.MeshStandardMaterial({color:0xe9dfcf,roughness:.28,metalness:.05}),
 mBrass=new THREE.MeshStandardMaterial({color:0x6e4a2a,roughness:.5,metalness:.7}),mSlit=new THREE.MeshStandardMaterial({color:0,emissive:0x7ff0dc,emissiveIntensity:1.6});
const POLE={flat:2,free:5.2};
/* the staff on the back, in the torso's space: where its foot is, how it leans, and how far up it the two clips are. It lies on the bottles of the coil */
const BACK={p:V(.494,-.361,-.300),x:-.05,z:.62,clips:[.706,.994]};
const Man=(()=>{const root=new THREE.Group,up=new THREE.Group;scene.add(root);root.add(up);up.position.y=.96;
  const add=(p,g,m,x=0,y=0,z=0)=>{const o=mesh(g,m);o.position.set(x,y,z);p.add(o);return o};
  const lathe=(pts,seg=22)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg);
  const folds=(g,n,a)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),t=atan2(z,x),k=1+a*sin(t*n)*clamp(.5-p.getY(i)*1.6,0,1);p.setX(i,x*k);p.setZ(i,z*k)}g.computeVertexNormals();return g};
  const torso=add(up,lathe([[.15,-.06],[.17,.02],[.155,.14],[.185,.34],[.2,.45],[.13,.53],[.07,.56]]),mRobe);torso.scale.z=.78;
  const skirt=add(up,folds(lathe([[.17,.06],[.2,-.12],[.25,-.36],[.285,-.52]],40),9,.13),mRobe);skirt.scale.z=.82;
  const mantle=add(up,folds(lathe([[.1,.6],[.17,.54],[.27,.43],[.31,.3],[.325,.2]],40),7,.12),mWrap);mantle.scale.z=.86;
  for(const y of[.05,.1,.15])add(up,new THREE.TorusGeometry(.168,.017,6,26),mWrap,0,y,0).rotation.x=PI/2+.12*(y-.1)*20;
  add(up,new THREE.TorusGeometry(.2,.014,6,30),mBrass,0,.28,.0).rotation.set(1.1,.75,0);
  const head=new THREE.Group;head.position.set(0,.66,.02);up.add(head);
  add(head,new THREE.SphereGeometry(.114,24,18),mBoot).scale.set(.98,1.10,.98);
  const hood=add(head,new THREE.SphereGeometry(.155,28,20,PI*.5+.85,PI*2-1.7,0,PI*.72),mRobe,0,.012,-.03);{const q=hood.geometry.attributes.position;for(let i=0;i<q.count;i++){const y=q.getY(i),z=q.getZ(i),b=max(0,-z)/.155;q.setZ(i,z-b*max(0,y+.03)*.75);q.setY(i,y+b*max(0,y)*.25-b*max(0,-y)*.8);q.setX(i,q.getX(i)*(1+max(0,-y)*2.2))}hood.geometry.computeVertexNormals()}hood.scale.set(1,1.12,1.1);hood.rotation.x=-.12;
  const mg=new THREE.SphereGeometry(.128,28,22,PI*.5-.95,1.9,.55,1.75);{const p=mg.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i);p.setZ(i,p.getZ(i)+max(0,-y)*.35+.022);if(y>.05)p.setY(i,y+(y-.05)*(1.4+abs(p.getX(i))*9))}mg.computeVertexNormals()}
  sunlit(mBrass);const mk=sunlit(mMask.clone());mk.side=THREE.DoubleSide;
  /* four masks, one worn at a time (see dress.js): `f` reshapes the clay, the boxes are the slits */
  const masks=[[p=>p,[[.012,.12,0,.012,.166,0]]],
   [p=>{p.y*=p.y>0?1.5:1.06},[[.010,.17,0,.035,.166,0]]],
   [p=>{p.z+=.055*exp(-p.x*p.x/.0007)*clamp(1-abs(p.y)*6);p.x*=.96},[[.052,.010,.052,.030,.150,.48],[.052,.010,-.052,.030,.150,-.48]]],
   [p=>{p.x*=1.2;p.y*=1.05;p.z=.115+(p.z-.115)*.45},[[.009,.055,0,.03,.146,0],[.009,.055,.036,.03,.145,.1],[.009,.055,-.036,.03,.145,-.1]]]].map(([f,sl],i)=>{const m=new THREE.Group,q=mg.clone(),a=q.attributes.position,v=V();head.add(m);if(i){for(let j=0;j<a.count;j++){f(v.fromBufferAttribute(a,j));a.setXYZ(j,v.x,v.y,v.z)}q.computeVertexNormals()}m.position.z=-.006;add(m,q,mk);/* the clay turns in at its edge and meets the wrappings, so there is no looking round it */{const W=29,H=23,e=[],P0=[],I=[];for(let i=0;i<W;i++)e.push(i);for(let j=1;j<H;j++)e.push(j*W+W-1);for(let i=W-2;i>=0;i--)e.push((H-1)*W+i);for(let j=H-2;j>0;j--)e.push(j*W);for(const k of e){v.fromBufferAttribute(a,k);P0.push(v.x,v.y,v.z);v.y/=1.1;v.setLength(.103);v.y*=1.1;v.z+=.006;P0.push(v.x,v.y,v.z)}for(let k=0;k<e.length;k++){const n=(k+1)%e.length;I.push(k*2,k*2+1,n*2,n*2,k*2+1,n*2+1)}const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P0,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(new Float32Array(P0.length/3*2),2));g.setIndex(I);g.computeVertexNormals();add(m,g,mk)}for(const s of sl)add(m,new THREE.BoxGeometry(s[0],s[1],.012),mSlit,s[2],s[3],s[4]-.012).rotation.y=s[5];return m});
  /* water coil and lamp on the back */
  for(const x of[-.09,.09]){const c=add(up,new THREE.CapsuleGeometry(.062,.2,6,14),mBrass,x,.33,-.238);c.rotation.z=x*1.4;c.rotation.x=-.05}
  /* the back of the stiff cape, only seen from far off, lies flat under it */{const p=mantle.geometry.attributes.position;for(let i=0;i<p.count;i++)if(p.getZ(i)<-.21&&abs(p.getX(i))<.2)p.setZ(i,-.21);mantle.geometry.computeVertexNormals()}
  /* what carries it: two straps over the shoulders */for(const x of[-1,1]){const c=new THREE.CatmullRomCurve3([V(x*.085,.50,-.215),V(x*.105,.565,-.10),V(x*.115,.560,.02),V(x*.110,.47,.150),V(x*.120,.33,.205),V(x*.150,.20,.185),V(x*.205,.13,.04),V(x*.150,.14,-.18)]);add(up,new THREE.TubeGeometry(c,30,.0105,6),mBoot)}
  add(up,new THREE.TorusGeometry(.12,.013,6,26),mWrap,0,.33,-.258);add(up,new THREE.SphereGeometry(.022,10,8),mSlit,0,.49,-.243);
  /* two clips on the bottles that hold the staff: a band round the bottle, a pad, and an open ring with turned-out lips that it is pushed into */
  {const q=new THREE.Quaternion().setFromEuler(new THREE.Euler(BACK.x,0,BACK.z)),gap=.56*PI;for(const s of BACK.clips){const g=new THREE.Group;g.position.set(0,s,0).applyQuaternion(q).add(BACK.p);g.quaternion.copy(q);up.add(g);const y=g.position.y,x=sign(g.position.x)*.09;
    add(up,new THREE.TorusGeometry(.0635,.0075,6,22),mBoot,x-(y-.33)*x*1.4,y,-.238).rotation.x=PI/2;
    add(g,new THREE.BoxGeometry(.046,.040,.022),mBoot,0,0,.030);
    for(const h of[-.012,.012]){add(g,new THREE.TorusGeometry(.0275,.0065,7,20,2*PI-gap),mBrass,0,h,0).rotation.set(PI/2,0,-PI/2+gap/2);for(const k of[-1,1])add(g,new THREE.SphereGeometry(.0098,8,6),mBrass,k*.0275*sin(gap/2)*1.06,h,-.0275*cos(gap/2)-.004)}}}
  /* the riding rope, coiled on the back of the belt, and its two hooks. Put away whenever the real one is out */
  const belt=new THREE.Group;up.add(belt);belt.position.set(-.075,-.075,-.255);belt.rotation.set(.12,.1,0);for(let i=0;i<5;i++){const c=add(belt,new THREE.TorusGeometry(.098-.004*(i%2),.0125,7,26),ropeMat,.004*sin(i*2.4),.005*cos(i*2.4),(i-2)*.0185);c.scale.y=1.22;c.rotation.z=i*.7}
  add(belt,new THREE.TorusGeometry(.034,.0135,6,14),mWrap,0,.112,0).rotation.y=PI/2;for(const y of[.095,.108,.121])add(belt,new THREE.TorusGeometry(.03,.009,6,14),ropeMat,0,y-.012,0).rotation.x=PI/2;
  for(const[x,z]of[[.158,.012],[.205,-.012]]){const h=add(belt,hookGeo,steelMat,x,-.03,z);h.scale.setScalar(.27);h.rotation.set(.08,x*9,(x-.18)*4)}
  add(up,new THREE.TorusGeometry(.196,.013,6,30),mBoot,0,.035,0).rotation.x=PI/2;
  /* bones A and B, a skin over both (limbs.js), and what is on the end */
  const bone=(p)=>{const o=new THREE.Object3D;p.add(o);return o},limb=(p,x,y,z,a,b,kind,m1,m2,end)=>{const l={o:V(x,y,z),a,b,shape:LSHAPE[kind],leg:kind==='leg',free:0,A:bone(p),B:bone(p),h:add(p,end,mBoot)};l.skins=l.shape.skins.map((rows,i)=>{const g=Limb.geo(rows),m=add(p,g,i>1?mBoot:i?m2:m1);return{g,m,rows}});return l};
  const boot=Limb.boot(),arms=[1,-1].map(s=>limb(up,s*.205,.44,0,.29,.27,'arm',mRobe,mWrap,Limb.hand(s))),legs=[1,-1].map(s=>limb(root,s*.1,.94,0,.46,.45,'leg',mRobe,mWrap,boot));
  const Y=V(0,-1,0),d=V(),e=V(),pp=V(),p1=V();
  /* a leg's pole of length POLE.free says that boot is off the ground, any other length that it stands. It travels to the others with the pose */
  const ik=(l,t,pole)=>{if(l.leg)l.free=ss(1.2,2.8,pole.length()-POLE.flat);d.copy(t).sub(l.o);const L=clamp(d.length(),.08,l.a+l.b-.004);d.normalize();const c=clamp((l.a*l.a+L*L-l.b*l.b)/(2*l.a*L),-1,1);pp.copy(pole).addScaledVector(d,-pole.dot(d)).normalize();p1.copy(pp);
    e.copy(l.o).addScaledVector(d,l.a*c).addScaledVector(pp,l.a*sqrt(1-c*c));l.A.position.copy(l.o);l.A.quaternion.setFromUnitVectors(Y,pp.copy(e).sub(l.o).normalize());
    const end=pp.copy(l.o).addScaledVector(d,L);l.h.position.copy(end);l.B.position.copy(e);l.B.quaternion.setFromUnitVectors(Y,end.sub(e).normalize());Limb.bend(l,d,p1)};
  const staff=new THREE.Group;root.add(staff);
  add(staff,new THREE.CylinderGeometry(.017,.021,1.75,10),mWrap,0,.95,0);add(staff,new THREE.CylinderGeometry(.075,.1,.13,18),mBrass,0,.065,0);
  for(const y of[.2,.26,.32])add(staff,new THREE.TorusGeometry(.055,.008,6,20),mBrass,0,y,0).rotation.x=PI/2;
  const crowns=[0,1,2,3].map(()=>{const g=new THREE.Group;staff.add(g);return g}),gem=(g,y,r=.035)=>add(g,new THREE.OctahedronGeometry(r),mSlit,0,y,0);
  add(crowns[0],new THREE.TorusGeometry(.1,.011,8,26,4.9),mBrass,0,1.92,0);gem(crowns[0],1.92);
  add(crowns[1],new THREE.TorusGeometry(.085,.013,8,20,PI),mBrass,0,1.92,0).rotation.z=PI;for(const x of[-.085,.085])add(crowns[1],new THREE.CylinderGeometry(.005,.013,.17,8),mBrass,x,2.0,0);gem(crowns[1],1.95,.028);
  add(crowns[2],lathe([[.0,.20],[.03,.19],[.052,.14],[.062,.07],[.095,.0]]),mBrass,0,1.83,0).material=mBrass;gem(crowns[2],1.815,.03);
  add(crowns[3],new THREE.ConeGeometry(.085,.34,4),mBrass,0,1.99,0).scale.z=.22;gem(crowns[3],1.80,.03);
  return{root,up,belt,mk,head,arms,legs,staff,ik,skirt,mantle,masks,crowns}})();
/* how much loose cloth flaps in the wind: 1 as it is, 0 not at all */
const FLAG=1;
class Strip{constructor(n,len,w,mat){this.n=n;this.l=len/n;this.w=w;this.p=[...Array(n+1)].map(()=>V());this.q=this.p.map(()=>V());const uv=[],ix=[];for(let i=0;i<=n;i++){uv.push(0,i*.3,.4,i*.3);if(i<n)ix.push(i*2,i*2+1,i*2+2,i*2+1,i*2+3,i*2+2)}
    const g=this.g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((n+1)*6),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);this.m=mesh(g,mat);this.m.frustumCulled=false;scene.add(this.m);this.last=V(1e9,0,0);/* 1 is scarf, less is heavier cloth */this.hv=1;this.sd=rnd(9);this.up=new Float32Array(n+1);this.fp=0;this.fk=0}
  /* out of the body, the legs and the rope */
  off(i,M,I,F){const p=this.p[i],a=F.legsOut(p,this.tail?.055:.085),b=this.tail?i<4&&backOut(p,M,I):bodyOut(p,M,I),c=ropeOut(p,M,I,this.tail&&i<3),/* scarves hang over the staff, coat tails under it */d=F.staffOut(p,this.tail?.02:.028,this.tail?0:1,this.w*1.15),e=i===1&&!this.tail&&F.lead(p,this.w);return a||b||c||d||e}
  update(a,side,dt,t,gust,floorOn,blow,F){if(dt<=0)return;gust*=this.hv;const T=Strip.t,WIND=Wind.at(t,Strip.w),M=F&&F.M,I=F&&F.I;if(F&&!this.tail)F.neck(a,this.w);T.copy(a).sub(this.last);/* riding: simulate in the worm's frame, with its headwind */if(blow&&T.length()<30)for(let i=0;i<=this.n;i++){this.p[i].add(T);this.q[i].add(T)}else if(T.length()>4){for(let i=0;i<=this.n;i++){this.p[i].copy(a);this.p[i].y-=i*this.l;this.q[i].copy(this.p[i])}}this.last.copy(a);
    const h=min(dt,.033);for(let i=1;i<=this.n;i++){const p=this.p[i],q=this.q[i],vx=(p.x-q.x)*.955,vy=(p.y-q.y)*.955,vz=(p.z-q.z)*.955;q.copy(p);if(blow){p.x+=blow.x*h*h;p.y+=blow.y*h*h;p.z+=blow.z*h*h}const fl=sin(t*7+i*.9+this.sd)*.5+sin(t*3.1+i*.4+this.sd)*.5,/* close to you it is in your lee: it droops first, and the wind only gets hold of it further down */g=blow||this.tail?gust:gust*(.12+.88*ss(.10,.62,i/this.n)),w=blow||this.tail?7:9;
      p.x+=vx+(WIND.x*g+WIND.z*fl*g*.6)*h*h;p.y+=vy+(-w+fl*g*.5+g*.32)*h*h;p.z+=vz+(WIND.z*g-WIND.x*fl*g*.6)*h*h}
    this.p[0].copy(a);for(let k=0;k<7;k++)for(let i=0;i<this.n;i++){const A=this.p[i],B=this.p[i+1];T.copy(B).sub(A);const L=T.length()||1e-4,c=(L-this.l)/L;if(i===0)B.addScaledVector(T,-c);else{A.addScaledVector(T,c*.5);B.addScaledVector(T,-c*.5)}if(M&&k%3===0)for(let i=1;i<=this.n;i++)this.off(i,M,I,F)}
    if(floorOn)for(const p of this.p){const g=groundH(p.x,p.z)+.04;if(p.y<g)p.y=g}
    /* what it slides over drags at it */if(M)for(let i=1;i<=this.n;i++)if(F.over(this.p[i],this.w*.35+.02)|this.off(i,M,I,F)){this.q[i].lerp(this.p[i],.35);this.up[i]=1}else this.up[i]*=.86;
    /* it flies like a flag: a wave runs down it from where it is tied, small there and wider towards the end, quicker in a stronger
       wind and never quite even. Where it lies on you, or hangs, it is quiet */
    const len=this.l*this.n,air=blow?1:ss(3,17,gust/this.hv)*.85,q=this.p[this.n],hang=ss(.25,.7,hypot(q.x-a.x,q.z-a.z)/len);this.fk=damp(this.fk,air*hang*(.78+.22*sin(t*.83+this.sd)+.18*sin(t*2.1+this.sd*3)),3,dt);this.fp=(this.fp+dt*lerp(5.5,13.5,air)*(1+.15*sin(t*1.3+this.sd)))%(2*PI*100);const am=.10*FLAG*min(1.25,len)*this.fk*(this.tail?.8:1),wk=5.6/max(.8,len);
    const o=this.g.attributes.position;for(let i=0;i<=this.n;i++){const p=this.p[i],w=this.w*(1+.25*i/this.n),tw=sin(t*2+i*.5+this.sd)*.4*min(1,gust/(4*this.hv))*i/this.n;const u=i/this.n,T0=this.p[max(0,i-1)],T1=this.p[min(this.n,i+1)],f=am*Math.pow(u,.8)*(1+.5*u)*(1-.8*this.up[i]);T.copy(T1).sub(T0).normalize();/* square to the cloth */const nx=T.y*side.z-T.z*side.y,ny=T.z*side.x-T.x*side.z,nz=T.x*side.y-T.y*side.x,s=u*len*wk-this.fp,e=.35*sin(s*.6+this.sd),a0=f*(sin(s-.35)+e),a1=f*(sin(s+.35)+e),sw=f*.55*sin(s*.7+1);
      o.setXYZ(i*2,p.x-side.x*(w+sw)+nx*a0,p.y+tw*w+ny*a0,p.z-side.z*(w+sw)+nz*a0);o.setXYZ(i*2+1,p.x+side.x*(w-sw)+nx*a1,p.y-tw*w+ny*a1,p.z+side.z*(w-sw)+nz*a1)}o.needsUpdate=true;this.g.computeVertexNormals()}}
Strip.t=V();Strip.w=V();
/* The body as the cloth feels it, in the torso's own space: how wide it is at a height, a flat back where the coil and the
   rope hang, and a head on top. Below the belt it lies on the legs (Flesh, in skirt.js). Cloth that finds itself inside is slid out along the shortest way */
const BODY=[[-.14,.17],[.06,.20],[.2,.335],[.3,.325],[.43,.29],[.54,.20],[.6,.17],[.7,.19],[.82,.16],[.9,.02]];
function bodyOut(p,M,I){const q=Strip.b.copy(p).applyMatrix4(I),y=q.y;if(y<-.14||y>.9)return false;let i=1;while(BODY[i][0]<y)i++;const a=BODY[i-1],b=BODY[i],r=lerp(a[1],b[1],(y-a[0])/(b[0]-a[0]))+.025,z0=y>.6?-.03:0,rz=r*(y>.6?1.05:.86);let hit=false;
  const d=hypot(q.x/r,(q.z-z0)/rz);if(d<1){const k=1/max(d,.05);if(d<.05)q.z=z0-rz;else{q.x*=k;q.z=z0+(q.z-z0)*k}hit=true}
  /* the pack, rounded over the top like the bottles are, so cloth lies over it and hangs down behind instead of standing out on a shelf */if(y>.1&&y<.515&&abs(q.x)<.19&&q.z<0){const e=clamp((y-.41)/.105),z=-.228-.094*sqrt(max(0,1-e*e));if(q.z>z){q.z=z;hit=true}}
  if(hit)p.copy(q.applyMatrix4(M));return hit}
/* the coat tails start under the belt, close against the robe */
function backOut(p,M,I){const q=Strip.b.copy(p).applyMatrix4(I);if(q.y<-.3||q.y>.05||abs(q.x)>.24)return false;const z=-.165-.10*clamp(-q.y/.3);if(q.z<=z)return false;q.z=z;p.copy(q.applyMatrix4(M));return true}
Strip.b=V();
/* the coiled rope and its hooks on the back of the belt. Cloth hangs down between them and the robe, or blows out below them: it never goes through */
const ROPE={x0:-.205,x1:.175,y0:-.265,y1:.075,in_:-.190,out:-.345};
function ropeOut(p,M,I,near){const q=Strip.b.copy(p).applyMatrix4(I);if(q.x<ROPE.x0-.1||q.x>ROPE.x1+.1||q.y>ROPE.y1||q.y<ROPE.y0||q.z>ROPE.in_||q.z<ROPE.out)return false;/* the shortest way: against the robe, out from under, or behind it all */if(near||q.z>ROPE.in_-.05)q.z=ROPE.in_;else if(q.y-ROPE.y0<q.z-ROPE.out)q.y=ROPE.y0;else q.z=ROPE.out;p.copy(q.applyMatrix4(M));return true}
const strips=[{s:new Strip(15,1.9,.075,mScarf),o:V(.07,.55,-.19)},{s:new Strip(12,1.45,.06,mScarf),o:V(-.08,.54,-.19)},{s:new Strip(9,.8,.105,mRobe),o:V(.112,-.0,-.182)},{s:new Strip(9,.76,.105,mRobe),o:V(-.112,-.0,-.182)}];strips[2].s.hv=strips[3].s.hv=.42;strips[2].s.tail=strips[3].s.tail=true;
