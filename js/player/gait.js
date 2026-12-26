'use strict';
/* The drift-step: a broken walk made of separate moves, so no rhythm ever forms.
   The five moves (drag, drag, strafe, hop, skip) come out of a shuffled bag: always the same
   vocabulary, never the same order, with uneven lengths and uneven rests between them.
   Feet are planted in the world: a foot only moves when its move says so, and it cuts the sand as it slides. */
const MOVES={
  drag:  {T:[.78,1.02],f:1.45,s:.12,lift:.0,air:0,  dip:.10},
  strafe:{T:[.62,.80], f:.75, s:1.0,lift:.03,air:0, dip:.07},
  hop:   {T:[.52,.60], f:1.35,s:.15,lift:.10,air:.15,dip:.13},
  skip:  {T:[.46,.56], f:1.5, s:.3, lift:.16,air:.09,dip:.05}};
/* Learning it. Early on your feet tangle now and then: you stop dead, it makes a noise, and you have to let go and start again.
   Every move you finish teaches you a little. At the last level it never happens again. `at` is moves needed, `slip` the chance per move */
const LEARN={at:[0,45,130,270,470,740],slip:[.085,.062,.042,.025,.012,0],calm:5,noise:10};
const Step={n:0,since:0,
  get lvl(){let l=0;while(l<LEARN.at.length-1&&this.n>=LEARN.at[l+1])l++;return l},
  load(){try{this.n=max(0,+localStorage.getItem('undersong.step')||0)}catch{}},
  done(){const a=this.lvl;this.n++;this.since++;const b=this.lvl;if(b>a){lore(b===LEARN.at.length-1?'You\'ve mastered the drift-step. You won\'t trip anymore.':`You\'re getting better at the drift-step. ${b} of ${LEARN.at.length-1}.`,4);this.save()}else if(this.n%10===0)this.save()},
  save(){try{localStorage.setItem('undersong.step',this.n)}catch{}},
  /* never twice in a row, and less when it is right under you */
  slips(){return this.since>=LEARN.calm&&random()<LEARN.slip[this.lvl]*(Worm.active&&Brain.mode==='ring'?.5:1)}};
Step.load();
const Gait={fell:false,ft:0,bag:[],m:null,name:'',u:0,T:1,rest:0,lead:0,side:1,go:0,h:0,dip:0,sway:0,on:false,last:'',
  feet:[{x:0,z:0,y:0,ax:0,az:0,cut:0},{x:0,z:0,y:0,ax:0,az:0,cut:0}],
  draw(){if(!this.bag.length){const b=['drag','drag','strafe','hop','skip'];for(let i=4;i>0;i--){const j=floor(rnd(i+1));[b[i],b[j]]=[b[j],b[i]]}if(b[4]===this.last&&this.last!=='drag')b.unshift(b.pop());this.bag=b}return this.bag.pop()},
  home(i,rem,o){/* where foot i belongs once the current move is finished */const k=i?-1:1,fw=(i===this.lead?.17:-.13),y=P.yaw,m=this.m,f0=rem*(m?m.f*this.go:0)+fw,s0=rem*(m?m.s*this.side*this.go:0)+k*.13;o.x=P.pos.x+sin(y)*f0+cos(y)*s0;o.z=P.pos.z+cos(y)*f0-sin(y)*s0;return o},
  enter(){this.on=true;this.fell=false;this.m=null;this.rest=.08;this.bag.length=0;for(let i=0;i<2;i++){const f=this.feet[i];this.home(i,0,f);f.y=0}},
  trip(){this.fell=true;this.ft=0;Step.since=0;G.noise=min(100,G.noise+LEARN.noise);Snd.trip();Vib.mine(.5);G.shake=max(G.shake,.16);const y=P.yaw;for(let i=0;i<9;i++)Grain.add(P.pos.x+sin(y)*.3,P.pos.y+.04,P.pos.z+cos(y)*.3,sin(y)*rnd(.5,2)+rnd(-.6,.6),rnd(.6,1.7),cos(y)*rnd(.5,2)+rnd(-.6,.6),rnd(.008,.02),.55);Dust.add(P.pos.x+sin(y)*.3,P.pos.y+.1,P.pos.z+cos(y)*.3,sin(y)*.6,.4,cos(y)*.6,.4,1.1,.25);if(!this.told){this.told=true;lore('You tripped. Let go and try again. You\'ll get better with practice.',5)}},
  /* moves the player; k scales the stride when the sand is holding them */
  step(dt,k,mv){if(!this.on)this.enter();
    if(this.fell){/* stopped, one foot across the other, until you let go */this.ft+=dt;P.speed=damp(P.speed,0,14,dt);this.h=damp(this.h,0,14,dt);this.dip=damp(this.dip,this.ft<.5?.24:.06,this.ft<.5?14:4,dt);this.sway=damp(this.sway,this.ft<.35?this.side*.3:0,8,dt);if(!mv&&this.ft>.3){this.fell=false;this.rest=.12;this.bag.length=0}return}
    if(!this.m){this.h=damp(this.h,0,14,dt);this.dip=damp(this.dip,.03,6,dt);P.speed=damp(P.speed,0,10,dt);if((this.rest-=dt)>0)return;
      this.name=this.last=this.draw();const m=this.m=MOVES[this.name];this.T=rnd(m.T[0],m.T[1]);this.u=0;this.go=k*rnd(.88,1.12);this.lead=this.name==='skip'?this.lead:1-this.lead;this.side=this.name==='strafe'?(random()<.5?1:-1):(this.lead?-1:1);
      if(this.name==='strafe')this.lead=this.side>0?0:1;for(const f of this.feet){f.ax=f.x;f.az=f.z;f.cut=0}
      Snd.drift(this.name,this.T*.82);Vib.mine(.07)}
    const m=this.m,u0=this.u,u=this.u=min(1,u0+dt/this.T),e=x=>ss(.06,.94,x),de=e(u)-e(u0),y=P.yaw,fd=m.f*this.go*de,sd=m.s*this.side*this.go*de;
    P.pos.x+=sin(y)*fd+cos(y)*sd;P.pos.z+=cos(y)*fd-sin(y)*sd;P.speed=dt>0?hypot(fd,sd)/dt:0;
    this.h=m.air*sin(PI*ss(.22,.8,u));this.dip=m.dip*(m.air?(1-ss(.1,.3,u)+ss(.72,.9,u)*(1-ss(.9,1,u)*.6)):sin(PI*u));this.sway=damp(this.sway,this.side*(this.name==='strafe'?.16:.07),6,dt);
    for(let i=0;i<2;i++){const f=this.feet[i],ld=i===this.lead,v=m.air?ss(.2,.82,u):ld?ss(.02,.62,u):ss(.34,1,u),h=this.home(i,1-e(u),gh);
      const px=f.x,pz=f.z,arc=this.name==='drag'?sin(PI*v)*(i?-1:1)*.13:0;f.x=lerp(f.ax,h.x,v)+cos(y)*arc;f.z=lerp(f.az,h.z,v)-sin(y)*arc;f.y=(m.lift*(ld||m.air?1:.2)+m.air)*sin(PI*clamp(v));
      const d=hypot(f.x-px,f.z-pz);if(f.y<.035&&d>.0005){f.cut+=d;if(f.cut>.07){f.cut=0;Sand.stamp(f.x,f.z,y,.085,.13,.045,.55);if(random()<.22){Scar.foot(f.x,f.z,y,.085,.15,.045,.5);Grain.add(f.x,P.pos.y+.03,f.z,rnd(-.3,.3)+sin(y)*.5,rnd(.2,.7),rnd(-.3,.3)+cos(y)*.5,rnd(.006,.015),.4)}}}}
    if(u>=1){if(m.air||m.lift>.05){for(const f of this.feet){Sand.stamp(f.x,f.z,y,.09,.17,.06,.3);Scar.foot(f.x,f.z,y,.09,.17,.06,.3)}Dust.add(P.pos.x,P.pos.y+.08,P.pos.z,0,.25,0,.3,.9,.18)}
      this.m=null;Step.done();if(mv&&Step.slips()){this.trip();return}/* the rest is as uneven as the moves: now and then none, now and then a held breath */this.rest=random()<.25?.02:random()<.2?rnd(.4,.7):rnd(.08,.3)}}};
const gh={x:0,z:0};
