'use strict';
/* ───────────── on foot: stride, noise, sinking ───────────── */
const Modes={},F={speed:0,trem:0};
/* sink 0..1 is how far the liquid sand has you. Past .8 you are stuck until you rock loose with A, D, A, D */
const Sink={v:0,last:'',stuck:false,
  rock(code){if(!this.stuck||code===this.last)return;this.last=code;this.v=max(0,this.v-.13);G.noise=min(100,G.noise+1.5);Snd.drift('drag');Snd.pull();G.shake=max(G.shake,.18);for(let i=0;i<8;i++){const a=rnd(6.28);Grain.add(P.pos.x+cos(a)*.35,P.pos.y+this.v*.7+.05,P.pos.z+sin(a)*.35,cos(a),rnd(1,2.6),sin(a),rnd(.012,.03),.7)}if(this.v<.38){this.stuck=false;lore('You are loose. Run.',1.6)}},
  tick(dt,l,mv,quiet,run){const up=l*(quiet&&mv?-.05:run?.52:mv?.40:.22)-(1-l)*(1-l)*.5;this.v=clamp(this.v+dt*(this.stuck?max(up,l*.02):up));if(!this.stuck&&this.v>.82){this.stuck=true;this.last='';/* your stride just stopped dead, so it hesitates: this is the window to get out */Brain.grip=max(0,Brain.grip-.45);G.noise=min(G.noise,62);Snd.pull();lore('The sand has your legs. Rock free: {rock}',3)}if(this.v<.3)this.stuck=false}};
/* sand, or stone. 'hollow' is the floor of a cave, a canyon or a crevice, 'mound' is the top of an arch, a dome or a mountain */
function under(x,z,rock,h=0){const m=Rock.hit(x,z,6);if(!m)return rock?'mound':'sand';if(m.type==='valley'&&h<12&&hypot(m.x-x,m.z-z)<m.rm)return'hollow';for(let y=3;y<34;y+=2)if(Rock.d(x,h+y,z)>0)return'hollow';/* a crevice: walls on two opposite sides. Uphill on one side is only a slope */const w=a=>[2.5,5,7.5].some(r=>Rock.d(x+sin(a)*r,h+2.2,z+cos(a)*r)>0);for(let i=0;i<4;i++){const a=i*PI/4;if(w(a)&&w(a+PI))return'hollow'}return rock?'mound':'sand'}
Modes.walk=dt=>{Pass.ready(dt);if(G.state!=='walk')return;const x0=P.pos.x,z0=P.pos.z;if(Haul.ride(dt)){P.quiet=damp(P.quiet||0,0,7,dt);if(Worm.active&&!G.leaving)Brain.tick(dt,true);obj(Haul.hint());return}fwd(G.cy,v1);v2.set(cos(G.cy),0,-sin(G.cy));v3.set(0,0,0);if(!Emote.holds()&&!Haul.help)v3.addScaledVector(v1,ahead()).addScaledVector(v2,steer());if(Listen.on)Listen.guide(v3);if(Boost.slip&&!Boost.air)v3.multiplyScalar(.25);
  if(Haul.help){const l=Haul.lines.get(Haul.help.id);if(l&&l.p.length>1){const T=l.l[l.l.length-1],q=Haul.on(l,max(0,T-3),v2),a=atan2(q.x-P.pos.x,q.z-P.pos.z);P.yaw+=atan2(sin(a-P.yaw),cos(a-P.yaw))*(1-exp(-6*dt))}}
  const push=min(1,v3.length()),mv=push>.1,/* half a push of the stick is a slow walk */quiet=!Listen.on&&!!(keys.ShiftLeft||keys.ShiftRight),run=keys.Space&&!quiet&&!Listen.on,slow=Sink.stuck?0:(1-.72*Sink.v)*Cold.legs(),mid=quiet||Gait.m&&Gait.m.air&&Gait.h>.01;if(!quiet)Gait.fell=false;
  P.quiet=damp(P.quiet||0,quiet?1:0,7,dt);if(mv&&!Sink.stuck){v3.normalize();const ty=atan2(v3.x,v3.z),d=atan2(sin(ty-P.yaw),cos(ty-P.yaw));P.yaw+=d*(1-exp(-(quiet?5:9)*dt))}
  const up=Boost.tick(dt,!!Rock.hit(P.pos.x,P.pos.z,-14));
  if(up){Gait.on=false;Gait.m=null;Gait.h=damp(Gait.h,0,12,dt);P.speed=damp(P.speed,mv?BOOST.speed*(Boost.on?1:.8):0,Boost.on?1.8:.7,dt);P.pos.x+=sin(P.yaw)*P.speed*dt;P.pos.z+=cos(P.yaw)*P.speed*dt}
  else if(mid&&(mv||Gait.m||Gait.fell)&&!Sink.stuck)Gait.step(dt,slow,mv);
  else{if(!quiet)Gait.on=false;Gait.h=damp(Gait.h,0,12,dt);Gait.dip=damp(Gait.dip,0,6,dt);
    P.speed=damp(P.speed,mv&&!quiet?(run?9.5:4.8*lerp(.38,1,push))*slow*(Boost.wind>0?.35:Boost.stun>0?.3:1):0,7,dt);P.pos.x+=sin(P.yaw)*P.speed*dt;P.pos.z+=cos(P.yaw)*P.speed*dt;
    const op=P.ph;P.ph+=P.speed*dt*(P.speed>6?1.75:2.15);if(P.speed>.5&&floor(op/PI)!==floor(P.ph/PI)){const l=floor(P.ph/PI)%2?1:-1,fx=P.pos.x+cos(P.yaw)*.1*l+sin(P.yaw)*.2,fz=P.pos.z-sin(P.yaw)*.1*l+cos(P.yaw)*.2,dp=run?.14:.1,sp=P.speed;
      Sand.stamp(fx,fz,P.yaw,.085,.18,dp,.22);Scar.foot(fx,fz,P.yaw,.085,.18,dp,.22);Snd.step(run?1.5:1,under(fx,fz,P.rock,Boost.fl));Vib.mine(run?.62:.3);if(!P.rock){rip[ripI].set(fx,fz,0,run?.16:.09);ripI=(ripI+1)%4}
      for(let i=0;i<(run?7:3);i++)Grain.add(fx,P.pos.y+.03,fz,rnd(-.8,.8)+sin(P.yaw)*sp*.25,rnd(.5,1.8),rnd(-.8,.8)+cos(P.yaw)*sp*.25,rnd(.008,.02),.5);Dust.add(P.pos.x,P.pos.y+.1,P.pos.z,0,.4,0,.35,.9,.22)}}
  const h=hitFeature(P.pos.x,P.pos.z,1);if(h&&h.type!=='outpost'&&h.type!=='needle'){const a=atan2(P.pos.x-h.x,P.pos.z-h.z);P.pos.x=h.x+sin(a)*(h.r+1);P.pos.z=h.z+cos(a)*(h.r+1)}
  Solids.push(P.pos);Needle.push(P.pos);
  Rock.walk(P.pos,x0,z0,Boost.alt);Thump.tick(dt);
  /* in the stone: no rhythm carries, the wind drops, water ticks somewhere */
  const inn=!!Rock.hit(P.pos.x,P.pos.z,-14);P.cave=damp(P.cave||0,Rock.cover(P.pos.x,P.pos.z),2,dt);if(P.cave>.55&&random()<dt*.5)Snd.drip();
  const hunted=Worm.active&&!G.leaving,ring=hunted&&Brain.mode==='ring',l=hunted&&!up?Brain.liquid():0;Sink.tick(dt,l,mv,quiet,run);
  P.pos.y=(P.rock?dune:groundH)(P.pos.x,P.pos.z)-Sink.v*.72+Boost.alt+(Boost.alt>30?Rock.base(P.pos.x,P.pos.z,Boost.alt)-dune(P.pos.x,P.pos.z):0);if((Site.t-=dt)<0){Site.t=.3;Site.check()}
  /* sand dancing on the surface around you as it comes near */
  if(hunted&&random()<F.trem*1.5+l){for(let i=0;i<2+l*5;i++){const a=rnd(6.28),r=rnd(.6,9),x=P.pos.x+cos(a)*r,z=P.pos.z+sin(a)*r;Grain.add(x,groundH(x,z)+.02,z,rnd(-.2,.2),rnd(.5,1.4+l*1.6),rnd(-.2,.2),rnd(.008,.022),.45)}}
  /* an even stride is a rhythm, and a rhythm is an invitation. Broken steps lose it faster than standing still */
  const loud=mv&&!quiet&&!Sink.stuck&&!inn&&!up;G.noise=clamp(G.noise+dt*(up?(Boost.on?0:-3):Sink.stuck?3/* it can feel you struggling: only getting loose helps */:loud?(run?9.5:4.6*lerp(.55,1,push))*(1+Song.here.level*.07)*Song.ease(Song.here)*Song.here.hear*(Song.here.habit==='warden'&&Song.d<700?1.3:1)*(1+.5*Day.night)/* no wind at night to hide in */:quiet&&mv?/* close to silent, never quite */(G.noise>9+3*Day.night?(ring?-11:-7):2.4):inn?-14:ring?-7:-6),0,100);
  if(G.grace>0){/* just off a worm: nothing is listening for you yet */G.grace-=dt;G.noise=0}
  Clash.foot();if(G.state!=='walk')return;let ph2;const ph=Haul.hint()||Pass.hint();obj(Sink.stuck?'Rock free: {rock}':Gait.fell&&Gait.ft>.3?'You lost the step. Let go, then start again':ph?ph:Storm.on&&Storm.phase!=='pass'?Storm.hint():Cold.hint()?Cold.hint():Flicker.near()?`Press {E} to climb into the Flicker. Lift charge ${floor(Flicker.fuel)}%`:Listen.on?Listen.hint():ring?(Brain.safe()?'You are on stone. It cannot reach you':'It is under you. Drift-step out: hold {Shift} and move'):hunted&&Brain.mode==='charge'?'It is following your steps. Hold {Shift} to break them, or reach stone':!Boost.gift&&hypot(P.pos.x-Crescida.lx,P.pos.z-Crescida.lz)<42?'Press {E} to touch the Great Lode':(ph2=Listen.hint())?ph2:inn?'Stone all around. Nothing hears you here':(ph2=Pass.crowd())?`${ph2.p.name} is calling a murrow. Move ${ph2.m} m further away to call your own`:Site.gap?`Too close to stone to call one: ${Site.gap} m more`:Song.whole()?`Press {E}. One strike, and ${Song.here.name} will come`:'Open ground. Press {E} to plant the knell');
  if(Worm.active&&G.leaving){const p=Worm.pos,w=Reef.swim(p,Worm.yaw,Worm.yaw,70,.6,dt);Worm.move(SW.x,p.y-10*dt,SW.z,w);wake(dt,40);F.trem=.5*clamp(1-G.st/7);Worm.mark=damp(Worm.mark,0,.3,dt);if(G.st>5)Worm.sink+=dt*6;if(G.st>17){Worm.hide();G.leaving=false}}
  else if(!Worm.active){U.uL.value.w=0;if(G.noise>20)Brain.spawn()}
  else{const t=Brain.tick(dt,quiet);if(t<0){startDoom('It counted your steps and came up under the last one.');return}F.trem=t}
  for(const[k,v]of feats)if(v&&!seen.has(k)&&hypot(v.x-P.pos.x,v.z-P.pos.z)<v.near){seen.add(k);lore(LORE[v.type][seen.size%2],7)}};
