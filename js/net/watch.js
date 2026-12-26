'use strict';
/* ───────────── watching somebody call ─────────────
   Whoever calls a murrow has their time slowed at the moments that matter. If you are looking at them, yours slows with it, so you both see
   the same thing at the same speed, and your view settles on the two of them. It is a cone in front of your eyes: turn away and you
   are back in your own time. Only on foot, and never while something is hunting you.
   `cone` is how near the middle of your view it has to be (radians), `out` how far you turn to be let go */
const WATCH={far:560,cone:.42,out:.80,wait:.18,still:.5};
const Watch={id:-1,k:0,t:0,rate:1,slow:1,still:0,cy:0,cp:0,ct:0,dist:8,eye:V(),
  calling:p=>p.live&&(p.state==='approach'||p.state==='mount'||p.state==='tap'&&p.one),
  free(){return G.state==='walk'&&Net.on&&!Menu.on&&!(Worm.active&&!G.leaving)&&!Sink.stuck&&!Haul.busy()&&!Listen.on&&!Cine.on&&Storm.k<.4},
  turn:(a,b)=>atan2(sin(a-b),cos(a-b)),
  /* how far off the middle of your view they are, or their murrow once it is up */
  off(p){const x=p.pos.x-P.pos.x,z=p.pos.z-P.pos.z,m=p.worm?.m;let a=abs(this.turn(atan2(x,z),G.cy));if(m?.on&&m.mark>.3&&hypot(m.pos.x-P.pos.x,m.pos.z-P.pos.z)<WATCH.far*1.4)a=min(a,abs(this.turn(atan2(m.pos.x-P.pos.x,m.pos.z-P.pos.z),G.cy)));return a},
  seen(p){v1.copy(P.pos);v1.y+=1.6;v2.copy(p.pos);v2.y+=1.6;return Rock.sight(v1,v2)>.97},
  find(){let b=null,bd=WATCH.cone;Net.each(p=>{if(!this.calling(p)||hypot(p.pos.x-P.pos.x,p.pos.z-P.pos.z)>WATCH.far)return;const a=this.off(p);if(a<bd&&this.seen(p)){bd=a;b=p}});return b},
  tick(dt){let p=this.id<0?null:Net.peers.get(this.id);const ok=this.free();
    if(p&&(!ok||!this.calling(p)||this.off(p)>WATCH.out||hypot(p.pos.x-P.pos.x,p.pos.z-P.pos.z)>WATCH.far*1.15)){p=null;this.end()}
    if(!p&&ok&&(this.ct-=dt)<=0){this.ct=.1;const q=this.find();if(q){this.t+=.1;if(this.t>=WATCH.wait){p=q;this.id=q.id;this.t=0;this.still=0;cine(true)}}else this.t=0}
    this.k=damp(this.k,p?1:0,p?4:7,dt);if(this.k<.003)this.k=0;if(p)this.slow=clamp(p.rate,.2,1);this.rate=lerp(1,this.slow,this.k);if(p)this.aim(p,dt)},
  end(){this.id=-1;this.t=0;if(G.state==='walk'&&!Cine.on)cine(false)},
  /* the view drifts onto them while you leave it alone. Touch it and it is yours again */
  aim(p,dt){this.still=G.cy===this.cy&&G.cpit===this.cp&&P.speed<.4?this.still+dt:0;const m=p.worm?.m,x=p.pos.x-P.pos.x,z=p.pos.z-P.pos.z,d=hypot(x,z);let a=atan2(x,z),e=atan2(p.pos.y+1-P.pos.y-1.9,max(d,3));this.dist=d;
    if(m?.on&&m.mark>.3){const X=m.pos.x-P.pos.x,Z=m.pos.z-P.pos.z,D=hypot(X,Z),t=this.turn(atan2(X,Z),a);if(D<WATCH.far*1.4&&abs(t)<1.5){a+=t*.5;e=lerp(e,max(e,atan2(m.pos.y-P.pos.y,max(D,20))),.6)}}
    if(this.still>WATCH.still){const q=(1-exp(-2*dt))*this.k*ss(WATCH.still,WATCH.still+.8,this.still);G.cy+=this.turn(a,G.cy)*q;G.cpit+=(clamp(.04-e,-.55,.25)-G.cpit)*q}this.cy=G.cy;this.cp=G.cpit}};
