'use strict';
/* ───────────── pointing, waving, racing ───────────── */
/* a mark on the world, seen by everyone: a thin thread of light and a name on the compass. It stays until you press
   again or walk up to it. Holding the button marks the murrow's whole ground instead (`Homes` in song.js) */
const Pings={all:[],t:0,geo:new THREE.CylinderGeometry(.5,.5,1,6,1,true).translate(0,.5,0),
  drop(id){this.all=this.all.filter(p=>{if(p.id===id){scene.remove(p.o);p.o.material.dispose()}return p.id!==id})},
  press(){this.h=0;this.down=true},
  /* yours is already out there: take it back */
  tap(){const n=this.all.length;this.drop(Net.id);if(this.all.length<n){Net.ev({t:'unping'});lore('Mark taken back.',2)}else this.here()},
  add(id,name,x,y,z){this.drop(id);const o=new THREE.Mesh(this.geo,new THREE.MeshBasicMaterial({color:0x7ff0dc,transparent:true,opacity:.5,depthWrite:false,fog:false,side:THREE.DoubleSide}));o.position.set(x,y-1,z);o.frustumCulled=false;scene.add(o);this.all.push({id,name,x,z,o,t:900,a:0});Snd.mark(hypot(x-P.pos.x,z-P.pos.z));Vib.theirs(.3)},
  /* where you are looking: the first sand or stone along the view */
  here(){if(this.t>G.t)return;this.t=G.t+.8;const c=camera.position,d=camera.getWorldDirection(V());for(let t=8;t<1600;t*=1.035){const x=c.x+d.x*t,y=c.y+d.y*t,z=c.z+d.z*t;if(y<groundH(x,z)||Rock.hit(x,z,4)&&Rock.d(x,Rock.hy(x,z,y),z)>0){this.add(Net.id,'You',x,y,z);Net.ev({t:'ping',x,y,z});return}}},
  tick(dt){if(this.down){this.h+=dt;if(this.h>.5){this.down=false;Homes.flip()}else if(!keys.KeyG){this.down=false;this.tap()}}
    for(const p of this.all){p.t-=dt;p.a+=dt;if(p.id===Net.id&&p.a>2&&hypot(p.x-P.pos.x,p.z-P.pos.z)<9){p.t=0;Net.ev({t:'unping'})}const d=hypot(p.x-camera.position.x,p.z-camera.position.z),w=max(.05,d*.0016);p.o.scale.set(w,30+d*.12,w);p.o.material.opacity=clamp(p.t)*lerp(.5,.17,ss(8,12,p.a))*(.8+.2*sin(G.t*4));if(p.t<=0){scene.remove(p.o);p.o.material.dispose()}}this.all=this.all.filter(p=>p.t>0)}};
/* the first over six gates. Anyone riding within RACE.near joins; the course is raised two gates ahead of the leader */
const RACE={gates:6,near:1600,go:3};
const Race={on:false,c:[],n:0,t:0,own:9,place:0,
  others(){let n=0;Net.each(p=>{if(p.state==='ride'&&hypot(p.pos.x-P.pos.x,p.pos.z-P.pos.z)<RACE.near)n++});return n},
  call(){if(!Net.on||this.on||G.state!=='ride'||Rd.bail>0)return;if(!this.others()){lore('Nobody close enough to race.',2);return}const g=gates.map(k=>({x:k.x,z:k.z,w:k.w}));Net.ev({t:'race',x:P.pos.x,z:P.pos.z,g});this.begin(g)},
  asked(m,p){if(this.on||G.state!=='ride'||Rd.bail>0||!Array.isArray(m.g)||m.g.length!==2||!m.g.every(this.fine)||hypot(m.x-P.pos.x,m.z-P.pos.z)>RACE.near)return;lore(`${p.name} wants a race.`,2);this.begin(m.g)},
  fine:g=>g&&[g.x,g.z,g.w].every(Number.isFinite)&&abs(g.x)<1e6&&abs(g.z)<1e6,
  begin(g){this.on=true;this.c=g.map(q=>({...q,by:-1}));this.n=0;this.t=0;this.place=1;this.hit=0;this.show();lore(`Race. ${RACE.gates} gates, and the first through wins.`,4);Snd.roar(.6)},
  show(){for(let i=0;i<2;i++){const c=this.c[this.n+i];if(c)setGate(gates[i],c.x,c.z,c.w);else gates[i].g.visible=false}},
  /* you reached a gate, or missed it. True when the race has dealt with it */
  gate(ok){if(ok){this.hit++;Rd.temper=min(100,Rd.temper+Song.gate());Snd.gate(this.hit);G.shake=max(G.shake,.5)}else{Rd.sp*=.8;Rd.temper-=5;lore('Missed it. That costs you speed.',2)}
    this.n++;if(this.n>=RACE.gates){const t=this.t;Net.ev({t:'rf',s:t,h:this.hit});lore(`${this.place===1?'You are through first':`Through, number ${this.place}`}. ${t.toFixed(1)} s, ${this.hit} of ${RACE.gates} gates.`,6);this.stop();return true}
    const i=this.n+1;if(i<RACE.gates&&!this.c[i]){const l=this.c[i-1]||{x:P.pos.x,z:P.pos.z,w:Worm.yaw},k={g:new THREE.Group};nextGate(k,l.x,l.z,l.w,RIDE.gate);this.c[i]={x:k.x,z:k.z,w:k.w,by:Net.id};Net.ev({t:'rg',i,x:k.x,z:k.z,w:k.w})}this.show();return true},
  got(m,p){if(!this.on||!this.fine(m)||!(m.i>=0&&m.i<RACE.gates))return;const c=this.c[m.i];/* two riders raised the same gate at once: the lower seat's stands */if(c&&c.by>=0&&c.by<p.id||c&&c.by<0)return;this.c[m.i]={x:m.x,z:m.z,w:m.w,by:p.id};if(m.i<=this.n+1)this.show()},
  done(name,m){if(!this.on)return;this.place++;if(this.place===2)lore(`${name} is through first.`,4)},
  stop(){if(!this.on)return;this.on=false;if(G.state==='ride'){const p=Worm.pos;nextGate(gates[0],p.x,p.z,Worm.yaw,RIDE.gate);nextGate(gates[1],gates[0].x,gates[0].z,gates[0].w,RIDE.gate)}},
  tick(dt){if(!this.on)return;this.t+=dt;if(G.state!=='ride'||this.t>150){this.on=false}}};
const Social={
  /* true when the press was one of these */
  key(c){if(c==='KeyT')Wheel.open();else if(c==='KeyG')Pings.press();else if(c==='KeyV')Voice.flip();else if(c==='KeyH')Haul.key();else if(/^Digit[1-8]$/.test(c))Emote.start(+c[5]-1);else if(c==='KeyR'&&G.state==='ride')Race.call();else return false;return true},
  tick(dt){Pings.tick(dt);Wheel.tick(dt);Emote.tick(dt);Race.tick(dt);Haul.tick(dt);if(Net.on&&(this.pt=(this.pt||0)-dt)<=0){this.pt=2;const id=Net.lead?[...Net.peers.keys()][0]:Net.host;if(id!=null&&id>=0)Net.ev({t:'pi',s:performance.now()},id);else Net.ms=null}},
  marks(){const o=[];if(Net.on)Net.each(p=>{if(p.state!=='dead'&&!(G.state==='pass'&&Pass.id===p.id))o.push([p.name,atan2(p.pos.x-P.pos.x,p.pos.z-P.pos.z)])});for(const p of Pings.all)o.push([`${p.name==='You'?'Mark':p.name+' marks'}, ${floor(hypot(p.x-P.pos.x,p.z-P.pos.z))} m`,atan2(p.x-P.pos.x,p.z-P.pos.z)]);return o}};
