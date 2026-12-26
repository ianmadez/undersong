'use strict';
/* ───────────── arms and legs ─────────────
   Each is one skin over two bones, bent round the joint like a real knee or elbow: the outside stretches over the cap, the inside
   folds, the calf and the thigh keep their shape. The sleeve (or trouser leg) ends just past the joint, and the wrappings come out of it.
   `ik` in model.js finds the joint; `Limb.bend` lays the skin. A friend's copy runs through the same code.
   LSHAPE rows are [metres from the shoulder or hip, radius, extra on the outside of the bend, extra on the inside]. Below 0 is the round end */
const LSHAPE={
  arm:{j:.085,skins:[
    [[-.060,.002],[-.052,.030],[-.034,.052],[-.008,.065],[.04,.067],[.10,.061,0,.003],[.16,.057,0,.006],[.22,.051,0,.003],[.265,.049,.003],[.29,.049,.007],[.315,.051,.003],[.345,.054],[.352,.047]],
    [[.300,.042],[.345,.047,0,.002],[.385,.049,0,.004],[.43,.045,0,.002],[.49,.038],[.545,.034],[.565,.033]]]},
  leg:{j:.125,skins:[
    [[-.080,.004],[-.066,.050],[-.040,.080],[0,.094],[.07,.097,.004],[.16,.093,.007],[.26,.084,.007],[.35,.073,.004],[.42,.067,.007],[.46,.066,.011],[.50,.068,.005],[.55,.073],[.58,.075],[.588,.064]],
    [[.510,.056],[.575,.062,0,.006],[.635,.063,0,.013],[.70,.058,0,.011],[.77,.050,0,.004],[.84,.046],[.895,.046]]]}};
const Limb={SEG:16,cos:[],sin:[],c:V(),t:V(),o:V(),u1:V(),u2:V(),s:V(),k:V(),x:V(),m:new THREE.Matrix4,
  /* the rows with smooth ones put in between, so the skin has no corners down its length either */
  rows(L){const o=[],g=(r,i)=>r[i]||0,h=(a,b,c,d,t)=>{const m=(c-a)/2,n=(d-b)/2,t2=t*t,t3=t2*t;return(2*t3-3*t2+1)*b+(t3-2*t2+t)*m+(-2*t3+3*t2)*c+(t3-t2)*n};for(let i=0;i<L.length-1;i++){const a=L[max(0,i-1)],b=L[i],c=L[i+1],d=L[min(L.length-1,i+2)],n=c[0]-b[0]>.028?3:1;for(let k=0;k<n;k++){const t=k/n;o.push([lerp(b[0],c[0],t),max(.001,h(b[1],b[1],c[1],c[1],t)*.5+h(a[1],b[1],c[1],d[1],t)*.5),lerp(g(b,2),g(c,2),t),lerp(g(b,3),g(c,3),t)])}}const e=L.at(-1);o.push([e[0],e[1],g(e,2),g(e,3)]);for(let i=0;i<o.length;i++){const a=o[max(0,i-1)],b=o[min(o.length-1,i+1)];o[i].push((b[1]-a[1])/max(.004,b[0]-a[0]))}return o},
  geo(rows){const M=this.SEG,n=rows.length,uv=[],ix=[],g=new THREE.BufferGeometry;for(let j=0;j<n;j++)for(let i=0;i<=M;i++){uv.push(i/M,rows[j][0]*2.2);if(j<n-1&&i<M){const a=j*(M+1)+i,b=a+M+1;ix.push(a,a+1,b,a+1,b+1,b)}}for(const k of['position','normal'])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array(n*(M+1)*3),3).setUsage(THREE.DynamicDrawUsage));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.boundingSphere=new THREE.Sphere(V(),1.6);return g},
  /* l: a limb with its bones placed. d is shoulder to hand, p the way the joint points (both of length 1, square to each other) */
  bend(l,d,p){const{c,t,o,u1,u2,s,k}=this,M=this.SEG,j=l.shape.j,A=l.a,e=l.B.position,h=l.h.position;u1.copy(e).sub(l.o).normalize();u2.copy(h).sub(e).normalize();s.crossVectors(d,p);const fold=clamp((1-u1.dot(u2))*.5);
    k.copy(u1).sub(u2).multiplyScalar(j*.25*.72);
    for(const q of l.skins){const P0=q.g.attributes.position.array,N0=q.g.attributes.normal.array;let w=0;
      for(const r of q.rows){const v=r[0]-A;let sq=1;if(v<=-j){c.copy(l.o).addScaledVector(u1,r[0]);t.copy(u1)}else if(v>=j){c.copy(e).addScaledVector(u2,v);t.copy(u2)}else{const f=(v+j)/(2*j),m=4*f*(1-f);c.copy(e).addScaledVector(u1,-j*(1-f)*(1-f)).addScaledVector(u2,j*f*f).addScaledVector(k,m);t.copy(u1).multiplyScalar(1-f).addScaledVector(u2,f).normalize();sq=1-.62*fold*m}
        o.crossVectors(s,t);const R=r[1],a=r[2]*(.45+fold),b=r[3],dr=r[4];
        for(let i=0;i<=M;i++){const C=this.cos[i],S=this.sin[i],x=C>0?(R+a*C*C)*C:(R+b*C*C)*C*sq,y=R*S*(1+.10*fold*(sq<1?1-sq:0));P0[w]=c.x+o.x*x+s.x*y;P0[w+1]=c.y+o.y*x+s.y*y;P0[w+2]=c.z+o.z*x+s.z*y;let nx=o.x*C+s.x*S-t.x*dr,ny=o.y*C+s.y*S-t.y*dr,nz=o.z*C+s.z*S-t.z*dr;const z=1/sqrt(nx*nx+ny*ny+nz*nz);N0[w]=nx*z;N0[w+1]=ny*z;N0[w+2]=nz*z;w+=3}}
      q.g.attributes.position.needsUpdate=q.g.attributes.normal.needsUpdate=true}
    this.end(l,d,p,s)},
  /* the hand carries on from the forearm. A boot stands flat while it is on something and hangs from the ankle when it is not: `free`, told by how long the pole is */
  end(l,d,p,s){const h=l.h,u=this.u2,o=this.o,x=this.x;if(!l.leg){x.copy(u).negate();o.crossVectors(s,u).negate();this.k.crossVectors(x,o);h.quaternion.setFromRotationMatrix(this.m.makeBasis(this.k,x,o));return}
    /* how far the shin leans forward over the ankle */const a=atan2(-u.z,-u.y),f=l.free,hang=clamp(a*.78+.42,-.5,1.55),flat=clamp((a-1.02)*.7,0,.5);h.rotation.set(lerp(flat,hang,f),clamp(p.x*.45,-.5,.5)*(1-.5*f),clamp(-u.x*.35,-.3,.3)*(.4+.6*f),'YXZ')},
  /* the parts that are always the same shape */
  boot(){const M=20,Z=[[-.082,.004,.012,.030],[-.078,.024,.004,.052],[-.062,.039,-.004,.076],[-.030,.046,-.008,.100],[.010,.047,-.008,.106],[.050,.047,-.007,.090],[.090,.050,-.007,.069],[.130,.051,-.007,.055],[.165,.044,-.006,.045],[.188,.028,-.001,.036],[.198,.005,.010,.022]],P1=[],uv=[],ix=[];
    Z.forEach(([z,w,b,t],j)=>{for(let i=0;i<=M;i++){const a=i/M*2*PI,c=cos(a),n=sin(a),y=(b+t)/2+n*(t-b)/2,q=n<0?Math.pow(abs(c),.45)*sign(c):Math.pow(abs(c),.92)*sign(c);P1.push(q*w,y,z);uv.push(i/M*.6,z*3);if(j<Z.length-1&&i<M){const e=j*(M+1)+i,f=e+M+1;ix.push(e,e+1,f,e+1,f+1,f)}}});
    const g=new THREE.BufferGeometry;g.setAttribute('position',new THREE.Float32BufferAttribute(P1,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();/* the seam up the side */const n=g.attributes.normal;for(let j=0;j<Z.length;j++){const a=j*(M+1),b=a+M;n.setXYZ(b,n.getX(a),n.getY(a),n.getZ(a))}
    const cuff=new THREE.CylinderGeometry(.053,.052,.085,18,1,true);cuff.translate(0,.105,-.012);const ball=new THREE.SphereGeometry(.050,16,10);ball.translate(0,.068,-.014);return mergeGeometries([g,ball,cuff])},
  /* a gloved hand, half closed, so it looks right round a staff, a rope or nothing. k: 1 left, -1 right. The fingers go down (-y), the thumb is in front (+z) */
  hand(k){const L=[],rod=(a,b,r)=>{const A=V(...a),B=V(...b),d=B.clone().sub(A),g=new THREE.CapsuleGeometry(r,d.length(),4,8);g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V(0,1,0),d.normalize()));g.translate((A.x+B.x)/2,(A.y+B.y)/2,(A.z+B.z)/2);L.push(g)},palm=new THREE.SphereGeometry(1,14,10);palm.scale(.021,.041,.036);palm.translate(k*.017,.006,0);L.push(palm);const w=new THREE.SphereGeometry(.034,12,8);w.translate(k*.006,.030,0);L.push(w);
    for(let i=0;i<4;i++){const z=.027-i*.0175,s=[.96,1.04,1,.86][i],r=.0094-.0008*(i===3);rod([k*.020,-.022,z],[k*.012,-.022-.034*s,z*.95],r);rod([k*.012,-.022-.034*s,z*.95],[-k*.012,-.022-.041*s,z*.9],r*.95);rod([-k*.012,-.022-.041*s,z*.9],[-k*.021,-.022-.020*s,z*.88],r*.88)}
    rod([k*.012,.016,.028],[-k*.004,-.004,.042],.0115);rod([-k*.004,-.004,.042],[-k*.022,-.020,.036],.0100);return mergeGeometries(L)}};
for(let i=0;i<=Limb.SEG;i++){const a=i/Limb.SEG*2*PI;Limb.cos.push(cos(a));Limb.sin.push(sin(a))}
for(const k in LSHAPE)LSHAPE[k].skins=LSHAPE[k].skins.map(L=>Limb.rows(L));
