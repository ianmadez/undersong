'use strict';
/* ───────────── skylode ─────────────
   Lift crystal. Grows where a murrow's song has soaked into reef stone, so only in caves and canyons.
   Walk up to one and it goes into the coil on your back: a full charge now, and a longer lift.
   It grows back in REGROW.days. Nothing is simulated for that: `Lode.taken` only keeps the day each one was picked, and how far
   it has come is worked out from today's date when somebody is near. A place nobody visits costs nothing. */
const REGROW={/* days in the game, 20 minutes each */days:30,/* how far along each stage begins, 0..1. Before the first there is only bare rock; from 1 on it can be picked */from:[.10,.34,.67],
  /* a young one, stage by stage: how many shards, how thick, how long, how far apart */shape:[[3,.62,.40,.80],[4,.74,.58,.88],[6,.86,.78,.95]]};
const lodeMat=new THREE.MeshStandardMaterial({color:0x2b7f7a,emissive:0x1f9c8c,emissiveIntensity:.4,roughness:.16,metalness:.1,flatShading:true});
/* light gathers low in the shard, in cloudy veins; the worn edges are only paler, and chipped.
   aE: across the face and along it, both 1 at an edge, and height up the shard */
lodeMat.onBeforeCompile=s=>{wideBias(s);s.vertexShader='attribute vec3 aE;varying vec3 vE,vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvE=aE;vO=position;');
  s.fragmentShader=`varying vec3 vE,vO;
float lh(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
float ln(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(lh(i),lh(i+e.yxx),f.x),mix(lh(i+e.xyx),lh(i+e.yyx),f.x),f.y),mix(mix(lh(i+e.xxy),lh(i+e.yxy),f.x),mix(lh(i+e.xyy),lh(i+e.yyy),f.x),f.y),f.z);}
`+s.fragmentShader.replace('#include <emissivemap_fragment>',`float fr9=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.),cl=ln(vO*vec3(5.,2.2,5.)+3.),fi=ln(vO*vec3(22.,9.,22.)),wx=fwidth(vE.x),wy=fwidth(vE.y),
   bx=.035+.09*fi*fi,by=.012+.03*fi*fi,ed=max(smoothstep(1.-bx-wx,1.-bx*.4,abs(vE.x)),smoothstep(1.-by-wy,1.-by*.4,vE.y))*(.35+.65*fi),low=(1.-vE.z)*(1.-vE.z);
  diffuseColor.rgb*=.30+.55*cl+.25*fr9;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.52,.48),ed*.5+.16*vE.z*fi);
  roughnessFactor=mix(.16,.5,clamp(ed+.5*vE.z*fi,0.,1.));
  totalEmissiveRadiance*=.05+.45*fr9*cl+.95*low*(.35+cl)+.16*smoothstep(.55,.8,cl);`)};
lodeMat.customProgramCacheKey=()=>'lode3';
/* One shard: six sides, narrow where it leaves the rock, broadest at the shoulder, then drawn in to a blunt, chipped tip.
   r: half its width, h: length, lean and turn: how it stands, out: how far from the middle it grows, q: a number of its own */
function shard(r,h,lean,turn,out,q){const pos=[],E=[],R=k=>h3(q,k,7),sh=h*(.56+.12*R(1)),tip=r*(.17+.10*R(2)),ox=(R(3)-.5)*r*.5,oz=(R(4)-.5)*r*.5,
    ring=(y,rad,dx,dz,j)=>[...Array(6)].map((_,i)=>{const a=i*PI/3+(R(10+i)-.5)*.22,k=rad*(1+(R(20+i)-.5)*.16);return[cos(a)*k+dx,y+(R(30+i+j*6)-.5)*r*(j===1?.22:j===2?.16:0),sin(a)*k+dz]}),
    A=ring(-.18,r*.60,0,0,0),B=ring(sh,r,0,0,1),C=ring(h,tip,ox,oz,2),T=[ox,h+tip*.12,oz],
    quad=(a,b,c,d,y0,y1,up)=>{/* a b below, d c above */for(const[v,u,w]of[[a,-1,0],[d,-1,1],[c,1,1],[a,-1,0],[c,1,1],[b,1,0]]){pos.push(...v);E.push(u,up?1-w:w,w?y1:y0)}};
  for(let i=0;i<6;i++){const k=(i+1)%6;quad(A[i],A[k],B[k],B[i],0,sh/h);quad(B[i],B[k],C[k],C[i],sh/h,1,true);for(const v of[C[i],T,C[k]]){pos.push(...v);E.push(0,.6,1)}}
  const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('aE',new THREE.Float32BufferAttribute(E,3));g.rotateX(lean);g.rotateY(turn);g.translate(sin(turn)*out,0,cos(turn)*out);g.computeVertexNormals();return g}
/* the ways it grows: [half width, length, lean, turn, how far out] */
const GROW=[
  /* a hand */[[.25,1.30,.06,.4,.02],[.17,1.22,.20,3.5,.20],[.14,1.02,.34,4.4,.26],[.19,1.05,.62,1.7,.22],[.12,.62,.70,.9,.30],[.13,.78,.66,5.2,.26]],
  /* a tower with its young round it */[[.23,2.05,.03,1.0,.06],[.19,1.42,.12,3.4,.24],[.20,1.12,.80,1.6,.20],[.15,.84,.16,.1,.32],[.16,.98,.72,5.1,.22],[.13,.80,.62,4.1,.26],[.10,.55,.85,2.6,.28]],
  /* a crown */[[.24,.98,.03,0,0],[.11,.98,.50,.6,.24],[.12,.84,.46,1.8,.25],[.10,1.02,.56,2.9,.25],[.12,.80,.44,4.0,.26],[.11,.94,.54,5.1,.24]],
  /* reeds */[[.13,1.50,.10,5.6,.10],[.11,1.36,.14,2.2,.16],[.10,1.10,.42,1.3,.18],[.12,.92,.60,3.9,.18],[.08,.70,.30,.2,.24],[.07,.52,.72,2.9,.26]],
  /* two that crossed */[[.21,1.52,.52,1.5,-.16],[.20,1.34,.50,4.6,-.14],[.12,.72,.34,0,.24],[.13,.62,.60,3.2,.26],[.09,.44,.82,5.6,.30]]];
/* smooth noise in space, 0 to 1 */
function lump(x,y,z){const i=floor(x),j=floor(y),k=floor(z),f=t=>t*t*(3-2*t),u=f(x-i),v=f(y-j),w=f(z-k),H=(a,b,c)=>h3(i+a,j+b,k+c),L=c=>lerp(lerp(H(0,0,c),H(1,0,c),u),lerp(H(0,1,c),H(1,1,c),u),v);return lerp(L(0),L(1),w)}
const lodeGeo=GROW.map((l,k)=>mergeGeometries(l.map((a,i)=>shard(a[0]*1.18,...a.slice(1),k*17+i*5+3))));
/* the same five forms while they are young: the same shards, shorter and fewer, so each grows into itself */
const youngGeo=REGROW.shape.map(([n,w,h,o])=>GROW.map((l,k)=>mergeGeometries(l.slice(0,n).map((a,i)=>shard(a[0]*1.18*w,a[1]*h,a[2],a[3],a[4]*o,k*17+i*5+3)))));
/* the song has not soaked in yet: duller, and hardly any light in it */
const youngMat=REGROW.shape.map((_,i)=>{const m=new THREE.MeshStandardMaterial({color:[0x3f5a52,0x37665d,0x2f726a][i],emissive:0x1f9c8c,emissiveIntensity:.1,roughness:[.55,.42,.28][i],metalness:.1,flatShading:true});m.onBeforeCompile=lodeMat.onBeforeCompile;m.customProgramCacheKey=lodeMat.customProgramCacheKey;return m});
/* what it breaks out of: a low lump of stone. It stays behind when the crystal is gone */
const stubMat=new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.95,flatShading:true,bumpMap:grit,bumpScale:2});
const stubGeo=GROW.map((_,k)=>{const g=new THREE.SphereGeometry(.56,36,20),p=g.attributes.position,c=[];for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const a=atan2(z,x),n=lump(cos(a)*2.1+k*5,sin(a)*2.1,y*4),m=lump(x*9+k*3,y*9,z*9),w=.80+.42*n+.16*m;x*=w;z*=w;y=y>0?y*(.30+.55*n*n+.34*m):y*.8;p.setXYZ(i,x,y-.02,z);const s=.62+.5*m;c.push(.36*s,.185*s,.105*s)}g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();return g});
const Lode={/* key -> the day it was picked. null: picked before they grew back, and nobody wrote down when */taken:new Map,loose:[],ready:false,rt:0,
  load(){try{const d=JSON.parse(localStorage.getItem('undersong.taken')||'[]');if(Array.isArray(d)){for(const k of d)if(typeof k==='string')this.taken.set(k,null)}else for(const k in d?.k||{})this.taken.set(k,Number.isFinite(d.k[k])?d.k[k]:null)}catch{}},
  /* once the calendar is known (save.js) */
  settle(){this.ready=true;const now=Song.now();for(const[k,t]of this.taken)if(t===null||t>now+1)this.taken.set(k,this.spread(k));this.fitAll()},
  num(key){let q=0;for(const c of key)q=(q*31+c.charCodeAt(0))%9973;return q},
  /* those from before come back one by one over the next month, not all on one morning */
  spread(key){return Song.now()-REGROW.days*h3(this.num(key),4,5)},
  /* 0..1, how far one has grown */
  grown(key){const t=this.taken.get(key);return t===undefined?1:!this.ready||t===null?0:clamp((Song.now()-t)/REGROW.days)},
  /* 0 bare rock, 1 to 3 young, 4 ready */
  stage(g){return g>=1?4:g<REGROW.from[0]?0:g<REGROW.from[1]?1:g<REGROW.from[2]?2:3},
  /* what is fully grown is forgotten again, so this never gets long. In somebody else's desert it is their room that remembers */
  save(){if(World.guest||!this.ready)return;const k={},now=Song.now();for(const[q,t]of this.taken)if(now-t<REGROW.days)k[q]=Math.round(t*100)/100;else this.taken.delete(q);this.store(k)},
  store(k){try{localStorage.setItem('undersong.taken',JSON.stringify({v:2,k}))}catch{}},
  /* the calendar jumped (you walked into a room with another date): every picked day moves with it.
     Save only once the new date is set, or the ages are wrong and half of them are dropped as grown */
  shift(d){if(!World.guest){for(const[k,t]of this.taken)if(t!==null)this.taken.set(k,t+d);return}/* a guest's map is the room's. Their own is waiting on disk */try{const o=JSON.parse(localStorage.getItem('undersong.taken')||'null');if(o?.v===2){for(const k in o.k)o.k[k]=Math.round((o.k[k]+d)*100)/100;this.store(o.k)}}catch{}},
  /* a room says when one was picked. [day], or from an older game just 1 */
  told(key,v){return Array.isArray(v)&&Number.isFinite(v[0])?v[0]:this.spread(key)},
  /* somebody else took this one. Standing close by, you share in it */
  gone(key,v,share){const was=this.grown(key),t=this.told(key,v);this.taken.set(key,t);/* only one picked just now, not one we are being reminded of */share=share&&was>=1&&abs(Song.now()-t)<.05&&G.state!=='title';if(share)this.save();for(const m of[...Rock.live,Crescida,...Outpost.live]){const l=m.lodes?.find(l=>l.key===key);if(!l)continue;if(share&&hypot(l.wx-P.pos.x,l.wz-P.pos.z)<45)this.take(l,true);else this.fit(l);return}},
  /* the key decides the shape, so it is the same one for everybody. `crate`: the Assay's, which they fill again; it does not grow */
  make(par,key,x,y,z,s=1,stub,crate){const q=this.num(key),n=floor(h3(q,1,5)*GROW.length*.9999),ry=h3(q,2,5)*6.283;s*=.86+.3*h3(q,3,5);if(stub){const b=mesh(stubGeo[n],stubMat,false);b.position.set(x,y,z);b.rotation.y=ry;b.scale.setScalar(s);par.add(b);stub.push(b)}const o=mesh(lodeGeo[n],lodeMat,false);o.position.set(x,y,z);o.rotation.y=ry;par.add(o);const l={o,key,x,y,z,n,s,crate,st:-1};this.fit(l);return l},
  /* the look that goes with its age. Inside a stage it still swells a little */
  fit(l){const g=this.grown(l.key),st=l.crate&&g<1?0:this.stage(g);if(st!==l.st){l.st=st;if(st){l.o.geometry=st>3?lodeGeo[l.n]:youngGeo[st-1][l.n];l.o.material=st>3?lodeMat:youngMat[st-1]}l.o.visible=st>0}if(st){const F=[...REGROW.from,1];l.o.scale.setScalar(l.s*(st>3?1:lerp(.90,1.08,clamp((g-F[st-1])/(F[st]-F[st-1])))))}},
  fitAll(){for(const m of[...Rock.live,Crescida,...Outpost.live])for(const l of m.lodes||[])this.fit(l)},
  /* seat this mountain's crystals along its tunnel walls */
  seed(m,key){for(const b of m.stubs||[])b.removeFromParent();for(const l of m.lodes||[])l.o.removeFromParent();m.stubs=[];m.lodes=[];m.v.CR.forEach((p,i)=>{const X=m.x+(p[0]*m.c+p[1]*m.s)*m.k,Z=m.z+(-p[0]*m.s+p[1]*m.c)*m.k,l=this.make(m.g,key+':'+i,p[0]*m.k,Rock.base(X,Z,p[2]*m.k,m)+p[2]*m.k,p[1]*m.k,1.25,m.stubs);l.wx=X;l.wz=Z;l.h=p[2]*m.k;m.lodes.push(l)})},
  take(l,from){if(!from){this.mine.set(l.key,P.pos.clone());const t=Math.round(Song.now()*100)/100;this.taken.set(l.key,t);this.save();if(Net.on)Net.fact('c:'+l.key,[t])}/* a copy flies off, the place itself starts over */const w=l.o.getWorldPosition(V()),o=mesh(lodeGeo[l.n],lodeMat,false);o.position.copy(w);o.rotation.y=l.o.rotation.y;o.scale.copy(l.o.scale);scene.add(o);this.fit(l);this.loose.push({o,a:w,t:0});Snd.lode();Boost.gain(1);Vib.mine(.25);if(Story.said.has('lode'))lore(Boost.full?`Skylode ${Boost.n}. The coil is full.`:`Skylode ${Boost.n} of ${BOOST.max}. The coil lifts for ${Boost.cap().toFixed(1)} seconds.`,2.6);else Story.once('lode');
    for(let i=0;i<14;i++)Grain.add(w.x,w.y+.4,w.z,rnd(-1.5,1.5),rnd(1,4),rnd(-1.5,1.5),rnd(.01,.03),.9)},
  /* a full coil leaves it in the rock */
  room(){if(!Boost.full)return true;if(!(this.ft>G.t))lore(`Your coil is full at ${BOOST.max}. Leave this one in the rock for later.`,3);this.ft=G.t+12;return false},
  /* places you emptied yourself and have not walked away from yet: you know why there is nothing there */
  mine:new Map,
  /* standing over a young one. Said once, and again only after you have walked away from it */
  young(l){if(this.mine.has(l.key))return;if(this.yk!==l.key||!(this.yt>G.t))lore("This skylode isn't grown yet, come back in a moon.",3.5);this.yk=l.key;this.yt=G.t+4},
  tick(dt){for(const[k,p]of this.mine)if(p.distanceTo(P.pos)>14)this.mine.delete(k);if((this.rt-=dt)<0){this.rt=2;this.fitAll()}if(G.state==='walk')near:for(const m of[...Rock.live,Crescida])if(m.lodes&&hypot(m.x-P.pos.x,m.z-P.pos.z)<m.rm+40)for(const l of m.lodes)if(hypot(l.wx-P.pos.x,l.wz-P.pos.z)<2.3&&abs(Boost.alt-(l.h||0))<2.6){if(l.st<4)this.young(l);else if(this.room())this.take(l);break near}
    /* a taken crystal falls upward, hangs, and is drawn into the coil */
    for(const l of this.loose){l.t+=dt;const u=clamp(l.t/1.15);v1.set(P.pos.x-sin(P.yaw)*.28,P.pos.y+1.3,P.pos.z-cos(P.yaw)*.28);l.o.position.lerpVectors(l.a,v1,ss(.35,1,u));l.o.position.y+=sin(min(1,u*1.3)*PI)*1.1;l.o.rotation.y+=dt*(3+u*14);l.o.scale.setScalar((l.s??=l.o.scale.x)*(1-ss(.55,1,u))+.02)}
    this.loose=this.loose.filter(l=>l.t<1.15||(l.o.removeFromParent(),false));const e=lodeMat.emissiveIntensity=.4+.9*Day.night+.14*sin(G.t*1.7);youngMat.forEach((m,i)=>m.emissiveIntensity=e*[.10,.22,.42][i])}};
Lode.load();
