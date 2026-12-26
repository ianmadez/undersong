'use strict';
/* ───────────── health, and being thrown about ─────────────
   One number, 0..1, drawn as the arc on the right of the dial. Whatever would hurt you does: `HURT` is the list and what each
   takes. Some of it can take all of you (`kill`), the rest stops at the floor. It comes back slowly, faster if you stand still or
   get under stone, and below `limp` you cannot walk properly.
   `Rag` is what a body does when it is not in charge of itself. The root tumbles, and the hands and boots are four weights
   on strings that trail behind it. pose() reaches for wherever they have got to, so friends see it too. */
const HEALTH={floor:.15,wait:6,back:.010,rest:.030,limp:.35};
const HURT={cold:.012,/* a second, once you are frozen through */mire:.05,/* a second, chest deep in liquid sand */bones:.05,scrape:.07,wall:.16,clash:.06,/* riding */hull:.005,/* per point the ship loses, for whoever is flying */
  strike:.42,strikeR:48,/* the ground bursting beside you */tail:.24,blades:.40,drill:.30,blast:1.2,blastR:46};
const Health={v:1,t:9,hit(n,kill){this.v=max(kill?0:min(this.v,HEALTH.floor),this.v-n);this.t=0},tick(dt){if(G.state==='title')return;if((this.t+=dt)>HEALTH.wait&&G.state!=='gone'&&G.state!=='fell'&&G.state!=='dead')this.v=min(1,this.v+dt*(P.speed<.2||Rock.cover(P.pos.x,P.pos.z)>.6?HEALTH.rest:HEALTH.back))},
  legs(){return lerp(.62,1,clamp(this.v/HEALTH.limp))}};
const Rag={k:0,q:new THREE.Quaternion,w:V(),fy:-1e9,p:[0,1,2,3].map(()=>V()),o:[0,1,2,3].map(()=>V()),home:[V(.42,1.5,.25),V(-.42,1.5,.25),V(.2,.08,-.15),V(-.2,.08,.2)],reach:[.54,.54,.88,.88],root:[V(.215,1.38,0),V(-.215,1.38,0),V(.1,.94,0),V(-.1,.94,0)],on:false,c:V(0,.95,0),
  /* spin: how hard it starts. Call it once, then `hold` every frame it should last */
  start(spin,dx,dz){this.on=true;this.k=0;this.q.setFromAxisAngle(UPV,P.yaw);const l=hypot(dx,dz)||1;this.w.set(dz/l*spin,rnd(-.35,.35)*spin,-dx/l*spin);for(let i=0;i<4;i++){this.p[i].copy(this.home[i]).applyQuaternion(this.q).add(P.pos);this.o[i].copy(this.p[i])}},
  stop(){this.on=false;this.fy=-1e9},
  kick(x,y,z){for(let i=0;i<4;i++)this.o[i].addScaledVector(Rag.d.set(x+rnd(-1,1)*2,y+rnd(-1,1)*2,z+rnd(-1,1)*2),-.016);this.w.x+=rnd(-1,1)*1.5+z*.12;this.w.z+=rnd(-1,1)*1.5-x*.12},
  /* ground: slide and settle, lying down. Returns the turn of the root */
  tick(dt,ground){this.k=damp(this.k,this.on?1:0,this.on?14:7,dt);if(this.k<.004){this.k=0;return}const h=min(dt,.033),d=Rag.d,u=Rag.u;if(ground){this.w.multiplyScalar(exp(-3.2*h));/* it comes to rest on its side or its back, never standing on its head */u.set(0,1,0).applyQuaternion(this.q);d.set(u.x,0,u.z);if(d.lengthSq()<.01)d.set(sin(P.yaw),0,cos(P.yaw));d.normalize();d.crossVectors(u,d);this.w.addScaledVector(d,9*h*(1-.0))}else this.w.multiplyScalar(exp(-.25*h));
    const a=this.w.length()*h;if(a>1e-6)this.q.premultiply(Rag.s.setFromAxisAngle(d.copy(this.w).normalize(),a)).normalize();
    for(let i=0;i<4;i++){const p=this.p[i],o=this.o[i];d.copy(p).sub(o).multiplyScalar(.985);o.copy(p);p.add(d);p.y-=11*h*h;if(p.distanceTo(P.pos)>9){p.copy(this.home[i]).applyQuaternion(this.q).add(P.pos);o.copy(p)}
      this.socket(i,u);d.copy(p).sub(u);const l=d.length(),L=this.reach[i];if(l>L)p.copy(u).addScaledVector(d,L/l);else if(l<L*.35)p.copy(u).addScaledVector(d.lengthSq()>1e-6?d:d.set(0,-1,0),L*.35/max(l,1e-3));/* muscle: a little pull back towards a loose, curled shape */d.copy(this.home[i]).sub(this.c).applyQuaternion(this.q).add(P.pos).add(this.c);p.lerp(d,1-exp(-1.6*h));if(ground||true){const g=groundH(p.x,p.z)+.04;if(p.y<g&&!P.rock){p.y=g;o.lerp(p,.4)}else if(p.y<this.fy+.05&&P.rock){p.y=this.fy+.05;o.lerp(p,.4)}}}},
  socket(i,o){return o.copy(this.root[i]).sub(this.c).applyQuaternion(this.q).add(this.c).add(P.pos)},
  /* turns about the hips, not the boots */
  pose(r){if(!this.k)return;Rag.s.copy(r.quaternion).slerp(this.q,this.k);r.quaternion.copy(Rag.s);Rag.d.copy(this.c).applyQuaternion(Rag.s);r.position.addScaledVector(Rag.d.sub(this.c),-1)},
  /* limb i in the root's own space */
  limb(i,r,t){if(!this.k)return;Rag.d.copy(this.p[i]).sub(r.position).applyQuaternion(Rag.s.copy(r.quaternion).invert());t.lerp(Rag.d,this.k)}};
Rag.d=V();Rag.u=V();Rag.s=new THREE.Quaternion();
/* ───────────── falling ─────────────
   How hard you land is what it costs. Under `safe` metres a second your knees take it; from there to `kill` it takes more and
   more, and past that it is the end of you. Hold the coil on the way down and you never land that hard. Stepping or being
   thrown off a ride costs `most` at the worst: that never kills */
const FALL={safe:13.2,kill:30,most:.38,sand:.85,spare:.7};
const Fall={soft:false,v:V(),y:0,t:0,n:0,down:false,
  cost(f){return clamp((f-FALL.safe)/(FALL.kill-FALL.safe))},
  /* `soft`: you came off a ride, and a failed ride never kills */land(f){const s=this.soft,k=min(s?FALL.most:1,this.cost(f)*(P.rock?1:FALL.sand));this.soft=false;if(k<.02)return false;if(!s&&(k>=Health.v||f>=FALL.kill)){this.die(f);return true}Health.hit(k,!s);Snd.fall(.5+k);G.shake=max(G.shake,.35+k);Boost.stun=.25+k*.9;Boost.sv+=6*k;lore(k>.4?'That nearly killed you. Hold {Q} before you land.':'Hard landing. Hold {Q} on the way down to soften it.',2.6);return false},
  /* the end of a leap: from the height you came down */
  leap(drop){const k=min(FALL.most,this.cost(sqrt(30*max(0,drop+3))));if(k<.02)return;Health.hit(k);Snd.fall(.5+k);G.shake=max(G.shake,.4+k);lore('Hard landing. Hold {Q} next time to soften it.',3)},
  die(f,why,title,dx,dz){const s=P.speed;this.soft=false;Dm.p.copy(P.pos);Dm.up=false;Dm.cam=G.cy+PI;Dm.why=why||'You fell from too high up.';$('dh').textContent=title||'Fallen';Health.v=0;this.y=P.pos.y;this.t=0;this.down=false;if(why)this.v.set(dx*9,7,dz*9);else this.v.set(sin(P.yaw)*(s*.6+1.5),min(6.5,f*.16),cos(P.yaw)*(s*.6+1.5));const rk=P.rock;Boost.reset();P.rock=rk;Sink.v=0;Sink.stuck=false;Gait.on=false;Gait.h=0;G.noise=0;P.air=true;setState('fell');Rag.start(4.5,this.v.x,this.v.z);Rag.k=1;Rag.fy=this.y;Snd.fall(1);Snd.boom();G.shake=1.2;G.slowT=.8;burst(P.pos.x,this.y,P.pos.z,8,4,.9)}};
Modes.fell=dt=>{const o=Fall,v=o.v,p=P.pos;o.t+=dt;/* the stone or sand under him: it can roll off a ledge */const h=Rock.hy(p.x,p.z,p.y+1.2),f=Rock.hit(p.x,p.z,4)?Rock.wy(p.x,p.z,Rock.floor(p.x,p.z,h)):max(groundH(p.x,p.z),dune(p.x,p.z)+Solids.floor(p.x,p.z,p.y+1-dune(p.x,p.z)));Rag.fy=f;
  const x=p.x+v.x*dt,z=p.z+v.z*dt;if(Rock.hit(x,z,2)&&Rock.d(x,Rock.hy(x,z,f+1.1),z)>-.2){v.x*=-.3;v.z*=-.3}else{p.x=x;p.z=z}v.y-=20*dt;p.y+=v.y*dt;if(p.y<f-.7&&v.y<0){if(v.y<-4){Snd.fall(clamp(-v.y/14));burst(p.x,f,p.z,3,2,.5);Rag.kick(v.x,2,v.z);v.y*=-.28}else{v.y=0;o.down=true;P.air=false}p.y=f-.7}
  if(o.down){const k=exp(-3*dt);v.x*=k;v.z*=k}Rag.tick(dt,o.down);if(o.t>3.2){G.slowT=1;P.air=false;Dm.p.copy(p);die(true)}};
/* ───────────── everything else that can hurt you on foot ─────────────
   (dx,dz) is away from it. With `far` it throws you that many metres, with `kill` it can be the end */
const Hurt={t:0,n:0,
  by(n,why,dx,dz,far,kill,title){if(G.state!=='walk'||G.t<this.t)return false;this.t=G.t+2.5;const l=hypot(dx,dz)||1;dx/=l;dz/=l;if(kill&&n>=Health.v){Fall.die(16,why,title,dx,dz);return true}Snd.fall(.6+n);if(far)knock(why,dx,dz,far,true,n);else{Health.hit(n);lore(why,3);G.shake=max(G.shake,.4+n)}return true},
  /* the murrow coming up beside you, and a ship going up */
  strike(x,z){const dx=P.pos.x-x,dz=P.pos.z-z,k=1-hypot(dx,dz)/HURT.strikeR;if(k>0)this.by(.05+HURT.strike*k,'A murrow came up right next to you.',dx,dz,14+26*k)},
  blast(x,y,z){const dx=P.pos.x-x,dz=P.pos.z-z,k=1-hypot(dx,P.pos.y-y,dz)/HURT.blastR;if(k>0)this.by(HURT.blast*Math.pow(k,1.4),'You were too close when the Flicker blew up.',dx,dz,12+34*k,true,'Blown apart')},
  tick(dt){if(Cold.v>.98)Health.hit(HURT.cold*dt);else if(Cold.v>.6)Health.t=0;if(G.state!=='walk')return;if(Sink.v>1&&Sink.stuck)Health.hit(HURT.mire*dt);if((this.n=(this.n+1)%3)||G.t<this.t)return;const p=P.pos,S=Flicker;
    /* blades that turn 23 times a second */if(S.root.visible&&S.beat>.5){const dx=p.x-S.pos.x,dz=p.z-S.pos.z;if(abs(p.y+.9-S.pos.y-.6)<1.7&&hypot(dx,dz)<8.6){this.by(HURT.blades,'You walked into the Flicker\'s blades.',dx,dz,16,true,'Cut down');return}}
    /* the drill at a camp */for(const o of Outpost.live)if(o.drill){const dx=p.x-o.drill[0],dz=p.z-o.drill[1];if(hypot(dx,dz)<1.35&&p.y-dune(p.x,p.z)<6){this.by(HURT.drill,'You got caught in a camp drill.',dx,dz,9,true,'Caught in the drill');return}}
    /* the back half of a murrow on its way down, thrashing *//* once is enough, and not while you are still coming down */if(Worm.active&&G.leaving&&Leave.t>4&&!Leave.got&&!Boost.air){const q=Hurt.q;for(let s=0;s<LEN;s+=18){Worm.at(s,q);const r=bodyR(s);if(hypot(q.x-p.x,q.z-p.z)<r+1&&abs(p.y+1-q.y)<r+1){Leave.got=true;this.by(s>LEN*.45?HURT.tail:HURT.tail*.7,s>LEN*.45?'You got hit by its tail.':'A murrow ran you over.',p.x-q.x,p.z-q.z,s>LEN*.45?30:BR+30);return}}}},q:{}};
/* ───────────── the storm takes you: lifted, thrown, dragged along the ground, and covered over ───────────── */
const Gone={v:V(),t:0,n:0,deep:0,down:false,
  start(){setState('gone');$('dh').textContent='Buried';Dm.p.copy(P.pos);Dm.up=false;Dm.why='You were out in the open when it came.';this.t=this.deep=this.n=0;this.down=false;this.v.set(WIND.x*rnd(24,30),15,WIND.z*rnd(24,30));P.air=true;Boost.reset();Sink.v=0;Sink.stuck=false;Gait.on=false;Gait.h=0;G.noise=0;Rag.start(6.5,WIND.x,WIND.z);Snd.gust();Snd.strain();G.shake=1.3;G.slowT=.8;lore('Too late to run now.',3)}};
Modes.gone=dt=>{const g=Gone,v=g.v,p=P.pos;g.t+=dt;const y=groundH(p.x,p.z);if(!g.down){v.y-=16*dt;v.x+=WIND.x*7*dt;v.z+=WIND.z*7*dt;if(random()<dt*5)Rag.kick(WIND.x*8,rnd(0,5),WIND.z*8)}else{const k=exp(-1.15*dt);v.x*=k;v.z*=k;v.y=0}
  let x=p.x+v.x*dt,z=p.z+v.z*dt;const m=Rock.hit(x,z,2);if(m&&Rock.d(x,max(1,p.y-y),z)>-.4){/* into a wall */v.x*=-.35;v.z*=-.35;Rag.kick(v.x,3,v.z);Snd.fall(1);G.shake=max(G.shake,.8);x=p.x;z=p.z}p.x=x;p.z=z;p.y+=v.y*dt;const f=groundH(p.x,p.z);
  if(!g.down&&p.y<=f-.62&&v.y<0){Snd.fall(1);burst(p.x,f,p.z,10,5,1);G.shake=max(G.shake,.9);if(g.n++<1&&v.y<-6){p.y=f-.6;v.y=7.5;v.x*=.75;v.z*=.75;Rag.w.multiplyScalar(-.55);Rag.kick(v.x*.4,4,v.z*.4)}else{g.down=true;p.y=f-.68}}
  if(g.down){g.deep=min(1,g.deep+dt*(g.t>3?.34:.05));p.y=f-.68-g.deep*.95;if(hypot(v.x,v.z)>1.5&&random()<.7){Dust.add(p.x,f+.2,p.z,v.x*.5,rnd(1,3),v.z*.5,1.2,1.4,.5);Sand.stamp(p.x,p.z,atan2(v.x,v.z),.28,.5,.10,.4)}}
  Rag.tick(dt,g.down);G.cy=damp(G.cy,G.cy+.25,.5,dt);F.trem=.4;for(let i=0;i<5;i++){const a=rnd(6.283),r=rnd(1,14);Grain.add(p.x+cos(a)*r-WIND.x*9,p.y+rnd(.4,4),p.z+sin(a)*r-WIND.z*9,WIND.x*rnd(20,38),rnd(-1,3),WIND.z*rnd(20,38),rnd(.01,.05),.8)}
  if(g.deep>=1||g.t>8){Rag.stop();Rag.k=0;G.slowT=1;P.air=false;Storm.on=Storm.near=false;Storm.phase='';Storm.d=1e6;Storm.k=0;Storm.plan();Dm.p.copy(p);die()}};
/* ───────────── a friend's murrow. It takes everybody who stood too close ─────────────
   Whoever provoked it runs the whole thing (doom.js) and tells the rest where and when. Each machine throws its own body:
   the ground bursts, everyone near goes up with the sand, and it comes up under them with its mouth open */
const GULP={reach:42,throw:92};
const Gulp={x:0,z:0,t:0,id:-1,eaten:false,up:false,v:V(),name:'',b:false,
  told(m,p){if(![m.x,m.z].every(Number.isFinite))return;if(!['walk','tap'].includes(G.state)||P.cave>.5||P.rock)return;const d=hypot(m.x-P.pos.x,m.z-P.pos.z);if(d>GULP.throw)return;this.w={x:m.x,z:m.z,t:3.1,id:p.id,name:p.name};G.shake=max(G.shake,.5);if(d<GULP.reach+16)lore(`${p.name}\'s murrow is coming up under both of you. Run!`,3.2)},
  tick(dt){const w=this.w;if(!w)return;w.t-=dt;const d=hypot(w.x-P.pos.x,w.z-P.pos.z);F.trem=max(F.trem,clamp(1-w.t/3.4));if(w.t>0)return;this.w=null;if(!['walk','tap'].includes(G.state)||P.rock||P.cave>.5||d>GULP.throw)return;const l=d||1,dx=(P.pos.x-w.x)/l,dz=(P.pos.z-w.z)/l;if(d<GULP.reach){this.start(w,dx,dz,d)}else{Health.hit(.3);knock('You got hit by the edge of it.',dx,dz,70,true);Rag.start(7,dx,dz)}},
  start(w,dx,dz,d){Worm.hide();Brain.reset();Line.off();reinsOff();U.uCym.value.z=0;setState('gulp');Object.assign(this,{x:w.x,z:w.z,t:0,id:w.id,eaten:false,name:w.name});$('dh').textContent='Swallowed';Dm.why=`${w.name} woke it, and it took you both.`;Dm.up=false;Dm.p.set(w.x,P.pos.y,w.z);P.air=true;/* up, and in over the middle, where the mouth will be */this.v.set(-dx*d*.42,64+rnd(0,10),-dz*d*.42);Rag.start(8,dx||1,dz);Snd.boom();G.shake=1.4;G.slowT=.7}};
Modes.gulp=dt=>{const g=Gulp,p=P.pos,v=g.v;g.t+=dt;const o=Net.peers.get(g.id),m=o?.worm?.m;F.trem=1;if(!g.eaten){v.y-=30*dt;p.addScaledVector(v,dt);Rag.tick(dt,false);if(random()<.6)Grain.add(p.x+rnd(-3,3),p.y+rnd(-3,3),p.z+rnd(-3,3),v.x,v.y*.6,v.z,rnd(.05,.2),1.6);
    if(m&&m.on){m.frame(0,fr);T1.copy(fr.P).addScaledVector(fr.T,40);/* drawn in over the last stretch */const d=T1.distanceTo(p);if(d<70){const k=1-exp(-lerp(1.2,9,1-d/70)*dt);p.x+=(T1.x-p.x)*k;p.z+=(T1.z-p.z)*k}if(T1.y+10>p.y&&hypot(T1.x-p.x,T1.z-p.z)<34){g.eaten=true;g.t=0;Snd.roar(1.3);G.shake=1.2}}
    else if(g.t>5||v.y<0&&p.y<groundH(p.x,p.z)){/* it never came: they left, or the line is bad */Rag.stop();G.slowT=1;P.air=false;p.y=groundH(p.x,p.z);startWalk();Health.hit(.4);return}}
  else{if(m&&m.on){m.frame(0,fr);p.copy(fr.P).addScaledVector(fr.T,max(8,40-g.t*46))}Rag.tick(dt,false);if(g.t>.55&&P.vis){P.vis=false;Snd.boom()}if(g.t>3){Rag.stop();Rag.k=0;G.slowT=1;P.air=false;die()}}};
