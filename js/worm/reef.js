'use strict';
/* ───────────── what the worm will not swim through ─────────────
   Every mountain, canyon, spire, needle, rib cage and outpost, as circles. All worm movement goes through
   here: `steer` bends a wanted heading round them, `slide` is the hard stop. The body follows the head's
   exact path, so keeping the head clear keeps all of it clear. */
const Reef={pad:BR+9,
  each(f){for(const v of feats.values())if(v){if(v.type==='ribs'){/* a ridden worm goes straight through bones, and broken ones are no obstacle */if(v.bones||G.state==='ride')continue;const s=v.g.scale.x,a=v.g.rotation.y;for(let i=-1;i<2;i++)f(v.x+sin(a)*i*82*s,v.z+cos(a)*i*82*s,64*s,v)}else f(v.x,v.z,v.rm||(v.type==='outpost'?46:v.r),v)}if(hypot(P.pos.x-Crescida.x,P.pos.z-Crescida.z)<Crescida.R+4000)for(const c of Crescida.rings)f(c.x,c.z,c.r,Crescida)},
  at(x,z,pad=0){let b=null,bd=1e9;this.each((X,Z,r,v)=>{const e=hypot(X-x,Z-z)-r-pad;if(e<0&&e<bd){bd=e;b={x:X,z:Z,r,v}}});return b},
  /* the nearest thing blocking a line; returns the wanted heading, turned to its edge */
  steer(x,z,yaw,want,look=340,pad=this.pad+14){for(let n=0;n<3;n++){const sx=sin(want),sz=cos(want);let b=null,bt=look;this.each((X,Z,r)=>{const dx=X-x,dz=Z-z,R=r+pad,al=dx*sx+dz*sz,d=hypot(dx,dz);if(al<-R*.2||d-R>look)return;const la=abs(dx*sz-dz*sx);if(la>=R&&d>=R)return;const t=max(0,al-sqrt(max(0,R*R-la*la)));if(t<bt){bt=t;b=[dx,dz,R,d]}});if(!b)return want;
      const c=atan2(b[0],b[1]),e=n?want-c:yaw-c,s=atan2(sin(e),cos(e))+atan2(sin(want-c),cos(want-c))*.6>=0?1:-1;want=c+s*(b[3]>b[2]?Math.asin(min(1,b[2]/b[3]))+.03:PI*.5+.5*clamp((b[2]-b[3])/40))}return want},
  slide(p,pad=this.pad,most=1e9){let hit=null;for(let n=0;n<2;n++){const o=this.at(p.x,p.z,pad);if(!o)break;hit=o;const dx=p.x-o.x,dz=p.z-o.z,d=hypot(dx,dz)||1,k=min(most,o.r+pad-d);p.x+=dx/d*k;p.z+=dz/d*k}return hit},
  /* swim forward: turn toward `want` at up to `rate`, round anything in the way */
  swim(p,yaw,want,v,rate,dt){let g=0;if(p===Worm.pos){/* wedged between two rocks: turn to the most open water and leave that way */if(hypot(p.x-this.ax,p.z-this.az)>12){this.ax=p.x;this.az=p.z;this.st=0}else this.st+=dt;if(this.st>.9){this.st=0;this.esc=this.clear(p.x,p.z,want);this.et=3}this.et-=dt}
    if(p===Worm.pos&&this.et>0){g=this.esc;rate*=2.2}else g=this.steer(p.x,p.z,yaw,want);const e=atan2(sin(g-yaw),cos(g-yaw)),tight=this.at(p.x,p.z,this.pad+30)?1.7:1,w=yaw+clamp(e*1.6,-1,1)*rate*tight*dt;SW.x=p.x+sin(w)*v*dt;SW.z=p.z+cos(w)*v*dt;this.slide(SW,this.pad,v*dt*1.5);return w},
  ax:1e9,az:0,st:0,et:0,esc:0,
  /* the heading with the longest open run, nearest the wanted one if several are as good */
  clear(x,z,want){let b=want,bs=-1;for(let i=0;i<32;i++){const a=want+(i%2?1:-1)*ceil(i/2)*PI/16,s=sin(a),c=cos(a);let t=15;while(t<420&&!this.at(x+s*t,z+c*t,this.pad-3))t+=15;if(t>bs+20){bs=t;b=a}}return b},
  /* is the straight way from a to b open? */
  open(ax,az,bx,bz,pad=70){const L=hypot(bx-ax,bz-az);for(let t=60;t<=L;t+=45){const u=t/L;if(this.at(lerp(ax,bx,u),lerp(az,bz,u),pad))return false}return true},
  /* smallest gap along a straight run past a point, from `a` metres behind to `b` ahead */
  gap(x,z,c,side,a=-170,b=170){const l=side*(BR+9.5),ox=x+cos(c)*l,oz=z-sin(c)*l,sx=sin(c),sz=cos(c);let m=1e9;this.each((X,Z,r)=>{const dx=X-ox,dz=Z-oz,al=clamp(dx*sx+dz*sz,a,b);m=min(m,hypot(dx-sx*al,dz-sz*al)-r-this.pad)});return m}};
const SW={x:0,z:0};
const sunSide=c=>cos(c)*SUN.x-sin(c)*SUN.z>0?-1:1;/* pass so the flank facing you is the sunlit one */
/* it needs a clear run: the open bearing nearest to where it already is */
function openBearing(x,z,c){let b=c,bg=-1e9,bs=1;for(let i=0;i<32;i++){const a=c+(i%2?1:-1)*ceil(i/2)*PI/16;for(const s of[sunSide(a),-sunSide(a)]){const g=min(4,Reef.gap(x,z,a,s));if(g>bg+.01){bg=g;b=a;bs=s}if(g>=4)return{a,s,g}}}return{a:b,s:bs,g:bg}}
