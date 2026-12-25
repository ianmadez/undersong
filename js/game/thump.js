'use strict';
/* Striking the staff on open ground. It is the loudest thing you can do on foot. */
const Thump={t:9,hit:true,start(){if(G.state!=='walk'||G.paused||this.t<.55||Sink.stuck)return;this.t=0;this.hit=false},
  lift(){const t=this.t;return t<.24?.42*ss(0,.2,t):t<.3?.42*(1-(t-.24)/.06):0},
  tick(dt){this.t+=dt;if(this.hit||this.t<.3)return;this.hit=true;const y=P.yaw,x=P.pos.x-cos(y)*.34+sin(y)*.3,z=P.pos.z+sin(y)*.34+cos(y)*.3,safe=!!Rock.hit(P.pos.x,P.pos.z,-20);
    Snd.strike(false);Vib.mine(1);G.shake=max(G.shake,.2);if(!safe)G.noise=min(100,G.noise+19);Sand.stamp(x,z,0,.15,.15,.13,.5);Scar.foot(x,z,0,.15,.15,.13,.5);rip[ripI].set(x,z,0,.8);ripI=(ripI+1)%4;if(!safe)Net.ev({t:'thump',x,z});
    for(let i=0;i<16;i++){const a=rnd(6.28),v=rnd(1,3);Grain.add(x,groundH(x,z)+.05,z,cos(a)*v,rnd(1,3.2),sin(a)*v,rnd(.012,.03),.7)}Dust.add(x,groundH(x,z)+.1,z,0,.5,0,.5,1.1,.3)}};
/* somebody else's staff: the same ring through the sand, the same dust, and a ring on your dial from where they stand */
Thump.seen=(x,z,k)=>{const d=hypot(x-P.pos.x,z-P.pos.z);if(d>400)return;Vib.other(x,z,k);if(d<140){rip[ripI].set(x,z,0,.8*k);ripI=(ripI+1)%4;const g=groundH(x,z);if(d<60&&!Rock.hit(x,z,-4)){Sand.stamp(x,z,0,.15,.15,.13*k,.5);Scar.foot(x,z,0,.15,.15,.13*k,.5,true)}for(let i=0;i<14;i++){const a=rnd(6.28),v=rnd(1,3);Grain.add(x,g+.05,z,cos(a)*v,rnd(1,3.2),sin(a)*v,rnd(.012,.03),.7)}Dust.add(x,g+.1,z,0,.5,0,.5,1.1,.3);if(d<25)G.shake=max(G.shake,.14*k*(1-d/25))}};
