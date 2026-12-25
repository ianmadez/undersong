'use strict';
/* What the worm does while you are on foot. It is blind and nearly mindless: it follows rhythm.
   It never knows where you are, only `heard`: the last place your noise came from. It hunts that spot, so
   going quiet and walking away from it is a real escape. When it loses you it stays wherever it sank, and
   the next time you wake it, it comes from there.
     far    under the sand, circling. You hear it and feel it, you do not see it
     charge it has your stride. Runs at you just under the surface, spine tips cutting the sand
     ring   inside ~120 m it slows and circles. The sand goes liquid. `grip` counts to the strike
     lose   it lost the beat and slides away
   Reef stone (spires, needles) is solid ground: no liquid sand and no strike there. */
const Brain={mode:'far',grip:0,sore:0,side:1,beat:0,heard:V(),ln:0,
  reset(){this.mode='far';this.grip=this.sore=0;this.idle=0;this.fe=0;U.uL.value.w=0},
  safe(){return!!hitFeature(P.pos.x,P.pos.z,16)},
  spawn(){Song.pick();const D=Song.from(Song.m),dd=hypot(D.x-P.pos.x,D.z-P.pos.z),a=atan2(D.x-P.pos.x,D.z-P.pos.z),/* a ship is heard from much further off, and what hears it has further to come */far=G.state==='fly',r=clamp(dd,far?1100:300,far?1700:640),at={x:P.pos.x+sin(a)*r,z:P.pos.z+cos(a)*r};Reef.slide(at);const{x,z}=at;this.heard.copy(P.pos);this.reset();this.side=random()<.5?1:-1;Worm.place(x,dune(x,z)-BR-26,z,a+PI/2,fwd(a+PI/2),true);Worm.open=0;Worm.mark=0;Snd.far();spoutT=1.2;lore(Song.echo()>.1?`${Song.m.name} heard your footsteps.`:'Something heard your footsteps.',4)},
  /* returns how hard the ground should shake, 0..1, or -1 when it strikes */
  tick(dt,quiet){/* it will not leave its own ground after you */const Q=Song.m,out=Song.foreign,p=Worm.pos,H=this.heard,/* no step carries out of a cave or a valley */n=out?0:World.heard(P.den>.5?0:G.noise,dt);if(out&&this.mode==='far')this.mode='lose';if(n>this.ln+1e-4||n>=99)H.copy(P.pos);if(World.lt>0)H.copy(World.lp);this.ln=n;const dx=H.x-p.x,dz=H.z-p.z,d=hypot(dx,dz),to=atan2(dx,dz),safe=this.safe(),L=U.uL.value;
    if(this.mode==='far'&&n>Q.wake){this.mode='charge';this.fe=0;if(Q.habit!=='stalker')Snd.roar(.45)}
    else if(this.mode==='charge'){if(n<Q.keep){this.mode='lose';if(out)lore(`${Song.m.name} has stopped at its border.`,4)}else if(Q.habit==='feinter'&&!this.fe&&d<230){/* breaks off, and then it means it */this.fe=4.5;this.side=-this.side}else if(d<125+Q.wide&&!(this.fe>0)){this.mode='ring';this.grip=this.sore;this.sore=0}}
    else if(this.mode==='ring'&&d>240)this.mode='charge';
    else if(this.mode==='ring'){this.grip=clamp(this.grip+dt*(safe?-.3:ss(18,70,n)*.17*(1+G.level*.06)*Song.ease()*Q.grip));if(n<Q.drop){this.mode='lose';lore(out?`${Song.m.name} has stopped at its border.`:'It has lost you. Keep your steps uneven.',4)}else if(this.grip>=1&&hypot(H.x-P.pos.x,H.z-P.pos.z)>Q.miss){/* it strikes where you were */crater(H.x,H.z,.8);Snd.roar(1);lore('It struck where you were a moment ago.',3.5);Hurt.strike(H.x,H.z);if(G.state!=='walk'&&G.state!=='fly')return 0;this.grip=0;this.mode='lose';G.noise=min(G.noise,30)}else if(this.grip>=1&&!safe)return-1}
    else if(this.mode==='lose'){if(n>Q.wake+7)this.mode='charge';else if(d>330&&n<14)this.mode='sink'}
    else if(this.mode==='far'){this.idle=n<13?(this.idle||0)+dt:0;if(this.idle>14)this.mode='sink'}
    /* it lets go of you: the whole body settles away into the deep, and only then is it gone */
    if(this.mode==='sink'){if(n>40&&Worm.sink<20)this.mode='far';else{Worm.sink+=dt*lerp(1.5,7,ss(0,30,Worm.sink));if(Worm.sink>62){Worm.hide();this.reset();return 0}}}else Worm.sink=max(0,Worm.sink-dt*6);
    const m=this.mode==='sink'?'lose':this.mode,gone=this.mode==='sink';let want,v,dep;
    if(m==='far'){want=to+this.side*(d>330?1.1:1.75);v=34;dep=-BR-lerp(36,24,n/48)}
    else if(m==='charge'){if(this.fe>0){this.fe=max(0,this.fe-dt)||-1}want=this.fe>0?to+PI*.8*this.side:to;v=(lerp(46,78,ss(120,400,d))+62*ss(520,1200,d))*Q.chase*(this.fe<0?1.25:1);dep=-BR-3+5*ss(420,150,d)}
    else if(m==='ring'){want=to+this.side*(d<62+Q.wide?2.1:d<84+Q.wide?1.62:1.25);v=46*Q.chase;dep=-BR-9-12*this.grip}
    else{want=to+PI*.86*this.side;v=50;dep=-BR-20}
    const w=Reef.swim(p,Worm.yaw,want,v,m==='ring'?.85:.6,dt),x=SW.x,z=SW.z;
    Worm.mark=damp(Worm.mark,gone?0:m==='far'?0:m==='lose'?.1:m==='charge'?.45:.6,1.5,dt);Worm.move(x,damp(p.y,(dune(x,z)+dune(x+sin(w)*40,z+cos(w)*40)+dune(x-sin(w)*40,z-cos(w)*40))/3+dep,1.1,dt),z,w);Worm.open=0;wake(dt,v,m==='far'?.12:1.4);
    L.x=x;L.y=z;L.z=150;L.w=damp(L.w,safe||gone?0:m==='ring'?1:m==='charge'?.55:.06,1.6,dt);
    this.beat-=dt;if(!gone&&n>20&&this.beat<=0){const hush=Q.habit==='stalker'&&m!=='ring';this.beat=lerp(.42,1.6,clamp(d/450))*(hush?2.4:1);Snd.heart();Vib.theirs(.75);
      /* each beat sends a low swell through the sand, arriving from its side */
      const bx=P.pos.x-p.x,bz=P.pos.z-p.z,q=hypot(bx,bz);if(q<420&&q>14){const r=1.6;rip[ripI].set(P.pos.x-bx/q*r*4,P.pos.z-bz/q*r*4,0,.35+.5*clamp(1-d/420));ripI=(ripI+1)%4}}
    if(!gone&&Q.habit!=='stalker'&&(m==='far'||m==='charge'))heralds(dt,m==='far'?7.5:2.3,m==='far'?.9:.7+.6*clamp(1-d/560))
    const near=clamp(1-hypot(P.pos.x-p.x,P.pos.z-p.z)/520)*(1-ss(0,40,Worm.sink));return(Q.habit==='stalker'&&m!=='ring'?.45:1)*near*near*(m==='far'?.8:m==='lose'?.7:1.15)+(m==='ring'?.2+.3*this.grip:0)},
  /* how liquid the sand is under the player, 0..1 */
  liquid(){const L=U.uL.value;return Worm.active&&!this.safe()?L.w*(1-ss(L.z*.5,L.z,hypot(P.pos.x-L.x,P.pos.z-L.y))):0}};
