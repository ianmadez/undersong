'use strict';
/* ───────────── the murrow: shape, skin, and the path-following body ─────────────
   A blind burrower. Plain on purpose: wrinkled hide, pale belly, a hinged jaw, far too many teeth.
   No eyes, no lights. The only ornament is the row of spines down its back. */
const R=13,K=2.1,BR=R*K,DS=3,RINGS=361,LEN=DS*(RINGS-1),RAD=44,STEP=1.5,SEAT=48;/* 48 is the top of a skin fold: standing in the crease put the lines through the ridge ahead */
/* vM is metres on the hide: x = distance round from the spine, y = distance back from the neck */
const HIDE=NOISE+`
varying vec2 vM;varying float vGs;
/* where on its fold a point is: 0 at the front, tucked under the one ahead, 1 at the back lip that lies over the next */
float foldF(vec2 m){return fract(m.y/18.+(vn(vec2(sin(m.x/BRR)*2.+5.,m.y*.07))-.5)*.10);}
/* scutes: plates that have cracked apart as it grew. x: how deep in a crack, y: which plate */
vec2 scute(vec2 m,float z){m/=z;m+=.35*vec2(vn(m*.9),vn(m*.9+7.));vec2 b=floor(m);float a=9.,c=9.,id=0.;for(int i=-1;i<2;i++)for(int j=-1;j<2;j++){vec2 g=b+vec2(float(i),float(j)),q=g+vec2(hs(g),hs(g+31.7))*.86-m;float d=dot(q,q);if(d<a){c=a;a=d;id=hs(g+3.1);}else if(d<c)c=d;}return vec2(sqrt(c)-sqrt(a),id);}
/* fw: metres of hide to a pixel, taken from the distance. Taken from the triangles it jumps at every edge */
vec4 hideAll(vec2 m,float fw){float f=foldF(m),back=smoothstep(-.35,.35,cos(m.x/BRR)),lip=smoothstep(.80,.93,f)*(1.-smoothstep(.965,1.,f)),cr=1.-smoothstep(0.,.075,f)*(1.-smoothstep(.962,1.,f));
  vec2 a=scute(m*vec2(1.,.72),2.1),b=scute(m*vec2(1.,.8)+17.,.72);float ca=1.-smoothstep(.0,.07+.07*vn(m*.4),a.x),cb=(1.-smoothstep(.02,.22,b.x))*(1.-smoothstep(.06,.30,fw))*smoothstep(.25,.6,vn(m*.23+3.));
  float wr=abs(sin(m.y*1.5+vn(m*.18)*4.)),lw=vn(vec2(m.x*.16,m.y*1.25));
  /* old wounds: long, pale, raised at the edges */float w1=abs(vn(vec2(m.x*.10+m.y*.045,m.y*.019+4.))-.5),sg=smoothstep(.56,.68,vn(m*.031+9.)),sc=(1.-smoothstep(.0,.05,w1))*sg,se=smoothstep(.04,.07,w1)*(1.-smoothstep(.07,.13,w1))*sg;
  float h=back*(.16*(a.y-.5)-mix(.05,.17,smoothstep(.012,.14,fw))*ca-.03*cb)+(1.-back)*(.26*lw+.16*wr)+.16*lip-1.25*cr-.20*sc+.14*se+.05*vn(m*4.3)+.10*vn(m*1.7);
  return vec4(h,ca*back,cr,sc);}
`.replaceAll('BRR',BR.toFixed(2));
const HIDE_COL=`
  vec4 hA=hideAll(vM,length(vViewPosition)*.0017);float hh=hA.x,up=cos(vM.x/${BR.toFixed(2)}),px=length(fwidth(vM));
  {float n=vn(vM*.11),g=vn(vM*2.6)*.5+vn(vM*.6)*.5,f=foldF(vM),near=1.-smoothstep(.25,1.6,px);vec2 a=scute(vM*vec2(1.,.72),2.1);
    vec3 c=mix(vec3(.075,.074,.092),vec3(.205,.185,.195),n*.55+g*.45);
    /* no two plates quite the same shade, and horn-pale where they are worn */c*=mix(1.,.72+.56*a.y,smoothstep(-.3,.4,up)*mix(.45,1.,near));
    c=mix(c,vec3(.33,.27,.23),smoothstep(.62,.95,f)*(1.-smoothstep(.965,1.,f))*(.25+.45*g)*smoothstep(-.5,.5,up));
    c=mix(c,vec3(.50,.42,.385)*(.72+.42*g),smoothstep(.02,-.6,up+(n-.5)*.4));
    c=mix(c,vec3(.52,.39,.34),hA.w*.55);
    /* cracks and creases are dark at the bottom, and the wide ones hold sand */c*=1.-.66*hA.y*near;c*=1.-.80*hA.z;
    c*=.80+.34*vn(vM*vec2(.9,1.3));
    float dustT=smoothstep(.25,.98,up+(g-.5)*.9);c=mix(c,vec3(.42,.185,.095),dustT*(.16-.10*hA.y+.20*vn(vM*.35))+smoothstep(.0,.16,f)*(1.-smoothstep(.16,.42,f))*.34*smoothstep(-.1,.7,up));
    /* the lips: softer, raw, cracked lengthwise */float lp=smoothstep(-6.,-16.,vM.y)*(1.-smoothstep(.02,.30,abs(up)));c=mix(c,vec3(.27,.115,.095)*(.65+.6*vn(vec2(vM.x*3.,vM.y*.25))),lp*.75);
    /* where it goes into the sand the sand rides up it: no hard line */float sk=vn(vM*.22)*.6+vn(vM*1.3)*.4,sb=smoothstep(6.5,-.5,vGs+(sk-.5)*9.);c=mix(c,mix(vec3(.36,.125,.062),vec3(.60,.265,.125),.3+.5*sk)*.9,sb*.92);
    diffuseColor.rgb=c;}
`;
const hideMat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.8,metalness:0});
hideMat.onBeforeCompile=s=>{
  s.vertexShader='varying vec2 vM;varying float vGs;attribute vec2 aM;\n'+DUNE+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvM=aM;').replace('#include <project_vertex>','{vec3 q=(modelMatrix*vec4(transformed,1.)).xyz;vGs=q.y-dune(q.xz);}\n#include <project_vertex>');
  s.fragmentShader=HIDE+s.fragmentShader.replace('#include <color_fragment>',HIDE_COL+'\ndiffuseColor.rgb*=diffuse;\n')
   .replace('#include <normal_fragment_maps>',`{float k=hh,kf=(1.-smoothstep(.5,2.6,px))*.8;vec3 vp=-vViewPosition,sx=dFdx(vp),sy=dFdy(vp),r1=cross(sy,normal),r2=cross(normal,sx);
     float dt=dot(sx,r1);vec3 g=sign(dt)*kf*(dFdx(k)*r1+dFdy(k)*r2);normal=normalize(abs(dt)*normal-g);}`)};
const hornMat=new THREE.MeshStandardMaterial({color:0x6f5c4a,roughness:.65,bumpMap:grit,bumpScale:5});
const toothMat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.38});
const gumMat=new THREE.MeshStandardMaterial({color:0x4c1b19,roughness:.75,bumpMap:grit,bumpScale:1.5,side:THREE.DoubleSide});
const throatMat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.5,side:THREE.DoubleSide});
/* The mesh is always built LEN long. A shorter murrow is the same head and shoulders with everything behind them drawn
   up, and a young one is slimmer too. `bodyS` turns a distance on the mesh into real metres behind the head */
const Body={len:800,girth:1},bodyS=s=>s<=140?s:140+(s-140)*(Body.len-140)/(LEN-140);
const bodyR=s=>{const neck=lerp(.93,1,ss(0,70,s)),tail=(1-.92*Math.pow(ss(LEN*.45,LEN,s),1.3))*sqrt(max(0,1-clamp((s-LEN+15)/15)**2))/* closed at the tip */,f=(bodyS(s)/18)%1;/* every fold widens towards its back lip and drops onto the next, like tiles */return BR*neck*tail*(1-(1-Body.girth)*ss(90,260,s))*(1-.068*(1-ss(0,.62,f)*(1-ss(.84,1,f))))};
/* The tail. Behind the middle of it the body thins, so its middle line has to come down or the end of it hangs in the air:
   from there back it lies on the sand it is crossing. `whip` (0..1) is the way it thrashes once nobody is holding it: waves run
   back along it, growing to the tip, and the end lifts and slaps down. Shared by your murrow and everybody else's.
   s: metres behind the head, L: how long it is, o: the point, g: the sand there. Returns how far it swings to the side */
function tailAt(s,L,o,g,whip){const u=s/L;if(u<.45)return 0;const r=BR*(1-.92*Math.pow(ss(.45,1,u),1.3)),lie=g+r*.3,a=o.y-g;if(o.y>lie)o.y=lerp(o.y,lie,ss(.5,.8,u)*(1-ss(45,85,a)));if(whip<.01)return 0;
  const e=ss(.5,1,u)**2,near=ss(-r-8,-r*.3,a);o.y+=whip*e*e*near*15*Math.pow(max(0,sin(G.t*1.5-s*.013)),1.5);return whip*e*19*sin(s*.030-G.t*2.3)}
const Worm=(()=>{
  const M=RAD+1,pos=new Float32Array(RINGS*M*3),nor=new Float32Array(RINGS*M*3),am=new Float32Array(RINGS*M*2),ix=[];
  for(let j=0;j<RINGS;j++)for(let i=0;i<M;i++){const q=j*M+i;am[q*2]=(.5-i/RAD)*2*PI*BR;am[q*2+1]=j*DS;if(j<RINGS-1&&i<RAD)ix.push(q,q+M,q+1,q+M,q+M+1,q+1)}
  const g=new THREE.BufferGeometry(),ap=new THREE.BufferAttribute(pos,3),an=new THREE.BufferAttribute(nor,3);
  g.setAttribute('position',ap);g.setAttribute('normal',an);g.setAttribute('aM',new THREE.BufferAttribute(am,2));g.setIndex(ix);
  const body=mesh(g,hideMat);body.frustumCulled=false;const root=new THREE.Group;root.add(body);scene.add(root);
  /* head: a blunt snout that carries the body's line straight through, split by a long hinged jaw */
  const JL=35,wide=z=>1.04-.24*z*z;
  const jawGeo=up=>{const s=new THREE.SphereGeometry(1,96,64),p=s.attributes.position,a=[];
    for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i)*up,z=p.getZ(i),zf=max(z,0),flat=y<0;
      const X=x*R*wide(zf),Z=z>0?Math.pow(z,.78)*JL*(up>0?1:1.13):z*9;/* underbite */let Y=flat?y*1.3:Math.pow(y,.86)*R*(up>0?.84:.62)*(1-.2*zf*zf);
      if(!flat)Y+=(fbm(X*.09+5,Y*.1,Z*.07)-.5)*3.4*y;
      /* the skin of the face bunches into three rolls towards the neck, and the lips are thick */{const q=clamp(Z/20),w=Z>0&&Z<21?.045*(1-q)*(1-abs(((Z/7)%1)*2-1)**3):0,l=!flat&&y<.30&&Z>2?.055*exp(-(((y-.12)/.10)**2)):0;const k=1+w+l;p.setX(i,X*k);if(!flat)Y*=1+w;}
      p.setXYZ(i,p.getX(i)===x?X:p.getX(i),Y*up,Z);a.push((up>0?atan2(X,Y*up):abs(atan2(X,Y*up)))*BR,-Z*K)}
    s.setAttribute('aM',new THREE.Float32BufferAttribute(a,2));s.computeVertexNormals();return s};
  const upper=new THREE.Group,lower=new THREE.Group,head=new THREE.Group;head.add(upper,lower);root.add(head);
  upper.add(mesh(jawGeo(1),hideMat));lower.add(mesh(jawGeo(-1),hideMat));
  /* teeth: uneven, back-curved, stained at the root. The big ones are 7 to 16 m, the player is 1.8 m */
  const vn3=(a,b)=>h3(floor(a/10),b,5);
  const row=(n,up,a0,b0,w,ins)=>mergeGeometries([...Array(n)].map((_,i)=>{const a=lerp(-1.42,1.42,(i+(up>0?.5:.15))/n)+(h3(i,up,n)-.5)*.07,l=lerp(a0,b0,h3(i,up+3,n))*(.75+.35*cos(a)),r=w*(.75+.5*h3(i,up+7,n))*(.6+l/b0*.5),c=new THREE.ConeGeometry(r,l,9,7),p=c.attributes.position,col=[];
    for(let j=0;j<p.count;j++){const t=(p.getY(j)+l/2)/l;p.setZ(j,p.getZ(j)-t*t*l*.3);const q=ss(.0,.45,t);const st=.86+.28*vn3(j,i);col.push(lerp(.17,.80,q)*st,lerp(.08,.69,q)*st,lerp(.05,.53,q)*st)}
    c.setAttribute('color',new THREE.Float32BufferAttribute(col,3));if(up>0)c.rotateZ(PI);c.translate(0,-up*l*.42,0);c.rotateZ((h3(i,2,n)-.5)*.22);c.rotateY(a);
    const zf=max(0,cos(a));c.translate(sin(a)*R*ins*wide(zf),0,Math.pow(zf,.78)*JL*(up>0?1:1.13)*(ins+.03));c.computeVertexNormals();return c}));
  upper.add(mesh(row(17,1,3.4,7.6,1.05,.93),toothMat),mesh(row(24,1,1.8,3.6,.6,.76),toothMat));
  lower.add(mesh(row(16,-1,3.0,6.8,1.0,.88),toothMat),mesh(row(22,-1,1.6,3.2,.55,.71),toothMat));
  /* the gums stop at the hinge. Anything behind it swings out through the neck in a turn */
  const gumG=new THREE.SphereGeometry(1,64,56);{const p=gumG.attributes.position;for(let i=0;i<p.count;i++){if(p.getZ(i)<0)p.setZ(i,p.getZ(i)*.12);/* ridges across the roof of the mouth */const z=p.getZ(i),x=p.getX(i);p.setY(i,p.getY(i)*(1+.38*sin(z*34+x*x*5)*(1-x*x)))}gumG.computeVertexNormals()}
  const gu=new THREE.Mesh(gumG,gumMat);gu.scale.set(R*.95,1.45,JL*.93);gu.position.y=-.5;upper.add(gu);const gl=gu.clone();gl.scale.x=R*.9;gl.position.y=.5;lower.add(gl);
  const gul=[],tg=/* narrower than the skull and the neck round it, or it shows through the top of the head */new THREE.CylinderGeometry(R*.75,R*.52,15,30,16,true);{const p=tg.attributes.position,c=[];for(let i=0;i<p.count;i++){const v=(p.getY(i)+7.5)/15,r=1+.04*sin(v*20);p.setX(i,p.getX(i)*r);p.setZ(i,p.getZ(i)*r);const k=v*v*v*.9;c.push(.33*k,.09*k,.08*k)}tg.setAttribute('color',new THREE.Float32BufferAttribute(c,3));tg.computeVertexNormals()}
  /* and it does not stop at the lips: three rings of teeth, all leaning the way you would be going */
  for(const[z,rr,n,l]of[[-.5,.80,17,3.6],[-5,.71,15,3.0],[-9.5,.62,13,2.4]]){const ring=mergeGeometries([...Array(n)].map((_,i)=>{const a=i/n*2*PI+z,L=l*(.75+.5*h3(i,z+40,3)),c=new THREE.ConeGeometry(.42*L/3,L,7,4),p=c.attributes.position,col=[];for(let j=0;j<p.count;j++){const q=ss(.05,.6,p.getY(j)/L+.5);col.push(lerp(.16,.62,q),lerp(.07,.52,q),lerp(.05,.40,q))}c.setAttribute('color',new THREE.Float32BufferAttribute(col,3));c.translate(0,L*.42,0);c.rotateZ(PI);c.rotateX(.75);c.translate(0,R*rr,0);c.rotateZ(a);c.translate(0,0,z);return c}));const t=mesh(ring,toothMat);t.castShadow=false;head.add(t);gul.push(t)}
  const throat=new THREE.Mesh(tg,throatMat);throat.rotation.x=PI/2;throat.position.z=-6;head.add(throat);/* short: a long one pokes through the skin when the neck bends */
  const plug=new THREE.Mesh(new THREE.CircleGeometry(R*.56,24),new THREE.MeshBasicMaterial({color:0x050202}));plug.position.z=-13.4;head.add(plug);
  /* the spines */
  const NF=52,fg=new THREE.ConeGeometry(1,1,8,5);{const p=fg.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)+.5;p.setXYZ(i,p.getX(i)*.35,t,p.getZ(i)*1.5-t*t*.9)}fg.computeVertexNormals()}
  const fins=new THREE.InstancedMesh(fg,hornMat,NF);fins.castShadow=true;fins.layers.enable(1);fins.frustumCulled=false;root.add(fins);
  const h=V(),hist=[],HN=ceil(LEN/STEP)+30;let yaw=0,open=0,since=0;
  const o={root,head,upper,lower,fins,get SPH(){return SPH},pos:h,hist,get yaw(){return yaw},set yaw(v){yaw=v},open:0,mark:1,sink:0,look:0,roll:0,spd:0,whip:0,active:false,
    place(x,y,z,yw,T,follow){yaw=yw;h.set(x,y,z);hist.length=0;since=0;o.roll=0;o.sink=0;o.whip=0;o.look=0;const off=y-dune(x,z);for(let i=HN;i>0;i--){const px=x-T.x*i*STEP,pz=z-T.z*i*STEP;{const g=dune(px,pz);hist.push({x:px,y:follow?g+off:y-T.y*i*STEP,z:pz,w:yw,g})}}o.active=true;root.visible=true},
    move(x,y,z,yw){yaw=yw;let l=hist[hist.length-1],d=hypot(x-l.x,y-l.y,z-l.z),n=0;while(d>=STEP&&n++<60){const t=STEP/d;l={x:lerp(l.x,x,t),y:lerp(l.y,y,t),z:lerp(l.z,z,t),w:yw};l.g=dune(l.x,l.z);hist.push(l);d=hypot(x-l.x,y-l.y,z-l.z);
        /* the body cuts its furrow (or heaves a ridge, if it is under) as it passes: see plough() */
        if((since+=STEP)>=8){since=0;plough()}}
      if(hist.length>HN+800)hist.splice(0,700);h.set(x,y,z)},
    /* takes over the shape of another body: points `st` metres apart, the last one nearest the head */
    wear(H,st,p,yw){const n=H.length-1;yaw=yw;h.set(p.x,p.y,p.z);hist.length=0;for(let i=HN;i>=0;i--){const k=clamp(n-i*STEP/st,0,n),a=floor(k),A=H[a],B=H[min(n,a+1)],t=k-a;hist.push({x:lerp(A.x,B.x,t),y:lerp(A.y,B.y,t),z:lerp(A.z,B.z,t),w:lerp(A.w,B.w,t),g:lerp(A.g,B.g,t)})}since=0;o.roll=o.sink=o.whip=o.look=0;o.mark=1;o.active=true;root.visible=true},
    /* a point s metres behind the head. Behind the neck the body also swims from side to side */
    at(s,out){s=bodyS(s);const l=hist[hist.length-1],r=hypot(h.x-l.x,h.y-l.y,h.z-l.z);let A,B,t;if(s<r){A=h;B=l;t=s/r;out.w=yaw}else{const k=(s-r)/STEP,i=floor(k);A=hist[max(0,hist.length-1-i)];B=hist[max(0,hist.length-2-i)];t=k-i;out.w=A.w}
      out.x=lerp(A.x,B.x,t);out.y=lerp(A.y,B.y,t);out.z=lerp(A.z,B.z,t);
      const tw=tailAt(s,Body.len,out,lerp(A.g??B.g,B.g,t),o.whip);out.y-=o.sink;const sw=ss(70,320,s)*7*o.mark*sin(s*.021-G.t*1.1)+tw;out.x+=cos(out.w)*sw;out.z-=sin(out.w)*sw;return out},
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
      const br=sin(t*.9)*.012;upper.rotation.x=-open*.60-br;lower.rotation.x=open*.80+br;throat.visible=open>.10;for(const t of gul)t.visible=throat.visible;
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
