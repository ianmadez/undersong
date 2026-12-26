'use strict';
/* ───────────── everybody's knell ─────────────
   Your own staff lights the sand with a real lamp (`lamp`, sim.js). A lamp of three.js for each friend would cost everybody, all day, so
   theirs are worked out in the shaders of the sand, the rock and the people (`LAMPL` in world/sand.js), only for as many as are lit.
   From far off you cannot see what it lights, but you see the light: a small star low over the dunes that twinkles through the
   night air, warm with a little of the crystal's blue in it, and goes out for a moment when a crest comes between */
const LAMPS={max:7,near:3.2,cave:26,/* how small it may get, in lines of a 1080 line picture, and how wide it really is, in metres */least:30,wide:1.15};
const Lamps=(()=>{const N=LAMPS.max,pos=new Float32Array(N*3),dat=new Float32Array(N*2),g=new THREE.BufferGeometry(),ap=new THREE.BufferAttribute(pos,3),ad=new THREE.BufferAttribute(dat,2);g.setAttribute('position',ap);g.setAttribute('aD',ad);
  const o=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:{uH:Grain.mat.uniforms.uH,uT:U.uT},
   vertexShader:`attribute vec2 aD;uniform float uH,uT;varying float vK,vF,vC;
void main(){vec4 mv=viewMatrix*vec4(position,1.);float d=length(mv.xyz),p=aD.y*37.,far=smoothstep(40.,420.,d);
  /* the further the light has come through moving air, the more it dances */
  float s=sin(uT*5.3+p)*sin(uT*8.9+p*1.7)+.6*sin(uT*13.7+p*2.3)*sin(uT*3.1+p),b=.5+.5*sin(uT*1.1+p*3.);
  vK=aD.x*(1.+far*(.55*s+.25*b))*mix(.20,1.5,far)*exp(-d*.00016);vF=far;vC=.5+.5*sin(uT*7.3+p*5.);
  gl_PointSize=aD.x<.01?0.:max(${LAMPS.least.toFixed(1)}*uH/1080.*(1.+.35*far*s+.5*far),${LAMPS.wide}*uH/max(1.,-mv.z));gl_Position=aD.x<.01?vec4(2.,2.,2.,1.):projectionMatrix*mv;}`,
   fragmentShader:`varying float vK,vF,vC;void main(){vec2 q=gl_PointCoord*2.-1.;float r=length(q);if(r>1.)discard;
  float edge=(1.-r)*(1.-r),core=exp(-r*r*mix(26.,60.,vF)),halo=exp(-r*r*6.)*mix(.20,.34,vF),ray=(exp(-abs(q.x)*26.)+exp(-abs(q.y)*26.))*.55*vF;
  vec3 c=mix(vec3(1.,.62,.30),vec3(.50,.94,.86),vC*vC*vF*.55);gl_FragColor=vec4((mix(vec3(1.,.93,.82),vec3(1.,.80,.55),vF)*core*2.6+c*(halo+ray)*edge*2.)*max(vK,0.),1.);}`}));
  o.frustumCulled=false;o.renderOrder=40;o.visible=false;scene.add(o);const w=V(),f=V();
  return{o,n:0,tick(){let n=0;const night=Day.night,L=U.uLm.value;if(Net.on&&G.state!=='title')Net.each(p=>{if(n>=N||!p.live||!p.vis||['title','dead','gone','fly','gulp'].includes(p.state)||p.state==='pass'&&p.slot===9)return;const d=hypot(p.pos.x-P.pos.x,p.pos.z-P.pos.z),c=d<140?clamp(Rock.cover(p.pos.x,p.pos.z))*(p.n?.fl&16||dune(p.pos.x,p.pos.z)<p.pos.y+30?1:0):0,k=max(LAMPS.cave*c,LAMPS.near*night);if(k<.03)return;
      if(p.root.visible){p.f.staff.updateWorldMatrix(true,false);w.set(0,1.92,0).applyMatrix4(p.f.staff.matrixWorld);f.setFromMatrixColumn(p.root.matrixWorld,2)}else{w.copy(p.pos);w.y+=1.9;f.set(0,0,0)}
      L[n].set(p.pos.x+f.x*.6-f.z*.34,p.pos.y+2.3,p.pos.z+f.z*.6+f.x*.34,k);/* the ground far off is drawn coarser than it is, so the star stands a little higher */pos[n*3]=w.x;pos[n*3+1]=w.y+d*.0022;pos[n*3+2]=w.z;dat[n*2]=clamp(k/LAMPS.near);dat[n*2+1]=p.id+1;n++});
    for(let i=n;i<N;i++)dat[i*2]=0;U.uLn.value=n;o.visible=n>0;if(n||this.n)ap.needsUpdate=ad.needsUpdate=true;this.n=n}}})();
