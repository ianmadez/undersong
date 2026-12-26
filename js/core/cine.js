'use strict';
/* ───────────── the film camera ─────────────
   {C} while riding or flying. It cuts between six shots of you and the murrow, picks only ones with a clear view,
   and hides the readouts. You can still steer; take your hands off and the murrow drifts from gate to gate by
   itself. It hands the view back when the ride is about to go wrong. */
const Cine={on:false,i:-1,t:0,side:1,fix:V(),tgt:V(),pos:V(),hot:false,near:0,
  SHOTS:[
   /* seconds, lens, then where it stands: ahead of the head, out to the side, up; and what it looks at along the back */
   {t:7,fov:52,f:92,s:40,y:15,look:6},                   /* the teeth, coming at you */
   {t:7,fov:36,f:35,s:235,y:16,look:45},                 /* running alongside */
   {t:8,fov:44,fixed:[330,46,4],look:30},                 /* standing on the sand as it goes past */
   {t:7,fov:56,f:-215,s:26,y:88,look:0},                  /* over the whole back */
   {t:6,fov:46,rider:[9,5,1.9]},                          /* the rider's face */
   {t:8,fov:24,f:60,s:470,y:58,look:70}],                /* a long way off, through a long lens */
  ok(s=G.state){return s==='ride'||s==='pass'||s==='fly'},
  flip(){if(!this.ok())return;this.on=!this.on;this.i=-1;this.t=0;camCut=true;cine(this.on);if(this.on)lore('Press {C} to take control again.',3)},
  off(){if(!this.on)return;this.on=false;camCut=true;if(this.ok())cine(false)},
  /* the murrow or the ship being filmed */
  body(o,s){const m=G.state==='pass'?Pass.m:G.state==='ride'?Worm:null;if(m){m.at(s,o);return true}const y=atan2(fr.T.x,fr.T.z);o.x=P.pos.x;o.y=P.pos.y;o.z=P.pos.z;o.w=G.state==='fly'?Fly.yaw:y;return false},
  put(q,o){const a={},b={};const w=this.body(a,0),k=w?1:.22;if(q.fixed)o.copy(this.fix);else if(q.rider){const[f,s,y]=q.rider;if(!w){o.set(a.x+sin(a.w)*22+cos(a.w)*this.side*9,a.y+4,a.z+cos(a.w)*22-sin(a.w)*this.side*9)}else o.copy(P.pos).addScaledVector(fr.T,f).addScaledVector(fr.S,s*this.side).addScaledVector(fr.N,y)}else{const h=a.w;o.set(a.x+sin(h)*q.f*k+cos(h)*q.s*k*this.side,0,a.z+cos(h)*q.f*k-sin(h)*q.s*k*this.side);o.y=w?max(dune(o.x,o.z),dune(a.x,a.z)-10)+q.y:a.y+q.y*k}
    const g=groundH(o.x,o.z)+1.6;if(o.y<g)o.y=g;if(q.rider)this.tgt.copy(P.pos).addScaledVector(UP0,1.1);else{this.body(b,q.look);this.tgt.set(b.x,w?b.y+BR*.4:b.y,b.z)}return o},
  /* nothing solid in the way, and not inside anything */
  clear(o){if(hitFeature(o.x,o.z,6))return false;for(const m of Herd.all)if(Clash.inside(m,o,4))return false;if(Rock.hit(o.x,o.z,2)&&Rock.d(o.x,Rock.hy(o.x,o.z,o.y),o.z)>-1.5)return false;const c={};if(this.body(c,0)&&!this.SHOTS[this.i]?.rider)for(let s=0;s<520;s+=20){this.body(c,s);if(hypot(o.x-c.x,o.y-c.y,o.z-c.z)<BR+4)return false}for(let i=1;i<14;i++){v2.lerpVectors(o,this.tgt,i/15);if(i<11&&v2.y<dune(v2.x,v2.z)-1.5||hitFeature(v2.x,v2.z,0)||Rock.hit(v2.x,v2.z,0)&&Rock.d(v2.x,Rock.hy(v2.x,v2.z,v2.y),v2.z)>0)return false}return true},
  cut(){for(let n=0;n<12;n++){this.i=(this.i+1)%6;this.side=random()<.5?-1:1;const q=this.SHOTS[this.i];if(q.fixed){const a={},[f,s,y]=q.fixed;const w=this.body(a,0),k=w?1:.4,x=a.x+sin(a.w)*f*k+cos(a.w)*s*this.side,z=a.z+cos(a.w)*f*k-sin(a.w)*s*this.side;this.fix.set(x,groundH(x,z)+y,z)}if(this.clear(this.put(q,this.pos))){this.t=q.t;return true}}return false},
  /* true when it has placed the camera */
  shoot(rdt){if(!this.on)return false;if(!this.ok()){return false}if(G.state==='ride'&&(Rd.temper<28||Rd.bail>0)){this.off();return false}this.t-=rdt;let cut=false;const q0=this.SHOTS[this.i];if(!q0||this.t<=0){cut=true;if(!this.cut())return false}
    const q=this.SHOTS[this.i],o=this.put(q,V());if(!cut&&!this.clear(o)){if((this.bad=(this.bad||0)+rdt)>.05){this.bad=0;this.t=0}}else this.bad=0;/* once it has gone past, hold the shot for a moment and leave */if(q.fixed&&!cut){const a={};this.body(a,0);if(hypot(a.x-o.x,a.z-o.z)>430)this.t=min(this.t,.2)}
    if(cut||q.rider||q.fixed)camera.position.copy(o);else{/* it is carried along, and drifts a little */this.last.y=0;camera.position.copy(this.pos).add(this.shiftBy());camera.position.lerp(o,1-exp(-3.2*rdt));const g=groundH(camera.position.x,camera.position.z)+1.4;if(camera.position.y<g)camera.position.y=g}Clash.eye(camera.position);
    this.pos.copy(camera.position);const b={};this.body(b,0);this.last.set(b.x,0,b.z);if(cut)this.eye.copy(this.tgt);else{this.eye.add(this.mv);this.eye.lerp(this.tgt,1-exp(-7*rdt))}camera.lookAt(this.eye);const d=camera.position.distanceTo(this.eye);G.focus=G.focusT=d;G.ap=q.rider?1.2:.7;G.fov=q.fov;const s=(G.shake*G.shake*.012+(q.fixed?.0035*clamp(1-d/200):0))*Opt.shake,t=G.t;camera.rotateX((n3(t*17,1,0)-.5)*s*2);camera.rotateY((n3(t*17,5,0)-.5)*s*2);camera.fov=q.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld();return true},
  last:V(),mv:V(),eye:V(),
  /* how far the subject moved since the last frame, so a moving camera keeps pace instead of lagging */
  shiftBy(){const b={};this.body(b,0);return this.mv.set(b.x-this.last.x,0,b.z-this.last.z)},
  /* steering, with the murrow taking over when your hands are off */
  steer(){const s=steer();if(!this.on||abs(s)>=.08||G.state!=='ride')return s;const g=gates[0],w=Worm.yaw,a=atan2(g.x-Worm.pos.x,g.z-Worm.pos.z);return clamp(atan2(sin(a-w),cos(a-w))*1.6,-.6,.6)}};
/* frames a second, and how long a message takes to the host and back */
const Stat={n:0,t:0,tick(raw){this.n++;if((this.t+=raw)<.5)return;const f=Math.round(this.n/this.t);this.n=this.t=0;$('stat').textContent=`${f} fps | ${Net.on?Net.ms==null?'… ms':Math.round(Net.ms)+' ms':'solo'}${GPU?' | '+GPU:''}`}};
