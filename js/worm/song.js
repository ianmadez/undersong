'use strict';
/* ───────────── murrows, their ground and their songs ─────────────
   The desert is divided between murrows. Each keeps to its own region for life and sings one song. A verse is a
   piece of that song: you pick one up at a tide-gate, and it is yours if you let go in time. A murrow that hears
   its own verses in your staff takes you for an echo. It is slower to answer your steps and slower to throw you.
   Balance: early verses help most and it never helps by more than SONG.most. Leave a murrow alone and the song
   wears off. Being thrown costs a little. Nothing here ever makes one safe. All tuning is in SONG. */
const SONG={cell:5000,/* how far past a border you go before the ground counts as the next murrow's */over:250,full:12,carry:4,most:.33,grace:2,fade:1,thrown:1,foreign:1.6,tire:.88,back:26,least:4};
const Song={known:{},here:null,m:null,d:1e9,a:0,t:0,pend:0,got:0,say:'',told:{},all:new Map,
  /* the murrow of one cell. Always the same one, worked out from where it lives */
  who(i,j){const k=i+','+j;let m=this.all.get(k);if(m)return m;const o=i===0&&j===0,h=q=>h3(i*3+q,j*5-q,q+7),[x,z]=this.home(i,j);
    m={k,x,z,pat:o?0:floor(h(6)*4.99),...profile(k===this.old()?OLD_ONE:NEAR44.get(k)||stranger(i,j))};this.all.set(k,m);return m},
  home(i,j){const S=SONG.cell,o=i===0&&j===0,h=q=>h3(i*3+q,j*5-q,q+7);return[o?380:(i+(h(1)-.5)*.62)*S,o?-520:(j+(h(2)-.5)*.62)*S]},
  /* the old one has the ground nearest Mons Crescida, and there is only one of it */
  old(){if(this.ok)return this.ok;const S=SONG.cell,a=Math.round(Crescida.x/S),b=Math.round(Crescida.z/S);let bd=1e9;for(let i=a-2;i<=a+2;i++)for(let j=b-2;j<=b+2;j++){const[x,z]=this.home(i,j),d=hypot(x-Crescida.x,z-Crescida.z);if(d<bd){bd=d;this.ok=i+','+j}}return this.ok},
  /* whose ground is this, how far to the nearest border, and which way */
  at(x,z,out){const S=SONG.cell,ci=Math.round(x/S),cj=Math.round(z/S),l=[];for(let i=-2;i<3;i++)for(let j=-2;j<3;j++){const m=this.who(ci+i,cj+j);l.push([hypot(m.x-x,m.z-z),m])}l.sort((a,b)=>a[0]-b[0]);const A=l[0];if(out){out.d=1e9;for(let i=1;i<7;i++){const B=l[i],d=(B[0]**2-A[0]**2)/(2*hypot(B[1].x-A[1].x,B[1].z-A[1].z));if(d<out.d){out.d=d;out.a=atan2(B[1].x-A[1].x,B[1].z-A[1].z);out.next=B[1]}}}return A[1]},
  now(){return Day.n+Day.t},
  verses(m=this.here){const s=m&&this.known[m.k];return s?max(0,s.v-max(0,this.now()-s.t-SONG.grace)*SONG.fade):0},
  fading(m=this.here){const s=m&&this.known[m.k];return!!s&&this.verses(m)>0&&this.now()-s.t>SONG.grace},
  /* 0..1, how much of an echo you are; steep at first, then flat */
  echo(m=this.m){const v=this.verses(m);return v>0?(1-exp(-v/4.5))/(1-exp(-SONG.full/4.5)):0},
  ease(m){return 1-SONG.most*this.echo(m)},
  /* this murrow is the one that is about */
  pick(m=this.here,mine){this.over=null;if(Net.on&&!mine&&m){const o=World.free(m);if(o!==m)this.over=this.here;m=o}this.m=m;G.level=m.level;const t=m.tint;hideMat.color.setRGB(t*(1+m.warm),t,t*(1-m.warm));Worm.length(m.len)},
  /* where it comes from: where it last sank, if that is on its own ground, or else its home */
  from(m){const D=Worm.den;if(D&&D.k===m.k&&this.at(D.x,D.z)===m&&hypot(D.x-P.pos.x,D.z-P.pos.z)>1)return D;return hypot(m.x-P.pos.x,m.z-P.pos.z)>1?m:{x:m.x+1,z:m.z+1}},
  gate(heard){if(!heard&&G.state==='ride')Net.ev({t:'gate'});this.got++;if(this.pend<SONG.carry){this.pend++;lore(this.pend===SONG.carry?'That is all the staff can hold. Let go to keep it.':this.pend===1?'A verse. Let go in time and it is yours.':`${this.pend} verses.`,2.6)}else lore('The staff is full. Let go to keep it.',2);return max(SONG.least,SONG.back*Math.pow(SONG.tire,this.got-1))},
  bank(){const m=this.m,n=this.pend;this.pend=0;if(!m||!n)return 0;const v=min(SONG.full,this.verses(m)+n);this.known[m.k]={v,t:this.now()};this.save();Story.once('verse');if(!Homes.tip&&!Homes.has(m)){Homes.tip=true;setTimeout(()=>lore(`Hold {G} on ${m.name}'s ground to mark it, and the compass will lead you back.`,6),9000)}return n},
  lose(k){const m=this.m,s=m&&this.known[m.k];this.pend=0;if(!s)return;const v=this.verses(m)-k;/* the clock is not reset: a thrown rider is still a stranger */if(v<=.05)delete this.known[m.k];else s.v+=v-this.verses(m);this.save()},
  /* ridden into rock: it blames you, and most of the song goes */
  crash(){const m=this.m,s=m&&this.known[m.k];this.pend=0;if(!s)return;const v=this.verses(m);s.v-=v*.75;if(v*.25<.25)delete this.known[m.k];this.save()},
  count(){let n=0;for(const k in this.known){const[i,j]=k.split(',').map(Number);if(this.verses(this.who(i,j))>=.5)n++}return n},
  load(){try{const d=JSON.parse(localStorage.getItem('undersong.songs')||'null');if(!d||!Number.isFinite(d.n))return;Day.n=max(0,floor(d.n));for(const k in d.k||{}){const s=d.k[k];if(/^-?\d+,-?\d+$/.test(k)&&s&&Number.isFinite(s.v)&&Number.isFinite(s.t))this.known[k]={v:clamp(s.v,0,SONG.full),t:min(s.t,Day.n+1)}}}catch{}},
  save(){try{localStorage.setItem('undersong.songs',JSON.stringify({n:Day.n,k:this.known}))}catch{}},
  tick(dt){const s=G.state;if((this.t-=dt)<0||!this.here){this.t=.25;const m=this.at(P.pos.x,P.pos.z,this);if(!this.here||m!==this.here&&this.d>SONG.over){const was=this.here;this.here=m;if(was&&s!=='title'){/* the same name again soon after is noise */if(!(Region.seen[m.k]>G.t))Region.show(m);Region.seen[m.k]=G.t+120}if(was&&s!=='title'){if(s==='ride')this.crossed();else this.hail()}}if(!this.m)this.pick();/* the neighbour you are close to, for the compass */const o=m!==this.here;this.near=this.d<900?o?m:this.next:null;this.na=o?this.a+PI:this.a}
    if(this.say&&loreT<=0&&(s==='walk'||s==='fly')&&!(Worm.active&&!G.leaving&&Brain.mode!=='far')){lore(this.say,7);this.say=''}Duet.tick(dt)},
  hail(){const m=this.here;if(this.told[m.k]>G.t)return;this.told[m.k]=G.t+240;const v=this.verses(m);this.say=v>=.5?this.fading(m)?`${m.name} is forgetting you.`:`${m.name} knows some of what you carry.`:m.line;Story.once('border')},
  /* ridden over a border */
  crossed(){if(this.here===this.m)lore(`Back on ${this.m.name}'s own ground.`,3);else{lore(`${this.here.name}'s ground. It has come to swim with yours, and yours hates it.`,5);Story.once('duet')}},
  get foreign(){return!!this.m&&this.here!==this.m&&this.here!==this.over}};
/* its name comes up as you walk onto its ground */
/* grounds you have marked, so that you can come back to a song. Kept between sessions */
const Homes={max:3,k:[],tip:false,
  has(m){return!!m&&this.k.includes(m.k)},
  load(){try{const a=JSON.parse(localStorage.getItem('undersong.homes')||'[]');if(Array.isArray(a))this.k=a.filter(k=>typeof k==='string'&&/^-?\d{1,4},-?\d{1,4}$/.test(k)).slice(0,this.max)}catch{}},
  flip(){const m=G.state==='ride'?Song.m:Song.here;if(!m)return;this.tip=true;if(this.has(m)){this.k=this.k.filter(k=>k!==m.k);lore(`${m.name}'s ground is off your compass.`,3)}else{const old=this.k.length>=this.max?this.who(this.k.shift()):null;this.k.push(m.k);Snd.mark(0);lore(`${m.name}'s ground is marked.${old?` ${old.name} makes room for it.`:''}`,4)}try{localStorage.setItem('undersong.homes',JSON.stringify(this.k))}catch{}},
  who(k){return Song.who(...k.split(',').map(Number))},
  marks(){return this.k.map(k=>this.who(k)).filter(m=>m!==Song.here).map(m=>{const d=hypot(m.x-P.pos.x,m.z-P.pos.z);return[`${m.name}, ${d<1000?floor(d)+' m':(d/1000).toFixed(1)+' km'}`,atan2(m.x-P.pos.x,m.z-P.pos.z),m]})}};
Homes.load();
const Region={seen:{},t:0,wait:0,m:null,
  show(m,wait=0){this.m=m;this.wait=wait;if(!wait)this.up()},
  up(){const m=this.m;$('rname').textContent=m.name;$('rsub').textContent=`${m.habit[0].toUpperCase()+m.habit.slice(1)}, ${m.len.toLocaleString('en')} m`;$('region').classList.remove('off');this.t=5},
  tick(dt){const s=G.state;if(this.wait>0&&(this.wait-=dt)<=0)this.up();if(this.t>0&&((this.t-=dt)<=0||!['walk','ride','fly'].includes(s))){this.t=0;$('region').classList.add('off')}}};
/* The owner of the ground comes up beside a ridden stranger and swims with it. Every so often it swings in to ram:
   it roars and spouts first. Lean away and it misses; lean into it, or spur, and you give better than you get. Beat
   it off twice and it leaves you alone until you cross another border. */
const DUET={side:128,first:[9,13],every:[10,16],warn:1.5,lunge:2.6,hit:[9,17]};
const Duet={on:false,m:null,side:1,t:0,ph:'swim',beat:0,of:null,up:0,
  tick(dt){const b=bulge[NW-1],s=G.state;if(s!=='doom'){if(b.w>.01)b.w=damp(b.w,0,1.2,dt);else b.w=0}const go=s==='ride'&&Song.foreign&&this.beat<2&&!(Rd.bail>0)&&!Race.on;
    if(!go){if(this.on){/* it goes down where it is */const m=this.m;if(!m||m.sink>70||s==='title'||s==='dead'){m?.drop();this.m=null;this.on=false}else{m.sink+=dt*lerp(6,22,ss(0,30,m.sink));m.mark=damp(m.mark,0,.8,dt);const w=Reef.swim(m.pos,m.yaw,m.yaw,60,.5,dt);m.spd=60;m.move(SW.x,m.pos.y,SW.z,w)}}if(!Song.foreign){this.of=null;this.beat=0}return}
    const p=Worm.pos,w=Worm.yaw,o=Song.here;if(this.of!==o){this.of=o;this.beat=0;if(this.on){this.m?.drop();this.on=false}}
    if(this.on&&(!this.m||hypot(this.m.pos.x-p.x,this.m.pos.z-p.z)>900)){/* left behind: it comes up again */this.m?.drop();this.on=false}
    if(!this.on){if(this.beat>=2)return;const m=this.m=Herd.get();if(!m)return;this.on=true;m.duet=true;m.who=o.name;m.size(o.len,o.tint,o.warm);this.side=cos(w)*(o.x-p.x)-sin(w)*(o.z-p.z)>0?1:-1;const at={x:p.x+cos(w)*this.side*330-sin(w)*160,z:p.z-sin(w)*this.side*330-cos(w)*160};Reef.slide(at);this.up=0;m.place(at.x,dune(at.x,at.z)-BR-34,at.z,w);m.mark=0;m.spd=Rd.sp;this.ph='swim';this.t=rnd(...DUET.first)}
    const m=this.m,q=m.pos;this.t-=dt;this.up=min(1,this.up+dt/4);if(this.ph==='swim'&&this.t<0&&G.st>8){this.ph='warn';this.t=DUET.warn;Snd.roar(.9);spout(q.x+sin(m.yaw)*30,q.z+cos(m.yaw)*30,.5);lore(`${o.name} is swinging in. ${this.side>0?'Lean right, away from it':'Lean left, away from it'}, or lean into it.`,3)}
    else if(this.ph==='warn'&&this.t<0){this.ph='lunge';this.t=DUET.lunge;/* it picks its line now and holds it. Turn hard and it goes by behind you */const a=q.x-p.x,b=q.z-p.z,T=clamp(hypot(a,b)/62,1,2.4);this.aim=atan2(p.x+sin(w)*Rd.sp*T-q.x,p.z+cos(w)*Rd.sp*T-q.z)}else if(this.ph==='lunge'&&this.t<0){this.ph='swim';this.t=rnd(...DUET.every)}
    const lu=this.ph==='lunge',l=this.side*(lu?0:this.ph==='warn'?DUET.side+34:DUET.side),ah=lu?-40:50,tx=p.x+cos(w)*l+sin(w)*ah,tz=p.z-sin(w)*l+cos(w)*ah,al=(tx-q.x)*sin(w)+(tz-q.z)*cos(w);m.spd=damp(m.spd,Rd.sp*(1+clamp(al*.004,-.3,.5))+(lu?14:0),2,dt);
    const want=lu?this.aim:atan2(tx+sin(w)*220-q.x,tz+cos(w)*220-q.z),ny=Reef.swim({x:q.x,z:q.z},m.yaw,want,m.spd,lu?1.25:.9,dt),nx=SW.x,nz=SW.z;m.mark=damp(m.mark,1,.7,dt);m.open=damp(m.open,this.ph==='swim'?.04:.8,4,dt);m.roll=damp(m.roll,(ny-m.yaw)/max(dt,.004)*.4,2.5,dt);
    const y=lerp(q.y,dune(nx,nz)+lerp(-BR-34,-3,ss(0,1,this.up))+sin(G.t*.8+2)*3.5,1-exp(-2.5*dt));SW.x=nx;SW.z=nz;
    /* does its head reach your side? */if(G.t>Clash.mine){let c=null,bd=2*BR-1;const a={};for(let s=0;s<340;s+=20){Worm.at(s,a);const d=hypot(a.x-nx,a.z-nz);if(d<bd){bd=d;c={x:a.x,z:a.z}}}if(c&&lu&&G.st>CLASH.grace){const into=Rd.lean*this.side>.3||Rd.push>.6,k=into?.25:.7,n=lerp(DUET.hit[0],DUET.hit[1],k)*Clash.mass(o.len,Song.m.len);Rd.temper-=into?n*.45:n;Rd.streak=0;Clash.mine=G.t+CLASH.again;Rd.yv-=this.side*(into?.12:.55);Clash.show((c.x+nx)/2,(c.z+nz)/2,k);Snd.roar(1.1);if(into)this.struck(.6);else lore(`${o.name} caught you in the side.`,3);this.ph='swim';this.t=rnd(...DUET.every)}}
    /* never through you */{const a={};for(let s=0;s<Song.m.len;s+=24){Worm.at(s/ (Song.m.len/LEN),a);const dx=SW.x-a.x,dz=SW.z-a.z,d=hypot(dx,dz)||1,R=2*BR-4;if(d<R){SW.x+=dx/d*(R-d);SW.z+=dz/d*(R-d)}}}
    m.move(SW.x,y,SW.z,ny)},
  /* you hit it, or met it leaning in */
  struck(k){if(!this.on)return;this.ph='swim';this.t=rnd(...DUET.every)+4;if(k>.3)this.beat++;if(this.beat>=2){lore(`${this.of?.name||'It'} has had enough of you.`,4);Song.foreign&&(Rd.temper=min(100,Rd.temper+12))}else if(k>.3)lore('You gave it more than it gave you.',3)}};
