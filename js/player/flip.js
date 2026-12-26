'use strict';
/* ───────────── the coil flip ─────────────
   Worked out from the weight up, not drawn. What makes it heavy:
     load     he sinks slowly and holds it while the coil winds, arms drawn back, then legs, back and arms all let go at once
     spin     all of it comes from the push. He is already turning as the boots leave, and in the air the amount of turning cannot change: pulled into a
              ball he spins fast, opened out he spins slowly. So the angle is added up from how tucked he is, and comes out at whole turns
     path     his middle flies the arc and the body turns round it. On the ground he turns about his boots
     coil     it carries him for the first moment, then he only falls
     landing  he comes in a little short of upright, boots first, and the knees start to fold at the speed he was falling. The chest goes down after the
              hips, the arms after the chest, the head last
   `flip` turns head over heels (backwards below 0), `turn` twists, `h` metres up, `open` how much of it is flown laid out, `land` the ways it may end */
const FLIP={load:.34,hold:.50,go:.66,/* seconds: sunk, coil wound, off the ground */sound:.20,/* the coil starts this long before he leaves */burn:.17,g:19,/* how far round he is as the boots leave, and how far short when they come down */off:.20,on:.27,ball:3.4,out:1.7,travel:.40,after:1.45};
const FLIPS=[{flip:1,turn:0,h:2.3,open:0,land:['knee','soft']},{flip:-1,turn:0,h:2.45,open:.7,land:['knee','soft']},{flip:1,turn:1,h:2.6,open:.55,land:['soft','knee']},{flip:-1,turn:1,h:2.7,open:.8,land:['knee']},{flip:2,turn:0,h:3.3,open:0,land:['knee']}];
const Flip={N:96,
  /* how far he is pulled in, u 0..1 through the air. The legs follow the hands by a moment, the second leg the first */
  tuck(F,u,lag=0){const c=abs(F.flip)>1?.74:.60;return ss(.09+lag,.27+lag,u)*(1-ss(c+lag*.6,c+.19+lag*.6,u))},
  build(F){const v=-FLIP.burn*FLIP.g+sqrt((FLIP.burn*FLIP.g)**2+2*FLIP.g*F.h);F.v=v;F.T=FLIP.burn+v/FLIP.g+sqrt(2*F.h/FLIP.g);/* turning = a fixed push shared out over how spread he is */const q=F.q=[0],most=lerp(FLIP.ball,FLIP.out,F.open);for(let i=0;i<this.N;i++)q.push(q[i]+1+(most-1)*this.tuck(F,(i+.5)/this.N));const s=(2*PI*abs(F.flip)-FLIP.off-FLIP.on)/q[this.N];for(let i=0;i<=this.N;i++)q[i]=q[i]*s+FLIP.off;/* radians a second as he leaves, and as he lands */F.w0=(q[1]-q[0])*this.N/F.T;F.w1=(q[this.N]-q[this.N-1])*this.N/F.T},
  angle(F,u){const x=clamp(u)*this.N,i=min(this.N-1,floor(x));return lerp(F.q[i],F.q[i+1],x-i)},
  /* metres up, t seconds after leaving */
  rise(F,t){if(t<FLIP.burn)return F.v*t;const k=t-FLIP.burn;return max(0,F.v*FLIP.burn+F.v*k-FLIP.g*k*k/2)},
  /* how hard the coil is pushing: heard, and seen in the air under the pack */
  get th(){if(Emote.i!==3||G.state!=='walk')return 0;const t=Emote.t-PLANT-FLIP.go;return t>=0&&t<FLIP.burn+.10?1:0},
  /* metres forward this frame. He comes down where the arc takes him, not where he stood */
  go(dt){if(Emote.i!==3)return 0;const t=Emote.t-PLANT-FLIP.go,F=Emote.fl;return t>=0&&t<F.T?sign(F.flip)*FLIP.travel*dt/F.T:0},
  /* where the figure's origin is, from its middle. `c` is how far the hips are down */
  place(o,c){const hc=.98-.75*c;if(!o.fly)return[0,0];const u=o.fu,s=sin(PI*u)**2,H=lerp(hc,.97,s),a=o.flip,sg=o.fs,z0=sin(FLIP.off)*sg,z1=-sin(FLIP.on)*sg;return[H*lerp(cos(FLIP.off),cos(FLIP.on),u)+o.y-hc*cos(a),H*lerp(z0,z1,u)-hc*sin(a)]},
  /* all the moments that make a sound or move the sand */
  beat(E,t,inn){const F=E.fl,x=P.pos.x,z=P.pos.z;if(!E.wound&&t>FLIP.go-FLIP.sound){E.wound=true;Boost.e=max(0,Boost.e-.4);Snd.coil();Vib.mine(.5)}
    /* the sand creeps out from under him while it winds */if(t>FLIP.load&&t<FLIP.go&&random()<.5){const a=rnd(6.283);Grain.add(x+cos(a)*.3,P.pos.y+.03,z+sin(a)*.3,cos(a)*rnd(.6,1.6),rnd(.1,.7),sin(a)*rnd(.6,1.6),rnd(.007,.018),.45)}
    if(!E.hop&&t>FLIP.go){E.hop=true;Snd.boost();Boost.puff(1,16);G.shake=max(G.shake,.26);Vib.mine(1);Boost.sv-=5;if(!P.rock)for(const k of[-1,1]){const X=x+cos(P.yaw)*.13*k,Z=z-sin(P.yaw)*.13*k;Sand.stamp(X,Z,P.yaw,.11,.2,.12,.5);Scar.foot(X,Z,P.yaw,.11,.2,.12,.5)}if(!inn)G.noise=min(100,G.noise+9)}
    if(E.hop&&!E.sw&&t>FLIP.go+F.T*.20){E.sw=true;Snd.swish(1)}
    if(E.hop&&!E.b&&t>FLIP.go+F.T){E.b=1;E.sw=false;const kn=E.how==='knee';Snd.land(kn?6.5:5.5);Vib.mine(1);Boost.puff(kn?1:.8,kn?16:12);Boost.sv+=kn?9:7;G.shake=max(G.shake,kn?.34:.26);if(!P.rock){Slip.shed(x,z,2);rip[ripI].set(x,z,0,kn?.45:.35);ripI=(ripI+1)%4;for(const k of[-1,1])E.puffAt(x+cos(P.yaw)*.15*k,z-sin(P.yaw)*.15*k,.8,6);for(let i=0;i<20;i++){const a=i/20*6.283,v=rnd(2,4.5);Dust.add(x+cos(a)*.4,P.pos.y+.08,z+sin(a)*.4,cos(a)*v,rnd(.1,.5),sin(a)*v,rnd(.2,.5),1,.24)}}}
    /* the fist goes in a moment after the boots */if(E.b===1&&E.how==='knee'&&t>FLIP.go+F.T+.15){E.b=2;if(!P.rock)E.puffAt(x-cos(P.yaw)*.17+sin(P.yaw)*.42,z+sin(P.yaw)*.17+cos(P.yaw)*.42,1.1,8)}},
  /* the pose at t seconds after the staff is in the sand */
  calc(e,t,F,how,[l,r],[a,b],px,pz){const sg=sign(F.flip),bk=sg<0,H=FLIP.go,mix=(o,A)=>{let x=0,y=0,z=0;for(const[w,p]of A){x+=w*p[0];y+=w*p[1];z+=w*p[2]}return o.set(x,y,z)};
    if(t<H){const d=ss(0,FLIP.load,t),w=ss(FLIP.load-.06,FLIP.hold,t),x=Math.pow(clamp((t-FLIP.hold)/(H-FLIP.hold)),1.8),/* the arms go first and pull the rest up after them */ar=ss(FLIP.hold-.05,H-.02,t),sh=w*(1-x)*.007*sin(t*88);
      e.c=(.42*d+.05*w)*(1-x)-.03*x+sh;e.lean=(bk?.56:.68)*d*(1-x)+.05*w*(1-x)+(bk?-.20:.10)*x;e.nod=(-.22*d+.10*w)*(1-ar)+(bk?-.34:-.08)*ar;e.flip=sg*FLIP.off*x;
      /* drawn back past the hips, then thrown up */const A=k=>[[(1-d)*(1-ar),[k*.33,1.0,.10]],[d*(1-ar),[k*.40,.70-.05*w,-.44-.05*w]],[ar,[k*.24,1.82,bk?.02:.24]]];mix(a,A(1));mix(b,A(-1));const arc=.34*sin(ar*PI);a.z+=arc;b.z+=arc;e.L=[l.set(.13,.02,.03),r.set(-.13,.02,-.03)];e.A=[a,b];return}
    const k=t-H;if(k<F.T){const u=k/F.T,O=F.open,K=this.tuck(F,u),Kl=this.tuck(F,u,.015),Kr=this.tuck(F,u,.05),st=1-ss(.05,.22,u),dn=ss(.72,1,u),mid=max(0,1-K-st);e.fly=true;e.fu=u;e.fs=sg;e.y=this.rise(F,k);e.flip=sg*this.angle(F,u);e.turn=2*PI*F.turn*ss(.14,.86,u);
      const tk=K*(1-O),ly=K*O;/* laid out: long, arched backwards or hollow. In a ball: chin in, chest on the knees */e.c=.37*tk+.05*ly-.03*st+.05*dn;e.lean=.74*tk+(bk?-.24:.12)*ly+(bk?-.20:.10)*st+.20*dn;/* he looks for the ground as soon as he opens */e.nod=.36*tk+(bk?-.30:.10)*ly+(bk?-.34:-.08)*st+.30*mid;e.tw=F.turn*.40*sin(clamp((u-.05)/.8)*PI);
      const leg=(o,i,q)=>{const s=i?-1:1,T=q*(1-O),Y=q*O;return o.set(s*lerp(.12,.10,q),.02+.45*T+(.06+.03*i)*Y-.02*st,(i?-.03:.03)*(1-q)+.25*T-sg*(.07+.10*i)*Y*(bk?-1:1)+/* boots ahead of him for the landing */sg*.05*dn)};e.L=[leg(l,0,Kl),leg(r,1,Kr)];
      const g=F.turn*ss(.14,.30,u)*(1-ss(.66,.84,u));const A=i=>{const s=i?-1:1;return[[st,[s*.24,1.82,bk?.02:.24]],[tk,[s*.17,.60,.42]],[ly,g?[s*lerp(.55,.07,g),lerp(1.42,1.22+.06*i,g),lerp(.02,.24,g)]:[s*.56,1.42,bk?-.12:.06]],[mid,[s*.60,1.42-.10*dn,.14]]]};mix(a,A(0));mix(b,A(1));e.A=[a,b];return}
    /* down. x runs up at the speed he fell, tops out, and eases back: k/tp·e^(1-k/tp) */const n=k-F.T,hit=(tp,n1=n)=>n1<=0?0:n1/tp*exp(1-n1/tp),fin=2*PI*F.flip;e.flip=fin-sg*FLIP.on*exp(-n*F.w1/FLIP.on);if(n>.7)e.flip=fin;e.turn=2*PI*F.turn;
    const hip=hit(.12),chest=hit(.19),arms=hit(.26),head=hit(.30);
    /* back to the staff at the end: the hand goes and takes it */const tk=ss(FLIP.after-.62,FLIP.after-.22,n),sf=V0f.set(clamp(px,-.62,-.2),1.14,clamp(pz,-.25,.55));
    if(how==='knee'){/* one knee and a fist. It stays there while the weight arrives, looks up, and then he pushes himself up off his own knee */const up=ss(.62,1.12,n),d=(n<.12?hip:1)*(1-up);e.c=.05*(1-d)+.50*d+.07*(n<.12?hip:hit(.12))*(1-up);e.lean=.10*(1-up)+.42*d+.18*chest*(1-up)+.14*sin(up*PI);e.nod=.34*head*(1-ss(.3,.55,n))-.40*d*ss(.34,.62,n);e.roll=.07*d;e.tw=.24*d;
      e.L=[l.set(lerp(.14,.17,d),.0,.03+.29*d),r.set(-.14,.0+.05*d,-.03-.36*d)];
      const f=ss(.02,.15,n)*(1-ss(.60,.82,n));b.set(lerp(-.60,-.17,f),lerp(1.30,.05,f),lerp(.14,.44,f)).lerp(T7f.set(-.34,.95,.12),ss(.62,.85,n)).lerp(sf,tk);
      const kn=ss(.52,.68,n)*(1-ss(.92,1.14,n)),bck=ss(.03,.26,n);a.set(lerp(.60,.56,bck),lerp(1.32,1.02,bck)-.10*arms,lerp(.14,-.38,bck)).lerp(T7f.set(.34,.92,.06),ss(.60,1.1,n)).lerp(T7f.set(.19,lerp(.62,.72,up),.36),kn)}
    else{/* both knees take it all, the arms are dragged down past them, and he comes up out of it, a touch too far */const o=.022*sin(clamp((n-.55)/.4)*PI);e.c=.05*exp(-n*5)+.47*hip-o;e.lean=.12*exp(-n*4)+.62*chest*(1-ss(.5,.9,n));e.nod=.26*head-.42*chest;e.L=[l.set(.15,.0,.06),r.set(-.15,.0,-.05)];
      const q=min(1,arms*1.05);for(const[v,s]of[[a,1],[b,-1]])v.set(s*lerp(lerp(.60,.34,ss(.25,.8,n)),.44,q),lerp(lerp(1.32,.92,ss(.1,.6,n)),.52,q),lerp(.14,-.16,q)+.12*ss(.4,.8,n));b.lerp(sf,tk)}
    e.A=[n<FLIP.after-.30?a:null,b];if(n>FLIP.after-.25)e.L=null}};
const V0f=V(),T7f=V();for(const F of FLIPS)Flip.build(F);
