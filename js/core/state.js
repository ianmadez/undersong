'use strict';
const v1=V(),v2=V(),v3=V(),M4=new THREE.Matrix4(),Q1=new THREE.Quaternion(); /* scratch */
/* ───────────── state ───────────── */
const P={pos:V(0,0,0),yaw:PI,speed:0,ph:0,strike:9,lean:0,vis:true,air:false};
const G={state:'title',t:0,st:0,level:1,shake:0,tremor:0,slow:1,slowT:1,site:V(),cy:2.4,cpit:.12,focus:8,focusT:8,ap:1.7,paused:false,noise:0,lookT:0,leaving:false,base:'p',fov:52};
const keys={},Stick={x:0,y:0};/* the stick, or a thumb: x right, y forward */
/* one number for steering (left is +) and one for walking on, whatever they come from */
const steer=()=>clamp((keys.KeyA?1:0)-(keys.KeyD?1:0)-Stick.x,-1,1),ahead=()=>clamp((keys.KeyW?1:0)-(keys.KeyS?1:0)+Stick.y,-1,1);
const KEYS={KeyW:'W',KeyA:'A',KeyS:'S',KeyD:'D',Space:'SPACE'};
const fwd=(y,o=V())=>o.set(sin(y),0,cos(y));
/* the line at the bottom. `loreT` is how long it has left, `loreK` how much of that it needs to be read: until then a new line
   waits its turn, the old one fades, and only then does the new one come up. When something is after you it waits half a second */
let loreT=0,loreK=0,loreRaw='',objRaw='';const loreQ=[];
const hurried=()=>['approach','mount','tap','leap','doom','gulp','fell','dead'].includes(G.state)||Sink.stuck||Worm.active&&!G.leaving&&(Brain.mode==='charge'||Brain.mode==='ring')||G.state==='ride'&&Rd.temper<28;
function lore(s,d=6,told=false){if(!s){loreQ.length=0;loreRaw='';loreK=0;loreT=.1;put($('lore'),'');return}if(s===loreRaw&&loreT>0&&!loreQ.length){loreT=max(loreT,d);return}
  if(loreT>0&&loreK>0){const h=hurried(),i=loreQ.findIndex(q=>q.s===s),q={s,d,told,at:G.t};if(i>=0)loreQ.splice(i,1);if(h){loreK=min(loreK,.45);const old=loreQ.filter(q=>q.told);loreQ.length=0;loreQ.push(q,...old)}else loreQ.push(q);while(loreQ.length>3)loreQ.splice(max(0,loreQ.findIndex(q=>!q.told)),1);return}
  loreShow(s,d,told)}
const loreShow=(s,d,told)=>{loreRaw=s;put($('lore'),spell(s));$('lore').classList.remove('off','next');loreT=d;loreK=told?d-1:hurried()?0:min(d,1.4)};
/* a line of the story: as long as it takes to read it without hurrying */
const tale=(s,d=0)=>lore(s,max(d,2.8+s.length*.068),true);
function loreTick(dt){if(!(loreT>0))return;loreT-=dt;loreK-=dt;while(loreQ.length&&!loreQ[0].told&&G.t-loreQ[0].at>14)loreQ.shift();if(loreQ.length){if(loreK<.6)$('lore').classList.add('off','next');if(loreK<=0||loreT<=0){const q=loreQ.shift();loreShow(q.s,q.d,q.told)}}else if(loreT<=0)$('lore').classList.add('off')}
const obj=s=>{if(objRaw!==s){objRaw=s;put($('obj'),spell(s))}};
/* the row of controls under the bar while riding or flying: one block each, key first, a line between them */
const TIPS={ride:[['steer','Steer'],['W','Spur'],['S','Soothe'],['jump','Let go'],['Q','Coil off'],['X','Scan']],fly:[['look','Steer'],['W','Faster'],['S','Hover'],['Space','Burst'],['Q','Rise'],['K','Hammer a mountain'],['E','Set down']],pass:[['S','Hum'],['jump','Jump'],['Q','Coil off'],['X','Scan']]};
const tips=()=>{const s=G.state,L=s==='pass'&&Pass.slot===9?[['E','Drop out']]:s==='ride'&&Vault.knows()?[...TIPS.ride,['vault','Jump a murrow']]:TIPS[s];if(!L)return;const t=$('tp');t.textContent='';if(!t.append)return;for(const[k,n]of L){const e=document.createElement('span'),b=document.createElement('b');put(b,spell('{'+k+'}'));e.append(b,n);t.append(e)}};
const show=(id,on)=>$(id).classList.toggle('off',!on);
function cine(on){$('hud').classList.toggle('cine',on)}
function setState(s){if(G.state==='tap'||G.state==='leap')G.slowT=1;G.state=s;G.st=0;if(!Cine.ok(s))Cine.off();cine(Cine.on||['approach','mount','doom','title','leap','gone','gulp','fell'].includes(s));show('play',!['title','doom','dead','gone','gulp','fell'].includes(s));show('tap',s==='tap');show('temper',s==='ride'||s==='fly'||s==='pass');$('temper').classList.toggle('bare',s==='pass');if(TIPS[s]){$('tl').textContent=s==='fly'?'Lift charge':'Patience';tips()};show('foot',s==='walk');if(s!=='approach')show('qte',false)}
const seen=new Set;
/* You can plant the knell anywhere open. `gap` is how many metres short of clear ground you are; 0 is fine */
const Site={gap:0,t:0,room:64,
  check(){const o=Reef.at(P.pos.x,P.pos.z,this.room);this.gap=o?ceil(o.r+this.room-hypot(o.x-P.pos.x,o.z-P.pos.z)):0;return this.gap===0},
  plant(){if(Storm.on){lore('Nothing will come up in this.',3);return}if(Boost.air||P.rock||Sink.stuck)return;const c=Pass.crowd();if(c){lore(`${c.p.name} is already calling one here. Move at least ${c.m} m further away to call your own.`,4);return}if(Worm.active&&G.leaving&&(Leave.out||!Leave.on)){lore('It is still going under. Let the sand settle first.',3);return}if(Tide.d(P.pos.x,P.pos.z)<TIDE.half){lore('This is a tideway. No murrow lives here to answer. Walk into somebody\'s ground.',4);return}if(!this.check()){lore(`Too close to stone. Walk ${this.gap} m further out.`,3);return}if(Worm.active&&!G.leaving&&(Brain.mode==='charge'||Brain.mode==='ring')){lore('This one is already hunting you. Lose it first.',3);return}G.site.set(P.pos.x,P.pos.y,P.pos.z);startTap()}};
const OPEN=['No rain on Oumen in nine thousand years. The old people still look up out of habit.','That giant overhead is the Creditor. My mother said everything down here was borrowed from it.','Your mask is baked seabed clay. Keep the slit narrow or the glare will have your eyes by noon.','Murrows are blind. They come to anything that keeps time, and your feet keep time.','Count its heart: two beats, then a long gap. Strike in the beats and leave the gap alone.'];
function startWalk(first){if(G.state==='dead'||first){Health.v=1;Rag.k=0}Rag.stop();setState('walk');G.noise=0;G.leaving=Worm.active;P.air=false;P.vis=true;P.speed=0;Sink.v=0;Sink.stuck=false;Boost.reset();Gait.on=false;Gait.h=0;U.uL.value.w=0;if(first)tale(OPEN[0],7);else{G.grace=G.late?3:8;G.late=false;if(!G.knock&&loreT<=0)tale(OPEN[floor(rnd(OPEN.length))],7)}G.knock=false}
function begin(){const back=G.state==='title'&&Save.d;if(G.state==='title')Stage.back();Snd.init();Menu.clear();$('fade').style.opacity=0;
  if(G.state==='dead'||G.state==='title'){const a=G.state==='dead';if(a){P.pos.x+=140;P.pos.z+=90}let n=0;while(!back&&hitFeature(P.pos.x,P.pos.z,14)&&n++<20)P.pos.x+=60;P.pos.y=dune(P.pos.x,P.pos.z);Worm.hide();Worm.roll=0;Brain.reset();bulge[NW-1].w=0;for(const g of gates)g.g.visible=false;P.yaw=G.cy=back?back.yaw:2.4;G.cpit=.12;camCut=true;startWalk(true);if(back)lore('The wind has taken your footprints.',5)}
  if(Song.here)Region.show(Song.here,2);if(Pad.dev!=='touch')lockView()}
