'use strict';
/* ───────────── the robe below the belt ─────────────
   Real cloth: a tube of 16 by 7 points pinned to the waist. It hangs by its own weight, lies on the thighs, swings with
   the stride and takes the wind, so bowing, sitting and tumbling all fold it the way cloth folds. The points are few; the
   mesh drawn from them is twice as fine, with a pleat pressed into every other column. `Flesh` is what cloth lies on:
   the torso (BODY in model.js) and both legs, in world space. It costs about 0.05 ms a figure. */
class Flesh{constructor(up,root,legs){this.up=up;this.root=root;this.legs=legs;this.M=up.matrixWorld;this.I=new THREE.Matrix4;this.c=[0,1,2,3].map(i=>({a:V(),b:V(),r:i%2?.082:.108}))}
  set(){this.I.copy(this.M).invert();for(let i=0;i<2;i++){const l=this.legs[i],R=this.root.matrixWorld,A=this.c[i*2],B=this.c[i*2+1];A.a.copy(l.o).applyMatrix4(R);A.b.copy(l.B.position).applyMatrix4(R);B.a.copy(A.b);B.b.copy(l.h.position).applyMatrix4(R)}return this}
  /* p is moved out of the legs, `pad` further than the skin */
  legsOut(p,pad){let hit=false;const d=Flesh.d,q=Flesh.q;for(const c of this.c){d.copy(c.b).sub(c.a);const u=clamp(q.copy(p).sub(c.a).dot(d)/(d.lengthSq()||1));q.sub(d.multiplyScalar(u));const l=q.length(),r=c.r+pad;if(l<r&&l>1e-5){p.addScaledVector(q,r/l-1);hit=true}}return hit}}
Flesh.d=V();Flesh.q=V();
class Skirt{constructor(mat){const N=this.N=16,R=this.R=6,L=.097;this.L=L;this.p=[...Array(N*(R+1))].map(()=>V());this.q=this.p.map(()=>V());this.home=[];this.w=[];for(let j=0;j<=R;j++){const r=lerp(.176,.292,Math.pow(j/R,.8));this.w.push(2*PI*r*.93/N);for(let i=0;i<N;i++){const a=i/N*2*PI;this.home.push(V(sin(a)*r,.04-j*L,cos(a)*r*.84))}}
    const M=N*2,ix=[],uv=[];for(let j=0;j<=R;j++)for(let i=0;i<=M;i++){uv.push(i/M*3,j*.3);if(j<R&&i<M){const a=j*(M+1)+i;ix.push(a,a+M+1,a+1,a+1,a+M+1,a+M+2)}}const g=this.g=new THREE.BufferGeometry;for(const k of['position','normal'])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array((M+1)*(R+1)*3),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);this.m=mesh(g,mat);this.m.frustumCulled=false;scene.add(this.m);this.M0=new THREE.Matrix4;this.fresh=true;this.sd=rnd(9)}
  /* ride: 0 on foot, 1 when the whole figure is carried along and only the wind of it should show */
  update(f,dt,t,gust,ride,blow){const{N,R,p,q,home,L,w}=this,T=Skirt.t,D=Skirt.D;if(dt<=0&&!this.fresh)return;
    T.setFromMatrixPosition(f.M);if(this.fresh||T.distanceTo(Skirt.u.setFromMatrixPosition(this.M0))>3&&!ride||!Number.isFinite(p[N].x)){this.fresh=false;for(let i=0;i<p.length;i++){p[i].copy(home[i]).applyMatrix4(f.M);q[i].copy(p[i])}}
    else{/* most of the body's own motion is taken along, and what is left over is the swing */D.copy(this.M0).invert().premultiply(f.M);const k=ride?1:.72;for(let i=N;i<p.length;i++){T.copy(p[i]).applyMatrix4(D);p[i].lerp(T,k);T.copy(q[i]).applyMatrix4(D);q[i].lerp(T,k)}}
    this.M0.copy(f.M);for(let i=0;i<N;i++)p[i].copy(home[i]).applyMatrix4(f.M);
    const W=Wind.at(t,Skirt.w),n=dt>.02?2:1,h=min(dt,.04)/n;
    for(let s=0;s<n;s++){for(let j=1;j<=R;j++)for(let i=0;i<N;i++){const k=j*N+i,P0=p[k],Q0=q[k],vx=(P0.x-Q0.x)*.93,vy=(P0.y-Q0.y)*.93,vz=(P0.z-Q0.z)*.93,g=gust*.34*(j/R)*(.75+.5*sin(t*5.3+i*.8+j*.5+this.sd));Q0.copy(P0);P0.x+=vx+(W.x*g+(blow?blow.x*.16*j/R:0))*h*h;P0.y+=vy-9.8*h*h;P0.z+=vz+(W.z*g+(blow?blow.z*.16*j/R:0))*h*h}
      const pull=(a,b,l,sf,wa)=>{const A=p[a],B=p[b],dx=B.x-A.x,dy=B.y-A.y,dz=B.z-A.z,d=sqrt(dx*dx+dy*dy+dz*dz)||1e-5,c=(d-l)/d*sf,ka=wa?0:c*.5,kb=wa?c:c*.5;A.x+=dx*ka;A.y+=dy*ka;A.z+=dz*ka;B.x-=dx*kb;B.y-=dy*kb;B.z-=dz*kb};
      for(let it=0;it<5;it++){for(let j=1;j<=R;j++)for(let i=0;i<N;i++){const k=j*N+i,r=j*N+(i+1)%N;pull(k-N,k,L,1,j===1);pull(k,r,w[j],.55);if(it%2){pull((j-1)*N+(i+1)%N,k,hypot(L,w[j]),.25,j===1)}}
        if(it%2===0)for(let k=N;k<p.length;k++)f.legsOut(p[k],.022);
        /* a leg in mid-stride must not leave cloth on the wrong side of it: every column keeps to its own side of the middle */if(it===1||it===3){const e=f.M.elements;for(let j=1;j<=R;j++){let cx=0,cy=0,cz=0;for(let i=0;i<N;i++){const o=p[j*N+i];cx+=o.x;cy+=o.y;cz+=o.z}cx/=N;cy/=N;cz/=N;const m=w[j]*N/6.28*.5;for(let i=0;i<N;i++){const o=p[j*N+i],H=home[i],l=.176,a=H.x/l,b=H.z/l,ox=e[0]*a+e[8]*b,oy=e[1]*a+e[9]*b,oz=e[2]*a+e[10]*b,d=(o.x-cx)*ox+(o.y-cy)*oy+(o.z-cz)*oz;if(d<m){const u=(m-d)*.6;o.x+=ox*u;o.y+=oy*u;o.z+=oz*u}}}}}}
    for(let k=N;k<p.length;k++){const P0=p[k];/* under the coiled rope, not through it */T.copy(P0).applyMatrix4(f.I);if(T.y>-.24&&T.z<-.2&&abs(T.x)<.24){T.z=-.2;P0.copy(T.applyMatrix4(f.M))}if(f.legsOut(P0,.022))q[k].lerp(P0,.3);const g=groundH(P0.x,P0.z)+.015;if(!ride&&!P.rock&&P0.y<g)P0.y=g}
    this.draw()}
  draw(){const{N,R,p}=this,M=N*2,A=this.g.attributes.position,B=this.g.attributes.normal,o=A.array,n=B.array,C=M+1;
    for(let j=0;j<=R;j++)for(let i=0;i<N;i++){const b=p[j*N+i],c=p[j*N+(i+1)%N],a=p[j*N+(i+N-1)%N],d=p[j*N+(i+2)%N],k=(j*C+i*2)*3;o[k]=b.x;o[k+1]=b.y;o[k+2]=b.z;o[k+3]=(b.x+c.x)*.5625-(a.x+d.x)*.0625;o[k+4]=(b.y+c.y)*.5625-(a.y+d.y)*.0625;o[k+5]=(b.z+c.z)*.5625-(a.z+d.z)*.0625}
    const nrm=()=>{for(let j=0;j<=R;j++){const u=max(0,j-1)*C,v=min(R,j+1)*C;for(let i=0;i<M;i++){const l=(j*C+(i+M-1)%M)*3,r=(j*C+(i+1)%M)*3,a=(u+i)*3,b=(v+i)*3,ax=o[r]-o[l],ay=o[r+1]-o[l+1],az=o[r+2]-o[l+2],bx=o[a]-o[b],by=o[a+1]-o[b+1],bz=o[a+2]-o[b+2];let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;const s=1/(sqrt(x*x+y*y+z*z)||1),k=(j*C+i)*3;n[k]=x*s;n[k+1]=y*s;n[k+2]=z*s}const k=j*C*3,e=k+M*3;n[e]=n[k];n[e+1]=n[k+1];n[e+2]=n[k+2]}};
    nrm();/* the pleats: every other column stands out a little, more towards the hem */for(let j=1;j<=R;j++)for(let i=0;i<M;i+=2){const k=(j*C+i)*3,s=.017*j/R;o[k]+=n[k]*s;o[k+1]+=n[k+1]*s;o[k+2]+=n[k+2]*s}for(let j=0;j<=R;j++){const k=j*C*3,e=k+M*3;o[e]=o[k];o[e+1]=o[k+1];o[e+2]=o[k+2]}nrm();A.needsUpdate=B.needsUpdate=true}
  drop(){scene.remove(this.m);this.g.dispose()}}
Skirt.t=V();Skirt.u=V();Skirt.w=V();Skirt.D=new THREE.Matrix4();
Man.skirt.visible=false;const flesh=new Flesh(Man.up,Man.root,Man.legs),skirt=new Skirt(mRobe);
