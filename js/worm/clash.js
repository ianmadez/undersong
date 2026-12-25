'use strict';
/* ───────────── murrow against murrow ─────────────
   They are solid to each other. Leaning along another one only grinds. Driving your murrow's head into its flank
   costs you some patience and costs it more; head to head costs both. Weight counts, so does speed, and one
   murrow can only be hurt every CLASH.again seconds, so nobody is thrown by a single hit they did not earn.
   A walker who is run down is flung clear, never killed. A hunting murrow that is rammed gives up the hunt. */
const CLASH={again:3.5,min:16,rammer:[5,9],flank:[12,22],head:[11,20],grace:6,foot:10};
const Clash={mine:0,said:false,ft:0,ct:0,
  /* mass against mass, held to a fair range */
  mass(a,b){return clamp(sqrt(a/b),.75,1.35)},
  /* the nearest part of murrow m to a point */
  near(m,x,z,step=18){let b=null,bd=1e9;const c={};for(let l=0;l<m.len;l+=step){m.raw(l,c);const d=hypot(c.x-x,c.z-z);if(d<bd){bd=d;b={x:c.x,y:c.y,z:c.z,w:c.w,s:l}}}if(b)b.d=bd;return b},
  /* what a blow looks like, wherever it happens: the sand opens under it */
  show(x,z,k){const g=dune(x,z),d=hypot(x-P.pos.x,z-P.pos.z);if(d>1600)return;Scar.dig(x,z,24+9*k,3+3.5*k,1.6+2*k);eruption(x,g,z,.35+.5*k);rip[ripI].set(x,z,0,.8);ripI=(ripI+1)%4;if(d<900){Snd.boom();G.shake=max(G.shake,(.5+.8*k)*(1-d/950))}},
  hurt(k,range,mass){Health.hit(HURT.clash*clamp(k));const n=lerp(range[0],range[1],k)*mass;Rd.temper-=n;Rd.sp*=1-.3*k;Rd.streak=0;this.mine=G.t+CLASH.again;return n},
  /* keeps your head out of the others, and works out the blow. SW is where the head wants to go */
  run(p,w,dt){if(G.state!=='ride')return w;const me=Worm.pos;for(const m of Herd.all){if(m.free||!m.on||m.mark<.15||hypot(m.pos.x-p.x,m.pos.z-p.z)>m.len+120)continue;const c=this.near(m,p.x,p.z),R=2*BR-3;if(!c||c.d>R||abs(c.y-me.y)>BR*1.5)continue;const nx=(p.x-c.x)/(c.d||1),nz=(p.z-c.z)/(c.d||1),over=R-c.d,q=min(over,(Rd.sp+80)*dt);p.x+=nx*q;p.z+=nz*q;/* and the head turns to run along it */{const a=atan2(nx,nz),e=atan2(sin(w-a),cos(w-a));if(abs(e)>PI*.5)w-=sign(e)*min(1.9*dt,abs(e)-PI*.5)}
      const vx=sin(w)*Rd.sp-sin(c.w)*m.spd,vz=cos(w)*Rd.sp-cos(c.w)*m.spd,cl=-(vx*nx+vz*nz);G.shake=max(G.shake,.35);/* grinding */if(random()<.7)burst((p.x+c.x)/2,dune(p.x,p.z)+5,(p.z+c.z)/2,3,14,5);
      if(cl<CLASH.min||G.t<this.mine||G.st<CLASH.grace||Rd.bail>0)continue;const k=clamp((cl-CLASH.min)/120),head=c.s<34,x=(p.x+c.x)/2,z=(p.z+c.z)/2,side=sign(nx*cos(w)-nz*sin(w))||1;this.hurt(k,head?CLASH.head:CLASH.rammer,this.mass(m.len,Song.m.len));Rd.yv+=side*(.25+.5*k);this.show(x,z,k);Snd.roar(1.1);lore(head?'Head to head. Neither of them will forget it.':'You drove it into the other one. That hurt both, and that one more.',3);if(m.duet)Duet.struck(k);const o=this.owner(m);if(o)Net.ev({t:'ram',to:o.id,k,h:head?1:0,l:Song.m.len,x,z,nx:-nx,nz:-nz})}return w},
  owner(m){let r=null;Net.each(p=>{if(p.worm?.m===m)r=p});return r},
  /* somebody else's blow, sent by the one who struck it */
  told(m,p){if(![m.k,m.l,m.x,m.z,m.nx,m.nz].every(Number.isFinite))return;const k=clamp(m.k);this.show(m.x,m.z,k);if(m.to!==Net.id)return;
    if(G.state==='ride'){if(G.t<this.mine||G.st<CLASH.grace||Rd.bail>0)return;this.hurt(k,m.h?CLASH.head:CLASH.flank,this.mass(clamp(m.l,400,1080),Song.m.len));const w=Worm.yaw;Rd.yv+=sign(m.nx*cos(w)-m.nz*sin(w))*(.35+.6*k);Snd.roar(1.2);lore(`${p.name} rammed you.`,3)}
    else if(G.state==='walk'&&Worm.active&&!G.leaving&&['far','charge','ring'].includes(Brain.mode)){Brain.mode='lose';Brain.grip=0;G.noise=0;G.grace=5;lore(`${p.name} drove it off you.`,4)}},
  /* Nobody gets to see the inside of one. `inside` says how deep a point is in murrow m and which way is out */
  F:{P:V(),T:V(),S:V(),N:V()},v:V(),
  inside(m,p,pad){const F=this.F,v=this.v;if(m.free||!m.on||hypot(m.pos.x-p.x,m.pos.z-p.z)>m.len+80)return null;const c=this.near(m,p.x,p.z,18);if(!c||c.d>BR*1.3+pad+14)return null;let s=c.s<=140?c.s:140+(c.s-140)*(LEN-140)/(m.len-140),t=0;for(let i=0;i<3;i++){m.frame(s,F);v.copy(p).sub(F.P);t=v.dot(F.T);if(abs(t)<.5)break;const n=clamp(s-t*(s<140?1:(LEN-140)/(m.len-140)),0,LEN);if(n===s)break;s=n}
    const cap=t>0?24+pad:3;if(abs(t)>cap)return null;const e=s<1&&t>0?sqrt(max(0,1-(t/cap)**2)):1,r=m.r(s)*e,A=r*1.06+pad,B=r*.94+pad,x=v.dot(F.S),y=v.dot(F.N),q=hypot(x/A,y/B);return q<1&&A>.5?{x,y,q,A,B,F,m}:null},
  /* the eye is moved straight out through the skin */
  eye(p){for(let n=0;n<2;n++){let hit=false;for(const m of Herd.all){const i=this.inside(m,p,1.3);if(!i)continue;hit=true;const l=hypot(i.x,i.y)||1,ux=i.x/l,uy=i.y||i.x?i.y/l:1,k=1/hypot(ux/i.A,uy/i.B)-l+.02;p.addScaledVector(i.F.S,ux*k).addScaledVector(i.F.N,uy*k)}if(!hit)return}},
  /* boots are pushed out along the ground, sideways off its back if they come down on top */
  solid(p,walk){for(const m of Herd.all){if(walk&&(P.rock&&P.cave>.3))return;const i=this.inside(m,p,.7);if(!i)continue;const y=clamp(i.y/i.B,-.98,.98);if(!walk&&y>.35){const k=i.B*sqrt(max(0,1-(i.x/i.A)**2))-i.y;p.addScaledVector(i.F.N,k);continue}const k=i.A*sqrt(1-y*y)-abs(i.x),s=i.x<0?-1:1,h=hypot(i.F.S.x,i.F.S.z)||1;p.x+=i.F.S.x/h*s*k;p.z+=i.F.S.z/h*s*k}},
  /* on foot, under somebody's murrow */
  foot(){if(G.state!=='walk'||G.t<this.ft||G.grace>0||P.rock||Boost.alt>BR*1.4||P.cave>.3||(this.ct=(this.ct+1)%3))return;for(const m of Herd.all){if(m.free||!m.on||!m.ridden&&!m.duet||m.mark<.3||m.spd<20||Pass.want>=0&&Net.peers.get(Pass.want)?.worm?.m===m||hypot(m.pos.x-P.pos.x,m.pos.z-P.pos.z)>m.len+60)continue;const c=this.near(m,P.pos.x,P.pos.z,14);if(!c||c.d>BR*1.06+2.5||c.y+BR<dune(c.x,c.z)+4)continue;this.ft=G.t+CLASH.foot;const s=c.d||1;knock(`${m.who||'A murrow'} went straight through you.`,(P.pos.x-c.x)/s+sin(c.w)*.4,(P.pos.z-c.z)/s+cos(c.w)*.4,BR+34,true);return}}};
