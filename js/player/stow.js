'use strict';
/* ───────────── the knell on your back ─────────────
   {Z} puts it away and takes it out. `on` is what you chose, and it lasts until you choose again: a call, a ride or an emote only borrows
   the staff and it goes back afterwards. Striking the ground takes it out for good. `e` is where the staff is, 0 in the hand and 1 on
   the back, and `h` how far the right hand has hold of it: the hand is the last to let go, and has to be there first to take it down */
const STOW={up:.56,down:.36,take:.15,let:.24};
const Stow={on:false,e:0,h:1,then:null,wait:0,need:0,want:0,
  A:V(),B:V(),C:V(),D:V(),G:V(),dh:V(),db:V(),pb:V(),qb:new THREE.Quaternion,qa:new THREE.Quaternion,
  toggle(){if(Listen.on||Sink.stuck||Emote.holds())return;this.then=null;this.on=!this.on;if(this.on)Snd.swish(.35)},
  /* do `f` with the staff in the hand. `keep`: and it stays there */
  out(f,keep){if(keep)this.on=false;if(this.e<=0){f();return}this.then=f;this.wait=1.8;this.need=1.8},
  /* what should be true now. The cold wants both arms, so does the dance; a wall, a Needle and some emotes want the staff */
  ask(){if(G.state!=='walk')return 0;if(this.need>0||Listen.on||Lean.on||Emote.i===2||Emote.i===3||Emote.i===6)return 0;return this.on||Reach.cold||Emote.i===1?1:0},
  tick(dt,hard){this.need=max(0,this.need-dt);if(this.then&&(this.wait-=dt)<=0)this.then=null;if(hard){this.e=this.on?1:0;this.h=this.on?0:1;return}
    const w=this.want=this.ask();if(w){if(this.e<1){this.h=min(1,this.h+dt/STOW.take);if(this.h>=1){{this.e=min(1,this.e+dt/STOW.up);if(this.e===1)Snd.clip(true)}}}else this.h=max(0,this.h-dt/STOW.let)}
    else if(this.e>0){if(this.h<1)this.h=min(1,this.h+dt/STOW.take);else{if(this.e===1){Snd.swish(.3);Snd.clip(false)}this.e=max(0,this.e-dt/STOW.down)}}else this.h=1;
    if(this.then&&this.e<=0){const f=this.then;this.then=null;this.need=.35;f()}},
  /* where it hangs (BACK, model.js): slantwise in the two clips on the pack, crown over the right shoulder, foot by the left hip. It does not move against the back at all */
  back(m){this.pb.copy(BACK.p).applyMatrix4(m.up.matrix);this.qb.copy(m.up.quaternion).multiply(this.qa.setFromEuler(EU.set(BACK.x,0,BACK.z)))},
  hang(m){this.back(m);m.staff.position.copy(this.pb);m.staff.quaternion.copy(this.qb)},
  /* on the way. m.staff is where the hand would hold it; L and R are the hands. The hand carries it up beside the ear, the foot of the staff
     swings behind him, and it drops into the loop */
  carry(m,L,R,restL,restR){if(this.e<=0)return;const s=m.staff,e=ss(0,1,this.e),a=1-e,h=ss(0,1,this.h);this.back(m);if(this.e>=1&&this.h<=0){s.position.copy(this.pb);s.quaternion.copy(this.qb);L.copy(restL);R.copy(restR);return}
    const dh=this.dh.set(0,1,0).applyQuaternion(s.quaternion),db=this.db.set(0,1,0).applyQuaternion(this.qb),g=clamp(this.A.copy(R).sub(s.position).dot(dh),.95,1.35),gh=this.A.copy(s.position).addScaledVector(dh,g),gb=this.B.copy(this.pb).addScaledVector(db,g),c=this.C.set(-.45,.60,.10).applyMatrix4(m.up.matrix).multiplyScalar(2).addScaledVector(gh,-.5).addScaledVector(gb,-.5);
    const G0=this.G.copy(gh).multiplyScalar(a*a).addScaledVector(c,2*e*a).addScaledVector(gb,e*e),d=this.D.set(-.22,.93,.30).normalize().multiplyScalar(3*e*a).addScaledVector(dh,a*a).addScaledVector(db,e*e).normalize();
    s.quaternion.slerp(this.qb,e);dh.set(0,1,0).applyQuaternion(s.quaternion);s.quaternion.premultiply(this.qa.setFromUnitVectors(dh,d));s.position.copy(G0).addScaledVector(d,-g);
    R.copy(restR).lerp(G0,h);L.lerp(restL,ss(0,.35,this.e));/* the left finds the foot of it and guides it in */if(this.want){const k=ss(.30,.62,this.e)*ss(.1,.8,this.h);L.lerp(this.A.set(.33,-.09,-.27).applyMatrix4(m.up.matrix),k)}},
  /* off the ground, or sliding: the hand goes where the arm goes and the staff with it, foot trailing behind him, and it comes upright again as
     he lands. `lo` is how far it has left the way he holds it when he walks */
  lo:0,tl:0,
  air(m,L,R,on,dt){const gl=on&&Glide.k&&!Boost.air&&!Reach.back;/* down a dune it leaves and comes back with the slide itself */this.lo=damp(this.lo,gl?ss(0,1,Glide.k):on?1:0,gl?24:on?9:13,dt);if(this.lo<.004&&!on)return;const s=m.staff,k=this.lo;this.tl=damp(this.tl,gl?Glide.tilt(R.y,R.z):lerp(.78,.12,max(Aloft.near,Reach.cl)),gl?20:11,dt);/* where the dune bends, the sand behind him comes up faster than that */if(gl)this.tl=max(this.tl,Glide.tilt(R.y,R.z)-.03);
    if(on){/* on his back, or on the way there */T8.copy(L);T9.copy(R);R.lerp(T4.set(-.34,1.18,.29),1-k);s.rotation.set(lerp(.06,this.tl,k),0,.07*k)}else{if(this.e>0||Hold.k>.01)return;R.lerp(T4.set(-.52,1,0),k);s.rotation.set(lerp(s.rotation.x,this.tl,k),0,.07*k)}
    s.position.copy(R).addScaledVector(this.A.set(0,1,0).applyQuaternion(s.quaternion),-1.16);if(on)this.carry(m,L,R,T8,T9)},
  /* the elbow comes up and out while the hand is behind the shoulder */
  elbow(p){return this.e>0&&this.h>0?p.lerp(this.A.set(-.8,.55,.35),ss(.15,.75,this.e)*ss(0,1,this.h)):p}};
const EU=new THREE.Euler;
