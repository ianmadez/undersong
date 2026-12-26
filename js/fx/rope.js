'use strict';
/* ───────────── rope ─────────────
   A real rope: a chain of points with weight, drawn as a tube. It collides with the worm's hide and the
   sand, so it lies on them instead of passing through. */
const ropeMat=new THREE.MeshStandardMaterial({color:0xb08a5a,map:weave,bumpMap:weave,bumpScale:1.5,roughness:.85});
const steelMat=new THREE.MeshStandardMaterial({color:0x8d8478,roughness:.35,metalness:.85});
const rfr={P:V(),T:V(),S:V(),N:V()};
/* a point on (or `out` metres above) the hide: s metres behind the head, angle a from the left side, PI/2 = spine */
function hide(s,a,out,o,F=rfr){Worm.frame(s,F);const r=bodyR(s);return o.copy(F.P).addScaledVector(F.S,cos(a)*(r*1.06+out)).addScaledVector(F.N,sin(a)*(r*.94+out))}
class Rope{constructor(n,rad){this.n=n;this.r=rad;this.p=[...Array(n+1)].map(()=>V());this.q=this.p.map(()=>V());const S=this.S=6,ix=[],uv=[];for(let i=0;i<=n;i++)for(let j=0;j<=S;j++){uv.push(j/S*.5,i*.8);if(i<n&&j<S){const a=i*(S+1)+j;ix.push(a,a+1,a+S+1,a+1,a+S+2,a+S+1)}}
    const g=this.g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array((n+1)*(S+1)*3),3));g.setAttribute('normal',new THREE.BufferAttribute(new Float32Array((n+1)*(S+1)*3),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);
    this.m=mesh(g,ropeMat);this.m.frustumCulled=false;this.m.visible=false;scene.add(this.m)}
  reset(a,b){for(let i=0;i<=this.n;i++){this.p[i].lerpVectors(a,b,i/this.n);this.q[i].copy(this.p[i])}}
  /* carry the whole rope with something moving, so only the difference is simulated */
  carry(d){for(let i=0;i<=this.n;i++){this.p[i].add(d);this.q[i].add(d)}}
  step(dt,a,b,len,grav=9,body=true,floor=true){const n=this.n,l=len/n,h=min(dt,.033),d=V1r;/* move with both ends first, so a line hooked to something at 66 m/s stays a curve */V2r.copy(a).sub(this.p[0]);V3r.copy(b).sub(this.p[n]);if(V2r.length()<12&&V3r.length()<12)for(let i=1;i<n;i++){const u=i/n;d.copy(V2r).multiplyScalar(1-u).addScaledVector(V3r,u);this.p[i].add(d);this.q[i].add(d)}for(let i=1;i<n;i++){const p=this.p[i],q=this.q[i];d.copy(p).sub(q).multiplyScalar(.97);q.copy(p);p.add(d);p.y-=grav*h*h}
    for(let k=0;k<10;k++){this.p[0].copy(a);this.p[n].copy(b);for(let i=0;i<n;i++){const A=this.p[i],B=this.p[i+1];d.copy(B).sub(A);const L=d.length()||1e-4;if(L<l&&k<9&&i%2)continue;const c=(L-l)/L*.5;if(L<l)continue;if(i>0)A.addScaledVector(d,i===n-1?c*2:c);if(i<n-1)B.addScaledVector(d,i===0?-c*2:-c)}}
    if(body&&Worm.active){Worm.frame(SEAT,rfr);V2r.copy(rfr.P);V3r.copy(rfr.T);for(let i=1;i<n;i++){const p=this.p[i],s=max(0,SEAT-d.copy(p).sub(V2r).dot(V3r));if(s>LEN*.6)continue;Worm.frame(s,rfr);d.copy(p).sub(rfr.P);const R0=bodyR(s),x=d.dot(rfr.S)/(R0*1.06),y=d.dot(rfr.N)/(R0*.94),q=hypot(x,y),lim=1+(this.r+.05)/R0;if(q<lim&&q>.2){const e=lim/q-1;p.addScaledVector(rfr.S,x*e*R0*1.06).addScaledVector(rfr.N,y*e*R0*.94)}}}
    if(floor)for(let i=1;i<n;i++){const p=this.p[i],g=groundH(p.x,p.z)+this.r;if(p.y<g)p.y=g}
    this.draw()}
  draw(){const P0=this.g.attributes.position,N0=this.g.attributes.normal,n=this.n,S=this.S,t=V1r,a=V2r,b=V3r;let k=0;for(let i=0;i<=n;i++){t.copy(this.p[min(n,i+1)]).sub(this.p[max(0,i-1)]).normalize();a.set(t.y>.9?1:0,t.y>.9?0:1,0).cross(t).normalize();b.crossVectors(t,a);for(let j=0;j<=S;j++,k++){const u=j/S*2*PI,c=cos(u),s=sin(u),nx=a.x*c+b.x*s,ny=a.y*c+b.y*s,nz=a.z*c+b.z*s,p=this.p[i];N0.setXYZ(k,nx,ny,nz);P0.setXYZ(k,p.x+nx*this.r,p.y+ny*this.r,p.z+nz*this.r)}}P0.needsUpdate=N0.needsUpdate=true}}
const V1r=V(),V2r=V(),V3r=V();
/* barbed hook: the same shape is thrown, and driven into the hide as the riding anchors */
const hookGeo=mergeGeometries([(()=>{const g=new THREE.CylinderGeometry(.035,.05,.62,8);g.translate(0,.2,0);return g})(),...[0,1,2].map(k=>{const g=new THREE.TorusGeometry(.2,.032,7,14,PI*.85);g.rotateZ(PI*1.05);g.translate(.2,-.02,0);g.rotateY(k*2*PI/3);return g}),(()=>{const g=new THREE.TorusGeometry(.085,.022,7,14);g.translate(0,.58,0);return g})()]);
const Line={r:new Rope(30,.034),h:mesh(hookGeo,steelMat),st:'off',t:0,ang:PI*.3,from:V(),len:0,a:V(),v:V(),
  off(){this.st='off';this.far=null;this.r.m.visible=this.h.visible=false},
  twirl(){this.st='twirl';this.t=0;this.fresh=true;this.r.m.visible=this.h.visible=true},
  fire(sd){this.st='fly';this.t=0;this.ang=sd>0?PI*.345:PI*.655;this.from.copy(this.h.position);Snd.whoosh()},
  /* set while it is meant for another back than your own murrow's */far:null,
  anchor(o){return this.far?this.far(o):hide(SEAT-2,this.ang,0,o)},
  /* hand: where the player's hand is right now */
  tick(dt,hand){if(this.st==='off')return;this.t+=dt;const o=this.v;if(this.st==='twirl'){const a=this.t*9,k=min(1,this.t*3)*1.25;o.set(hand.x+cos(a)*k,hand.y+.55+.12*sin(a),hand.z+sin(a)*k);this.h.rotation.set(PI/2,0,-a);this.len=1.5}
    else if(this.st==='fly'){this.anchor(this.a);const u=clamp(this.t/.62);o.lerpVectors(this.from,this.a,u);o.y+=sin(PI*u)*9;this.h.rotation.set(this.t*14,this.t*5,0);this.len=hand.distanceTo(o)*(1.10-.06*u)+.4;if(u>=1){this.st='set';this.t=0;Snd.bite();G.shake=max(G.shake,.35);for(let i=0;i<26;i++)Grain.add(o.x,o.y,o.z,rnd(-6,6),rnd(1,9),rnd(-6,6),rnd(.04,.14),1.2);Dust.add(o.x,o.y,o.z,0,2,0,2.2,1.2,.4)}}
    else{this.anchor(o);this.h.quaternion.setFromUnitVectors(UP0,v1.copy(hand).sub(o).normalize());const d=hand.distanceTo(o);this.len=/* it bites, and the slack goes out of it at once */this.taut?d*1.002:max(d*1.004,min(this.len,d*1.25)-dt*d*.9)}
    this.h.position.copy(o);if(this.fresh){this.fresh=false;this.r.reset(hand,o)}this.r.step(dt,hand,o,this.len,this.taut?2:11)}};
const UP0=V(0,1,0);Line.h.visible=false;Line.h.scale.setScalar(1.5);scene.add(Line.h);
/* a line under load from a to b. `a0`: how far the middle of it shivers, in metres */
function taut(r,a,b,a0,ph=0){const n=r.n,s=sin(G.t*71+ph*2)*a0,c=sin(G.t*113+ph)*a0*.5;for(let i=0;i<=n;i++){const u=i/n,w=sin(u*PI);r.p[i].lerpVectors(a,b,u);r.p[i].y+=s*w+c*sin(u*2*PI)}r.draw()}
/* the two short lines you ride with: hooks sunk in the hide ahead of you, one each side.
   They carry your whole weight, so they are bars, not strings: dead straight, with a shiver in them when you haul */
const Rein=[1,-1].map(k=>{const r=new Rope(12,.026),h=mesh(hookGeo,steelMat);h.visible=false;h.scale.setScalar(1.15);scene.add(h);return{k,r,h,a:V(),on:false}});
const reinAt=(i,o)=>hide(SEAT-3.7,PI/2-Rein[i].k*.062,.02,o);
function reinTick(dt,hand,k,pull){const q=Rein[k];reinAt(k,q.a);q.h.position.copy(q.a);v1.copy(hand).sub(q.a).normalize();q.h.quaternion.setFromUnitVectors(UP0,v1);
  if(!q.on){q.on=true;q.r.m.visible=q.h.visible=true}taut(q.r,q.a,hand,.004+.014*pull,k)}
function reinsOff(){for(const q of Rein)if(q.on){q.on=false;q.r.m.visible=q.h.visible=false}}

/* a line held between a hand and a hook, for whoever is not steering: pulled straight while they hang on it, and slack only while it is being thrown. It cannot come off either end */
class Tether{constructor(){this.r=new Rope(8,.026);this.h=mesh(hookGeo,steelMat);this.h.scale.setScalar(1.15);this.h.visible=false;scene.add(this.h)}
  set(hand,hook,sag=.012){const p=this.r.p;for(let i=0;i<=8;i++){const u=i/8;p[i].lerpVectors(hook,hand,u);p[i].y-=sag*4*u*(1-u)}this.r.draw();this.r.m.visible=this.h.visible=true;this.h.position.copy(hook);this.h.quaternion.setFromUnitVectors(UP0,v1.copy(hand).sub(hook).normalize())}
  hide(){this.r.m.visible=this.h.visible=false}
  drop(){scene.remove(this.r.m,this.h);this.r.g.dispose()}}
const Tie=[new Tether,new Tether];
