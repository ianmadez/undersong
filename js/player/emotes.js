'use strict';
/* ───────────── the emote wheel ─────────────
   Hold {T}, push towards one, let go. `calc` says where the body wants to be, `ease` brings it there with some weight,
   and pose.js blends the result in. So one emote runs into the next, and stopping halfway is as smooth as finishing.
   In a room everyone sees the same thing with nothing extra to send.
     c crouch  lean  tw twist  roll  hx hips sideways  y root height  spin turn on the spot  flip head over heels
     nod, look the head  L boots, A hands (left, right), pole which way the knees point, back staff on the back, st staff in hand
   Each: name, seconds (0 = until you move), works while seated on a murrow, `arm` = only the arm and head are busy, so
   you can walk through it and it always plays to its end */
const EMOTES=[['Wave',3.1,1,'arm'],['Tide dance',0,0],['Sit',0,0],['Coil flip',2.4,0],['Bow',2.9,0],['Point',3.4,1,'arm'],['Knell salute',3.1,1],['Hush',3.4,1]];
/* a track of [time, value] pairs, eased between them */
const track=(t,...k)=>{if(t<=k[0][0])return k[0][1];for(let i=1;i<k.length;i++)if(t<k[i][0])return lerp(k[i-1][1],k[i][1],ss(k[i-1][0],k[i][0],t));return k[k.length-1][1]};
/* both hands are needed for these: the staff is driven into the sand first, and stands there until you are done */
const PLANT=.7,PLANTS=[1,2,3];
const Emote={i:-1,/* the planted staff: where, how far it has your staff, how deep */pw:V(),pk:0,py:0,pn:false,k:-1,t:0,u:0,b:0,e:null,yaw:0,free:false,v:0,
  /* the eased pose: numbers, then how much each limb is taken over (wa hands, wl boots, ws staff) */
  o:{c:0,lean:0,tw:0,roll:0,hx:0,nod:0,look:0,y:0,spin:0,flip:0,L:[V(),V()],A:[V(),V()],wa:[0,0],wl:0,ws:0,wb:0,pole:0,back:false,st:[0,0,0]},
  can(i){return i>=0&&i<EMOTES.length&&(G.state==='walk'&&!Boost.air&&!Sink.stuck&&!Haul.busy()&&!Listen.on||G.state==='pass'&&Pass.u>=1&&Pass.slot<9&&EMOTES[i][2])},
  start(i){if(!this.can(i))return;if(i===3){if(Boost.e<.4){lore('The coil needs a moment.',2);return}Boost.e-=.4;Snd.coil()}this.i=this.k=i;this.t=this.b=0;this.stuck=false;if(PLANTS.includes(i)&&!(this.pk>.5)){const c=cos(P.yaw),s=sin(P.yaw);this.pw.set(P.pos.x-c*.44+s*.14,0,P.pos.z+s*.44+c*.14)}this.hop=this.free=false;this.yaw=i===5?G.cy:P.yaw},
  stop(){this.i=-1},
  /* true while your feet are not yours: the walk waits for it */
  holds(){return this.i>=0&&!EMOTES[this.i][3]&&G.state==='walk'},
  tick(dt){if(this.i>=0){const[,T,,arm]=EMOTES[this.i],push=hypot(steer(),ahead());this.t+=dt;/* a stick still leaning from before does not count: let go of it first */if(push<.12)this.free=true;
      const s=G.state,on=s==='walk'&&!Haul.busy()||s==='pass',fresh=push>.35&&(this.free||this.t>1.2);if(!on||T&&this.t>T||s==='walk'&&!arm&&(Boost.air||keys.KeyQ&&this.i!==3||fresh&&this.i!==3))this.i=-1;
      if(!on){this.u=this.v=0;this.o.wb=this.o.wl=this.o.ws=this.o.wa[0]=this.o.wa[1]=0}
      if(this.i===5&&s==='walk'&&push<.1&&this.t<.7)P.yaw+=atan2(sin(this.yaw-P.yaw),cos(this.yaw-P.yaw))*(1-exp(-7*dt));this.beat()}
    this.ease(dt)},
  puffAt(x,z,k,n){Snd.step(k);Vib.mine(.4);Sand.stamp(x,z,P.yaw,.09,.18,.12,.3);if(!P.rock)Scar.foot(x,z,P.yaw,.09,.18,.12,.3);for(let i=0;i<n;i++)Grain.add(x,P.pos.y+.03,z,rnd(-1,1),rnd(.6,2),rnd(-1,1),rnd(.008,.02),.5)},
  beat(){const inn=!!Rock.hit(P.pos.x,P.pos.z,-14),pl=PLANTS.includes(this.i),t=pl?this.t-PLANT:this.t;if(pl&&!this.stuck&&this.t>.52){this.stuck=true;this.puffAt(this.pw.x,this.pw.z,1.5,8);G.shake=max(G.shake,.1)}
    /* the dance is for calling the tide back: a stamp on every beat, and the sand carries it */
    if(this.i===1){const n=floor(t/.56);if(n>this.b){this.b=n;const k=n%2?1:-1;this.puffAt(P.pos.x+cos(P.yaw)*.17*k,P.pos.z-sin(P.yaw)*.17*k,1.3,5);if(!inn)G.noise=min(40,max(G.noise,G.noise+5))}}
    if(this.i===3){if(!this.hop&&t>.34){this.hop=true;Snd.boost();Boost.puff(.7,10);G.shake=max(G.shake,.15);if(!inn)G.noise=min(100,G.noise+9)}if(this.hop&&!this.b&&t>1.2){this.b=1;Snd.land(4);Boost.puff(.5,8);Boost.sv+=5}}
    /* the staff comes down once */if(this.i===6&&!this.b&&this.t>.86&&G.state==='walk'){this.b=1;const x=P.pos.x+sin(P.yaw)*.3-cos(P.yaw)*.27,z=P.pos.z+cos(P.yaw)*.3+sin(P.yaw)*.27;this.puffAt(x,z,1.6,9);G.shake=max(G.shake,.12);if(!inn)G.noise=min(60,max(G.noise,G.noise+6))}},
  ease(dt){{const w=this.i>=0&&PLANTS.includes(this.i)&&G.state==='walk';this.pk=damp(this.pk,w?1:0,w?14:7,dt);if(this.pk<.002)this.pk=0;if(w)this.py=track(this.t,[0,.02],[.32,.40],[.38,.40],[.52,P.rock?-.01:-.15]);this.pw.y=P.pos.y+this.py}const o=this.o,on=this.i>=0,e=on?this.calc():null,sit=this.k===2,q=(r)=>1-exp(-r*dt),kw=q(on?sit?3.2:8:sit?4.5:6),kp=q(sit?4:16);this.u=this.e?1:0;
    o.wb+=((on?1:0)-o.wb)*kw;if(e){if(o.wb<.12&&!o.lit){/* from rest it starts where it wants to be, and only the weight eases */for(const k of['c','lean','tw','roll','hx','nod','look'])o[k]=e[k]}o.lit=true;for(const k of['c','lean','tw','roll','hx','nod','look'])o[k]+=(e[k]-o[k])*kp;o.y=e.y;o.spin=e.spin;o.flip=e.flip;o.back=e.back;o.pole+=((e.pole?1:0)-o.pole)*kp;
      for(let i=0;i<2;i++){if(e.A[i]){if(o.wa[i]<.02)o.A[i].copy(e.A[i]);else o.A[i].lerp(e.A[i],kp)}if(e.L){if(o.wl<.02)o.L[i].copy(e.L[i]);else o.L[i].lerp(e.L[i],kp)}}if(e.st)for(let i=0;i<3;i++)o.st[i]=o.ws<.02?e.st[i]:o.st[i]+(e.st[i]-o.st[i])*kp}else{o.lit=false;o.y=o.spin=o.flip=0;if(o.wb<.4)o.back=false}
    for(let i=0;i<2;i++)o.wa[i]+=((e&&e.A[i]?1:0)-o.wa[i])*q(on?9:6);o.wl+=((e&&e.L?1:0)-o.wl)*kw;o.ws+=((e&&e.st?1:0)-o.ws)*q(10);
    this.live=on||o.wb>.004||o.wa[0]>.004||o.wa[1]>.004},live:false,
  L:[V(),V()],A:[V(),V()],E:{},
  calc(){const pl=PLANTS.includes(this.i),t=pl?this.t-PLANT:this.t,T=EMOTES[this.i][1]-(pl?PLANT:0)*(EMOTES[this.i][1]?1:0),e=Object.assign(this.E,{c:0,lean:0,tw:0,roll:0,hx:0,y:0,spin:0,flip:0,L:null,A:[null,null],pole:false,back:false,st:null,nod:0,look:0}),[l,r]=this.L,[a,b]=this.A,out=T?1-ss(T-.45,T,t):1;
    if(t<0){/* up, and down hard */const k=this.t,h=ss(.38,.52,k);e.c=.02+.13*h*(1-ss(.56,.7,k));e.lean=-.06*ss(.05,.32,k)*(1-h)+.20*h;e.roll=.05*h;e.nod=.14*h;e.A[1]=b.set(-.40,1.16+this.py*.8,.17);if(k>.12)e.A[0]=a.set(-.26,1.02+this.py*.8,.24);e.tw=-.16*ss(.05,.3,k);return e}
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
     case 2:{const dn=ss(0,.9,t),br=sin(t*1.25),dr=t*.8;e.c=.735*dn+.006*br;e.lean=.26*sin(dn*PI)+.10+.018*br;e.roll=-.05*sin(dn*PI);e.L=[l.set(-.10,.02,.37),r.set(.12,.05,.31)];e.pole=true;const m=ss(2.2,3.4,t);e.A[0]=a.set(.31,.40+.01*br,.27);e.A[1]=b.set(lerp(-.34,-.46+.07*cos(dr),m),lerp(lerp(.10,.40,ss(.7,1.6,t)),.07,m),lerp(.02,.30+.08*sin(dr),m)*ss(.3,1.2,t));e.nod=lerp(-.05+.05*sin(t*.4),.16,m*(.5+.5*sin(t*.23)));e.look=.34*sin(t*.31)*sin(t*.17+1)*ss(1.5,4,t);break}
     /* sinks, throws its arms up, tucks tight over the top and opens out to land */
     case 3:{const u=clamp((t-.34)/.84),tuck=sin(clamp((u-.08)/.84)*PI);e.c=t<.34?track(t,[0,0],[.26,.40],[.34,.12]):t>1.18?track(t,[1.18,.16],[1.30,.40],[1.62,.02]):.06+.34*tuck;e.lean=t<.34?.30*ss(0,.24,t):t>1.18?.30*(1-ss(1.3,1.65,t)):.25*tuck;e.y=2.2*4*u*(1-u);e.flip=2*PI*(u*u*(3-2*u)*.6+u*.4);
       if(t<.34){const k=ss(0,.24,t)-ss(.24,.34,t)*2;e.A[0]=a.set(.34,1.0-k*.12+max(0,-k)*.7,.05-.34*k);e.A[1]=b.set(-.34,1.0-k*.12+max(0,-k)*.7,.05-.34*k)}else if(u<1){const o=1-tuck;e.L=[l.set(.13,.08+.42*tuck,.04+.14*tuck),r.set(-.13,.08+.42*tuck,.10*tuck)];e.A[0]=a.set(.28+.30*o,.74+.72*o,.28-.14*o);e.A[1]=b.set(-.28-.30*o,.74+.72*o,.28-.14*o)}else{const k=1-ss(1.3,1.65,t);e.A[0]=a.set(.34+.24*k,.92+.22*k,.12);e.A[1]=b.set(-.34-.24*k,.92+.22*k,.12)}break}
     /* the arm sweeps wide and folds across, a foot slides back, and the head comes up last */
     case 4:{const q=track(t,[.12,0],[.95,1],[1.75,1],[2.55,0]),w=track(t,[0,0],[.42,1],[.95,0]);e.lean=.98*q;e.c=.12*q;e.tw=-.10*q+.14*w;e.nod=.42*track(t,[.2,0],[1.0,1],[1.95,1],[2.75,0])-.05*w;e.hx=-.03*q;if(t<T-.4)e.A[0]=a.set(.16+.46*w-.08*q,1.08+.22*w-.34*q,.16+.16*w+.30*q);const f=track(t,[.1,0],[.7,1],[2.0,1],[2.6,0]);e.L=[l.set(.11,.02,.05+.06*f),r.set(-.13,.02+.07*sin(f*PI),-.02-.30*f)];break}
     /* draws back to the chest, snaps out, a touch too far, and settles. It follows your eyes the whole time */
     case 5:{const k=track(t,[0,0],[.26,-.28],[.44,1.09],[.60,.97],[.76,1]),y=clamp(atan2(sin(G.cy-P.yaw),cos(G.cy-P.yaw)),-1.0,1.25),p=clamp(G.cpit-.12,-.9,.6),br=.008*sin(t*3),jab=.05*sin(clamp((t-1.35)/.34)*PI);if(t<T-.45){const d=.20+.46*max(-.25,k)-jab,c=cos(p);e.A[0]=a.set(.17+sin(y)*c*d,1.40-sin(p)*d+br-.10*(1-clamp(k)),.04+cos(y)*c*d)}e.tw=(track(t,[0,0],[.26,.20],[.44,-.24],[.7,-.17])+y*.35)*out;e.lean=.09*clamp(k)*out;e.roll=-.04*clamp(k)*out;e.nod=-.04*out;e.c=(.03+.05*track(t,[0,0],[.26,1],[.5,.2]))*out;break}
     /* up on the breath, down hard once, then a fist to the chest and the head bowed over it */
     case 6:{const p=track(t,[0,0],[.22,-.02],[.62,.42],[.72,.44],[.86,0]),h=ss(1.0,1.45,t)*(1-ss(2.55,2.95,t)),hit=exp(-max(0,t-.86)*7)*ss(.84,.87,t);e.st=[-.27,p,.27];if(t<T-.3){e.A[1]=b.set(-.27,1.20+p*.92,.25);if(t>.95&&t<2.6)e.A[0]=a.set(.05,1.27,.235)}e.c=(.10*hit+.03*h-.03*p)*out;e.lean=-.10*ss(.2,.65,t)*(1-ss(.72,.86,t))+.10*hit+.13*h;e.nod=-.26*ss(.2,.65,t)*(1-ss(.74,.9,t))+.36*h;break}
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
