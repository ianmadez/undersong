'use strict';
/* ───────────── the Assay ─────────────
   Prospectors from a heavier world, here for skylode. Their outposts are very rare. Everything stands on
   cushioned feet, because they have learned what footsteps do here. Nobody is
   ever home: they work the camps and the Flicker from orbit. Rob one and the Flicker comes. */
const asHull=solid(new THREE.MeshStandardMaterial({color:0xb9ad98,roughness:.55,metalness:.35,bumpMap:grit,bumpScale:1.2})),asDark=solid(new THREE.MeshStandardMaterial({color:0x2b2a2e,roughness:.6,metalness:.5})),asRed=solid(new THREE.MeshStandardMaterial({color:0x9c2317,roughness:.6})),asGlow=new THREE.MeshStandardMaterial({color:0,emissive:0xffa24a,emissiveIntensity:2.2});
const geoAt=(g,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{g.rotateX(rx);g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z);return g.index?g.toNonIndexed():g};
const cyl=(a,b,h,n=16)=>new THREE.CylinderGeometry(a,b,h,n);
const MAST=46,CREW=0;/* Assayers per camp. None for now: they run the camps from orbit. `man()` still builds one */
/* camps that are always there: one near the start, then one about every 4 km toward Mons Crescida */
const CAMPS=[[3,-2],[10,-2],[17,-3],[24,-4],[31,-6]].map(([X,Z])=>({X,Z,x:X*560,z:Z*560}));
const Outpost={live:[],
  /* a pod: squat drum on three jointed legs with wide soft feet */
  pod(R,H,Y){const h=[],d=[],g=[];h.push(geoAt(cyl(R*.82,R,H,12),0,Y+H/2),geoAt(cyl(R*.42,R*.82,H*.35,12),0,Y+H*1.17));d.push(geoAt(cyl(R*1.04,R*1.04,.35,12),0,Y+.2),geoAt(cyl(R*.9,R*.9,.25,12),0,Y+H*.98));g.push(geoAt(cyl(R*.985,R*.985,.28,12),0,Y+H*.55));
    for(let i=0;i<3;i++){const a=i*2.094+.5,c=cos(a),s=sin(a);d.push(geoAt(cyl(.22,.3,Y+1.4,8),c*R*1.12,(Y+.6)/2,s*R*1.12,0,-a,.22),geoAt(cyl(1.0,1.5,.5,18),c*R*1.32,.1,s*R*1.32));h.push(geoAt(new THREE.TorusGeometry(1.35,.28,8,20),c*R*1.32,.2,s*R*1.32,PI/2))}
    return[[h,asHull],[d,asDark],[g,asGlow]]},
  parts(list,par){for(const[l,m]of list)if(l.length)par.add(mesh(mergeGeometries(l.map(g=>{for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);return g})),m))},
  add(x,z,a,key){const g=new THREE.Group;g.position.set(x,0,z);const o={g,x,z,r:8,type:'outpost',near:190,key,men:[],lodes:[],y:dune(x,z)};const at=(r,t)=>[cos(t+a)*r,sin(t+a)*r],put=(r,t,list)=>{const s=new THREE.Group,[px,pz]=at(r,t);s.position.set(px,dune(x+px,z+pz)-.2,pz);s.rotation.y=-t-a;this.parts(list,s);g.add(s);return s};
    /* the hub, with its tall mast */
    const hub=put(0,0,this.pod(7,5.5,3.4)),post=[],rd=[];post.push(geoAt(cyl(.55,1.0,MAST-8,10),0,8+(MAST-8)/2));for(let i=0;i<9;i++)post.push(geoAt(new THREE.TorusGeometry(1.0,.16,6,14),0,14+i*3.4,0,PI/2));rd.push(geoAt(cyl(.05,.75,3.4,8),0,MAST+1.5));for(const s of[-1,1])post.push(geoAt(cyl(.07,.07,26,5),s*4,22,0,0,0,s*.3));this.parts([[post,asDark],[rd,asRed]],hub);
    for(const[r,t,R]of[[24,.4,4.2],[27,2.3,5],[23,4.3,3.8]]){put(r,t,this.pod(R,3.6,2.6));const[px,pz]=at(r/2+1,t),tb=mesh(cyl(.8,.8,r-R-5,10),asDark);tb.position.set(px,lerp(o.y,dune(x+px,z+pz),.5)+5,pz);tb.rotation.set(0,-t-a,PI/2,'YXZ');g.add(tb)}
    /* drill frame, always turning */
    const fr1=[],bt=[];for(let i=0;i<4;i++){const t=i*PI/2+.78;fr1.push(geoAt(cyl(.16,.24,13,6),cos(t)*2.6,6.2,sin(t)*2.6,0,-t,.22))}fr1.push(geoAt(cyl(1.1,1.1,1.2,10),0,12.4));const D=put(38,1.35,[[fr1,asDark]]);for(let i=0;i<9;i++)bt.push(geoAt(new THREE.TorusGeometry(.62,.13,5,12,4.6),0,.6+i*1.2,0,PI/2,i*.8));bt.push(geoAt(cyl(.2,.32,12,8),0,6));o.bit=mesh(mergeGeometries(bt),asHull);D.add(o.bit);
    /* open crates of skylode */
    for(let i=0;i<3;i++){const t=3.2+i*.33,r=15+i*1.6,[px,pz]=at(r,t),y=dune(x+px,z+pz),b=mesh(new THREE.BoxGeometry(2.1,.9,1.5),i%2?asRed:asHull);b.position.set(px,y+.35,pz);b.rotation.y=t+i;g.add(b);const l=Lode.make(g,key+':c'+i,px,y+.75,pz,.9);if(l){l.wx=x+px;l.wz=z+pz;o.lodes.push(l)}}
    for(let i=0;i<CREW;i++){const m=this.man();m.hx=0;m.t=rnd(9);m.yaw=rnd(6.28);const[px,pz]=at(rnd(13,30),i*1.05);m.x=m.tx=x+px;m.z=m.tz=z+pz;scene.add(m.g);o.men.push(m)}
    /* flattest place at the edge of camp, for the ship */{let b=1e9;for(let i=0;i<16;i++){const px=x+sin(i*.393)*60,pz=z+cos(i*.393)*60,y=dune(px,pz),s=abs(dune(px+7,pz)-y)+abs(dune(px-7,pz)-y)+abs(dune(px,pz+7)-y)+abs(dune(px,pz-7)-y);if(s<b){b=s;o.pad=[px,pz]}}}
    scene.add(g);this.live.push(o);return o},
  /* an Assayer: low, wide, four short legs, built for three times this gravity */
  man(){const g=new THREE.Group,b=[],d=[],e=[],s=new THREE.SphereGeometry(.62,18,12);s.scale(1.05,.62,1.2);b.push(geoAt(s,0,.98));const c=new THREE.SphereGeometry(.3,14,10);c.scale(1.1,.85,1);d.push(geoAt(c,0,1.12,.66));e.push(geoAt(new THREE.BoxGeometry(.34,.045,.05),0,1.16,.95));for(const j of[-.42,.1,.55]){const t=new THREE.TorusGeometry(.63-abs(j)*.28,.05,6,22);t.scale(1.06,.66,1);d.push(geoAt(t,0,1.0,j*.9))}for(const k of[-1,1]){d.push(geoAt(cyl(.075,.06,.85,7),k*.52,.72,.62,-.5,0,k*.15));b.push(geoAt(new THREE.CapsuleGeometry(.12,.3,4,8),k*.38,1.42,-.25,PI/2))}d.push(geoAt(cyl(.014,.02,.8,5),.3,1.75,-.45,-.2));
    this.parts([[b,asHull],[d,asDark],[e,asGlow]],g);const legs=[[1,1],[-1,1],[1,-1],[-1,-1]].map(([i,j])=>{const l=new THREE.LatheGeometry([[.02,.02],[.2,0],[.17,-.2],[.1,-.42],[.13,-.55],[.25,-.66],[.27,-.73],[.02,-.74]].map(p=>new THREE.Vector2(p[0],p[1])),12);const o=mesh(l,asDark);o.position.set(i*.4,.72,j*.42);g.add(o);return o});return{g,legs,x:0,z:0,tx:0,tz:0,yaw:0,sp:0,t:0}},
  drop(o){for(const m of o.men)scene.remove(m.g);this.live.splice(this.live.indexOf(o),1)},
  tick(dt){for(const o of this.live){const pd=hypot(o.x-P.pos.x,o.z-P.pos.z);if(pd>600)continue;o.bit.rotation.y+=dt*2.2;if(pd<230&&G.state==='walk')Story.once('assay');
      for(const m of o.men){m.t-=dt;const dx=P.pos.x-m.x,dz=P.pos.z-m.z,d=hypot(dx,dz),stare=d<17||Flicker.hunt>0&&d<80;let ty=m.yaw,go=0;if(stare)ty=atan2(dx,dz);else{const ex=m.tx-m.x,ez=m.tz-m.z;if(hypot(ex,ez)>1){ty=atan2(ex,ez);go=1}else if(m.t<0){m.t=rnd(3,11);const a=rnd(6.28),r=rnd(12,33);m.tx=o.x+cos(a)*r;m.tz=o.z+sin(a)*r}}
        m.sp=damp(m.sp,go*1.15,3,dt);const e=atan2(sin(ty-m.yaw),cos(ty-m.yaw));m.yaw+=clamp(e,-1,1)*2*dt;m.x+=sin(m.yaw)*m.sp*dt;m.z+=cos(m.yaw)*m.sp*dt;m.hx+=m.sp*dt*3.4;m.g.position.set(m.x,groundH(m.x,m.z)-.03+abs(sin(m.hx))*.03,m.z);m.g.rotation.set(0,m.yaw,sin(m.hx)*.035*m.sp);m.legs.forEach((l,i)=>l.rotation.x=sin(m.hx+(i===0||i===3?0:PI))*.42*m.sp)}
      if(G.state==='walk')for(const l of o.lodes)if(hypot(l.wx-P.pos.x,l.wz-P.pos.z)<2.4){Lode.take(l,o.lodes);Flicker.alarm();break}}}};
