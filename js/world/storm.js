'use strict';
/* ───────────── sandstorms ─────────────
   One every 3 to 9 game days. First the wind drops and a brown wall stands up on the horizon, upwind. 90 to
   200 seconds later it arrives, depending on how far the nearest cave is. In the open it pushes, lifts and throws you, and `hurt` climbs until it kills you. A
   roof of stone stops all of it. Murrows go deep and stay there. The wall and the murk are drawn in post.js from
   `d` (metres until the front reaches you, below 0 once you are in it) and `k` (0..1, how thick).
   To see one now, open undersong.html#storm */
const STORM={rise:34/* seconds for the bank to stand up over the horizon */,speed:35,last:[70,110],fade:20,kill:46,min:3,max:9};
const Storm={find(){let b=null,bd=2600;for(const v of Rock.live)if(v.type==='massif'){const d=hypot(v.x-P.pos.x,v.z-P.pos.z);if(d<bd){bd=d;b=v}}this.cave=b},
  on:false,near:false,phase:'',next:0,d:1e6,k:0,get hurt(){return 1-Health.v},set hurt(x){if(x>1-Health.v)Health.t=0;Health.v=1-clamp(x)},t:0,dur:90,gust:3,vx:0,vz:0,roof:0,cave:null,ct:0,/* how much of the bank there is to see, and how far the wind has dropped, 0..1 */up:0,lull:0,
  load(){let n=NaN;try{n=parseFloat(localStorage.getItem('undersong.storm'))}catch{}this.next=Number.isFinite(n)&&n<Day.n+Day.t+STORM.max+1?max(n,Day.n+Day.t+.1):0;if(!this.next)this.plan();if(typeof location!=='undefined'&&/storm/.test(location.hash||''))this.next=Day.n+Day.t+.012},
  plan(){this.next=Day.n+Day.t+rnd(STORM.min,STORM.max);this.skip=true;/* a guest waits for the host's storm to be over */if(!World.guest)try{localStorage.setItem('undersong.storm',this.next)}catch{}},
  start(){this.on=true;this.phase='calm';this.up=0;this.find();/* the further the nearest cave, the longer the warning */const c=this.cave;this.d=STORM.speed*clamp((c?hypot(c.x-P.pos.x,c.z-P.pos.z)-c.rm*.6:1300)/7+25,90,200);this.t=0;this.dur=rnd(...STORM.last);tale(EVENTS.calm,7)},
  end(){this.on=this.near=false;this.phase='';this.d=1e6;this.k=0;this.plan();tale(EVENTS.after,6)},
  tick(dt){const s=G.state,w=WIND;this.lull=damp(this.lull,this.phase==='calm'?1-ss(520,60,this.d):0,.45,dt);if(s==='title')return;if(!this.on){this.up=0;if(Net.mine&&Day.n+Day.t>=this.next&&(s==='walk'||s==='ride'||s==='fly')&&loreT<=0)this.start();return}
    const busy=s==='approach'||s==='mount'||s==='doom'||s==='dead'||s==='gone'||s==='gulp'||s==='fell';
    if(this.phase==='calm'){this.d-=STORM.speed*dt;if(busy)this.d=max(this.d,150);this.near=this.d<900;this.up=min(1,this.up+dt/STORM.rise);/* thin sand first, then thicker, all the way in. Nothing changes at the moment the front crosses you */this.k=.5*Math.pow(ss(620,-60,this.d),1.7);
      if(this.d<700&&s==='tap'){U.uCym.value.z=0;startWalk();lore('The murrow went deep to avoid the storm. You can\'t call one now.',4)}
      if(this.near&&s==='ride'&&!this.told){this.told=true;lore('A sandstorm is coming and your murrow will dive. Get ready to jump off.',4)}
      if(this.d<=0){this.phase='storm';this.told=false;Snd.gust();lore(EVENTS.storm,4);if(s==='ride')knock('Your murrow dived to escape the storm.',fr.S.x,fr.S.z,60);if(s==='fly'){Flicker.fuel=0;lore('The storm is choking the Flicker. You\'re going down.',4)}}}
    else if(this.phase==='storm'){this.t+=dt;this.d-=STORM.speed*dt;this.up=1;this.k+=(1-this.k)*(1-exp(-min(.34,.05+this.t*.03)*dt));if(this.t>this.dur)this.phase='pass'}
    else{this.k=max(0,this.k-dt/STORM.fade);this.near=false;if(this.k<=0){this.end();return}}
    this.roof=damp(this.roof,Rock.cover(P.pos.x,P.pos.z),3,dt);if((this.ct-=dt)<0){this.ct=1;this.find()}
    /* the first of it runs along the ground ahead of the wall */if(this.phase==='calm'&&s==='walk'&&this.k>.01&&this.roof<.5)for(let i=0;i<4;i++)if(random()<this.k*2.2){const a=rnd(6.283),r=rnd(1,15);Grain.add(P.pos.x+cos(a)*r-w.x*9,P.pos.y+rnd(.05,.5+2*this.k),P.pos.z+sin(a)*r-w.z*9,w.x*rnd(12,26),rnd(-.5,1.5),w.z*rnd(12,26),rnd(.01,.035),.8)}
    if(this.phase==='calm'||s==='dead'||s==='doom'||s==='gone'||s==='gulp'||s==='fell')return;
    if(Worm.active&&!G.leaving&&s==='walk'){if(Brain.mode!=='sink')Brain.mode='lose'}G.noise=0;/* nothing can hear you either */
    const m=Rock.hit(P.pos.x,P.pos.z,-14),open=clamp(1-this.roof*1.6)*(m&&m.type==='valley'?.45:1)*this.k;
    F.trem=max(F.trem,.35*open);
    if(s==='fly'){Fly.v.x+=w.x*20*dt;Fly.v.z+=w.z*20*dt;Fly.yv+=rnd(-1,1)*3*dt*this.k;return}
    if(s!=='walk')return;
    if(open>.15){this.hurt+=dt*open/STORM.kill;const g=.6+.4*sin(G.t*1.7)*sin(G.t*.63+1),push=(Boost.air?13:1.9)*g*open;this.vx=damp(this.vx,w.x*push,2,dt);this.vz=damp(this.vz,w.z*push,2,dt);
      if((this.gust-=dt)<0&&this.k>.55&&!Sink.stuck){/* it picks you up */this.gust=rnd(4.5,9);const a=atan2(w.x,w.z)+rnd(-.7,.7),q=rnd(12,21)*open;Boost.air=true;Boost.on=false;Boost.vy=rnd(9,14)*open;Boost.alt+=.05;this.vx+=sin(a)*q;this.vz+=cos(a)*q;this.hurt+=.055*open;G.shake=max(G.shake,.9);Snd.gust();Snd.strain();/* the weaker you are, the less you are in charge of the landing */if(this.hurt>.35){Rag.start(lerp(2.5,8,this.hurt),sin(a),cos(a));this.tum=lerp(.5,2.2,this.hurt)}if(this.hurt>.5&&this.hurt<.62)lore('You\'re almost dead. Get out of the storm.',3)}
      for(let i=0;i<4;i++){const a=rnd(6.283),r=rnd(1,14);Grain.add(P.pos.x+cos(a)*r-w.x*9,P.pos.y+rnd(.1,3),P.pos.z+sin(a)*r-w.z*9,w.x*rnd(18,34),rnd(-1,3),w.z*rnd(18,34),rnd(.01,.05),.8)}}
    else{this.vx=damp(this.vx,0,4,dt);this.vz=damp(this.vz,0,4,dt)}
    P.pos.x+=this.vx*dt;P.pos.z+=this.vz*dt;
    if(this.tum>0){this.tum-=dt;Rag.tick(dt,!Boost.air);if(this.tum<=0||!Boost.air&&this.tum<.9){this.tum=0;Rag.stop();Boost.stun=.5;Snd.fall(.8)}}
    if(this.hurt>=1){Gone.start()}},
  hint(){return this.phase==='calm'?this.roof>.6?'Stay in here until the storm passes':`Sandstorm, ${max(1,ceil(this.d/STORM.speed))} s. Get inside a reef mountain`:this.roof>.6?'You are out of the wind':'Get under stone'}};
