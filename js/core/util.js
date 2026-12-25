'use strict';
/* ───────────── helpers ───────────── */
const $=id=>document.getElementById(id);
const {sin,cos,abs,max,min,exp,sqrt,PI,floor,ceil,random,hypot,atan2,sign}=Math;
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const clamp=(v,a=0,b=1)=>max(a,min(b,v));
const lerp=(a,b,t)=>a+(b-a)*t;
const ss=(a,b,v)=>{const t=clamp((v-a)/(b-a));return t*t*(3-2*t)};
const damp=(a,b,k,dt)=>lerp(a,b,1-exp(-k*dt));
const rnd=(a=1,b)=>b===undefined?random()*a:a+random()*(b-a);
const h3=(x,y,z)=>{const s=sin(x*127.1+y*311.7+z*74.7)*43758.5453;return s-floor(s)};
function n3(x,y,z){const X=floor(x),Y=floor(y),Z=floor(z);let a=x-X,b=y-Y,c=z-Z;a*=a*(3-2*a);b*=b*(3-2*b);c*=c*(3-2*c);
  const L=(i,j)=>lerp(h3(X,Y+i,Z+j),h3(X+1,Y+i,Z+j),a);return lerp(lerp(L(0,0),L(1,0),b),lerp(L(0,1),L(1,1),b),c)}
const fbm=(x,y,z)=>n3(x,y,z)*.55+n3(x*2.1,y*2.1,z*2.1)*.28+n3(x*4.3,y*4.3,z*4.3)*.17;

/* SUN = the light in use, SUNT = the real sun, CRED = the ringed giant. world/day.js moves the first two */
const SUN=V(-.70,.235,.62).normalize(),SUNT=SUN.clone(),CRED=V(.62,.27,-.74).normalize();
/* the wind wanders: `Wind.tick` (world/day.js) turns this. It is worked out from the clock, so it blows the same way for
   everybody in a room, and it holds still while a storm is on its way or overhead */
const WIND=V(.91,0,.41);
const f=n=>n.toFixed(5);
