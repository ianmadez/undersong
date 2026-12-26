'use strict';
/* ───────────── the breach, the four prompts, the climb ─────────────
   Nothing is seen until d=470. Then it leaves the ground, a hundred metres up, and falls past you. */
const QS=[[285,'Stand your ground'],[150,'Read its breath'],[66,'Throw the line'],[14,'Hold on']];
const Ap={d:560,i:0,q:null,dir:V(),side:1,sp:66,out:false,roared:false,splash:false,fail:false,veer:0};
function startApproach(at){setState('approach');show('tap',false);const ob=at||openBearing(P.pos.x,P.pos.z,atan2(Worm.pos.x-P.pos.x,Worm.pos.z-P.pos.z)),c=ob.a;/* you and the camera come round to it, below */Ap.c=c;Object.assign(Ap,{d:560,i:0,q:null,side:ob.s,out:false,roared:false,splash:false,fail:false,veer:0,miss:false});fwd(c,Ap.dir);Ap.w=c+PI;layPath(c);moveApproach(true);Worm.open=0;Worm.mark=1;obj('');lore('That was loud enough. Here it comes.',2.4)}
/* its run: dead straight for 160 m either side of you, and beyond that bending round whatever is in the way.
   Stored as points every 6 m, from 780 m out (d>0) to 780 m past (d<0) */
function layPath(c){const l=Ap.side*(BR+9.5),half=s=>{let h=s>0?c:c+PI;const w0=h,p={x:P.pos.x+cos(c)*l,z:P.pos.z-sin(c)*l},o=[];for(let i=0;i<=130;i++){o.push([p.x,p.z,h]);if(i>26){const g=Reef.steer(p.x,p.z,h,w0,300,Reef.pad+6),e=atan2(sin(g-h),cos(g-h));h+=clamp(e,-6/105,6/105)}p.x+=sin(h)*6;p.z+=cos(h)*6;if(i>26)Reef.slide(p,Reef.pad,7)}return o};Ap.path=[half(1),half(-1)]}
const ap={x:0,z:0,w:0};
function onPath(d){const o=Ap.path[d<0?1:0],t=min(abs(d)/6,129.99),i=floor(t),u=t-i,A=o[i],B=o[i+1];ap.x=lerp(A[0],B[0],u);ap.z=lerp(A[1],B[1],u);const h=A[2]+atan2(sin(B[2]-A[2]),cos(B[2]-A[2]))*u;ap.w=d<0?h:h+PI}
/* something this heavy lies across a crest, it does not follow every edge of it: the ground averaged along its own body. Without
   this its back whips over the crests while you are climbing it */
const BED=[[-30,.10],[-20,.15],[-10,.17],[0,.16],[10,.17],[20,.15],[30,.10]],bed=(x,z,w)=>{let y=0;for(const[a,k]of BED)y+=k*dune(x+sin(w)*a,z+cos(w)*a);return y};
function moveApproach(place,dt=1/60){const d=Ap.d;onPath(d);/* you flinched: it leans into you */const vr=Ap.veer*9.5*Ap.side,x=ap.x-cos(Ap.w-PI)*vr,z=ap.z+sin(Ap.w-PI)*vr,u=clamp((475-d)/270);
  const off=lerp(-BR-24,3,ss(0,.9,u))+sin(PI*u)*88,y=bed(x,z,ap.w)+off;if(place)Worm.place(x,y,z,ap.w,fwd(ap.w),true);else Worm.move(x,damp(Worm.pos.y,y,13.4,dt),z,ap.w)}
function crater(x,z,k=1){const g=dune(x,z);Scar.dig(x,z,33,6.5*k,3.2*k);if(k<1){/* the ship's: everybody has their own of that one */Heard.hold++;Snd.boom();Heard.hold--}else{Snd.boom();if(Net.on&&!Heard.hold)Net.ev({t:'crat',x:Math.round(x),z:Math.round(z),k})}G.shake=1.1*k;eruption(x,g,z,k)}
function openQte(){const pool=['KeyW','KeyA','KeyS','KeyD','Space'].filter(k=>k!==Ap.last);const k=pool[floor(rnd(pool.length))];Ap.last=k;const T=max(.78,1.5-G.level*.09-Ap.i*.06);Ap.q={k,t:T,T};qdraw(k);$('qlab').textContent=QS[Ap.i][1];show('qte',true);G.slowT=.28;Snd.heart()}
function answer(code){const q=Ap.q;if(!q)return;if(code===q.k){Snd.key(true);Ap.q=null;show('qte',false);G.slowT=1;Ap.i++;if(Ap.i===2)Line.twirl();if(Ap.i===3)Line.fire(-Ap.side);if(Ap.i===4)startMount()}else failQte()}
function failQte(){Line.off();Ap.q=null;Snd.key(false);show('qte',false);G.slowT=1;Ap.fail=true;Snd.strain();lore('You flinched, and still it comes.',3)}
/* and there it is. It does not stop for you: it finishes its run */
function flank(){const c=Ap.w-PI;knock('You flinched. Its side caught you.',-Ap.side*cos(c)-sin(c)*.8,Ap.side*sin(c)-cos(c)*.8,64);Ap.miss=true;Ap.fail=false;struck(Ap.w,Ap.side);const g=groundH(P.pos.x,P.pos.z);for(let i=0;i<26;i++){const a=rnd(6.283),v=rnd(4,14);Dust.add(Mt.a.x+cos(a)*2,g+rnd(0,2),Mt.a.z+sin(a)*2,cos(a)*v,rnd(2,9),sin(a)*v,rnd(1,2.4),1.4,.3);Grain.add(Mt.a.x,g+1,Mt.a.z,cos(a)*v,rnd(4,14),sin(a)*v,rnd(.03,.12),1.6)}}
Modes.approach=(dt,rdt)=>{swing(Ap.c,3.2,rdt);P.yaw+=atan2(sin(Ap.c-P.yaw),cos(Ap.c-P.yaw))*(1-exp(-4*rdt));const c=U.uCym.value,L=U.uL.value,p=Worm.pos;c.z=damp(c.z,0,.8,dt);Ap.d-=Ap.sp*dt;moveApproach(false,dt);P.pos.y=groundH(P.pos.x,P.pos.z);
  if(Ap.fail){Ap.veer=damp(Ap.veer,1,lerp(7,1.5,ss(10,120,Ap.d)),dt);v3.copy(P.pos);v3.y+=1;if(Clash.inside(Mine,v3,1.2)||Ap.d<-30){flank();return}}
  L.x=p.x;L.y=p.z;L.z=120;L.w=damp(L.w,.8,1,dt);wake(dt,70,Ap.out?1.3:.5);shed(dt);
  F.trem=clamp(1.05-Ap.d/600,.2,1);Worm.open=Ap.d<455&&Ap.d>150?1:.06;
  if(!Ap.out&&p.y+BR>dune(p.x,p.z)){Ap.out=true;crater(p.x,p.z);Snd.roar(1.2);if(!Ap.q)G.slowT=.42}
  if(Ap.out&&!Ap.q&&Ap.d<345&&G.slowT===.42)G.slowT=1;
  if(!Ap.splash&&Ap.d<232){Ap.splash=true;crater(p.x,p.z,1.1)}
  if(Ap.q){Ap.q.t-=rdt;$('qr').setAttribute('r',70+38*max(0,Ap.q.t/Ap.q.T));$('qr').setAttribute('stroke',Ap.q.t<Ap.q.T*.35?'#ff7a45':'#7ff0dc');if(Ap.q.t<=0)failQte()}else if(!Ap.fail&&Ap.i<4&&Ap.d<QS[Ap.i][0])openQte()};
