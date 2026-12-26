'use strict';
/* ───────────── over another murrow ─────────────
   Once a murrow has taught you nine tenths of its song it will leave the ground for you. With another one near enough to
   cross, Space sends yours up out of the sand, over its back and down on the other side, and time drags at the top.
   The place where the two paths cross is worked out before it jumps, so it clears whatever it goes over. The rest of its
   body follows the head along the same arc */
const VAULT={need:.9,/* seconds to the crossing, at your speed */near:1.0,far:2.9,clear:15,slow:.30,from:.26,to:.70,rest:5,back:8,/* how far out the camera stands */wide:168};
const Vault={on:false,m:null,k:0,u:0,s:0,wait:0,ht:0,got:null,told:false,X:V(),A:V(),L:1,H:0,yb:0,cs:1,mid:V(),
  /* counted the way the journal shows it, and rounded up to a whole verse */knows(m=Song.m){return!!m&&floor(Song.verses(m)+.05)>=ceil(m.full*VAULT.need)},
  /* the easiest line over somebody's back from here: the least turn, then the best run-up */
  find(){const p=Worm.pos,v=max(Rd.sp,RIDE.cruise*.9);let b=null,bs=1e9;for(const m of Herd.all){if(m.free||!m.on||m.mark<.4||m.sink>4||hypot(m.pos.x-p.x,m.pos.z-p.z)>m.len+420)continue;
      /* where it has been and where it is about to go */const T=[],c={},sx=sin(m.yaw),cz=cos(m.yaw);for(let a=-420;a<m.len*.72;a+=20)if(a<0)T.push([m.pos.x-sx*a,m.pos.y,m.pos.z-cz*a,a]);else{m.raw(a,c);T.push([c.x,c.y,c.z,a])}
      for(const q of[0,.2,-.2,.4,-.4,.62,-.62,.85,-.85,1.08,-1.08]){const w=Worm.yaw+q,dx=sin(w),dz=cos(w);for(let i=1;i<T.length;i++){const A=T[i-1],B=T[i],ex=B[0]-A[0],ez=B[2]-A[2],D=dx*ez-dz*ex;if(abs(D)<4)continue;const ax=A[0]-p.x,az=A[2]-p.z,d=(ax*ez-az*ex)/D,t=(ax*dz-az*dx)/D;if(d<0||t<0||t>1)continue;const tt=d/v,arc=lerp(A[3],B[3],t)+m.spd*tt;/* is it there when you are? */
          if(tt<VAULT.near||tt>VAULT.far||arc<14||arc>m.len*.72)continue;/* you have to start and land clear of it */if(d*abs(D)/hypot(ex,ez)<2*BR+10)continue;const sc=abs(q)*1.5+abs(tt-1.8)*.5;if(sc<bs&&this.open(p,w,d*2)){bs=sc;b={m,d,x:p.x+dx*d,z:p.z+dz*d,y:max(lerp(A[1],B[1],t),dune(p.x+dx*d,p.z+dz*d)-6)}}}}}return b},
  open(p,w,L){for(let t=60;t<=L+80;t+=50)if(Reef.at(p.x+sin(w)*t,p.z+cos(w)*t,BR+6))return false;return true},
  ready(){return G.state==='ride'&&!this.on&&this.wait<=0&&G.st>4&&!(Rd.bail>0)&&this.knows()},
  hint(){return this.got&&this.ready()?`{vault} to jump ${this.got.m.who?this.got.m.who+(this.got.m.duet?'':"'s murrow"):'it'}`:''},
  key(){if(this.on)return;if(!this.knows()){lore(`It won\'t jump for you yet. Learn ${ceil(Song.m.full*VAULT.need)} of its ${Song.m.full} verses.`,3.5);return}if(!this.ready())return;const g=this.find();if(!g){lore('There\'s no murrow close enough to jump over.',2.5);return}
    const p=Worm.pos;Object.assign(this,{on:true,m:g.m,u:0,s:0,L:g.d*2,yb:p.y});this.A.copy(p);this.X.set(g.x,g.y,g.z);const ex=lerp(p.x,g.x,2),ez=lerp(p.z,g.z,2);this.ye=dune(ex,ez)+2;this.H=max(46,g.y+2*BR+VAULT.clear-(this.yb+this.ye)/2);
    /* the camera goes to the side the light falls on */{const a=atan2(g.x-p.x,g.z-p.z),at=q=>[g.x+cos(a)*q*VAULT.wide,g.z-sin(a)*q*VAULT.wide];this.cs=-sunSide(a);if(hitFeature(...at(this.cs),20))this.cs*=-1}Rd.streak=max(0,Rd.streak);Rd.sp=max(Rd.sp,RIDE.cruise*.9);Snd.surge();Snd.strain();Snd.roar(1.1);crater(p.x+sin(Worm.yaw)*20,p.z+cos(Worm.yaw)*20,.8);Worm.open=.6},
  /* the head's way through the air. Gives the new heading, and the height goes in `y` */
  y:0,fly(w,d,dt){this.s+=d;const u=this.u=min(1,this.s/this.L),p=Worm.pos,q=sin(PI*u);if(u<.34){const a=atan2(this.X.x-p.x,this.X.z-p.z);w+=clamp(atan2(sin(a-w),cos(a-w)),-1.5*dt,1.5*dt)}this.y=lerp(this.yb,this.ye,u)+this.H*q*q;Worm.open=damp(Worm.open,u<.6?.5:.05,2.5,dt);
    G.slowT=u>VAULT.from&&u<VAULT.to?VAULT.slow:1;if(u>.08)shed(dt*.9);if(u>=1)this.land();return w},
  land(){const m=this.m,p=Worm.pos;this.stop();this.wait=VAULT.rest;crater(p.x,p.z,1.05);Snd.crash();Rd.temper=min(100,Rd.temper+VAULT.back);lore('You jumped right over it.',3);if(m?.duet&&Duet.on){/* you are on its other side now, and it has had a fright */Duet.side*=-1;Duet.ph='swim';Duet.t=rnd(...DUET.every)+3;Duet.beat++;if(Duet.beat>=2)lore(`You jumped right over it. ${Duet.of?.name||'It'} is leaving you alone now.`,4)}},
  stop(){if(this.on)G.slowT=1;this.on=false;this.m=null;this.got=null},
  tick(dt,rdt){if(this.on&&G.state!=='ride')this.stop();this.wait=max(0,this.wait-dt);this.k=damp(this.k,this.on&&this.u>.05&&this.u<.90?1:0,this.on?2.6:2.0,rdt);if(G.state!=='ride'){this.got=null;return}
    if((this.ht-=dt)<=0){this.ht=.25;this.got=this.ready()?this.find():null;if(!this.told&&this.ready()&&loreT<=0){this.told=true;lore(`${Song.m.name} can jump now. Ride close to another murrow and press {vault}.`,6)}}},
  /* out to one side of the crossing and low, so the whole arc stands against the sky with the other one under it. It holds still
     while you go by, and swings back in behind you as you come down */
  cam(o,l){const k=this.k;if(k<.002)return;const X=this.X,a=atan2(X.x-this.A.x,X.z-this.A.z),q=this.cs*VAULT.wide,s=sin(a),c=cos(a),x=X.x+c*q+s*34,z=X.z-s*q+c*34,y=dune(x,z)+13,e=ss(0,1,k);hp.set(x,y,z).sub(P.pos);o.lerp(hp,e);/* out and round, not past its teeth */{const g=sin(PI*e)*52*this.cs;o.x+=c*g;o.z-=s*g;o.y+=sin(PI*e)*8}/* between you and the crossing */hp.set(X.x,X.y+BR*1.5,X.z).sub(P.pos).multiplyScalar(.5);l.lerp(hp,e)}};
