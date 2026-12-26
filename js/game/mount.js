'use strict';
/* ───────────── getting on ─────────────
   brace  only if the hook is still in the air when you answer; normally skipped
   ski    the slack runs out and it takes you: from standing still to its full speed in one unbroken pull,
          dragged upright across the sand, throwing spray. The length is worked out from how far off the seat
          is, so your speed never jumps
   swing  the line snaps you off the ground and into its side
   hop    boots against the hide, hanging back on the one hook. The knees load, he kicks off, and the line swings him
          round the hook, up over the shoulder and onto its back
   plant  he lands wide and has to find his balance, then pulls the hook out and drives both in. Then it knows you are there
   Everything after `brace` is worked out relative to the worm, so it stays glued however it moves. */
/* `from` is how far up its side he lands (0 level with its middle, PI/2 on top). `load`: seconds of taking the blow in his knees there, `give` how far he sinks back while he does
   (round it, and along it). `hop`: seconds in the air, `high` metres off the hide, `round` how far the swing carries him ahead, `short` how much of the way is left when his boots touch:
   that he slides. `steady`: seconds of finding his feet before `plant`, the hooks: `hits` is where in it each goes in, left and right */
const MOUNT={swing:1.0,slam:13,load:.44,hop:1.0,steady:.62,plant:1.05,hits:[.32,.62],from:.93,give:[.04,1.0],high:2.4,round:2.2,short:.045};
/* how far over he is after a part u of the hop: thrown off hard, and still moving when he lands */
const runUp=u=>{const E=1-MOUNT.short;return .42*u*(1-u)*(1-u)+E*u*u*(3-2*u)-.30*u*u*(1-u)};
/* a way through the air that leaves p0 at the speed v0 and comes to p1 at v1, T seconds later, so nothing ever stops dead between two movements */
const arc=(o,p0,v0,p1,v1,T,u)=>{const q=1-u;return o.copy(p0).multiplyScalar((1+2*u)*q*q).addScaledVector(v0,T*u*q*q).addScaledVector(p1,u*u*(3-2*u)).addScaledVector(v1,-T*u*u*q)};
/* the body goes from the end of one movement into the next instead of jumping there. `is` is the pose of the last frame, `was` the one to come from */
const Blend={id:'',k:1,T:.22,n:[0,0,0,0,0,0],m:[0,0,0,0,0,0],is:[0,1,2,3].map(()=>V()),was:[0,1,2,3].map(()=>V()),
  /* id: which movement this is, or '' for none */
  start(id,dt){if(id!==this.id){this.k=this.id&&id?0:1;this.id=id;for(let i=0;i<6;i++)this.m[i]=this.n[i];for(let i=0;i<4;i++)this.was[i].copy(this.is[i])}else this.k=min(1,this.k+dt/this.T);this.e=ss(0,1,this.k)},
  num(i,v){return this.n[i]=this.id?lerp(this.m[i],v,this.e):v},
  /* 0 and 1 the hands, 2 and 3 the boots */
  limb(i,p){if(this.id)p.lerpVectors(this.was[i],T5b.copy(p),this.e);this.is[i].copy(p)}},T5b=V();
const Mt={a:V(),b:V(),ph:'',t:0,sd:1,q:new THREE.Quaternion(),lead0:0,lat0:0,rel:V(),pull:0,load:0,fly:0,off:false,sway:0,hits:0,a0:0,/* your speed against its back, in metres a second along it, across it and up, and what the last change of it does to your legs: they hang, and swing after you */v:V(),v0:V(),r:V(),L:V(),Lv:V(),on:false},fr={P:V(),T:V(),S:V(),N:V()};
const seat=o=>{Worm.frame(SEAT,fr);return o.copy(fr.P).addScaledVector(fr.N,bodyR(SEAT)*.94-.02)};
const mb=new THREE.Matrix4(),mq=new THREE.Quaternion(),mS=V(),mN=V(),mT=V(),mA=V(),mB=V();
function phase(p){Mt.ph=p;Mt.t=0}
function startMount(){setState('mount');Mt.on=false;Mt.a0=MOUNT.from;P.air=true;G.slowT=1;lore('',.1);phase('brace');Mt.pull=0;Mt.yank=false;Mt.drag=0;Mt.hits=0;Worm.frame(SEAT,fr);Mt.sd=sign(v1.copy(P.pos).sub(fr.P).dot(fr.S))||1;Mt.q.setFromAxisAngle(UP0,P.yaw);if(Line.st==='off')Line.twirl();if(Line.st==='twirl')Line.fire(Mt.sd);Snd.heart()}
/* hung from the line he points up along it, and gets his boots round to the hide as it comes */
Mt.hangs=(u,dt)=>{Line.anchor(v2).sub(P.pos).normalize();const k=ss(.35,.95,u),a=Mt.sd>0?Mt.a0:PI-Mt.a0;v1.copy(sf.S).multiplyScalar(cos(a)).addScaledVector(sf.N,sin(a)).multiplyScalar(k).addScaledVector(v2,.75*(1-k)).addScaledVector(UP0,.5*(1-k)).normalize();v2.copy(sf.T).multiplyScalar(1-k*.6).addScaledVector(sf.N,.3+.5*k).addScaledVector(sf.S,-Mt.sd*.5);face(v1,v2,8,dt)};
/* boots into the side of it */
Mt.land=()=>{G.shake=.75;Snd.boot(1.5);Snd.strain();burst(P.pos.x,P.pos.y,P.pos.z,7,5,.8);for(let i=0;i<16;i++)Grain.add(P.pos.x,P.pos.y,P.pos.z,rnd(-4,4)+sf.S.x*Mt.sd*4,rnd(1,6),rnd(-4,4)+sf.S.z*Mt.sd*4,rnd(.03,.09),1);Mt.load=Mt.fly=0;Mt.off=false;phase('hop')};
/* turn the figure toward a basis; k = how fast */
const sf={P:V(),T:V(),S:V(),N:V()},sr=V(),sa=V(),HG={w:8.5,z:.34,k:.012,most:.42};
function heft(dt){if(dt<=0)return;Worm.frame(SEAT,sf);sa.copy(P.pos).sub(sf.P);sr.set(sa.dot(sf.T),sa.dot(sf.S),sa.dot(sf.N));if(Mt.on){sa.copy(sr).sub(Mt.r).divideScalar(dt);if(sa.length()<90){const k=1-exp(-24*dt);Mt.v0.copy(Mt.v);Mt.v.lerp(sa,k);sa.copy(Mt.v).sub(Mt.v0).divideScalar(dt);if(sa.length()>160)sa.setLength(160);
    v1.copy(sf.T).multiplyScalar(sa.x).addScaledVector(sf.S,sa.y).addScaledVector(sf.N,sa.z).applyQuaternion(mq.copy(Mt.q).invert());Mt.Lv.addScaledVector(v1,-HG.k*HG.w*HG.w*dt)}}else{Mt.v.set(0,0,0);Mt.L.set(0,0,0);Mt.Lv.set(0,0,0);Mt.on=true}
  Mt.r.copy(sr);const h=dt/2;for(let i=0;i<2;i++){Mt.Lv.addScaledVector(Mt.L,-HG.w*HG.w*h).multiplyScalar(1/(1+2*HG.z*HG.w*h));Mt.L.addScaledVector(Mt.Lv,h)}if(Mt.L.length()>HG.most)Mt.L.setLength(HG.most)}
/* a place on its hide and the way out of it there, in metres along, across and up from the seat */
const onSide=(o,n,a0,s,h)=>{const sd=Mt.sd,a=sd>0?a0:PI-a0;hide(s,a,h,v1);Worm.frame(SEAT,sf);v1.sub(sf.P);o.set(v1.dot(sf.T),v1.dot(sf.S),v1.dot(sf.N));n.set(0,cos(a),sin(a));return o};
const fromSeat=(o,q)=>o.copy(sf.P).addScaledVector(sf.T,q.x).addScaledVector(sf.S,q.y).addScaledVector(sf.N,q.z);
const face=(n,t,k,dt)=>{mS.crossVectors(n,t).normalize();mT.crossVectors(mS,n);mb.makeBasis(mS,n,mT);mq.setFromRotationMatrix(mb);Mt.q.slerp(mq,1-exp(-k*dt))};
Modes.mount=(dt,rdt)=>{if(Swap.on)Swap.drive(dt);else{Ap.d-=Ap.sp*dt;moveApproach(false,dt);Worm.spd=Ap.sp}wake(dt,70);plume(dt,.25,0);F.trem=.9;Worm.open=.05;Mt.t+=dt;const t=Mt.t,sd=Mt.sd;seat(mA);const c=fr.P;
  const w=Worm.yaw,tx=sin(w),tz=cos(w),sx=cos(w)*sd,sz=-sin(w)*sd,lead=(c.x-P.pos.x)*tx+(c.z-P.pos.z)*tz;
  if(Swap.on&&Swap.step(dt,rdt));
  else if(Mt.ph==='brace'){P.pos.y=groundH(P.pos.x,P.pos.z);const k=ss(-45,12,lead);Mt.pull=k*.5;/* the flank passing drags at the sand under your boots */
    face(UP0,v1.set(tx-sx*.7*(1-k),0,tz-sz*.7*(1-k)).normalize(),7,dt);if(random()<k)Dust.add(P.pos.x,P.pos.y+.1,P.pos.z,tx*3,.6,tz*3,.5,.9,.3);
    if(Line.st==='set'||t>.7){Mt.lead0=lead;Mt.T=clamp((8-lead)/(Ap.sp*.5),1.0,2.3);Mt.lat0=(P.pos.x-c.x)*sx+(P.pos.z-c.z)*sz;Line.taut=true;Snd.snap();G.shake=.5;phase('ski')}}
  else if(Mt.ph==='ski'){const T=Mt.T,u=clamp(t/T),k0=u-u*u*u+u*u*u*u/2,ld=lerp(Mt.lead0,8,k0*2)+/* hooked close in there is less line than the pull needs: you slide back first, so it still starts from standing */(Ap.sp*T-2*(8-Mt.lead0))*u*(1-u)*(1-u),drag=ss(.1,.45,u),lt=lerp(Mt.lat0,bodyR(SEAT)*1.06+3.4,ss(.1,1,u))+sin(u*PI*2.2)*1.6*drag;
    P.pos.x=c.x-tx*ld+sx*lt;P.pos.z=c.z-tz*ld+sz*lt;P.pos.y=max(damp(P.pos.y,groundH(P.pos.x,P.pos.z)+.05,9,dt),dune(P.pos.x,P.pos.z)-.3);/* the ridge it pushes up arrives in steps, so follow it softly */Mt.pull=.35+.65*drag;Mt.drag=drag;F.trem=1;if(!Mt.yank&&u>.16){Mt.yank=true;G.shake=.6;Snd.strain();Snd.whoosh()}
    face(v1.set((-tx*.5+sx*.28)*drag,1,(-tz*.5+sz*.28)*drag).normalize(),v2.set(tx-sx*.6*(1-drag),0,tz-sz*.6*(1-drag)).normalize(),11,dt);if(drag>.15){
    for(const k of[-.17,.17])Sand.stamp(P.pos.x+sx*k,P.pos.z+sz*k,w,.11,.5,.12,.6);for(let i=0;i<5;i++){const k=i%2?1:-1;Grain.add(P.pos.x,P.pos.y+.1,P.pos.z,sx*k*rnd(2,7)+tx*rnd(8,40),rnd(2,8),sz*k*rnd(2,7)+tz*rnd(8,40),rnd(.03,.1),1)}Dust.add(P.pos.x-tx,P.pos.y+.3,P.pos.z-tz,tx*22+sx*rnd(-3,3),rnd(1.5,5),tz*22+sz*rnd(-3,3),rnd(.8,1.7),1.1,.42)}
    if(u>=1){Mt.rel.set(v1.copy(P.pos).sub(c).dot(fr.T),v1.dot(fr.S),v1.dot(fr.N));Snd.whoosh();phase('swing')}}
  else if(Mt.ph==='swing'){/* yanked up and out, and then its side comes at you */const u=clamp(t/MOUNT.swing);if(t<=dt*1.01)Mt.v0s=(Mt.v0s||V()).copy(Mt.v).add(v2.set(0,sd*20,17));onSide(mA,mN,Mt.a0,SEAT+3,.04);v3.copy(mN).multiplyScalar(-MOUNT.slam);v3.x+=4;v3.y-=mN.z*sd*4;v3.z+=abs(mN.y)*4;
    arc(mT,Mt.rel,Mt.v0s,mA,v3,MOUNT.swing,u);fromSeat(P.pos,mT);Mt.pull=1;Mt.hangs(u,dt);if(u>=1)Mt.land()}
  else if(Mt.ph==='hop'){const g=clamp(t/MOUNT.load),T=MOUNT.hop*clamp((PI/2-Mt.a0)/(PI/2-MOUNT.from),1,1.6),u=clamp((t-MOUNT.load)/T),e=runUp(u),gv=ss(.15,1,g);Mt.load=gv;Mt.fly=u;
    const a0=lerp(Mt.a0-MOUNT.give[0]*gv,PI/2,e),a=sd>0?a0:PI-a0,s=SEAT+lerp(3+MOUNT.give[1]*gv,0,e)-MOUNT.round*sin(PI*e)*ss(0,.3,u),h=MOUNT.high*sin(PI*Math.pow(u,1.3));
    hide(s,a,h,P.pos);Worm.frame(s,fr);const nx=cos(a),ny=sin(a);v1.copy(fr.S).multiplyScalar(nx).addScaledVector(fr.N,ny);
    /* he faces up the slope, and the swing brings him round to face its head */const q=ss(.25,.9,u);v2.copy(fr.S).multiplyScalar(-ny*sd).addScaledVector(fr.N,abs(nx)).multiplyScalar(1-q).addScaledVector(fr.T,.12+q);face(v1,v2,u>0?12:9,dt);Mt.pull=1-.5*u;
    if(!Mt.off&&u>0){Mt.off=true;Snd.boot(1.1);Snd.whoosh();G.shake=max(G.shake,.3);for(let i=0;i<14;i++)Grain.add(P.pos.x,P.pos.y,P.pos.z,rnd(-3,3)-v1.x*2,rnd(0,4),rnd(-3,3)-v1.z*2,rnd(.03,.08),1);Dust.add(P.pos.x,P.pos.y,P.pos.z,v1.x*2,1,v1.z*2,1,1.1,.32)}
    if(u>=1){Snd.boot(1.5);G.shake=.5;for(const k of[-.27,.27])burst(P.pos.x+fr.S.x*k,P.pos.y,P.pos.z+fr.S.z*k,3,2.5,.5);Mt.hits=0;phase('plant')}}
  else{/* his boots slide the last of it */{const k=MOUNT.short*exp(-6.5*t),a0=lerp(PI/2,Mt.a0-MOUNT.give[0],k);hide(SEAT+(3+MOUNT.give[1])*k,sd>0?a0:PI-a0,0,P.pos);if(k>.006&&random()<.7)Grain.add(P.pos.x,P.pos.y,P.pos.z,rnd(-2,2),rnd(1,3),rnd(-2,2),rnd(.03,.07),1);P.pos.lerp(mA,ss(0,.5,t))}face(fr.N,fr.T,12,dt);const u=clamp((t-MOUNT.steady)/MOUNT.plant);Mt.pull=.3*(1-clamp(t/MOUNT.steady));/* over to the side he came from going, back, and still */Mt.sway=-sd*sin(t*8.2)*Math.exp(-t*3.1);
    if(t>MOUNT.steady*.8&&Line.st!=='off'){Snd.bite();Line.anchor(v3);burst(v3.x,v3.y,v3.z,3,2.5,.5);Line.taut=false;Line.off()}
    /* one, and then the other, with all his weight behind each */if(Mt.hits<2&&u>MOUNT.hits[Mt.hits]){const q=Rein[Mt.hits++];Snd.bite();Snd.boot(1.1+.4*Mt.hits);G.shake=max(G.shake,.4+.22*Mt.hits);reinAt(Rein.indexOf(q),v2);burst(v2.x,v2.y,v2.z,4,3.5,.55);if(Mt.hits===2)Snd.strain()}
    if(u>=1){if(Swap.on)Swap.done();else startRide()}}
  heft(dt);
  P.yaw=w};
