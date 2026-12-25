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
let loreT=0,loreRaw='',objRaw='';function lore(s,d=6){loreRaw=s;put($('lore'),spell(s));$('lore').classList.remove('off');loreT=d}
const obj=s=>{if(objRaw!==s){objRaw=s;put($('obj'),spell(s))}};
/* the row of controls under the bar while riding or flying: one block each, key first, a line between them */
const TIPS={ride:[['steer','Steer'],['W','Spur'],['S','Soothe'],['jump','Let go'],['Q','Coil off']],fly:[['look','Steer'],['W','Faster'],['S','Hover'],['Space','Burst'],['Q','Rise'],['K','Hammer a mountain'],['E','Set down']],pass:[['S','Hum'],['jump','Jump'],['Q','Coil off']]};
const tips=()=>{const s=G.state,L=s==='pass'&&Pass.slot===9?[['E','Drop out']]:s==='ride'&&Vault.knows()?[...TIPS.ride,['vault','Jump a murrow']]:TIPS[s];if(!L)return;const t=$('tp');t.textContent='';if(!t.append)return;for(const[k,n]of L){const e=document.createElement('span'),b=document.createElement('b');put(b,spell('{'+k+'}'));e.append(b,n);t.append(e)}};
const show=(id,on)=>$(id).classList.toggle('off',!on);
function cine(on){$('hud').classList.toggle('cine',on)}
function setState(s){if(G.state==='tap'||G.state==='leap')G.slowT=1;G.state=s;G.st=0;if(!Cine.ok(s))Cine.off();cine(Cine.on||['approach','mount','doom','title','leap','gone','gulp','fell'].includes(s));show('play',!['title','doom','dead','gone','gulp','fell'].includes(s));show('tap',s==='tap');show('temper',s==='ride'||s==='fly'||s==='pass');$('temper').classList.toggle('bare',s==='pass');if(TIPS[s]){$('tl').textContent=s==='fly'?'Lift charge':'Patience';tips()};show('foot',s==='walk');if(s!=='approach')show('qte',false)}
const seen=new Set;
/* You can plant the knell anywhere open. `gap` is how many metres short of clear ground you are; 0 is fine */
const Site={gap:0,t:0,room:64,
  check(){const o=Reef.at(P.pos.x,P.pos.z,this.room);this.gap=o?ceil(o.r+this.room-hypot(o.x-P.pos.x,o.z-P.pos.z)):0;return this.gap===0},
  plant(){if(Storm.on){lore('Nothing will come up in this.',3);return}if(Boost.air||P.rock||Sink.stuck)return;const c=Pass.crowd();if(c){lore(`${c.p.name} is already calling one here. Move at least ${c.m} m further away to call your own.`,4);return}if(Worm.active&&G.leaving&&(Leave.out||!Leave.on)){lore('It is still going under. Let the sand settle first.',3);return}if(!this.check()){lore(`Too close to stone. Walk ${this.gap} m further out.`,3);return}if(Worm.active&&!G.leaving&&(Brain.mode==='charge'||Brain.mode==='ring')){lore('This one is already hunting you. Lose it first.',3);return}G.site.set(P.pos.x,P.pos.y,P.pos.z);startTap()}};
const OPEN=['No rain on Oumen in nine thousand years. The old people still look up out of habit.','That giant overhead is the Creditor. My mother said everything down here was borrowed from it.','Your mask is baked seabed clay. Keep the slit narrow or the glare will have your eyes by noon.','Murrows are blind. They come to anything that keeps time, and your feet keep time.','Count its heart: two beats, then a long gap. Strike in the beats and leave the gap alone.'];
function startWalk(first){if(G.state==='dead'||first){Health.v=1;Rag.k=0}Rag.stop();setState('walk');G.noise=0;G.leaving=Worm.active;P.air=false;P.vis=true;P.speed=0;Sink.v=0;Sink.stuck=false;Boost.reset();Gait.on=false;Gait.h=0;U.uL.value.w=0;if(first)lore(OPEN[0],7);else{G.grace=G.late?3:8;G.late=false;if(!G.knock&&loreT<=0)lore(OPEN[floor(rnd(OPEN.length))],7)}G.knock=false}
function begin(){const back=G.state==='title'&&Save.d;if(G.state==='title')Stage.back();Snd.init();Menu.clear();$('fade').style.opacity=0;
  if(G.state==='dead'||G.state==='title'){const a=G.state==='dead';if(a){P.pos.x+=140;P.pos.z+=90}let n=0;while(!back&&hitFeature(P.pos.x,P.pos.z,14)&&n++<20)P.pos.x+=60;P.pos.y=dune(P.pos.x,P.pos.z);Worm.hide();Worm.roll=0;Brain.reset();bulge[NW-1].w=0;for(const g of gates)g.g.visible=false;P.yaw=G.cy=back?back.yaw:2.4;G.cpit=.12;camCut=true;startWalk(true);if(back)lore('The wind has taken your footprints.',5)}
  if(Song.here)Region.show(Song.here,2);if(Pad.dev!=='touch')lockView()}
