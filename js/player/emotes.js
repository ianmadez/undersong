'use strict';
/* ───────────── the emote wheel ─────────────
   Hold {T}, push towards one, let go. `calc` says where the body wants to be, `ease` brings it there with some weight,
   and pose.js blends the result in. So one emote runs into the next, and stopping halfway is as smooth as finishing.
   In a room everyone sees the same thing with nothing extra to send.
     c crouch  lean  tw twist  roll  hx hips sideways  y root height  spin turn on the spot  flip head over heels
     up which way the knees point when the legs are stretched out in front of you
     turn twist about its own length, while it flips
     nod, look the head  L boots, A hands (left, right), pole which way the knees point, back staff on the back, st staff in hand
   Each: name, seconds (0 = until you move), works while seated on a murrow, `arm` = only the arm and head are busy, so
   you can walk through it and it always plays to its end */
const EMOTES=[['Wave',3.1,1,'arm'],['Tide dance',0,0],['Sit',0,0],['Coil flip',3.35,0],['Bow',2.9,0],['Point',3.4,1,'arm'],['Knell salute',3.1,1],['Hush',3.4,1]];
/* a track of [time, value] pairs, eased between them */
const track=(t,...k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return lerp(k[i-1][1],k[i][1],ss(k[i-1][0],k[i][0],t));return k[k.length-1][1]};
/* both hands are needed for these: the staff is driven into the sand first, and stands there until you are done */
const PLANT=.7,PLANTS=[2,3],/* the dance needs both arms but nothing to stand on: the staff goes on the back for it. These three all begin once it is out of the way */SETS=[1,2,3];
/* the coil flip, never the same one twice running. `flip` is turns head over heels (backwards below 0), `turn` twists on the way,
   `h` metres up, `T` seconds in the air, `open` how much of it is flown laid out instead of tucked, and the ways it can land:
   `knee` down on one knee with a fist in the sand, `soft` straight up out of it with the arms wide */
const FLIPS=[{flip:1,turn:0,h:2.3,T:1.0,open:0,land:['knee','soft']},{flip:-1,turn:0,h:2.5,T:1.05,open:.75,land:['knee','soft']},{flip:1,turn:1,h:2.6,T:1.1,open:.55,land:['soft','knee']},{flip:-1,turn:1,h:2.7,T:1.12,open:.8,land:['knee']},{flip:2,turn:0,h:3.3,T:1.25,open:-.15,land:['knee']}],HOP=.42;
/* getting up: hand over hand up the staff, or, if you want to run, off your hands like a sprinter */
const RISE={walk:1.15,run:.68};
const FLAT=[[-.10,.02,.37],[.12,.05,.31]];
const Emote={i:-1,fl:FLIPS[0],fw:-1,how:'soft',/* sitting: how far down the hips go, the ground under each boot and hand; ut is seconds into getting up, or -1 */seat:{c:.8,/* on a slope: legs out in front, knees up */up:false,F:[[-.10,.02,.37],[.12,.05,.31]],A:[0,0],rock:false,yaw:0,z:0},ut:-1,run:false,to:0,chest:0,/* the planted staff: where, how far it has your staff, how deep */pw:V(),pk:0,py:0,/* its own ground, against yours */pr:0,pn:false,k:-1,t:0,u:0,b:0,e:null,yaw:0,sw:false,free:false,v:0,
  /* the eased pose: numbers, then how much each limb is taken over (wa hands, wl boots, ws staff) */
  o:{c:0,lean:0,tw:0,roll:0,hx:0,nod:0,look:0,y:0,spin:0,flip:0,turn:0,el:0,L:[V(),V()],A:[V(),V()],wa:[0,0],wl:0,ws:0,wb:0,pole:0,up:0,back:false,st:[0,0,0]},
  can(i){return i>=0&&i<EMOTES.length&&(G.state==='walk'&&!Boost.air&&!Sink.stuck&&!Haul.busy()&&!Listen.on||G.state==='pass'&&Pass.u>=1&&Pass.slot<9&&EMOTES[i][2])},
  start(i){if(!this.can(i))return;if(G.state==='walk'&&(i===2||i===3||i===6)&&Stow.e>0){Stow.out(()=>this.start(i));return}if(i===3){if(Boost.e<.4){lore('The coil is still recharging.',2);return}Boost.e-=.4;Snd.coil()}this.i=this.k=i;this.t=this.b=0;this.stuck=false;if(PLANTS.includes(i)&&!(this.pk>.5)){const c=cos(P.yaw),s=sin(P.yaw);this.pw.set(P.pos.x-c*.44+s*.14,0,P.pos.z+s*.44+c*.14);this.pr=clamp(Reach.rise(this.pw.x,this.pw.z),-.4,.35)}this.hop=this.free=false;this.ut=-1;this.yaw=i===5?G.cy:P.yaw;
    if(i===3){let n=floor(rnd(FLIPS.length-.001));if(n===this.fw)n=(n+1)%FLIPS.length;this.fw=n;this.fl=FLIPS[n];this.how=this.fl.land[floor(rnd(this.fl.land.length-.001))]}if(i===2&&G.state==='walk')this.settle()},
  /* where to sit: turned a little if the ground asks for it, so your boots are never uphill of you or in a wall. Then the hips go
     down until they rest on what is really there: into sand, onto stone */
  settle(){const S=this.seat,g=Reach.rise,at=(a,x,z)=>g(P.pos.x+cos(a)*x+sin(a)*z,P.pos.z-sin(a)*x+cos(a)*z),wall=(a,z)=>Rock.hit(P.pos.x,P.pos.z,3)&&Rock.d(P.pos.x+sin(a)*z,Boost.alt+.75,P.pos.z+cos(a)*z)>-.05;let b=99;S.rock=P.rock;
    /* a slope: you face down it, whichever way you were looking */const gx=at(PI/2,0,.45)-at(-PI/2,0,.45),gz=at(0,0,.45)-at(PI,0,.45),fall=hypot(gx,gz)/.9,dn=atan2(-gx,-gz);S.up=fall>.15;
    for(let i=0;i<16;i++){const o=(i%2?-1:1)*ceil(i/2)*PI/8,a=P.yaw+o,f=(at(a,-.1,.36)+at(a,.12,.32))/2,k=max(0,f)*5+max(0,-f-.12)*2.5+abs(at(a,.2,.2)-at(a,-.2,.2))*1.5+abs(o)*.10+(wall(a,.62)?2:0)+(wall(a,-.4)?1:0)+(S.up?abs(atan2(sin(a-dn),cos(a-dn)))*3:0);if(k<b){b=k;S.yaw=a}}
    const a=S.yaw;/* on a slope you settle against it, not on its highest point */let h=-9;for(const[x,z,k]of[[0,0,1],[.10,0,.6],[-.10,0,.6],[0,-.10,.5],[0,.10,.8]])h=max(h,at(a,x,z)*k);h=clamp(h,-.2,.3);/* the hips are .09 thick under the joint, and sand gives */S.c=.94-.092-h+(S.rock?0:.095);S.F=S.up?[[.14,.03+clamp(at(a,.14,.60),-.36,.12),.60],[-.12,.03+clamp(at(a,-.12,.64),-.36,.12),.64]]:[[-.10,.02+clamp(at(a,-.10,.37),-.35,.3),.37],[.12,.05+clamp(at(a,.12,.31),-.35,.3),.31]];S.A=[clamp(at(a,-.44,.2),-.5,.4),0]},
  /* the shape you leave: hips, and a groove under each thigh */
  dent(){const S=this.seat,c=cos(P.yaw),s=sin(P.yaw);if(S.rock||P.rock)return;for(const[x,z,w,l,d,t]of[[.09,-.03,.15,.18,.10,0],[-.09,-.03,.15,.18,.10,0],...(S.up?[[.14,.60,.085,.16,.05,0],[-.12,.64,.085,.16,.05,0]]:[[.25,.12,.105,.23,.065,1.05],[-.25,.12,.105,.23,.065,-1.05]])]){const X=P.pos.x+c*x+s*z,Z=P.pos.z-s*x+c*z;Sand.stamp(X,Z,P.yaw+t,w,l,d,.3);Scar.foot(X,Z,P.yaw+t,w,l,d,.3)}for(let i=0;i<14;i++){const a=rnd(6.283);Grain.add(P.pos.x+cos(a)*.24,P.pos.y+.03,P.pos.z+sin(a)*.24,cos(a)*rnd(.3,1.1),rnd(.3,1.1),sin(a)*rnd(.3,1.1),rnd(.007,.018),.5)}},
  /* up again. `run` is worked out as it starts, and can still change its mind early on */
  up(){this.ut=0;this.run=!!keys.Space;Snd.step(.8,this.seat.rock?'mound':'sand')},
  stop(){this.i=-1;this.ut=-1},
  /* true while your feet are not yours: the walk waits for it */
  holds(){return this.i>=0&&!EMOTES[this.i][3]&&G.state==='walk'},
  tick(dt){if(this.i>=0){const[,T,,arm]=EMOTES[this.i],push=hypot(steer(),ahead());this.t+=dt;/* a stick still leaning from before does not count: let go of it first */if(push<.12)this.free=true;
      const s=G.state,on=s==='walk'&&!Haul.busy()||s==='pass',fresh=push>.35&&(this.free||this.t>1.2),sat=this.i===2&&s==='walk';if(sat&&this.t<1.6)P.yaw+=atan2(sin(this.seat.yaw-P.yaw),cos(this.seat.yaw-P.yaw))*(1-exp(-4*dt));
      if(sat&&this.ut<0&&fresh&&!Boost.air&&!keys.KeyQ&&on){if(this.t<PLANT+.35)this.i=-1;/* not down yet */else this.up()}
      if(sat&&this.ut>=0&&this.i===2){this.ut+=dt;if(this.ut<.2)this.run=!!keys.Space;const T=this.run?RISE.run:RISE.walk;if(push>.2){fwd(G.cy,v1);const a=atan2(v1.x*ahead()+cos(G.cy)*steer(),v1.z*ahead()-sin(G.cy)*steer());this.to=a;P.yaw+=atan2(sin(a-P.yaw),cos(a-P.yaw))*(1-exp(-(this.run?7:3.5)*ss(.1,.4,this.ut)*dt))}
        if(this.ut>=T){if(this.run&&push>.2){P.speed=5.2;P.ph=PI*.5;this.puffAt(P.pos.x-sin(P.yaw)*.3,P.pos.z-cos(P.yaw)*.3,1.5,9)}else if(push>.2)P.speed=1.6;this.i=-1;this.ut=-1}}
      else if(!on||T&&this.t>(this.i===3?PLANT+HOP+this.fl.T+1.15:T)||s==='walk'&&!arm&&(Boost.air||keys.KeyQ&&this.i!==3||fresh&&(this.i!==3||this.b&&this.t>PLANT+HOP+this.fl.T+.55)))this.i=-1;
      if(this.i<0)this.ut=-1;if(!on){this.u=this.v=0;this.o.wb=this.o.wl=this.o.ws=this.o.wa[0]=this.o.wa[1]=0}
      if(this.i===5&&s==='walk'&&push<.1&&this.t<.7)P.yaw+=atan2(sin(this.yaw-P.yaw),cos(this.yaw-P.yaw))*(1-exp(-7*dt));this.beat()}
    this.ease(dt)},
  puffAt(x,z,k,n){Snd.step(k);Vib.mine(.4);Sand.stamp(x,z,P.yaw,.09,.18,.12,.3);if(!P.rock)Scar.foot(x,z,P.yaw,.09,.18,.12,.3);for(let i=0;i<n;i++)Grain.add(x,P.pos.y+.03,z,rnd(-1,1),rnd(.6,2),rnd(-1,1),rnd(.008,.02),.5)},
  beat(){const inn=!!Rock.hit(P.pos.x,P.pos.z,-14),t=SETS.includes(this.i)?this.t-PLANT:this.t;if(PLANTS.includes(this.i)&&!this.stuck&&this.t>.52){this.stuck=true;this.puffAt(this.pw.x,this.pw.z,1.5,8);G.shake=max(G.shake,.1)}
    /* the dance is for calling the tide back: a stamp on every beat, and the sand carries it */
    if(this.i===1){const n=floor(t/.56);if(n>this.b){this.b=n;const k=n%2?1:-1;this.puffAt(P.pos.x+cos(P.yaw)*.17*k,P.pos.z-sin(P.yaw)*.17*k,1.3,5);if(!inn)G.noise=min(40,max(G.noise,G.noise+5))}}
    if(this.i===2&&G.state==='walk'&&this.ut<0&&!this.b&&t>.86){this.b=1;this.dent();Snd.step(1.1,this.seat.rock?'mound':'sand');Snd.pull()}
    if(this.i===3){const F=this.fl;if(!this.hop&&t>HOP){this.hop=true;Snd.boost();Boost.puff(.7,10);G.shake=max(G.shake,.15);if(!inn)G.noise=min(100,G.noise+9)}if(this.hop&&!this.sw&&t>HOP+F.T*.3){this.sw=true;Snd.swish(1)}if(this.hop&&!this.b&&t>HOP+F.T-.02){this.b=1;this.sw=false;const kn=this.how==='knee';Snd.land(kn?6:4);Boost.puff(kn?.9:.5,kn?14:8);G.shake=max(G.shake,kn?.3:.14);if(kn&&!P.rock){const x=P.pos.x,z=P.pos.z;rip[ripI].set(x,z,0,.45);ripI=(ripI+1)%4;for(let i=0;i<22;i++){const a=i/22*6.283,v=rnd(2,4.5);Dust.add(x+cos(a)*.4,P.pos.y+.08,z+sin(a)*.4,cos(a)*v,rnd(.1,.5),sin(a)*v,rnd(.2,.5),1,.28)}this.puffAt(x-cos(P.yaw)*.16+sin(P.yaw)*.42,z+sin(P.yaw)*.16+cos(P.yaw)*.42,1.2,6)}}}
    /* the staff comes down once */if(this.i===6&&!this.b&&this.t>.86&&G.state==='walk'){this.b=1;const x=P.pos.x+sin(P.yaw)*.3-cos(P.yaw)*.27,z=P.pos.z+cos(P.yaw)*.3+sin(P.yaw)*.27;this.puffAt(x,z,1.6,9);G.shake=max(G.shake,.12);if(!inn)G.noise=min(60,max(G.noise,G.noise+6))}},
  ease(dt){{const w=this.i>=0&&PLANTS.includes(this.i)&&G.state==='walk'&&!(this.ut>=0&&(this.run||this.ut>RISE.walk*.8));this.pk=damp(this.pk,w?1:0,w?14:7,dt);if(this.pk<.002)this.pk=0;if(w)this.py=track(this.t,[0,.02],[.32,.40],[.38,.40],[.52,P.rock?-.01:-.15]);this.pw.y=P.pos.y+this.py+this.pr*ss(.05,.5,this.i>=0?this.t:1)}const o=this.o,on=this.i>=0,e=on?this.calc():null,sit=this.k===2,q=(r)=>1-exp(-r*dt),kw=q(on?sit?3.2:8:sit?7:6),kp=q(sit?this.ut>=0?13:4:this.k===3?22:16);this.u=this.e?1:0;
    o.wb+=((on?1:0)-o.wb)*kw;if(e){if(o.wb<.12&&!o.lit){/* from rest it starts where it wants to be, and only the weight eases */for(const k of['c','lean','tw','roll','hx','nod','look'])o[k]=e[k]}o.lit=true;for(const k of['c','lean','tw','roll','hx','nod','look'])o[k]+=(e[k]-o[k])*kp;o.y=e.y;o.spin=e.spin;o.flip=e.flip;o.turn=e.turn;o.back=e.back;o.pole+=((e.pole?1:0)-o.pole)*kp;o.up+=((e.up?1:0)-o.up)*kp;o.el+=(e.el-o.el)*q(9);
      for(let i=0;i<2;i++){if(e.A[i]){if(o.wa[i]<.02)o.A[i].copy(e.A[i]);else o.A[i].lerp(e.A[i],kp)}if(e.L){if(o.wl<.02)o.L[i].copy(e.L[i]);else o.L[i].lerp(e.L[i],kp)}}if(e.st)for(let i=0;i<3;i++)o.st[i]=o.ws<.02?e.st[i]:o.st[i]+(e.st[i]-o.st[i])*kp}else{o.lit=false;o.y=o.spin=o.flip=o.turn=0;o.el*=1-q(6);if(o.wb<.4)o.back=false}
    for(let i=0;i<2;i++)o.wa[i]+=((e&&e.A[i]?1:0)-o.wa[i])*q(on?9:6);o.wl+=((e&&e.L?1:0)-o.wl)*kw;o.ws+=((e&&e.st?1:0)-o.ws)*q(10);
    this.live=on||o.wb>.004||o.wa[0]>.004||o.wa[1]>.004},live:false,
  L:[V(),V()],A:[V(),V()],E:{},
  /* a palm on the breastbone, wherever the chest has got to */
  breast(e,a){/* over the cloak, not under it */e.el=1;const L=e.lean,y=.335,z=.30;return a.set(.045+e.hx,.96-e.c+y*cos(L)-z*sin(L),y*sin(L)+z*cos(L))},
  /* getting up off the ground */
  rise(e,S,C){const T=this.run?RISE.run:RISE.walk,u=clamp(this.ut/T),[l,r]=this.L,[a,b]=this.A,[g,h0]=G.state==='walk'?S.F:FLAT;e.pole=u<.3&&!S.up;e.up=u<.3&&S.up;
    if(this.run){/* thrown forward onto the hands, one boot under you, and gone */e.c=track(u,[0,C],[.30,.60],[.58,.46],[1,.10]);e.lean=track(u,[0,.12],[.34,.92],[.62,.98],[1,.42]);e.nod=-.45*ss(.2,.5,u)*(1-ss(.75,1,u));e.tw=track(u,[.2,0],[.6,.18],[1,-.1]);
      const f=ss(.06,.38,u),k=ss(.22,.58,u),p=ss(.62,1,u);e.L=[l.set(lerp(g[0],.11,f),lerp(g[1],.02,f)+.12*sin(f*PI),lerp(g[2],.20,f)-.22*p),r.set(lerp(h0[0],-.11,k),lerp(h0[1],.04,k)+.10*sin(k*PI)+.16*sin(p*PI*.6),lerp(h0[2],-.42,k)+.62*p)];
      e.A[0]=a.set(lerp(.24,.26,f),track(u,[0,.94-C+.15],[.34,.07],[.56,.07],[1,1.02]),track(u,[0,.2],[.34,.52],[.56,.48],[1,-.22]));e.A[1]=b.set(-.27,track(u,[0,.94-C+.2],[.34,.07],[.60,.07],[1,1.12]),track(u,[0,.2],[.34,.50],[.60,.46],[1,.40]));e.back=true;return}
    /* the staff is standing there: take hold of it, get a boot under you, and climb it */const x=this.pw.x-P.pos.x,z=this.pw.z-P.pos.z,c=cos(P.yaw),s=sin(P.yaw),px=x*c-z*s,pz=x*s+z*c;
    e.c=track(u,[0,C],[.24,C-.10],[.52,.42],[.95,.03]);e.lean=track(u,[0,.12],[.26,.55],[.55,.46],[1,.06]);e.roll=-.07*sin(clamp(u*1.3)*PI);e.tw=-.16*sin(clamp(u*1.2)*PI);e.nod=-.16*sin(u*PI);
    const f=ss(.08,.36,u),k=ss(.30,.66,u);e.L=[l.set(lerp(g[0],.13,f),lerp(g[1],.02,f)+.10*sin(f*PI),lerp(g[2],.20,f)-.16*ss(.7,1,u)),r.set(lerp(h0[0],-.12,k),lerp(h0[1],.01,k)+.07*sin(k*PI),lerp(h0[2],-.20,k)+.18*ss(.75,1,u))];
    /* the left pushes off its own knee */const kn=ss(.15,.35,u);if(u<.82)e.A[0]=a.set(lerp(.135,.17,kn),lerp(.94-C+.155,track(u,[.3,.50],[.6,.60],[.82,.80]),kn),lerp(.20,.30,kn)-.2*ss(.6,.82,u));if(u<.9){const h=track(u,[0,.62],[.25,.86],[.5,.98],[.8,1.18]),q=ss(0,.22,u);e.A[1]=b.set(lerp(-.36,px,q),lerp(.94-C+.24,h,q),lerp(.20,pz,q))}},
  calc(){const pl=SETS.includes(this.i),t=pl?this.t-PLANT:this.t,T=EMOTES[this.i][1]-(pl?PLANT:0)*(EMOTES[this.i][1]?1:0),e=Object.assign(this.E,{c:0,lean:0,tw:0,roll:0,hx:0,y:0,spin:0,flip:0,turn:0,el:0,L:null,A:[null,null],pole:false,up:false,back:false,st:null,nod:0,look:0}),[l,r]=this.L,[a,b]=this.A,out=T?1-ss(T-.45,T,t):1;
    if(t<0&&this.i===1)return e;if(t<0){/* up, and down hard */const k=this.t,h=ss(.38,.52,k);e.c=.02+.13*h*(1-ss(.56,.7,k));e.lean=-.06*ss(.05,.32,k)*(1-h)+.20*h;e.roll=.05*h;e.nod=.14*h;e.A[1]=b.set(-.40,1.16+this.py*.8,.17);if(k>.12)e.A[0]=a.set(-.26,1.02+this.py*.8,.24);e.tw=-.16*ss(.05,.3,k);return e}
    switch(this.i){
     /* dips, swings up from the hip, four easy waves from the elbow with the body rocking under them */
     case 0:{const up=track(t,[0,0],[.16,-.08],[.52,1.06],[.68,1]),w=sin((t-.5)*8.2)*ss(.45,.8,t)*(1-ss(2.3,2.7,t));if(t<T-.45)e.A[0]=a.set(.30+.20*sin(clamp(up)*PI)+.10*up+.17*w,.92+.90*up-.05*w*w,.10+.16*sin(clamp(up)*PI)+.08);e.roll=(.07*up+.035*w)*out;e.hx=-.05*up*out;e.tw=(.10+.05*w)*up*out;e.c=(.05*(1-up)+.02+.018*abs(w))*out;e.nod=(-.10*up-.03*w)*out;e.look=.12*w*out;break}
     /* eight beats: rock and gather for four, draw the water up for two, then turn with the arms wide */
     case 1:{const w=t*PI/.56,s=sin(w),bar=t/(.56*8),q=bar%1,g=ss(.46,.54,q)*(1-ss(.70,.78,q)),h=ss(.70,.79,q)*(1-ss(.95,1,q)),d=1-g-h,lift=ss(.5,.72,q),dip=.5+.5*cos(w*2);
       e.c=.10+.06*dip+.13*g*(1-lift)-.02*h;e.hx=.105*s*(d+.4*g);e.tw=.42*s*d+.1*s*g;e.roll=-.12*s*d+.08*h;e.lean=.06+.05*dip*d+.28*g*(1-lift)-.08*h;e.nod=-.06+.18*g*(1-lift)-.22*g*lift-.08*h;e.look=.28*sin(w*.5)*d;e.spin=2*PI*ss(.735,.985,q);
       const v=(p,k)=>{const n=w*.5+p;return[k*(.50+.07*cos(n)),1.20+.34*sin(n),.26+.13*cos(n)]},A1=v(0,1),B1=v(PI*.62,-1),gy=.62+1.12*lift,gz=.44-.20*lift,gx=.12+.30*lift;
       e.A[0]=a.set(A1[0]*d+gx*g+.60*h,A1[1]*d+gy*g+(1.44+.05*s)*h,A1[2]*d+gz*g+.02*h);e.A[1]=b.set(B1[0]*d-gx*g-.60*h,B1[1]*d+gy*g+(1.44-.05*s)*h,B1[2]*d+gz*g+.02*h);
       const st=n=>Math.pow(max(0,n),1.6);e.L=[l.set(.17,-.03+.25*st(s),.05+.06*st(s)),r.set(-.17,-.03+.25*st(-s),.05+.06*st(-s))];break}
     /* a hand down first, then the weight; one hand keeps drawing in the sand */
     case 2:{const S=this.seat,walk=G.state==='walk',C=walk?S.c:.735,yl=.94-C;if(this.ut>=0){this.rise(e,S,C);break}
       const dn=ss(0,.9,t),br=sin(t*1.25),dr=t*.8;e.c=C*dn+.004*br;e.lean=.26*sin(dn*PI)+.10+.018*br;e.roll=-.05*sin(dn*PI);/* on the flat, boots crossed on their own ground. On a slope they are planted out in front, a little apart, knees up between them and you */const up=walk&&S.up,F=walk?S.F:FLAT;e.L=[l.set(...F[0]),r.set(...F[1])];e.pole=!up;e.up=up;if(up)e.lean+=.07;/* the left hand comes to rest in the lap. The right goes down first, takes the weight, then draws in the sand; on stone it lies on the knee */const m=S.rock&&walk?0:ss(2.2,3.4,t),lap=ss(.55,1.5,t),gr=walk?S.A[0]:0;e.A[0]=a.set(lerp(.33,.135,lap),lerp(.94-e.c+.22,yl+.155+.006*br,lap),lerp(.24,.20,lap));if(up){/* and this hand hangs over its knee */const dy=F[0][1]-yl,dz=F[0][2],d=hypot(dy,dz),h=sqrt(max(.01,.2116-d*d/4)),y=yl+dy/2+h*dz/d,z=dz/2-h*dy/d;a.set(lerp(.33,.17,lap),lerp(.94-e.c+.22,y+.07+.006*br,lap),lerp(.24,z+.03,lap))}e.A[1]=b.set(lerp(lerp(-.34,-.36,ss(.7,1.6,t)),-.46+.07*cos(dr),m),lerp(lerp(.08+gr,yl+.24,ss(.8,1.7,t)),.06+gr,m),lerp(lerp(-.02,.20,ss(.8,1.7,t)),.30+.08*sin(dr),m));e.nod=lerp(-.05+.05*sin(t*.4),.16,m*(.5+.5*sin(t*.23)));e.look=.34*sin(t*.31)*sin(t*.17+1)*ss(1.5,4,t);break}
     /* sinks and gathers, drives up with the arms, turns, spots the ground and lands one of two ways */
     case 3:{const F=this.fl,u=clamp((t-HOP)/F.T),a1=HOP+F.T,fly=t>=HOP&&u<1,back=F.flip<0?-1:1,kn=this.how==='knee',w=ss(.06,.30,u)*(1-ss(.70,.95,u)),tk=w*(1-max(0,F.open)),lay=w*max(0,F.open);
       /* the turn builds and dies away: quickest while tucked, nearly nothing at either end */const q=u-.92*sin(2*PI*u)/(2*PI);e.flip=2*PI*F.flip*q;e.turn=2*PI*F.turn*ss(.16,.88,u);e.y=F.h*4*u*(1-u);if(F.flip===2)e.y+=.0;
       if(t<HOP){const d=ss(0,.27,t)*(1-ss(.29,HOP,t)*1.05),p=ss(.27,HOP,t);e.c=.40*d;e.lean=(back>0?.42:.26)*d-(back<0?.16*p:0);e.nod=-.10*d-.12*p;e.A[0]=a.set(.34+.04*p,lerp(1.0-.16*d,1.78,p),lerp(.05-.42*d,back>0?.34:.08,p));e.A[1]=b.set(-.34-.04*p,lerp(1.0-.16*d,1.78,p),lerp(.05-.42*d,back>0?.34:.08,p));e.L=[l.set(.13,.02,.03),r.set(-.13,.02,-.03)]}
       else if(fly){const o=1-w;e.c=.02+.36*tk+.05*o*ss(.8,1,u);e.lean=.34*tk-(back<0?.22:.05)*lay+.12*ss(.85,1,u)*(kn?1:.4);e.nod=.26*tk-(back<0?.30:0)*w;e.tw=F.turn*.35*sin(u*PI);
         /* knees up to the chest, or trailing long */e.L=[l.set(.12,.05+.44*tk+.05*lay,.03+.20*tk-.10*lay*back),r.set(-.12,.05+.40*tk+.02*lay,-.02+.16*tk-.20*lay*back)];
         const g=F.turn*w,ox=o;/* hugging the knees; crossed on the chest for a twist; wide to stop it */e.A[0]=a.set(.24*tk+.52*lay*(1-g)+.10*lay*g+.60*ox,.72*tk+1.44*lay*(1-g*.12)+1.42*ox,.34*tk+.06*lay+.22*lay*g+.10*ox);e.A[1]=b.set(-(.24*tk+.52*lay*(1-g)+.10*lay*g+.60*ox),.72*tk+1.40*lay*(1-g*.18)+1.42*ox,.34*tk+.06*lay+.24*lay*g+.10*ox)}
       else{const k=t-a1;if(kn){/* down on one knee, a fist in the sand, the other arm thrown back. It holds, looks up, and rises */const d=ss(0,.12,k)*(1-ss(.62,1.15,k)),up=ss(.62,1.15,k);e.c=.07+.50*d-.05*up;e.lean=.16*(1-up)+.52*d;e.nod=.30*d*(1-ss(.28,.55,k))-.42*d*ss(.28,.55,k);e.roll=.07*d;e.tw=.26*d;e.L=[l.set(.17,.02,lerp(.05,.30,d)),r.set(-.15,.02+.03*d,lerp(-.03,-.38,d))];
           e.A[1]=b.set(lerp(-.60,-.17,d),lerp(lerp(1.42,.95,up),.05,d),lerp(.10,.44,d));e.A[0]=a.set(lerp(lerp(.60,.34,up),.56,d),lerp(lerp(1.42,.92,up),1.06,d),lerp(.10,-.36,d));if(k>1.1)e.A[0]=e.A[1]=e.L=null}
         else{const d=ss(0,.11,k)*(1-ss(.16,.55,k)),up=ss(.2,.75,k);e.c=.07*(1-up)+.34*d;e.lean=.10*(1-up)+.24*d;e.nod=-.10*d;e.L=[l.set(.14,.02,.06),r.set(-.14,.02,-.05)];e.A[0]=a.set(lerp(.60,.34,up),lerp(1.42,.92,up)-.22*d,.10);e.A[1]=b.set(lerp(-.60,-.34,up),lerp(1.42,.92,up)-.22*d,.10);if(k>.8)e.A[0]=e.A[1]=e.L=null}}break}
     /* the arm sweeps wide and folds across, a foot slides back, and the head comes up last */
     case 4:{const q=track(t,[.12,0],[.95,1],[1.75,1],[2.55,0]),w=track(t,[0,0],[.42,1],[.95,0]);e.lean=.98*q;e.c=.12*q;e.tw=-.10*q+.14*w;e.nod=.42*track(t,[.2,0],[1.0,1],[1.95,1],[2.75,0])-.05*w;e.hx=-.03*q;if(t<T-.4){/* out wide, then the palm is laid on the chest and stays there all the way down and up */const on=ss(.42,.85,t);this.breast(e,a);a.x+=.52*w*(1-on)+.10*(1-on);a.y+=(.10*w-.12)*(1-on);a.z+=(.16+.14*w)*(1-on)+.05*sin(on*PI)}const f=track(t,[.1,0],[.7,1],[2.0,1],[2.6,0]);e.L=[l.set(.11,.02,.05+.06*f),r.set(-.13,.02+.07*sin(f*PI),-.02-.30*f)];break}
     /* draws back to the chest, snaps out, a touch too far, and settles. It follows your eyes the whole time */
     case 5:{const k=track(t,[0,0],[.26,-.28],[.44,1.09],[.60,.97],[.76,1]),y=clamp(atan2(sin(G.cy-P.yaw),cos(G.cy-P.yaw)),-1.0,1.25),p=clamp(G.cpit-.12,-.9,.6),br=.008*sin(t*3),jab=.05*sin(clamp((t-1.35)/.34)*PI);if(t<T-.45){const d=.20+.46*max(-.25,k)-jab,c=cos(p);e.A[0]=a.set(.17+sin(y)*c*d,1.40-sin(p)*d+br-.10*(1-clamp(k)),.04+cos(y)*c*d)}e.tw=(track(t,[0,0],[.26,.20],[.44,-.24],[.7,-.17])+y*.35)*out;e.lean=.09*clamp(k)*out;e.roll=-.04*clamp(k)*out;e.nod=-.04*out;e.c=(.03+.05*track(t,[0,0],[.26,1],[.5,.2]))*out;break}
     /* up on the breath, down hard once, then a fist to the chest and the head bowed over it */
     case 6:{const p=track(t,[0,0],[.22,-.02],[.62,.42],[.72,.44],[.86,0]),h=ss(1.0,1.45,t)*(1-ss(2.55,2.95,t)),hit=exp(-max(0,t-.86)*7)*ss(.84,.87,t);e.st=[-.27,p,.27];if(t<T-.3){e.A[1]=b.set(-.27,1.20+p*.92,.25);if(t>.95&&t<2.6)this.chest=1}e.c=(.10*hit+.03*h-.03*p)*out;e.lean=-.10*ss(.2,.65,t)*(1-ss(.72,.86,t))+.10*hit+.13*h;e.nod=-.26*ss(.2,.65,t)*(1-ss(.74,.9,t))+.36*h;if(this.chest){this.chest=0;e.A[0]=this.breast(e,a)}break}
     /* down low, a finger to the mask, then a palm pressed at the sand, twice, eyes going round */
     case 7:{const d=ss(0,.45,t)*(1-ss(T-.55,T,t)),f=1-ss(1.35,1.75,t),n=(t-1.7)*5.2,pr=max(0,sin(n))*ss(1.7,1.9,t)*(1-ss(2.85,3.0,t));e.c=.27*d;e.lean=.32*d;if(t<T-.4)e.A[0]=a.set(lerp(.34,.035,f),lerp(.72-.15*pr,1.335,f),lerp(.50,.44,f));e.nod=-.12*d+.10*pr;e.look=track(t,[.4,0],[.9,.45],[1.5,-.4],[2.2,.25],[2.8,0]);e.tw=.1*e.look;break}}
    return e}};
/* the wheel itself: eight names round a ring. The mouse, the right stick or a thumb picks one */
const Wheel={on:false,x:0,y:0,i:-1,last:0,
  open(){if(this.on){this.shut(-1);return}if(!['walk','pass'].includes(G.state)||Sink.stuck)return;this.on=true;this.x=this.y=0;this.i=-1;$('wheel').classList.add('on');this.draw()},
  shut(i){this.on=false;/* whatever turned the wheel must not turn your head: the stick has to come back to rest, the mouse gets a moment */this.hold=.25;Pad.rest=true;$('wheel').classList.remove('on');if(i>=0){this.last=i;Emote.start(i)}},
  aim(x,y){const l=hypot(x,y);this.i=l<.35?-1:Math.round(atan2(x,-y)/(PI/4)+8)%8;this.draw()},
  push(dx,dy){this.x+=dx/70;this.y+=dy/70;const l=hypot(this.x,this.y);if(l>1){this.x/=l;this.y/=l}this.aim(this.x,this.y)},
  draw(){if(this.i===this.di)return;this.di=this.i;const c=$('wheel').children||[];for(let i=0;i<8;i++)c[i]?.classList.toggle('sel',i===this.i);$('wmid').textContent=this.i<0?'':EMOTES[this.i][0]},
  hold:0,tick(dt=0){this.hold=max(0,this.hold-dt);if(!this.on)return;if(Menu.on||!['walk','pass'].includes(G.state)){this.shut(-1);return}if(Pad.dev!=='touch'&&!keys.KeyT)this.shut(this.i)},
  build(){const w=$('wheel');if(!w.append)return;EMOTES.forEach(([n],i)=>{const b=document.createElement('button'),a=i*PI/4;b.type='button';b.tabIndex=-1;b.textContent=n;b.style.left=50+40*sin(a)+'%';b.style.top=50-40*cos(a)+'%';b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();this.shut(i)});w.append(b)});const m=document.createElement('p');m.id='wmid';w.append(m)}};
Wheel.build();
