'use strict';
/* ───────────── the breach, the four prompts, the climb ─────────────
   Nothing is seen until d=470. Then it leaves the ground, a hundred metres up, and falls past you. */
const QS=[[285,'Stand your ground'],[150,'Read its breath'],[66,'Throw the line'],[14,'Hold on']];
const Ap={d:560,i:0,q:null,dir:V(),side:1,sp:66,out:false,roared:false,splash:false};
function startApproach(){setState('approach');show('tap',false);const ob=openBearing(P.pos.x,P.pos.z,atan2(Worm.pos.x-P.pos.x,Worm.pos.z-P.pos.z)),c=G.cy=P.yaw=ob.a;Object.assign(Ap,{d:560,i:0,q:null,side:ob.s,out:false,roared:false,splash:false});fwd(c,Ap.dir);Ap.w=c+PI;layPath(c);moveApproach(true);Worm.open=0;Worm.mark=1;obj('');lore('It heard you.',2.4)}
/* its run: dead straight for 160 m either side of you, and beyond that bending round whatever is in the way.
   Stored as points every 6 m, from 780 m out (d>0) to 780 m past (d<0) */
function layPath(c){const l=Ap.side*(BR+9.5),half=s=>{let h=s>0?c:c+PI;const w0=h,p={x:P.pos.x+cos(c)*l,z:P.pos.z-sin(c)*l},o=[];for(let i=0;i<=130;i++){o.push([p.x,p.z,h]);if(i>26){const g=Reef.steer(p.x,p.z,h,w0,300,Reef.pad+6),e=atan2(sin(g-h),cos(g-h));h+=clamp(e,-6/105,6/105)}p.x+=sin(h)*6;p.z+=cos(h)*6;if(i>26)Reef.slide(p,Reef.pad,7)}return o};Ap.path=[half(1),half(-1)]}
const ap={x:0,z:0,w:0};
function onPath(d){const o=Ap.path[d<0?1:0],t=min(abs(d)/6,129.99),i=floor(t),u=t-i,A=o[i],B=o[i+1];ap.x=lerp(A[0],B[0],u);ap.z=lerp(A[1],B[1],u);const h=A[2]+atan2(sin(B[2]-A[2]),cos(B[2]-A[2]))*u;ap.w=d<0?h:h+PI}
function moveApproach(place){const d=Ap.d;onPath(d);const x=ap.x,z=ap.z,u=clamp((475-d)/270);
  const off=lerp(-BR-24,3,ss(0,.9,u))+sin(PI*u)*88,y=dune(x,z)+off;if(place)Worm.place(x,y,z,ap.w,fwd(ap.w),true);else Worm.move(x,Worm.pos.y+(y-Worm.pos.y)*.2,z,ap.w)}
function crater(x,z,k=1){const g=dune(x,z);Scar.dig(x,z,33,6.5*k,3.2*k);Snd.boom();G.shake=1.1*k;eruption(x,g,z,k)}
function openQte(){const pool=['KeyW','KeyA','KeyS','KeyD','Space'].filter(k=>k!==Ap.last);const k=pool[floor(rnd(pool.length))];Ap.last=k;const T=max(.78,1.5-G.level*.09-Ap.i*.06);Ap.q={k,t:T,T};$('qkey').textContent=qname(k);$('qkey').className=qname(k).length>2?'long':'';$('qlab').textContent=QS[Ap.i][1];show('qte',true);G.slowT=.28;Snd.heart()}
function answer(code){const q=Ap.q;if(!q)return;if(code===q.k){Snd.key(true);Ap.q=null;show('qte',false);G.slowT=1;Ap.i++;if(Ap.i===2)Line.twirl();if(Ap.i===3)Line.fire(-Ap.side);if(Ap.i===4)startMount()}else failQte()}
function failQte(){Line.off();Ap.q=null;Snd.key(false);show('qte',false);const c=Ap.w-PI;knock('You flinched. Its side caught you.',-Ap.side*cos(c),Ap.side*sin(c),46);/* it does not stop for you: it finishes its run */Ap.miss=true}
Modes.approach=(dt,rdt)=>{const c=U.uCym.value,L=U.uL.value,p=Worm.pos;c.z=damp(c.z,0,.8,dt);Ap.d-=Ap.sp*dt;moveApproach();P.pos.y=groundH(P.pos.x,P.pos.z);
  L.x=p.x;L.y=p.z;L.z=120;L.w=damp(L.w,.8,1,dt);wake(dt,70,Ap.out?1.3:.5);shed(dt);
  F.trem=clamp(1.05-Ap.d/600,.2,1);Worm.open=Ap.d<455&&Ap.d>150?1:.06;
  if(!Ap.out&&p.y+BR>dune(p.x,p.z)){Ap.out=true;crater(p.x,p.z);Snd.roar(1.2);if(!Ap.q)G.slowT=.42}
  if(Ap.out&&!Ap.q&&Ap.d<345&&G.slowT===.42)G.slowT=1;
  if(!Ap.splash&&Ap.d<232){Ap.splash=true;crater(p.x,p.z,1.1)}
  if(Ap.q){Ap.q.t-=rdt;$('qr').setAttribute('r',62+38*max(0,Ap.q.t/Ap.q.T));$('qr').setAttribute('stroke',Ap.q.t<Ap.q.T*.35?'#ff7a45':'#7ff0dc');if(Ap.q.t<=0)failQte()}else if(Ap.i<4&&Ap.d<QS[Ap.i][0])openQte()};
