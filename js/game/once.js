'use strict';
/* ───────────── one strike, for one that knows you ─────────────
   You hold its whole song, so there is no count to keep. You take your time over it, strike once, wait, and it answers.
   Four ways of doing it, never the same twice running: `spin` turns the staff over twice in front of you, `raise` lifts it
   high and holds it there, `side` keeps it at your side in one hand and drops it there, `plain` just strikes. Sand lifts off the ground around you while you wait.
   After the answer the staff comes off the ground, you turn to face it, and the camera is already round by the time it comes.
   `hit` is when the staff lands. Everything after is counted from there */
const ONCE={spin:{hit:2.75,lift:.52,up:2.02,hold:2.60},raise:{hit:3.05,lift:.74,up:.50,hold:2.90},side:{hit:1.95,lift:.24,up:.55,hold:1.76},plain:{hit:1.45,lift:.44,up:.40,hold:1.30},answer:1.9,turn:2.35,free:3.5,come:4.1};
const Once={kind:'plain',was:'',t:0,y0:0,y1:0,st:0,sw:0,ob:null,o:{p:V(),rx:0,rz:0,A:V(),B:V(),lean:0,crouch:0,nod:0},
  start(y0,y1){const l=['spin','spin','spin','raise','raise','raise','side','side','side','plain'].filter(k=>k!==this.was);this.kind=this.was=l[floor(random()*l.length*.9999)];if(this.kind==='side'){/* it lands beside your boot, not in front of you */const c=cos(y1),s=sin(y1);U.uCym.value.x=P.pos.x-c*.36+s*.24;U.uCym.value.y=P.pos.z+s*.36+c*.24}Object.assign(this,{t:0,y0,y1,st:0,sw:0,ob:null})},
  /* 0..1 up to the strike, and seconds since it */
  get wait(){const K=ONCE[this.kind];return ss(.3,K.hit-.25,this.t)*(1-ss(K.hit,K.hit+.5,this.t))},
  get after(){return this.t-ONCE[this.kind].hit},
  tick(dt){const K=ONCE[this.kind],t=this.t+=dt,a=t-K.hit,x=U.uCym.value.x,z=U.uCym.value.y,p=Worm.pos;Tap.alarm=0;Tap.call=99*ss(0,ONCE.come,a);
    /* square up to where the staff will land */if(a<0)P.yaw=this.y0+atan2(sin(this.y1-this.y0),cos(this.y1-this.y0))*ss(0,.55,t);
    if(a<0){/* sand coming up off the ground round your boots */const k=ss(.35,K.hit-.2,t);if(random()<dt*60*k)for(let i=0;i<2;i++){const q=rnd(6.283),r=rnd(.7,3.6),X=P.pos.x+cos(q)*r,Z=P.pos.z+sin(q)*r;Grain.add(X,groundH(X,Z)+.03,Z,-sin(q)*.5,rnd(1.1,2.5)*(.5+.5*k),cos(q)*.5,rnd(.008,.026),1.1)}
      if(this.kind==='spin'){const n=floor(this.turn(t)*2+.35);if(n>this.sw){this.sw=n;Snd.swish(.7+.3*ss(0,4,n))}}else if(!this.sw&&t>K.up+.1){this.sw=1;Snd.swish(this.kind==='side'?.25:.5)}
      if(this.st===0&&t>K.hold-.75){this.st=1;Snd.heart()}}
    if(this.st<2&&a>=0){this.st=2;Snd.strike(true);Snd.once();G.shake=max(G.shake,.7);G.slowT=.38;/* the blow hangs for a moment */Vib.mine(1);Net.ev({t:'beat',x,z,k:1});rip[ripI].set(x,z,0,1);ripI=(ripI+1)%4;Sand.stamp(x,z,0,.3,.3,.18,.5);const g=groundH(x,z);for(let i=0;i<48;i++){const q=i/48*6.283,v=rnd(4,8.5);Dust.add(x+cos(q)*.5,g+.1,z+sin(q)*.5,cos(q)*v,rnd(.2,.9),sin(q)*v,rnd(.3,.8),1.4,.3);Grain.add(x,g+.05,z,cos(q)*v*.6,rnd(1.5,4),sin(q)*v*.6,rnd(.012,.035),.9)}}
    if(this.st===2&&a>.22){this.st=3;G.slowT=1;rip[ripI].set(x,z,0,.6);ripI=(ripI+1)%4}
    if(this.st===3&&a>ONCE.answer){this.st=4;Snd.roar(.8);spout(p.x,p.z,.7);lore(`${Song.m.name} knows your hand.`,3.4);this.ob=openBearing(P.pos.x,P.pos.z,atan2(p.x-P.pos.x,p.z-P.pos.z))}
    if(this.ob){const k=ss(ONCE.answer,ONCE.answer+1,a);swing(this.ob.a,2.6*k,dt);if(a>ONCE.turn){const e=atan2(sin(this.ob.a-P.yaw),cos(this.ob.a-P.yaw));P.yaw+=e*(1-exp(-3.4*ss(ONCE.turn,ONCE.turn+.5,a)*dt))}}
    if(a>=ONCE.come){const ob=this.ob;this.ob=null;startApproach(ob)}},
  /* turns of the staff so far, 0..2: slow to start, quick through the middle, and it settles */
  turn(t){return 2*ss(.42,2.08,t)},
  /* staff, hands and back. It begins and ends in the way you carry the staff, so nothing jumps */
  pose(){const o=this.o,K=ONCE[this.kind],t=this.t,a=t-K.hit;let lift=0;if(a<0){const u=ss(K.up,min(K.up+.95,K.hold-.05),t);lift=K.lift*u*(1-ss(K.hold,K.hit,t)**2);if(this.kind==='raise')lift+=.008*sin(t*23)*u}
    /* one hand, no hurry: the staff comes up a little in the fist and drops, the other arm never leaves your side */if(this.kind==='side'){const w=a<0?ss(.2,1.2,t):1-ss(.5,1.8,a),l=a<0?ss(K.hold,K.hit,t):1-ss(.2,1.4,a);o.p.set(-.36,.04*(1-l)+lift,.24);o.rx=.06;o.rz=0;o.B.set(-.355,1.18+lift*.95-.05*l,.22);o.A.set(.27+.03*w,.86+.02*w,.05-.05*w);o.lean=.05+.05*l-.05*w*(1-l);o.crouch=.03+.07*l;o.nod=-.10*w*(1-l)+.12*l;return o}
    const b=a<0?ss(0,.45,t):1-ss(ONCE.turn,ONCE.free,a),land=a<0?ss(K.hold,K.hit,t):1-ss(.25,1.5,a),high=a<0?lift/.74:0;
    o.p.set(0,lift,.52);o.rx=.04;o.rz=0;/* both hands, one over the other */o.A.set(.03,min(1.88,1.28+lift*.8),.5);o.B.set(-.03,1.05+lift*.8,.5);
    if(this.kind==='spin'&&a<0){const n=this.turn(t),q=ss(.18,.5,t)*(1-ss(1.95,2.3,t));if(q>0){/* held at its middle in the right hand, turning in front of you; the left goes out for balance */const f=n<=0?0:n>=2?0:n*2*PI-2*PI,s=sin(f),c=cos(f),hx=-.10,hy=1.40,g=1.02;T4.set(hx+s*g,hy-c*g,.56);o.p.lerp(T4,q);o.rz=f*(q>.999?1:n>0&&n<2?1:0);o.B.lerp(T4.set(hx,hy,.54),q);o.A.lerp(T4.set(.44,1.06,.20),q)}}
    o.lean=lerp(.10,.16-.24*high+.24*land,b);o.crouch=lerp(.12,.07-.05*high+.17*land,b);o.nod=b*(-.26*high+.10*land*(a<0?0:1));
    if(b<1){o.p.lerp(T4.set(-.34,.04,.22),1-b);o.p.y+=.14*sin(PI*b);o.rx=lerp(.06,o.rx,b);o.A.lerp(T4.set(.27,.86,.05),1-b);o.B.lerp(T4.set(-.34,1.18,.20),1-b);o.B.y+=.10*sin(PI*b)}return o}};
