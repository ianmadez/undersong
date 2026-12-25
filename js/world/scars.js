'use strict';
/* Permanent marks. A 1 km wrapped GPU map (0.5 m texels) that everything heavy writes into:
     R = trench depth in metres, G = berm height in metres, B = footprint tread 0..1
   Stamps use MAX blending, so stamping the same place twice changes nothing. Every stamp is also
   kept in a tile list, and when the window scrolls back over old ground the tiles are redrawn from it. */
const Scar=(()=>{
  const N=2048,W=1024,T=64,HT=W/T/2,MAXI=600;
  const rt=new THREE.WebGLRenderTarget(N,N,{type:THREE.HalfFloatType,wrapS:THREE.RepeatWrapping,wrapT:THREE.RepeatWrapping,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,depthBuffer:false});
  const cen=new THREE.Vector2(1e9,1e9),tiles=new Map(),feet=new Map(),queue=[];
  let tx=1e9,tz=1e9,count=0,pass=0;
  const iA=new THREE.InstancedBufferAttribute(new Float32Array(MAXI*4),4),iB=new THREE.InstancedBufferAttribute(new Float32Array(MAXI*4),4);
  const geo=new THREE.InstancedBufferGeometry();
  geo.setAttribute('position',new THREE.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));geo.setIndex([0,1,2,0,2,3]);
  geo.setAttribute('iA',iA);geo.setAttribute('iB',iB);
  const mat=new THREE.ShaderMaterial({depthTest:false,depthWrite:false,transparent:true,side:THREE.DoubleSide,blending:THREE.CustomBlending,
    blendEquation:THREE.MaxEquation,blendSrc:THREE.OneFactor,blendDst:THREE.OneFactor,uniforms:{uC:{value:cen},uClr:{value:0}},
    vertexShader:`attribute vec4 iA,iB;uniform float uClr;varying vec2 vL,vP;varying vec4 vB;
    void main(){float e=uClr>.5?iB.x:iB.x*1.9;vec2 l=position.xy*e;vL=l;vP=iA.xy+l;vB=iB;gl_Position=vec4((iA.zw+l)/${W.toFixed(1)}*2.-1.,0.,1.);}`,
    fragmentShader:`uniform vec2 uC;uniform float uClr;varying vec2 vL,vP;varying vec4 vB;
    void main(){if(uClr>.5){gl_FragColor=vec4(0.);return;}
      vec2 o=abs(vP-uC);if(max(o.x,o.y)>${(W/2).toFixed(1)})discard;
      float d=length(vL)/vB.x,q=(d-1.22)/.26;
      gl_FragColor=vec4(vB.y*max(0.,1.-d*d),vB.z*exp(-q*q),vB.w*(1.-smoothstep(.5,1.,d)),1.);}`});
  const scn=new THREE.Scene(),cam0=new THREE.Camera(),quad=new THREE.Mesh(geo,mat);quad.frustumCulled=false;scn.add(quad);
  const wrap=v=>((v%W)+W)%W,key=(a,b)=>a+','+b;
  const put=(map,p)=>{const k=key(floor(p.x/T),floor(p.z/T));let a=map.get(k);if(!a)map.set(k,a=[]);a.push(p)};
  /* a stamp that crosses the texture border is drawn once on each side of it */
  const push=(out,p)=>{const u=wrap(p.x),v=wrap(p.z),e=p.r*1.9,us=[u],vs=[v];if(u<e)us.push(u+W);if(u>W-e)us.push(u-W);if(v<e)vs.push(v+W);if(v>W-e)vs.push(v-W);for(const a of us)for(const b of vs)out.push([p,a,b])};
  const flush=(r,list,clear)=>{mat.uniforms.uClr.value=clear?1:0;mat.blending=clear?THREE.NoBlending:THREE.CustomBlending;
    for(let o=0;o<list.length;o+=MAXI){const n=min(MAXI,list.length-o);for(let i=0;i<n;i++){const[p,a,b]=list[o+i];iA.setXYZW(i,p.x,p.z,a,b);iB.setXYZW(i,p.r,p.d,p.b,p.t)}
      iA.needsUpdate=iB.needsUpdate=true;geo.instanceCount=n;r.render(scn,cam0)}};
  /* Footprints fill in. The wind takes LIFE seconds over it, far less in a storm, and murrow furrows are too big to care.
     Every second or so one tile with prints in it is wiped and drawn again as faint as they are by now */
  const LIFE=420,fade=p=>1-ss(.3,1,(o.clk-p.t0)/LIFE);let turn=0,wait=0;const redo=[];
  const o={tex:rt.texture,cen,feet,W,clk:0,fade,
    tick(dt){this.clk+=dt*(1+11*(Storm.k||0));if((wait-=dt)>0||!feet.size)return;wait=Storm.k>.3?.15:.9;const ks=[...feet.keys()],k=ks[turn++%ks.length],L=feet.get(k).filter(p=>fade(p)>.03);if(L.length)feet.set(k,L);else feet.delete(k);redo.push(k)},
    /* worm furrow or crater: radius, trench depth, berm height */
    dig(x,z,r,d,b){const p={x,z,r:min(r,33),d,b,t:0};put(tiles,p);queue.push(p);if(++count>24000&&count%200===0)/* forget the oldest ground first, and never ground that is still drawn */for(const[k,L]of tiles){if(count<=23000)break;const[a,c]=k.split(',').map(Number);if(max(abs(a-tx),abs(c-tz))<=HT+1)continue;tiles.delete(k);count-=L.length}},
    /* footprint: seen as a tread line far off, and redrawn in fine detail when you come back to it */
    foot(x,z,yaw,w,l,d,rim,friend){if(P.rock&&!friend)return;const p={t0:o.clk,x,z,r:.8,d:0,b:0,t:.95,yaw,w,l,dep:d,rim};put(feet,p);queue.push(p)},
    height(x,z){const a=floor(x/T),b=floor(z/T);let R0=0,G0=0;for(let i=a-1;i<=a+1;i++)for(let j=b-1;j<=b+1;j++){const L=tiles.get(key(i,j));if(!L)continue;for(const p of L){const q=((x-p.x)**2+(z-p.z)**2)/(p.r*p.r);if(q>4)continue;if(q<1)R0=max(R0,p.d*(1-q));const e=(sqrt(q)-1.22)/.26;G0=max(G0,p.b*exp(-e*e))}}
      return G0*(1-ss(0,1.5,R0))-R0},
    render(r,p){const nx=Math.round(p.x/T),nz=Math.round(p.z/T),clr=[],draw=[];
      if(nx!==tx||nz!==tz){/* every scroll gets a new number. Tagging marks by place skipped them when you came back to the same spot: a trench you could stand in and not see */pass++;for(let i=nx-HT;i<nx+HT;i++)for(let j=nz-HT;j<nz+HT;j++){if(i>=tx-HT&&i<tx+HT&&j>=tz-HT&&j<tz+HT)continue;const x=(i+.5)*T,z=(j+.5)*T;clr.push([{x,z,r:T/2,d:0,b:0,t:0},wrap(x),wrap(z)]);
          for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const m of[tiles,feet]){const L=m.get(key(i+a,j+b));if(L)for(const q of L)if(q.k!==pass){q.k=pass;push(draw,q)}}}
        tx=nx;tz=nz;cen.set(nx*T,nz*T)}
      for(const k of redo.splice(0,2)){const[i,j]=k.split(',').map(Number);if(i<tx-HT||i>=tx+HT||j<tz-HT||j>=tz+HT)continue;const x=(i+.5)*T,z=(j+.5)*T;clr.push([{x,z,r:T/2,d:0,b:0,t:0},wrap(x),wrap(z)]);for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++)for(const m of[tiles,feet]){const L=m.get(key(i+a,j+b));if(L)for(const q of L)if(abs(q.x-x)<T/2+q.r*1.9&&abs(q.z-z)<T/2+q.r*1.9)push(draw,q)}}
      for(const d of draw)if(d[0].t0!==undefined)d[0].t=.95*fade(d[0]);
      for(const q of queue)push(draw,q);queue.length=0;if(!clr.length&&!draw.length)return;
      const ac=r.autoClear;r.autoClear=false;r.setRenderTarget(rt);if(clr.length)flush(r,clr,true);if(draw.length)flush(r,draw,false);r.autoClear=ac}};return o
})();
