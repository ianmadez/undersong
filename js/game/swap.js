'use strict';
/* ───────────── from one back to another ─────────────
   On somebody else's ground the owner comes up beside you. If you know both their songs you need not fight it: throw one hook
   across, jump, and let the swing carry you into its side. Three prompts, and how you do is up to you:
     the throw   miss it and the hook slips off. You are still on your own murrow, and the other one is angry
     the jump, the landing   one of them late and you slam into its side and hang there, with one more prompt to hold on.
                 Both, and the line is torn out of your hands
   cast  on the first one's back, twirling and throwing
   gap   in the air. The two murrows change places in the code here: the one you are going to becomes `Worm`, the one you left a body in the Herd
   hang  slammed. Then `hop` and `plant`, the same as any other climb (mount.js) */
const SWAP={reach:300,rest:9,/* metres between the two while you do it */side:88,gap:1.45,dip:9,ask:[1.35,1.05,.95,1.1],hurt:.16,slip:10,/* patience of the new one, landed well or badly */fresh:[100,58],low:.62,hang:1.5,slow:.34};
const Swap={on:false,m:null,of:null,miss:0,n:0,q:null,s:1,wait:0,told:false,v0:V(),ha:0,
  knows(){return!!Song.m&&!!Duet.of&&Vault.knows(Song.m)&&Vault.knows(Duet.of)},
  aboard(){let n=0;if(Net.on)Net.each(p=>{if(p.state==='pass'&&p.passOf===Net.id&&p.slot<9)n++});return n>0},
  ready(){const m=Duet.m;return G.state==='ride'&&!this.on&&this.wait<=G.t&&Duet.on&&!!m&&Duet.up>=1&&Duet.ph!=='lunge'&&m.sink<2&&G.st>6&&!(Rd.bail>0)&&!Vault.on&&!Race.on&&!this.aboard()&&hypot(m.pos.x-Worm.pos.x,m.pos.z-Worm.pos.z)<SWAP.reach&&this.knows()},
  hint(){if(!this.ready())return'';if(!this.told){this.told=true;lore(`You know both songs, so you can switch to ${Duet.of.name}.`,4)}return`{swap} to throw a line across to ${Duet.of.name}`},
  key(){if(!this.ready()){if(Duet.on&&Duet.of&&G.state==='ride')lore(this.aboard()?'You can\'t switch murrows with a passenger.':!this.knows()?`You need to know both songs to switch. Learn ${ceil(Duet.of.full*VAULT.need)} verses of ${Duet.of.name}\'s song.`:'It\'s too far away. Wait for it to get closer.',3);return}
    const p=Worm.pos,w=Worm.yaw;if(!Vault.open(p,w,260)){lore('Too close to rock to switch here.',2.5);return}
    const m=this.m=Duet.m;this.of=Duet.of;Duet.on=false;Duet.m=null;this.on=true;this.miss=this.n=0;this.s=cos(w)*(m.pos.x-p.x)-sin(w)*(m.pos.z-p.z)>0?1:-1;
    setState('mount');Mt.on=false;Mt.sd=-this.s;Mt.a0=MOUNT.from;Mt.hits=0;Mt.q.copy(Man.root.quaternion);P.air=true;for(const g of gates)g.g.visible=false;reinsOff();phase('cast');Line.twirl();
    Line.far=o=>{const s=SEAT-2,r=m.r(s),a=Line.ang;m.frame(s,this.F);return o.copy(this.F.P).addScaledVector(this.F.S,cos(a)*r*1.06).addScaledVector(this.F.N,sin(a)*r*.94)};this.ask('Throw the line')},
  F:{P:V(),T:V(),S:V(),N:V()},
  /* ── the prompts, drawn like those of a call ── */
  ask(text){const pool=['KeyW','KeyA','KeyS','KeyD','Space'].filter(k=>k!==Ap.last),k=pool[floor(rnd(pool.length))],T=SWAP.ask[this.n];Ap.last=k;this.q={k,t:T,T};qdraw(k);$('qlab').textContent=text;show('qte',true);G.slowT=SWAP.slow;Snd.heart()},
  answer(c){if(this.on&&this.q)this.got(c===this.q.k)},
  got(ok){const n=this.n++;this.q=null;show('qte',false);G.slowT=1;Snd.key(ok);
    if(n===0){if(ok)Line.fire(-this.s);else this.back()}
    else if(n===1){if(!ok)this.miss++;this.jump(ok)}
    else if(n===2){if(!ok)this.miss++}
    else if(ok){Snd.strain();Mt.a0=this.ha;Mt.load=Mt.fly=0;Mt.off=false;phase('hop')}else this.fall('Your hands slipped.')},
  /* the hook did not bite. You are where you were */
  back(){const m=this.m;Line.off();this.on=false;this.wait=G.t+SWAP.rest;Duet.on=true;Duet.m=m;Duet.of=this.of;Duet.side=this.s;Duet.ph='warn';Duet.t=DUET.warn;this.m=null;setState('ride');P.air=false;{for(const g of gates)g.g.visible=true;/* gone by meanwhile: the ride raises new ones */const k=Tide.ahead(gates[0],Worm.yaw);for(const g of gates)g.g.visible=k}Rd.temper=max(1,Rd.temper-SWAP.slip);Snd.roar(.9);lore(`Your hook slipped off ${this.of.name}.`,3.5)},
  jump(ok){const m=this.m,now=this.of,old=Song.m,H=Worm.hist.map(q=>({...q})),p={x:Worm.pos.x,y:Worm.pos.y,z:Worm.pos.z},w=Worm.yaw,B=m.hist.map(q=>({...q})),bp={x:m.pos.x,y:m.pos.y,z:m.pos.z},bw=m.yaw;
    this.kept=Song.bank();Song.pick(now,true);Worm.wear(B,6,bp,bw);m.wear(H,STEP,p,w);m.size(old.len,old.tint,old.warm);m.who=old.name;m.duet=false;Line.far=null;Line.taut=true;Duet.beat=0;Duet.of=null;Song.here=now;
    Mt.on=false;if(!ok)Mt.a0=SWAP.low;Worm.frame(SEAT,sf);v1.copy(P.pos).sub(sf.P);Mt.rel.set(v1.dot(sf.T),v1.dot(sf.S),v1.dot(sf.N));this.v0.set(6,this.s*(ok?34:22),ok?15:3);Snd.snap();Snd.whoosh();Snd.boot(1.2);G.shake=.5;phase('gap')},
  /* thrown clear. It costs you the ride, never your life */
  fall(why){this.end();knock(why,sf.S.x*-this.s,sf.S.z*-this.s,64)},
  end(){const m=this.m;this.on=false;this.q=null;show('qte',false);G.slowT=1;this.m=null;this.wait=G.t+SWAP.rest;m?.loose()},
  done(){const bad=this.miss>0,k=this.kept;this.end();startRide();Rd.temper=SWAP.fresh[bad?1:0];lore(bad?`You made it onto ${Song.m.name} but landed hard. ${k?'You kept your verses.':''}`:`Nice jump. You\'re on ${Song.m.name} now.${k?' You kept your verses.':''}`,5)},
  air(){return Mt.ph==='gap'?SWAP.gap:MOUNT.swing},
  /* ── both of them, side by side, whoever is whose ── */
  drive(dt){const p=Worm.pos,m=this.m,w=Reef.swim({x:p.x,z:p.z},Worm.yaw,Worm.yaw,Rd.sp,.6,dt),x=SW.x,z=SW.z;Rd.sp=damp(Rd.sp,RIDE.cruise*.9,.8,dt);Worm.roll=damp(Worm.roll,0,2,dt);Worm.look=damp(Worm.look,0,2,dt);Worm.spd=Rd.sp;Worm.move(x,damp(p.y,dune(x,z)+4+sin(G.t*.9)*2,2.5,dt),z,w);
    if(!m||!m.on)return;const s=this.s*(Mt.ph==='cast'?1:-1),q=m.pos,tx=x+cos(w)*s*SWAP.side,tz=z-sin(w)*s*SWAP.side,al=(tx-q.x)*sin(w)+(tz-q.z)*cos(w),la=(tx-q.x)*cos(w)-(tz-q.z)*sin(w);m.spd=damp(m.spd,Rd.sp*(1+clamp(al*.006,-.35,.5)),2.5,dt);
    const y=Reef.swim({x:q.x,z:q.z},m.yaw,w+clamp(la*.012,-.5,.5),m.spd,1,dt);m.mark=damp(m.mark,1,1,dt);m.open=damp(m.open,Mt.ph==='cast'?.35:.05,3,dt);m.roll=damp(m.roll,(y-m.yaw)/max(dt,.004)*.4,2.5,dt);m.move(SW.x,lerp(q.y,dune(SW.x,SW.z)+3+sin(G.t*.8+2)*2,1-exp(-2.5*dt)),SW.z,y)},
  /* true while the movement is one of these and not of the climb */
  step(dt,rdt){const h=Mt.ph,q=this.q,t=Mt.t;if(q){q.t-=rdt;$('qr').setAttribute('r',70+38*max(0,q.t/q.T));$('qr').setAttribute('stroke',q.t<q.T*.35?'#ff7a45':'#7ff0dc');if(q.t<=0){this.got(false);return true}}
    if(h==='cast'){seat(P.pos);v2.copy(fr.T).addScaledVector(fr.S,this.s*1.1);face(fr.N,v2,5,dt);Mt.pull=.2;if(Line.st==='set'&&this.n===1&&!q){Line.taut=true;Snd.snap();this.ask('Jump')}return true}
    if(h==='gap'){const u=clamp(t/SWAP.gap),sd=Mt.sd,bad=this.miss>0;onSide(mA,mN,Mt.a0,SEAT+3,.04);v3.copy(mN).multiplyScalar(bad?-24:-15);v3.x+=5;v3.y-=mN.z*sd*4;v3.z+=abs(mN.y)*4;arc(mT,Mt.rel,this.v0,mA,v3,SWAP.gap,u);/* the line has slack to take up: he drops, and it swings him in */mT.z-=SWAP.dip*sin(PI*u)*sin(PI*u)*(1-.5*u);fromSeat(P.pos,mT);Mt.pull=1;Mt.hangs(u,dt);
      if(this.n===2&&!q&&u>.34)this.ask('Land on its side');if(u<1)return true;if(q)this.got(false);
      if(this.miss>1)this.fall('You missed the landing and lost your grip on the line.');else if(this.miss){Health.hit(SWAP.hurt);Snd.fall(1);Snd.roar(.7);G.shake=1.2;burst(P.pos.x,P.pos.y,P.pos.z,12,7,1);Mt.Lv.x+=5;Mt.Lv.z-=4;this.n=3;this.ha=Mt.a0;lore('You slammed into its side.',2.5);phase('hang')}else{this.n=9;Mt.land()}return true}
    if(h==='hang'){/* flat against it, sliding, until the line holds */const sl=.16*(1-exp(-3*t)),a=this.ha=Mt.a0-sl;onSide(mA,mN,a,SEAT+3+2*sl,.10+.35*abs(sin(t*5))*exp(-2.5*t));fromSeat(P.pos,mA);v1.copy(sf.N).addScaledVector(sf.S,Mt.sd*.55).normalize();v2.copy(sf.S).multiplyScalar(-Mt.sd).addScaledVector(sf.T,.35);face(v1,v2,9,dt);if(!q&&this.n===3&&t>.45)this.ask('Hold on');return true}
    return false}};
