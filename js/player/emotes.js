'use strict';
/* ───────────── the emote wheel ─────────────
   Hold {T}, push towards one, let go. Moving your feet ends any of them. `calc` returns only the parts of the pose it
   wants to change and pose.js blends them in, so in a room everyone sees the same thing with nothing extra to send.
     c crouch  lean  tw twist  roll  hx hips sideways  y root height  spin turn on the spot  flip head over heels
     L boots, A hands (left, right), pole which way the knees point, back staff on the back, st staff in hand */
const EMOTES=[['Wave',2.6,1],['Tide dance',0,0],['Sit',0,0],['Coil flip',1.25,0],['Bow',2.4,0],['Point',2.6,1],['Knell salute',2.6,1],['Hush',3,1]];/* name, seconds (0 = until you move), works while seated on a murrow */
const Emote={i:-1,t:0,u:0,b:0,e:null,yaw:0,
  can(i){return i>=0&&i<EMOTES.length&&(G.state==='walk'&&!Boost.air&&!Sink.stuck||G.state==='pass'&&Pass.u>=1&&Pass.slot<9&&EMOTES[i][2])},
  start(i){if(!this.can(i))return;if(i===3){if(Boost.e<.4){lore('The coil needs a moment.',2);return}Boost.e-=.4;Snd.coil()}this.i=i;this.t=this.b=this.u=0;this.hop=false;this.yaw=P.yaw;if(i===5)this.yaw=G.cy},
  stop(){this.i=-1},
  tick(dt){if(this.i<0){this.u=max(0,this.u-dt*6);return}const T=EMOTES[this.i][1],on=G.state==='walk'||G.state==='pass';this.t+=dt;if(!on||T&&this.t>T||G.state==='walk'&&(abs(steer())+abs(ahead())>.1||Boost.air||keys.KeyQ||this.t>.6&&P.speed>1.2)){if(!on)this.u=0;this.i=-1;return}this.u=T?ss(0,.22,this.t)*(1-ss(T-.25,T,this.t)):ss(0,.35,this.t);
    if(this.i===5&&G.state==='walk')P.yaw+=atan2(sin(this.yaw-P.yaw),cos(this.yaw-P.yaw))*(1-exp(-10*dt));
    /* the dance is for calling the tide back: a stamp on every beat, and the sand carries it */if(this.i===1){const n=floor(this.t/.56);if(n>this.b){this.b=n;const k=n%2?1:-1,x=P.pos.x+cos(P.yaw)*.17*k,z=P.pos.z-sin(P.yaw)*.17*k;Snd.step(1.3);Vib.mine(.4);Sand.stamp(x,z,P.yaw,.09,.18,.12,.3);Scar.foot(x,z,P.yaw,.09,.18,.12,.3);if(!Rock.hit(P.pos.x,P.pos.z,-14))G.noise=min(40,max(G.noise,G.noise+5));for(let i=0;i<5;i++)Grain.add(x,P.pos.y+.03,z,rnd(-1,1),rnd(.6,2),rnd(-1,1),rnd(.008,.02),.5)}}
    if(this.i===3){if(!this.hop&&this.t>.22){this.hop=true;Snd.boost();Boost.puff(.7,10);G.shake=max(G.shake,.15);if(!Rock.hit(P.pos.x,P.pos.z,-14))G.noise=min(100,G.noise+9)}if(this.hop&&this.b===0&&this.t>1.0){this.b=1;Snd.land(4);Boost.puff(.5,8);Boost.sv+=5}}},
  L:[V(),V()],A:[V(),V()],
  /* t is seconds into it; c0 is how far the body is already crouched */
  calc(){const t=this.t,e=this.e={c:0,lean:0,tw:0,roll:0,hx:0,y:0,spin:0,flip:0,L:null,A:[null,null],pole:null,back:false,st:null,nod:0},[l,r]=this.L,[a,b]=this.A;
    switch(this.i){
     case 0:e.A[0]=a.set(.36+.14*sin(t*11),1.80,.16);e.roll=.06;e.nod=-.05;break;
     case 1:{const w=t*PI/.56,s=sin(w),bar=t/(.56*8),q=bar%1;e.c=.11+.07*abs(cos(w));e.hx=.09*s;e.tw=.38*s;e.roll=-.10*s;e.lean=.08+.06*cos(w*2);e.back=true;e.spin=q>.75?2*PI*ss(.75,1,q):0;/* arms roll like water coming in; the boots stamp in turn */
       e.A[0]=a.set(.50+.05*s,1.22+.32*sin(w*.5),.26+.1*cos(w*.5));e.A[1]=b.set(-.50+.05*s,1.22+.32*sin(w*.5+PI*.7),.26+.1*cos(w*.5+PI*.7));e.L=[l.set(.17,-.03+.26*max(0,s),.06),r.set(-.17,-.03+.26*max(0,-s),.06)];break}
     case 2:e.c=.73;e.lean=.10+.015*sin(t*1.1);e.back=true;e.L=[l.set(-.10,.02,.36),r.set(.10,.05,.30)];e.pole=true;e.A[0]=a.set(.30,.40,.26);e.A[1]=b.set(-.30,.40,.26);e.nod=-.06+.05*sin(t*.4);break;
     case 3:{const u=clamp((t-.22)/.78);e.c=t<.22?.34*ss(0,.2,t):t>1?.26*(1-ss(1,1.25,t)):.12+.22*sin(u*PI);e.y=2.1*4*u*(1-u);e.flip=2*PI*ss(.08,.92,u);e.back=true;if(u>0&&u<1){e.L=[l.set(.13,.20+.28*sin(u*PI),.12),r.set(-.13,.20+.28*sin(u*PI),.06)];e.A[0]=a.set(.30,.72,.28);e.A[1]=b.set(-.30,.72,.28)}break}
     case 4:{const q=ss(.1,.7,t)*(1-ss(1.6,2.2,t));e.lean=.95*q;e.c=.10*q;e.nod=.35*q;e.A[0]=a.set(.04,1.16-.34*q,.20+.36*q);break}
     case 5:e.A[0]=a.set(.17,1.42-clamp(G.cpit-.12,-.6,.6)*.5,.62);e.tw=-.16;e.nod=-.04;break;
     case 6:{const p=.34*ss(.1,.4,t)+.12*max(0,sin(t*7))*ss(.5,.7,t);e.st=[-.27,p,.26,0,0,0];e.A[1]=b.set(-.27,1.22+p,.24);e.lean=-.06;e.nod=-.22;break}
     case 7:e.c=.26;e.lean=.34;e.A[0]=a.set(.32,.62+.05*sin(t*6),.46);e.nod=-.1;break}
    return e}};
/* the wheel itself: eight names round a ring. The mouse, the right stick or a thumb picks one */
const Wheel={on:false,x:0,y:0,i:-1,last:0,
  open(){if(this.on){this.shut(-1);return}if(!['walk','pass'].includes(G.state)||Sink.stuck)return;this.on=true;this.x=this.y=0;this.i=-1;$('wheel').classList.add('on');this.draw()},
  shut(i){this.on=false;$('wheel').classList.remove('on');if(i>=0){this.last=i;Emote.start(i)}},
  aim(x,y){const l=hypot(x,y);this.i=l<.35?-1:Math.round(atan2(x,-y)/(PI/4)+8)%8;this.draw()},
  push(dx,dy){this.x+=dx/70;this.y+=dy/70;const l=hypot(this.x,this.y);if(l>1){this.x/=l;this.y/=l}this.aim(this.x,this.y)},
  draw(){if(this.i===this.di)return;this.di=this.i;const c=$('wheel').children||[];for(let i=0;i<8;i++)c[i]?.classList.toggle('sel',i===this.i);$('wmid').textContent=this.i<0?'':EMOTES[this.i][0]},
  tick(){if(!this.on)return;if(Menu.on||!['walk','pass'].includes(G.state)){this.shut(-1);return}if(Pad.dev!=='touch'&&!keys.KeyT)this.shut(this.i)},
  build(){const w=$('wheel');if(!w.append)return;EMOTES.forEach(([n],i)=>{const b=document.createElement('button'),a=i*PI/4;b.type='button';b.tabIndex=-1;b.textContent=n;b.style.left=50+40*sin(a)+'%';b.style.top=50-40*cos(a)+'%';b.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();this.shut(i)});w.append(b)});const m=document.createElement('p');m.id='wmid';w.append(m)}};
Wheel.build();
