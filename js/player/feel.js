'use strict';
/* ───────────── standing next to stone ─────────────
   Stop beside a wall and a hand goes up to it. Stop at a ledge and a boot goes up on it. Down a hole with no way out,
   the hand stays on the wall and the eyes go to the top of it. `hand`, `foot` and `up` are 0..1 and ease in and out;
   pose.js reads them. Nothing here moves you. `trap` is true while stone stands all round you */
const Feel={hand:0,foot:0,up:0,side:1,at:V(),toe:V(),h:V(),f:V(),t:0,still:0,trap:false,shut:0,ring:Array(12).fill(false),i:0,cy:0,
  wall(a,h,far){const s=sin(a),c=cos(a),p=P.pos;for(let r=.25;r<=far;r+=.1)if(Reach.d(p.x+s*r,h-Boost.alt,p.z+c*r)>0)return r;return 0},
  look(){const h=Boost.alt,p=P.pos;/* one spoke of the ring at a time */for(let n=0;n<3;n++){const i=this.i=(this.i+1)%12,a=i*PI/6;let hit=false;for(let r=1;r<=11&&!hit;r+=1.2)hit=Rock.d(p.x+sin(a)*r,h+3.4,p.z+cos(a)*r)>0;this.ring[i]=hit}let n=0;for(const r of this.ring)if(r)n++;this.trap=n>=11&&Boost.alt<40;
    this.wantH=this.wantF=0;if(this.still<.35||Boost.air||Sink.stuck||P.quiet>.4||Emote.i>=0||Thump.lift()>.01||Reach.sh>.2||Reach.wa>.2||Reach.tk>.1||Lean.on)return;
    let b=null;/* ahead first, then the free hand, then the staff hand */for(const[da,w]of[[0,0],[.5,.05],[-.5,.12],[1.0,.1],[1.5,.16],[-1.0,.3],[-1.5,.34]]){const r=this.wall(P.yaw+da,h+1.32,1.15);if(r&&(!b||r+w<b.k))b={r,da,k:r+w}}
    if(b){this.wantH=1;const sd=b.da<-.4?-1:1,d=max(.22,b.r-.05);if(this.hand<.05)this.side=sd;if(sd===this.side)this.h.set(sin(b.da)*d+(b.da===0?.12*sd:0),1.36,cos(b.da)*d);else this.wantH=0}
    else for(const r of[.4,.55,.7]){const x=p.x+sin(P.yaw)*r,z=p.z+cos(P.yaw)*r;if(Rock.d(x,h+.2,z)<=0||Rock.d(x,h+1.25,z)>-.2)continue;const y=Rock.floor(x,z,h+.35)-h;if(y>.26&&y<1.0){this.wantF=1;this.f.set(.12,y+.02,r+.06)}break}},
  wantH:0,wantF:0,
  tick(dt){const on=G.state==='walk'&&!Haul.busy()&&!Menu.on,near=on&&(Rock.hit(P.pos.x,P.pos.z,4)||Reach.near.length);if(!near){this.wantH=this.wantF=0;this.trap=false;this.ring.fill(false);this.still=0}
    else{this.still=P.speed<.35&&hypot(steer(),ahead())<.1&&!Boost.air?this.still+dt:0;if(this.still===0)this.wantH=this.wantF=0;if((this.t-=dt)<=0){this.t=.12;this.look()}}
    if(abs(G.cy-this.cy)>.0005){this.cy=G.cy;this.shut=1.6}else this.shut-=dt;
    this.hand=damp(this.hand,this.wantH,this.wantH?4.2:8,dt);this.foot=damp(this.foot,this.wantF,this.wantF?4.5:9,dt);this.up=damp(this.up,this.trap&&this.still>1.1&&this.shut<=0?1:0,this.trap?1.7:4,dt);
    /* the palm moves over the stone, stops, moves on */if(this.wantH){const t=G.t,g=.09*sin(t*.55)+.05*sin(t*1.3+1);T5.set(this.h.x+g*cos(this.h.x)*.6,this.h.y+.07*sin(t*.43+2)+.22*this.up,this.h.z);if(this.hand<.05)this.at.copy(T5);else this.at.lerp(T5,1-exp(-5*dt))}
    if(this.wantF){if(this.foot<.05)this.toe.copy(this.f);else this.toe.lerp(this.f,1-exp(-7*dt))}}};
