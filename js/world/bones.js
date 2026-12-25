'use strict';
/* ───────────── breaking bones ─────────────
   Ride a murrow through one of the old rib cages and it comes apart: every rib is three pieces that are
   thrown, tumble, bounce and then lie where they fell. Settled pieces are baked into one mesh. */
const bitMat=boneMat.clone();bitMat.side=THREE.DoubleSide;bitMat.onBeforeCompile=wideBias;
const ribBits=[...Array(11)].flatMap((_,i)=>{const s=.45+.55*sin((i+1)/12*PI);return[0,1].flatMap(m=>[0,1,2].map(q=>{const arc=PI*.44+h3(i,m,2)*.25,g=new THREE.TorusGeometry(48*s,2.6*s,8,9,arc/3);g.rotateZ(arc/3*q);const p=g.attributes.position;
   for(let j=0;j<p.count;j++){const x=p.getX(j),a=atan2(p.getY(j),x);p.setXYZ(j,x*(m?-1:1),p.getY(j)*1.25-6,p.getZ(j)*(1-a*.35)+(i-5)*24+a*7)}
   if(m){const ix=g.index.array;for(let j=0;j<ix.length;j+=3){const t=ix[j];ix[j]=ix[j+1];ix[j+1]=t}}g.computeVertexNormals();g.computeBoundingBox();const c=g.boundingBox.getCenter(V());g.translate(-c.x,-c.y,-c.z);return{g,c,r:2.6*s}}))});
const Bones={set:[],broken:new Map,
  /* swap the whole cage for loose pieces, still standing */
  open(v,key){const o={v,key,p:[],g:new THREE.Group,rest:0};scene.add(o.g);const s=v.g.scale.x;v.g.updateMatrixWorld();for(const b of ribBits){const m=mesh(b.g,bitMat);m.position.copy(b.c).applyMatrix4(v.g.matrixWorld);m.quaternion.copy(v.g.quaternion);m.scale.setScalar(s);o.g.add(m);o.p.push({m,v:V(),w:V(),r:b.r*s,live:false,done:false})}v.g.visible=false;v.bones=o;this.set.push(o);return o},
  /* returns how many pieces a body of radius r at x,y,z just knocked loose */
  hit(x,y,z,r,yaw,sp){let n=0;for(const[k,v]of feats){if(!v||v.type!=='ribs'||v.baked||hypot(v.x-x,v.z-z)>190*v.g.scale.x)continue;let o=v.bones;if(!o){const s=v.g.scale.x,a=v.g.rotation.y,dx=x-v.x,dz=z-v.z,lx=abs(dx*cos(a)-dz*sin(a)),lz=abs(dx*sin(a)+dz*cos(a));if(lx>62*s+r||lz>135*s+r)continue;o=this.open(v,k)}
      for(const b of o.p){if(b.live||b.done)continue;const p=b.m.position,dx=p.x-x,dy=p.y-y,dz=p.z-z,d=hypot(dx,dy,dz);if(d>r+13*v.g.scale.x)continue;n++;b.live=true;const e=rnd(.5,1.1),q=1/(d||1);b.v.set(sin(yaw)*sp*e*.55+dx*q*rnd(14,34),rnd(12,38)+max(0,dy*q)*16,cos(yaw)*sp*e*.55+dz*q*rnd(14,34));b.w.set(rnd(-4,4),rnd(-3,3),rnd(-4,4));burst(p.x,p.y,p.z,2,9,2)}
      /* what it was holding up comes down too */if(n)for(const b of o.p)if(!b.live&&!b.done&&b.m.position.y-dune(b.m.position.x,b.m.position.z)>24&&random()<.5){b.live=true;b.v.set(rnd(-4,4),0,rnd(-4,4));b.w.set(rnd(-1,1),rnd(-1,1),rnd(-1,1))}}return n},
  tick(dt){for(const o of this.set){if(o.v.baked)continue;let any=false,act=false;for(const b of o.p){if(!b.live)continue;any=true;if(b.done)continue;act=true;const p=b.m.position;b.v.y-=26*dt;p.addScaledVector(b.v,dt);const l=b.w.length();if(l>.01)b.m.quaternion.premultiply(Q1.setFromAxisAngle(v1.copy(b.w).divideScalar(l),l*dt));const g=dune(p.x,p.z)+b.r*.75;if(p.y<g){p.y=g;if(b.v.y<-9){burst(p.x,g,p.z,2,4,1.6);if(hypot(p.x-P.pos.x,p.z-P.pos.z)<260)Snd.bone(.35)}b.v.y=abs(b.v.y)*.28;b.v.x*=.6;b.v.z*=.6;b.w.multiplyScalar(.55);if(b.v.length()<2.2){b.done=true;b.live=true;p.y-=b.r*.5}}}
      if(any&&!act&&(o.rest+=dt)>1.5){/* everything loose has settled */o.v.baked=true;const L=o.p.map(b=>{b.m.updateMatrix();return b.m.geometry.clone().applyMatrix4(b.m.matrix)}),m=mesh(mergeGeometries(L),bitMat);for(const b of o.p)o.g.remove(b.m);o.g.add(m);this.broken.set(o.key,o.g)}}},
  drop(v){const o=v.bones;if(!o)return;scene.remove(o.g);this.set.splice(this.set.indexOf(o),1)}};
