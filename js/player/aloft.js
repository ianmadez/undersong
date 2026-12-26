'use strict';
/* ───────────── how you hang from the coil ─────────────
   Lift you have ever taken from skylode is kept as seconds in `sum`: it never fades, unlike the coil's own charge. It is how
   practised you are, and it opens new ways of riding the lift. Each rise takes one of the ways you know, never the same twice
   running; from `mix` on, the legs of one can go with the arms and back of another.
     0 the first way    1 step: one leg hangs long, the other knee is drawn up and out, arms easy
     2 long: the whole body drawn out, toes down, chest open, head back */
const ALOFT={/* what one crystal teaches you */per:.13,step:1,long:2.4,mix:4,words:{1:'The coil sits lighter on you now. You are learning how to hang from it.',2:'You hardly hold on any more. The lift does the work.',3:'You and the coil know each other. No two rises are the same.'}};
const Aloft={sum:0,legs:0,top:0,sd:1,k:0,near:0,was:-1,air:false,lw:[0,0,0],tw:[0,0,0],
  load(){let v=0;try{v=+localStorage.getItem('undersong.lift')||0}catch{}/* everything found before this was counted */this.sum=max(v,Lode.taken.size*ALOFT.per,Boost.n*ALOFT.per);if(!Number.isFinite(this.sum))this.sum=0;/* the list of picked crystals gets shorter as they grow back */if(this.sum>v)try{localStorage.setItem('undersong.lift',Math.round(this.sum*100)/100)}catch{}},
  rank(s=this.sum){return s>=ALOFT.mix?3:s>=ALOFT.long?2:s>=ALOFT.step?1:0},
  add(n){const r=this.rank();this.sum+=n*ALOFT.per;try{localStorage.setItem('undersong.lift',Math.round(this.sum*100)/100)}catch{}const q=this.rank();if(q>r)this.say=q},say:0,
  pick(){const r=this.rank(),n=min(3,r+1),one=()=>{let i=floor(rnd(n-.001));if(i===this.was)i=(i+1+floor(rnd(max(1,n-1)-.001)))%n;return i};this.legs=r?one():0;this.was=this.legs;this.top=r===3&&random()<.55?floor(rnd(n-.001)):this.legs;this.sd=random()<.5?1:-1},
  tick(dt){if(dt<=0)return;const on=G.state==='walk'&&Boost.air&&!Haul.busy(),h=Boost.alt-Boost.fl;if(on&&!this.air)this.pick();this.air=on;if(this.say&&G.state==='walk'&&loreT<=0){lore(ALOFT.words[this.say],4.5);this.say=0}
    /* a wall takes the hands and boots, a long fall takes the rest */this.k=damp(this.k,on?(1-Reach.cl)*ss(-11,-6,Boost.vy)*ss(.05,.5,h):0,on?4.5:9,dt);
    /* coming down, the boots reach for the ground */this.near=damp(this.near,on&&Boost.vy<-.5&&h<1.3?1-ss(.15,1.3,h):0,14,dt);
    for(let i=0;i<3;i++){this.lw[i]=damp(this.lw[i],i===this.legs?1:0,6,dt);this.tw[i]=damp(this.tw[i],i===this.top?1:0,5,dt)}},
  /* [lean of the torso, tip of the whole figure, head, twist] that the back of it adds to the first way */
  o:[0,0,0,0],
  body(){const k=this.k,[,s,l]=this.tw,o=this.o,t=G.t;o[0]=k*(s*(-.22+.02*sin(t*1.7))+l*(-.40+.025*sin(t*1.3)));o[1]=-k*(s*.10+l*.16);o[2]=k*(s*.10-l*.36);o[3]=k*(s*.10*this.sd+l*.05*sin(t*.9));return o},
  leg(i,T,pole){const k=this.k,[,a,b]=this.lw,s=i?-1:1,up=s===this.sd,t=G.t,w=.025*sin(t*1.9+i*2);
    if(k*a>.001){T.lerp(up?T4.set(s*.30,.47+w,.20):T4.set(s*.10,.045+w*.5,-.09+w),k*a);pole.lerp(up?T5.set(s*.75,.45,1):T5.set(s*.12,.1,1),k*a)}
    if(k*b>.001){T.lerp(up?T4.set(s*.075,.055+w*.4,-.20+w):T4.set(s*.075,.10+w*.4,-.36+w),k*b);pole.lerp(T5.set(s*.10,.1,1),k*b)}
    if(this.near>.001)T.lerp(T4.set(s*.11,.02,i?-.10:.12),this.near*(1-Reach.cl))},
  arms(A,B){const k=this.k,[,s,l]=this.tw,t=G.t,w=.02*sin(t*1.6),v=.02*sin(t*1.3+2);if(k*s>.001){A.lerp(T4.set(.40,.83+w,-.02+v),k*s);B.lerp(T4.set(-.40,.83+v,-.04+w),k*s)}if(k*l>.001){A.lerp(T4.set(.36,.80+v,-.19+w),k*l);B.lerp(T4.set(-.36,.80+w,-.17+v),k*l)}}};
Aloft.load();
