'use strict';
/* ───────────── reef-stone spires ─────────────
   Old coral, standing in clumps. `R` is the whole shape: how far out the stone reaches at an angle and a height. The mesh is
   built from it and Rock.d asks it too, so what you see is what your hands, boots, camera and the ship meet. Three kinds */
const Spire=(()=>{const live=[],lo=[],hi=[],
  kinds=[0,1,2].map(q=>Array.from({length:3+q},(_,k)=>{const h=(55+95*h3(q,k,61))*(k?.6:1),r=h*(.16+.08*h3(q,k,62)),a=k*2.4+q+h3(q,k,63);return{q,k,r,y0:-.08*h-8,top:.92*h-6,ox:k?sin(a)*30:0,oz:k?cos(a)*30:0,m:r*1.75}})),
  cx=(c,y)=>c.ox+(n3(0,y*.03,c.k)-.5)*12,
  R=(c,a,y)=>{const t=clamp((y-c.y0)/(c.top-c.y0)),rad=c.r*lerp(1,.24,t),ca=cos(a)*rad,sa=sin(a)*rad,cap=sqrt(max(0,1-ss(c.top-7,c.top,y)**2));
    /* the bulk, beds that weather back, the ribs coral grows in, and pits */
    const n=fbm(ca*.07+c.q*9,y*.05,sa*.07+c.k*5),st=n3(0,y*.28,c.q),rib=1-abs(n3(ca*.30+7,y*.10,sa*.30+c.k)*2-1),pit=ss(.66,.86,n3(ca*.42,y*.42+31,sa*.42+c.q));
    return rad*(.60+n*.8+st*.22)*cap+cap*(rib*rib*1.3+(ss(.35,.65,n3(3,y*.62,c.q))-.5)*.9-pit*1.1)},
  geo=(q,da,dy,cut)=>{const pos=[],nor=[],ao=[],po=[],ix=[];for(const c of kinds[q]){const nr=ceil((c.top-c.y0)/dy),b=pos.length/3;
      for(let j=0;j<=nr;j++){const y=lerp(c.y0,c.top,1-(1-j/nr)**1.12);for(let i=0;i<da;i++){const a=i/da*2*PI,e=.05,r=R(c,a,y),s=sin(a),k=cos(a),X=cx(c,y);pos.push(X+k*r,y,c.oz+s*r);
        const ra=(R(c,a+e,y)-R(c,a-e,y))/(2*e)/max(.5,r),ry=(R(c,a,min(c.top,y+.5))+cx(c,y+.5)*k-R(c,a,y-.5)-cx(c,y-.5)*k)/(min(c.top,y+.5)-y+.5);let nx=k+s*ra,nz=s-k*ra,ny=j===nr?9:clamp(-ry,-3,9);const l=hypot(nx,ny,nz);nor.push(nx/l,ny/l,nz/l);
        const near=(R(c,a+.22,y)+R(c,a-.22,y)+R(c,a,min(c.top,y+2.2))+R(c,a,y-2.2))/4;ao.push(clamp(.86+(r-near)*.34,.42,1));po.push(0)}
        if(j)for(let i=0;i<da;i++){const n=(i+1)%da,A=b+(j-1)*da;ix.push(A+i,A+da+i,A+n,A+n,A+da+i,A+da+n)}}}
    const g=new THREE.BufferGeometry();for(const[n,v,s]of[['position',pos,3],['normal',nor,3],['aO',ao,1],['aP',po,1]])g.setAttribute(n,new THREE.Float32BufferAttribute(v,s));g.setIndex(ix);g.computeBoundingSphere();return g},
  /* how wide each clump stands on the sand */
  wide=kinds.map(K=>K.reduce((m,c)=>{for(let y=3;y<26;y+=6)for(let i=0;i<12;i++){const a=i*PI/6,r=R(c,a,y);m=max(m,hypot(cx(c,y)+cos(a)*r,c.oz+sin(a)*r))}return m},0));
  for(let q=0;q<3;q++){lo.push(geo(q,28,4.2));hi.push(geo(q,84,1.25))}
  return{live,
    build(g,q){const l=new THREE.LOD;l.addLevel(mesh(hi[q],Rock.mat),0);l.addLevel(mesh(lo[q],Rock.mat),430,.08);g.add(l)},
    add(v,q){Object.assign(v,{sp:q,rm:wide[q]*v.g.scale.x,c:cos(v.g.rotation.y),s:sin(v.g.rotation.y),k:v.g.scale.x,y:v.g.position.y});v.r=v.rm;live.push(v)},
    drop(v){live.splice(live.indexOf(v),1)},
    hit(x,z,r){for(const m of live)if(hypot(m.x-x,m.z-z)<m.rm+r)return m;return null},
    /* metres inside the stone, h above the sand */
    d(x,h,z){let b=-8;for(const m of live){const dx=x-m.x,dz=z-m.z;if(hypot(dx,dz)>m.rm+14)continue;const X=(dx*m.c-dz*m.s)/m.k,Z=(dx*m.s+dz*m.c)/m.k,Y=(dune(x,z)+h-m.y)/m.k;for(const c of kinds[m.sp]){if(Y>c.top+8)continue;const ux=X-cx(c,min(Y,c.top)),uz=Z-c.oz,l=hypot(ux,uz);if(l>c.m+9)continue;const d=Y>c.top-.05?-hypot(Y-c.top,max(0,l-1)):l<.01?3:min(R(c,atan2(uz,ux),max(Y,c.y0))-l,(c.top-Y)*1.2);b=max(b,min(8,d*m.k))}}return b}}})();
