'use strict';
/* ───────────── things you cannot walk or look through ─────────────
   Everything built by the Assay, as upright cylinders in world metres: centre, radius r, bottom a, top b. You bump into
   them, you can stand on them, you can walk under one that starts above your head, and the camera stays out of them.
   `thin` ones (legs, posts) stop you but not the camera, `cam` ones only the camera. `tl` is how a tilted one leans. 
   `cap` is a sloping roof: [how far it rises, radius where the slope starts, radius where it ends]. Rock has its own rules in caves.js. */
const Solids={ship:[{r:1.75},{r:1.9},{r:1.5}],
  each(f){for(const o of Outpost.live)if(o.solids&&hypot(o.x-P.pos.x,o.z-P.pos.z)<420)for(const s of o.solids)f(s);const S=Flicker;if(S.root.visible&&(S.mode==='park'||S.mode==='drum'||S.mode==='taken'&&(S.psp||0)<1)){const p=S.pos;a1s.set(0,0,1).applyQuaternion(S.q);[-4,-.4,2.9].forEach((z,i)=>{const s=this.ship[i];s.x=p.x+a1s.x*z;s.z=p.z+a1s.z*z;s.a=p.y-1.7;s.b=p.y+1.25;f(s)})}Needle.each(f);Bones.each(f)},
  /* height of the top of one, d metres from its middle */
  top(s,d){return s.cap?s.b+s.cap[0]*clamp((s.cap[1]-d)/(s.cap[1]-s.cap[2])):s.b},
  /* keep a body of height h out. Under a roof it just walks on */
  push(p,rad=.4,h=1.9){let hit=false;this.each(s=>{if(s.cam)return;const o=s.tl?s.tl(p.x,p.z):0;if(p.y+h<s.a+o)return;const dx=p.x-s.x,dz=p.z-s.z,d=hypot(dx,dz),r=s.r+rad;if(d>=r||p.y>this.top(s,d)+o-.5)return;const k=d<.01?1:r/d;p.x=s.x+(d<.01?r:dx*k);p.z=s.z+dz*k;hit=true});return hit},
  /* the highest top under your boots, as a height above the sand; 0 is none */
  floor(x,z,alt){let t=0;const g=dune(x,z);this.each(s=>{if(s.thin||s.cam||hypot(x-s.x,z-s.z)>s.r)return;const h=this.top(s,hypot(x-s.x,z-s.z))+(s.tl?s.tl(x,z):0)-g;if(h<=alt+.55&&h>t)t=h});return t},
  /* is there something to bang your head on between y and y+h */
  roof(x,z,y,h=2){let r=false;this.each(s=>{const a=s.a+(s.tl?s.tl(x,z):0);if(!s.thin&&!s.cam&&y<a&&y+h>a&&hypot(x-s.x,z-s.z)<s.r)r=true});return r},
  /* how much of the way from A to B is clear, 0..1 */
  sight(A,B,pad=.45){let t=1;const dx=B.x-A.x,dy=B.y-A.y,dz=B.z-A.z,a=dx*dx+dz*dz;this.each(s=>{if(s.thin)return;const r=s.r+pad,y0=s.a-pad,y1=s.b+pad,ex=A.x-s.x,ez=A.z-s.z,c=ex*ex+ez*ez-r*r;let t0=0,t1=1;if(a<1e-6){if(c>0)return}else{const b=ex*dx+ez*dz,D=b*b-a*c;if(D<=0)return;const q=sqrt(D);t0=max(0,(-b-q)/a);t1=min(1,(-b+q)/a)}if(abs(dy)<1e-6){if(A.y<y0||A.y>y1)return}else{const u=(y0-A.y)/dy,v=(y1-A.y)/dy;t0=max(t0,min(u,v));t1=min(t1,max(u,v))}if(t0<t1&&t0<t&&!(t0===0))t=t0});return max(.05,t-.01)}};
const a1s=V();
