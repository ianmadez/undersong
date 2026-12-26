'use strict';
/* ───────────── getting on ─────────────
   brace  only if the hook is still in the air when you answer; normally skipped
   ski    the slack runs out and it takes you: from standing still to its full speed in one unbroken pull,
          dragged upright across the sand, throwing spray. The length is worked out from how far off the seat
          is, so your speed never jumps
   swing  the line snaps you off the ground and into its side
   climb  boots on the hide, running up the curve of it: hand over hand to the hook, then he pulls it out and runs the rest
   plant  both hooks driven in at the top. Then it knows you are there
   Everything after `brace` is worked out relative to the worm, so it stays glued however it moves. */
/* `from` is how far up its side he lands (0 level with its middle, PI/2 on top), `stride` how much hide each step covers (m), `reach` how far a boot goes either side of the hip, `free` where along
   them he has the hook out. `ease` is the part of the run spent getting up to speed, and slowing down */
const MOUNT={swing:.80,climb:2.15,plant:.62,from:.72,stride:2.3,reach:.54,free:.44,ease:[.16,.24]};
/* a run: how far along it he is after a part u of the time. One even speed with a soft start and stop, so his boots never outrun the hide */
const runUp=u=>{const[a,b]=MOUNT.ease,v=1/(1-a/2-b/2);return u<a?v*u*u/(2*a):u<1-b?v*(u-a/2):1-v*(1-u)*(1-u)/(2*b)};
/* the body goes from the end of one movement into the next instead of jumping there. `is` is the pose of the last frame, `was` the one to come from */
const Blend={id:'',k:1,T:.22,n:[0,0,0,0,0,0],m:[0,0,0,0,0,0],is:[0,1,2,3].map(()=>V()),was:[0,1,2,3].map(()=>V()),
  /* id: which movement this is, or '' for none */
  start(id,dt){if(id!==this.id){this.k=this.id&&id?0:1;this.id=id;for(let i=0;i<6;i++)this.m[i]=this.n[i];for(let i=0;i<4;i++)this.was[i].copy(this.is[i])}else this.k=min(1,this.k+dt/this.T);this.e=ss(0,1,this.k)},
  num(i,v){return this.n[i]=this.id?lerp(this.m[i],v,this.e):v},
  /* 0 and 1 the hands, 2 and 3 the boots */
  limb(i,p){if(this.id)p.lerpVectors(this.was[i],T5b.copy(p),this.e);this.is[i].copy(p)}},T5b=V();
const Mt={a:V(),b:V(),ph:'',t:0,sd:1,q:new THREE.Quaternion(),lead0:0,lat0:0,rel:V(),foot:0,pull:0},fr={P:V(),T:V(),S:V(),N:V()};
const seat=o=>{Worm.frame(SEAT,fr);return o.copy(fr.P).addScaledVector(fr.N,bodyR(SEAT)*.94-.02)};
const mb=new THREE.Matrix4(),mq=new THREE.Quaternion(),mS=V(),mN=V(),mT=V(),mA=V(),mB=V();
function phase(p){Mt.ph=p;Mt.t=0}
function startMount(){setState('mount');P.air=true;G.slowT=1;lore('',.1);phase('brace');Mt.pull=0;Mt.yank=false;Mt.drag=0;Mt.hit=false;Worm.frame(SEAT,fr);Mt.sd=sign(v1.copy(P.pos).sub(fr.P).dot(fr.S))||1;Mt.q.setFromAxisAngle(UP0,P.yaw);if(Line.st==='off')Line.twirl();if(Line.st==='twirl')Line.fire(Mt.sd);Snd.heart()}
/* turn the figure toward a basis; k = how fast */
const face=(n,t,k,dt)=>{mS.crossVectors(n,t).normalize();mT.crossVectors(mS,n);mb.makeBasis(mS,n,mT);mq.setFromRotationMatrix(mb);Mt.q.slerp(mq,1-exp(-k*dt))};
Modes.mount=dt=>{Ap.d-=Ap.sp*dt;moveApproach(false,dt);Worm.spd=Ap.sp;wake(dt,70);plume(dt,.25,0);F.trem=.9;Worm.open=.05;Mt.t+=dt;const t=Mt.t,sd=Mt.sd;seat(mA);const c=fr.P;
  const w=Worm.yaw,tx=sin(w),tz=cos(w),sx=cos(w)*sd,sz=-sin(w)*sd,lead=(c.x-P.pos.x)*tx+(c.z-P.pos.z)*tz;
  if(Mt.ph==='brace'){P.pos.y=groundH(P.pos.x,P.pos.z);const k=ss(-45,12,lead);Mt.pull=k*.5;/* the flank passing drags at the sand under your boots */
    face(UP0,v1.set(tx-sx*.7*(1-k),0,tz-sz*.7*(1-k)).normalize(),7,dt);if(random()<k)Dust.add(P.pos.x,P.pos.y+.1,P.pos.z,tx*3,.6,tz*3,.5,.9,.3);
    if(Line.st==='set'||t>.7){Mt.lead0=lead;Mt.T=clamp((8-lead)/(Ap.sp*.5),1.0,2.3);Mt.lat0=(P.pos.x-c.x)*sx+(P.pos.z-c.z)*sz;Line.taut=true;Snd.snap();G.shake=.5;phase('ski')}}
  else if(Mt.ph==='ski'){const T=Mt.T,u=clamp(t/T),k0=u-u*u*u+u*u*u*u/2,ld=lerp(Mt.lead0,8,k0*2)+/* hooked close in there is less line than the pull needs: you slide back first, so it still starts from standing */(Ap.sp*T-2*(8-Mt.lead0))*u*(1-u)*(1-u),drag=ss(.1,.45,u),lt=lerp(Mt.lat0,bodyR(SEAT)*1.06+3.4,ss(.1,1,u))+sin(u*PI*2.2)*1.6*drag;
    P.pos.x=c.x-tx*ld+sx*lt;P.pos.z=c.z-tz*ld+sz*lt;P.pos.y=max(damp(P.pos.y,groundH(P.pos.x,P.pos.z)+.05,9,dt),dune(P.pos.x,P.pos.z)-.3);/* the ridge it pushes up arrives in steps, so follow it softly */Mt.pull=.35+.65*drag;Mt.drag=drag;F.trem=1;if(!Mt.yank&&u>.16){Mt.yank=true;G.shake=.6;Snd.strain();Snd.whoosh()}
    face(v1.set((-tx*.5+sx*.28)*drag,1,(-tz*.5+sz*.28)*drag).normalize(),v2.set(tx-sx*.6*(1-drag),0,tz-sz*.6*(1-drag)).normalize(),11,dt);if(drag>.15){
    for(const k of[-.17,.17])Sand.stamp(P.pos.x+sx*k,P.pos.z+sz*k,w,.11,.5,.12,.6);for(let i=0;i<5;i++){const k=i%2?1:-1;Grain.add(P.pos.x,P.pos.y+.1,P.pos.z,sx*k*rnd(2,7)+tx*rnd(8,40),rnd(2,8),sz*k*rnd(2,7)+tz*rnd(8,40),rnd(.03,.1),1)}Dust.add(P.pos.x-tx,P.pos.y+.3,P.pos.z-tz,tx*22+sx*rnd(-3,3),rnd(1.5,5),tz*22+sz*rnd(-3,3),rnd(.8,1.7),1.1,.42)}
    if(u>=1){Mt.rel.set(v1.copy(P.pos).sub(c).dot(fr.T),v1.dot(fr.S),v1.dot(fr.N));Snd.whoosh();phase('swing')}}
  else if(Mt.ph==='swing'){const u=clamp(t/MOUNT.swing),e=ss(0,1,u);hide(SEAT+3,sd>0?MOUNT.from:PI-MOUNT.from,.04,mB);mA.copy(c).addScaledVector(fr.T,Mt.rel.x).addScaledVector(fr.S,Mt.rel.y).addScaledVector(fr.N,Mt.rel.z);P.pos.lerpVectors(mA,mB,e).addScaledVector(fr.S,sd*sin(u*PI)*6.5);P.pos.y+=sin(u*PI)*4;Mt.pull=1;
    v1.copy(fr.S).multiplyScalar(sd*.8).addScaledVector(fr.N,.55).normalize();face(v1,v2.copy(fr.T).addScaledVector(fr.N,.6),7,dt);
    if(u>=1){G.shake=.6;Snd.boot(1.4);Snd.strain();burst(P.pos.x,P.pos.y,P.pos.z,5,4,.7);P.ph=0;Mt.foot=0;{const l=bodyR(SEAT)*(PI/2-MOUNT.from);Mt.n=max(4,Math.round(l/MOUNT.stride));/* the share of its round a boot is down, so that it goes back exactly as fast as he goes on */Mt.D=clamp(MOUNT.reach*Mt.n/l,.1,.4)}phase('climb')}}
  else if(Mt.ph==='climb'){/* one unbroken run. The strides are counted by the ground covered, not by the clock, so every boot lands where the hide is */
    const u=clamp(t/MOUNT.climb),e=runUp(u),n=Mt.n,st=min(n-1,floor(e*n)),a0=lerp(MOUNT.from,PI/2,e),a=sd>0?a0:PI-a0;hide(SEAT+3*(1-e),a,.0,P.pos);Worm.frame(SEAT+3*(1-e),fr);const nx=cos(a),ny=sin(a);v1.copy(fr.S).multiplyScalar(nx).addScaledVector(fr.N,ny);
    /* up the slope of it, and round to face its head over the last strides */const q=ss(.74,1,e);v2.copy(fr.S).multiplyScalar(-ny*sd).addScaledVector(fr.N,abs(nx)).multiplyScalar(1-q).addScaledVector(fr.T,.12+q);face(v1,v2,10,dt);P.ph=e*n*PI;Mt.pull=1-e*.6;Mt.up=e;
    if(e>MOUNT.free&&Line.st!=='off'){Snd.bite();Line.anchor(v3);burst(v3.x,v3.y,v3.z,3,2.5,.5);Line.taut=false;Line.off()}
    if(st!==Mt.foot){Mt.foot=st;Snd.boot(.75);G.shake=max(G.shake,.13);for(let i=0;i<7;i++)Grain.add(P.pos.x,P.pos.y,P.pos.z,rnd(-3,3)+v1.x*3,rnd(1,4),rnd(-3,3)+v1.z*3,rnd(.03,.08),1);if(st%2)Dust.add(P.pos.x,P.pos.y,P.pos.z,v1.x*3,2,v1.z*3,.9,1,.28)}
    if(u>=1){Line.taut=false;Line.off();phase('plant')}}
  else{seat(P.pos);face(fr.N,fr.T,12,dt);const u=clamp(t/MOUNT.plant);Mt.pull=0;if(!Mt.hit&&u>.42){Mt.hit=true;Snd.bite();Snd.boot(1.6);G.shake=.75;for(const q of Rein)hide(SEAT-3.7,PI/2-q.k*.062,.05,v2),burst(v2.x,v2.y,v2.z,3,3,.5)}if(u>=1){Mt.hit=false;startRide()}}
  P.yaw=w};
