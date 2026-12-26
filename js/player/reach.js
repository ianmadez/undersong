'use strict';
/* ───────────── hands and feet that know where things are ─────────────
   Nothing here is a recorded movement. Every frame it looks at what is really beside you and puts a palm or a boot on it:
     climb    the coil carries your weight, you do the steering: hand over hand up a face, boots kicking off it
     trail    walking close along a wall, the free hand runs over it
     feet     each boot finds its own ground, so a slope or a ledge bends one knee more than the other
     shield   an arm across the mask and a lean into a sandstorm
     warm     arms wrapped round yourself in the cold
     sway     arms out while the stone slides away under you, or the sand has your legs
     take     reaching for a crystal, and holding one out to the ship
     glare    a hand over the eyes when you stop and look into the sun
     catch    a hand down when you land hard,   duck: a head kept clear of what is above it
   feel.js does the same for standing still at a wall. pose.js asks `body`, then `leg`, then `arms`. Points are kept in the
   world, so a palm stays where it was put while you move past it. Friends see all of it: only the finished pose is sent */
const REACH={arm:1.2,/* no further than an arm or a leg really goes: past that they let go */hand:.80,boot:.92,trail:.95,near:2.6};
const Reach={cl:0,tr:0,sh:0,wa:0,sw:0,tk:0,gl:0,ca:0,du:0,gv:0,gt:V(),ph:0,a:0,da:0,t:0,has:false,near:[],drop:0,lift:[0,0],still:0,cold:false,sl:0,sr:0,back:false,wx:0,wz:0,L:[0,1,2,3].map(()=>({c:V(),k:0,on:false,ok:false})),lp:V(),q:new THREE.Quaternion(),
  /* how deep a point is in something solid, `dh` metres above your boots. Above 0 is inside */
  d(x,dh,z){let r=Rock.d(x,Boost.alt+dh,z);const y=P.pos.y+dh;for(const s of this.near)if(y>s.a+.6&&y<s.b-.05)r=max(r,s.r-hypot(x-s.x,z-s.z));return r},
  /* first solid thing from a point beside you, along bearing a. Leaves it in o and says if there was one */
  ray(a,off,dh,far,o){const s=sin(a),c=cos(a),x=P.pos.x+c*off,z=P.pos.z-s*off;let was=this.d(x,dh,z);if(was>0)return false;for(let r=.13;r<=far;r+=.13){const e=this.d(x+s*r,dh,z+c*r);if(e>0){const g=max(0,r-.13*e/max(.001,e-was)-.05);o.set(x+s*g,P.pos.y+dh,z+c*g);return true}was=e}return false},
  /* how much higher the ground is there than under your boots, on sand, stone or a roof */
  rise(x,z){return P.rock?(Rock.hit(x,z,2)?max(0,Rock.floor(x,z,Boost.alt+.45)):0)+(Solids.floor(x,z,Boost.alt+.2)||0)*(Rock.hit(x,z,2)?0:1)+dune(x,z)-Boost.alt-dune(P.pos.x,P.pos.z):dune(x,z)-dune(P.pos.x,P.pos.z)},
  give(p){this.gv=1;this.gt.copy(p)},
  scan(){const n=this.near;n.length=0;Solids.each(s=>{if(!s.cam&&!s.tl&&s.r<30&&hypot(s.x-P.pos.x,s.z-P.pos.z)<s.r+REACH.near)n.push({x:s.x,z:s.z,a:s.a,b:s.b,r:s.r})});
    this.has=false;if(!n.length&&!Rock.hit(P.pos.x,P.pos.z,4))return;let b=9;for(let i=0;i<12;i++){const a=P.yaw+(i%2?-1:1)*ceil(i/2)*PI/6,s=sin(a),c=cos(a);for(let r=.2;r<REACH.arm;r+=.15)if(this.d(P.pos.x+s*r,1.3,P.pos.z+c*r)>0){const k=r+abs(atan2(sin(a-P.yaw),cos(a-P.yaw)))*.08;if(k<b){b=k;this.wa0=a;this.has=true}break}}
    if(this.has){/* the way in, from the shape of the stone and not from twelve spokes */const e=.35,x=P.pos.x+sin(this.wa0)*.45,z=P.pos.z+cos(this.wa0)*.45,gx=this.d(x+e,1.3,z)-this.d(x-e,1.3,z),gz=this.d(x,1.3,z+e)-this.d(x,1.3,z-e);let a=hypot(gx,gz)>.05?atan2(gx,gz):this.wa0;if(cos(a-this.wa0)<.3)a=this.wa0;this.a=a}},
  tick(dt){if(dt<=0)return;const s=G.state,w=s==='walk'&&!Haul.busy()&&!Rag.on&&!Emote.live&&!(Listen.on&&Listen.at),air=w&&Boost.air,p=P.pos,dx=p.x-this.lp.x,dy=p.y-this.lp.y,dz=p.z-this.lp.z,far=hypot(dx,dy,dz)>4;this.lp.copy(p);
    if((this.t-=dt)<=0){this.t=.07;if(w)this.scan();else{this.has=false;this.near.length=0}}
    const move=hypot(steer(),ahead())>.1;this.still=w&&!air&&!move&&P.speed<.35?this.still+dt:0;
    /* climbing. The view and the stick still decide where you go; the body only turns to the stone when you are not steering off it */
    const vy=dy/dt,cl=air&&this.has&&!far;this.cl=damp(this.cl,cl?1:0,cl?9:6,dt);this.da=atan2(sin(this.a-P.yaw),cos(this.a-P.yaw));if(cl&&(P.speed<1.5&&!move||abs(this.da)<1.05)){P.yaw+=this.da*(1-exp(-6*dt));this.da=atan2(sin(this.a-P.yaw),cos(this.a-P.yaw))}
    /* the hands keep you in to the face, unless you are steering off it */if(cl&&(!move||abs(this.da)<1.05)&&this.ray(this.a,0,1.3,1.15,T5)){const g=hypot(T5.x-p.x,T5.z-p.z)+.05;if(g>.48){const k=min(g-.47,1.3*dt);p.x+=sin(this.a)*k;p.z+=cos(this.a)*k}}
    if(this.cl>.01){const v=max(0,vy),span=lerp(1.15,2.5,ss(1,6,v)),hold=clamp(.95/span,.35,.72),slide=vy<-1.2;this.ph+=v/span*dt;
      for(let i=0;i<4;i++){const l=this.L[i],hand=i<2,sd=i%2?-1:1,f=(this.ph+(i===0||i===3?0:.5)+(hand?0:.12))%1,side=abs(this.da)<1.05||sign(this.da)===sd,top=hand?1.72:.72,o=T5;
        const plant=cl&&side&&!slide&&f<hold;
        if(l.on&&plant&&l.ok){/* it stays where it was put, unless you have left it behind */const h=l.c.y-p.y,r=hypot(l.c.x-p.x,l.c.z-p.z);if(r>(hand?.86:1.0)||h>(hand?2.1:1.0)||h<(hand?.55:-.35))l.on=false}
        else{l.c.x+=dx;l.c.y+=dy;l.c.z+=dz;const was=l.on;l.on=false;let ok=cl&&side&&this.ray(this.a,sd*(hand?.24:.13),top-(slide?.15:0)+.05*sin(i*2.1+floor(this.ph)*1.7),hand?REACH.hand:REACH.boot,o);/* past the end of the arm it lets go and hangs */if(ok&&hand&&hypot(o.x-p.x-cos(P.yaw)*sd*.2,o.y-p.y-1.38,o.z-p.z+sin(P.yaw)*sd*.2)>.74)ok=false;if(ok){if(!l.ok&&l.k<.05)l.c.copy(o);const lift=plant||slide?0:.13;o.x-=sin(this.a)*lift;o.z-=cos(this.a)*lift;l.c.lerp(o,1-exp(-(plant?34:20)*dt));
            if(plant&&l.c.distanceTo(o)<.07){l.c.copy(o);l.on=true;if(!was&&v>.6)this.touch(l.c,hand)}else if(slide&&random()<dt*14)Grain.add(l.c.x,l.c.y,l.c.z,-sin(this.a)*rnd(.3,1.4),rnd(-.5,.8),-cos(this.a)*rnd(.3,1.4),rnd(.008,.024),.6)}l.ok=ok}
        l.k=damp(l.k,l.ok?1:0,l.ok?13:7,dt)}}
    else for(const l of this.L){l.k=0;l.on=l.ok=false}
    /* the free hand along a wall */const lf=w&&!air&&this.has&&P.speed>.6&&P.speed<7&&this.da>.5&&this.da<2.3&&this.cl<.1&&this.ray(this.a,0,1.18+.05*sin(P.ph*.5),REACH.trail,T5);if(lf){T5.x-=sin(P.yaw)*.10;T5.z-=cos(P.yaw)*.10;if(this.tr<.05)this.tp.copy(T5);else{this.tp.x+=dx;this.tp.y+=dy;this.tp.z+=dz;this.tp.lerp(T5,1-exp(-9*dt))}if(random()<dt*3)Grain.add(this.tp.x,this.tp.y,this.tp.z,rnd(-.2,.2),0,rnd(-.2,.2),rnd(.006,.014),.6)}else{this.tp.x+=dx;this.tp.y+=dy;this.tp.z+=dz}this.tr=damp(this.tr,lf?1:0,lf?6:7,dt);
    /* each boot's own ground, and the lie of the land under both */if(w&&!air&&this.cl<.5){const c=cos(P.yaw),n=sin(P.yaw),lv=[0,0],g=this.rise;
      for(let i=0;i<2;i++){const fx=(i?-1:1)*.1,a=P.ph+(i?PI:0),fz=sin(a)*(.27+clamp(P.speed/9.5)*.2)*clamp(P.speed/2),e=g(p.x+fx*c+fz*n,p.z-fx*n+fz*c);lv[i]=e<-.55?0:clamp(e,-.34,.40);this.lift[i]=damp(this.lift[i],lv[i],P.speed>.5?22:12,dt)}
      const sl=P.rock?lv[0]*0:clamp(dune(p.x+n*.8,p.z+c*.8)-dune(p.x-n*.8,p.z-c*.8),-1,1),sr=P.rock?0:clamp(dune(p.x+c*.5,p.z-n*.5)-dune(p.x-c*.5,p.z+n*.5),-.6,.6);this.sl=damp(this.sl,sl,6,dt);this.sr=damp(this.sr,sr,6,dt)}else{this.lift[0]=damp(this.lift[0],0,12,dt);this.lift[1]=damp(this.lift[1],0,12,dt);this.sl=damp(this.sl,0,6,dt);this.sr=damp(this.sr,0,6,dt)}this.drop=max(0,-this.lift[0],-this.lift[1]);
    /* wind, cold, sun, footing */const k=w||s==='walk'?clamp(Storm.k*(1-Storm.roof*1.6)):0,c=cos(P.yaw),n=sin(P.yaw);this.wz=-(WIND.x*n+WIND.z*c)*k;this.wx=-(WIND.x*c-WIND.z*n)*k;
    this.sh=damp(this.sh,w&&!air&&this.wz>.12*k&&!Sink.stuck?ss(.15,.6,k):0,3,dt);
    /* first the staff goes on his back (stow.js), then both arms go round him */this.cold=w&&this.still>1.2&&Cold.v>.3&&this.sh<.2&&Feel.hand<.1&&!Lean.on&&Thump.lift()<.01;this.wa=damp(this.wa,this.cold&&Stow.e>=1&&Stow.h<.4?1:0,this.cold?3.2:7,dt);
    this.sw=damp(this.sw,w&&!air&&(Boost.slip||Sink.v>.22)?1:0,7,dt);
    const look=G.cy,see=sin(look)*SUN.x*cos(G.cpit)+cos(look)*SUN.z*cos(G.cpit)-sin(G.cpit-.14)*SUN.y;this.gl=damp(this.gl,w&&this.still>1.4&&Day.y>.06&&see>.9&&!(P.cave>.2)&&k<.1&&Feel.hand<.1&&this.wa<.1&&!Lean.on&&cos(look-P.yaw)>.35&&sunAt(p)>.5?1:0,2.4,dt);
    this.ca=damp(this.ca,w&&!air&&Boost.sq>.72?1:0,Boost.sq>.72?22:5,dt);
    this.du=damp(this.du,w&&!air&&(Rock.hit(p.x,p.z,0)&&Rock.d(p.x+sin(P.yaw)*.4,Boost.alt+2.1,p.z+cos(P.yaw)*.4)>-.15||Solids.roof(p.x+sin(P.yaw)*.4,p.z+cos(P.yaw)*.4,p.y+.4,1.9))?1:0,7,dt);
    /* a crystal on its way to you, or one held out to the ship */const lo=Lode.loose[0];this.gv=max(0,this.gv-dt*1.1);let to=0;if(w&&lo){this.gt.copy(lo.o.position);to=1}else if(w&&this.gv>.25)to=1;this.tk=damp(this.tk,to,to?11:5,dt);
    this.back=this.sw>.3&&Boost.slip},
  tp:V(),
  /* stone under a palm or a boot: a knock, grit, and the same grit falling */
  touch(q,hand){const x=-sin(this.a),z=-cos(this.a);for(let i=0;i<(hand?4:7);i++)Grain.add(q.x,q.y,q.z,x*rnd(.3,1.6)+rnd(-.5,.5),rnd(-.6,.7),z*rnd(.3,1.6)+rnd(-.5,.5),rnd(.007,.022),.7);if(!hand)Snd.step(.55,'mound');else Snd.palm();Vib.mine(hand?.12:.2);if(hand)Boost.sv-=.35},
  /* [lean, crouch, roll, twist, hips back] to add to the pose */
  body(){const c=this.cl*(abs(this.da)<1.05?1:.35),f=sin(this.ph*2*PI),b=this.b;b[0]=c*.16+this.sl*.16+this.wz*.24+this.wa*.14+this.du*.30+this.ca*.45+this.tk*.06-(this.sw&&Boost.slip?this.sw*.12:0);b[1]=this.drop*.9+c*.07+this.sh*.09+this.wa*.05+this.du*.22+this.ca*.14+this.sw*.10;b[2]=-this.wx*.20+this.sr*.12+c*f*.07+this.sw*.05*sin(G.t*5.3);b[3]=c*f*.20+this.tk*.1;b[4]=c*-.08;return b},b:[0,0,0,0,0],
  loc(o,q){return o.copy(q).sub(P.pos).applyQuaternion(this.q)},
  leg(i,T,Q,air){if(!air)T.y+=this.lift[i]*(1-Q);const l=this.L[2+i];if(l.k>.01)T.lerp(this.loc(T4,l.c),l.k*this.cl)},
  /* A and B are the left and the right hand, cr how far the hips are down */
  arms(A,B,cr){const t=G.t,y=1-cr;
    if(this.sh>.01){/* forearm across the mask */A.lerp(T4.set(-.02+.02*sin(t*3.1),.62+y*.98+.02*sin(t*4.7),.30),this.sh)}
    if(this.gl>.01)A.lerp(T4.set(.03,.76+y*.98,.215),this.gl);
    if(this.wa>.01){const r=.05*sin(t*8)*ss(-.2,.5,sin(t*.7));A.lerp(T4.set(-.15,.22+y*.98+r,.21),this.wa);B.lerp(T4.set(.15,.14+y*.98-r,.25),this.wa)}
    if(this.sw>.01){A.lerp(T4.set(.60,.22+y*.95+.12*sin(t*5.3),.10+.08*sin(t*3.9)),this.sw);if(Boost.slip)B.lerp(T4.set(-.60,.22+y*.95-.12*sin(t*5.3),.10),this.sw)}
    if(this.ca>.01)A.lerp(T4.set(.24,.04,.44),this.ca);
    if(this.tr>.01){this.loc(T4,this.tp);T4.x+=.10*sin(this.tr*PI);A.lerp(T4,this.tr)}
    if(this.tk>.01){this.loc(T4,this.gt);T3.set(.2,1.36*y,.02);T4.sub(T3);T4.z=max(T4.z,.12);T4.setLength(min(.54,T4.length())).add(T3);A.lerp(T4,this.tk)}
    for(let i=0;i<2;i++){const l=this.L[i];if(l.k>.01)(i?B:A).lerp(this.loc(T4,l.c),l.k*this.cl)}
    /* getting into the ship: hands on the sill as you step up and swing over */if(G.state==='fly'&&Fly.ph==='in'&&Fly.t>.75&&Fly.t<2.1){const u=ss(.75,1,Fly.t)*(1-ss(1.8,2.1,Fly.t));for(let i=0;i<2;i++){Fly.world(T3.set(Fly.side*.70,1.02,1.75+(i?-.24:.24)*Fly.side));(i?B:A).lerp(this.loc(T4,T3),u)}}}};
