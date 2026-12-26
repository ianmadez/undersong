'use strict';
/* ───────────── one set of actions for keyboard and controller ─────────────
   The game only ever sees `press(code)`, `keys[code]` and the Stick. A controller button is turned into the key
   that does that job in the current state (MAP). Text shown to the player
   writes keys as {E} or {steer}; `spell` swaps in the right name for whatever they are holding.
   Buttons, by position: 0 bottom, 1 right, 2 left, 3 top, 4/5 bumpers, 6/7 triggers, 9 start. */
const PADF={/* the dead zone itself is a setting, Opt.dead *//* a worn stick does not come back to the middle. It has to be pushed this far before you walk, and where it lies still counts as let go, up to `worn` from the middle */start:.215,worn:.34,edge:.96,curve:1.75,yaw:2.7,pitch:1.75,boost:.65,smooth:20,on:.32,off:.18};
const MAP={walk:{0:'KeyQ',2:'KeyE',3:'KeyZ',5:'KeyF',6:'ShiftLeft',7:'Space'},
  tap:{7:'Space',1:'KeyE'},
  approach:{0:'KeyS',1:'KeyD',2:'KeyA',3:'KeyW',5:'Space',7:'Space'},
  ride:{0:'KeyQ',2:'KeyE',5:'Space',6:'KeyS',7:'KeyW'},leap:{0:'KeyQ'},pass:{0:'KeyQ',2:'KeyE',6:'KeyS'},fly:{0:'KeyQ',2:'KeyE',3:'KeyF',5:'Space',6:'KeyS',7:'KeyW'}};
/* the d-pad and the right stick's click mean the same thing everywhere */
for(const s of['walk','ride','fly','pass'])Object.assign(MAP[s],{11:'KeyC',12:'KeyT',13:'KeyV',14:'KeyH',15:'KeyG'});MAP.ride[3]='KeyR';MAP.mount=MAP.approach;MAP.ride[14]=MAP.pass[14]='KeyX';
const DP=['D-pad up','D-pad down','D-pad left','D-pad right'],GLYPH={xbox:['A','B','X','Y','LB','RB','LT','RT','View','Menu','Left stick click','Right stick click',...DP],ps:['✕','○','□','△','L1','R1','L2','R2','Share','Options','L3','R3',...DP],nin:['B','A','Y','X','L','R','ZL','ZR','−','+','Left stick click','Right stick click',...DP]};
/* {name}: [key text, controller button]. A key in <> is wherever that job is now (binds.js) */
const WORDS={strike:['<Space> or click',7],stop:['<KeyE>',1],J:['<KeyJ>',8],E:['<KeyE>',2],jump:['<KeyE>',2],Q:['<KeyQ>',0],Shift:['<ShiftLeft>',6],Space:['<Space>',5],vault:['<Space>',5],swap:['<KeyF>',3],F:['<KeyF>',5],Z:['<KeyZ>',3],K:['<KeyF>',3],W:['<KeyW>',7],S:['<KeyS>',6],
  H:['<KeyH>',14],X:['<KeyX>',14],T:['<KeyT>',12],G:['<KeyG>',15],V:['<KeyV>',13],C:['<KeyC>',11],
  steer:['<KeyA> / <KeyD>','Left stick'],rock:['<KeyA>, <KeyD>, <KeyA>, <KeyD>','stick left, right, left'],look:['Mouse','Right stick']};
const Pad={dev:'keys',kind:'xbox',id:-1,b:[],held:{},eat:new Set,rx:0,ry:0,sx:0,full:0,nav:0,navT:0,rt:0,beat:0,rest:false,/* the left stick is not listened to until it has been let go */hush:false,L:null,R:null,
  /* which device the player is using now: only a real press or push changes it */
  use(d){if(this.dev===d)return;this.dev=d;const c=document.body.classList;c?.toggle('pad',d==='pad');if(d!=='pad')this.free();relabel();Menu.hint()},
  /* hands off everything */
  free(){for(const i in this.held)this.drop(i);Stick.x=Stick.y=0;this.rx=this.ry=0},
  name(i){return GLYPH[this.kind][i]??'Button '+(i+1)},
  drop(i){const c=this.held[i];if(c){keys[c]=false;delete this.held[i]}},
  stick(x,y){const l=hypot(x,y);if(l<Opt.dead)return[0,0];const m=min(1,(l-Opt.dead)/(PADF.edge-Opt.dead));return[x/l*m,y/l*m]},
  /* One stick, with a memory of where it comes to rest. Lying still off the middle means nobody is holding it: a thumb is never
     that steady. Straight after it springs back a moment is enough, otherwise it takes nearly a second */
  thumb:()=>({x:0,y:0,x0:0,x1:0,y0:0,y1:0,t:0,big:9,fell:false,on:false}),
  read(s,x,y,dt,start){x=Number.isFinite(x)?x:0;y=Number.isFinite(y)?y:0;const l=hypot(x,y);s.big=l>.5?0:s.big+dt;if(l>.4)s.fell=false;else if(l<PADF.worn&&s.big<.15)s.fell=true;
    s.x0=min(s.x0,x);s.x1=max(s.x1,x);s.y0=min(s.y0,y);s.y1=max(s.y1,y);if(max(s.x1-s.x0,s.y1-s.y0)>(s.fell?.02:.012)){s.x0=s.x1=x;s.y0=s.y1=y;s.t=0}else s.t+=dt;
    if(l<PADF.worn&&s.t>(s.fell?.12:.9)){s.x=x;s.y=y}
    const m=min(l,hypot(x-s.x,y-s.y));if(m<(s.on?Opt.dead:start)){s.on=false;return[0,0]}s.on=true;const k=lerp(m,l,ss(.35,.8,l))/l;return this.stick(x*k,y*k)},
  find(){let g=null;try{for(const p of navigator.getGamepads?.()||[]){if(!p||!p.connected||p.buttons.length<10)continue;const live=p.buttons.some(b=>b.value>.4)||p.axes.slice(0,4).some(a=>abs(a)>.45);if(p.index===this.id)g=g||p;if(live&&(p.index===this.id||!g||this.dev!=='pad')){g=p;if(this.dev!=='pad'||this.id!==p.index){this.id=p.index;this.kind=/054c|playstation|dualsense|dualshock|wireless controller/i.test(p.id)?'ps':/057e|nintendo|joy-con|pro controller/i.test(p.id)?'nin':'xbox';this.b=p.buttons.map(()=>false);this.use('pad');relabel();Menu.hint()}}}}catch{}return this.dev==='pad'?g:null},
  tick(dt){Cal.tick(dt);const g=this.find();/* gone without a word: nothing it was holding stays held */if(!g){if(this.dev==='pad')this.free();return}if(this.who!==g.index){this.who=g.index;this.L=this.thumb();this.R=this.thumb()}const st=G.state,menu=!!Menu.on,ax=g.axes,cal=Cal.has(g.id),r0=this.read(this.R,...Cal.fix(g.id,1,ax[2],ax[3]),dt,Opt.dead);let[lx,ly]=this.read(this.L,...Cal.fix(g.id,0,ax[0],ax[1]),dt,/* a stick that has been measured can be trusted sooner */cal?Opt.dead+.02:max(PADF.start,Opt.dead+.05));if(lx||ly||r0[0]||r0[1]||g.buttons.some(b=>b.value>PADF.on))Idle.poke();if(menu)this.hush=true;else if(this.hush){if(lx||ly)lx=ly=0;else this.hush=false}if(!Wheel.on&&hypot(...r0)<.05)this.rest=false;const[rx,ry]=this.rest&&!Wheel.on?[0,0]:r0;
    const was=this.b,now=g.buttons.map((b,i)=>was[i]?b.value>PADF.off||b.pressed&&b.value>PADF.off:b.value>PADF.on);this.b=now;
    for(let i=0;i<now.length;i++)if(!now[i]){this.eat.delete(i);this.drop(i)}
    if(menu){for(const i in this.held)this.drop(i);Stick.x=Stick.y=0;this.menu(now,was,lx,ly,rx,dt,ry);for(let i=0;i<now.length;i++)if(now[i])this.eat.add(i);return}
    this.nav=0;const pb=Bind.b[9],jb=Bind.b[8];if(now[pb]&&!was[pb]){Menu.pause();this.eat.add(pb);return}if(now[jb]&&!was[jb]){Book.open();this.eat.add(jb);return}
    /* move */Stick.x=lx;Stick.y=-ly;if(st==='walk'&&Sink.stuck){const s=lx>.5?1:lx<-.5?-1:0;if(s&&s!==this.sx)Sink.rock(s>0?'KeyD':'KeyA');if(s)this.sx=s}
    /* choosing from the wheel */if(Wheel.on)Wheel.aim(rx,ry);
    /* look: gentle in the middle, quick at the edge, and quicker still if you hold it there */
    const l=hypot(rx,ry),fl=st==='fly',q=(x)=>x*Math.pow(l,PADF.curve-1);this.full=l>.94?min(1,this.full+dt*2.2):0;const e=1-exp(-(l>.02||fl&&abs(ly)>.05?PADF.smooth:60)*dt),k=Opt.psens*(1+PADF.boost*this.full);let vx=q(rx)*PADF.yaw*k,vy=q(ry)*PADF.pitch*k;if(fl){vx=clamp(vx*.62+lx*.0,-3,3);vy=(q(ry)+ly*abs(ly)*.8)*PADF.pitch*.7*Opt.psens}
    this.rx+=(vx-this.rx)*e;this.ry+=(vy-this.ry)*e;if(Wheel.on||this.rest)this.rx=this.ry=0;if(abs(this.rx)+abs(this.ry)>.002&&['walk','ride','tap','fly','pass'].includes(st))turnView(-this.rx*dt,this.ry*dt,l>.05||fl&&abs(ly)>.05);
    /* buttons: the job can change under a held button when the state does */
    const M=MAP[st]||{};for(let i=0;i<now.length;i++){if(!now[i]||this.eat.has(i))continue;/* the prompts of the approach are places on the pad, so those stay put */const c=M[st==='approach'||st==='mount'?i:Bind.role(i)],h=this.held[i];if(!was[i]){if(c){this.held[i]=c;press(c,'pad');if(G.state!==st)break}}else if(h!==c){this.drop(i);if(c){this.held[i]=c;keys[c]=true}}}
    this.shake(g,dt)},
  menu(now,was,lx,ly,rx,dt,ry=0){if(Cal.busy())lx=ly=rx=ry=0;const hit=i=>now[i]&&!was[i]&&!this.eat.has(i),f=document.activeElement;if(Bind.wait){if(Bind.wait.dev==='pad')for(let i=0;i<16;i++)if(hit(i)){Bind.take(i);break}if(Bind.wait?.dev==='keys'&&hit(1))Bind.stop();return}if((hit(9)||hit(Bind.b[9]))&&Menu.on==='pause'){Menu.resume();return}if(hit(1)||hit(Bind.b[8])&&Menu.on==='book'){Menu.back();return}
    if(Menu.on==='book'&&(hit(4)||hit(5))){Book.turn(Book.tab+(hit(5)?1:-1));return}if(Menu.on==='settings'&&(hit(4)||hit(5))){Menu.next(hit(5)?1:-1);return}/* the right stick moves whatever is longer than the screen */if(abs(ry)>.12)(Menu.on==='book'?Book:Menu).scroll(ry*abs(ry)*1100*dt);
    if(hit(0)){if(Menu.on==='book')Book.go();else if(!f||f===document.body)Menu.move(0);else f.click?.();return}if(Menu.on==='me')Menu.turn+=rx*2.6*dt;
    /* a stick pushed at a slant goes the way it leans most, and once it is over it may ease back a little */const T=this.nav?.42:.58,X=abs(lx)>=abs(ly)?lx:0,Y=X?0:ly,x=now[15]||X>T?1:now[14]||X<-T?-1:0,y=now[13]||Y>T?1:now[12]||Y<-T?-1:0,d=y?y*2:x,held=d===this.nav;if(d!==this.nav){this.nav=d;this.navT=.38}else if(d&&(this.navT-=dt)<=0)this.navT=f?.type==='range'&&x?.06:.13;else return;if(!d)return;
    if(x&&!y&&f?.type==='range'){f.value=+f.value+x*(+f.step||.05);f.dispatchEvent(new Event('input'))}/* in the journal the stick always goes through the names, and sideways takes eight at a time */else if(Menu.on==='book')Book.step(y||x*8);else if(y)Menu.row(y,held);else Menu.side(x)},
  /* what the hands feel: the ground shaking, hits, and the heart while you drum */
  thud(k){this.beat=max(this.beat,k)},
  shake(g,dt){if((this.rt-=dt)>0)return;this.rt=.08;const s=clamp(G.shake*G.shake*.75+G.tremor*G.tremor*.45+this.beat),w=clamp(G.tremor*.35+this.beat*.6+(G.state==='ride'?.06+G.speed*.12:0));this.beat=0;if(!Opt.rumble||s+w<.03)return;try{g.vibrationActuator?.playEffect?.('dual-rumble',{duration:130,startDelay:0,strongMagnitude:clamp(s*Opt.rumble),weakMagnitude:clamp(w*Opt.rumble)})?.catch?.(()=>{})}catch{}}};
function spell(s){return s&&s.includes('{')?s.replace(/\{(\w+)\}/g,(m,k)=>{const w=WORDS[k];if(!w)return m;if(Pad.dev==='keys')return w[0].replace(/<(\w+)>/g,(m,c)=>Bind.key(c));return typeof w[1]==='number'?Pad.name(Bind.b[w[1]]):w[1]}):s}
const FACE={KeyW:3,KeyA:2,KeyS:0,KeyD:1,Space:7};
const qname=k=>Pad.dev==='pad'?Pad.name(FACE[k]):Bind.key(k);
/* the shapes on a PlayStation pad and the arrows, drawn on a 24 box. As letters they came out of whatever font the machine
   had, each a different size. `put` writes a line of text with them in it, `qdraw` fills the ring */
const SHAPE={'✕':'M4 4L20 20M20 4L4 20','○':'M21 12A9 9 0 1 1 3 12A9 9 0 1 1 21 12Z','□':'M4 4H20V20H4Z','△':'M12 3L21.5 19.5H2.5Z','↑':'M12 21V3M5 10L12 3L19 10','↓':'M12 3V21M5 14L12 21L19 14','←':'M21 12H3M10 5L3 12L10 19','→':'M3 12H21M14 5L21 12L14 19'};
function put(e,s){if(!e.append||!/[✕○□△↑↓←→]/.test(s||'')){e.textContent=s;return}e.textContent='';for(const q of s.split(/([✕○□△↑↓←→])/)){if(!SHAPE[q]){if(q)e.append(q);continue}const N='http://www.w3.org/2000/svg',g=document.createElementNS(N,'svg'),p=document.createElementNS(N,'path');g.setAttribute('class','gl');g.setAttribute('role','img');g.setAttribute('aria-label',q);g.setAttribute('viewBox','0 0 24 24');p.setAttribute('d',SHAPE[q]);g.append(p);e.append(g)}}
function qdraw(k){const n=qname(k),e=$('qkey'),h=$('qsh'),d=SHAPE[n];e.textContent=d?'':n;h.setAttribute('d',d||'');h.setAttribute('transform',n==='△'?'translate(85.8 87.4) scale(1.6)':'translate(85.8 85.8) scale(1.6)');
  /* centred on the letters themselves, not on the line they are set in */if(!d&&e.getBBox)try{e.setAttribute('dy',12.6)}catch{}}
/* rewrite whatever is on screen when the device changes */
function relabel(){if(loreRaw)put($('lore'),spell(loreRaw));put($('obj'),spell(objRaw));tips();if(G.state==='approach'&&Ap.q)qdraw(Ap.q.k);if(Swap.q)qdraw(Swap.q.k);for(const e of document.querySelectorAll?.('[data-b]')||[])put(e,e.dataset.b.split(' ').map(i=>isNaN(i)?i:Pad.name(Bind.b[+i])).join(' '));for(const e of document.querySelectorAll?.('[data-q]')||[])put(e,e.dataset.q.split(' ').map(i=>Pad.name(+i)).join(' '));for(const e of document.querySelectorAll?.('[data-k]')||[])put(e,e.dataset.k.split(' ').map(c=>c in Bind.k?Bind.key(c):c).join(' '));Bind.show()}
relabel();
{const h=Snd.heart;Snd.heart=()=>{h();if(P.den<.5||!P.den)Pad.thud(G.state==='tap'?.55:.3)}}
addEventListener('gamepaddisconnected',e=>{if(Pad.dev==='pad'&&e.gamepad?.index===Pad.id){Pad.use('keys');Pad.id=-1;Menu.pause()}});
