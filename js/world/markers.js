'use strict';
/* ride gates */
const gateGeo=mergeGeometries([new THREE.TorusGeometry(46,1.5,8,60,PI),new THREE.TorusGeometry(51,.6,6,60,PI)]),gateGlow=new THREE.TorusGeometry(48.5,.45,6,70,PI);
const gates=[0,1].map(()=>{const g=new THREE.Group;g.add(mesh(gateGeo,slabMat),new THREE.Mesh(gateGlow,lampMat));g.scale.setScalar(1.6);g.visible=false;scene.add(g);return{g,x:0,z:0,w:0,side:-1}});
function setGate(k,x,z,w){k.x=x;k.z=z;k.w=w;k.side=-1;k.g.position.set(x,dune(x,z)-4,z);k.g.rotation.y=w;k.g.visible=true}
function nextGate(k,px,pz,w,d){let a,x,z,n=0;do{a=w+rnd(-.5,.5)*(1+n*.05);x=px+sin(a)*d;z=pz+cos(a)*d}while((Reef.at(x,z,100)||!Reef.open(px,pz,x,z)||/* the gates stand in somebody's ground, never on a tideway */n<38&&Tide.d(x,z)<TIDE.half+80)&&n++<50);setGate(k,x,z,a)}

