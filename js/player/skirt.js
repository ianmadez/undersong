'use strict';
/* ───────────── the robe below the belt, and the mantle over the shoulders ─────────────
   Real cloth, both of them: a tube of 16 points round, pinned at the waist or at the neck. It hangs by its own weight, lies on the thighs, swings with
   the stride and takes the wind, so bowing, sitting and tumbling all fold it the way cloth folds. The points are few; the
   mesh drawn from them is twice as fine, with a pleat pressed into every other column. `Flesh` is what cloth lies on:
   the torso (BODY in model.js) and both legs, in world space. It costs about 0.05 ms a figure. */
class Flesh{constructor(up,root,legs,arms,staff){this.arms=arms;this.staff=staff;/* the staff: 0 nowhere near, 1 in the hand, 2 on the back */this.on=this.ov=0;this.sc=[{a:V(),b:V(),r:.030},{a:V(),b:V(),r:.10}];this.ac=[0,1,2,3].map(i=>({a:V(),b:V(),r:i%2?.060:.070}));this.cloths=[];this.up=up;this.root=root;this.legs=legs;this.M=up.matrixWorld;this.I=new THREE.Matrix4;this.c=[0,1,2,3].map(i=>({a:V(),b:V(),r:i%2?.082:.108}))}
  set(){this.I.copy(this.M).invert();for(let i=0;i<2;i++){const l=this.legs[i],R=this.root.matrixWorld,A=this.c[i*2],B=this.c[i*2+1];A.a.copy(l.o).applyMatrix4(R);A.b.copy(l.B.position).applyMatrix4(R);B.a.copy(A.b);B.b.copy(l.h.position).applyMatrix4(R)}for(let i=0;i<2;i++){const l=this.arms[i],A=this.ac[i*2],B=this.ac[i*2+1];A.a.copy(l.o).applyMatrix4(this.M);A.b.copy(l.B.position).applyMatrix4(this.M);B.a.copy(A.b);B.b.copy(l.h.position).applyMatrix4(this.M)}
    const s=this.staff;this.on=0;if(s&&s.visible){const[c,e]=this.sc;c.a.copy(s.position).applyMatrix4(this.root.matrixWorld);c.b.set(0,1.85,0).applyQuaternion(s.quaternion).add(s.position).applyMatrix4(this.root.matrixWorld);e.a.copy(c.a);e.b.copy(c.b).sub(c.a).multiplyScalar(.07).add(c.a);this.on=Flesh.d.copy(c.a).applyMatrix4(this.I).distanceTo(BACK.p)<.06?2:1}this.ov=clamp(this.ov+(this.on===2?.07:-.07));return this}
  /* a scarf comes out at the neck on the near side of the staff on your back: it starts a little higher up, clear of the staff, and its first piece is led out over it */
  neck(a,w){if(!this.ov)return;const q=Flesh.q.copy(a).applyMatrix4(this.I),B=BACK,c=cos(B.z),n=sin(B.z),d=(q.x-B.p.x)*c+(q.y-B.p.y)*n,m=max(0,w+.062-d)*ss(0,1,this.ov);q.x+=c*m*.6;q.y+=n*m+m*c*.5;a.copy(q.applyMatrix4(this.M))}
  lead(p,w){if(this.on!==2)return false;const q=Flesh.q.copy(p).applyMatrix4(this.I),B=BACK,c=cos(B.z),n=sin(B.z),dx=q.x-B.p.x,dy=q.y-B.p.y,s=clamp(dy*c-dx*n,.94,1.12),k=ss(0,1,this.ov),d=w+.026;q.lerp(Flesh.g.set(B.p.x-n*s+c*d,B.p.y+c*s+n*d,B.p.z+s*sin(B.x)*c-.058),k);p.copy(q.applyMatrix4(this.M));return true}
  /* Cloth and the staff. In the hand it is a pole to go round. On the back it lies flat against the pack, thinner than the cloth is woven here, so it is a
     ridge: `side` 1 is cloth that lies over it, -1 cloth it holds down, 0 a coat tail that has to stay below it. `w` is how far either side the cloth reaches */
  staffOut(p,pad,side,w){if(!this.on)return false;if(this.on===1)return this.out(this.sc,p,pad);const q=Flesh.q.copy(p).applyMatrix4(this.I),B=BACK,c=cos(B.z),n=sin(B.z),dx=q.x-B.p.x,dy=q.y-B.p.y,s=dy*c-dx*n,sd=dx*c+dy*n;if(s<-.06||s>2.05)return false;
    const zs=B.p.z+s*sin(B.x)*c,r=s<.16?.10:s>1.78?.10:.021,W=r+w*(side>0?1.7:1),a=abs(sd);if(a>=W||q.z>zs+.24||q.z<zs-.34)return false;
    if(q.y>.62){const z=q.z-zs,l=hypot(sd,z),R=r+pad+.02;if(l>=R||l<1e-5)return false;const k=R/l-1;q.x+=sd*c*k;q.y+=sd*n*k;q.z+=z*k}
    else{const h=(r+pad)*(side>0?min(1,(W-a)/(W*.35)):1-(a/W)**2);if(side>0){if(q.z<=zs-h)return false;q.z=zs-h}else if(q.z>=zs+h)return false;else if(side<0)q.z=zs+h;else{const k=min(.05,W+sd)*(sd<0?1:.6);q.x-=c*k;q.y-=n*k;q.z=zs+h}}
    p.copy(q.applyMatrix4(this.M));return true}
  /* loose scarves lie on top of the robe and the mantle, wherever those have blown to */
  over(p,pad){let hit=false;for(const c of this.cloths)if(c.m.visible&&c.under(p,pad))hit=true;return hit}
  /* p is moved out of the legs, `pad` further than the skin */
  legsOut(p,pad){return this.out(this.c,p,pad)}
  out(list,p,pad){let hit=false;const d=Flesh.d,q=Flesh.q;for(const c of list){d.copy(c.b).sub(c.a);const u=clamp(q.copy(p).sub(c.a).dot(d)/(d.lengthSq()||1));q.sub(d.multiplyScalar(u));const l=q.length(),r=c.r+pad;if(l<r&&l>1e-5){p.addScaledVector(q,r/l-1);hit=true}}return hit}}
Flesh.d=V();Flesh.g=V();Flesh.q=V();
/* what the mantle lies on: chest and shoulders, a little fuller than they are, in the torso's space */
const CHEST=[[-.05,.21],[.2,.232],[.40,.238],[.49,.175],[.56,.108],[.64,.09]];
function chestOut(p,f,pad){const q=Flesh.t.copy(p).applyMatrix4(f.I),y=q.y;if(y<-.05||y>.64)return false;let i=1,hit=false;while(CHEST[i][0]<y)i++;const a=CHEST[i-1],b=CHEST[i],r=lerp(a[1],b[1],(y-a[0])/(b[0]-a[0]))+pad,rz=r*.90,d=hypot(q.x/r,q.z/rz);if(d<1){const k=1/max(d,.05);q.x*=k;q.z*=k;hit=true}
  /* the coil is strapped on over it */if(y>.10&&y<.54&&abs(q.x)<.19&&q.z<-.168){q.z=-.168;hit=true}if(hit)p.copy(q.applyMatrix4(f.M));return hit}
Flesh.t=V();
class Skirt{constructor(mat,top){this.top=!!top;const N=this.N=16,R=this.R=top?5:6,L=top?.092:.097;this.L=L;this.p=[...Array(N*(R+1))].map(()=>V());this.q=this.p.map(()=>V());this.home=[];this.w=[];const cut=[[.095,.575],[.168,.522],[.252,.468],[.296,.386],[.318,.297],[.332,.206]];
    for(let j=0;j<=R;j++){const r=top?cut[j][0]:lerp(.176,.292,Math.pow(j/R,.8)),y=top?cut[j][1]:.04-j*L;this.w.push(2*PI*r*.93/N);for(let i=0;i<N;i++){const a=i/N*2*PI;this.home.push(V(sin(a)*r,y,cos(a)*r*(top?.88:.84)))}}
    const M=N*2,ix=[],uv=[];for(let j=0;j<=R;j++)for(let i=0;i<=M;i++){uv.push(i/M*3,j*.3);if(j<R&&i<M){const a=j*(M+1)+i;ix.push(a,a+M+1,a+1,a+1,a+M+1,a+M+2)}}const g=this.g=new THREE.BufferGeometry;for(const k of['position','normal'])g.setAttribute(k,new THREE.BufferAttribute(new Float32Array((M+1)*(R+1)*3),3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(ix);this.m=mesh(g,mat);this.m.frustumCulled=false;scene.add(this.m);this.M0=new THREE.Matrix4;this.fresh=true;this.sd=rnd(9)}
  /* out of everything this piece of cloth lies on */
  lie(f,p){const s=f.staffOut(p,.012,-1,.10);if(!this.top)return f.legsOut(p,.03)||s;const a=chestOut(p,f,.012),b=f.out(f.ac,p,.022);if(b)chestOut(p,f,.012);return a||b||s}
  /* true if p was beneath this cloth, and it has been put on top */
  under(p,pad){const{N,R}=this,n=this.g.attributes.normal.array,C=N*2+1;let b=-1,bd=.05;for(let k=0;k<this.p.length;k++){const o=this.p[k],x=p.x-o.x,y=p.y-o.y,z=p.z-o.z,d=x*x+y*y+z*z;if(d<bd){bd=d;b=k}}if(b<0)return false;const o=this.p[b],q=(floor(b/N)*C+b%N*2)*3,h=(p.x-o.x)*n[q]+(p.y-o.y)*n[q+1]+(p.z-o.z)*n[q+2];if(h>=pad||h<-.16||h*h<bd*.12)return false;const e=pad-h;p.x+=n[q]*e;p.y+=n[q+1]*e;p.z+=n[q+2]*e;return true}
  /* ride: 0 on foot, 1 when the whole figure is carried along and only the wind of it should show */
  update(f,dt,t,gust,ride,blow){const{N,R,p,q,home,L,w}=this,T=Skirt.t,D=Skirt.D;if(dt<=0&&!this.fresh)return;
    T.setFromMatrixPosition(f.M);if(this.fresh||T.distanceTo(Skirt.u.setFromMatrixPosition(this.M0))>3&&!ride||!Number.isFinite(p[N].x)){this.fresh=false;for(let i=0;i<p.length;i++){p[i].copy(home[i]).applyMatrix4(f.M);q[i].copy(p[i])}}
    else{/* most of the body's own motion is taken along, and what is left over is the swing */D.copy(this.M0).invert().premultiply(f.M);const k=ride?1:this.top?.86:.72;for(let i=N;i<p.length;i++){T.copy(p[i]).applyMatrix4(D);p[i].lerp(T,k);const y=T.y;T.copy(q[i]).applyMatrix4(D);const y1=T.y;q[i].lerp(T,k);/* a drop lifts it, but does not turn it inside out */if(!ride){p[i].y=lerp(p[i].y,y,.65);q[i].y=lerp(q[i].y,y1,.65)}}}
    this.M0.copy(f.M);for(let i=0;i<N;i++)p[i].copy(home[i]).applyMatrix4(f.M);
    const W=Wind.at(t,Skirt.w),n=dt>.02?2:1,h=min(dt,.04)/n;
    for(let s=0;s<n;s++){for(let j=1;j<=R;j++)for(let i=0;i<N;i++){const k=j*N+i,P0=p[k],Q0=q[k],vx=(P0.x-Q0.x)*.93,vy=(P0.y-Q0.y)*.93,vz=(P0.z-Q0.z)*.93,g=gust*.34*(j/R)*(.75+.5*sin(t*5.3+i*.8+j*.5+this.sd));/* riding, a ripple runs down to the hem */const f0=blow?1+.30*FLAG*sin(t*12-j*1.1+i*.8+this.sd):1,f1=blow?.22*FLAG*sin(t*9.3-j*.9+i*1.3+this.sd*2):0;Q0.copy(P0);P0.x+=vx+(W.x*g+(blow?(blow.x*f0+blow.z*f1)*.16*j/R:0))*h*h;P0.y+=vy-9.8*h*h;P0.z+=vz+(W.z*g+(blow?(blow.z*f0-blow.x*f1)*.16*j/R:0))*h*h}
      const pull=(a,b,l,sf,wa)=>{const A=p[a],B=p[b],dx=B.x-A.x,dy=B.y-A.y,dz=B.z-A.z,d=sqrt(dx*dx+dy*dy+dz*dz)||1e-5,c=(d-l)/d*sf,ka=wa?0:c*.5,kb=wa?c:c*.5;A.x+=dx*ka;A.y+=dy*ka;A.z+=dz*ka;B.x-=dx*kb;B.y-=dy*kb;B.z-=dz*kb};
      for(let it=0;it<5;it++){for(let j=1;j<=R;j++)for(let i=0;i<N;i++){const k=j*N+i,r=j*N+(i+1)%N;pull(k-N,k,L,1,j===1);pull(k,r,w[j],.55);if(it%2){pull((j-1)*N+(i+1)%N,k,hypot(L,w[j]),.25,j===1)}}
        if(it%2===0)for(let k=N;k<p.length;k++)this.lie(f,p[k]);
        /* a leg in mid-stride must not leave cloth on the wrong side of it: every column keeps to its own side of the middle */if(it===1||it===3){const e=f.M.elements;for(let j=1;j<=R;j++){let cx=0,cy=0,cz=0;for(let i=0;i<N;i++){const o=p[j*N+i];cx+=o.x;cy+=o.y;cz+=o.z}cx/=N;cy/=N;cz/=N;const m=w[j]*N/6.28*.5;for(let i=0;i<N;i++){const o=p[j*N+i],H=home[i],l=this.top?.095:.176,a=H.x/l,b=H.z/l,ox=e[0]*a+e[8]*b,oy=e[1]*a+e[9]*b,oz=e[2]*a+e[10]*b,d=(o.x-cx)*ox+(o.y-cy)*oy+(o.z-cz)*oz;if(d<m){const u=(m-d)*.6;o.x+=ox*u;o.y+=oy*u;o.z+=oz*u}}}}}}
    for(let k=N;k<p.length;k++){const P0=p[k];/* under the coiled rope, not through it */T.copy(P0).applyMatrix4(f.I);if(!this.top&&T.y>-.24&&T.z<-.2&&abs(T.x)<.24){T.z=-.2;P0.copy(T.applyMatrix4(f.M))}if(this.lie(f,P0))q[k].lerp(P0,this.top?.5:.3);const g=groundH(P0.x,P0.z)+.015;if(!ride&&!P.rock&&P0.y<g)P0.y=g}
    this.draw()}
  draw(){const{N,R,p}=this,M=N*2,A=this.g.attributes.position,B=this.g.attributes.normal,o=A.array,n=B.array,C=M+1;
    for(let j=0;j<=R;j++)for(let i=0;i<N;i++){const b=p[j*N+i],c=p[j*N+(i+1)%N],a=p[j*N+(i+N-1)%N],d=p[j*N+(i+2)%N],k=(j*C+i*2)*3;o[k]=b.x;o[k+1]=b.y;o[k+2]=b.z;o[k+3]=(b.x+c.x)*.5625-(a.x+d.x)*.0625;o[k+4]=(b.y+c.y)*.5625-(a.y+d.y)*.0625;o[k+5]=(b.z+c.z)*.5625-(a.z+d.z)*.0625}
    const nrm=()=>{for(let j=0;j<=R;j++){const u=max(0,j-1)*C,v=min(R,j+1)*C;for(let i=0;i<M;i++){const l=(j*C+(i+M-1)%M)*3,r=(j*C+(i+1)%M)*3,a=(u+i)*3,b=(v+i)*3,ax=o[r]-o[l],ay=o[r+1]-o[l+1],az=o[r+2]-o[l+2],bx=o[a]-o[b],by=o[a+1]-o[b+1],bz=o[a+2]-o[b+2];let x=ay*bz-az*by,y=az*bx-ax*bz,z=ax*by-ay*bx;const s=1/(sqrt(x*x+y*y+z*z)||1),k=(j*C+i)*3;n[k]=x*s;n[k+1]=y*s;n[k+2]=z*s}const k=j*C*3,e=k+M*3;n[e]=n[k];n[e+1]=n[k+1];n[e+2]=n[k+2]}};
    nrm();/* the pleats: every other column stands out a little, more towards the hem */for(let j=1;j<=R;j++)for(let i=0;i<M;i+=2){const k=(j*C+i)*3,s=(this.top?.013:.017)*j/R;o[k]+=n[k]*s;o[k+1]+=n[k+1]*s;o[k+2]+=n[k+2]*s}for(let j=0;j<=R;j++){const k=j*C*3,e=k+M*3;o[e]=o[k];o[e+1]=o[k+1];o[e+2]=o[k+2]}nrm();A.needsUpdate=B.needsUpdate=true}
  drop(){scene.remove(this.m);this.g.dispose()}}
Skirt.t=V();Skirt.u=V();Skirt.w=V();Skirt.D=new THREE.Matrix4();
Man.skirt.visible=Man.mantle.visible=false;const flesh=new Flesh(Man.up,Man.root,Man.legs,Man.arms,Man.staff),skirt=new Skirt(mRobe),cowl=new Skirt(mWrap,true);flesh.cloths.push(skirt,cowl);
