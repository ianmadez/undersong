'use strict';
/* ───────────── tideways ─────────────
   When there was a sea its currents ran in beds between the murrows' grounds, and the murrows travelled along them. The sea is gone,
   each murrow stayed where the last tide left it, and the beds belong to nobody. A murrow that is ridden along one is calm.
   Nothing is stored. Every ground is one of two kinds, as the banks of an old current were, and a tideway is the strip `half` metres
   either side of a border between two unlike ones. So about half the borders have one, and a tideway never forks, never crosses
   another and never just stops. It is half as wide again as a grown murrow, and it swings round every reef mountain in its way, on
   the side it was nearest to. `Tide.d` is how far a point is from the middle of the nearest one.
   The same sum exists twice, here and in `field` below, which draws it into a small map (`U.uTw`) once in a while for the sand and
   the scan. Change both together. Tuning is in TIDE, but how wide it is drawn is typed into core/post.js (the scan) and world/terrain.js (the sand) */
const TIDE={half:41,edge:62,round:110,/* metres between a mountain and the middle of the way round it */berth:88,/* patience on a stranger and on one whose whole song you know, 1 is a gated ride on its own ground */calm:[.60,.25],
  /* seconds on a tideway for a murrow to stop being tired of one gate */rest:14,/* scan: seconds, metres, how far others see yours */time:8,sweep:2.4,far:3000,share:900,
  /* a gate you can see from the way, standing in somebody's ground */lure:1100,off:[150,200,260],/* seconds before the owner of the ground finds you */find:9,/* others on the road */pass:[40,80],/* and how far to one side they keep */aside:[74,96]};
const Tide=(()=>{const W=7168,N=1024,q9=[],homes=[],rocks=[];let hc='',rk='';
  const list=(x,z)=>{const S=SONG.cell,a=Math.round(x/S),b=Math.round(z/S),k=a+','+b;if(k!==hc){hc=k;homes.length=0;for(let i=-2;i<3;i++)for(let j=-2;j<3;j++){const m=Song.who(a+i,b+j);homes.push(m);m.bank??=h3(a+i,b+j,61)<.5?0:1}}return homes};
  /* to the border alone: the nearest of one kind against the nearest of the other, both taken softly so the way bends and has no corners */
  const line=(x,z)=>{const H=list(x,z),T=2*SONG.cell*TIDE.round,a=[1e18,1e18],s=[0,0],X=[0,0],Z=[0,0];for(const m of H)a[m.bank]=min(a[m.bank],(m.x-x)**2+(m.z-z)**2);if(max(...a)>1e17)return 1e4;for(const m of H){const k=m.bank,w=exp((a[k]-(m.x-x)**2-(m.z-z)**2)/T);s[k]+=w;X[k]+=w*m.x;Z[k]+=w*m.z}return(a[0]-a[1]-T*Math.log(s[0]/s[1]))/(2*max(500,hypot(X[0]/s[0]-X[1]/s[1],Z[0]/s[0]-Z[1]/s[1])))};
  /* the mountains that stand in one. Only those near enough to have been built */
  const stones=()=>{const k=Rock.live.map(m=>floor(m.x)).join();if(k===rk)return rocks;rk=k;rocks.length=0;for(const m of Rock.live){const s=line(m.x,m.z),r=m.rm+TIDE.berth;if(abs(s)<r+60)rocks.push({x:m.x,z:m.z,r:s<0?-r:r})}return rocks};
  /* a mountain belongs, with room round it, to the bank it mostly stands on. `r` carries which one that is */const d=(x,z)=>{let e=line(x,z);for(const m of stones()){const g=m.r<0?-1:1,q=abs(m.r)-hypot(x-m.x,z-m.z),a=e*g,h=max(0,60-abs(a-q));e=g*(max(a,q)+h*h/240)}return abs(e)};
  /* which way it runs here: the one nearest to `yaw` */
  const flow=(x,z,yaw)=>{let a=0,b=0;for(const[i,j]of[[30,0],[-30,0],[0,30],[0,-30]]){const e=d(x+i,z+j),gx=d(x+i+4,z+j)-e,gz=d(x+i,z+j+4)-e;a+=gx*gx-gz*gz;b+=2*gx*gz}/* `a`,`b` do not mind which side of the middle a slope was taken on */const n=.5*atan2(b,a),t=-n;return cos(t-yaw)>=0?t:t+PI};
  /* the middle, seen from here: -1 it is to your left, 1 to your right */
  const side=(x,z,w)=>d(x-cos(w)*30,z+sin(w)*30)<d(x+cos(w)*30,z-sin(w)*30)?1:-1;
  /* L metres along it */
  const along=(x,z,w,L)=>{for(let s=0;s<L;s+=60){w=flow(x,z,w);x+=sin(w)*60;z+=cos(w)*60;const e=d(x,z),k=side(x,z,w),m=min(e,30);x-=cos(w)*k*m;z+=sin(w)*k*m}return{x,z,w}};
  const rt=new THREE.WebGLRenderTarget(N,N,{type:THREE.HalfFloatType,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false}),hv=Array.from({length:25},()=>new THREE.Vector3),rv=Array.from({length:16},()=>new THREE.Vector3());
  const field=new FullScreenQuad(new THREE.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{uH:{value:hv},uR:{value:rv}},vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 vU;uniform vec3 uH[25];uniform vec3 uR[16];
void main(){vec2 p=(vU-.5)*${W}.;float a=1e18,b=1e18;for(int i=0;i<25;i++){vec2 q=uH[i].xy-p;float e=dot(q,q);if(uH[i].z<.5)a=min(a,e);else b=min(b,e);}vec3 s=vec3(0.),t=vec3(0.);
  for(int i=0;i<25;i++){vec2 q=uH[i].xy-p;float e=dot(q,q);if(uH[i].z<.5)s+=exp((a-e)/${2*SONG.cell*TIDE.round}.)*vec3(uH[i].xy,1.);else t+=exp((b-e)/${2*SONG.cell*TIDE.round}.)*vec3(uH[i].xy,1.);}
  float e=a>1e17||b>1e17?1e4:(a-b-${2*SONG.cell*TIDE.round}.*log(s.z/t.z))/(2.*max(500.,length(s.xy/s.z-t.xy/t.z)));for(int i=0;i<16;i++){if(uR[i].z==0.)continue;float g=sign(uR[i].z),q=abs(uR[i].z)-length(p-uR[i].xy),c=e*g,h=max(0.,60.-abs(c-q));e=g*(max(c,q)+h*h/240.);}gl_FragColor=vec4(min(abs(e),3e4),0.,0.,1.);}`}));
  U.uTw.value=rt.texture;let mx=1e9,mz=1e9,mk='';
  return{d,flow,side,along,W,
   /* the map is drawn again when you have moved on, or another mountain was built */
   render(r,p){stones();if(abs(p.x-mx)<500&&abs(p.z-mz)<500&&mk===rk)return;const c=W/N;mx=Math.round(p.x/c)*c;mz=Math.round(p.z/c)*c;mk=rk;list(mx,mz).forEach((m,i)=>hv[i].set(m.x-mx,m.z-mz,m.bank));const R=[...rocks].sort((a,b)=>hypot(a.x-mx,a.z-mz)-hypot(b.x-mx,b.z-mz));rv.forEach((v,i)=>R[i]?v.set(R[i].x-mx,R[i].z-mz,R[i].r):v.set(0,0,0));r.setRenderTarget(rt);field.render(r);U.uTwC.value.set(mx,mz,1)},
   /* ── riding ── */
   on:false,e:1e9,in:0,gt:0,wt:0,walker:null,sd:1,
   /* how fast patience goes, next to a stranger on its own ground */
   drain(){const own=Song.ease();return this.on?min(own,lerp(...TIDE.calm,Song.echo())):own*(Song.foreign?SONG.foreign:1)},
   ride(dt,w){const p=Worm.pos,was=this.on;this.e=d(p.x,p.z);this.on=this.e<(was?TIDE.edge:TIDE.half);this.in=this.on?0:this.in+dt;if(this.on)Song.got=max(0,Song.got-dt/TIDE.rest);if(Race.on)return;
     if(this.on){Story.once('tideway');/* the gate you are riding at stays, whether you cross the way or dip back into it */if(!was||gates[1].g.visible){gates[1].g.visible=false;if(!this.ahead(gates[0],w))this.lure(w)}else if(!gates[0].g.visible&&(this.gt-=dt)<0)this.lure(w)}
     else{/* off it there are always two: the one you can see, or whatever is ahead, and the one after */const g=gates[0];if(!g.g.visible||was&&!this.ahead(g,w))nextGate(g,p.x,p.z,w,650);if(!gates[1].g.visible)nextGate(gates[1],g.x,g.z,g.w,RIDE.gate)}
     if(this.on&&!this.tip&&G.st>9&&loreT<=0){this.tip=true;lore('You\'re on a tideway. Your murrow stays calmer here. Press {X} to scan for the path for one crystal.'.replace('{X}',spell('{X}')),6)}},
   /* can you still ride through this one? */
   ahead(g,w){const p=Worm.pos,x=g.x-p.x,z=g.z-p.z,D=hypot(x,z);return g.g.visible&&D<1500&&(/* you may be going through it this very moment */D<120||cos(atan2(x,z)-w)>.2)},
   /* one gate off to the side, in reach but not on the way. Passing it by costs nothing. It faces you: turned along the way it could stand behind you on a bend */
   lure(w){const p=Worm.pos,q=along(p.x,p.z,w,TIDE.lure);gates[0].g.visible=gates[1].g.visible=false;this.gt=2.5;this.sd*=-1;for(const s of[this.sd,-this.sd])for(const o of TIDE.off){const x=q.x+cos(q.w)*s*o,z=q.z-sin(q.w)*s*o,e=d(x,z);if(e<TIDE.half+60||e>TIDE.half+260||gateBlocked(x,z)||!Reef.open(q.x,q.z,x,z))continue;setGate(gates[0],x,z,atan2(x-p.x,z-p.z));return}},
   /* a gate that slid by while you kept to the way */
   passed(w){this.lure(w)},
   say(w){const p=Worm.pos;if(this.on)return this.e>TIDE.half*.62?`You\'re leaving the tideway. It\'s on your ${side(p.x,p.z,w)<0?'left':'right'}`:gates[0].g.visible?`On a tideway. There\'s a gate off to the side, ${floor(hypot(gates[0].x-p.x,gates[0].z-p.z))} m`:'On a tideway';return''},
   /* the others who still use the road. One comes the other way now and then: keep to your side, or go over it */
   traffic(dt){let m=this.walker;const s=G.state;if(!m){if(s!=='ride'||!this.on||Race.on||Net.peers.size>4||(this.wt-=dt)>0)return;this.wt=rnd(...TIDE.pass);if(G.st<15)return;m=Herd.get();if(!m)return;const q=along(Worm.pos.x,Worm.pos.z,Worm.yaw,1560),o=Song.next&&Song.next!==Song.m?Song.next:Song.here===Song.m?null:Song.here;if(!o||Reef.at(q.x,q.z,60)){/* no room there: try a little further on */this.wt=3;m.drop();return}m.who=o.name;m.size(o.len,o.tint,o.warm);m.duet=false;this.walker=m;this.wk={up:0,go:0,o:rnd(...TIDE.aside)*(random()<.5?-1:1),said:false};m.place(q.x,dune(q.x,q.z)-BR-34,q.z,q.w+PI);m.mark=0;m.spd=64}
     const k=this.wk,q=m.pos,D=hypot(q.x-P.pos.x,q.z-P.pos.z);if(m.free||m!==this.walker){this.walker=null;return}if(s!=='ride'&&s!=='leap'||D>2100||D>420&&cos(atan2(P.pos.x-q.x,P.pos.z-q.z)-m.yaw)<-.2&&D>m.len+250)k.go=1;if(k.go){m.sink+=dt*lerp(6,22,ss(0,30,m.sink));m.mark=damp(m.mark,0,.8,dt);if(m.sink>70||s==='title'||s==='dead'){m.drop();this.walker=null;return}}else m.mark=damp(m.mark,1,.8,dt);
     k.up=min(1,k.up+dt/4);if(!k.said&&k.up>=1&&D<1150){k.said=true;Dread.meet(m);Snd.spout?.(D,-sin(atan2(q.x-P.pos.x,q.z-P.pos.z)-G.cy),.5);lore(`${m.who} is coming towards you. Steer around it${Vault.knows()?' or jump over it':''}.`,4)}
     const f=flow(q.x,q.z,m.yaw),e=d(q.x,q.z)*side(q.x,q.z,f),want=f-clamp((e-k.o)*.006,-.6,.6),y=Reef.swim({x:q.x,z:q.z},m.yaw,want,m.spd,.45,dt),x=SW.x,z=SW.z;m.roll=damp(m.roll,(y-m.yaw)/max(dt,.004)*.4,2.5,dt);m.open=damp(m.open,.04,3,dt);m.move(x,lerp(q.y,dune(x,z)+lerp(-BR-34,-3,ss(0,1,k.up))+sin(G.t*.8)*3.5,1-exp(-2.5*dt)),z,y)},
   /* ── looking through the sand ── */
   sc:{t:0,x:0,z:0},
   start(x,z){Object.assign(this.sc,{t:TIDE.time,x,z});Snd.scan();G.shake=max(G.shake,.12)},
   scan(){const s=G.state;if(!['walk','ride','pass'].includes(s)||this.sc.t>1)return;const no=t=>lore(t,3);if(Storm.on&&Storm.phase!=='calm')return no('You can\'t scan during a sandstorm.');if((P.cave||0)>.35)return no('You can\'t scan in here. Go outside.');if(Boost.n<1)return no('Scanning needs a skylode crystal.');Boost.spend();this.tip=true;this.start(P.pos.x,P.pos.z);if(Net.on)Net.ev({t:'scan',x:P.pos.x,z:P.pos.z})},
   heard(m,p){if(![m.x,m.z].every(Number.isFinite)||!['walk','ride','pass'].includes(G.state)||hypot(m.x-P.pos.x,m.z-P.pos.z)>TIDE.share||this.sc.t>1)return;this.start(m.x,m.z);lore(`${p.name} scanned the area.`,2.5)},
   /* for the last picture pass: where from, how far it has come, how strong */
   look(v){const s=this.sc,u=TIDE.time-s.t;return v.set(s.x,s.z,s.t>0?30+TIDE.far*1.05*Math.pow(clamp(u/TIDE.sweep),1.7):0,s.t>0?ss(0,.25,u)*ss(0,1.5,s.t):0)},
   /* whose ground is whose, on the compass, while it lasts */
   marks(){if(!(this.sc.t>0))return[];return homes.filter(m=>m!==Song.near&&m!==Song.here&&!Homes.has(m)).map(m=>[hypot(m.x-P.pos.x,m.z-P.pos.z),m]).filter(q=>q[0]<8000).sort((a,b)=>a[0]-b[0]).slice(0,5).map(([,m])=>[m.name,atan2(m.x-P.pos.x,m.z-P.pos.z)])},
   /* on foot: standing in one. Looked up four times a second by Song */
   foot:false,ft:0,
   tick(dt){const s=G.state;if(this.sc.t>0)this.sc.t=max(0,this.sc.t-dt);if(s==='title'||s==='dead')this.sc.t=0;if(s!=='ride')this.on=false;this.traffic(dt);this.hum=damp(this.hum||0,s==='ride'&&this.on?1-ss(TIDE.half*.45,TIDE.half,this.e):0,1.5,dt);
     if(!this.foot||s!=='walk'&&s!=='ride')return;if(s==='walk'&&!P.rock)Story.once('tideway');/* low sand creeping along it, always the same way */if((this.ft-=dt)>0||Storm.on)return;this.ft=.09;const R=s==='ride'?130:46,x=P.pos.x+rnd(-R,R)+(s==='ride'?sin(P.yaw)*90:0),z=P.pos.z+rnd(-R,R)+(s==='ride'?cos(P.yaw)*90:0);if(d(x,z)>TIDE.half*.8||Rock.hit(x,z,0))return;const w=flow(x,z,1.15),v=rnd(5,9);Dust.add(x,dune(x,z)+.12,z,sin(w)*v,.9,cos(w)*v,rnd(.5,1.3)*(s==='ride'?2.2:1),rnd(1.6,3),.20)}}})();
