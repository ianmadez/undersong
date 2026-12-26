'use strict';
/* ───────────── ruins, bones and rock ───────────── */
const boneMat=solid(new THREE.MeshStandardMaterial({color:0xcdb294,roughness:.8,bumpMap:grit,bumpScale:4}));
const slabMat=solid(new THREE.MeshStandardMaterial({color:0x4a3a3c,roughness:.7,metalness:.25,bumpMap:grit,bumpScale:3}));
const lampMat=new THREE.MeshStandardMaterial({color:0x0,emissive:0x66ffe0,emissiveIntensity:3});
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
    for(const[k,v]of feats)if(!keep.has(k)){if(v){scene.remove(v.g);if(v.type==='spire')Spire.drop(v);else if(v.rm)Rock.drop(v);else if(v.type==='outpost')Outpost.drop(v);else if(v.type==='ribs')Bones.drop(v);else if(v.type==='needle')Needle.drop(v)}feats.delete(k)}}
  const t0=performance.now();while(todo.length&&(first||performance.now()-t0<2.5)){const[X,Z,k]=todo.pop();placeFeature(X,Z,k);if(!first&&todo.length<40)break}}
/* where the big thing in a cell stands and how much room it takes, without building it. null: open sand */
function spotOf(X,Z){const q=cellOf(X,Z);if(hypot(X*CS-Crescida.x,Z*CS-Crescida.z)<Crescida.R*1.06)return null;if(q.camp)return{x:X*CS,z:Z*CS,r:70};if(q.mt)return{...mountOf(X,Z,q),r:(q.q8===Rock.ARCH?147:156)*sizeOf(X,Z,q)};if(!X&&!Z||q.t<.38||q.t<.58&&!Bones.here(X,Z))return null;const j=q.t<.58?.95:.6;return{x:(X+(h3(X,Z,1)-.5)*j)*CS,z:(Z+(h3(X,Z,2)-.5)*j)*CS,r:60}}
const mountOf=(X,Z,{first,arch1})=>({x:first?330:arch1?505:(X+(h3(X,Z,1)-.5)*.26)*CS,z:first?-360:arch1?-92:(Z+(h3(X,Z,2)-.5)*.26)*CS}),sizeOf=(X,Z,{first,arch1,near})=>first||arch1?1.3:near?1.1:1+.55*h3(X,Z,9);
function cellOf(X,Z){const t=h3(X,Z,5),near=max(abs(X),abs(Z))<2,m8=h3(X,Z,8),first=X===1&&Z===-1,strait=X===-1&&Z===-1,arch1=X===1&&Z===0,dome1=!X&&Z===1,q8=arch1||m8>=.25&&m8<.32?Rock.ARCH:dome1||m8>=.32&&m8<.40?Rock.DOMES:0,camp=CAMPS.some(c=>c.X===X&&c.Z===Z)||max(abs(X),abs(Z))>3&&h3(X,Z,17)<.012,dry=strait||!first&&!q8&&m8>=.15&&m8<.25,mt=!camp&&(first||(X||Z)&&(dry||q8||m8<REEFS));return{t,near,m8,first,strait,arch1,q8,camp,dry,mt}}
function placeFeature(X,Z,k){const q=cellOf(X,Z),{t,first,arch1,q8,camp,dry,mt}=q;
    /* nothing else grows under Mons Crescida, but there is a camp in its bay */
    if(hypot(X*CS-Crescida.x,Z*CS-Crescida.z)<Crescida.R*1.06){feats.set(k,X===Math.round(Crescida.x/CS)&&Z===Math.round(Crescida.z/CS)?Outpost.add(Crescida.x-60,Crescida.z-330,2.2,k):null);return}
    if(camp){const x=X*CS,z=Z*CS;feats.set(k,Outpost.add(x,z,h3(X,Z,6)*6.28,k));return}
    if(mt){const{x,z}=mountOf(X,Z,q),v=Rock.add(x,z,arch1?-1.39:h3(X,Z,6)*6.28,q8||(dry?Rock.VALLEY:floor(h3(X,Z,4)*3)),sizeOf(X,Z,q));Lode.seed(v,k);scene.add(v.g);feats.set(k,v);return}
    if((!X&&!Z)||t<.38){feats.set(k,null);return}
    const x=(X+(h3(X,Z,1)-.5)*.6)*CS,z=(Z+(h3(X,Z,2)-.5)*.6)*CS,g=new THREE.Group,s=.8+h3(X,Z,3)*.8;let type,r,rings;if(t<.58){const o=spotOf(X,Z),v=o&&Bones.build(X,Z,o.x,o.z,k);if(v)scene.add(v.g);feats.set(k,v);return}
    if(t<.74){type='needle';r=9;rings=Needle.build(g)}
    else{type='spire';r=30;Spire.build(g,floor(h3(X,Z,4)*3))}
    g.position.set(x,dune(x,z)-4,z);g.rotation.y=h3(X,Z,6)*6.28;g.scale.setScalar(s);scene.add(g);const v={g,x,z,r:r*s,type,near:70*s};if(type==='spire')Spire.add(v,floor(h3(X,Z,4)*3));if(rings)Needle.add(v,k,rings);feats.set(k,v)}
const hitFeature=(x,z,r)=>{for(const v of feats.values())if(v&&v.r&&hypot(v.x-x,v.z-z)<v.r+r)return v;return r>1?Rock.hit(x,z,r):null};

