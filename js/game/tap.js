'use strict';
/* tapping */
/* the figures a heart can make, from an even one to one that is all elbows. Each murrow has its own (`pat`), and strays from it the angrier it is */
const PAT=[[0,.5,2,2.5],[0,.5,2,2.5,3.5],[0,.5,1.5,2,2.5],[0,.75,1.5,2.5,3],[0,.5,1,2,2.5,3.25],[0,.75,1.25,2.25,2.75,3.5],[0,.5,1.25,1.75,2.75,3.25]];
const Tap={notes:[],t:0,call:0,alarm:0,next:0,combo:0,ang:0,r:430,judge:0};
function startTap(){const y0=P.yaw;setState('tap');Object.assign(Tap,{notes:[],t:0,call:0,alarm:0,next:2.2,first:2.2,hits:0,combo:0,mad:0,r:430,ang:G.cy+.5});P.pos.x=G.site.x;P.pos.z=G.site.z;P.yaw=G.cy;
  U.uCym.value.set(P.pos.x+sin(P.yaw)*.6,P.pos.z+cos(P.yaw)*.6,0,0);/* if one is already about, that is the one you are calling *//* one on its way down is taken from where it is, or left lying where it went */Leave.on=Leave.got=Leave.out=false;Ap.miss=false;Worm.whip=0;const near=Worm.active&&!Song.foreign&&hypot(Worm.pos.x-P.pos.x,Worm.pos.z-P.pos.z)<600;if(!near){if(Worm.active&&G.leaving)Worm.hide();Song.pick();const D=Song.from(Song.m),a=atan2(D.x-P.pos.x,D.z-P.pos.z),at={x:P.pos.x+sin(a)*Tap.r,z:P.pos.z+cos(a)*Tap.r};Reef.slide(at);Worm.place(at.x,dune(at.x,at.z)-BR-24,at.z,a+PI/2,fwd(a+PI/2),true)}Tap.one=Song.m===Song.here&&Song.whole(Song.m)?1:0;G.leaving=false;Worm.open=0;Worm.mark=.12;Brain.reset();Sink.v=0;Sink.stuck=false;P.quiet=0;Gait.on=false;Gait.h=0;
  if(Tap.one){Once.start(y0,P.yaw);P.yaw=y0;show('tap',false);cine(true);obj('');lore('',.1);return}obj('Strike when the ring closes on the heart: {strike}. Break off: {stop}');lore(numb()>.2?'Your hands are shaking with cold. The beat will be harder to hit.':Song.echo()>.1?`${Song.m.name}. You know some of this one.`:'Listen for its heart and strike with it.',5)}
/* pulling the knell before the verse is finished. They hate that more than any footstep: it comes for you nearly full of it, and the
   angrier ones may not even let you turn round. Before the first beat there is no verse to break */
const BREAK={noise:92,grip:.55,eat:[.10,.38]};
function breakOff(){if(G.state!=='tap'||Tap.mad||G.paused||Tap.one||Tap.t<.6)return;const m=Song.m,early=!Tap.hits&&Tap.t<Tap.first;Snd.pull();U.uCym.value.z=0;
  if(early){/* it swims off under the sand */startWalk();Brain.reset();G.grace=0;lore('You pull the knell before the first beat. Nothing heard it.',3);return}
  if(random()<lerp(BREAK.eat[0],BREAK.eat[1],m.anger)){startDoom(`You broke off in the middle of a verse. Murrows hate that, and ${m.name} was already under you.`);return}
  startWalk();G.leaving=false;G.grace=0;G.noise=BREAK.noise;Brain.reset();Brain.mode='charge';Brain.sore=BREAK.grip;Brain.heard.copy(P.pos);Snd.roar(1.1);G.shake=max(G.shake,.6);lore(`You broke off in the middle of a verse. They hate that. ${m.name} is coming for you.`,5)}
/* how far the cold has got into your hands, 0..1 */
const numb=()=>ss(.25,.9,Cold.v);
function judge(s,c){$('judge').textContent=s;$('judge').style.color=c;Tap.judge=.7}
/* `late` is how long ago the press really happened: a controller is only read once a frame */
function strike(late=0){if(G.state!=='tap'||Tap.one||Tap.mad||G.paused||Menu.on||P.strike<.09)return;const now=Tap.t+min(.05,(performance.now()-frameAt)/1000)-late;P.strike=0;Tap.hits++;let b=null;for(const n of Tap.notes)if(!n.hit&&(!b||abs(n.t-now)<abs(b.t-now)))b=n;
  const e=b?abs(b.t-now):9,/* stiff fingers: a smaller window, and a miss costs more */cv=numb(),ok=(.16-min(.04,G.level*.007)+.02*Song.echo())*(1-.35*cv);const x=U.uCym.value.x,z=U.uCym.value.y;
  if(e<ok){b.hit=true;const pf=e<.07*(1-.25*cv);Tap.combo++;Tap.call=min(100,Tap.call+(pf?7.5:5)+min(3,Tap.combo*.2));Tap.alarm=max(0,Tap.alarm-(pf?4:1));judge(pf?'True':'Close',pf?'#7ff0dc':'#f3e2cb');Snd.strike(true);rip[ripI].set(x,z,0,pf?.75:.45)}
  else{Tap.combo=0;Tap.alarm+=(11+G.level)*(1+.35*cv);judge('Off the beat','#ff7a45');Snd.strike(false);rip[ripI].set(x,z,0,.2)}
  ripI=(ripI+1)%4;Sand.stamp(x,z,0,.17,.17,e<ok?.12:.07,.5);Vib.mine(e<ok?.8:.5);Net.ev({t:'beat',x,z,k:e<ok?1:.5});G.shake=max(G.shake,.12);for(let i=0;i<14;i++){const a=rnd(6.28),v=rnd(1,3.4);Grain.add(x,groundH(x,z)+.05,z,cos(a)*v,rnd(1,3.5),sin(a)*v,rnd(.012,.035),.7)}for(let i=0;i<3;i++)Dust.add(x,groundH(x,z)+.1,z,rnd(-1,1),.5,rnd(-1,1),rnd(.25,.6),1.2,.3)}

/* you lost the count. It turns on you from wherever it was circling, and comes up through the place you are standing.
   Modes.leap carries it over the top of its jump and Leave takes it down */
const LUNGE={sp:150,turn:2.6,most:4.5,up:34,fall:22};
/* the view goes round to the side it will throw you, so you see it come and it does not run over the camera */
const swing=(a,k,dt)=>{G.cy+=atan2(sin(a-G.cy),cos(a-G.cy))*(1-exp(-k*dt))};
function lunge(dt){/* it comes in past you by the width of its own side, so what hits you is the flank of its head and you see all of it */const p=Worm.pos,rx=P.pos.x-p.x,rz=P.pos.z-p.z,d=hypot(rx,rz),b=atan2(rx,rz),off=Tap.sd*(BR-3)*ss(260,120,d),dx=rx-cos(b)*off,dz=rz+sin(b)*off,to=atan2(dx,dz),on=max(0,cos(to-Worm.yaw)),L=U.uL.value;Tap.mad+=dt;Tap.v=damp(Tap.v||46,lerp(50,LUNGE.sp,on),3,dt);
  const w=Reef.swim(p,Worm.yaw,to,Tap.v,LUNGE.turn,dt),x=SW.x,z=SW.z;Worm.sink=max(0,Worm.sink-dt*20);Worm.mark=damp(Worm.mark,1,3,dt);Worm.spd=Tap.v;Worm.move(x,damp(p.y,dune(x,z)-BR-lerp(2,14,ss(60,200,d))+/* the last stretch is out in the open: you see what hits you */24*ss(170,50,d),lerp(6,3,ss(60,200,d)),dt),z,w);wake(dt,70,1.4);
  L.x=x;L.y=z;L.w=damp(L.w,1,3,dt);U.uCym.value.z=damp(U.uCym.value.z,0,4,dt);F.trem=clamp(1.2-d/260,.35,1);G.shake=max(G.shake,.5*clamp(1-d/200));{/* the camera is on the side you will be thrown to before it gets there */const s=Tap.sd,th=atan2(-cos(w)*s+sin(w)*.3,sin(w)*s+cos(w)*.3),far=to+PI+s*.5,k=ss(330,170,d);swing(far+atan2(sin(th-far),cos(th-far))*k,lerp(2.2,6,k),dt)}
  v3.copy(P.pos);v3.y+=1;const by=rx*sin(w)+rz*cos(w);if(Clash.inside(Mine,v3,1.4)||by<-6&&d<90||Tap.mad>LUNGE.most){Tap.v=0;crater(x-sin(w)*14,z-cos(w)*14,1);Snd.roar(1.3);const s=Tap.sd;knock('You lost the count, and it came up angry.',cos(w)*s+sin(w)*.9,-sin(w)*s+cos(w)*.9,96);struck(w,s);if(d<110)Tap.mad=LUNGE.up}}
Modes.tap=dt=>{Tap.t+=dt;P.speed=0;P.pos.y=groundH(P.pos.x,P.pos.z);if(Tap.mad){lunge(dt);return}const beat=60/(82+G.level*5+Song.m.beat);
  while(!Tap.one&&Tap.next<Tap.t+4){/* each murrow has a figure it comes back to */const M=Song.m,p=PAT[random()<.15+.55*M.anger?floor(rnd(min(PAT.length,M.pat+2))):M.pat];for(const n of p)Tap.notes.push({t:Tap.next+n*beat*1.15});Tap.next+=4*beat*1.15}
  for(const n of Tap.notes){if(!n.snd&&Tap.t>=n.t){n.snd=1;Snd.heart()}if(!n.hit&&!n.miss&&Tap.t>n.t+.17){n.miss=n.hit=true;Tap.combo=0;Tap.alarm+=(9+G.level)*(1+.35*numb());judge('Missed','#ff7a45')}}Tap.notes=Tap.notes.filter(n=>n.t>Tap.t-.6);
  Tap.alarm=max(0,Tap.alarm-dt*.9);const cy=U.uCym.value;const gone=Tap.one&&Once.after>ONCE.answer+.9;/* it has answered, and goes deep for the run-up */cy.z=damp(cy.z,gone?0:Tap.one?.25+.7*clamp(Once.after+.5):.25+Tap.call*.009,gone?1.6:3,dt);cy.w+=dt*2;
  /* it circles closer the whole time, but only the moving ridge ever shows */
  const k=max(Tap.call,Tap.alarm)/100;Tap.r=damp(Tap.r,lerp(400,150,k),.5,dt);const p=Worm.pos,to=atan2(p.x-P.pos.x,p.z-P.pos.z),w=Reef.swim(p,Worm.yaw,to+PI/2+clamp((hypot(p.x-P.pos.x,p.z-P.pos.z)-Tap.r)*.012,-1.2,1.2),46,.7,dt),x=SW.x,z=SW.z;Worm.sink=max(0,Worm.sink-dt*8);Worm.move(x,damp(p.y,dune(x,z)-BR-(gone?48:22-16*k),1.4,dt),z,w);if(!gone)wake(dt,46,.3+.6*k);F.trem=.1+Tap.call*.0045+Tap.alarm*.004;
  const L=U.uL.value;L.x=x;L.y=z;L.z=130;L.w=damp(L.w,gone?0:.8,gone?2.4:1,dt);
  if(Tap.one){Once.tick(dt);return}
  if(Tap.alarm>=100){Tap.mad=.01;Tap.v=46;Tap.sd=sin(P.yaw-atan2(Worm.pos.x-P.pos.x,Worm.pos.z-P.pos.z))>0?1:-1;Tap.notes=[];show('tap',false);cine(true);obj('');Snd.roar(.7);lore('You lost the count, and it heard you lose it.',2.5)}else if(Tap.call>=100)startApproach()};
