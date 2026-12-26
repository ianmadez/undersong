'use strict';
/* ───────────── Mons Crescida ─────────────
   One mountain, always in the same place, 34 km from where you start, 30 km across and about 18 km high: a
   crescent whose horns open toward the start. You can ride into the bay between them. `K` is its size. It has its own thinner haze so it can be seen from anywhere. Inside
   the bay stand the Great Lode and an Assay camp. Heights are H(x,z) in metres above the sand, on a grid.
   The worm sees it as `rings`, circles
   along the crescent, so it can swim in the bay but not through the walls. */
const Crescida=(()=>{const K=9,X0=33460,Z0=-6045,E=15660,C=54,N=E*2/C+1,R=1640*K,H=new Float32Array(N*N),SH=new Float32Array(N*N),op=atan2(-X0,-Z0);
  const raw=(X,Z)=>{const h=raw1(X/K,Z/K)*K;return h>0?h+(.5-abs(fbm(X*.0075+3,Z*.0075,4)*2-1))*190*ss(0,500,h):h},raw1=(x,z)=>{const r=hypot(x,z)||1,a=atan2(x,z),q=abs(atan2(sin(a-op),cos(a-op)))/PI,/* 0 at the opening, 1 at the summit */w=fbm(x*.0016+4,z*.0016,2)-.5,A=ss(.16,.4,q)*(.26+.74*Math.pow(ss(.2,1,q),1.25)),mid=960+w*260,u=r>mid?(r-mid)/(640+w*200):(mid-r)/(430-w*160);if(A<.01||u>1.05)return-30;
    const rg=1-abs(fbm(x*.0052+9,z*.0052,5)*2-1),fi=1-abs(fbm(x*.019,z*.019,7)*2-1),sx=sin(op+PI)*980,sz=cos(op+PI)*980,pk=exp(-((x-sx)**2+(z-sz)**2)/(2*230*230));let h=A*1480*Math.pow(max(0,1-u),1.22)*(.58+.52*rg*rg)+pk*430*(.7+.5*fi)-26+(fi-.5)*70*min(1,A*2);if(h<=0)return max(-30,h);
    const t=h/74,f0=floor(t);h=lerp(h,(f0+ss(.35,.8,t-f0))*74,.5);return h+48*ss(0,26,h)};
  for(let j=0;j<N;j++)for(let i=0;i<N;i++)H[j*N+i]=raw(i*C-E,j*C-E);
  const at=(x,z)=>{const a=(x-X0+E)/C,b=(z-Z0+E)/C;if(a<0||b<0||a>=N-1||b>=N-1)return-30*K;const i=floor(a),j=floor(b),u=a-i,v=b-j,n=j*N+i;return lerp(lerp(H[n],H[n+1],u),lerp(H[n+N],H[n+N+1],u),v)};
  /* its own shadow, marched over the grid. Redone all day a little at a time, fading from one pass to the next */
  const shade=(n,dx,dz,ri)=>{const i=n%N,j=floor(n/N),h=H[n];let s=1;for(let t=20*K;t<2600*K&&s>0&&h+ri*t<2000*K;t*=1.2){const g=at(i*C-E+X0+dx*t,j*C-E+Z0+dz*t)-(h+ri*t);s=min(s,1-clamp(g/(6*K+t*.03)))}return max(0,s)},key=V(),aim=()=>{key.copy(SUN);const l=hypot(SUN.x,SUN.z)||1;return[SUN.x/l,SUN.z/l,SUN.y/l]};{const k=aim();for(let n=0;n<N*N;n++)if(H[n]>-29*K)SH[n]=shade(n,...k)}
  const pos=[],nor=[],sh=[],cell=[],ix=[],map=new Int32Array(N*N).fill(-1);const vert=n=>{if(map[n]>=0)return map[n];const i=n%N,j=floor(n/N),h=H[n],x=i*C-E,z=j*C-E,g=(a,b)=>H[clamp(j+b,0,N-1)*N+clamp(i+a,0,N-1)],a=g(-1,0)-g(1,0),b=g(0,-1)-g(0,1),l=hypot(a,b,C*2);pos.push(x,h+lerp(dune(x+X0,z+Z0),12,ss(40,300,h)),z);nor.push(a/l,C*2/l,b/l);sh.push(SH[n]);cell.push(n);return map[n]=pos.length/3-1};
  for(let j=0;j<N-1;j++)for(let i=0;i<N-1;i++){const n=j*N+i;if(max(H[n],H[n+1],H[n+N],H[n+N+1])<=0)continue;const a=vert(n),b=vert(n+1),c=vert(n+N),d=vert(n+N+1);ix.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(nor,3));const s0=new THREE.Float32BufferAttribute(sh,1),s1=new THREE.Float32BufferAttribute(sh,1),work=new Float32Array(sh);g.setAttribute('aS',s0);g.setAttribute('aS2',s1);g.setIndex(ix);
  const mat=new THREE.ShaderMaterial({uniforms:{uD:{value:.000042},uM:{value:1},uT:U.uT,uKeyC:U.uKeyC,uLit:U.uLit,uNight:U.uNight,fogColor:{value:scene.fog.color}},vertexShader:'attribute float aS,aS2;uniform float uM;varying vec3 vP,vN;varying float vS;void main(){vS=mix(aS,aS2,uM);vN=normal;vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
   fragmentShader:AIRU+NOISE+`varying vec3 vP,vN;varying float vS;uniform float uD,uNight,uT;uniform vec3 uKeyC,uLit;void main(){vec3 n=normalize(vN),aw=abs(n);vec2 rp=aw.y>.72?vP.xz:(aw.x>aw.z?vP.zy:vP.xy);float px=length(fwidth(vP));
     /* layers from 300 m down to 1 m thick; each fades out once it is finer than a pixel */float ly=vP.y+90.*vn(vP.xz*.0011)+22.*vn(vP.xz*.004)+5.*vn(rp*.03),f1=1.-smoothstep(3.,10.,px),f2=1.-smoothstep(.5,2.,px),b1=vn(vec2(ly*.0045,3.))*.6+vn(vec2(ly*.021,3.))*.4,b2=mix(vn(vec2(ly*.013,9.)),vn(vec2(ly*.11,9.)),f1*.6),b3=mix(.5,vn(vec2(ly*.62,5.)),f2),g=mix(vn(rp*.012)*.6+vn(rp*.035)*.4,vn(rp*.12)*.5+vn(rp*.5)*.3+vn(rp*2.1)*.2,.25+.6*f1);
     vec3 c=mix(vec3(.17,.075,.06),vec3(.42,.20,.12),b1);c=mix(c,vec3(.50,.33,.24),smoothstep(.62,.88,b2)*.55);c=mix(c,vec3(.10,.07,.085),smoothstep(.62,.85,vn(vec2(ly*.0031,21.)))*.6);c*=.6+.75*g;
     float sandy=smoothstep(.70,.90,n.y+(g-.5)*.35);c=mix(c,vec3(.52,.23,.11)*(.85+.3*g),sandy);
     /* old salt on the highest ledges */c=mix(c,vec3(.74,.62,.52),smoothstep(9000.,13500.,vP.y+2600.*(g-.5))*smoothstep(.45,.8,n.y+(g-.5)*.4)*.8);
     float rh=((b2*9.+vn(rp*.05)*16.)*f1+b3*2.5*f2+vn(rp*.009)*70.+vn(vec2(ly*.013,9.))*30.+g*5.*f1)*(1.-sandy*.7);vec3 sx=dFdx(vP),sy=dFdy(vP),r1=cross(sy,n),r2=cross(n,sx);float dt=dot(sx,r1);n=normalize(abs(dt)*n-sign(dt)*(dFdx(rh)*r1+dFdy(rh)*r2)*.55);
     float nl=max(dot(n,SUN),0.);vec3 o=c*(uKeyC*nl*vS+mix(vec3(.10,.045,.03),vec3(.10,.13,.17),n.y*.5+.5)*1.25*mix(vec3(1.),uLit,.75+.1*uNight));
     /* its haze lies as deep as the mountain is tall, or it would look small */vec3 rl=vP-cameraPosition;float L=length(rl);
     /* weather clinging to its waist: the peaks stand above it */
     float cy=vP.y+900.*(vn(vP.xz*.00035+uT*.004)-.5),cb=smoothstep(3000.,4600.,cy)*smoothstep(7600.,5200.,cy),cl=vn(vec2(dot(vP.xz,vec2(.7,.7))*.0005+uT*.006,cy*.0011))*.6+vn(vec2(dot(vP.xz,vec2(.7,-.7))*.0014-uT*.01,cy*.003))*.4;o=mix(o,uKeyC*.42+vec3(.16,.13,.13)*uLit,cb*smoothstep(.42,.72,cl)*.72*smoothstep(3000.,9000.,L));
     o=mix(o,skyBase(normalize(vec3(rl.x,max(rl.y*.45,.01),rl.z))),1.-exp(-L*.0000215));gl_FragColor=vec4(airMix(o,vec3(rl.x,rl.y*.1,rl.z),min(cameraPosition.y,60.),uD),1.);}`});
  const m=new THREE.Mesh(g,mat);m.position.set(X0,0,Z0);m.frustumCulled=true;scene.add(m);
  /* the Great Lode: touch it once: eight crystals' worth, and the coil refills four times faster */
  const lx=X0+sin(op+PI)*120,lz=Z0+cos(op+PI)*120,big=new THREE.Group;for(let i=0;i<9;i++){const o=mesh(lodeGeo[(i+1)%lodeGeo.length],lodeMat);o.scale.setScalar(i?rnd(14,30):58);o.position.set(i?cos(i*.8)*rnd(14,28):0,-2,i?sin(i*.8)*rnd(14,28):0);o.rotation.y=i;big.add(o)}big.position.set(lx,dune(lx,lz),lz);scene.add(big);
  let at0=0,dirn=aim(),fade=1;
  const rings=[];for(let q=0;q<60;q++){const a=op+(q+.5)/60*PI*2;let r0=0,r1=0;for(let r=600;r<E;r+=60)if(at(X0+sin(a)*r,Z0+cos(a)*r)>0){r0=r0||r;r1=r}if(r1)rings.push({x:X0+sin(a)*(r0+r1)/2,z:Z0+cos(a)*(r0+r1)/2,r:(r1-r0)/2+70})}rings.push({x:lx,z:lz,r:45});
  const o={x:X0,z:Z0,R,rings,r:R,rm:R,k:1,type:'mons',lodes:[],tris:ix.length/3,H:at,lx,lz,
    d(x,h,z){return abs(x-X0)<E&&abs(z-Z0)<E?clamp((at(x,z)-h)*.35,-8,8):-8},
    /* rock within r (or 25 m) of here? The bay itself is open sand */
    hit(x,z,r){if(abs(x-X0)>E||abs(z-Z0)>E)return false;const e=25+max(0,r);for(let i=0;i<9;i++)if(at(x+(i%3-1)*e,z+(floor(i/3)-1)*e)>0)return true;return false},
    /* about 1 ms of shadow marching a frame */
    tick(rdt){fade=min(1,fade+rdt/3);mat.uniforms.uM.value=fade;if(fade<1)return;if(at0===0){if(key.distanceToSquared(SUN)<2e-4)return;dirn=aim()}const t0=performance.now();while(at0<cell.length){work[at0]=shade(cell[at0],...dirn);if(++at0%60===0&&performance.now()-t0>1)break}if(at0>=cell.length){at0=0;s0.array.set(s1.array);s1.array.set(work);s0.needsUpdate=s1.needsUpdate=true;fade=0;mat.uniforms.uM.value=0}},
    touch(){if(Boost.gift||hypot(P.pos.x-lx,P.pos.z-lz)>42)return false;Boost.gift=true;Boost.gain(8);Snd.lode();Snd.heart();Snd.far();G.shake=.6;burst(lx,big.position.y+2,lz,20,9,3);tale('The coil is warm against your back. From now on one breath is enough to fill it.',9);return true}};
  for(let i=0;i<16;i++){const a=op+PI+(i-7.5)*.3;for(let r=120;r<E;r+=4){const x=X0+sin(a)*r,z=Z0+cos(a)*r;if(at(x,z)>-1.5){const X=x-sin(a)*3.5,Z=z-cos(a)*3.5,l=Lode.make(scene,'mons:'+i,X,dune(X,Z),Z,1.6);l.wx=X;l.wz=Z;o.lodes.push(l);break}}}
  return o})();
