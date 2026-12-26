'use strict';
/* ───────────── murrows, their ground and their songs ─────────────
   The desert is divided between murrows. Each keeps to its own region for life and sings one song. A verse is a
   piece of that song: you pick one up at a tide-gate, and it is yours if you let go in time. A murrow that hears
   its own verses in your staff takes you for an echo. It is slower to answer your steps and slower to throw you.
   Balance: early verses help most and it never helps by more than the murrow's `most`. Leave a murrow alone and the song
   wears off. Being thrown costs a little. Nothing here ever makes one safe. All tuning is in SONG. */
/* how long a song is, how much of it a ride can carry and what it is worth come from the murrow's size: see `temper` in murrows.js */
const SONG={cell:5000,/* how far past a border you go before the ground counts as the next murrow's: the far side of the tideway */over:62,/* The knell forgets. How long it holds a song (`keep`, days) and how fast it goes after that (`fade`, verses a day) come from the
     murrow, in `temper`. Every time you learn a forgotten song again it is held longer, by this much of the first time, up to `most` times.
     It never stays for good: a master still has songs to go back for */again:.3,most:10,thrown:1,foreign:1.6,tire:.88,back:26,least:4};
const Song={known:{},here:null,m:null,d:1e9,a:0,t:0,pend:0,got:0,say:'',told:{},all:new Map,
  /* the murrow of one cell. Always the same one, worked out from where it lives */
  who(i,j){const k=i+','+j;let m=this.all.get(k);if(m)return m;const o=i===0&&j===0,h=q=>h3(i*3+q,j*5-q,q+7),[x,z]=this.home(i,j);
    m={k,x,z,...temper(profile(k===this.old()?OLD_ONE:NEAR44.get(k)||stranger(i,j)),1-ss(HORNS[0],HORNS[1],hypot(x-Crescida.x,z-Crescida.z)))};this.all.set(k,m);return m},
  home(i,j){const S=SONG.cell,o=i===0&&j===0,h=q=>h3(i*3+q,j*5-q,q+7);return[o?380:(i+(h(1)-.5)*.62)*S,o?-520:(j+(h(2)-.5)*.62)*S]},
  /* the old one has the ground nearest Mons Crescida, and there is only one of it */
  old(){if(this.ok)return this.ok;const S=SONG.cell,a=Math.round(Crescida.x/S),b=Math.round(Crescida.z/S);let bd=1e9;for(let i=a-2;i<=a+2;i++)for(let j=b-2;j<=b+2;j++){const[x,z]=this.home(i,j),d=hypot(x-Crescida.x,z-Crescida.z);if(d<bd){bd=d;this.ok=i+','+j}}return this.ok},
  /* whose ground is this, how far to the nearest border, and which way */
  at(x,z,out){const S=SONG.cell,ci=Math.round(x/S),cj=Math.round(z/S),l=[];for(let i=-2;i<3;i++)for(let j=-2;j<3;j++){const m=this.who(ci+i,cj+j);l.push([hypot(m.x-x,m.z-z),m])}l.sort((a,b)=>a[0]-b[0]);const A=l[0];if(out){out.d=1e9;for(let i=1;i<7;i++){const B=l[i],d=(B[0]**2-A[0]**2)/(2*hypot(B[1].x-A[1].x,B[1].z-A[1].z));if(d<out.d){out.d=d;out.a=atan2(B[1].x-A[1].x,B[1].z-A[1].z);out.next=B[1]}}}return A[1]},
  now(){return Day.n+Day.t},
  verses(m=this.here){const s=m&&this.known[m.k];return s?max(0,s.v-this.gone(m,s)):0},
  /* days it is held whole, days until it starts to go (below 0 once it has), and verses gone so far */
  keep(m){return m.keep*(1+SONG.again*min(SONG.most,this.known[m.k]?.r||0))},
  left(m){const s=this.known[m.k];return s?this.keep(m)-(this.now()-s.t):0},
  gone(m,s){return max(0,-this.left(m))*m.fade},
  /* all of it, and none of it faded: on its own ground it comes to a single strike (tap.js) */
  whole(m=this.here){return!!m&&this.verses(m)>=m.full-.05},
  fading(m=this.here){const s=m&&this.known[m.k];return!!s&&this.verses(m)>0&&this.left(m)<0},
  /* 0..1, how much of an echo you are; steep at first, then flat */
  echo(m=this.m){const v=this.verses(m);return v>0?(1-exp(-2.7*v/m.full))/(1-exp(-2.7)):0},
  ease(m=this.m){return m?1-m.most*this.echo(m):1},
  /* this murrow is the one that is about */
  pick(m=this.here,mine){this.over=null;if(Net.on&&!mine&&m){const o=World.free(m);if(o!==m)this.over=this.here;m=o}this.m=m;G.level=m.level;const t=m.tint;hideMat.color.setRGB(t*(1+m.warm),t,t*(1-m.warm));Worm.length(m.len)},
  /* where it comes from: where it last sank, if that is on its own ground, or else its home */
  from(m){const D=Worm.den;if(D&&D.k===m.k&&this.at(D.x,D.z)===m&&hypot(D.x-P.pos.x,D.z-P.pos.z)>1)return D;return hypot(m.x-P.pos.x,m.z-P.pos.z)>1?m:{x:m.x+1,z:m.z+1}},
  gate(heard){if(!heard&&G.state==='ride')Net.ev({t:'gate'});this.got++;const C=this.m?.carry||4;if(this.pend<C){this.pend++;lore(this.pend===C?'The knell is full. Get off to keep your verses.':this.pend===1?'You got a verse. Get off before it throws you to keep it.':`${this.pend} verses.`,2.6)}else lore('The knell is full. Get off to keep your verses.',2);return max(SONG.least,SONG.back*Math.pow(SONG.tire,this.got-1))},
  bank(){const m=this.m,n=this.pend;this.pend=0;this.again=0;if(!m||!n)return 0;const s=this.known[m.k],v0=this.verses(m),v=min(m.full,v0+n),f=!!s?.f&&v0>m.full/2,w=v>=m.full;/* known whole once, forgotten by a verse or more, and now whole again */let r=s?.r||0,z=this.lapsed(m)?1:0;if(w&&z){z=0;if(r<SONG.most)r++;this.again=r}/* the last verse gets its moment, and again only if you let half of it go */this.known[m.k]={v,t:this.now(),f:f||w,o:s?.o||w?1:0,r,z};if(w&&!f)Whole.start(m);this.save();Story.once('verse');if(!Homes.tip&&!Homes.has(m)){Homes.tip=true;setTimeout(()=>lore(`${m.name} is in your journal. Press {J} to open it and get directions back here.`,6),9000)}return n},
  /* did you once have all of it, and let a verse of it go? Being thrown does not count, only forgetting */
  lapsed(m){const s=this.known[m.k];return!!s&&!!(s.z||s.o&&min(s.v,this.gone(m,s))>=.95)},
  /* what is left after a loss. The knell remembers how often it has been taught, even when the song is gone */
  cut(m,s,v){if(this.lapsed(m))s.z=1;if(v>.05){s.v+=v-this.verses(m);return}if(s.o){s.v=0;s.f=false}else delete this.known[m.k]},
  lose(k){const m=this.m,s=m&&this.known[m.k];this.pend=0;if(!s)return;const v=this.verses(m)-k;/* the clock is not reset: a thrown rider is still a stranger */this.cut(m,s,v);this.save()},
  /* ridden into rock: it blames you, and most of the song goes */
  crash(){const m=this.m,s=m&&this.known[m.k];this.pend=0;if(!s)return;const v=this.verses(m)*.25;this.cut(m,s,v<.25?0:v);this.save()},
  count(){let n=0;for(const k in this.known){const[i,j]=k.split(',').map(Number);if(this.verses(this.who(i,j))>=.5)n++}return n},
  load(){try{const d=JSON.parse(localStorage.getItem('undersong.songs')||'null');if(!d||!Number.isFinite(d.n))return;Day.n=max(0,floor(d.n));for(const k in d.k||{}){const s=d.k[k];if(/^-?\d+,-?\d+$/.test(k)&&s&&Number.isFinite(s.v)&&Number.isFinite(s.t)){/* before 0.8 every song had twelve verses: what you had learned of it still counts for as much */const F=this.who(...k.split(',').map(Number)).full;this.known[k]={v:clamp(d.v===2?s.v:s.v*F/12,0,F),t:min(s.t,Day.n+1),f:!!s.f||d.v!==2&&s.v>=12,/* saves from before 0.8.3 only say whether it was whole */o:s.o||s.f||d.v!==2&&s.v>=12?1:0,r:clamp(floor(+s.r||0),0,SONG.most),z:s.z?1:0}}}}catch{}},
  save(){try{localStorage.setItem('undersong.songs',JSON.stringify({v:2,n:Day.n,k:this.known}))}catch{}},
  tick(dt){const s=G.state;Homes.tick(dt);if(Whole.m&&s!=='leap')Whole.end();if((this.t-=dt)<0||!this.here){this.t=.25;const m=this.at(P.pos.x,P.pos.z,this);Tide.foot=Tide.d(P.pos.x,P.pos.z)<TIDE.half;if(!this.here||m!==this.here&&this.d>SONG.over&&!Tide.foot){const was=this.here;this.here=m;Book.meet(m);if(was&&s!=='title'){/* the same name again soon after is noise */if(!(Region.seen[m.k]>G.t))Region.show(m);Region.seen[m.k]=G.t+120}if(was&&s!=='title'){if(s==='ride')this.crossed();else this.hail()}}if(!this.m)this.pick();/* the neighbour you are close to, for the compass */const o=m!==this.here;this.near=this.d<900?o?m:this.next:null;this.na=o?this.a+PI:this.a}
    if(this.say&&loreT<=0&&(s==='walk'||s==='fly')&&!(Worm.active&&!G.leaving&&Brain.mode!=='far')){tale(this.say,7);this.say=''}Duet.tick(dt)},
  hail(){const m=this.here;if(this.told[m.k]>G.t)return;this.told[m.k]=G.t+240;const v=this.verses(m);const h=his(m),some=[`Finish ${h} song.`,`Learn the rest of ${h} verses.`,`Ride with ${h==='her'?h:'him'} for the rest.`,`There is more of ${h} song to learn.`,`Bring ${h} song home.`];
    this.say=v>=.5?this.fading(m)?`${m.name} is forgetting you.`:this.whole(m)?`You know all of ${m.name}\'s song. One strike will call it.`:`You know some of ${m.name}'s verses. ${some[this.hn=((this.hn??floor(rnd(some.length-.001)))+1)%some.length]}`:m.line;Story.once('border')},
  /* ridden over a border */
  crossed(){if(this.here===this.m)lore(`You\'re back in ${this.m.name}\'s territory.`,3);else{lore(`You entered ${this.here.name}\'s territory. It\'ll attack your murrow if you stay.`,5);Story.once('duet')}},
  get foreign(){return!!this.m&&this.here!==this.m&&this.here!==this.over&&!(Tide.on&&G.state==='ride')}};
/* the whole song. You let go with the last verse in the staff, time drags, and it heaves itself up beside you and sings
   the thing back. Lives inside the leap (ride.js): `from` and `to` are seconds of that leap spent slow */
const WHOLE={from:.22,to:1.5,slow:.24,speed:34,rise:30};
const Whole={m:null,w:null,sung:false,
  get on(){return!!this.m&&G.state==='leap'},
  start(m){this.m=m;this.w=G.state==='pass'&&Pass.m||Worm;this.sung=false},
  tick(){const t=G.st;G.slowT=t>WHOLE.from&&t<WHOLE.to?WHOLE.slow:1;if(!this.sung&&t>WHOLE.from){this.sung=true;Snd.whole();G.shake=max(G.shake,.6);$('rname').textContent=this.m.name;$('rsub').textContent='The whole of its song';$('region').classList.remove('off');Region.wait=0;Region.t=5.5;Net.ev({t:'whole',k:this.m.k})}},
  end(){this.m=this.w=null;G.slowT=1}};
/* its name comes up as you walk onto its ground */
/* grounds you have marked, so that you can come back to a song. Kept between sessions */
const Homes={max:3,k:[],tip:false,face:0,o:null,
  has(m){return!!m&&this.k.includes(m.k)},
  load(){try{const a=JSON.parse(localStorage.getItem('undersong.homes')||'[]');if(Array.isArray(a))this.k=a.filter(k=>typeof k==='string'&&/^-?\d{1,4},-?\d{1,4}$/.test(k)).slice(0,this.max)}catch{}},
  flip(m=G.state==='ride'?Song.m:Song.here){if(!m)return;this.tip=true;if(this.has(m)){this.k=this.k.filter(k=>k!==m.k);lore(`${m.name}\'s territory is off your compass.`,3)}else{const old=this.k.length>=this.max?this.who(this.k.shift()):null;this.k.push(m.k);Snd.mark(0);lore(`${m.name}\'s territory is marked.${old?` It replaced ${old.name}.`:''}`,4)}try{localStorage.setItem('undersong.homes',JSON.stringify(this.k))}catch{}},
  /* the newest mark: a thread of light standing over its ground, and for a moment your head turns to it */
  tick(dt){const m=this.k.length?this.who(this.k.at(-1)):null,s=G.state;if(m&&m!==Song.here&&['walk','ride','fly','pass'].includes(s)){if(!this.o){this.o=new THREE.Mesh(Pings.geo,new THREE.MeshBasicMaterial({color:0x7ff0dc,transparent:true,opacity:.2,depthWrite:false,fog:false,side:THREE.DoubleSide}));this.o.frustumCulled=false;scene.add(this.o)}
      const dx=m.x-P.pos.x,dz=m.z-P.pos.z,d=hypot(dx,dz)||1,q=min(1,3500/d),D=d*q,x=P.pos.x+dx*q,z=P.pos.z+dz*q;this.o.visible=true;this.o.position.set(x,dune(x,z)-3,z);this.o.scale.set(max(.05,D*.0018),40+D*.16,max(.05,D*.0018));this.o.material.opacity=.20+.05*sin(G.t*2);
      if(this.face>0){this.face-=dt;if(s==='walk'||s==='pass'){const a=atan2(dx,dz);G.cy+=atan2(sin(a-G.cy),cos(a-G.cy))*(1-exp(-4*dt))}}}else{if(this.o)this.o.visible=false;this.face=0}},
  who(k){return Song.who(...k.split(',').map(Number))},
  marks(){return this.k.map(k=>this.who(k)).filter(m=>m!==Song.here).map(m=>{const d=hypot(m.x-P.pos.x,m.z-P.pos.z);return[`${m.name}, ${d<1000?floor(d)+' m':(d/1000).toFixed(1)+' km'}`,atan2(m.x-P.pos.x,m.z-P.pos.z),m]})}};
Homes.load();
const Region={seen:{},t:0,wait:0,m:null,
  show(m,wait=0){this.m=m;this.wait=wait;if(!wait)this.up()},
  up(){const m=this.m;$('rname').textContent=m.name;$('rsub').textContent=`${m.habit[0].toUpperCase()+m.habit.slice(1)}, ${m.len.toLocaleString('en')} m${m.horns>.35?'. Horn country: it hears more and forgives less':''}`;$('region').classList.remove('off');this.t=5},
  tick(dt){const s=G.state;if(this.wait>0&&(this.wait-=dt)<=0)this.up();if(this.t>0&&((this.t-=dt)<=0||!['walk','ride','fly'].includes(s)&&!Whole.m)){this.t=0;$('region').classList.add('off')}}};
/* The owner of the ground comes up beside a ridden stranger and swims with it. Every so often it swings in to ram:
   it roars and spouts first. Lean away and it misses; lean into it, or spur, and you give better than you get. Beat
   it off twice and it leaves you alone until you cross another border. */
const DUET={side:128,first:[9,13],every:[10,16],warn:1.5,lunge:2.6,hit:[9,17]};
const Duet={on:false,m:null,side:1,t:0,ph:'swim',beat:0,of:null,up:0,
  tick(dt){const b=bulge[NW-1],s=G.state;if(s!=='doom'){if(b.w>.01)b.w=damp(b.w,0,1.2,dt);else b.w=0}const go=s==='ride'&&Song.foreign&&this.beat<2&&!(Rd.bail>0)&&!Race.on;
    if(!go){if(this.on){/* it goes down where it is */const m=this.m;if(!m||m.sink>70||s==='title'||s==='dead'){m?.drop();this.m=null;this.on=false}else{m.sink+=dt*lerp(6,22,ss(0,30,m.sink));m.mark=damp(m.mark,0,.8,dt);const w=Reef.swim(m.pos,m.yaw,m.yaw,60,.5,dt);m.spd=60;m.move(SW.x,m.pos.y,SW.z,w)}}if(!Song.foreign){this.of=null;this.beat=0}return}
    const over=Vault.on&&Vault.m===this.m&&this.on,p=Worm.pos,w=over?this.m.yaw:Worm.yaw,o=Song.here;if(this.of!==o){this.of=o;this.beat=0;if(this.on){this.m?.drop();this.on=false}}
    /* it takes a moment to find you: long enough for one gate */if(!this.on&&Tide.in<TIDE.find)return;
    if(this.on&&(!this.m||hypot(this.m.pos.x-p.x,this.m.pos.z-p.z)>900)){/* left behind: it comes up again */this.m?.drop();this.on=false}
    if(!this.on){if(this.beat>=2)return;const m=this.m=Herd.get();if(!m)return;this.on=true;m.duet=true;m.who=o.name;m.size(o.len,o.tint,o.warm);this.side=cos(w)*(o.x-p.x)-sin(w)*(o.z-p.z)>0?1:-1;const at={x:p.x+cos(w)*this.side*330-sin(w)*160,z:p.z-sin(w)*this.side*330-cos(w)*160};Reef.slide(at);this.up=0;m.place(at.x,dune(at.x,at.z)-BR-34,at.z,w);m.mark=0;m.spd=Rd.sp;this.ph='swim';this.t=rnd(...DUET.first)}
    const m=this.m,q=m.pos;if(over){/* you are in the air above it: it holds its line */this.ph='swim';this.t=max(this.t,2);const k=Reef.swim(q,m.yaw,m.yaw,m.spd,.5,dt);m.open=damp(m.open,.5,3,dt);m.move(SW.x,lerp(q.y,dune(SW.x,SW.z)-3+sin(G.t*.8+2)*3.5,1-exp(-2.5*dt)),SW.z,k);return}this.t-=dt;this.up=min(1,this.up+dt/4);if(this.ph==='swim'&&this.t<0&&G.st>8){this.ph='warn';this.t=DUET.warn;Snd.roar(.9);spout(q.x+sin(m.yaw)*30,q.z+cos(m.yaw)*30,.5);lore(`${o.name} is about to ram you. ${this.side>0?'Lean right to dodge':'Lean left to dodge'} or lean into it to hit back.`,3)}
    else if(this.ph==='warn'&&this.t<0){this.ph='lunge';this.t=DUET.lunge;/* it picks its line now and holds it. Turn hard and it goes by behind you */const a=q.x-p.x,b=q.z-p.z,T=clamp(hypot(a,b)/62,1,2.4);this.aim=atan2(p.x+sin(w)*Rd.sp*T-q.x,p.z+cos(w)*Rd.sp*T-q.z)}else if(this.ph==='lunge'&&this.t<0){this.ph='swim';this.t=rnd(...DUET.every)}
    const lu=this.ph==='lunge',l=this.side*(lu?0:this.ph==='warn'?DUET.side+34:DUET.side),ah=lu?-40:50,tx=p.x+cos(w)*l+sin(w)*ah,tz=p.z-sin(w)*l+cos(w)*ah,al=(tx-q.x)*sin(w)+(tz-q.z)*cos(w);m.spd=damp(m.spd,Rd.sp*(1+clamp(al*.004,-.3,.5))+(lu?14:0),2,dt);
    const want=lu?this.aim:atan2(tx+sin(w)*220-q.x,tz+cos(w)*220-q.z),ny=Reef.swim({x:q.x,z:q.z},m.yaw,want,m.spd,lu?1.25:.9,dt),nx=SW.x,nz=SW.z;m.mark=damp(m.mark,1,.7,dt);m.open=damp(m.open,this.ph==='swim'?.04:.8,4,dt);m.roll=damp(m.roll,(ny-m.yaw)/max(dt,.004)*.4,2.5,dt);
    const y=lerp(q.y,dune(nx,nz)+lerp(-BR-34,-3,ss(0,1,this.up))+sin(G.t*.8+2)*3.5,1-exp(-2.5*dt));SW.x=nx;SW.z=nz;
    /* does its head reach your side? */if(G.t>Clash.mine){let c=null,bd=2*BR-1;const a={};for(let s=0;s<340;s+=20){Worm.at(s,a);const d=hypot(a.x-nx,a.z-nz);if(d<bd){bd=d;c={x:a.x,z:a.z}}}if(c&&lu&&G.st>CLASH.grace){const into=Rd.lean*this.side>.3||Rd.push>.6,k=into?.25:.7,n=lerp(DUET.hit[0],DUET.hit[1],k)*Clash.mass(o.len,Song.m.len);Rd.temper-=into?n*.45:n;Health.hit(into?HURT.clash*.5:HURT.clash);Rd.streak=0;Clash.mine=G.t+CLASH.again;Rd.yv-=this.side*(into?.12:.55);Clash.show((c.x+nx)/2,(c.z+nz)/2,k);Snd.roar(1.1);if(into)this.struck(.6);else lore(`${o.name} rammed you.`,3);this.ph='swim';this.t=rnd(...DUET.every)}}
    /* never through you */{const a={};for(let s=0;s<Song.m.len;s+=24){Worm.at(s/ (Song.m.len/LEN),a);const dx=SW.x-a.x,dz=SW.z-a.z,d=hypot(dx,dz)||1,R=2*BR-4;if(d<R&&a.y-y<BR*1.6){SW.x+=dx/d*(R-d);SW.z+=dz/d*(R-d)}}}
    m.move(SW.x,y,SW.z,ny)},
  /* you hit it, or met it leaning in */
  struck(k){if(!this.on)return;this.ph='swim';this.t=rnd(...DUET.every)+4;if(k>.3)this.beat++;if(this.beat>=2){lore(`${this.of?.name||'It'} is leaving you alone now.`,4);Song.foreign&&(Rd.temper=min(100,Rd.temper+12))}else if(k>.3)lore('You hit it back. One more and it\'ll leave you alone.',3)}};
