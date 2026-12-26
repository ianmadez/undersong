'use strict';
/* ───────────── the lift coil, and standing on rock ─────────────
   Hold Q. It is heavy: you sink into your knees while the coil winds up, it heaves you off the ground, and
   you come down like something that weighs a lot. Let go early for a short hop. It refills
   while your boots are down. Skylode makes it last longer: `n` whole crystals in the coil, `max` at most, `cap()` seconds of lift.
   The first `base` seconds of every lift are the coil's own and cost nothing. Past them it burns skylode, a crystal every `burn` seconds.
   It is the loudest thing on the planet, except inside stone. Tune it in BOOST.
   `alt` is your height above the sand and `fl` the rock floor under you (0 = sand), so ledges just work. */
const BOOST={max:20,burn:12,base:.9,per:.185,most:4.6,wind:.17,kick:3.6,push:32,grav:15,top:6.2,speed:11,noise:32,land:1.7,refill:4.5};
const Boost={n:0,e:.9,vy:0,alt:0,fl:0,air:false,on:false,wind:0,th:0,sq:0,sv:0,lag:0,tk:0,q:false,gift:false,stun:0,
  cap(){return min(BOOST.most,BOOST.base+BOOST.per*this.n)},
  get full(){return this.n>=BOOST.max},
  gain(k){Aloft.add(k);this.n=min(BOOST.max,this.n+k);this.e=this.cap();this.keep()},
  /* out of the coil: into the ship, or burned */
  spend(k=1){this.n=max(0,this.n-k);if(!this.n)this.u=0;this.e=min(this.e,this.cap());this.keep()},
  /* `u` is how much of the next one is burned already, 0..1. The Great Lode's gift halves it */
  u:0,up:0,told:false,
  /* `up` is how long this lift has lasted, from the ground */
  burn(dt){if((this.up+=dt)<=BOOST.base||!this.n)return;this.u+=dt/BOOST.burn*(this.gift?.5:1);if(this.u<1)return;this.u-=1;this.spend();if(!this.told){this.told=true;lore(this.n?'That lift used a crystal. Short hops are free.':'That was your last crystal. You can still do short hops.',4)}},
  keep(){try{localStorage.setItem('undersong.lode',Math.round((this.n-this.u)*100)/100)}catch{}},
  reset(){this.e=this.cap();this.vy=this.alt=this.fl=this.wind=this.sq=this.sv=this.lag=this.stun=this.hit=this.up=0;this.spare=true;this.on=this.air=this.slip=false;this.sl=0;P.rock=false},
  puff(k,n){const x=P.pos.x,z=P.pos.z,g=dune(x,z)+this.fl;if(!P.rock){rip[ripI].set(x,z,0,.75*k);ripI=(ripI+1)%4}for(let i=0;i<n;i++){const a=rnd(6.283),c=cos(a),s=sin(a);Dust.add(x+c*.6,g+.1,z+s*.6,c*rnd(4,10)*k,rnd(.3,1.4),s*rnd(4,10)*k,rnd(.5,1.4),rnd(.8,1.8),.36*k);Grain.add(x+c*.5,g+.05,z+s*.5,c*rnd(3,9)*k,rnd(.6,3),s*rnd(3,9)*k,rnd(.012,.04),.9)}},
  tick(dt,inn){const q=!!keys.KeyQ,x=P.pos.x,z=P.pos.z,near=!!Rock.hit(x,z,12);this.fl=near?Rock.floor(x,z,this.alt):0;/* a wall beside you in the air is not a floor */if(this.air&&near&&this.alt>.3&&Rock.d(x,this.alt+.8,z)>0&&Rock.d(x,this.alt+2.2,z)>-.2)this.fl=max(0,this.alt-1);this.fl=max(this.fl,Solids.floor(x,z,this.alt));P.rock=this.fl>.12;
    /* a sheer face throws you off. Wedged for a second and a half with nowhere to slide, you may stand */
    const st=near&&this.fl>.6&&this.alt-this.fl<.45&&this.vy<=0?Rock.steep(x,z,this.fl):null;if(st){if(!this.slip){this.sa=this.alt;this.sT=0}this.sT+=dt;if(this.sa-this.alt>.5){this.sa=this.alt;this.sT=0}this.slip=this.sT<1.5;if(this.slip){this.sl=min(7,(this.sl||0)+dt*16);this.sd=st;if(random()<dt*22)Grain.add(x,P.pos.y+.1,z,st[0]*rnd(1,3),rnd(0,1),st[1]*rnd(1,3),rnd(.01,.03),.7)}}else{this.slip=false;this.sl=damp(this.sl||0,0,7,dt)}
    if(this.sl>.05&&this.sd){P.pos.x+=this.sd[0]*this.sl*dt;P.pos.z+=this.sd[1]*this.sl*dt}this.stun=max(0,this.stun-dt);
    /* dropping fast with an empty coil: it holds back one last push, once a fall */if(q&&!this.q&&this.air&&!this.on&&this.spare&&this.vy<-9&&this.e<FALL.spare){this.e=FALL.spare;this.spare=false}if(q&&!this.q&&!this.on&&this.wind<=0&&this.e>.12&&(!this.slip||this.air)){if(this.air){this.on=true;this.th=.4;Snd.coil();Snd.boost()}else{this.wind=BOOST.wind;Snd.coil()}}this.q=q;
    if(this.wind>0&&(this.wind-=dt)<=0){this.wind=this.up=0;this.on=this.air=true;this.th=.35;this.vy=BOOST.kick;this.sv-=7;Snd.boost();this.puff(1,16);G.shake=max(G.shake,.28);if(!P.rock){Sand.stamp(x,z,P.yaw,.3,.34,.1,.5);Scar.foot(x,z,P.yaw,.3,.34,.1,.5)}}
    if(this.on&&(!q||this.e<=0)){this.on=false;if(this.vy>0)this.vy*=.78}
    if(this.on){this.e=max(0,this.e-dt);this.burn(dt);this.th=damp(this.th,1,6,dt);const roof=5+this.cap()*3.4,h=this.alt-this.fl;this.vy+=this.th*lerp(BOOST.push,BOOST.grav*.8,ss(roof-3,roof,h))*dt;if(!inn)G.noise=min(100,G.noise+BOOST.noise*dt);Sink.v=max(0,Sink.v-dt*2.5);if(Sink.v<.4)Sink.stuck=false;if((this.tk-=dt)<=0){this.tk=.15;Vib.mine(.9);this.puff(clamp(1-h/9,.12,1),8)}}
    if(this.air){this.vy=this.vy>BOOST.top?damp(this.vy,BOOST.top,2.5,dt)-BOOST.grav*.4*dt:min(BOOST.top,this.vy-BOOST.grav*dt);this.alt+=this.vy*dt;
      if(this.vy>0&&Solids.roof(x,z,P.pos.y,2.1))this.vy=0;if(this.vy>0&&near&&Rock.d(x,this.alt+2.2,z)>-.35){this.vy=0;this.alt-=dt*3}
      if(this.alt<=this.fl&&this.vy<=0){const f=-this.vy;this.hit=f;this.up=0;this.spare=true;this.alt=this.fl;this.vy=0;this.air=this.on=false;this.sv+=f*1.25;if(f>3){Snd.land(f);Vib.mine(1);G.shake=max(G.shake,.08+f*.035);if(!inn)G.noise=min(100,G.noise+f*BOOST.land);this.puff(clamp(f/12,.3,1),floor(4+f));if(!P.rock){Sand.stamp(x,z,P.yaw,.34,.38,.13,.5);Scar.foot(x,z,P.yaw,.34,.38,.13,.5);Slip.shed(x,z,clamp(f/4.5,1.2,3.4))}if(f>6){P.speed*=.35;this.stun=.16}}}}
    else{if(this.fl<this.alt-.6){this.air=true;this.vy=0}else this.alt=abs(this.fl-this.alt)<.01?this.fl:damp(this.alt,this.fl,20,dt);const c=this.cap();if(this.e<c&&this.wind<=0&&!this.slip&&Cold.v<.97)this.e=min(c,this.e+dt*c/BOOST.refill*(this.gift?4:1))}
    /* knees and camera: a stiff spring pushed down by the wind-up and by landings */
    const h=min(dt,.033);this.sv+=(((this.wind>0?1:this.air?-.12:0)-this.sq)*210-this.sv*17)*h;this.sq=clamp(this.sq+this.sv*h,-.3,1.35);this.lag=damp(this.lag,this.alt,5.5,dt);if(abs(this.lag-this.alt)>3)this.lag=this.alt+sign(this.lag-this.alt)*3;
    return this.air}};
/* The air under the pack while the coil pushes: it bends the light behind it, like heat over a road. `k` is how strongly. Drawn in post.js */
const MIRAGE={top:.30,long:2.5,drag:.035,most:4};
const Mirage={k:0,a:[...Array(MIRAGE.most)].map(()=>new THREE.Vector4),b:[...Array(MIRAGE.most)].map(()=>new THREE.Vector4),n:0,p:V(),q:V(),v:V(),w:V(),was:V(),
  tick(dt){if(dt<=0)return;const on=G.state==='walk'&&(Boost.on||Flip.th>0);this.k=damp(this.k,on?.45+.55*max(Flip.th,Boost.on?Boost.th:0):0,on?9:5,dt);this.v.copy(P.pos).sub(this.was).divideScalar(dt);if(this.v.length()>60)this.v.set(0,0,0);this.w.lerp(this.v,1-exp(-6*dt));this.was.copy(P.pos)},
  /* one plume, from the foot of the pack down: where it is on the screen, how wide, how far away */
  add(up,k,v){if(k<.02||this.n>=MIRAGE.most)return;const p=this.p.set(0,.13,-.27).applyMatrix4(up.matrixWorld),q=this.q.set(0,-1,-.10).transformDirection(up.matrixWorld);q.y=min(q.y,-.6);q.normalize().multiplyScalar(MIRAGE.long*(.55+.45*k)).add(p);if(v)q.addScaledVector(v,-MIRAGE.drag);
    const e=camera.matrixWorldInverse.elements,z=o=>-(e[2]*o.x+e[6]*o.y+e[10]*o.z+e[14]),d=z(p),d2=z(q);if(d<.4||d2<.4||d>90)return;const h=2*d*Math.tan(camera.fov*PI/360),i=this.n++;p.project(camera);q.project(camera);this.a[i].set(p.x*.5+.5,p.y*.5+.5,MIRAGE.top/h,k*(1-ss(50,90,d)));this.b[i].set(q.x*.5+.5,q.y*.5+.5,d,d2)},
  /* every coil in sight, yours and your friends' */
  see(){this.n=0;if(P.vis&&Man.root.visible)this.add(Man.up,this.k,this.w);for(const p of Net.peers.values())if(p.live&&p.root.visible)this.add(p.f.up,p.lift||0,null);return this.n}};
/* older saves could hold up to 28 and parts of one */
try{const v=clamp(+localStorage.getItem('undersong.lode')||0,0,BOOST.max);Boost.n=ceil(v);Boost.u=Boost.n-v}catch{}
