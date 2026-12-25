'use strict';
/* ───────────── the murrow: shape, skin, and the path-following body ─────────────
   A blind burrower. Plain on purpose: wrinkled hide, pale belly, a hinged jaw, far too many teeth.
   No eyes, no lights. The only ornament is the row of spines down its back. */
const R=13,K=2.1,BR=R*K,DS=3,RINGS=361,LEN=DS*(RINGS-1),RAD=44,STEP=1.5,SEAT=45;/* 45 is the top of a skin fold: standing in the crease put the lines through the ridge ahead */
/* vM is metres on the hide: x = distance round from the spine, y = distance back from the neck */
const HIDE=NOISE+`
varying vec2 vM;varying float vGs;
float hideH(vec2 m){float f=fract(m.y/18.+(vn(m*.07)-.5)*.16);float c=pow(abs(f-.5)*2.,7.);
  float w=vn(vec2(m.x*.16,m.y*1.25)),r=abs(sin(m.y*1.4+vn(m*.18)*4.));
  float x=vn(vec2(m.x*1.5+m.y*.8,m.y*1.9));
  return -1.5*c+.20*w+.10*r+.12*x+.07*vn(m*2.3);}
`;
const HIDE_COL=`
  float hh=hideH(vM), up=cos(vM.x/${BR.toFixed(2)}), px=length(fwidth(vM));
  {float n=vn(vM*.11),g=vn(vM*2.6)*.5+vn(vM*.6)*.5,f=fract(vM.y/18.+(vn(vM*.07)-.5)*.16),cr=pow(abs(f-.5)*2.,7.);
    vec3 c=mix(vec3(.085,.085,.105),vec3(.19,.18,.20),n*.6+g*.4);
    c=mix(c,vec3(.50,.43,.40)*(.75+.4*g),smoothstep(.05,-.55,up+(n-.5)*.4));
    float sc=smoothstep(.035,.0,abs(vn(vec2(vM.x*.13+vM.y*.05,vM.y*.021))-.5)); c=mix(c,vec3(.50,.38,.33),sc*.4);
    c*=1.-.72*cr; c*=.84+.26*vn(vec2(vM.x*.3,vM.y*1.1)); c*=.8+.35*vn(vM*vec2(.9,1.3));
    c=mix(c,vec3(.40,.175,.09),smoothstep(.35,.95,up+(g-.5)*.8)*.30+cr*.25);
    /* where it goes into the sand the sand rides up it: no hard line */float sk=vn(vM*.22)*.6+vn(vM*1.3)*.4,sb=smoothstep(6.5,-.5,vGs+(sk-.5)*9.);c=mix(c,mix(vec3(.36,.125,.062),vec3(.60,.265,.125),.3+.5*sk)*.9,sb*.92);
    diffuseColor.rgb=c;}
`;
const hideMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8,metalness:0});
hideMat.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 vM;varying float vGs;attribute vec2 aM;\n'+DUNE+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvM=aM;').replace('#include <project_vertex>','{vec3 q=(modelMatrix*vec4(transformed,1.)).xyz;vGs=q.y-dune(q.xz);}\n#include <project_vertex>');
  s.fragmentShader=HIDE+s.fragmentShader.replace('#include <color_fragment>',HIDE_COL+'\ndiffuseColor.rgb*=diffuse;\n')
   .replace('#include <normal_fragment_maps>',`{float k=hh*(1.-smoothstep(.5,2.6,px))*.8;vec3 vp=-vViewPosition,sx=dFdx(vp),sy=dFdy(vp),r1=cross(sy,normal),r2=cross(normal,sx);
     float dt=dot(sx,r1);vec3 g=sign(dt)*(dFdx(k)*r1+dFdy(k)*r2);normal=normalize(abs(dt)*normal-g);}`)};
const hornMat=new THREE.MeshStandardMaterial({color:0x6f5c4a,roughness:.65,bumpMap:grit,bumpScale:5});
const toothMat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.38});
const gumMat=new THREE.MeshStandardMaterial({color:0x3a1212,roughness:.75,bumpMap:grit,bumpScale:1.5,side:THREE.DoubleSide});
const throatMat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.5,side:THREE.DoubleSide});
/* The mesh is always built LEN long. A shorter murrow is the same head and shoulders with everything behind them drawn
   up, and a young one is slimmer too. `bodyS` turns a distance on the mesh into real metres behind the head */
const Body={len:800,girth:1},bodyS=s=>s<=140?s:140+(s-140)*(Body.len-140)/(LEN-140);
const bodyR=s=>{const neck=lerp(.93,1,ss(0,70,s)),tail=1-.92*Math.pow(ss(LEN*.45,LEN,s),1.3),fo=abs((bodyS(s)/18)%1-.5)*2;return BR*neck*tail*(1-(1-Body.girth)*ss(90,260,s))*(1-.07*Math.pow(fo,5))};
const Worm=(()=>{
  const M=RAD+1,pos=new Float32Array(RINGS*M*3),nor=new Float32Array(RINGS*M*3),am=new Float32Array(RINGS*M*2),ix=[];
  for(let j=0;j<RINGS;j++)for(let i=0;i<M;i++){const q=j*M+i;am[q*2]=(.5-i/RAD)*2*PI*BR;am[q*2+1]=j*DS;if(j<RINGS-1&&i<RAD)ix.push(q,q+M,q+1,q+M,q+M+1,q+1)}
  const g=new THREE.BufferGeometry(),ap=new THREE.BufferAttribute(pos,3),an=new THREE.BufferAttribute(nor,3);
  g.setAttribute('position',ap);g.setAttribute('normal',an);g.setAttribute('aM',new THREE.BufferAttribute(am,2));g.setIndex(ix);
  const body=mesh(g,hideMat);body.frustumCulled=false;const root=new THREE.Group;root.add(body);scene.add(root);
  /* head: a blunt snout that carries the body's line straight through, split by a long hinged jaw */
  const JL=35,wide=z=>1.04-.24*z*z;
  const jawGeo=up=>{const s=new THREE.SphereGeometry(1,64,44),p=s.attributes.position,a=[];
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)*up,z=p.getZ(i),zf=max(z,0),flat=y<0;
      const X=x*R*wide(zf),Z=z>0?Math.pow(z,.78)*JL*(up>0?1:1.13):z*9;/* underbite */let Y=flat?y*1.3:Math.pow(y,.86)*R*(up>0?.84:.62)*(1-.2*zf*zf);
      if(!flat)Y+=(fbm(X*.09+5,Y*.1,Z*.07)-.5)*3*y;
      p.setXYZ(i,X,Y*up,Z);a.push(atan2(X,Y*up)*BR,-Z*K)}
    s.setAttribute('aM',new THREE.Float32BufferAttribute(a,2));s.computeVertexNormals();return s};
  const upper=new THREE.Group,lower=new THREE.Group,head=new THREE.Group;head.add(upper,lower);root.add(head);
  upper.add(mesh(jawGeo(1),hideMat));lower.add(mesh(jawGeo(-1),hideMat));
  /* teeth: uneven, back-curved, stained at the root. The big ones are 7 to 16 m, the player is 1.8 m */
  const row=(n,up,a0,b0,w,ins)=>mergeGeometries([...Array(n)].map((_,i)=>{const a=lerp(-1.42,1.42,(i+(up>0?.5:.15))/n)+(h3(i,up,n)-.5)*.07,l=lerp(a0,b0,h3(i,up+3,n))*(.75+.35*cos(a)),r=w*(.75+.5*h3(i,up+7,n))*(.6+l/b0*.5),c=new THREE.ConeGeometry(r,l,9,7),p=c.attributes.position,col=[];
    for(let j=0;j<p.count;j++){const t=(p.getY(j)+l/2)/l;p.setZ(j,p.getZ(j)-t*t*l*.3);const q=ss(.0,.45,t);col.push(lerp(.20,.80,q),lerp(.10,.70,q),lerp(.06,.54,q))}
    c.setAttribute('color',new THREE.Float32BufferAttribute(col,3));if(up>0)c.rotateZ(PI);c.translate(0,-up*l*.42,0);c.rotateZ((h3(i,2,n)-.5)*.22);c.rotateY(a);
    const zf=max(0,cos(a));c.translate(sin(a)*R*ins*wide(zf),0,Math.pow(zf,.78)*JL*(up>0?1:1.13)*(ins+.03));c.computeVertexNormals();return c}));
  upper.add(mesh(row(17,1,3.4,7.6,1.05,.93),toothMat),mesh(row(24,1,1.8,3.6,.6,.76),toothMat));
  lower.add(mesh(row(16,-1,3.0,6.8,1.0,.88),toothMat),mesh(row(22,-1,1.6,3.2,.55,.71),toothMat));
  /* the gums stop at the hinge. Anything behind it swings out through the neck in a turn */
  const gumG=new THREE.SphereGeometry(1,40,24);{const p=gumG.attributes.position;for(let i=0;i<p.count;i++)if(p.getZ(i)<0)p.setZ(i,p.getZ(i)*.12)}
  const gu=new THREE.Mesh(gumG,gumMat);gu.scale.set(R*.95,2.1,JL*.93);gu.position.y=-.5;upper.add(gu);const gl=gu.clone();gl.scale.x=R*.9;gl.position.y=.5;lower.add(gl);
  const tg=new THREE.CylinderGeometry(R*.84,R*.55,15,30,16,true);{const p=tg.attributes.position,c=[];for(let i=0;i<p.count;i++){const v=(p.getY(i)+7.5)/15,r=1+.08*sin(v*20);p.setX(i,p.getX(i)*r);p.setZ(i,p.getZ(i)*r);const k=v*v*v*.9;c.push(.33*k,.09*k,.08*k)}tg.setAttribute('color',new THREE.Float32BufferAttribute(c,3));tg.computeVertexNormals()}
  const throat=new THREE.Mesh(tg,throatMat);throat.rotation.x=PI/2;throat.position.z=-6;head.add(throat);/* short: a long one pokes through the skin when the neck bends */
  const plug=new THREE.Mesh(new THREE.CircleGeometry(R*.56,24),new THREE.MeshBasicMaterial({color:0x050202}));plug.position.z=-13.4;head.add(plug);
  /* the spines */
  const NF=52,fg=new THREE.ConeGeometry(1,1,8,5);{const p=fg.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)+.5;p.setXYZ(i,p.getX(i)*.35,t,p.getZ(i)*1.5-t*t*.9)}fg.computeVertexNormals()}
  const fins=new THREE.InstancedMesh(fg,hornMat,NF);fins.castShadow=true;fins.layers.enable(1);fins.frustumCulled=false;root.add(fins);
  const h=V(),hist=[],HN=ceil(LEN/STEP)+30;let yaw=0,open=0,since=0;
  const o={root,head,upper,lower,fins,get SPH(){return SPH},pos:h,hist,get yaw(){return yaw},set yaw(v){yaw=v},open:0,mark:1,sink:0,look:0,roll:0,spd:0,active:false,
    place(x,y,z,yw,T,follow){yaw=yw;h.set(x,y,z);hist.length=0;since=0;o.roll=0;o.sink=0;o.look=0;const off=y-dune(x,z);for(let i=HN;i>0;i--){const px=x-T.x*i*STEP,pz=z-T.z*i*STEP;hist.push({x:px,y:follow?dune(px,pz)+off:y-T.y*i*STEP,z:pz,w:yw})}o.active=true;root.visible=true},
    move(x,y,z,yw){yaw=yw;let l=hist[hist.length-1],d=hypot(x-l.x,y-l.y,z-l.z),n=0;while(d>=STEP&&n++<60){const t=STEP/d;l={x:lerp(l.x,x,t),y:lerp(l.y,y,t),z:lerp(l.z,z,t),w:yw};hist.push(l);d=hypot(x-l.x,y-l.y,z-l.z);
        /* the body cuts its furrow (or heaves a ridge, if it is under) as it passes: see plough() */
        if((since+=STEP)>=8){since=0;plough()}}
      if(hist.length>HN+800)hist.splice(0,700);h.set(x,y,z)},
    /* a point s metres behind the head. Behind the neck the body also swims from side to side */
    at(s,out){s=bodyS(s);const l=hist[hist.length-1],r=hypot(h.x-l.x,h.y-l.y,h.z-l.z);let A,B,t;if(s<r){A=h;B=l;t=s/r;out.w=yaw}else{const k=(s-r)/STEP,i=floor(k);A=hist[max(0,hist.length-1-i)];B=hist[max(0,hist.length-2-i)];t=k-i;out.w=A.w}
      out.x=lerp(A.x,B.x,t);out.y=lerp(A.y,B.y,t);out.z=lerp(A.z,B.z,t);
      out.y-=o.sink;const sw=ss(70,320,s)*7*o.mark*sin(s*.021-G.t*1.1);out.x+=cos(out.w)*sw;out.z-=sin(out.w)*sw;return out},
    frame(s,F,h=3){const a=o.at(max(0,s-h),qa),b=o.at(s+h,qb);F.T.set(a.x-b.x,a.y-b.y,a.z-b.z).normalize();const w=a.w;F.S.set(cos(w),0,-sin(w));F.S.addScaledVector(F.T,-F.S.dot(F.T)).normalize();F.N.crossVectors(F.T,F.S);
      /* it banks into a turn, and the roll dies away down its length */
      const ro=o.roll*exp(-s/210);if(abs(ro)>.001){const c=cos(ro),k=sin(ro);V5.copy(F.S);F.S.multiplyScalar(c).addScaledVector(F.N,-k);F.N.multiplyScalar(c).addScaledVector(V5,k)}
      const c=o.at(s,qc);F.P.set(c.x,c.y,c.z);return F},
    length(L){if(L===Body.len&&o.sized)return;o.sized=true;Body.len=L;Body.girth=lerp(.80,1,clamp((L-400)/400));for(let j=0;j<RINGS;j++)for(let i=0;i<M;i++)am[(j*M+i)*2+1]=bodyS(j*DS);g.attributes.aM.needsUpdate=true;let last=-1;for(let i=0;i<NF;i++){/* no crowding: drop the spines that would overlap */const k=floor(bodyS(80+i*14)/12);SHOW[i]=k!==last;last=k}},
    hide(){if(o.active)o.den={x:h.x,z:h.z,k:Song.m?.k};/* it stays down there, where it went */o.active=false;root.visible=false;for(let i=0;i<NW;i++)bulge[i].w=0},
    update(dt,t){if(!o.active)return;open=damp(open,o.open,5,dt);
      let q=0;for(let j=0;j<RINGS;j++){const s=j*DS;o.frame(s,FR);/* a slow muscle wave runs back along it */
        const r=bodyR(s)*(1+.03*sin(s*.05-t*2.4)*ss(50,160,s)),dr=(bodyR(s+DS)-bodyR(max(0,s-DS)))/(2*DS);
        for(let i=0;i<M;i++,q+=3){const c=CA[i],sn=SA[i],nx=FR.S.x*c+FR.N.x*sn,ny=FR.S.y*c+FR.N.y*sn,nz=FR.S.z*c+FR.N.z*sn,ex=c*r*1.06,ey=sn*r*.94;
          pos[q]=FR.P.x+FR.S.x*ex+FR.N.x*ey;pos[q+1]=FR.P.y+FR.S.y*ex+FR.N.y*ey;pos[q+2]=FR.P.z+FR.S.z*ex+FR.N.z*ey;
          nor[q]=nx+FR.T.x*dr;nor[q+1]=ny+FR.T.y*dr;nor[q+2]=nz+FR.T.z*dr}}
      ap.needsUpdate=an.needsUpdate=true;
      o.frame(0,FR);mt.makeBasis(FR.S,FR.N,FR.T);head.quaternion.setFromRotationMatrix(mt);head.rotateY(o.look);head.position.copy(FR.P);head.scale.setScalar(K);
      const br=sin(t*.9)*.012;upper.rotation.x=-open*.60-br;lower.rotation.x=open*.80+br;throat.visible=open>.04;
      for(let i=0;i<NF;i++){/* spines are bone: fixed size, aimed by a long stretch of back so small bends never flex them */const s=80+i*14,H=SHOW[i]===false?0:SPH[i];o.frame(s,FR,16);const r=bodyR(s);V1.copy(FR.P).addScaledVector(FR.N,r*.9);V2.copy(FR.S).multiplyScalar(H*.42);V3.copy(FR.N).multiplyScalar(H);V4.copy(FR.T).multiplyScalar(H*.5);mt.makeBasis(V2,V3,V4).setPosition(V1);fins.setMatrixAt(i,mt)}
      fins.instanceMatrix.needsUpdate=true;
      /* sand heaved up over whatever part of it is just under the surface, and a bow wave at the head */
      for(let i=0;i<NW-1;i++){const c=o.at(i*26,qa),top=c.y+BR*.94-dune(c.x,c.z),k=i===0?30:0;bulge[i].set(c.x+sin(c.w)*k,c.z+cos(c.w)*k,i?34:26,(top<-34?0:top<2?5*ss(-34,2,top):lerp(5,i?0:4,ss(2,16,top)))*(.12+.88*o.mark))}
    }};
  const SHOW=[],SPH=[...Array(NF)].map((_,i)=>(13+7*sin(i*.9))*bodyR(80+i*14)/BR+1),qa={},qb={},qc={},FR={P:V(),T:V(),S:V(),N:V()},mt=new THREE.Matrix4(),V1=V(),V2=V(),V3=V(),V4=V(),V5=V(),CA=[],SA=[];for(let i=0;i<M;i++){/* ring starts under the belly, so the skin's seam is never where the rider stands */CA.push(cos(i/RAD*2*PI-PI/2));SA.push(sin(i/RAD*2*PI-PI/2))}
  /* `mark` (0..1) is how hard it is really moving: set by whoever drives it. 0 leaves the dunes untouched.
     permanent mark left at the shoulders: a furrow with berms where it is out, a slumped ridge where it is not */
  function plough(){const c=o.at(38,qa),top=c.y+BR*.94-dune(c.x,c.z),low=c.y-BR*.94-dune(c.x,c.z);if(top<-30||low>2||o.mark<.05)return;const k=o.mark;
    if(top>4)Scar.dig(c.x,c.z,31,4.2*k*ss(4,18,top)*(1-ss(-14,2,low)),2.1*k);else Scar.dig(c.x,c.z,lerp(12,24,ss(-30,4,top)),k*lerp(.2,.9,ss(-30,4,top)),k*lerp(.25,1.1,ss(-30,4,top)))}
  root.visible=false;return o})();
