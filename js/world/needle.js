'use strict';
/* ───────────── the Listening Needles ─────────────
   The drowned cities put them up to hear what swims. Lay your staff against one and it tells you who is out there: one
   ring turns for every murrow, the lowest for the nearest, and its arm points at the ground that murrow keeps.
   Sizes are the needle's own, before its scale. `far` is how far it hears, `keep` how long a name stays on your compass */
const NEEDLE={base:8,top:1.2,h:190,low:-10,rings:[30,62,94,126,158],tilt:.12,reach:3.6,stand:.46,body:.36,knock:.55,first:2.5,each:3.2,far:7600,keep:240};
const ndR=y=>lerp(NEEDLE.base,NEEDLE.top,clamp((y-NEEDLE.low)/NEEDLE.h)),ndW=y=>11-y*.045;
/* one piece of dark stone, worn by the wind, with the long swells the drowned cities drew for the undersong cut round it */
const ndH=(u,v)=>{const y=v+.030*sin(u*2*PI)+.014*sin(u*4*PI+1),band=y*8,j=floor(band),q=abs(band-j-.5)/8,on=[1,1,.5,0,0,1,0,0][(j%8+8)%8],cut=lerp(1,ss(.003,.011,q),on),st=n3(3,y*46,2)*.6+n3(5,y*13,4)*.4;return[cut,st,fbm(u*9,v*9,3)*.6+n3(u*60,v*60,8)*.4]};
const ndMap=tex(512,512,(g,w,h)=>pixels(g,w,h,(u,v)=>{const[c,b,n]=ndH(u,v),k=(.52+.30*b+.40*(n-.4))*(.42+.58*c);return[255*clamp(k),255*clamp(k*.93),255*clamp(k*.90)]})),
  ndBump=tex(512,512,(g,w,h)=>pixels(g,w,h,(u,v)=>{const[c,b,n]=ndH(u,v),k=255*clamp(.42*c+.22*b+.34*n);return[k,k,k]}),false);
/* emissive here is only the light the sand throws back up at it by day */
const ndMat=solid(new THREE.MeshStandardMaterial({color:0x8a6c60,roughness:.88,map:ndMap,bumpMap:ndBump,bumpScale:4,emissive:0xb0704a,emissiveMap:ndMap,emissiveIntensity:0}));
const ndShaft=(()=>{const g=new THREE.CylinderGeometry(NEEDLE.top,NEEDLE.base,NEEDLE.h,6,1).toNonIndexed();g.translate(0,NEEDLE.h/2+NEEDLE.low,0);g.computeVertexNormals();/* one repeat is eight metres, whichever face */const p=g.attributes.position,u=g.attributes.uv,N=g.attributes.normal;for(let i=0;i<p.count;i++){const l=hypot(N.getX(i),N.getZ(i));u.setXY(i,l>.1?(p.getX(i)*N.getZ(i)-p.getZ(i)*N.getX(i))/l/8:p.getX(i)/8,l>.1?p.getY(i)/8:p.getZ(i)/8)}return g})();
/* a wheel: six spokes from a collar round the stone, and one long arm */
const ndRings=NEEDLE.rings.map(y=>{const R=ndW(y),r=ndR(y),L=[],t=new THREE.TorusGeometry(R,.7,5,24),c=new THREE.TorusGeometry(r+.2,.4,4,12);t.rotateX(PI/2);c.rotateX(PI/2);L.push(t,c);for(let i=0;i<6;i++){const b=new THREE.BoxGeometry(.5,.45,R-r*.8);b.translate(0,0,(R+r*.8)/2);b.rotateY(i*PI/3);L.push(b)}const a=new THREE.ConeGeometry(.95,4.2,4);a.rotateX(PI/2);a.translate(0,0,R+2.4);L.push(a);return mergeGeometries(L)});
const ndLamp=new THREE.OctahedronGeometry(.6),ndO={};
const Needle={live:new Set,
  build(g){g.add(mesh(ndShaft,ndMat));const l=new THREE.Mesh(needleLamp,lampMat);l.position.y=186;g.add(l);return NEEDLE.rings.map((y,i)=>{const o=mesh(ndRings[i],slabMat),e=new THREE.Mesh(ndLamp,lampMat);o.position.y=y;o.rotation.x=NEEDLE.tilt;e.position.set(0,0,ndW(y)+4.8);e.visible=false;o.add(e);g.add(o);return{o,e,a:h3(i,y,3)*6.28,v:0,to:0,lit:0}})},
  add(v,k,rings){v.k=k;v.rings=rings;for(const r of rings)r.to=r.o.rotation.y=r.a;this.live.add(v)},drop(v){this.live.delete(v);if(Listen.v===v)Listen.stop()},
  /* where a point is against the six flat sides at height y. F: the way the nearest side faces, n: out from the middle,
     t: along the side, ap and half: how far out that side is and half its width, d: how far off the stone you are */
  wall(v,x,z,y){const s=v.g.scale.x,q=v.g.rotation.y,R=ndR((y-v.g.position.y)/s)*s,dx=x-v.x,dz=z-v.z,k=floor((atan2(dx,dz)-q)/(PI/3)),F=(k+.5)*PI/3+q,n=dx*sin(F)+dz*cos(F),t=dx*cos(F)-dz*sin(F),ap=R*.866,half=R/2,out=n-ap,over=max(abs(t)-half,0);return Object.assign(ndO,{F,n,t,ap,half,out,over,d:out>0?hypot(out,over):out})},
  /* you slide along the flats and round the corners, and nothing ever moves you by more than you walked into it */
  push(p,rad=NEEDLE.body){for(const v of this.live){if(abs(v.x-p.x)>16||abs(v.z-p.z)>16||p.y>v.g.position.y+180*v.g.scale.x)continue;const o=this.wall(v,p.x,p.z,p.y);if(o.d>=rad)continue;let n=o.ap+rad,t=o.t;if(o.out>0&&o.over>0){const k=rad/max(o.d,1e-4);n=o.ap+o.out*k;t=sign(o.t)*(o.half+o.over*k)}p.x=v.x+n*sin(o.F)+t*cos(o.F);p.z=v.z+n*cos(o.F)-t*sin(o.F)}},
  /* for solids.js: the shaft keeps the camera out, and the wheels are as solid as they look */
  each(f){for(const v of this.live){if(hypot(v.x-P.pos.x,v.z-P.pos.z)>60)continue;const s=v.g.scale.x,y0=v.g.position.y;f({cam:true,x:v.x,z:v.z,r:ndR(6)*s*.95,a:y0,b:y0+180*s});NEEDLE.rings.forEach((y,i)=>{const w=(ndW(y)+.7)*s,c=y0+y*s;f({x:v.x,z:v.z,r:w,a:c-.6*s,b:c+.6*s,tl:(x,z)=>{const q=v.g.rotation.y,l=(x-v.x)*sin(q)+(z-v.z)*cos(q);return-l*NEEDLE.tilt}})})}},
  /* ring i swings round to face the bearing b */
  point(v,i,b){const r=v.rings[i];r.to=b-v.g.rotation.y;r.lit=40;const s=v.g.scale.x,y=v.g.position.y+NEEDLE.rings[i]*s,d=hypot(v.x-P.pos.x,v.z-P.pos.z);if(d>260)return;Snd.ring(d,i);for(let k=0;k<10;k++){const a=rnd(6.28),w=ndR(NEEDLE.rings[i])*s+.6;Dust.add(v.x+sin(a)*w,y-.5,v.z+cos(a)*w,0,rnd(-3,-1),0,rnd(1,2),rnd(.8,1.8),.25)}},
  tick(dt){ndMat.emissiveIntensity=.13*(1-Day.night);for(const v of this.live){if(hypot(v.x-P.pos.x,v.z-P.pos.z)>900)continue;/* they stir by themselves when something swims underneath */const k=Worm.active?1-ss(150,900,hypot(v.x-Worm.pos.x,v.z-Worm.pos.z)):0;
      v.rings.forEach((r,i)=>{r.lit=max(0,r.lit-dt);if(!r.lit&&k>0)r.to+=(i%2?-1:1)*k*(.10+.03*i)*dt;/* heavy: slow to start, a little too far, and back */const h=min(dt,.05);r.v+=(atan2(sin(r.to-r.a),cos(r.to-r.a))*5-r.v*2.6)*h;r.a+=r.v*h;r.o.rotation.y=r.a;r.e.visible=r.lit>0})}
    Listen.tick(dt)}};
/* ── laying your staff against it ── u: how far into the pose you are, t: seconds since you reached the stone */
const Listen={on:false,at:false,u:0,t:0,g:0,i:0,v:null,x:0,z:0,F:0,l:[],th:0,free:false,hit:false,known:[],T:V(),
  near(){if(G.state!=='walk'||Boost.air||P.rock||Sink.stuck||Haul.busy())return null;for(const v of Needle.live)if(abs(v.x-P.pos.x)<20&&abs(v.z-P.pos.z)<20&&Needle.wall(v,P.pos.x,P.pos.z,P.pos.y).d<NEEDLE.reach)return v;return null},
  /* true if the key was meant for this */
  key(){if(this.on){this.stop();return true}const v=this.near();if(!v)return false;if(Storm.on){lore('The needle can\'t hear anything in this storm.',3);return true}Emote.stop();const o=Needle.wall(v,P.pos.x,P.pos.z,P.pos.y),e=o.half-.5,t=clamp(o.t,-e,e),n=o.ap+NEEDLE.stand;
    Object.assign(this,{on:true,at:false,hit:false,free:false,t:0,g:0,i:0,v,F:o.F,x:v.x+n*sin(o.F)+t*cos(o.F),z:v.z+n*cos(o.F)-t*sin(o.F),l:this.hear(v)});return true},
  stop(){this.on=false},
  awake:m=>Worm.active&&!G.leaving&&Song.m===m,
  hear(v){const S=SONG.cell,a=Math.round(v.x/S),b=Math.round(v.z/S),l=[];for(let i=-2;i<3;i++)for(let j=-2;j<3;j++){const m=Song.who(a+i,b+j),w=this.awake(m)?Worm.pos:m,d=m===Song.here?0:hypot(w.x-v.x,w.z-v.z);if(d<NEEDLE.far)l.push([d,m])}return l.sort((p,q)=>p[0]-q[0]).slice(0,NEEDLE.rings.length).map(q=>q[1])},
  mood:m=>m.anger<.25?'slow to anger':m.anger<.45?'even-tempered':m.anger<.65?'quick to anger':'furious',
  /* the last steps to the stone are walked, not slid */
  guide(o){if(this.at){o.set(0,0,0);return}const dx=this.x-P.pos.x,dz=this.z-P.pos.z,d=hypot(dx,dz);if(d<.14||this.g>2.6){this.at=true;o.set(0,0,0);return}o.set(dx/d,0,dz/d).multiplyScalar(clamp(d*.7,.2,.6))},
  say(i){const m=this.l[i],v=this.v,up=this.awake(m),w=up?Worm.pos:m,b=atan2(w.x-v.x,w.z-v.z),big=clamp((m.len-400)/680),near=m===Song.here;Needle.point(v,i,b);if(Net.on)Net.ev({t:'ring',k:v.k,i,b});Snd.deep(big,up);this.th=.5+.5*big;Vib.other(P.pos.x+sin(b)*(near?120:360),P.pos.z+cos(b)*(near?120:360),.5+.5*big);
    lore(`${m.name}. ${Book.age(m)}, ${m.len.toLocaleString('en')} m, ${this.mood(m)}. ${up?`Awake, ${floor(hypot(w.x-P.pos.x,w.z-P.pos.z)/10)*10} m away`:near?'You are on its ground':Book.far(m)}.`,NEEDLE.each+1.2);Book.heard(m);this.known=this.known.filter(q=>q.m!==m);this.known.push({m,t:G.t+NEEDLE.keep})},
  tick(dt){this.th=damp(this.th,0,1.5,dt);if(this.on&&(G.state!=='walk'||Boost.air||Sink.stuck||Haul.busy()||Storm.on||!Needle.live.has(this.v)))this.stop();if(!this.on){this.u=damp(this.u,0,6,dt);if(this.u<.002)this.u=0;return}
    const push=hypot(steer(),ahead());if(push<.12)this.free=true;this.g+=dt;if(keys.KeyQ||push>.35&&(this.free||this.g>1.5)){this.stop();return}
    if(!this.at)return;this.t+=dt;this.u=damp(this.u,1,4.5,dt);const k=1-exp(-6*dt),a=this.F+PI;P.pos.x+=(this.x-P.pos.x)*k;P.pos.z+=(this.z-P.pos.z)*k;P.yaw+=atan2(sin(a-P.yaw),cos(a-P.yaw))*k;
    /* a look up at the rings, and then the view is yours again */if(this.t<1.8){const c=a+.5,q=1-exp(-2.4*dt);G.cy+=atan2(sin(c-G.cy),cos(c-G.cy))*q;G.cpit+=(-.2-G.cpit)*q}
    if(!this.hit&&this.t>NEEDLE.knock){this.hit=true;this.sw=false;Snd.needle();Vib.mine(.6);G.shake=max(G.shake,.12);this.th=.6;const c=cos(a),s=sin(a);for(let i=0;i<8;i++)Grain.add(P.pos.x+s*.4-c*.27,P.pos.y+1.7,P.pos.z+c*.4+s*.27,rnd(-.6,.6)-s*.5,rnd(-.2,.8),rnd(-.6,.6)-c*.5,rnd(.006,.016),.8)}
    if(this.i<this.l.length&&this.t>NEEDLE.first+this.i*NEEDLE.each)this.say(this.i++);/* and at the end it shows you the tideways, for nothing */if(this.done&&this.hit&&!this.sw&&!(Tide.sc.t>0)){this.sw=true;Tide.start(P.pos.x,P.pos.z)}},
  get done(){return this.i>=this.l.length&&this.t>NEEDLE.first+this.l.length*NEEDLE.each-.4},
  hint(){return this.on?this.done?'That\'s all of them. Move to stop listening':'Listening. Move to stop':this.near()?'Press {E} to listen to the needle':''},
  /* names you have heard, on the compass for a few minutes */
  marks(){this.known=this.known.filter(q=>q.t>G.t);return this.known.filter(({m})=>m!==Song.here&&!Homes.has(m)&&m!==Song.near).map(({m})=>[`${m.name}, ${Book.far(m)}`,atan2(m.x-P.pos.x,m.z-P.pos.z)])},
  /* body: the staff drawn back, one knock, then your palm and the side of your head to the stone */
  back(){const t=this.on?this.t:9;return track(t,[0,0],[.36,1],[NEEDLE.knock,0],[.66,.14],[.82,0])},
  body(m,crouch){const u=ss(0,1,this.u),b=this.back(),r=m.up.rotation,sh=this.th*.006*sin(G.t*71),br=.010*sin(G.t*1.3);r.x=lerp(r.x,.17-.10*b+br+sh,u);r.y=lerp(r.y,.14+.16*b,u);r.z=lerp(r.z,-.05,u);m.up.position.z+=.05*u;const h=m.head.rotation;h.x=lerp(h.x,.10+.05*this.th,u);h.y=lerp(h.y,-.62,u);h.z=lerp(h.z,.20,u)},
  arms(m,A,B){const u=ss(0,1,this.u),b=this.back(),sh=this.th*.008*sin(G.t*67);m.staff.position.lerp(this.T.set(-.27,.03,.27-.10*b),u);const q=m.staff.rotation;q.set(lerp(q.x,.10-.16*b+sh*.3,u),q.y*(1-u),q.z*(1-u));A.lerp(this.T.set(.22,1.42+sh,.45-.16*b),u);B.lerp(this.T.set(-.27,1.18,.385-.28*b),u)}};
