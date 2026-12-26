'use strict';
/* ───────────── reef mountains with caves through them ─────────────
   Each mountain is a density field: rock where D > 0. A terraced height profile gives the outside, then
   winding tubes are punched through it with a few summed sine waves, side to side, so every cave has
   at least two ways out. Where the tubes cross there is a chamber with a shaft open to the sky.
   Heights are measured from the dune surface. The caves do not start on the sand: their floor is rock, at
   fl(x,z), so every mouth is a doorway a few metres up that takes the lift coil to reach. Canyons (VALLEY)
   are the opposite: open to the sky with real sand underfoot, and a raised ring tunnel through the walls. */
const Rock=(()=>{const CLEAR=.46/* how near your middle comes to a wall */,BODY2=[.95,1.7],BODY4=[.95,1.7,.3,2.05];
  const C=2.4,E=172,NX=ceil(E*2/C)+1,H0=-8,/* tall enough for the highest summit, or its top is cut open */NY=76,NV=5,VALLEY=3,ARCH=4,DOMES=5,vars=[],live=[];
  /* eight mouths, one per compass point, joined by five winding chords and a loop that cuts through all of
     them. Because they overlap, any mouth leads to any other, and usually by more than one way. */
  const CH=[[5,1],[2,6],[2,7],[4,0],[3,6]];/* SW-NE, N-S, N-SE, W-E, NW-S */
  const tunnels=q=>{const M=[...Array(8)].map((_,i)=>i*PI/4+(h3(q,i,1)-.5)*.35),n=110,out=CH.map(([i,j],k)=>{const p1=h3(q,k,3)*6.28,p2=h3(q,k,4)*6.28,L=E*1.05,ax=cos(M[i])*L,az=sin(M[i])*L,bx=cos(M[j])*L,bz=sin(M[j])*L,l=hypot(bx-ax,bz-az),nx=-(bz-az)/l,nz=(bx-ax)/l,pts=[];
      for(let c=0;c<=n;c++){const t=c/n,env=ss(0,.22,t)*(1-ss(.78,1,t)),w=env*(24*sin(t*8+p1)+10*sin(t*18+p2));pts.push([lerp(ax,bx,t)+nx*w,lerp(az,bz,t)+nz*w,6.5+1.5*sin(t*21+p1)+1.1*sin(t*47+p2)])}return pts});
    const p=h3(q,9,1)*6.28,loop=[];for(let c=0;c<=n;c++){const t=c/n*2*PI,r=72+13*sin(t*3+p)+6*sin(t*5+p*2);loop.push([cos(t)*r,sin(t)*r,6.1+1.5*sin(t*4+p)])}out.push(loop);return out};
  /* canyons: two winding cuts open to the sky, crossing in a basin, and one ring tunnel through the walls.
     Rock arches (AR) bridge them here and there */
  const canyons=q=>{const T=[[4,0],[6,1]].map(([i,j],k)=>{const L=E*1.05,A=i*PI/4+.15,B=j*PI/4-.1,ax=cos(A)*L,az=sin(A)*L,bx=cos(B)*L,bz=sin(B)*L,l=hypot(bx-ax,bz-az),nx=-(bz-az)/l,nz=(bx-ax)/l,pts=[],n=110;for(let c=0;c<=n;c++){const t=c/n,env=ss(0,.2,t)*(1-ss(.8,1,t)),w=env*(34*sin(t*7.5+k*2+1)+9*sin(t*19+k));pts.push([lerp(ax,bx,t)+nx*w,lerp(az,bz,t)+nz*w,9.5+3*sin(t*13+k)+1.5*sin(t*31)])}pts.open=true;return pts}),r=[];for(let c=0;c<=110;c++){const t=c/110*2*PI,R=84+10*sin(t*3+1);r.push([cos(t)*R,sin(t)*R,5.8+sin(t*5)])}T.push(r);return T};
  const arches=T=>[[0,27],[0,83],[1,30],[1,72]].map(([k,i])=>{const a=T[k][i],b=T[k][i+1],l=hypot(b[0]-a[0],b[1]-a[1]);return[a[0],a[1],(b[0]-a[0])/l,(b[1]-a[1])/l,20+(i%3)*4]});
  const fl=(q,x,z)=>q===VALLEY?4.2:2.9+5.4*ss(0,.75,1-hypot(x,z)/128)+1.6*(n3(x*.03+q*5,2,z*.03)-.5);
  /* ARCH: a span rising out of the sand and thickening into a buttress, with a low wide opening under it. The
     back climbs at about 25 degrees, so you can walk up it and over the top */
  const archD=(x,h,z)=>{if(abs(z)>72||abs(x)>158)return-8;const n=fbm(x*.03,h*.03,z*.03+2)-.5,n2=fbm(x*.011+5,h*.012,z*.011)-.5,t=clamp((x+104)/190),ft=ss(.04,.30,t),top=(x<86?84*lerp(t,Math.pow(t,.78),ft)-5*ft-1.5:77-(x-86)*(x-86)*.018-(x-86)*.35)+n*lerp(2,9,ft),zc=9*sin(x*.021),flute=1.6*sin(atan2(z-zc,x-90)*17+n*7)*ss(35,70,x),b=lerp(13,36,ss(18,82,x))+n*12+n2*22*ss(20,60,x)-h*.09+flute-abs(z-zc),a=(top-h)*.88,r=lerp(1.5,10,ft),c=a<r&&b<r?r-hypot(r-a,r-b):min(a,b),u=(x+2)/54,o=(hypot(u,max(0,h)/(31+9*u))-1)*30-abs(z-zc)*.22+n*6;return clamp(min(c,o)+.8*sin(h*.75+n*9),-8,8)};
  /* DOMES: whale-backed slickrock. Voronoi cells give each mound; the seams between them are saddles, or
     crevices down to the sand. The outer slopes are gentle enough to walk up */
  const domeH=(x,z)=>{const G1=44,cx=floor(x/G1),cz=floor(z/G1);let f1=1e9,f2=1e9,a=null,b=null;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const X=cx+i,Z=cz+j,d=hypot((X+.5+(h3(X,Z,41)-.5)*.75)*G1-x,(Z+.5+(h3(X,Z,42)-.5)*.75)*G1-z);if(d<f1){f2=f1;b=a;f1=d;a=[X,Z]}else if(d<f2){f2=d;b=[X,Z]}}
    const r=hypot(x,z),q=132+(fbm(x*.012+3,z*.012,6)-.5)*50-r;if(q<=0)return-20;const T=c=>17+17*h3(c[0],c[1],43),e=(f2-f1)*.5,deep=h3(a[0]+b[0],a[1]+b[1],44)<.5,w=deep?2.1:0,p=e<w?0:sqrt(1-(1-min(1,(e-w)/17))**2),top=T(a),lo=deep?0:(top+T(b))*.29;let h=deep&&e<w?-14:lerp(lo,top,p)+1.5*(fbm(x*.03,z*.03,1)-.5);const s=q*.37,k=clamp(.5+.5*(s-h)/7);/* the outer mounds run together into ramps, so there is a way up from every side */const rim=ss(84,108,r);if(rim>0)h=lerp(h,lerp((top+T(b))*.36,top,ss(0,20,e))+1.5*(fbm(x*.03,z*.03,1)-.5),rim);const k2=clamp(.5+.5*(s-h)/7);void k;return lerp(s,h,k2)-7*k2*(1-k2)*.5};
  /* where skylode grows: walk sideways from a tunnel's middle until the wall */
  const seats=(q,T,at0)=>{const o=[];if(q>=ARCH){/* on the tops, where they catch the light */for(const[x,z]of q===ARCH?[[52,2],[84,6],[-20,5]]:[...Array(9)].map((_,i)=>[cos(i*2.4)*(18+i*9),sin(i*2.4)*(18+i*9)])){let h=140;while(h>0&&at0(x,h,z)<0)h-=.2;if(h>6)o.push([x,z,h])}}if(T.length)for(let n=0;n<60&&o.length<15;n++){const k=floor(h3(q,n,21)*T.length),F=T[k].open?()=>0:(x,z)=>fl(q,x,z),at=(x,h,z)=>at0(x,h+F(x,z),z),i=10+floor(h3(q,n,22)*90),a=T[k][i],b=T[k][i+1],l=hypot(b[0]-a[0],b[1]-a[1])||1,s=h3(q,n,23)<.5?1:-1,nx=-(b[1]-a[1])/l*s,nz=(b[0]-a[0])/l*s;for(let r=1;r<26;r+=.4){const x=a[0]+nx*r,z=a[1]+nz*r;if(at(x,.8,z)>-1.15){const X=x-nx*.5,Z=z-nz*.5;if(at(X,.8,Z)<-.8&&hypot(X,Z)<118&&o.every(p=>hypot(p[0]-X,p[1]-Z)>17)){let h=F(X,Z)+2;while(h>0&&at0(X,h,Z)<0)h-=.1;o.push([X,Z,max(0,h)])}break}}}
    /* and out on the ledges, for those who climb: flat for a stride all round, with a wall at their back and nothing but sky above. They come
       last, so the ones inside keep their numbers and what you have picked stays picked */
    if(q<VALLEY){const L=[];for(let n=0;n<420&&L.length<6;n++){const a=h3(q,n,51)*6.283,r=30+96*h3(q,n,52),x=cos(a)*r,z=sin(a)*r;let h=112;while(h>17&&at0(x,h,z)<0)h-=1;if(h<=17||h>=111)continue;while(at0(x,h,z)>0)h+=.1;const y=(X,Z)=>{let c=h+2;while(c>h-2.5&&at0(X,c,Z)<0)c-=.12;return c};let flat=0,wall=0;for(let i=0;i<8;i++){const c=cos(i*PI/4),s=sin(i*PI/4);flat=max(flat,abs(y(x+c*1.7,z+s*1.7)-h));for(let t=3;t<8;t+=1)if(at0(x+c*t,h+2.5,z+s*t)>0){wall=1;break}}if(flat<.85&&wall&&L.every(p=>hypot(p[0]-x,p[1]-z)>34))L.push([x,z,h])}o.push(...L)}return o};
  /* how far out the stone really comes near the ground. Some mountains put out roots well past the rest of them */
  const reach=at=>{let R=0;for(let a=0;a<360;a++){const c=cos(a*PI/180),s=sin(a*PI/180);for(let r=E-4;r>R;r-=1)if(at(c*r,.5,s*r)>-.5||at(c*r,4,s*r)>-.5||at(c*r,12,s*r)>-.5){R=r;break}}return R};
  /* openings to the sky, dropped onto the tunnels themselves */
  const shafts=(q,T)=>{const o=[];for(const[k,i]of[[0,40],[0,72],[1,33],[2,62],[3,30],[3,78],[5,18],[5,74]]){const p=T[k][i+floor(h3(q,k,i)*7)-3];if(o.every(s=>hypot(s[0]-p[0],s[1]-p[1])>22))o.push([p[0],p[1],3.6+1.8*h3(q,i,k)])}return o};
  function build(q){let D=new Float32Array(NX*NX*NY),DK=1;const dry=q>=VALLEY,T=q===ARCH?[]:q===DOMES?[Object.assign(canyons(1)[1].map(p=>[p[0],p[1],p[2]*.7]),{open:true})]:dry?canyons(q):tunnels(q),SH=dry?[]:shafts(q,T),AR=q===VALLEY?arches(T):[],id=(i,j,k)=>(k*NX+j)*NX+i;
    for(let j=0;j<NX;j++)for(let i=0;i<NX;i++){const x=i*C-E,z=j*C-E,r=hypot(x,z)||.01,cx=x/r,cz=z/r,edge=128+(fbm(cx*1.7+q*9+5,cz*1.7+5,q)-.5)*76,s=(edge-r)/edge;
      let H=-20;if(q===ARCH);else if(q===DOMES)H=domeH(x,z);else if(s>0&&dry){const rg=fbm(x*.02+3,z*.02,8);H=26*ss(0,.05,s)+58*ss(.03,.4,s)*(.55+.8*rg);const t=H/11,f0=floor(t);H=lerp(H,(f0+ss(.25,.7,t-f0))*11,.75)}else if(s>0){const rg=1-abs(fbm(x*.017+q*7,z*.017,3+q)*2-1);H=30*ss(0,.06,s)+112*ss(.04,.72,s)*(.32+.85*rg*rg);const t=H/15,f0=floor(t);H=lerp(H,(f0+ss(.3,.75,t-f0))*15,.65)}
      const near=T.map(pts=>{let b=1e9,o=null;for(const p of pts){const d=hypot(x-p[0],z-p[1]),e=d-p[2];if(e<b){b=e;o=[d,p[2]]}}return[o[0],o[1],pts.open]});const F=fl(q,x,z);let sky=99;for(const p of SH)sky=min(sky,hypot(x-p[0],z-p[1])-p[2]);
      for(let k=0;k<NY;k++){const h=H0+k*C;let d=q===ARCH?archD(x,h,z):clamp((H-h)*(q===DOMES?.75:.5),-8,8);if(d>-3.5&&d<7&&(s>-.05||q===ARCH))d+=(fbm(x*.075+q,h*.13,z*.075)-.5)*(q===DOMES?1:q===ARCH?2.6:6.5);
        if(d>-1){let c=99;for(const[dd,rr,op]of near){if(op){let e=dd-rr-max(0,h)*.13-1.6*floor(max(0,h)/11);for(const[ax,az,tx,tz,ah]of AR){const al=abs((x-ax)*tx+(z-az)*tz),ac=abs((x-ax)*tz-(z-az)*tx);if(ac<34)e=max(e,min(5.5-al,5-abs(h-ah+ac*ac*.022)))}c=min(c,e);continue}const cy=rr*.35;const y=h-F;c=min(c,max(y<cy?dd-rr:hypot(dd,(y-cy)*.92)-rr,-y))}if(h>F)c=min(c,sky-max(0,F+6-h)*.25);if(c<4)c+=(n3(x*.21+q*3,h*.24,z*.21)-.5)*2.0*ss(F-.5,F+3,h);d=min(d,c)}
        D[id(i,j,k)]=d}}
    const at=(x,h,z)=>{const a=(x+E)/C,b=(z+E)/C,c=(h-H0)/C;if(a<0||b<0||a>=NX-1||b>=NX-1||c>=NY-1)return-8;const k=max(0,floor(c)),i=floor(a),j=floor(b),u=a-i,v=b-j,w=clamp(c-k),n=id(i,j,k),L=NX*NX;
      const f=o=>lerp(lerp(D[o],D[o+1],u),lerp(D[o+NX],D[o+NX+1],u),v);return lerp(f(n),f(n+L),w)*DK};
    /* how much sky a point can see: 0 deep inside, 1 in the open */
    const dirs=[[0,1,0]];for(let i=0;i<8;i++)dirs.push([cos(i*PI/4)*.8,i%2?.6:.22,sin(i*PI/4)*.8]);
    const open=(x,h,z)=>{let n=0;for(const[a,b,c]of dirs){let hit=0;for(const t of[4,8,13,20,30,44])if(at(x+a*t,h+b*t,z+c*t)>0){hit=1;break}n+=1-hit}return n/dirs.length};
    /* surface nets: one vertex per crossed cell, placed at the mean of its edge crossings */
    /* split every edge whose middle floats off the stone or cuts into it, and set the new corner on the surface */
    const split=(pos,nor,ao,po,ix)=>{const q=.35,M=new Map(),n0=pos.length/3,mid=(a,b)=>{const key=a<b?a*n0+b:b*n0+a;let v=M.get(key);if(v!==undefined)return v;let X=(pos[a*3]+pos[b*3])/2,Y=(pos[a*3+1]+pos[b*3+1])/2,Z=(pos[a*3+2]+pos[b*3+2])/2,far=0,gx=0,gy=0,gz=0;const x0=X,y0=Y,z0=Z;
        for(let t=0;t<3;t++){const d=at(X,Y,Z);if(!t&&abs(d)<.03)break;gx=(at(X+q,Y,Z)-at(X-q,Y,Z))/(2*q);gy=(at(X,Y+q,Z)-at(X,Y-q,Z))/(2*q);gz=(at(X,Y,Z+q)-at(X,Y,Z-q))/(2*q);const l=max(.12,gx*gx+gy*gy+gz*gz);if(!t&&abs(d)/sqrt(l)<.10)break;const m=clamp(-d/l,-1.2,1.2);X=clamp(X+gx*m,x0-.9,x0+.9);Y=clamp(Y+gy*m,y0-.9,y0+.9);Z=clamp(Z+gz*m,z0-.9,z0+.9);far=1}
        if(!far){M.set(key,-1);return-1}v=pos.length/3;pos.push(X,Y,Z);const e=1.1;let a1=at(X-e,Y,Z)-at(X+e,Y,Z),b1=at(X,Y-e,Z)-at(X,Y+e,Z),c1=at(X,Y,Z-e)-at(X,Y,Z+e);const l=hypot(a1,b1,c1)||1;nor.push(a1/l,b1/l,c1/l);ao.push((ao[a]+ao[b])/2);po.push(po[a]<-.5?-1:(po[a]+po[b])/2);M.set(key,v);return v},o=[];
      for(let i=0;i<ix.length;i+=3){const a=ix[i],b=ix[i+1],c=ix[i+2],p=mid(a,b),r=mid(b,c),s=mid(c,a),n=(p>=0)+(r>=0)+(s>=0);if(!n)o.push(a,b,c);else if(n===3)o.push(a,p,s,p,b,r,s,r,c,p,r,s);
        else{/* turn it so the odd edge out comes first */let A=a,B=b,C1=c,u=p,v=r,w=s;while(n===1?u<0:u>=0){[A,B,C1]=[B,C1,A];[u,v,w]=[v,w,u]}if(n===1)o.push(A,u,C1,u,B,C1);else o.push(A,B,v,A,v,w,w,v,C1)}}return o};
    const net=S=>{const map=new Map(),pos=[],nor=[],ao=[],po=[];let ix=[];const n1=floor((NX-1)/S),n2=floor((NY-1)/S),val=(i,j,k)=>D[id(i*S,j*S,k*S)];
      const V8=[[0,0,0],[1,0,0],[0,1,0],[1,1,0],[0,0,1],[1,0,1],[0,1,1],[1,1,1]],ED=[[0,1],[2,3],[4,5],[6,7],[0,2],[1,3],[4,6],[5,7],[0,4],[1,5],[2,6],[3,7]];
      const vert=(i,j,k)=>{const key=(k*n1+j)*n1+i;let v=map.get(key);if(v!==undefined)return v;const g=V8.map(o=>val(i+o[0],j+o[1],k+o[2]));let x=0,y=0,z=0,n=0;for(const[a,b]of ED){if(g[a]>0===g[b]>0)continue;const t=g[a]/(g[a]-g[b]),A=V8[a],B=V8[b];x+=lerp(A[0],B[0],t);z+=lerp(A[1],B[1],t);y+=lerp(A[2],B[2],t);n++}
        n=n||1;let X=(i+x/n)*S*C-E,Z=(j+z/n)*S*C-E,Y=(k+y/n)*S*C+H0;const e=1.6;/* the detailed mesh is pulled onto the very surface you collide with */if(S===1){const x0=X,y0=Y,z0=Z,q=.35;for(let t=0;t<4;t++){const d=at(X,Y,Z);if(abs(d)<.02)break;const gx=(at(X+q,Y,Z)-at(X-q,Y,Z))/(2*q),gy=(at(X,Y+q,Z)-at(X,Y-q,Z))/(2*q),gz=(at(X,Y,Z+q)-at(X,Y,Z-q))/(2*q),l=max(.12,gx*gx+gy*gy+gz*gz),m=clamp(-d/l,-1.2,1.2);X=clamp(X+gx*m,x0-.9,x0+.9);Y=clamp(Y+gy*m,y0-.9,y0+.9);Z=clamp(Z+gz*m,z0-.9,z0+.9)}}let a=at(X-e,Y,Z)-at(X+e,Y,Z),b=at(X,Y-e,Z)-at(X,Y+e,Z),c=at(X,Y,Z-e)-at(X,Y,Z+e);const l=hypot(a,b,c)||1;a/=l;b/=l;c/=l;
        map.set(key,v=pos.length/3);pos.push(X,Y,Z);nor.push(a,b,c);ao.push(open(X+a*2.5,Y+b*2.5,Z+c*2.5));{let g=0;for(const p of SH)g=max(g,exp(-((X-p[0])**2+(Z-p[1])**2)/(p[2]*p[2]*1.4)));po.push(q===DOMES?-1:g*ss(.3,.8,b)*ss(16,11,Y))}return v};
      const quad=(a,b,c,d,f)=>f?ix.push(a,b,c,a,c,d):ix.push(a,c,b,a,d,c);
      for(let k=1;k<n2;k++)for(let j=1;j<n1;j++)for(let i=1;i<n1;i++){const s=val(i,j,k)>0;
        if(s!==val(i+1,j,k)>0&&i<n1-1)quad(vert(i,j-1,k-1),vert(i,j,k-1),vert(i,j,k),vert(i,j-1,k),!s);
        if(s!==val(i,j+1,k)>0&&j<n1-1)quad(vert(i-1,j,k-1),vert(i,j,k-1),vert(i,j,k),vert(i-1,j,k),s);
        if(s!==val(i,j,k+1)>0&&k<n2-1)quad(vert(i-1,j-1,k),vert(i,j-1,k),vert(i,j,k),vert(i-1,j,k),!s)}
      if(S===1)ix=split(pos,nor,ao,po,ix);
      return{pos:new Float32Array(pos),nor:new THREE.Float32BufferAttribute(nor,3),ao:new THREE.Float32BufferAttribute(ao,1),po:new THREE.Float32BufferAttribute(po,1),ix:new THREE.Uint32BufferAttribute(ix,1)}};
    const cov=new Uint8Array(NX*NX),cl=new Uint8Array(NX*NX*2);for(let j=0;j<NX;j++)for(let i=0;i<NX;i++){const n=j*NX+i,x=i*C-E,z=j*C-E;cov[n]=255*(1-open(x,dry?1.3:fl(q,x,z)+1.5,z));let g=0;for(const p of SH)g=max(g,exp(-((x-p[0])**2+(z-p[1])**2)/(p[2]*p[2]*1.5)));cl[n*2]=cov[n];cl[n*2+1]=255*g}
    const tex=new THREE.DataTexture(cl,NX,NX,THREE.RGFormat,THREE.UnsignedByteType);tex.minFilter=tex.magFilter=THREE.LinearFilter;tex.unpackAlignment=1;tex.needsUpdate=true;
    const out={at,tex,cov,SH,CR:seats(q,T,at),far:reach(at),F:(x,z)=>fl(q,x,z),hi:net(1),lo:net(3),T};/* half the memory, for good: 16 bits is a fifth of a millimetre here */{const S=new Int16Array(D.length);for(let i=0;i<S.length;i++)S[i]=clamp(D[i],-8,8)*4095;D=S;DK=1/4095}return out}
  for(let q=0;q<=NV;q++)vars.push(build(q));
  const mat=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.92,metalness:0});
  mat.onBeforeCompile=s=>{Object.assign(s.uniforms,U);wideBias(s);s.fragmentShader=LAMPU+s.fragmentShader.replace('#include <lights_fragment_end>','#include <lights_fragment_end>'+LAMPL);/* a wall nearly edge-on to the sun gets none: shadow maps cannot resolve it and break into blocks */s.fragmentShader=s.fragmentShader.replace('? getShadow( directionalShadowMap','? smoothstep(.03,.26,dot(normalize(vWn),SUN))*getShadow( directionalShadowMap');
    s.vertexShader='attribute float aO,aP;varying float vO,vPl;varying vec3 vWp,vWn;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=aO;vPl=aP;vWp=(modelMatrix*vec4(position,1.)).xyz;vWn=mat3(modelMatrix)*normal;');
    s.fragmentShader='varying float vO,vPl;varying vec3 vWp,vWn;uniform float uT,uNight;uniform vec3 uBeam;uniform sampler2D uFS;uniform mat4 uFM;uniform vec2 uDC;\n'+NOISE+s.fragmentShader
     .replace('#include <color_fragment>',`
      vec3 wn=normalize(vWn),aw=abs(wn);vec2 rp=aw.y>.65?vWp.xz:(aw.x>aw.z?vWp.zy:vWp.xy);float px=length(fwidth(vWp));
      float ly=vWp.y+3.*vn(vWp.xz*.035)+.8*vn(rp*.35),b1=vn(vec2(ly*.23,3.)),b2=vn(vec2(ly*1.3,9.)),g=vn(rp*.9)*.42+vn(mat2(.8,.6,-.6,.8)*rp*2.9)*.25+vn(mat2(.45,.89,-.89,.45)*rp*7.7)*.19+vn(mat2(.95,-.31,.31,.95)*rp*19.)*.14;
      /* and finer still when your face is against it */float n1=1.-smoothstep(.004,.02,px),n2=1.-smoothstep(.0015,.008,px);g+=n1*(vn(mat2(.8,.6,-.6,.8)*rp*43.)-.5)*.13+n2*(vn(mat2(.45,.89,-.89,.45)*rp*97.)-.5)*.09;
      vec3 c=mix(vec3(.17,.075,.06),vec3(.42,.20,.12),b1);c=mix(c,vec3(.50,.33,.24),smoothstep(.68,.9,b2)*.5);c=mix(c,vec3(.10,.07,.085),smoothstep(.62,.85,vn(vec2(ly*.11,21.)))*.7);
      c*=.62+.7*g;c=mix(c,vec3(.52,.23,.11)*(.8+.3*g),smoothstep(.62,.9,wn.y+(g-.5)*.3)*vO);
      /* domes: pale, smooth, water-streaked */if(vPl<-.5){float dk=vn(vec2(rp.x*.35+rp.y*.12,rp.y*.05));c=mix(c,mix(vec3(.40,.215,.125),vec3(.60,.38,.25),g)*(.78+.3*dk),.82*smoothstep(.25,.7,wn.y));}
      float ao=mix(.62,1.,vO);diffuseColor.rgb=c*ao;
      float rh=(vPl<-.5?vn(rp*.28)*.7+g*.12:b2*.7+g*.45+vn(rp*.28)*.8)*(1.-smoothstep(.25,1.6,px));
      /* salt crystals: a loose scatter of faint points, thicker in some beds than others */
      vec2 sc=rp*2.4,si=floor(sc);float sh=hs(si);vec2 sp=fract(sc)-.5-(vec2(hs(si+7.),hs(si+13.))-.5)*.6;
      float vein=step(.80,sh)*smoothstep(.16*sh,.02,length(sp))*smoothstep(.5,.75,vn(vec2(ly*.4,rp.x*.05)))*(1.-smoothstep(.25,.6,vO))*(1.-smoothstep(.12,.5,px));`)
     .replace('#include <normal_fragment_maps>',`{vec3 vp=-vViewPosition,sx=dFdx(vp),sy=dFdy(vp),r1=cross(sy,normal),r2=cross(normal,sx);float dt=dot(sx,r1);vec2 dr=vec2(dFdx(rh),dFdy(rh));dr*=step(max(abs(dr.x),abs(dr.y)),px*2.5+.01);/* where the texture changes plane the height jumps: skip that pixel */normal=normalize(abs(dt)*normal-sign(dt)*(dr.x*r1+dr.y*r2)*.55);}`)
     .replace('#include <emissivemap_fragment>','totalEmissiveRadiance+=vec3(.95,.70,.46)*vein*(.5+.3*sin(uT*.8+hs(floor(rp*2.4))*40.))+c*vec3(.30,.20,.17)*(1.-vO)*.75*(1.-.55*uNight)+c*uBeam*max(vPl,0.)*1.9;')
     .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      {vec3 q=(uFM*vec4(vWp+wn*1.2,1.)).xyz;vec2 e=abs(q.xy-.5);float m=max(e.x,e.y);if(m<.499){float s=0.;for(int i=0;i<4;i++)s+=step(q.z-.0012,texture2D(uFS,q.xy+(vec2(float(i&1),float(i>>1))-.5)*.0009).r);
        reflectedLight.directDiffuse*=mix(1.,mix(s*.25,1.,smoothstep(.44,.498,m)),smoothstep(14.,21.,distance(vWp.xz,uDC)));}else reflectedLight.directDiffuse*=smoothstep(.1,.5,vO);}`)};
  /* draping a mesh on the dunes is slow for the detailed ones, so `ms` lets it stop and carry on next frame */
  const drape=(m,L,J,ms=1e9)=>{const p=J.p??=L.pos.slice(),t0=performance.now();let i=J.i||0;for(;i<p.length;i+=3){if(i%600===0&&performance.now()-t0>ms){J.i=i;return false}const x=p[i],z=p[i+2],h=p[i+1];const X=x*m.k,Z=z*m.k;p[i]=X;p[i+2]=Z;p[i+1]=h*m.k+lerp(dune(m.x+X*m.c+Z*m.s,m.z-X*m.s+Z*m.c),m.y,ss(40,140,h))}return true};
  const geo=(m,L,J={})=>{if(!J.p)drape(m,L,J);const g=new THREE.BufferGeometry(),p=J.p;
    g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('normal',L.nor);g.setAttribute('aO',L.ao);g.setAttribute('aP',L.po);g.setIndex(L.ix);g.computeBoundingSphere();const o=mesh(g,mat);o.castShadow=true;return o};
  /* volumetric light: a soft column under every opening, with dust turning slowly inside it */
  const beamMat=new THREE.ShaderMaterial({transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,uniforms:{uT:U.uT,uBeam:U.uBeam},
    vertexShader:'varying vec3 vP;varying float vE,vD;void main(){vP=(modelMatrix*vec4(position,1.)).xyz;vec4 m=modelViewMatrix*vec4(position,1.);vD=-m.z;vE=abs(dot(normalize(normalMatrix*normal),normalize(m.xyz)));vP.y=position.y;gl_Position=projectionMatrix*m;}',
    fragmentShader:NOISE+`varying vec3 vP;varying float vE,vD;uniform float uT;uniform vec3 uBeam;void main(){float h=vP.y/38.;
      float st=vn(vec2(vP.x*.9+vP.z*.7,vP.y*.05+uT*.05))*.6+vn(vec2(vP.x*2.6-vP.z*1.9,vP.y*.16-uT*.12))*.4;
      vec2 mc=vec2(vP.x*7.+vP.z*6.+sin(uT*.3+vP.y*.4)*.6,vP.y*7.+uT*.6);float mote=step(.985,hs(floor(mc)))*smoothstep(.22,.05,length(fract(mc)-.5))*smoothstep(3.,8.,vD)*(1.-smoothstep(12.,26.,vD));
      float a=pow(clamp(vE,0.,1.),2.4)*(1.-smoothstep(.55,1.,h))*smoothstep(-.02,.06,h)*(.35+.9*st)*smoothstep(1.,7.,vD)*(1.-smoothstep(90.,150.,vD));
      gl_FragColor=vec4(uBeam*a*(.17+mote*.5),1.);}`});
  /* they lean the way the sun comes in */
  const beamGeo=new THREE.CylinderGeometry(1,1.75,38,36,1,true);beamGeo.translate(0,19,0);
  const loc=(m,x,z)=>[((x-m.x)*m.c-(z-m.z)*m.s)/m.k,((x-m.x)*m.s+(z-m.z)*m.c)/m.k];/* k is the mountain's size */
  const o={live,mat,R:140,vars,E,
    VALLEY,ARCH,DOMES,add(x,z,a,q,k=1){const dry=q>=VALLEY,m={k,x,z,y:dune(x,z),c:cos(a),s:sin(a),v:vars[q],g:new THREE.Group,rm:max(q===ARCH?122:142,vars[q].far+2)*k,near:dry?130*k:142*k+33,type:['massif','massif','massif','valley','arch','domes'][q],r:0};m.g.position.set(x,0,z);m.g.rotation.y=a;m.lo=geo(m,m.v.lo);m.g.add(m.lo);m.beam=new THREE.Group;for(const p of m.v.SH){const b=new THREE.Mesh(beamGeo,beamMat);b.position.set(p[0]*k,dune(x+(p[0]*m.c+p[1]*m.s)*k,z+(p[1]*m.c-p[0]*m.s)*k)+m.v.F(p[0],p[1])*k,p[1]*k);b.scale.set(p[2]*k,k,p[2]*k);b.rotation.set(SUN.z*.16,-a,-SUN.x*.16,'YXZ');b.renderOrder=95;m.beam.add(b)}m.beam.visible=false;m.g.add(m.beam);live.push(m);return m},
    drop(m){live.splice(live.indexOf(m),1);m.lo.geometry.dispose();m.hi?.geometry.dispose()},
    /* full detail only for a mountain you are close to; also hands the nearest one's cave map to the sand */
    update(p){let b=null,bd=1e9,built=G.state==='mount';/* at most one detailed mesh per frame, none mid-climb */for(const m of live){const d=hypot(m.x-p.x,m.z-p.z);if(d/m.k<bd){bd=d/m.k;b=m}m.beam.visible=d<330;if(m.beam.visible)for(const b of m.beam.children){b.rotation.x=SUN.z*.16;b.rotation.z=-SUN.x*.16}if(m.lodes)for(const l of m.lodes)l.o.visible=d<360&&l.st>0;if(d<m.rm+(G.state==='ride'?420:290)&&!m.hi&&!built){built=true;m.job??={};if(drape(m,m.v.hi,m.job,2.5)){m.hi=geo(m,m.v.hi,m.job);m.job=null;m.g.add(m.hi)}}if(m.hi){if(d>m.rm+480){m.g.remove(m.hi);m.hi.geometry.dispose();m.hi=null}else m.hi.visible=d<m.rm+320}m.lo.visible=!(m.hi&&m.hi.visible)}
      if(b){U.uCv.value=b.v.tex;U.uCvM.value.set(b.x,b.z,b.c/b.k,b.s/b.k)}},
    /* density at a height h above the sand. More than 0 is solid */
    d(x,h,z){let r=-8;for(const m of live)if(abs(x-m.x)<250*m.k&&abs(z-m.z)<250*m.k){const[a,b]=loc(m,x,z);r=max(r,m.v.at(a,h/m.k,b)*m.k)}if(Spire.live.length&&r<8)r=max(r,Spire.d(x,h,z));return max(r,Crescida.d(x,h,z))},
    cover(x,z){for(const m of live){const[a,b]=loc(m,x,z),i=Math.round((a+E)/C),j=Math.round((b+E)/C);if(i>=0&&j>=0&&i<NX&&j<NX)return m.v.cov[j*NX+i]/255}return 0},
    /* The passage through the stone you are nearest to: which way it runs [dx,dz], how far you are from its middle in parts of its own
       width, which one it is, and [ex,ez] from one mouth to the other (nothing for a ring) */
    way(x,z){let b=null;for(const m of live){if(hypot(m.x-x,m.z-z)>m.rm+20||!m.v.T.length)continue;const[u,w]=loc(m,x,z);for(let k=0;k<m.v.T.length;k++){const T=m.v.T[k];for(let i=0;i<T.length;i+=2){const q=hypot(u-T[i][0],w-T[i][1])/T[i][2];if(!b||q<b.q)b={q,m,k,i}}}}
      if(!b)return null;const{m,k,i,q}=b,T=m.v.T[k],n=T.length-1,turn=(a,c)=>{const u=c[0]-a[0],w=c[1]-a[1];return[u*m.c+w*m.s,w*m.c-u*m.s]},[dx,dz]=turn(T[max(0,i-2)],T[min(n,i+2)]),[ex,ez]=turn(T[0],T[n]),l=hypot(dx,dz)||1,L=hypot(ex,ez);return{q,m,k,dx:dx/l,dz:dz/l,ex:L>40?ex/L:0,ez:L>40?ez/L:0,ring:L<=40}},
    hit(x,z,r){for(const m of live)if(hypot(m.x-x,m.z-z)<m.rm+r)return m;return Spire.hit(x,z,r)||(Crescida.hit(x,z,r)?Crescida:null)},
    /* height above the sand of the rock you would stand on at height h, 0 if it is sand */
    floor(x,z,h){let y=h+.8,a=o.d(x,y,z);if(a>0)return h;for(;y>0;y-=.3){const b=o.d(x,y-.3,z);if(b>0)return max(0,y-.3*a/(a-b));a=b}return 0},
    /* keep a walker whose feet are at height h out of the walls */
    /* Too steep to stand on: stone behind you and nothing in front. Gives the way down as [x,z], or null */
    steep(x,z,h){const e=.45,y=h+.4,gx=o.d(x+e,y,z)-o.d(x-e,y,z),gz=o.d(x,y,z+e)-o.d(x,y,z-e),l=hypot(gx,gz);if(l<.12)return null;const a=-gx/l,b=-gz/l;return o.d(x-a*.5,h+.95,z-b*.5)>0&&o.floor(x+a*.5,z+b*.5,h-.5)<h-.9?[a,b]:null},
    /* a step, taken in short pieces so nothing is walked through however fast it goes. If you still end up in the stone, you
       are back where you last stood clear of it */
    ok:V(1e9,0,0),walk(p,x0,z0,h){const dx=p.x-x0,dz=p.z-z0,n=min(12,ceil(hypot(dx,dz)/.25));if(n>1&&o.hit(p.x,p.z,8)){p.x=x0;p.z=z0;for(let i=0;i<n;i++){p.x+=dx/n;p.z+=dz/n;o.push(p,h)}}const free=o.push(p,h);if(free)return;const q=o.ok,in_=(x,z)=>max(o.d(x,h+.95,z),o.d(x,h+1.7,z))>-.16;if(!in_(p.x,p.z))q.set(p.x,h,p.z);else if(hypot(q.x-p.x,q.z-p.z)<3&&!in_(q.x,q.z)){p.x=q.x;p.z=q.z}},
    push(p,h=0){const m=o.hit(p.x,p.z,4);if(m&&(m.type==='arch'||m.type==='domes')&&h<1.3&&o.d(p.x,h+1.8,p.z)<-.15)return true;/* step up over the lip where rock meets sand */if(m&&(m.type==='arch'||m.type==='domes')&&o.d(p.x,h+1.4,p.z)<-.15){/* open rock you can walk up: only its steep faces are walls */const e=.8,y=h+.2,gx=o.d(p.x+e,y,p.z)-o.d(p.x-e,y,p.z),gy=o.d(p.x,y+e,p.z)-o.d(p.x,y-e,p.z),gz=o.d(p.x,y,p.z+e)-o.d(p.x,y,p.z-e);if(-gy>.42*hypot(gx,gy,gz))return true}/* in metres, not in density: how thick the numbers are differs from face to face, and that let you sink into the steep ones.
       chest and head; in the air the boots and the hood too, where the face is steep there */
      for(let n=0;n<6;n++){let b=-9,bx=0,bz=0;for(const q of p===P.pos&&Boost.air?BODY4:BODY2){const y=h+q,f=o.d(p.x,y,p.z);if(f<-3)continue;const e=.4,gx=o.d(p.x+e,y,p.z)-o.d(p.x-e,y,p.z),gz=o.d(p.x,y,p.z+e)-o.d(p.x,y,p.z-e),gy=o.d(p.x,y+e,p.z)-o.d(p.x,y-e,p.z),l=hypot(gx,gz);if(l<.02||(q<.9||q>1.8)&&l<abs(gy)*1.2)continue;const m=f/max(.25,hypot(l,gy)/(2*e));if(m>b){b=m;bx=gx/l;bz=gz/l}}
        if(b<-(CLEAR-.01))return true;const k=min(.5,(b+CLEAR+.01)*.9);p.x-=bx*k;p.z-=bz*k}},
    /* drawn rock stands on the local dune low down and on one level higher up. `base` is that ground, `wy` turns a
       height above it into world y, `hy` turns world y back */
    base(x,z,h,m=o.hit(x,z,30)){const g=dune(x,z);return!m||m.sp>=0||h<40?g:m===Crescida?lerp(g,12,ss(40,300,h)):lerp(g,m.y,ss(40,140,h/m.k))},
    wy(x,z,h){return o.base(x,z,h)+h},
    hy(x,z,y,m=o.hit(x,z,30)){let h=y-dune(x,z);if(m&&h>20)for(let i=0;i<5;i++)h=y-o.base(x,z,h,m);return h},
    /* how far the camera can back away from a before it meets rock, 0..1 */
    sight(a,b){const m=o.hit(a.x,a.z,30);if(!m)return 1;const L=hypot(b.x-a.x,b.y-a.y,b.z-a.z),n=ceil(L/.45),near=-clamp(-o.d(a.x,o.hy(a.x,a.z,a.y,m),a.z)*.6,.15,.6);/* in a crevice, allow less room */for(let i=1;i<=n;i++){const t=i/n,x=lerp(a.x,b.x,t),z=lerp(a.z,b.z,t);if(o.d(x,o.hy(x,z,lerp(a.y,b.y,t),m),z)>near)return max(.05,(i-1.4)/n)}return 1}};
  return o})();
