'use strict';
/* ───────────── sand that slips ─────────────
   On the side of a dune a step breaks the sand loose below it. Each loose clump is followed on its own: it runs downhill, bends into
   whatever hollow it meets, takes a little sand out of the slope where it starts and leaves it in a small lobe where it stops.
   Together they are one sheet that slides away under the boot and heaps up below. Footprints keep their shape: a clump may not dig one deeper, and
   hardly fills it. Tuning is in SLIP */
const SLIP={from:.17,full:.46,/* clumps a step */few:8,many:30,most:320,/* friction: below this slope a clump comes to rest */mu:.13,g:7.5,drag:1.25,dig:.0030,/* loose sand takes more room than packed sand */swell:1.9};
const Slip={l:[],loud:0,g:[0,0],
  /* the slope of the dune, uphill */
  slope(x,z){const h=dune(x,z);this.g[0]=(dune(x+.3,z)-h)/.3;this.g[1]=(dune(x,z+.3)-h)/.3;return hypot(this.g[0],this.g[1])},
  /* k: how hard the sand was struck. vx,vz: what struck it */
  shed(x,z,k=1,vx=0,vz=0){const s=this.slope(x,z);if(s<SLIP.from||Rock.hit(x,z,.5))return;const u=clamp((s-SLIP.from)/(SLIP.full-SLIP.from)),dx=-this.g[0]/s,dz=-this.g[1]/s,n=min(SLIP.most-this.l.length,Math.round(lerp(SLIP.few,SLIP.many,u)*k)),w=.20+.17*k;
    /* one sheet a step, as wide as the boot is long. The clumps start side by side and stop at different places, so it ends in a soft heap */
    const wd=.17+.09*k,v0=(.45+.85*u)*sqrt(min(k,2.2)),T=rnd(.9,1.15)*(.75+1.25*u),bend=rnd(-.12,.12);
    for(let i=0;i<n;i++){const q=(i+.5)/n*2-1+rnd(-.12,.12),a=rnd(.06,.16)+.05*(1-q*q),v=v0*(1-.30*q*q)*rnd(.8,1.12),o=q*wd;this.l.push({x:x+dx*a-dz*o,z:z+dz*a+dx*o,vx:dx*v+vx*.06-dz*(q*.16+bend),vz:dz*v+vz*.06+dx*(q*.16+bend),m:0,t:-abs(q)*.10-rnd(0,.10),life:T*(1-.35*q*q)*rnd(.62,1.12),r:rnd(.09,.15),c:0,gt:0})}
    if(u>.35)Dust.add(x+dx*.4,dune(x,z)+.03,z+dz*.4,dx*.9,.15,dz*.9,.35+.2*k,1.1,.16*u)},
  tick(dt){const L=this.l;let act=0;for(let i=L.length-1;i>=0;i--){const p=L[i];p.t+=dt;if(p.t<0)continue;const s=this.slope(p.x,p.z),e=.09,hx=(Sand.at(p.x+e,p.z)-Sand.at(p.x-e,p.z))/(2*e),hz=(Sand.at(p.x,p.z+e)-Sand.at(p.x,p.z-e))/(2*e),gx=this.g[0]+clamp(hx,-.5,.5)*.14,gz=this.g[1]+clamp(hz,-.5,.5)*.14,v=hypot(p.vx,p.vz)||1e-3,old=p.t/p.life,f=SLIP.mu*SLIP.g*(old>.7?4:1);
      p.vx+=(-gx*SLIP.g-p.vx/v*f-p.vx*SLIP.drag)*dt;p.vz+=(-gz*SLIP.g-p.vz/v*f-p.vz*SLIP.drag)*dt;const w=hypot(p.vx,p.vz),dd=w*dt;p.x+=p.vx*dt;p.z+=p.vz*dt;p.c+=dd;act+=min(1,w);
      if(p.c>.05){p.c=0;/* out of the slope at first, back onto it later *//* wanders a little, as they knock into each other */p.vx+=rnd(-.04,.04);p.vz+=rnd(-.04,.04);if(old<.45){const q=SLIP.dig*(1-old);Sand.pile(p.x,p.z,p.r,-q);p.m+=q*SLIP.swell}else if(p.m>0){const q=min(p.m,SLIP.dig*1.1);p.m-=q;Sand.pile(p.x,p.z,p.r*1.1,q)}}
      if((p.gt-=dt)<0&&w>.12){p.gt=rnd(.03,.08);Grain.add(p.x+rnd(-.05,.05),dune(p.x,p.z)+Sand.at(p.x,p.z)+.02,p.z+rnd(-.05,.05),p.vx*rnd(.8,1.6),rnd(.1,.75),p.vz*rnd(.8,1.6),rnd(.008,.024),rnd(.10,.26))}
      if(p.t>p.life||old>.25&&w<.05){/* what is left comes to rest as a little lobe */for(let n=0;n<5&&p.m>0;n++){const q=min(p.m,.012);p.m-=q;Sand.pile(p.x+rnd(-.06,.06),p.z+rnd(-.06,.06),p.r*rnd(.75,1.25),q)}L[i]=L[L.length-1];L.pop()}}
    this.loud=damp(this.loud,min(1,act/60),act?9:3,dt)}};
