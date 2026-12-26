'use strict';
/* ───────────── what the others hear ─────────────
   Every machine makes its own sounds. When something here makes one that carries, the others are told which sound and where, and each of them
   plays it from where they stand: quieter, duller and later the further off, and from the right side. So a call sounds different to everybody.
   {sound: [who makes it, how far it carries in metres]}. The strikes of a staff are not here: `beat` and `thump` (world.js) carry those */
const HEARD={roar:['w',1500],boom:['w',1500],whole:['w',1700],surge:['w',800],cry:['w',1100],hurt:['w',900],crash:['w',900],
  once:['b',1100],boost:['b',280],snap:['b',300],bite:['b',240],boot:['b',150],whoosh:['b',160],strain:['b',90],coil:['b',240],board:['b',90],skid:['b',70],land:['b',130],fall:['b',130],swish:['b',60],pull:['b',60],trip:['b',40]};
const Heard={/* above 0: what is played now is nobody else's business */hold:0,
  /* from a point in the world to these ears; null when it is too far */
  from(x,y,z,far){const dx=x-P.pos.x,dz=z-P.pos.z,d=hypot(dx,y-P.pos.y,dz);if(d>=far)return null;const u=d/far;return{d,g:Math.pow(1-u,1.4),lp:lerp(17000,420,sqrt(u)),pan:-sin(atan2(dx,dz)-G.cy)*.85*ss(2,25,d),at:min(d/340,2.5),wet:.7*u}},
  tell(n,a){if(this.hold||!Net.on||!Net.peers.size||G.state==='title')return;const p=HEARD[n][0]==='w'&&Worm.active?Worm.pos:P.pos,r=v=>Math.round(v*10)/10;Net.ev({t:'snd',n,a:a.slice(0,1).map(v=>typeof v==='number'?Math.round(v*100)/100:v?1:0),x:r(p.x),y:r(p.y),z:r(p.z)})},
  play(n,a,x,y,z){const o=this.from(x,y,z,HEARD[n][1]);if(!o)return false;this.hold++;try{Snd.through(o,()=>Snd[n](...a))}finally{this.hold--}return true}};
for(const n in HEARD){const f=Snd[n];Snd[n]=function(...a){f.apply(Snd,a);Heard.tell(n,a)}}
Object.assign(Net.hear,{
  snd(m,p){if(typeof m.n!=='string'||!Object.hasOwn(HEARD,m.n)||![m.x,m.y,m.z].every(Number.isFinite)||G.state==='title')return;/* nobody needs more than this many at once */const t=G.t;if(t-(p.st0||-9)>1||t<p.st0){p.st0=t;p.sn=0}if(++p.sn>24)return;
    const a=Array.isArray(m.a)&&Number.isFinite(m.a[0])?[clamp(m.a[0],0,6)]:[];Heard.play(m.n,a,m.x,m.y,m.z)},
  /* where a friend's murrow broke the ground: the same hole and the same sand in the air */
  crat(m){if(![m.x,m.z,m.k].every(Number.isFinite)||G.state==='title')return;const d=hypot(m.x-P.pos.x,m.z-P.pos.z),k=clamp(m.k,.2,1.3);if(d>1600)return;const g=dune(m.x,m.z);Scar.dig(m.x,m.z,33,6.5*k,3.2*k);eruption(m.x,g,m.z,k);G.shake=max(G.shake,1.0*k*clamp(1-d/420)**1.5)}});
