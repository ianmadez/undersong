'use strict';
/* ride gates */
const gateGeo=mergeGeometries([new THREE.TorusGeometry(46,1.5,8,60,PI),new THREE.TorusGeometry(51,.6,6,60,PI)]),gateGlow=new THREE.TorusGeometry(48.5,.45,6,70,PI);
const gates=[0,1].map(()=>{const g=new THREE.Group;g.add(mesh(gateGeo,slabMat),new THREE.Mesh(gateGlow,lampMat));g.scale.setScalar(1.6);g.visible=false;scene.add(g);return{g,x:0,z:0,w:0,side:0}});
function setGate(k,x,z,w){k.x=x;k.z=z;k.w=w;k.side=0;/* which side of it you are on, once you ride */k.g.position.set(x,dune(x,z)-4,z);k.g.rotation.y=w;k.g.visible=true}
/* stone there already, or a mountain that has yet to be built */
function gateBlocked(x,z){if(Reef.at(x,z,100))return true;const a=Math.round(x/CS),b=Math.round(z/CS);for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const s=!feats.has((a+i)+','+(b+j))&&spotOf(a+i,b+j);if(s&&hypot(s.x-x,s.z-z)<s.r+100)return true}return false}
function nextGate(k,px,pz,w,d){let a,x,z,n=0;do{a=w+rnd(-.5,.5)*(1+min(n,50)*.05);x=px+sin(a)*d;z=pz+cos(a)*d}/* a clear way to it if there is one, never on a tideway if that can be had, and whatever happens never in stone */while((gateBlocked(x,z)||n<50&&!Reef.open(px,pz,x,z)||n<38&&Tide.d(x,z)<TIDE.half+80)&&n++<120);setGate(k,x,z,a)}

