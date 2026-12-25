'use strict';
/* ───────────── ruins, bones and rock ───────────── */
const rockMat=solid(new THREE.MeshStandardMaterial({color:0xffffff,vertexColors:true,roughness:.95,bumpMap:grit,bumpScale:6}));
const boneMat=solid(new THREE.MeshStandardMaterial({color:0xcdb294,roughness:.8,bumpMap:grit,bumpScale:4}));
const slabMat=solid(new THREE.MeshStandardMaterial({color:0x4a3a3c,roughness:.7,metalness:.25,bumpMap:grit,bumpScale:3}));
const lampMat=new THREE.MeshStandardMaterial({color:0x0,emissive:0x66ffe0,emissiveIntensity:3});
const spireGeo=[0,1,2].map(q=>{const parts=[];for(let k=0;k<3+q;k++){const h=rnd(55,150)*(k?.6:1),r=h*rnd(.16,.24),g=new THREE.CylinderGeometry(r*.22,r,h,30,26);const p=g.attributes.position,col=[];const ox=k?rnd(-1,1)*34:0,oz=k?rnd(-1,1)*34:0;
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const n=fbm(x*.07+q*9,y*.05,z*.07+k*5),st=n3(0,y*.28,q)*.24;const s=.62+n*.8+st;
    p.setXYZ(i,x*s+ox+n3(0,y*.03,k)*12,y+h*.42-6,z*s+oz);const t=n3(1,y*.45,q);col.push(lerp(.24,.52,t),lerp(.12,.25,t),lerp(.12,.18,t))}
  g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();parts.push(g)}return mergeGeometries(parts)});
const ribGeo=mergeGeometries([...Array(11)].flatMap((_,i)=>{const s=.45+.55*sin((i+1)/12*PI);return[0,1].map(m=>{const g=new THREE.TorusGeometry(48*s,2.6*s,9,30,PI*.44+h3(i,m,2)*.25);const p=g.attributes.position;
   for(let j=0;j<p.count;j++){const x=p.getX(j),a=atan2(p.getY(j),x);p.setXYZ(j,x*(m?-1:1),p.getY(j)*1.25-6,p.getZ(j)*(1-a*.35)+(i-5)*24+a*7)}
   if(m){const ix=g.index.array;for(let j=0;j<ix.length;j+=3){const t=ix[j];ix[j]=ix[j+1];ix[j+1]=t}}g.computeVertexNormals();return g})}));
const needleGeo=mergeGeometries([(()=>{const g=new THREE.CylinderGeometry(1.2,8,190,6,1);g.translate(0,85,0);return g})(),...[30,62,94,126,158].map(y=>{const g=new THREE.TorusGeometry(11-y*.045,.7,5,24);g.rotateX(PI/2+.12);g.translate(0,y,0);return g})]);
const needleLamp=new THREE.OctahedronGeometry(2.4);
const feats=new Map(),CS=560,REEFS=.085;/* how many cells hold a reef mountain with caves and skylode */let fcx=1e9,fcz=1e9;
const LORE={ribs:['The Ninth Nave. This murrow died before anyone was here to run from it.','Tidewrights marry under the ribs. Both families have to stand in the shade together.'],
 needle:['A Listening Needle. The rings turn a little whenever something swims underneath.','The drowned cities put the needles up. They wanted a warning, and they got about a day.'],
 massif:['An old reef. The tide cut doors in it, all too high to climb. Use the coil.','Footsteps die in stone. Sit down for a bit.'],
 valley:['This was a strait. You can still see where hulls scraped the walls.','The walls throw your steps around until nothing below can find you.'],
 arch:['We call this one the Wave. Children dare each other to walk over the top.','There is a way up the back. Go and look at how far the sea went.'],
 domes:['Whalebacks. The tide sanded them smooth, so watch your boots on the way down.','Mind the crevices. The coil will get you across.'],
 outpost:['An Assay camp. The lamps are on and nobody is home.','Every crate has a weight painted on it. Nobody is here to read them.'],
 spire:['Reef stone. Put your ear to it and you can hear the undersong.','Coral grew here once. It still cuts.']};
/* New ground is built nearest first and only a few ms per frame, so crossing a cell never stalls a ride */
let todo=[];
function updateFeatures(p){const cx=Math.round(p.x/CS),cz=Math.round(p.z/CS),first=fcx===1e9;
  if(cx!==fcx||cz!==fcz){fcx=cx;fcz=cz;const keep=new Set;todo=[];for(let i=-4;i<=4;i++)for(let j=-4;j<=4;j++){const X=cx+i,Z=cz+j,k=X+','+Z;keep.add(k);if(!feats.has(k))todo.push([X,Z,k,hypot(i,j)])}todo.sort((a,b)=>b[3]-a[3]);
    for(const[k,v]of feats)if(!keep.has(k)){if(v){scene.remove(v.g);if(v.rm)Rock.drop(v);else if(v.type==='outpost')Outpost.drop(v);else if(v.type==='ribs')Bones.drop(v)}feats.delete(k)}}
  const t0=performance.now();while(todo.length&&(first||performance.now()-t0<2.5)){const[X,Z,k]=todo.pop();placeFeature(X,Z,k);if(!first&&todo.length<40)break}}
function placeFeature(X,Z,k){const t=h3(X,Z,5),near=max(abs(X),abs(Z))<2,m8=h3(X,Z,8),first=X===1&&Z===-1,strait=X===-1&&Z===-1,arch1=X===1&&Z===0,dome1=!X&&Z===1,q8=arch1||m8>=.25&&m8<.32?Rock.ARCH:dome1||m8>=.32&&m8<.40?Rock.DOMES:0,camp=CAMPS.some(c=>c.X===X&&c.Z===Z)||max(abs(X),abs(Z))>3&&h3(X,Z,17)<.012,dry=strait||!first&&!q8&&m8>=.15&&m8<.25,mt=!camp&&(first||(X||Z)&&(dry||q8||m8<REEFS));
    /* nothing else grows under Mons Crescida, but there is a camp in its bay */
    if(hypot(X*CS-Crescida.x,Z*CS-Crescida.z)<Crescida.R*1.06){feats.set(k,X===Math.round(Crescida.x/CS)&&Z===Math.round(Crescida.z/CS)?Outpost.add(Crescida.x-60,Crescida.z-330,2.2,k):null);return}
    if(camp){const x=X*CS,z=Z*CS;feats.set(k,Outpost.add(x,z,h3(X,Z,6)*6.28,k));return}
    if(mt){const x=first?330:arch1?505:(X+(h3(X,Z,1)-.5)*.26)*CS,z=first?-360:arch1?-92:(Z+(h3(X,Z,2)-.5)*.26)*CS,v=Rock.add(x,z,arch1?-1.39:h3(X,Z,6)*6.28,q8||(dry?Rock.VALLEY:floor(h3(X,Z,4)*3)),first||arch1?1.3:near?1.1:1+.55*h3(X,Z,9));Lode.seed(v,k);scene.add(v.g);feats.set(k,v);return}
    if((!X&&!Z)||t<.38){feats.set(k,null);return}
    const x=(X+(h3(X,Z,1)-.5)*.6)*CS,z=(Z+(h3(X,Z,2)-.5)*.6)*CS,g=new THREE.Group,s=.8+h3(X,Z,3)*.8;let type,r;
    if(t<.58){type='ribs';r=0;g.add(mesh(ribGeo,boneMat))}else if(t<.74){type='needle';r=9;g.add(mesh(needleGeo,slabMat));const l=new THREE.Mesh(needleLamp,lampMat);l.position.y=186;g.add(l)}
    else{type='spire';r=30;g.add(mesh(spireGeo[floor(h3(X,Z,4)*3)],rockMat))}
    g.position.set(x,dune(x,z)-(type==='ribs'?8:4),z);g.rotation.y=h3(X,Z,6)*6.28;g.scale.setScalar(s);scene.add(g);feats.set(k,{g,x,z,r:r*s,type,near:70*s})}
const hitFeature=(x,z,r)=>{for(const v of feats.values())if(v&&v.r&&hypot(v.x-x,v.z-z)<v.r+r)return v;return r>1?Rock.hit(x,z,r):null};

