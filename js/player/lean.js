'use strict';
/* ───────────── leaning back on a wall ─────────────
   Stand still with your back to stone, a tower or the ship, and after a moment you lean back on it: the staff is propped beside you,
   the arms cross, and either the ankles cross or one boot goes up on the wall behind. Which one, and which leg, changes each time and
   now and then while you stay. It measures the wall first (`g`, how far behind you it is) so the coil on the back rests on it and
   nothing goes in. Any step, call or jump ends it. `b` body, `s` staff, `a` arms, `l` legs, all 0..1; pose.js reads them */
const LEAN={wait:1.1,near:.44,far:.98,face:.8,tilt:.27,out:.43,stay:[15,28]};
const Lean={on:false,t:0,still:0,look:0,b:0,s:0,a:0,l:0,g:.6,gs:.6,gf:.6,yaw:0,kick:0,k:0,side:1,sd:1,next:0,cold:0,h:[0,0],was:-1,/* the camera would be inside the wall, so it walks round to look at you from the front, and back when you leave. Only the camera: forward is still where it was */view:0,vv:0,to:0,
  /* how far behind you the stone is, `h` metres up and `x` to the left. 0 if there is none in reach */
  back(yaw,h,x=0){const c=cos(yaw),n=sin(yaw);for(let r=.12;r<=1.5;r+=.06)if(Reach.d(P.pos.x+c*x-n*r,h,P.pos.z-n*x-c*r)>0){let a=r-.06,b=r;for(let i=0;i<4;i++){const m=(a+b)/2;if(Reach.d(P.pos.x+c*x-n*m,h,P.pos.z-n*x-c*m)>0)b=m;else a=m}return a}return 0},
  /* a wall fit to lean on: it faces your back, it is there from the hips to the shoulders, and it is close */
  find(){if(!Reach.has&&!Rock.hit(P.pos.x,P.pos.z,2)&&!Reach.near.length)return false;let yaw=P.yaw;for(let i=0;i<2;i++){const l=this.back(yaw,1.2,.16),r=this.back(yaw,1.2,-.16);if(!l||!r)return false;yaw+=clamp(atan2(l-r,.32),-.6,.6)}
    if(abs(atan2(sin(yaw-P.yaw),cos(yaw-P.yaw)))>LEAN.face)return false;let g=9;for(const[h,x]of[[.95,0],[1.15,.12],[1.15,-.12],[1.35,0]]){const r=this.back(yaw,h,x);if(!r)return false;g=min(g,r)}const hd=this.back(yaw,1.62);if(hd)g=min(g,hd+.10);if(g<LEAN.near||g>LEAN.far)return false;
    this.g=g;this.gf=this.back(yaw,.44)||0;this.gs=this.back(yaw,1.78,-.42)||0;this.yaw=yaw;
    /* the ground under each boot, out in front */const c=cos(yaw),n=sin(yaw),z=this.hz()+LEAN.out;for(let i=0;i<2;i++){const x=i?-.08:.08,r=Reach.rise(P.pos.x+c*x+n*z,P.pos.z-n*x+c*z);if(r<-.35||r>.3)return false;this.h[i]=r}return true},
  /* the hips, so that the coil just touches */
  hz(){return .365-this.g+.33*sin(LEAN.tilt)-.03},
  start(){this.on=true;this.t=0;this.next=rnd(...LEAN.stay);let n=random()<.5?0:1;if(n===this.was)n=1-n;this.pick(n);this.kick=this.k;this.side=this.sd;
    const r=atan2(sin(G.cy-this.yaw),cos(G.cy-this.yaw));this.to=0;if(abs(r)<1.9){const room=k=>{const a=this.yaw+k*2.4;return Rock.sight(T4.set(P.pos.x,P.pos.y+1.5,P.pos.z),T5.set(P.pos.x-sin(a)*5,P.pos.y+2,P.pos.z-cos(a)*5))},l=room(1),q=room(-1),k=abs(l-q)>.1?l>q?1:-1:r<0?-1:1;this.to=k*2.4-r}},
  /* 0 ankles crossed, 1 a boot on the wall, if there is wall down there to put it on */
  pick(n){this.was=n;this.k=n&&this.gf&&this.gf<this.g+.22?1:0;this.sd=random()<.5?1:-1},
  tick(dt){if(dt<=0)return;const free=G.state==='walk'&&!Boost.air&&!Boost.slip&&!(Boost.wind>0)&&!Haul.busy()&&!Rag.on&&!Emote.live&&!Menu.on&&!Sink.stuck&&Sink.v<.1&&!(Listen.on)&&P.speed<.25&&hypot(steer(),ahead())<.1&&!(P.quiet>.4)&&Thump.lift()<.01&&Storm.k*(1-Storm.roof)<.4&&Reach.sh<.1&&Reach.tk<.1&&!(Worm.active&&!G.leaving&&Brain.mode!=='far');
    this.still=free?this.still+dt:0;if(!free)this.on=false;else if(!this.on&&this.still>LEAN.wait&&(this.look-=dt)<=0){this.look=.4;if(this.find())this.start()}
    if(this.on){this.t+=dt;P.yaw+=atan2(sin(this.yaw-P.yaw),cos(this.yaw-P.yaw))*(1-exp(-3.2*dt));if((this.next-=dt)<=0){this.next=rnd(...LEAN.stay);this.pick(1-this.was)}}
    {const w=this.on?1.7:4.5,h=min(dt,.05),to=this.on&&this.t>.5?this.to:0;this.vv+=((to-this.view)*w*w-2*w*this.vv)*h;this.view+=this.vv*h;if(!to&&abs(this.view)+abs(this.vv)<.002)this.view=this.vv=0}
    /* down on it one thing after another; away from it all at once */const t=this.t,on=this.on,e=(v,a,b)=>on?max(v,0)+(ss(a,b,t)-v)*(1-exp(-12*dt)):damp(v,0,8,dt);
    this.b=e(this.b,.10,1.05);this.s=e(this.s,0,.75);this.a=e(this.a,.75,1.65);this.l=e(this.l,.15,1.15);
    /* another way of standing: the legs change over, one passing the other */if(this.side!==this.sd){this.kick=damp(this.kick,0,5,dt);if(this.kick<.02){this.side+=clamp(this.sd-this.side,-dt*2.2,dt*2.2);if(abs(this.side-this.sd)<.001)this.side=this.sd}}else this.kick=damp(this.kick,this.k,on?3.4:7,dt)},
  /* the lean of the whole body: [lean, crouch, roll, twist, hips back] */
  o:[0,0,0,0,0],
  body(){const br=.006*sin(G.t*1.25),o=this.o,z=LEAN.out-.02;o[0]=-LEAN.tilt+br;o[1]=.94-.03-sqrt(.885*.885-z*z)-min(this.h[0],this.h[1])*.9;o[2]=.03*this.side*this.kick;o[3]=.05*this.side;o[4]=this.hz();return o},
  /* i 0 left, 1 right; true if the boot is on the wall. `side` is the leg that crosses over, or goes up */
  leg(i,T,pole){const s=i?-1:1,mine=clamp(.5+.5*this.side*s),z=this.hz()+LEAN.out,q=mine*this.kick,mid=1-this.side*this.side,y=.02+max(this.h[i],-.3);
    /* crossed: this one lies over the other, out in front of it */const x0=lerp(s*.055,-s*.075,mine)*(1-mid)+s*.10*mid,z0=z+lerp(-.055,.085,mine);const u=T4.set(lerp(x0,s*.115,q),lerp(y,.45,q)+.10*sin(q*PI)+.05*mid*(1-this.kick),lerp(z0,.035-(this.gf||this.g),q));if(q<.01&&this.kick>.01)u.lerp(T5b.set(s*.06,y,z-.02),this.kick);T.lerp(u,this.l);pole.set(s*lerp(.14,.30,q),.12,1);return q},
  /* the hands, in the torso's own space. The forearms lie on the chest, one on top of the other, and each wrist stops just past the
     middle, so a hand rests in the crook of the other arm and never sticks out on the far side */
  arms(A,B,m){const w=this.a;if(w<.001)return;const br=.005*sin(G.t*1.25),up=m.up.matrix;/* they come up in front, not through the chest */const lift=.10*sin(w*PI);A.lerp(T4.set(-.068,.205+br,.232+lift).applyMatrix4(up),w);B.lerp(T4.set(.055,.140+br,.240+lift).applyMatrix4(up),w)},
  /* the staff stands on the ground beside you and rests its top on the wall */
  staff(m,B){const k=this.s;if(k<.001)return;const a=this.gs?min(.42,max(.03,(this.gs-.20)/1.8)):.12,x=-.47,z=-.09;PLQ.setFromAxisAngle(T5.set(1,0,0),-a);m.staff.position.lerp(T4.set(x,this.h[1],z),k);m.staff.quaternion.slerp(PLQ,k);/* the hand puts it there, then lets go */B.lerp(T4.set(x+.02,1.12,z-sin(a)*1.12+.03),k*(1-this.a))}};
