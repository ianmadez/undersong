'use strict';
/* ───────────── flying the Flicker ─────────────
   The nose follows the view and the wings bank by themselves. The ship has momentum: velocity chases the
   nose, so it drifts through hard turns. W faster, S slow to a hover, Space burst, Q straight up, A / D
   carve, E set down. Fuel is lift charge: it refills parked at a camp, or a little from any crystal you find.
   Below FLY.low metres over sand the ring shakes the ground and calls the murrow. If it gets under you while
   you are low, it hits the ship. Stone hears nothing. All tuning is in FLY. */
const FLY={cruise:46,fast:80,burst:128,use:.8,useFast:1.05,useBurst:2.4,low:32,ceil:640,swat:30};
const Fly={v:V(),yaw:0,pit:0,bank:0,yv:0,sp:0,alt:0,set:false,dry:false,warned:false,tr:0,
  start(){World.claim();const S=Flicker;S.mode='pilot';S.mine=true;S.hunt=0;S.drum=0;this.set=this.dry=this.warned=false;this.still=0;this.v.set(0,9,0);this.sp=0;this.yv=this.bank=this.pit=this.tr=0;a0.set(0,0,1).applyQuaternion(S.q);this.yaw=atan2(a0.x,a0.z);off.add(P.pos).sub(S.pos);look.add(P.pos).sub(S.pos);P.pos.copy(S.pos);lastBase.copy(P.pos);P.vis=false;P.rock=false;Boost.reset();Sink.v=0;Sink.stuck=false;if(G.leaving){G.leaving=false;Brain.reset()}setState('fly');G.cpit=.12;Snd.boost();G.shake=.3;Story.once('fly')},
  /* E in the air */
  land(){if(this.set)return;const p=Flicker.pos;if(this.alt>22){lore('Too high to set down.',2);return}if(Rock.hit(p.x,p.z,16)||hitFeature(p.x,p.z,9)){lore('It needs open sand to set down.',2);return}this.set=true},
  out(){const S=Flicker,s=sin(this.yaw),c=cos(this.yaw),x=S.pos.x+c*4.6,z=S.pos.z-s*4.6;S.mode='park';S.t=0;S.vel.set(0,0,0);S.home=S.home||null;v1.set(x,groundH(x,z),z);if(Rock.hit(x,z,4))v1.y=max(v1.y,S.pos.y-1);off.add(P.pos).sub(v1);look.add(P.pos).sub(v1);P.pos.copy(v1);lastBase.copy(v1);P.vis=true;P.air=false;P.speed=0;P.yaw=this.yaw;Boost.reset();S.rock=!!Rock.hit(S.pos.x,S.pos.z,4);if(S.rock)Boost.alt=max(0,Rock.hy(x,z,S.pos.y)-1);Gait.on=false;Gait.h=0;G.cpit=clamp(G.cpit,-.1,.3);setState('walk');Snd.land(5)}};
const a0=V(),b0=V(),flyQ=new THREE.Quaternion();
Modes.fly=(dt,rdt)=>{const S=Flicker,F1=Fly,p=S.pos,dry=S.fuel<=0,burst0=keys.Space&&!dry&&!F1.set;F1.tr=damp(F1.tr,steer(),6,dt);if(!F1.set)G.cy+=F1.tr*1.15*dt;
  const e=atan2(sin(G.cy-F1.yaw),cos(G.cy-F1.yaw));F1.yv=damp(F1.yv,F1.set?0:clamp(e*3.2,-1.8,1.8),5,dt);F1.yaw+=F1.yv*dt;F1.pit=damp(F1.pit,F1.set?0:clamp((.12-G.cpit)*1.2-(dry?.12:0),-1.05,dry?-.08:1.05),3.4,dt);F1.bank=damp(F1.bank,clamp(F1.yv*(.25+F1.sp/110),-1.15,1.15),4,dt);
  let t=F1.set||keys.KeyS&&!dry?0:dry?34:burst0?FLY.burst:keys.KeyW?FLY.fast:FLY.cruise;if(t>0)t=max(12,t-sin(F1.pit)*30);F1.sp=damp(F1.sp,t,F1.set?2.4:burst0?1.7:1.0,dt);
  const c=cos(F1.pit);a0.set(sin(F1.yaw)*c,sin(F1.pit),cos(F1.yaw)*c);b0.copy(a0).multiplyScalar(F1.sp);if(keys.KeyQ&&!dry&&!F1.set)b0.y+=20;if(dry)b0.y-=9;if(p.y>FLY.ceil)b0.y=min(b0.y,(FLY.ceil-p.y)*.5);
  const g=groundH(p.x,p.z);F1.alt=p.y-g;if(F1.set)b0.set(0,-clamp((F1.alt-S.H)*1.3,1.2,9),0);else if(!dry&&F1.alt<9)b0.y+=(9-F1.alt)*3.2;/* the ring cushions you */
  F1.v.lerp(b0,1-exp(-(F1.set?3.2:2.7)*dt));p.addScaledVector(F1.v,dt);const hit=S.solid(p,F1.v,S.H);F1.alt=p.y-groundH(p.x,p.z);
  if(hit>9){G.shake=max(G.shake,min(1.1,.3+hit*.012));Snd.crash();F1.sp*=.45;S.fuel=max(0,S.fuel-hit*.09);Grain.add(p.x,p.y,p.z,rnd(-9,9),rnd(2,9),rnd(-9,9),.2,2);for(let i=0;i<8;i++)Dust.add(p.x,p.y-1,p.z,rnd(-9,9),rnd(0,5),rnd(-9,9),rnd(1,2.4),1.6,.4)}
  if(!F1.set)S.fuel=max(0,S.fuel-dt*(burst0?FLY.useBurst:keys.KeyW?FLY.useFast:FLY.use));if(S.fuel<25&&!F1.warned){F1.warned=true;lore('The ring is running low. A camp will fill it.',4.5)}if(S.fuel<=0&&!F1.dry){F1.dry=true;lore('The ring is dry. Glide it down.',4)}
  /* noise: only low, only over sand */
  const over=!Rock.hit(p.x,p.z,-6),near=over?clamp(1-(F1.alt-6)/(FLY.low-6)):0;if(near>0&&!F1.set&&!dry){G.noise=min(100,G.noise+dt*(8+26*near)*(.55+F1.sp/110));if((F1.vt=(F1.vt||0)-dt)<0){F1.vt=.16;Vib.mine(.4+.5*near);rip[ripI].set(p.x,p.z,0,.6*near);ripI=(ripI+1)%4}
    for(let i=0;i<3;i++){const k=rnd(-1,1),x=p.x-a0.x*rnd(2,9)+a0.z*k*4,z=p.z-a0.z*rnd(2,9)-a0.x*k*4;Dust.add(x,groundH(x,z)+.3,z,a0.z*k*11+F1.v.x*.25,rnd(1,5)*near,-a0.x*k*11+F1.v.z*.25,rnd(1.5,3.6),2.4,.55*near)}}else G.noise=max(0,G.noise-dt*9);
  if(!Worm.active){U.uL.value.w=0;if(G.noise>20){Brain.spawn();lore('Something below has heard the ring.',3.5)}}
  else{P.pos.copy(p);const k=Brain.tick(dt,false);F.trem=max(0,k)*clamp(1-F1.alt/110);if(k<0||Brain.mode==='ring'&&F1.alt<FLY.swat&&hypot(Worm.pos.x-p.x,Worm.pos.z-p.z)<34){/* it strikes from below */Brain.grip=0;if((F1.hitT||-9)<G.t-5&&F1.alt<FLY.swat){F1.hitT=G.t;F1.set=false;crater(p.x,p.z,.9);Snd.roar(1.2);Snd.crash();G.shake=1.3;S.fuel=max(0,S.fuel-32);F1.v.y=30;F1.yv+=random()<.5?4:-4;F1.sp*=.5;lore('It struck the ship. Climb.',3);Story.once('swat')}}}
  S.aim(a0,b0.set(cos(F1.yaw)*sin(F1.bank),cos(F1.bank),-sin(F1.yaw)*sin(F1.bank)));flyQ.copy(S.aimQ);S.q.copy(flyQ);P.pos.copy(p);P.yaw=F1.yaw;P.speed=0;F.speed=clamp(F1.sp/FLY.burst);F.trem=max(F.trem,(.10+.16*F.speed)*S.beat);
  obj(F1.set?'Setting down':dry?'No lift left. Steer for flat sand':Worm.active&&Brain.mode!=='lose'&&Brain.mode!=='sink'&&F1.alt<70?`${floor(F1.alt)} m up. It is following. Climb`:near>0?`${floor(F1.alt)} m up. Low enough for it to hear`:`${floor(F1.alt)} m up${F1.alt<22?'. Press {E} to set down':''}`);
  /* down, or run dry and come to rest on something */if(dry&&S.touch){F1.sp=damp(F1.sp,0,5,dt);F1.still=(F1.still||0)+dt}else F1.still=max(0,(F1.still||0)-dt*.5);if((F1.set||dry)&&p.y<=S.g+.25&&F1.v.length()<40||dry&&F1.still>.9)F1.out()};
