'use strict';
/* ───────────── the Flicker ─────────────
   The Assay's prospecting ship. A machine: faceted hull, ram on the nose, four stiff blades that beat
   too fast to see, a lift ring underneath. Nobody is aboard: the Assay steer it from orbit. It hammers cliffs for skylode, then always flies straight home to its
   nearest camp, so following it leads you there. Rob a camp and it hammers the sand beside you instead.
   Press E beside it on the ground to take it; js/game/fly.js does the flying.
   away -> fly -> prospect -> fly home -> land -> park;  robbed: circle -> land -> drum -> circle */
const Flicker=(()=>{const root=new THREE.Group;root.visible=false;scene.add(root);
  const M=(c,r,k)=>new THREE.MeshStandardMaterial({color:c,roughness:r,metalness:k,flatShading:true,side:THREE.DoubleSide}),dark=M(0x26272c,.5,.65),plate=M(0xb3a892,.5,.4),red=M(0x9c2317,.55,.2),glass=new THREE.MeshStandardMaterial({color:0x0b1216,roughness:.12,metalness:.8}),lift=new THREE.MeshStandardMaterial({color:0,emissive:0x3fd8c0,emissiveIntensity:2.4});
  const lat=(p,n=8)=>{const g=new THREE.LatheGeometry(p.map(q=>new THREE.Vector2(q[0],q[1])),n);g.rotateY(PI/n);g.rotateX(PI/2);return g},box=(a,b,c)=>new THREE.BoxGeometry(a,b,c),slab=(pts,d)=>{const s=new THREE.Shape(pts.map(p=>new THREE.Vector2(...p)));return new THREE.ExtrudeGeometry(s,{depth:d,bevelEnabled:true,bevelSize:.06,bevelThickness:.06,bevelSegments:1})};
  /* +z is forward, about 16 m long; the feet reach 3 m below the origin */
  const D=[],L=[],R=[],G1=[],K=[];{const h=lat([[.4,-5.6],[1.0,-5.0],[1.4,-2.4],[1.5,.4],[1.15,3.0],[.7,4.4],[.02,4.6]]);h.scale(1.15,.82,1);D.push(geoAt(h));
    for(const s of[-1,1]){L.push(geoAt(box(.22,.85,4.4),s*1.66,.15,-.3),geoAt(box(.2,.6,2.0),s*1.36,.1,3.0,0,-s*.2));D.push(geoAt(cyl(.62,.52,3.4,10),s*1.55,.35,-4.7,PI/2));L.push(geoAt(new THREE.TorusGeometry(.64,.1,6,14),s*1.55,.35,-3.4));K.push(geoAt(cyl(.44,.44,.1,14),s*1.55,.35,-6.42,PI/2))}
    L.push(geoAt(box(1.5,.18,3.6),0,1.2,-1.9),geoAt(box(1.3,.16,1.5),0,.93,3.9,.2));for(const z of[-3.2,-2.4,-1.6])D.push(geoAt(box(1.0,.12,.3),0,1.34,z));
    const fin=slab([[-1.2,0],[-5.3,2.9],[-6.4,2.9],[-5.3,0]],.16);fin.rotateY(-PI/2);R.push(geoAt(fin,.08,1.2,0));D.push(geoAt(cyl(.5,.62,2.2,8),0,-.2,5.1,PI/2));
    const c=new THREE.SphereGeometry(1,12,8);c.scale(.78,.6,1.75);G1.push(geoAt(c,0,.98,1.9));for(const z of[1.0,2.3])D.push(geoAt(new THREE.TorusGeometry(.8,.06,5,18),0,.95,z));
    D.push(geoAt(new THREE.TorusGeometry(1.7,.3,8,24),0,-1.25,-.2,PI/2));K.push(geoAt(new THREE.TorusGeometry(1.7,.13,6,28),0,-1.52,-.2,PI/2))}
  Outpost.parts([[D,dark],[L,plate],[R,red],[G1,glass],[K,lift]],root);
  /* the ram: a square chisel on a piston */
  const ram=new THREE.Group;root.add(ram);{const t=new THREE.ConeGeometry(.42,1.5,4);Outpost.parts([[[geoAt(cyl(.2,.2,3,8),0,-.2,6.6,PI/2)],plate],[[geoAt(t,0,-.2,8.7,PI/2)],dark]],ram)}
  /* four long stiff blades that beat 23 times a second. Too fast to follow, so each one also has a `fan`: the smear
     it leaves, darkest where the blade turns round. Parked, they lie folded back along the hull */
  const AMP=.40,fanMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,uniforms:{uB:{value:0},uT:U.uT,uLit:U.uLit},vertexShader:'varying vec2 vQ;void main(){vQ=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`varying vec2 vQ;uniform float uB,uT;uniform vec3 uLit;void main(){float r=length(vQ),a=atan(vQ.y,abs(vQ.x))/${f(AMP)};float dwell=.30/sqrt(max(.05,1.-a*a*.96)),st=.5+.5*sin(a*9.+uT*61.),s2=.5+.5*sin(a*4.-uT*37.+r*.6);float al=uB*(dwell*.62+.20*st*s2)*smoothstep(.9,2.2,r)*smoothstep(8.9,8.2,r);al*=.8+.35*smoothstep(7.4,8.3,r);gl_FragColor=vec4((vec3(.055,.052,.06)+vec3(.55,.44,.34)*st*s2*.30)*uLit,min(al*1.5,.72));}`});
  const wings=[[1,1.2,0],[-1,1.2,0],[1,-1.5,PI],[-1,-1.5,PI]].map(([s,z,ph])=>{const w=new THREE.Group,h=new THREE.Group;h.position.set(s*1.25,z>0?.75:.5,z);root.add(h);h.add(w);const g=slab([[0,.34],[2.6,.60],[7.9,.44],[8.7,.05],[8.0,-.34],[0,-.42]].map(q=>[q[0]*s,q[1]]),.05);g.rotateX(PI/2);const v=[];for(let i=0;i<5;i++)v.push(geoAt(box(.07,.05,.9),s*(1.8+i*1.35),.07,.06));Outpost.parts([[[geoAt(g),geoAt(cyl(.34,.34,.8,8),0,0,0,PI/2)],dark],[[geoAt(box(8.0,.12,.12),s*4.1,.05,.30),...v],plate]],w);
    const fan=new THREE.Mesh(new THREE.RingGeometry(.9,8.9,20,1,(s>0?0:PI)-AMP,AMP*2),fanMat);fan.renderOrder=60;fan.rotation.y=-s*.10;h.add(fan);return{s,w,h,ph,fan}});
  const legs=[[0,2.6,0],[1.25,-2.4,.22],[-1.25,-2.4,-.22]].map(([x,z,a])=>{const l=new THREE.Group;l.position.set(x,-.7,z);Outpost.parts([[[geoAt(cyl(.13,.17,2.1,7),0,-1.05,0,0,0,a),geoAt(cyl(.5,.7,.24,12),a*2.1,-2.18,0)],dark]],l);root.add(l);return l});
  const S={mode:'away',t:25,wait:0,hunt:0,fuel:100,mine:false,pos:V(),vel:V(),tgt:V(),n:V(0,0,1),q:new THREE.Quaternion(),q0:new THREE.Quaternion(),p0:V(),sweep:0,peck:0,drum:0,cl:0,home:null,root,next:'',H:3.0,yaw:0,aimQ:null};
  const mb=new THREE.Matrix4(),q1=new THREE.Quaternion(),a1=V(),a2=V(),a3=V(),a4=V(),sn=V();
  S.aim=(f,u)=>{a1.crossVectors(u,f).normalize();a2.crossVectors(f,a1);mb.makeBasis(a1,a2,f);return q1.setFromRotationMatrix(mb)};
  S.aimQ=q1;const face=(x,z,p=0)=>S.aim(a3.set(x,p,z).normalize(),UP0);
  /* every flying move ends here. Keeps the whole ship, not just its middle, out of sand, rock and towers.
     Returns how hard it hit */
  const DIR=[[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]];
  S.solid=(p,v,low=5)=>{let hit=0;S.touch=false;const g=max(groundH(p.x,p.z),dune(p.x+6,p.z)-1,dune(p.x-6,p.z)-1,dune(p.x,p.z+6)-1,dune(p.x,p.z-6)-1)+low;S.g=g;if(p.y<g){hit=max(0,-v.y-9);p.y=g;if(v.y<0)v.y*=-.15}
    const out=k=>{S.touch=true;const d=v.dot(sn);if(d<0){hit=max(hit,-d);v.addScaledVector(sn,-d*1.25)}p.addScaledVector(sn,k)};
    if(Rock.hit(p.x,p.z,14))for(let n=0;n<5;n++){sn.set(0,0,0);let c=0;for(const e of DIR){const x=p.x+e[0]*7,z=p.z+e[2]*7;if(Rock.d(x,Rock.hy(x,z,p.y+e[1]*4),z)>-.5){c++;sn.x-=e[0];sn.y-=e[1];sn.z-=e[2]}}if(!c)break;if(sn.lengthSq()<.1)sn.set(0,1,0);sn.normalize();out(1.1)}
    for(const o of feats.values())if(o&&o.r&&!o.rm){const T=o.type==='outpost'?MAST+4:o.type==='needle'?190*o.g.scale.x:135*o.g.scale.x,h=p.y-dune(o.x,o.z);if(h>T)continue;const r=(o.type==='outpost'?h<14?9:1.5:o.r*(1.15-.8*h/T))+7,dx=p.x-o.x,dz=p.z-o.z,d=hypot(dx,dz);if(d<r&&d>.01){sn.set(dx/d,0,dz/d);out(r-d)}}return hit};
  /* the nearest camp, loaded or not: the fixed ones are always known */
  S.camp=()=>{let b=null,bd=1e9;for(const c of[...CAMPS,...Outpost.live]){const d=hypot(c.x-P.pos.x,c.z-P.pos.z);if(d<bd){bd=d;b=c}}return b};
  const live=()=>{let b=null,bd=620;for(const o of Outpost.live){const d=hypot(o.x-P.pos.x,o.z-P.pos.z);if(d<bd){bd=d;b=o}}return b};
  const parkAt=o=>{const[x,z]=o.pad;S.pos.set(x,groundH(x,z)+S.H,z);S.n.set((o.x-x),0,(o.z-z)).normalize();S.q.copy(face(S.n.x,S.n.z));S.vel.set(0,0,0);S.mode='park';S.rock=false;S.t=0;S.home=o;S.fuel=100;S.mine=false;root.visible=true};
  const cliff=()=>{let b=null,bd=1000;for(const m of Rock.live){const d=hypot(m.x-P.pos.x,m.z-P.pos.z);if(m.type==='massif'&&d<bd&&d>60){bd=d;b=m}}if(!b)return false;const a=atan2(P.pos.x-b.x,P.pos.z-b.z)+rnd(-.5,.5);for(let h=38*b.k;h>16;h-=5)for(let r=b.rm*1.15;r>30;r-=1){const x=b.x+sin(a)*r,z=b.z+cos(a)*r;if(Rock.d(x,h,z)>0){S.n.set(sin(a),0,cos(a));S.tgt.set(x+sin(a)*9.6,dune(x,z)+h,z+cos(a)*9.6);return true}}return false};
  const homeward=()=>{const c=S.camp();S.mode='fly';S.next='home';S.t=0;const o=Outpost.live.find(o=>o.x===c.x&&o.z===c.z),x=o?o.pad[0]:c.x,z=o?o.pad[1]:c.z;S.home=o||null;S.tgt.set(x,dune(x,z)+S.H,z)};
  const settle=(x,z,after)=>{S.mode='land';S.after=after;S.t=0;S.p0.copy(S.pos);S.q0.copy(S.q);S.tgt.set(x,groundH(x,z)+S.H,z)};
  S.near=()=>root.visible&&(S.mode==='park'||S.mode==='drum')&&hypot(S.pos.x-P.pos.x,S.pos.z-P.pos.z)<8.5&&abs(S.pos.y-P.pos.y-S.H)<6;
  S.alarm=()=>{if(S.mine||S.mode==='taken')return;World.claim();const o=live();if(S.mode==='away'&&o)parkAt(o);if(S.mode==='pilot')return;S.hunt=38;S.mode='circle';S.t=0;S.vel.set(0,14,0);root.visible=true;Snd.jet(20);lore('The Flicker has woken. Get to stone.',4);Story.once('robbed')};
  S.tick=dt=>{if(dt<=0||G.state==='title'||World.puppet(dt))return;const d=root.visible?S.pos.distanceTo(P.pos):1e9,pan=()=>-sin(atan2(S.pos.x-P.pos.x,S.pos.z-P.pos.z)-G.cy);S.t+=dt;S.hunt=max(0,S.hunt-dt);const o=live();
    /* you walked into a camp and its ship is not around: it is parked there */
    if(o&&S.home!==o&&(S.mode==='away'||S.mode==='park'&&d>900))parkAt(o);
    if(S.mode==='away'){if(S.t>S.wait+45){S.t=S.wait+30;if((G.state==='walk'||G.state==='ride')&&G.noise<40&&cliff()){const c=S.camp(),a=atan2(c.x-P.pos.x,c.z-P.pos.z);S.pos.set(P.pos.x+sin(a)*700,P.pos.y+130,P.pos.z+cos(a)*700);S.vel.set(-sin(a)*50,0,-cos(a)*50);S.q.copy(face(S.vel.x,S.vel.z));root.visible=true;S.mode='fly';S.next='prospect';S.t=0;S.home=null}}return}
    let flying=true,sw=.2;
    if(S.mode==='fly'||S.mode==='circle'){let tx=S.tgt.x,ty=S.tgt.y,tz=S.tgt.z,sp=54;
      if(S.mode==='circle'){const a=atan2(S.pos.x-P.pos.x,S.pos.z-P.pos.z)+.75;tx=P.pos.x+sin(a)*42;tz=P.pos.z+cos(a)*42;ty=P.pos.y+26;sp=38;const safe=!!Rock.hit(P.pos.x,P.pos.z,-10),worm=Worm.active&&(Brain.mode==='charge'||Brain.mode==='ring');if(S.hunt<=0||worm&&S.t>2||G.state!=='walk'){S.hunt=0;homeward();return}
        if(!safe&&S.t>3.2){const b=atan2(S.pos.x-P.pos.x,S.pos.z-P.pos.z);S.n.set(-sin(b),0,-cos(b));settle(P.pos.x+sin(b)*13,P.pos.z+cos(b)*13,'drum');return}}
      const h=hypot(tx-S.pos.x,tz-S.pos.z);if(S.mode==='fly'){if(S.next==='prospect'){if(h<34||S.t>40){S.mode='prospect';S.t=0;S.cl=1.6;S.stay=rnd(16,26);return}}else if(S.home&&h<46){S.n.set(S.home.x-tx,0,S.home.z-tz).normalize();settle(tx,tz,'park');return}else if(d>1500){S.mode='away';S.t=0;S.wait=rnd(20,60);root.visible=false;return}if(h>130)ty=max(ty+30,dune(S.pos.x,S.pos.z)+75)}
      /* climb early for anything tall ahead */
      if(h>170||S.next!=='prospect')for(const t of[.6,1.5,2.6])if(Rock.hit(S.pos.x+S.vel.x*t,S.pos.z+S.vel.z*t,24))ty=max(ty,dune(S.pos.x,S.pos.z)+235);
      const k=min(1,h/60+.25);a3.set(tx-S.pos.x,0,tz-S.pos.z).normalize().multiplyScalar(sp*k);const lx=S.vel.x,lz=S.vel.z;S.vel.x=damp(S.vel.x,a3.x,1.3,dt);S.vel.z=damp(S.vel.z,a3.z,1.3,dt);S.vel.y=damp(S.vel.y,clamp((ty-S.pos.y)*.6,-16,34),1.8,dt);S.pos.addScaledVector(S.vel,dt);S.solid(S.pos,S.vel);
      const bk=clamp((lz*a3.x-lx*a3.z)/(sp*sp)*1.1,-.8,.8),l=hypot(S.vel.x,S.vel.z)||1;S.aim(a3.copy(S.vel).setY(S.vel.y*.5).normalize(),a4.set(S.vel.z/l*bk,1,-S.vel.x/l*bk).normalize());S.q.slerp(q1,1-exp(-3.5*dt));sw=.75;if(d<330)Story.once('flicker')}
    else if(S.mode==='land'){const u=clamp(S.t/2.1),e=ss(0,1,u);a4.copy(S.pos);S.pos.lerpVectors(S.p0,S.tgt,e);S.pos.y=lerp(S.p0.y,S.tgt.y,u*u*(3-2*u)*.4+u*u*u*.6);S.vel.copy(S.pos).sub(a4).divideScalar(dt);S.solid(S.pos,S.vel,S.H);S.q.slerpQuaternions(S.q0,face(S.n.x,S.n.z),ss(.1,.9,u));if(random()<u*.7)Dust.add(S.pos.x+rnd(-4,4),S.pos.y-2.7,S.pos.z+rnd(-4,4),rnd(-7,7),.6,rnd(-7,7),rnd(1,2.4),1.6,.3*u);if(u>=1){S.mode=S.after;S.t=0;S.drum=0;S.vel.set(0,0,0);Snd.land(5)}}
    else if(S.mode==='prospect'){/* holding still off the cliff, ram against the rock */const k=1-exp(-1.6*dt);a3.copy(S.tgt).addScaledVector(UP0,sin(S.t*1.3)*.25);S.vel.subVectors(a3,S.pos).multiplyScalar(1.6).clampLength(0,26);S.pos.addScaledVector(S.vel,dt);S.solid(S.pos,S.vel);S.q.slerp(face(-S.n.x,-S.n.z),1-exp(-2.4*dt));void k;if((S.cl-=dt)<=0&&S.pos.distanceTo(S.tgt)<3){S.cl=rnd(2.6,5);S.drum=.95;Snd.hammer(d,pan(),1)}
      if(S.drum>0&&random()<.6){const s=S.n,x=S.pos.x-s.x*8.8,y=S.pos.y-.2,z=S.pos.z-s.z*8.8;Grain.add(x,y,z,s.x*rnd(3,10)+rnd(-3,3),rnd(-1,5),s.z*rnd(3,10)+rnd(-3,3),rnd(.08,.25),2);if(random()<.3)Dust.add(x,y,z,s.x*5,1,s.z*5,1.8,1.6,.35)}if(S.t>S.stay&&S.drum<=0){homeward();S.vel.copy(S.n).multiplyScalar(18);S.vel.y=10;if(d<600)Story.once('homeward')}}
    else if(S.mode==='drum'){/* on the sand next to you, hammering a rhythm the murrow can follow */flying=false;if(S.t>.35&&S.t-dt<=.35){S.drum=1.5;Snd.hammer(d,pan(),0)}if(S.drum>0&&(S.kn=(S.kn||0)-dt)<=0){S.kn=.125;const x=S.pos.x+S.n.x*7,z=S.pos.z+S.n.z*7;if(!Rock.hit(P.pos.x,P.pos.z,-14))G.noise=min(100,G.noise+4.6);rip[ripI].set(x,z,0,.7);ripI=(ripI+1)%4;Vib.mine(.8);G.shake=max(G.shake,.16);Dust.add(x,groundH(x,z)+.2,z,rnd(-2,2),rnd(1,3),rnd(-2,2),rnd(.7,1.3),1,.35)}
      S.q.slerp(face(S.n.x,S.n.z,S.t<2.4?-.3:0),1-exp(-6*dt));if(S.t>3.4){S.vel.set(-S.n.x*14,20,-S.n.z*14);S.mode='circle';S.t=0}}
    else if(S.mode==='park'){flying=false;sw=.9;const c=o&&hypot(o.x-S.pos.x,o.z-S.pos.z)<95;S.fuel=min(100,S.fuel+dt*(c?4:.3));{const y=dune(S.pos.x,S.pos.z);S.pos.y=damp(S.pos.y,(S.rock?Rock.wy(S.pos.x,S.pos.z,Rock.floor(S.pos.x,S.pos.z,Rock.hy(S.pos.x,S.pos.z,S.pos.y))):groundH(S.pos.x,S.pos.z))+S.H,8,dt)}}
    else if(S.mode==='pilot'){sw=.15+.8*ss(40,105,Fly.sp);flying=!Fly.set}
    void sw;S.show(dt,d,flying)};
  /* what it looks and sounds like, whoever is flying it */
  S.show=(dt,d,flying)=>{const fl=S.mode==='pilot'||S.mode==='taken',fs=S.mode==='taken'?S.psp||0:Fly.sp;S.drum=max(0,S.drum-dt);S.peck=damp(S.peck,S.drum>0?abs(sin(S.t*50)):0,60,dt);ram.position.z=-1+S.peck*1.1;S.beat=damp(S.beat||0,S.mode==='park'||fl&&S.fuel<=0?0:S.mode==='drum'?.55:1,S.mode==='park'?1.3:2.4,dt);S.ph=((S.ph||0)+dt*23*PI*2)%(PI*2);const bt=S.beat,fd=1-ss(.05,.5,bt);for(const w of wings){w.h.rotation.set(0,w.s*fd*(w.ph?1.05:1.22),-w.s*fd*.05);w.w.rotation.z=w.s*AMP*sin(S.ph+w.ph)*ss(.3,1,bt);w.fan.visible=bt>.3}fanMat.uniforms.uB.value=ss(.3,.95,bt);const inn=S.mode==='pilot'||G.state==='pass'&&Pass.slot===9;S.thr=bt*(inn?.85:.9*clamp(1-d/620)**2);S.thk=fl?fs/FLY.burst:.35;S.gear=damp(S.gear||0,flying&&S.mode!=='land'?1:0,3.5,dt);for(const l of legs)l.rotation.x=S.gear*1.5;
    lift.emissiveIntensity=S.mode==='park'?.7:fl?S.fuel<=0?.1:1.6+fs*.02:2+S.peck;root.position.copy(S.pos);root.quaternion.copy(S.q)};
  return S})();
