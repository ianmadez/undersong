'use strict';
/* ───────────── skylode ─────────────
   Lift crystal. Grows where a murrow's song has soaked into reef stone, so only in caves and canyons.
   Walk up to one and it goes into the coil on your back: a full charge now, and a longer lift for good. */
const lodeMat=new THREE.MeshStandardMaterial({color:0x2b7f7a,emissive:0x1f9c8c,emissiveIntensity:.4,roughness:.16,metalness:.1,flatShading:true});
lodeMat.onBeforeCompile=s=>{wideBias(s);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','float fr9=pow(1.-abs(dot(normal,normalize(vViewPosition))),1.6);diffuseColor.rgb*=.35+.5*fr9;totalEmissiveRadiance*=.22+2.6*fr9;')};
const lodeGeo=[0,1,2].map(q=>{const L=[];for(let i=0;i<6+q;i++){const h=i?rnd(.35,.95):1.35,r=h*rnd(.11,.16),g=new THREE.CylinderGeometry(r,r*.8,h,6,1),t=new THREE.ConeGeometry(r,r*1.9,6,1);g.translate(0,h/2,0);t.translate(0,h+r*.95,0);for(const o of[g,t]){o.rotateX(i?rnd(.2,.75):.08);o.rotateY(i*2.4+q);o.translate(cos(i*2.4)*.12*(i?1:0),-.1,sin(i*2.4)*.12*(i?1:0));L.push(o)}}return mergeGeometries(L)});
const Lode={taken:new Set,loose:[],
  load(){try{for(const k of JSON.parse(localStorage.getItem('undersong.taken')||'[]'))if(typeof k==='string')this.taken.add(k)}catch{}},
  /* they do not grow back. In somebody else's desert it is their room that remembers */
  save(){if(!World.guest)try{localStorage.setItem('undersong.taken',JSON.stringify([...this.taken].slice(-8000)))}catch{}},
  /* somebody else took this one. Standing close by, you share in it */
  gone(key,share){this.taken.add(key);if(share)this.save();for(const m of[...Rock.live,Crescida,...Outpost.live]){const l=m.lodes?.find(l=>l.key===key);if(!l)continue;const d=hypot(l.wx-P.pos.x,l.wz-P.pos.z);if(share&&d<45&&G.state!=='title')this.take(l,m.lodes,true);else{m.lodes.splice(m.lodes.indexOf(l),1);l.o.removeFromParent()}return}},
  make(par,key,x,y,z,s=1){if(this.taken.has(key))return null;const o=mesh(lodeGeo[floor(rnd(3))],lodeMat,false);o.position.set(x,y,z);o.rotation.y=rnd(6.28);o.scale.setScalar(s);par.add(o);return{o,key,x,y,z}},
  /* seat this mountain's crystals along its tunnel walls */
  seed(m,key){m.lodes=[];m.v.CR.forEach((p,i)=>{const X=m.x+(p[0]*m.c+p[1]*m.s)*m.k,Z=m.z+(-p[0]*m.s+p[1]*m.c)*m.k,l=this.make(m.g,key+':'+i,p[0]*m.k,Rock.base(X,Z,p[2]*m.k,m)+p[2]*m.k,p[1]*m.k,1.25);if(l){l.wx=X;l.wz=Z;l.h=p[2]*m.k;m.lodes.push(l)}})},
  take(l,list,from){list.splice(list.indexOf(l),1);this.taken.add(l.key);if(!from){this.save();if(Net.on)Net.fact('c:'+l.key,1)}const w=l.o.getWorldPosition(V());l.o.removeFromParent();scene.add(l.o);l.o.position.copy(w);l.a=w;l.t=0;this.loose.push(l);Snd.lode();Boost.gain(1);if(Flicker.mine)Flicker.fuel=min(100,Flicker.fuel+14);Vib.mine(.25);if(Story.said.has('lode'))lore(Boost.cap()<BOOST.most?`Skylode ${Boost.n}. The coil lifts for ${Boost.cap().toFixed(1)} seconds.`:'The coil is full. It cannot hold any more.',2.6);else Story.once('lode');
    for(let i=0;i<14;i++)Grain.add(w.x,w.y+.4,w.z,rnd(-1.5,1.5),rnd(1,4),rnd(-1.5,1.5),rnd(.01,.03),.9)},
  tick(dt){if(G.state==='walk')for(const m of[...Rock.live,Crescida])if(m.lodes&&hypot(m.x-P.pos.x,m.z-P.pos.z)<m.rm+40)for(const l of m.lodes)if(hypot(l.wx-P.pos.x,l.wz-P.pos.z)<2.3&&abs(Boost.alt-(l.h||0))<2.6){this.take(l,m.lodes);break}
    /* a taken crystal falls upward, hangs, and is drawn into the coil */
    for(const l of this.loose){l.t+=dt;const u=clamp(l.t/1.15);v1.set(P.pos.x-sin(P.yaw)*.28,P.pos.y+1.3,P.pos.z-cos(P.yaw)*.28);l.o.position.lerpVectors(l.a,v1,ss(.35,1,u));l.o.position.y+=sin(min(1,u*1.3)*PI)*1.1;l.o.rotation.y+=dt*(3+u*14);l.o.scale.setScalar(1.25*(1-ss(.55,1,u))+.02)}
    this.loose=this.loose.filter(l=>l.t<1.15||(l.o.removeFromParent(),false));lodeMat.emissiveIntensity=.4+.9*Day.night+.14*sin(G.t*1.7)}};
Lode.load();
