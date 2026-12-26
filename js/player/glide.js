'use strict';
/* ───────────── running down a steep dune ─────────────
   Hold run on a steep way down and he stops fighting it: a boot lands and stays down, the hips drop back over it and he rides the sand on
   both boots, then pushes off into two or three strides and goes again on the other foot. The slide always starts on a real footfall and the stride
   stands still while it lasts, so he comes out of it on the same foot he went in on.
   `from`: the fall of the dune along the way he is facing, over `far` metres, that starts it (metres down per metre). Below `to` it is over */
const GLIDE={from:.27,to:.17,full:.52,far:2.4,/* seconds down, on a gentle and on the steepest dune */T:[.75,1.55],strides:[2,3],/* metres a second: running is 9.5 */top:[10.4,12.8],min:6.5};
const Glide={on:false,k:0,t:0,T:0,fall:0,left:0,sd:1,go:1,dip:0,dv:0,turn:0,yaw:0,cut:0,gr:0,run:false,at:-1,
  get steep(){return ss(GLIDE.from,GLIDE.full,this.fall)},
  off(){this.on=false;this.k=this.dip=this.dv=this.fall=this.left=0;this.go=1;Snd.skim(0)},
  tick(dt,run){this.at=G.t;this.run=run;const ok=run&&!P.rock&&!Boost.air&&!Boost.slip&&!(Boost.wind>0)&&!Sink.stuck&&Sink.v<.2&&!Emote.live&&!Haul.help&&Cold.legs()>.8;
    /* averaged over a few strides of ground, so a ripple does not count as a dune */this.fall=ok?damp(this.fall,-(Hill.at(0,GLIDE.far)-Hill.at(0,-.3))/(GLIDE.far+.3),9,dt):0;
    const y=atan2(sin(P.yaw-this.yaw),cos(P.yaw-this.yaw));this.yaw=P.yaw;this.turn=damp(this.turn,dt>0?clamp(y/dt,-3,3):0,7,dt);
    if(this.on){this.t+=dt;if(!ok||P.speed<4||this.t>.3&&this.fall<GLIDE.to||this.t>this.T)this.end(ok);else this.trail(dt)}
    this.k=damp(this.k,this.on?1:0,this.on?10:7.5,dt);if(this.k<.002)this.k=0;/* the stride picks up again out of the push */this.go=this.on?0:damp(this.go,1,9,dt);
    /* the weight: a slow heavy spring under the hips */const h=min(dt,.033);this.dv+=((this.on?.05+.03*this.steep:0)-this.dip)*120*h-this.dv*11*h;this.dip=clamp(this.dip+this.dv*h,-.10,.20);
    Snd.skim(this.on?ss(4,12,P.speed)*(.65+.35*abs(this.turn)/3):0)},
  /* a boot has just come down: 1 the left, -1 the right */
  foot(l){if(this.on||P.speed<GLIDE.min)return;if(this.fall<GLIDE.from){this.left=min(this.left,1);return}if(this.left-->0)return;const s=this.steep;this.on=true;this.t=0;this.T=lerp(...GLIDE.T,s)*rnd(.85,1.15);this.sd=l;this.go=0;this.cut=this.gr=0;/* the sand takes a bite out of his speed, and then lets go */P.speed*=.94;this.dv+=.95;Boost.sv+=1.6;Snd.skid(.7+.3*s);Vib.mine(.55);this.spray(14)},
  end(ok){this.on=false;this.left=floor(rnd(GLIDE.strides[0],GLIDE.strides[1]+.999))-1;/* up and out of it */if(ok){this.dv-=.7;this.spray(6)}},
  /* how fast he wants to go, and how quickly he gets there */
  top(){return this.on?lerp(...GLIDE.top,this.steep):9.5},rate(){return this.on?1.5:this.run&&P.speed>9.6?1.6:7},
  /* where boot i stands in the slide, in the figure's space. The leading one is out in front, the other is folded under him */
  X(i){const k=i?-1:1;return k===this.sd?k*.115:k*.165},Z(i){return(i?-1:1)===this.sd?.37:-.21},
  spray(n){const s=sin(P.yaw),c=cos(P.yaw),x=P.pos.x+c*this.sd*.115+s*.45,z=P.pos.z-s*this.sd*.115+c*.45,y=dune(x,z)+.03,v=P.speed;for(let i=0;i<n;i++){const o=rnd(-1,1);Grain.add(x,y,z,s*v*rnd(.35,.8)+c*o*2.2,rnd(.5,2.4),c*v*rnd(.35,.8)-s*o*2.2,rnd(.008,.024),.65)}},
  /* two long furrows, sand thrown up at the front boot, dust behind, and the slope coming down with him */
  trail(dt){const s=sin(P.yaw),c=cos(P.yaw),v=P.speed;this.cut+=v*dt;while(this.cut>.13){this.cut-=.13;for(let i=0;i<2;i++){const X=this.X(i),Z=this.Z(i),x=P.pos.x+c*X+s*(Z-this.cut),z=P.pos.z-s*X+c*(Z-this.cut);Sand.stamp(x,z,P.yaw,.085,.16,.075,.5);if(random()<.3)Scar.foot(x,z,P.yaw,.085,.20,.075,.45)}}
    if((this.gr-=dt)<0){this.gr=.045;this.spray(4);/* thrown out to both sides and carried along: the camera is right behind him, and must see him through it */if(random()<.5){const o=random()<.5?-1:1,a=o*rnd(.35,.6),b=o*rnd(.9,1.8)-this.turn*.4;Dust.add(P.pos.x+c*a+s*.2,P.pos.y+.05,P.pos.z-s*a+c*.2,s*v*.62+c*b,.25,c*v*.62-s*b,.26,.75,.13)}if(random()<.22)Slip.shed(P.pos.x+c*rnd(-.4,.4),P.pos.z-s*rnd(-.4,.4),1.1,s*v,c*v)}},
  /* the finished pose bends towards this: [lean, crouch, twist, roll, hips back] */
  body(b){const k=ss(0,1,this.k),t=G.t,r=clamp(this.turn/2.4,-1,1),sh=.010*sin(t*31)+.006*sin(t*47);b.lean=lerp(b.lean,.20+.10*this.steep+sh,k);b.crouch=min(.62,b.crouch+k*.10+this.dip);b.tw=lerp(b.tw,-this.sd*.42+r*.22,k);/* he lies into the turn */b.roll=lerp(b.roll,-r*.34+this.sd*.07+.02*sin(t*3.3),k);b.hz=lerp(b.hz,-.10,k);b.hx=lerp(b.hx,r*.07,k);b.bob*=1-k},b:{},
  leg(i,T){const k=ss(0,1,this.k);if(k<=0)return;T.x=lerp(T.x,this.X(i),k);T.z=lerp(T.z,this.Z(i),k);T.y=lerp(T.y,-.015,k)},
  /* the arm over the leading leg reaches down the hill, the other is up behind him. A hand with the staff trails it: its foot skims the sand like a rudder */
  arms(A,B,cr){const k=ss(0,1,this.k);if(k<=0)return;const t=G.t,y=1.4-cr,r=clamp(this.turn/2.4,-1,1),st=Stow.e<1;for(let i=0;i<2;i++){const s=i?-1:1,lead=s===this.sd,T=i?B:A,w=.03*sin(t*2.7+i*2);if(i&&st)T4.set(-.44,y-.13+w*.4,-.10);else if(lead)T4.set(s*.40,y-.27+w-r*s*.12,.40);else T4.set(s*.56,y+.06+w-r*s*.14,-.20);T.lerp(T4,k)}},
  /* how far the staff tips so that its foot, 1.16 below the hand, just clears the sand behind him */
  tilt(y,z){let a=1.1;for(let i=0;i<3;i++)a=Math.acos(clamp((y-.13-Hill.at(-.44,z-1.16*sin(a)))/1.16,.12,.95));return a}};
