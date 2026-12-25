'use strict';
/* ───────────── procedural textures ───────────── */
function tex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=THREE.SRGBColorSpace;return t}
function pixels(g,w,h,fn){const d=g.createImageData(w,h);for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i+=4){const c=fn(x/w,y/h,x,y);d.data[i]=c[0];d.data[i+1]=c[1];d.data[i+2]=c[2];d.data[i+3]=c[3]===undefined?255:c[3]}g.putImageData(d,0,0)}
const tube=(u,v,k,m)=>fbm(cos(u*2*PI)*k+9,sin(u*2*PI)*k+9,v*m);
const weave=tex(256,256,(g,w,h)=>pixels(g,w,h,(u,v,x,y)=>{const t=.72+.16*sin(x*PI/2)*(y%4<2?1:-1)+.1*sin(y*PI/2)+.25*(n3(u*8,v*8,1)-.5);const k=clamp(t)*255;return[k,k,k]}));
const grit=tex(256,256,(g,w,h)=>pixels(g,w,h,(u,v)=>{const k=(fbm(u*14,v*14,3)*.7+n3(u*70,v*70,8)*.3)*255;return[k,k,k]}),false);
const puff=tex(128,128,(g,w,h)=>pixels(g,w,h,(u,v)=>{const r=hypot(u-.5,v-.5)*2,n=fbm(u*5,v*5,7);return[255,255,255,255*clamp(ss(1,.15,r+(n-.5)*.7)*(.5+n*.8))]}),false);

