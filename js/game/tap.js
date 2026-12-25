'use strict';
/* tapping */
const PAT=[[0,.5,2,2.5],[0,.5,2,2.5,3.5],[0,.5,1.5,2,2.5],[0,.5,1,2,2.5,3.25],[0,.75,1.5,2.5,3]];
const Tap={notes:[],t:0,call:0,alarm:0,next:0,combo:0,ang:0,r:430,judge:0};
function startTap(){setState('tap');Object.assign(Tap,{notes:[],t:0,call:0,alarm:0,next:2.2,combo:0,r:430,ang:G.cy+.5});P.pos.x=G.site.x;P.pos.z=G.site.z;P.yaw=G.cy;
  U.uCym.value.set(P.pos.x+sin(P.yaw)*.6,P.pos.z+cos(P.yaw)*.6,0,0);/* if one is already about, that is the one you are calling */const near=Worm.active&&!G.leaving&&!Song.foreign&&hypot(Worm.pos.x-P.pos.x,Worm.pos.z-P.pos.z)<600;if(!near){Song.pick();const D=Song.from(Song.m),a=atan2(D.x-P.pos.x,D.z-P.pos.z),at={x:P.pos.x+sin(a)*Tap.r,z:P.pos.z+cos(a)*Tap.r};Reef.slide(at);Worm.place(at.x,dune(at.x,at.z)-BR-24,at.z,a+PI/2,fwd(a+PI/2),true)}G.leaving=false;Worm.open=0;Worm.mark=.12;Brain.reset();Sink.v=0;Sink.stuck=false;P.quiet=0;Gait.on=false;Gait.h=0;
  obj('Strike when the ring closes on the heart');lore(Song.echo()>.1?`${Song.m.name}. You know some of this one.`:'Listen for its heart and strike with it.',5)}
function judge(s,c){$('judge').textContent=s;$('judge').style.color=c;Tap.judge=.7}
/* `late` is how long ago the press really happened: a controller is only read once a frame */
function strike(late=0){if(G.state!=='tap'||G.paused||Menu.on||P.strike<.09)return;const now=Tap.t+min(.05,(performance.now()-frameAt)/1000)-late;P.strike=0;let b=null;for(const n of Tap.notes)if(!n.hit&&(!b||abs(n.t-now)<abs(b.t-now)))b=n;
  const e=b?abs(b.t-now):9,ok=.16-min(.04,G.level*.007)+.02*Song.echo();const x=U.uCym.value.x,z=U.uCym.value.y;
  if(e<ok){b.hit=true;const pf=e<.07;Tap.combo++;Tap.call=min(100,Tap.call+(pf?7.5:5)+min(3,Tap.combo*.2));Tap.alarm=max(0,Tap.alarm-(pf?4:1));judge(pf?'True':'Close',pf?'#7ff0dc':'#f3e2cb');Snd.strike(true);rip[ripI].set(x,z,0,pf?.75:.45)}
  else{Tap.combo=0;Tap.alarm+=11+G.level;judge('Off the beat','#ff7a45');Snd.strike(false);rip[ripI].set(x,z,0,.2)}
  ripI=(ripI+1)%4;Sand.stamp(x,z,0,.17,.17,e<ok?.12:.07,.5);Vib.mine(e<ok?.8:.5);G.shake=max(G.shake,.12);for(let i=0;i<14;i++){const a=rnd(6.28),v=rnd(1,3.4);Grain.add(x,groundH(x,z)+.05,z,cos(a)*v,rnd(1,3.5),sin(a)*v,rnd(.012,.035),.7)}for(let i=0;i<3;i++)Dust.add(x,groundH(x,z)+.1,z,rnd(-1,1),.5,rnd(-1,1),rnd(.25,.6),1.2,.3)}

Modes.tap=dt=>{Tap.t+=dt;P.speed=0;P.pos.y=groundH(P.pos.x,P.pos.z);const beat=60/(82+G.level*5+Song.m.beat);
  while(Tap.next<Tap.t+4){/* each murrow has a figure it comes back to */const p=PAT[random()<.55?min(Song.m.pat,G.level):floor(rnd(min(PAT.length,1+G.level)))];for(const n of p)Tap.notes.push({t:Tap.next+n*beat*1.15});Tap.next+=4*beat*1.15}
  for(const n of Tap.notes){if(!n.snd&&Tap.t>=n.t){n.snd=1;Snd.heart()}if(!n.hit&&!n.miss&&Tap.t>n.t+.17){n.miss=n.hit=true;Tap.combo=0;Tap.alarm+=9+G.level;judge('Missed','#ff7a45')}}Tap.notes=Tap.notes.filter(n=>n.t>Tap.t-.6);
  Tap.alarm=max(0,Tap.alarm-dt*.9);const cy=U.uCym.value;cy.z=damp(cy.z,.25+Tap.call*.009,3,dt);cy.w+=dt*2;
  /* it circles closer the whole time, but only the moving ridge ever shows */
  const k=max(Tap.call,Tap.alarm)/100;Tap.r=damp(Tap.r,lerp(400,150,k),.5,dt);const p=Worm.pos,to=atan2(p.x-P.pos.x,p.z-P.pos.z),w=Reef.swim(p,Worm.yaw,to+PI/2+clamp((hypot(p.x-P.pos.x,p.z-P.pos.z)-Tap.r)*.012,-1.2,1.2),46,.7,dt),x=SW.x,z=SW.z;Worm.sink=max(0,Worm.sink-dt*8);Worm.move(x,damp(p.y,dune(x,z)-BR-22+16*k,1.4,dt),z,w);wake(dt,46,.3+.6*k);F.trem=.1+Tap.call*.0045+Tap.alarm*.004;
  const L=U.uL.value;L.x=x;L.y=z;L.z=130;L.w=damp(L.w,.8,1,dt);
  if(Tap.alarm>=100){crater(P.pos.x,P.pos.z,.8);Snd.roar(1);knock('You lost the count, and it came up angry.',sin(G.cy+PI),cos(G.cy+PI),44)}else if(Tap.call>=100)startApproach()};
