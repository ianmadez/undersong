'use strict';
/* ───────────── up and down the dunes ─────────────
   The pace stays the same on a slope, the walk does not. `up` is any climb, `hard` a steep one, `down` a descent.
     low      boots lie with the sand, the front of the boot lands first, knees come higher, he leans into it
     steep    longer, slower, heavier steps, and a palm on the knee that is doing the work, pushing it straight. With the knell on his
              back both hands take turns. With the knell in his hand that one is his stick, and the free hand does the pushing
     down     heels first, knees soft, weight back, shorter steps
   Slopes are metres up for each metre forward */
const HILL={low:[.07,.24],hard:[.25,.40],down:[.08,.36],/* longer and fewer steps when it is steep */long:.12,slow:.24,/* how much each step surges and dies */surge:.20};
const Hill={g:0,s:0,up:0,hard:0,down:0,on:0,L:0,R:0,w:[0,0],c:[0,0],k:V(),t:V(),
  /* how much higher the sand is at a point in the figure's own space than under him */
  at(x,z){const c=cos(P.yaw),n=sin(P.yaw);return dune(P.pos.x+x*c+z*n,P.pos.z-x*n+z*c)-dune(P.pos.x,P.pos.z)},
  /* where leg i is in its stride: 0 passing the other one, PI/2 coming down, PI under him, 3PI/2 leaving the ground */
  ph(i){const a=(P.ph+(i?PI:0))%(2*PI);return a<0?a+2*PI:a},
  tick(dt){if(dt<=0)return;const ok=G.state==='walk'&&!Boost.air&&!Haul.busy()&&!P.rock&&!Boost.slip;this.on=damp(this.on,ok?1:0,ok?12:16,dt);const g=ok?this.at(0,.45)-this.at(0,-.35):0,s=ok?this.at(.35,0)-this.at(-.35,0):0;this.g=damp(this.g,g/.8,8,dt);this.s=damp(this.s,s/.7,8,dt);
    const w=ss(.4,2,P.speed)*this.on*(1-.8*Sink.v);this.up=damp(this.up,ss(...HILL.low,this.g)*w,4,dt);this.hard=damp(this.hard,ss(...HILL.hard,this.g)*w*(1-(P.quiet||0)),3,dt);this.down=damp(this.down,ss(...HILL.down,-this.g)*w,4,dt);
    /* which hands are free: both with the staff on his back, the left with it in his right */const busy=max(Reach.sh,Reach.tk,Reach.cl,Reach.sw,Reach.tr)>.2||Emote.live||Listen.on||Feel.hand>.1,b=Stow.e>=1&&Stow.h<=.05;this.L=damp(this.L,!busy&&(b||Stow.e<=0&&Hold.k<.05)?1:0,7,dt);this.R=damp(this.R,!busy&&b?1:0,b?7:16,dt);
    for(let i=0;i<2;i++){const a=this.ph(i);/* on the knee as it comes up in front, down hard while the leg straightens, off as it goes behind him */const b=a>5?a-2*PI:a;this.w[i]=ss(-.70,1.10,b)*(1-ss(2.45,4.2,b))*this.hard;/* just come down: 1, flat on the sand: 0 */this.c[i]=a>.6&&a<2.6?ss(.6,1.3,a)*(1-ss(1.6,2.5,a)):0}},
  /* the walk asks these */
  cad(){return 1-HILL.slow*this.hard-.07*this.up*(1-this.hard)},len(){return 1+HILL.long*this.hard-.14*this.down},
  /* each step drives him up and then nearly stops. It evens out over the stride, so he covers the same ground */surge(){return 1-HILL.surge*(.25*this.up+.75*this.hard)*cos(2*(P.ph-.35))},
  /* what it adds to the pose: [lean, crouch, twist, roll, hips back, bob] */
  o:[0,0,0,0,0,0],
  body(){const o=this.o,u=this.up,h=this.hard,d=this.down,a=P.ph,q=1-.5*(P.quiet||0);o[0]=(.08*u+.23*h-.17*d+.05*h*cos(2*a+.5))*q;o[1]=(.02*u+.05*h+.07*d)*q;/* the shoulder drops onto the pushing arm */const p=this.w[0]*this.L-this.w[1]*this.R;o[2]=-.13*p;o[3]=-.10*p;o[4]=-.05*h+.05*d;o[5]=(.018*u+.022*h)*cos(2*a);return o},
  /* leg i: T is where the boot goes. Puts it on its own ground, lifts it higher on a climb, and gives the boot the lie of the sand */
  leg(i,T,m){const l=m.legs[i];l.tp=l.tr=0;if(this.on<.01)return;const a=this.ph(i),Q=P.quiet||0,k=(1-Q),sw=max(0,cos(a))*k;T.y+=(clamp(this.at(T.x,T.z),-.6,.6)-Reach.lift[i]*k)*this.on+sw*(.05*this.up+.09*this.hard-.03*this.down);
    const c=this.c[i]*k,gx=clamp(this.g,-.7,.7),toe=c*(.55*this.up*gx+.10*this.hard),heel=c*.26*this.down;/* climbing, the heel hangs behind the ball of the foot and then settles */l.tp=(-Math.atan(gx)+toe-heel)*this.on;l.tr=Math.atan(clamp(this.s,-.6,.6))*this.on*.85;T.y+=.13*toe},
  /* and once both legs are bent: A left, B right hand, in the figure's space */
  arms(m,A,B){for(let i=0;i<2;i++){const f=this.w[i]*(i?this.R:this.L);if(f<.004)continue;const l=m.legs[i],e=l.B.position,k=i?-1:1;/* the heel of the hand on top of the kneecap, the elbow over it */this.k.copy(l.o).sub(e).normalize();this.t.copy(e).addScaledVector(this.k,.055);this.t.x+=k*.025;this.t.y+=.075;this.t.z+=.050;const T=i?B:A;T.lerp(this.t,ss(0,1,f));/* it goes there over the thigh, not through it */T.z+=.10*sin(PI*f)*this.hard;T.y+=.04*sin(PI*f)*this.hard}
    /* going down, the free arms come out a little for balance */if(this.down>.01){const d=this.down*.5,q=1-(P.quiet||0);A.x+=.16*d*this.L*q;A.y+=.10*d*this.L*q;B.x-=.16*d*this.R*q;B.y+=.10*d*this.R*q}},
  /* the elbow points out and back over the knee he pushes on */
  elbow(i,p){const f=this.w[i]*(i?this.R:this.L);return f>.004?p.lerp(this.k.set(i?-.85:.85,.05,-.55),f):p}};
