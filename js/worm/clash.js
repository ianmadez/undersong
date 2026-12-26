'use strict';
/* ───────────── murrow against murrow ─────────────
   They are solid to each other. Leaning along another one only grinds. Driving your murrow's head into its flank
   costs you some patience and costs it more; head to head costs both. Weight counts, so does speed, and one
   murrow can only be hurt every CLASH.again seconds, so nobody is thrown by a single hit they did not earn.
   A walker who is run down is flung clear and left near death, never killed. A hunting murrow that is rammed gives up the hunt. */
const CLASH={left:.10,/* how much of you is left after being run down */again:3.5,min:16,rammer:[5,9],flank:[12,22],head:[11,20],grace:6,foot:10};
/* yours, in the shape the others have */
/* the head, measured from the model: metres ahead of its pivot, half its width, how far up and how far down it goes */
const SNOUT=[[0,28.5,24.2,20],[10,30.6,24.6,18],[30,28.6,22,16.2],[48,24.6,18.6,15],[60,20.6,15.4,14.4],[72,15.6,10.4,11],[80,9.5,4,8],[86,1,.5,3]];
const snout=(t,o)=>{let i=1;while(i<SNOUT.length-1&&SNOUT[i][0]<t)i++;const a=SNOUT[i-1],b=SNOUT[i],u=clamp((t-a[0])/(b[0]-a[0]));for(let k=1;k<4;k++)o[k-1]=lerp(a[k],b[k],u);return o},sno=[0,0,0];
const Mine={free:false,get on(){return Worm.active},get pos(){return Worm.pos},len:LEN,r:s=>bodyR(s),raw:(s,o)=>Worm.at(s,o),frame:(s,F)=>Worm.frame(s,F)};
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
      if(cl<CLASH.min||G.t<this.mine||G.st<CLASH.grace||Rd.bail>0)continue;const k=clamp((cl-CLASH.min)/120),head=c.s<34,x=(p.x+c.x)/2,z=(p.z+c.z)/2,side=sign(nx*cos(w)-nz*sin(w))||1;this.hurt(k,head?CLASH.head:CLASH.rammer,this.mass(m.len,Song.m.len));Rd.yv+=side*(.25+.5*k);this.show(x,z,k);Snd.hurt(.7+.4*k);Snd.roar(.9);lore(head?'Head to head. Neither of them will forget it.':'You drove it into the other one. That hurt both, and that one more.',3);if(m.duet)Duet.struck(k);const o=this.owner(m);if(o)Net.ev({t:'ram',to:o.id,k,h:head?1:0,l:Song.m.len,x,z,nx:-nx,nz:-nz})}return w},
  owner(m){let r=null;Net.each(p=>{if(p.worm?.m===m)r=p});return r},
  /* somebody else's blow, sent by the one who struck it */
  told(m,p){if(![m.k,m.l,m.x,m.z,m.nx,m.nz].every(Number.isFinite))return;const k=clamp(m.k);this.show(m.x,m.z,k);if(m.to!==Net.id)return;
    if(G.state==='ride'){if(G.t<this.mine||G.st<CLASH.grace||Rd.bail>0)return;this.hurt(k,m.h?CLASH.head:CLASH.flank,this.mass(clamp(m.l,400,1080),Song.m.len));const w=Worm.yaw;Rd.yv+=sign(m.nx*cos(w)-m.nz*sin(w))*(.35+.6*k);Snd.hurt(1.1);lore(`${p.name} rammed you.`,3)}
    else if(G.state==='walk'&&Worm.active&&!G.leaving&&['far','charge','ring'].includes(Brain.mode)){Brain.mode='lose';Brain.grip=0;G.noise=0;G.grace=5;lore(`${p.name} drove it off you.`,4)}},
  /* Nobody gets to see the inside of one. `inside` says how deep a point is in murrow m and which way is out */
  F:{P:V(),T:V(),S:V(),N:V()},v:V(),at:V(),
  inside(m,p,pad){const F=this.F,v=this.v;if(m.free||!m.on||hypot(m.pos.x-p.x,m.pos.z-p.z)>m.len+80)return null;const c=this.near(m,p.x,p.z,18);if(!c||c.d>BR*1.3+pad+14&&(c.s>0||c.d>120+pad))return null;let s=c.s<=140?c.s:140+(c.s-140)*(LEN-140)/(m.len-140),t=0;for(let i=0;i<3;i++){m.frame(s,F);v.copy(p).sub(F.P);t=v.dot(F.T);if(abs(t)<.5)break;const n=clamp(s-t*(s<140?1:(LEN-140)/(m.len-140)),0,LEN);if(n===s)break;s=n}
    const head=s<1&&t>0;if(t>(head?86+pad:3)||t<-3)return null;const r=m.r(s),x=v.dot(F.S),y=v.dot(F.N);if(head)snout(t,sno);const A=(head?sno[0]:r*1.06)+pad,B=(head?y<0?sno[2]:sno[1]:r*.94)+pad,q=hypot(x/A,y/B);return q<1&&A>.5?{x,y,q,A,B,F,m}:null},
  /* the eye is moved straight out through the skin */
  eye(p,own){for(let n=0;n<2;n++){let hit=false;for(let j=own?-1:0;j<Herd.all.length;j++){const m=j<0?Mine:Herd.all[j],i=this.inside(m,p,1.3);if(!i)continue;hit=true;const l=hypot(i.x,i.y)||1,ux=i.x/l,uy=i.y||i.x?i.y/l:1,k=1/hypot(ux/i.A,uy/i.B)-l+.02;p.addScaledVector(i.F.S,ux*k).addScaledVector(i.F.N,uy*k)}if(!hit)return}},
  /* boots are pushed out along the ground, sideways off its back if they come down on top */
  solid(p,walk){const own=Worm.active&&(walk?G.leaving:G.knock||G.st>.2&&!Whole.m);for(let n=own?-1:0;n<Herd.all.length;n++){const m=n<0?Mine:Herd.all[n];if(walk&&(P.rock&&P.cave>.3))return;const i=this.inside(m,p,n<0&&!walk&&!G.knock?.05:.7);if(!i)continue;const y=clamp(i.y/i.B,-.98,.98);if(!walk&&y>.35){const k=i.B*sqrt(max(0,1-(i.x/i.A)**2))-i.y;p.addScaledVector(i.F.N,k);continue}const k=i.A*sqrt(1-y*y)-abs(i.x),s=i.x<0?-1:1,h=hypot(i.F.S.x,i.F.S.z)||1;p.x+=i.F.S.x/h*s*k;p.z+=i.F.S.z/h*s*k}},
  /* on foot, under somebody's murrow */
  foot(){const s0=G.state;if(!['walk','tap','approach'].includes(s0)||s0==='tap'&&Tap.mad||G.t<this.ft||s0==='walk'&&G.grace>0||P.rock||Boost.alt>BR*1.4||P.cave>.3||(this.ct=(this.ct+1)%3))return;for(const m of Herd.all){if(m.free||!m.on||m.mark<.3||m.spd<15||Pass.want>=0&&Net.peers.get(Pass.want)?.worm?.m===m||hypot(m.pos.x-P.pos.x,m.pos.z-P.pos.z)>m.len+100)continue;const c=this.near(m,P.pos.x,P.pos.z,14);if(!c)continue;this.at.copy(P.pos).y+=1;if((c.d>BR*1.06+2.5||c.y+BR<dune(c.x,c.z)+4)&&!this.inside(m,this.at,1.2))continue;this.ft=G.t+CLASH.foot;const sd=(P.pos.x-c.x)*cos(c.w)-(P.pos.z-c.z)*sin(c.w)<0?-1:1;const miss=s0==='approach';Tap.one=0;U.uCym.value.z=0;knock(`${m.who||'A murrow'} ran you down. You are barely alive.`,cos(c.w)*sd+sin(c.w)*.9,-sin(c.w)*sd+cos(c.w)*.9,BR+48,true,.5);Health.v=min(Health.v,CLASH.left);Ap.miss=miss;struck(c.w,sd);Rag.start(9,sin(c.w),cos(c.w));Snd.fall(1.6);return}}};
