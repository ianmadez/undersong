'use strict';
/* ───────────── day and night ─────────────
   One clock, 20 minutes round (Day.len): about 12 of sun, 8 of night. The sun rises, passes high, and sets
   beside Mons Crescida as seen from the start. At night the light comes from the Creditor instead.
   SUNT is the true sun. SUN is whatever is lighting the world (sun, or Creditor once the sun is under),
   and everything that casts or receives light reads it. Shaders get the true sun through the fog colour,
   the one uniform every material already has.
   Night plays differently: no wind, so footsteps carry further, but the sand glows where a murrow is. */
const Wind={a:atan2(.41,.91),x:0,z:0,uw:new THREE.Vector4(.91,.41,0,0),
  tick(dt){const T=(Day.n+Day.t)*2*PI,a=.42+1.15*sin(T*2)+.55*sin(T*5+1.3);if(!Storm.on)this.a+=clamp(atan2(sin(a-this.a),cos(a-this.a)),-.12*dt,.12*dt);const c=cos(this.a),s=sin(this.a);WIND.set(c,0,s);
    /* how far the blown sand has come, so a turn of the wind bends its path and never throws it sideways */this.x+=c*dt;this.z+=s*dt;this.uw.set(c,s,this.x,this.z)},
  /* cloth feels a livelier wind than the desert does: it veers and backs around the true one */
  cur:null,at(t,o){if(this.cur){const c=this.cur,k=lerp(1,.3,c.in),q=c.a+k*(.34*sin(t*.23)+.2*sin(t*.61+2));return o.set(cos(q),0,sin(q))}const q=this.a+.34*sin(t*.23)+.2*sin(t*.61+2);return o.set(cos(q),0,sin(q))}};
/* The wind where somebody stands. In a cave or a valley it runs along the passage, in at the mouth that faces the wind and out at the
   other, strongest down the middle. Close behind stone there is none, so cloth hangs still there. `k` is how hard it blows, 1 in the open */
const DRAFT={pipe:.85/* in a tunnel */,cut:1.15/* between valley walls */,ring:.5,behind:[[.9,.96],[1.8,.88],[3,.6]]/* metres to the stone upwind, and how much it takes */};
class Air{constructor(){this.a=Wind.a;this.k=1;this.in=0;this.t=0;this.wa=Wind.a;this.wk=1;this.wi=0;this.id=null;this.sg=1}
  tick(dt,p,h,roof){if((this.t-=dt)<=0){this.t=.12;const m=Rock.hit(p.x,p.z,8);let a=Wind.a,k=1,inn=0;
      if(m&&h<30){const w=m.v?Rock.way(p.x,p.z):null,deep=max(roof,m.type==='valley'&&hypot(m.x-p.x,m.z-p.z)<m.rm*.95?1:0);
        if(w&&w.m===m&&deep>.3){const id=m.x+','+m.z+','+w.k,d=w.ex*WIND.x+w.ez*WIND.z;if(id!==this.id){this.id=id;this.sg=w.ring?(w.k%2?1:-1):d<0?-1:1}else if(!w.ring&&abs(d)>.2)this.sg=sign(d);
          a=atan2(w.dz*this.sg,w.dx*this.sg);k=(w.ring?DRAFT.ring:roof>.4?DRAFT.pipe:DRAFT.cut)*(1-ss(.35,.95,w.q));inn=1}
        const c=cos(a),s=sin(a);for(const[r,q]of DRAFT.behind)if(Rock.d(p.x-c*r,h+1.1,p.z-s*r)>0){k*=1-q;break}}
      this.wa=a;this.wk=k;this.wi=inn}
    this.a+=atan2(sin(this.wa-this.a),cos(this.wa-this.a))*(1-exp(-1.6*dt));this.k=damp(this.k,this.wk,1.5,dt);this.in=damp(this.in,this.wi,1.5,dt)}
  /* a little sand going the same way, so you can see which way it blows */
  show(dt,p){if(this.in<.5||this.k<.2)return;const c=cos(this.a),s=sin(this.a);if(random()<dt*22*this.k){const f=rnd(-3,9),r=rnd(-4,4),x=p.x-c*f-s*r,z=p.z-s*f+c*r,y=p.y+rnd(.1,2.2);if(Rock.d(x,y-dune(x,z),z)<-.4)Grain.add(x,y,z,c*rnd(4,8)*this.k,rnd(1.2,3),s*rnd(4,8)*this.k,rnd(.006,.014),1.1)}
    if(random()<dt*1.6*this.k){const r=rnd(-3,3),x=p.x-c*6-s*r,z=p.z-s*6+c*r;if(Rock.d(x,p.y+.4-dune(x,z),z)<-.5)Dust.add(x,p.y+rnd(.1,.5),z,c*3.4*this.k,.1,s*3.4*this.k,rnd(.4,.9),2.6,.10)}}}
const Day={n:0/* days gone by */,len:1200,part:.62,t:.1008*.62,night:0,y:.24,amb:1,said:'',
  tick(rdt){this.t+=rdt/this.len;if(this.t>=1){this.t-=1;this.n++;Song.save()}const D=this.part;let y,a;if(this.t<D){const u=this.t/D;y=.78*sin(PI*u);a=-1.15+2.35*u}else{const v=(this.t-D)/(1-D);y=-.5*sin(PI*v);a=1.2+(2*PI-2.35)*v}
    const r=sqrt(1-y*y);SUNT.set(sin(a)*r,y,cos(a)*r);scene.fog.color.setRGB(SUNT.x,SUNT.y,SUNT.z);this.y=y;SUN.copy(y>-.05?SUNT:CRED);U.uKey.value.copy(SUN);
    const n=this.night=ss(.02,-.17,y),noon=ss(.27,.72,y),low=ss(.17,.0,y),mix3=(o,A,B,C,d)=>{for(let i=0;i<3;i++)o[i]=lerp(lerp(lerp(A[i],B[i],noon),C[i],low),d[i],n);return o};
    /* golden, noon, sunset, night */
    const c=mix3(d3,[1,.552,.25],[1,.80,.60],[1,.30,.10],[.34,.74,.95]),I=y>-.05?5.6*ss(-.04,.15,y)*lerp(1,.5,noon):1.75*ss(-.05,-.2,y);sun.color.setRGB(c[0],c[1],c[2]);sun.intensity=I*(1-.8*Storm.k);U.uKeyC.value.set(c[0],c[1],c[2]).multiplyScalar(I/PI);
    mix3(d3,[1,1,1],[1.15,1.2,1.25],[.78,.48,.42],[.075,.125,.16]);U.uLit.value.set(...d3);U.uNight.value=n;this.amb=lerp(lerp(1,1.45,noon),.5,n)*(1-.35*Storm.k);
    mix3(d3,[1,.80,.56],[1.15,1.05,.9],[.9,.34,.15],[.10,.24,.28]);U.uBeam.value.set(...d3);
    this.exp=lerp(lerp(1,.9,noon),1.75,n);const g=U.uGl.value;g.x=Worm.pos.x;g.y=Worm.pos.z;g.z=damp(g.z,Worm.active&&['walk','tap','fly'].includes(G.state)?n*(1-ss(0,40,Worm.sink)):0,1.2,rdt);
    if(G.state==='walk'){if(low>.7&&n<.3&&this.t<D)Story.once('dusk');else if(n>.8)Story.once('night');else if(this.t<.06*D&&Story.said.has('night'))Story.once('dawn')}}};
const d3=[0,0,0];
