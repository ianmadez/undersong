'use strict';
/* ───────────── one desert for everybody ─────────────
   The land is the same on every machine because it is worked out from numbers. What has to be shared is what
   changes: the clock and the storms (the host's), the Flicker (whoever flew it last), crystals taken (the room
   remembers the day), broken bones, and murrows that follow the loudest drum. */
const World={ship:-1,guest:false,at:null,t:0,lt:0,lp:V(),lc:new Map,q:[],ph:'',
  enter(){this.ship=Net.host;Storm.skip=false;this.at=null;this.ph='';const S=Flicker;if(Net.mine){/* a room opened again goes on from the hour it was left at */const d=Net.facts.day;if(Array.isArray(d)&&d.every(Number.isFinite)&&G.state==='title'){const n=max(0,floor(d[0])),t=clamp(d[1],0,.9999);this.shift(n+t-Day.n-Day.t);Day.n=n;Day.t=t;Song.save();Lode.save()}/* the crystals you found alone are gone here too */this.q=[...Lode.taken].filter(([k])=>!(('c:'+k)in Net.facts))}else{this.guest=true;S.mine=false;Lode.taken=new Map}for(const k in Net.facts)if(k.startsWith('c:')){const q=k.slice(2),v=Net.facts[k];Lode.gone(q,v);/* a room from before they grew back gets its dates now */if(Net.mine&&!Array.isArray(v))this.q.push([q,Lode.taken.get(q)])}Lode.fitAll()},
  alone(){const S=Flicker;if(this.ship!==Net.id&&S.mode!=='park')this.stray();this.ship=-1;if(G.state==='pass')Pass.jump(false);Race.stop()},
  stray(){const S=Flicker;S.mode='away';S.t=0;S.wait=25;S.home=null;S.mine=false;S.root.visible=false},
  crowned(){lore('The host has gone. You keep the time now.',4);this.t=0},
  out(id){if(this.ship===id){this.ship=Net.host;if(this.ship===Net.id&&Flicker.mode!=='park')this.stray()}},
  brief(id){this.tell(id);Net.ev({t:'ship',id:this.ship},id);Net.ev({t:'hull',v:Math.round(Flicker.hp)},id);Net.ev({t:'at',x:P.pos.x,z:P.pos.z},id)},
  tell(to=255){const s=Storm;Net.ev({t:'w',n:Day.n,d:Day.t,c:Cold.on?1:0,s:s.on?{p:s.phase,d:s.d,t:s.t,l:s.dur}:0},to)},
  tick(dt){if(Net.lead){if((this.kt=(this.kt||0)-dt)<=0){this.kt=20;Net.fact('day',[Day.n,Math.round(Day.t*1e4)/1e4])}const p=Storm.on?Storm.phase:'';if((this.t-=dt)<=0||p!==this.ph){this.t=4;this.ph=p;this.tell()}}for(let i=0;i<3&&this.q.length;i++){const[k,t]=this.q.pop();Net.fact('c:'+k,[Math.round(t*100)/100])}for(const[k,v]of this.lc)if(v.t<G.t)this.lc.delete(k)},
  fact(k,v){if(typeof k!=='string')return;Net.facts[k]=v;if(k.startsWith('c:'))Lode.gone(k.slice(2),v,true)},
  /* ── the ship: one machine flies it, the rest copy ── */
  claim(){if(Net.on&&this.ship!==Net.id){this.ship=Net.id;Net.ev({t:'ship',id:Net.id})}},
  puppet(dt){if(!Net.on||this.ship===Net.id)return false;const S=Flicker,p=Net.peers.get(this.ship),s=p?.live&&p.ship;S.mine=false;if(!s){S.root.visible=false;if(S.mode!=='away')S.mode='away';return true}const v=p.v,o=s.o,d=S.pos.distanceTo(P.pos);S.root.visible=true;S.mode=s.mode==='pilot'?'taken':s.mode;S.pos.set(v[o],v[o+1],v[o+2]);S.q.set(v[o+3],v[o+4],v[o+5],v[o+6]);S.fuel=v[o+8];/* 255: whoever is flying it is hammering a cliff */S.pk=S.mode==='taken'&&v[o+9]>250;S.psp=S.pk?30:v[o+9];S.rock=false;
    if((S.mode==='prospect'||S.mode==='drum'||S.pk)&&(S.cl-=dt)<=0){S.cl=S.pk?1.7:3.6;S.drum=1;Snd.hammer(d,-sin(atan2(S.pos.x-P.pos.x,S.pos.z-P.pos.z)-G.cy),S.mode==='drum'?0:1)}S.show(dt,d,S.mode!=='park'&&S.mode!=='drum');return true},
  /* ── murrows ── */
  /* one murrow cannot answer two drums. If this one is taken, the nearest neighbour comes over the border */
  free(m){const held=new Set;Net.each(p=>{if(p.worm)held.add(p.worm.k)});if(!held.has(m.k))return m;const[i,j]=m.k.split(',').map(Number);let b=null,bd=1e9;for(let a=-2;a<3;a++)for(let c=-2;c<3;c++){const o=Song.who(i+a,j+c),d=hypot(o.x-P.pos.x,o.z-P.pos.z);if(!held.has(o.k)&&d<bd){bd=d;b=o}}if(!b)return m;lore(`${m.name} is taken. ${b.name} has come over the border to answer you.`,5);return b},
  /* somebody else is drumming: it turns to them for a while, and after three strikes it is theirs */
  heard(n,dt){if(this.lt>0){this.lt-=dt;return max(n,62)}return n},
  /* passengers are weight, and a hummed song is comfort. It counts for most on the long hauls: with the next gate far off, the
     first voice nearly halves what the murrow loses, and more voices add less and less. Nothing in the game says so. It is there to be found */
  load(){let k=1,n=0;if(Net.on)Net.each(p=>{if(p.state==='pass'&&p.passOf===Net.id&&p.slot<9){k+=p.noise?-.13:.09;if(p.noise)n++}});if(!n)return max(.6,k);const g=gates[0],far=Tide.on?1:ss(350,1000,hypot(g.x-Worm.pos.x,g.z-Worm.pos.z));return max(lerp(.6,.35,far),k-far*.42*(1-Math.pow(.5,n)))},
  /* set a newcomer down near the others, on open sand */
  arrive(a){if(!a||!Number.isFinite(a.x)||!Number.isFinite(a.z)||abs(a.x)>1e6||abs(a.z)>1e6)return;P.pos.set(a.x,0,a.z);updateFeatures(P.pos);let x=a.x,z=a.z;for(let r=5;r<700;r+=6){const g=r*2.4+Net.id;x=a.x+cos(g)*r;z=a.z+sin(g)*r;if(!Rock.hit(x,z,8)&&!hitFeature(x,z,10))break}P.pos.set(x,dune(x,z),z);P.yaw=G.cy=atan2(a.x-x,a.z-z);Worm.hide();Brain.reset();camCut=true;Song.here=null;Song.tick(0);if(Song.here)Region.show(Song.here,2)},
  shift(d){for(const k in Song.known)Song.known[k].t+=d;Storm.next+=d;Lode.shift(d)}};
Object.assign(Net.hear,{
  /* somebody is listening at a needle: its ring i turns for you too */
  ring(m){const v=typeof m.k==='string'&&feats.get(m.k);if(v&&v.rings&&v.rings[m.i]&&Number.isFinite(m.b))Needle.point(v,m.i,m.b)},
  me(m,p){p.dress(m)},
  at(m){World.at=m;World.wait?.(m)},
  w(m,p){if(p.id!==Net.host||![m.n,m.d].every(Number.isFinite))return;const a=max(0,floor(m.n)),b=clamp(m.d,0,.9999),df=a+b-Day.n-Day.t;if(abs(df)>.01){World.shift(df);Day.n=a;Day.t=b;Song.save();Lode.save()}else if(abs(df)>.0008){const v=Day.n+Day.t+df*.4;Day.n=floor(v);Day.t=v-Day.n}
    if(!!m.c!==Cold.on&&G.state!=='title')Cold.set(!!m.c);const s=m.s,S=Storm;if(!s){S.skip=false;if(S.on)S.phase='pass';return}if(![s.d,s.t,s.l].every(Number.isFinite))return;if(!S.on){if(S.skip||s.p==='pass'||G.state==='title')return;S.start()}if(s.p==='pass'){S.phase='pass';return}if(s.p==='calm'&&S.phase==='calm'){if(abs(S.d-s.d)>70)S.d=max(1,s.d)}S.dur=s.l;if(S.phase==='storm')S.t=max(S.t,s.t)},
  ship(m,p){const id=m.id|0;if(G.state==='fly'&&World.ship===Net.id&&id!==Net.id){/* two hands on one door: the lower seat keeps it */if(id<Net.id){Fly.out();lore(`${p.name} got to the ship first.`,3)}else{Net.ev({t:'ship',id:Net.id});return}}World.ship=id},
  /* the ship's hull, and the end of it */
  hull(m){if(Number.isFinite(m.v))Flicker.hp=clamp(m.v,0,100)},
  blow(m,p){if(![m.x,m.y,m.z].every(Number.isFinite))return;const on=G.state==='pass'&&Pass.slot===9&&Pass.id===p.id;if(on){P.pos.set(m.x,m.y,m.z);P.vis=true}Flicker.blow(m.x,m.y,m.z);if(on)knock(`${p.name} flew it into one thing too many.`,1,.4,40,true)},
  bones(m){if([m.x,m.y,m.z,m.w,m.s].every(Number.isFinite)){const n=Bones.hit(m.x,m.y,m.z,BR,m.w,min(160,m.s));if(n&&hypot(m.x-P.pos.x,m.z-P.pos.z)<700)Snd.bones(min(n,5))}},
  /* every strike of a friend's calling, to see and to feel. Only an open thump turns a murrow's head */
  beat(m){if([m.x,m.z,m.k].every(Number.isFinite)){Thump.seen(m.x,m.z,clamp(m.k,.2,1));const d=hypot(m.x-P.pos.x,m.z-P.pos.z);if(d<260)Snd.far0?.(d)}},
  thump(m,p){if(![m.x,m.z].every(Number.isFinite))return;Thump.seen(m.x,m.z,1);const d=hypot(m.x-P.pos.x,m.z-P.pos.z);if(d<260)Snd.far0?.(d);if(G.state!=='walk'||!Worm.active||G.leaving||d>650||!['far','charge','ring'].includes(Brain.mode))return;World.lt=5;World.lp.set(m.x,dune(m.x,m.z),m.z);Brain.grip*=.7;const c=World.lc.get(p.id)||{n:0,t:0};c.n++;c.t=G.t+9;World.lc.set(p.id,c);if(c.n===1)lore(`${p.name} is drumming. The murrow has turned that way.`,3);if(c.n>=3){World.lc.delete(p.id);const w=Worm;Net.ev({t:'give',k:Song.m.k,x:w.pos.x,y:w.pos.y,z:w.pos.z,w:w.yaw},p.id)}},
  give(m,p){if(!/^-?\d+,-?\d+$/.test(m.k)||![m.x,m.y,m.z,m.w].every(Number.isFinite)||Worm.active||G.state!=='walk'||hypot(m.x-P.pos.x,m.z-P.pos.z)>1500)return;const[i,j]=m.k.split(',').map(Number);Song.pick(Song.who(i,j),true);Brain.reset();Worm.place(m.x,m.y,m.z,m.w,fwd(m.w),true);Worm.mark=.3;Brain.mode='charge';Brain.heard.copy(P.pos);G.noise=max(G.noise,60);G.grace=0;lore(`${Song.m.name} has left ${p.name}. It wants you now.`,4);Net.ev({t:'took',k:m.k},p.id)},
  took(m,p){if(!Worm.active||Song.m?.k!==m.k||G.state!=='walk')return;Worm.hide();Brain.reset();World.lt=0;G.noise=min(G.noise,15);G.grace=3;lore(`${p.name} has drawn it off you.`,4)},
  scan(m,p){Tide.heard(m,p)},
  gulp(m,p){Gulp.told(m,p)},
  whole(m,p){if(/^-?\d{1,4},-?\d{1,4}$/.test(m.k)&&!Whole.m)lore(`${p.name} has the whole of ${Song.who(...m.k.split(',').map(Number)).name}'s song.`,4)},
  gate(m,p){if(G.state==='pass'&&Pass.id===p.id&&Pass.slot<9){Song.gate(true);Snd.gate(2)}},
  want(m,p){if(['tap','approach','mount','ride'].includes(G.state))lore(`${p.name} wants on. ${G.state==='ride'?'Pass close and they will climb up.':'They will climb up behind you.'}`,5)},
  off(m,p){if(G.state==='pass'&&Pass.id===p.id){if(m.ok)Pass.jump(true);else knock(`It threw ${p.name}, and you with them.`,fr.S.x,fr.S.z,60)}},
  ram(m,p){Clash.told(m,p)},unping(m,p){Pings.drop(p.id)},ping(m,p){if([m.x,m.y,m.z].every(Number.isFinite)&&abs(m.y)<4000)Pings.add(p.id,p.name,m.x,m.y,m.z)},
  rtc(m,p){Voice.signal(m,p.id)},race(m,p){Race.asked(m,p)},rg(m,p){Race.got(m,p)},rf(m,p){Race.done(p.name,m)},
  pi(m,p){Net.ev({t:'po',s:m.s},p.id)},po(m){const v=performance.now()-m.s;if(v>=0&&v<9999)Net.ms=Net.ms==null?v:Net.ms+(v-Net.ms)*.4}});
