'use strict';
/* ───────────── drifting sand, dust, ejecta ───────────── */
const drift=(()=>{const N=3200,s=new Float32Array(N*6),e=new Float32Array(N*2);for(let i=0;i<N;i++){const a=[random(),random(),random()];s.set(a,i*6);s.set(a,i*6+3);e[i*2+1]=1}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(s,3));g.setAttribute('aE',new THREE.BufferAttribute(e,1));
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:U.uT,uWd:{value:new THREE.Vector4(.91,.41,0,0)},uC:{value:V()},uS:{value:1},uV:{value:new THREE.Vector2},uH:{value:0},uLit:U.uLit},
  vertexShader:DUNE+`attribute float aE;uniform float uT,uS,uH;uniform vec2 uV;uniform vec3 uC;uniform vec4 uWd;varying float vA;
  void main(){vec3 bx=vec3(70.,1.,70.);vec2 w=uWd.xy;
    float sp=11.+position.y*13.; vec2 q=position.xz*bx.xz+uWd.zw*sp; q=mod(q-uC.xz+35.,70.)-35.+uC.xz;
    float y=pow(position.y,4.)*3.2+.03+.25*sin(uT*3.+position.x*40.);
    q+=(w*sp-uV)*aE*.011*uS;
    vec4 mv=viewMatrix*vec4(q.x,mix(dune(q)+y,uC.y-13.+position.y*20.,uH),q.y,1.);
    float d=-mv.z; vA=smoothstep(.8,4.,d)*(1.-smoothstep(14.,32.,d))*.2*(1.-.7*position.y)*min(uS,1.8); gl_Position=projectionMatrix*mv;}`,
  fragmentShader:'varying float vA;uniform vec3 uLit;void main(){gl_FragColor=vec4(vec3(.86,.50,.29)*uLit,min(vA,.45));}'});
  const l=new THREE.LineSegments(g,m);l.frustumCulled=false;scene.add(l);return m})();

const Dust=(()=>{const N=1500,pos=new Float32Array(N*3),dat=new Float32Array(N*4),vel=new Float32Array(N*3),life=new Float32Array(N),full=new Float32Array(N),sz=new Float32Array(N),op=new Float32Array(N);let k=0;
  const g=new THREE.InstancedBufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));g.setIndex([0,1,2,0,2,3]);
  const ap=new THREE.InstancedBufferAttribute(pos,3),ad=new THREE.InstancedBufferAttribute(dat,4);g.setAttribute('iP',ap);g.setAttribute('iD',ad);g.instanceCount=N;
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uP:{value:puff},uF:{value:.001},uLit:U.uLit,fogColor:{value:scene.fog.color}},
  vertexShader:`attribute vec3 iP;attribute vec4 iD;varying vec2 vU;varying float vA,vK;varying vec3 vR;varying vec2 vL;
  void main(){vK=iD.w;vU=position.xy*.5+.5;float c=cos(iD.z),s=sin(iD.z);vec2 q=mat2(c,s,-s,c)*position.xy;vL=q;
    vec4 mv=viewMatrix*vec4(iP,1.);mv.xy+=q*iD.x;vA=iD.y*smoothstep(1.,1.+iD.x*1.2,-mv.z);vR=(vec4(mv.xyz,0.)*viewMatrix).xyz;gl_Position=iD.y>.002?projectionMatrix*mv:vec4(2.,2.,2.,1.);}`,
  fragmentShader:AIRU+`uniform vec3 uLit;uniform sampler2D uP;uniform float uF;varying vec2 vU,vL;varying float vA,vK;varying vec3 vR;
  void main(){float a=texture2D(uP,vU).a*vA;if(a<.004)discard;
    vec3 sv=(viewMatrix*vec4(SUN,0.)).xyz;float l=.5+.5*dot(normalize(vec3(vL,.6)),sv);
    float bk=pow(max(dot(normalize(vR),SUN),0.),4.);
    vec3 c=mix(vec3(.13,.07,.065),vec3(.62,.32,.18),l*l)+vec3(.8,.38,.16)*bk*.35;c=mix(c,vec3(.50,.56,.62)+.22*l,max(0.,-vK));c*=(1.-.62*max(0.,vK))*uLit;
    gl_FragColor=vec4(airMix(c,vR,cameraPosition.y,uF*(1.-.6*max(0.,vK))),a);}`}));m.frustumCulled=false;m.renderOrder=5;scene.add(m);
  return{mat:m.material,add(x,y,z,vx,vy,vz,size,l,o=.5,dk=0){const i=k;k=(k+1)%N;pos.set([x,y,z],i*3);vel.set([vx,vy,vz],i*3);life[i]=full[i]=l;sz[i]=size;op[i]=o;dat[i*4+2]=rnd(6.28);dat[i*4+3]=dk},
  update(dt){for(let i=0;i<N;i++){if(life[i]<=0){dat[i*4+1]=0;continue}life[i]-=dt;const t=1-max(0,life[i])/full[i],j=i*3,dr=exp(-dt*1.1);
    vel[j]=(vel[j]-WIND.x*5)*dr+WIND.x*5;vel[j+1]=vel[j+1]*dr-dt*1.4;vel[j+2]=(vel[j+2]-WIND.z*5)*dr+WIND.z*5;
    for(let a=0;a<3;a++)pos[j+a]+=vel[j+a]*dt;
    dat[i*4]=sz[i]*(.5+1.7*sqrt(t));dat[i*4+1]=op[i]*min(1,t*9)*(1-t)*(1-t*.3);dat[i*4+2]+=dt*.12*(i%2?1:-1)}
    ap.needsUpdate=ad.needsUpdate=true}}})();

const Grain=(()=>{const N=4200,pos=new Float32Array(N*3).fill(-9999),vel=new Float32Array(N*3),life=new Float32Array(N),s=new Float32Array(N);let k=0;
  const g=new THREE.BufferGeometry(),ap=new THREE.BufferAttribute(pos,3),as=new THREE.BufferAttribute(s,1);g.setAttribute('position',ap);g.setAttribute('aS',as);
  const m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uH:{value:900},uLit:U.uLit},
   vertexShader:'attribute float aS;uniform float uH;void main(){vec4 mv=viewMatrix*vec4(position,1.);gl_PointSize=clamp(aS*uH/max(.1,-mv.z),1.,26.);gl_Position=projectionMatrix*mv;}',
   fragmentShader:'uniform vec3 uLit;void main(){float r=length(gl_PointCoord-.5);if(r>.5)discard;gl_FragColor=vec4(vec3(.72,.36,.2)*uLit,smoothstep(.5,.2,r)*.85);}'});
  const p=new THREE.Points(g,m);p.frustumCulled=false;scene.add(p);
  return{mat:m,add(x,y,z,vx,vy,vz,size,l){const i=k;k=(k+1)%N;pos.set([x,y,z],i*3);vel.set([vx,vy,vz],i*3);life[i]=l;s[i]=size},
  update(dt){for(let i=0;i<N;i++){if(life[i]<=0)continue;life[i]-=dt;const j=i*3;vel[j+1]-=16*dt;for(let a=0;a<3;a++)pos[j+a]+=vel[j+a]*dt;if(life[i]<=0)pos[j+1]=-9999}ap.needsUpdate=as.needsUpdate=true}}})();
function burst(x,y,z,n,power,size){for(let i=0;i<n;i++){const a=rnd(6.283),r=rnd(.3,1),c=cos(a)*r,s=sin(a)*r;
  Dust.add(x+c*size,y,z+s*size,c*power*.6,rnd(.3,1)*power,s*power*.6,size*rnd(.3,.8),rnd(1.4,3.2),.4);
  for(let q=0;q<3;q++)Grain.add(x+c*size,y,z+s*size,c*power*rnd(.3,1),power*rnd(.5,1.5),s*power*rnd(.3,1),rnd(.04,.05+size*.03),rnd(1.5,4))}}

