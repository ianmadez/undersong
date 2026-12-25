'use strict';
/* ───────────── riding behind somebody ─────────────
   One person steers. Up to six more can throw a line and climb on behind, and one can sit in the Flicker's second
   seat (slot 9). Passengers weigh on the murrow's patience; a passenger who hums ({S}) gives back more than they cost.
   Verses are shared: each keeps what they carry if they get off in time. */
/* `apart` is how far you must be from a friend who has started calling before you can call one of your own */
const PASS={apart:200,reach:110,near:350,call:60,seats:6,time:1.5};
const Pass={id:-1,slot:0,u:0,m:null,a:V(),hum:false,ft:0,fd:null,
  mount(id){return id===Net.id?Worm:Net.peers.get(id)?.worm?.m||null},
  name(){return Net.peers.get(this.id)?.name||''},
  taken(id,n){let t=false;Net.each(p=>{if(p.state==='pass'&&p.passOf===id&&(p.slot%100)===n)t=true});return t},
  /* what could you climb onto from here */
  find(){if(!Net.on||Sink.stuck||P.cave>.3)return null;if(G.t<this.ft)return this.fd;this.ft=G.t+.1;let b=null,bd=PASS.reach;const c={};Net.each(p=>{if(p.state==='fly'&&p.ship){const o=p.ship.o,d=hypot(p.v[o]-P.pos.x,p.v[o+2]-P.pos.z);if(d<14&&abs(p.v[o+1]-P.pos.y)<17&&!this.taken(p.id,9)){bd=0;b={p,slot:9}}return}
      const m=p.worm?.m;if(!m||!m.on||p.state!=='ride'&&p.state!=='mount')return;for(let s=16;s<340;s+=22){m.at(s,c);const d=hypot(c.x-P.pos.x,c.z-P.pos.z);if(d<bd&&c.y+BR>dune(c.x,c.z)+3){let n=1;while(n<=PASS.seats&&this.taken(p.id,n))n++;if(n<=PASS.seats){bd=d;b={p,slot:n}}}}});return this.fd=b},
  hint(){const f=this.find();if(f)return f.slot===9?`Press {E} to climb in with ${f.p.name}`:`Press {E} to throw a line to ${f.p.name}`;if(this.want>=0){const p=Net.peers.get(this.want);return p?`Your line is ready. You climb on when ${p.name} comes past. {E} to put it away`:''}const p=this.friend();return p?`Press {E} to ride with ${p.name}`:''},
  /* A murrow covers the reach of a line in a second or two, so nobody has to time it: ask early, while a friend is
     calling one or riding one nearby, and the line goes out by itself the moment it can. The rider is told */
  want:-1,wt:0,
  able(p,far=1){const s=p.state,d=hypot(p.pos.x-P.pos.x,p.pos.z-P.pos.z);return(s==='tap'||s==='approach')&&d<PASS.call*far||(s==='ride'||s==='mount')&&d<PASS.near*far},
  /* somebody is already at it here: who, and how many more metres to walk */
  crowd(){let o=null;if(Net.on)Net.each(p=>{if(p.live&&['tap','approach','mount'].includes(p.state)){const d=PASS.apart-hypot(p.pos.x-P.pos.x,p.pos.z-P.pos.z);if(d>0&&(!o||d>o.m))o={p,m:Math.ceil(d/10)*10}}});return o},
  friend(){if(!Net.on||Sink.stuck||P.cave>.3)return null;let b=null,bd=1e9;Net.each(p=>{const d=hypot(p.pos.x-P.pos.x,p.pos.z-P.pos.z);if(d<bd&&this.able(p)){bd=d;b=p}});return b},
  ready(dt){if(this.want<0)return;const p=Net.on&&G.state==='walk'?Net.peers.get(this.want):null;if(p?.live){const f=this.find();if(f&&f.p.id===this.want){this.board();return}if(this.able(p,3)){this.wt=8;return}}if(!p||(this.wt-=dt)<=0){if(p)lore('They have gone. You coil the line up again.',3);this.want=-1}},
  board(){this.ft=0;const f=this.find();if(!f){if(!Net.on)return false;if(this.want>=0){this.want=-1;lore('You coil the line up again.',2);return true}const p=this.friend();if(!p)return false;this.want=p.id;this.wt=8;Net.ev({t:'want'},p.id);Snd.whoosh();lore(`Line ready. ${p.name} knows you want on.`,3);return true}this.want=-1;this.id=f.p.id;this.slot=f.slot;this.u=0;this.hum=false;this.a.copy(P.pos);if(Worm.active)Worm.hide();G.leaving=false;Brain.reset();Sink.v=0;Sink.stuck=false;Boost.reset();G.noise=0;U.uL.value.w=0;Rid.reset();Object.assign(Rd,{lean:0,push:0,yv:0,temper:100,bail:0,dist:0,sp:0});Song.pend=Song.got=0;P.air=true;setState('pass');if(f.slot<9){const w=f.p.worm;if(w.k){const[i,j]=w.k.split(',').map(Number);Song.m=Song.who(i,j)}Snd.whoosh();Snd.bite();lore(`Hold on. ${f.p.name} has the lines.`,4)}else{Snd.coil();lore('Second seat. Keep your hands off the walls.',4)}G.cpit=.2;return true},
  /* after everybody has moved: sit down on it */
  seat(){const p=Net.peers.get(this.id);if(!p||!p.live){this.jump(false);return}if(this.slot===9){if(!p.ship){this.jump(false);return}const o=p.ship.o,v=p.v;PM.makeRotationFromQuaternion(Q1.set(v[o+3],v[o+4],v[o+5],v[o+6]));fr.S.setFromMatrixColumn(PM,0);fr.N.setFromMatrixColumn(PM,1);fr.T.setFromMatrixColumn(PM,2);PA.set(v[o],v[o+1],v[o+2]);this.m=null}
    else{const m=p.worm?.m;if(!m||!m.on||p.state!=='ride'&&p.state!=='mount'){this.jump(true);return}this.m=m;seatOn(m,this.slot,fr,PA)}
    const u=ss(0,1,this.u);if(this.u<1){P.pos.lerpVectors(this.a,PA,u);P.pos.y+=sin(u*PI)*9}else P.pos.copy(PA);P.vis=!(this.slot===9&&this.u>=1);P.yaw=atan2(fr.T.x,fr.T.z)},
  jump(ok){if(G.state!=='pass')return;reinsOff();const got=ok?Song.bank():0;Song.pend=0;this.m=null;P.vis=true;setState('leap');P.air=true;Mt.a.copy(P.pos);const s=this.slot%2?1:-1,far=this.slot===9?14:BR+60;let x,z;for(const k of[s,-s]){x=P.pos.x+fr.S.x*k*far;z=P.pos.z+fr.S.z*k*far;if(!hitFeature(x,z,8)&&!Rock.hit(x,z,4))break}Mt.b.set(x,groundH(x,z),z);Snd.whoosh();lore(got?`${got===1?'A verse':got+' verses'} of ${Song.m.name}'s song, second hand and just as good.`:'You are off. Hold {Q} to ride the coil down.',4)}};
Modes.pass=dt=>{const h=!!keys.KeyS&&Pass.slot<9;if(h&&!Pass.hum)lore('You hum along. It likes that.',2);Pass.hum=h;G.noise=h?1:0;if(Pass.u<1){Pass.u=min(1,Pass.u+dt/PASS.time);if(Pass.u>=1){P.air=false;Snd.boot(1);G.shake=max(G.shake,.4)}}
  const p=Net.peers.get(Pass.id),m=p?.worm?.m,sp=Pass.slot===9?(p?.ship?p.v[p.ship.o+9]:0):m?.spd||0;Rd.sp=sp;Rd.dist+=sp*dt;F.speed=clamp((sp-45)/110);F.trem=Pass.slot===9?.12:.3+F.speed*.3;/* look where you like; let go and the view drifts forward again */if(m){const yv=m.yr||0;if(Pass.slot<9)G.cy+=yv*dt}G.lookT+=dt;if(G.lookT>2.5){const d=atan2(sin(P.yaw-G.cy),cos(P.yaw-G.cy));G.cy+=d*(1-exp(-1.2*dt))}
  if(m&&Pass.slot<9&&!Cine.on)plume(dt*.6,F.speed,0,m);obj(Pass.slot===9?`${Pass.name()} is flying`:h?'Humming. It is calmer for it':`Behind ${Pass.name()}`)};
