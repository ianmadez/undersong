'use strict';
/* ───────────── pose ─────────────
   The root sits where the boots stand. Hips, spine and head are placed first, then legs and arms are
   solved to their targets. While riding, the boots never leave the hide: leaning moves the hips and
   spine over them, and the legs bend to suit. In local space +x is left, +z is forward. */
const blowV=V(),T1=V(),T2=V(),T3=V(),T4=V(),T5=V(),poleK=V(0,.1,1),poleE=V(0,-.7,-.8),poleR=V(0,-.25,-1),HW=[V(),V()];
function pose(dt){const m=Man,s=G.state,t=G.t,riding=s==='ride'||s==='pass'&&Pass.u>=1,mt=s==='mount',air=!riding&&!mt&&(P.air||s==='walk'&&Boost.air);m.root.visible=P.vis&&!(s==='walk'&&camK<.2);/* no room for the camera: look past yourself, not through your own head */m.root.position.copy(P.pos);m.staff.visible=true;
  if(riding){M4.makeBasis(fr.S,fr.N,fr.T);m.root.quaternion.setFromRotationMatrix(M4)}else if(mt)m.root.quaternion.copy(Mt.q);else m.root.rotation.set(air?(s==='walk'?.12+Boost.vy*.02:sin(G.st*3)*.25):0,P.yaw,0);
  const sp=clamp(P.speed/9.5),w=clamp(P.speed/2),ph=P.ph,hitA=clamp(P.strike/.32),lift=s==='tap'?(hitA<1?.34*Math.pow(hitA,3)*(hitA<.05?0:1):.34):0,Q=s==='walk'?P.quiet||0:0,mp=Mt.ph;
  let lean=0,crouch=0,tw=0,roll=0,hx=0,hz=0,bob=0;
  if(riding){const L=Rd.lean,a=abs(L);/* low, side-on stance; the weight goes out over the boot and the shoulders go further still */
    hx=Rid.x-L*.10;hz=-.10-Rd.push*.04;crouch=.27+.10*a+.05*Rd.push-Rid.y+.012*sin(t*9)*G.speed;lean=.34+Rd.push*.30+G.speed*.08+.10*a;roll=L*.52+Rid.vx*-.05;tw=-.22-L*.38}
  else if(mt){if(mp==='brace'){crouch=.12+.2*Mt.pull;lean=.12-.2*Mt.pull;hz=-.12*Mt.pull}else if(mp==='ski'){const d=Mt.drag;crouch=lerp(.2,.34+.03*sin(t*23),d);hz=lerp(-.1,-.30,d);lean=lerp(-.05,.10,d);roll=-.12*Mt.sd*d}else if(mp==='swing'){crouch=.2;lean=.3}else if(mp==='climb'){crouch=.26+.05*sin(ph*2);lean=.62;tw=.2*sin(ph)}else{const u=clamp(Mt.t/MOUNT.plant),d=ss(.1,.4,u)*(1-ss(.65,1,u)*.55);crouch=.27+.36*d;lean=.34+.75*d;hz=-.10}}
  else if(s==='tap'){crouch=.07+.1*(1-hitA);lean=.16+.13*(1-hitA)}else if(s==='approach'){const h=Line.st;crouch=h==='fly'?.2:.12;lean=h==='fly'?.32:.1;tw=h==='twirl'?.25*sin(Line.t*9):h==='fly'?-.35:0}
  else{lean=lerp(.05+sp*.32,.2+Gait.dip*1.1,Q)+Sink.v*.12;crouch=lerp(.04+.03*w+sp*.05,.17+Gait.dip,Q);tw=sin(ph)*.13*w*(1-Q)+Q*(Gait.lead?-.28:.28)*(Gait.m?sin(PI*Gait.u):.3);roll=Q*Gait.sway;bob=lerp(abs(sin(ph))*.045*w,Gait.h,Q);if(s==='walk'){crouch=clamp(crouch+Boost.sq*.34,-.02,.62);lean+=Boost.sq*.42}}
  /* an emote bends the finished pose towards its own */const E=Emote.i>=0&&Emote.u>0?Emote.calc():null,eu=Emote.u;if(E){const seated=riding;if(!seated){crouch=lerp(crouch,E.c||crouch,eu);hx=lerp(hx,E.hx,eu);lean=lerp(lean,E.lean||lean,eu);roll=lerp(roll,E.roll,eu);bob*=1-eu;if(E.spin)m.root.rotation.y+=E.spin;if(E.flip||E.y){/* turns about the hips, not the boots */const h=.85;m.root.rotation.x=E.flip;m.root.position.y+=E.y*eu+h-h*cos(E.flip);m.root.position.x-=sin(P.yaw)*h*sin(E.flip);m.root.position.z-=cos(P.yaw)*h*sin(E.flip)}}tw=lerp(tw,E.tw||tw,eu)}
  m.up.position.set(hx,.96-crouch+bob,hz);m.up.rotation.set(lean,tw,roll);m.head.rotation.set(-lean*.75+(s==='approach'?-.22*G.tremor:0),riding?-tw*.8+Rd.lean*.25:0,sin(t*.7)*.03-roll*.55);if(E)m.head.rotation.x+=E.nod*eu;m.up.updateMatrix();M4.copy(m.up.matrix).invert();
  /* legs */
  for(let i=0;i<2;i++){const k=i?-1:1,a=ph+(i?PI:0),L=m.legs[i];L.o.set(k*.1+hx,.94-crouch+bob,hz);let pole=poleK;
    if(riding){const st=Rid.step[i];T1.set(k*(.27+.17*st),.02+.07*sin(PI*st)*(1-st),i?-.36:.34);pole=T5.set(k*.55,.1,1)}
    else if(mt&&mp==='ski')T1.set(k*.17,.02,lerp(k*.24,.34+k*.10,Mt.drag));else if(mt&&mp==='swing')T1.set(k*.15,.22,.38-k*.1);else if(mt&&mp==='climb'){const up=max(0,cos(a));T1.set(k*.14,.02+up*.26,sin(a)*.42)}else if(mt&&mp==='plant'){T1.set(k*.27,.02,i?-.36:.34);pole=T5.set(k*.55,.1,1)}
    else if(mt)T1.set(k*.2,.02,i?-.24:.26);else if(air)T1.set(k*.13,.3+(i?.15:0),i?.2:-.28);else if(s==='tap'||s==='approach')T1.set(k*.19,.02,i?-.16:.2);
    else{const up=max(0,cos(a));T1.set(k*.095,-.055*(1-up)+up*(.12+sp*.2)*w,sin(a)*(.27+sp*.2)*w);if(Q>.01&&Gait.on){const f=Gait.feet[i],dx=f.x-P.pos.x,dz=f.z-P.pos.z,c=cos(P.yaw),n=sin(P.yaw);T1.lerp(T2.set(dx*c-dz*n,f.y-.04,dx*n+dz*c),Q)}}
    if(E&&E.L&&!riding){T1.lerp(E.L[i],eu);if(E.pole)pole=T5.set(k*1.2,.25,.35)}Rig.l[i].t.copy(T1);Rig.l[i].p.copy(pole);m.ik(L,T1,pole)}
  /* arms: T1 left hand, T2 right hand, in root space, then into the torso's */
  let pole=poleE;const back=E&&E.back&&eu>.3||riding||mt||air||s==='approach'&&Line.st!=='off';
  if(back){m.staff.position.set(.22,.75-crouch,-.26+hz);m.staff.rotation.set(.1,0,1.0)}
  if(riding){/* the line away from the lean is hauled to the hip, the other runs out along the arm */const L=Rd.lean,pl=.35+Rd.push*.25,a=clamp(pl+L*.75),b=clamp(pl-L*.75),y=1.02-crouch;
    T1.set(hx+lerp(.27,.30,a),y+lerp(.02,-.02,a)+L*-.05,hz+lerp(.62,.20,a));T2.set(hx-lerp(.27,.30,b),y+lerp(.02,-.02,b)+L*.05,hz+lerp(.62,.20,b));pole=poleR;Rein[0].pull=a;Rein[1].pull=b}
  else if(mt&&mp==='plant'){const u=clamp(Mt.t/MOUNT.plant),d=ss(.05,.3,u)-ss(.3,.42,u)*1.5+ss(.6,1,u)*.5;T1.set(.3,1.0-crouch+d*.75,.55);T2.set(-.3,1.0-crouch+d*.75,.55)}
  else if(mt||s==='approach'&&Line.st==='set'){/* both hands on the line, pointing down it; climbing goes hand over hand */
    T3.copy(Line.h.position).sub(P.pos).applyQuaternion(Q1.copy(m.root.quaternion).invert());T3.normalize();const q=mp==='climb'&&mt?sin(ph)*.17:0;T4.set(hx,1.32-crouch,hz+.04);T1.copy(T4).addScaledVector(T3,.42+q);T2.copy(T4).addScaledVector(T3,.42-q);T1.x+=.05;T2.x-=.05}
  else if(s==='approach'&&Line.st==='twirl'){const a=Line.t*9;T1.set(.34,.98,.26);T2.set(-.26+cos(a)*.1,1.88,.08+sin(a)*.1)}
  else if(s==='approach'&&Line.st==='fly'){T1.set(.28,1.05,.35);T2.set(-.16,1.5,.6)}
  else if(s==='tap'){m.staff.position.set(0,lift,.52);m.staff.rotation.set(.04,0,0);T1.set(.03,1.28+lift*.8,.5);T2.set(-.03,1.05+lift*.8,.5)}
  else if(air){const lo=s==='walk';T1.set(lo?.52:.4,lo?1.02:1.72,lo?.02:.32);T2.set(lo?-.52:-.42,lo?1.0:1.6,lo?.0:.3)}
  else{const st=sin(ph)*w,tl=s==='walk'?Thump.lift():0;if(!back){m.staff.position.set(-.34,.04+max(0,st)*.12+tl,.22+st*.2);m.staff.rotation.set(.06-st*.1,0,0)}T2.set(-.34,1.18+max(0,st)*.1+tl*.8,.2+st*.12);T1.set(.27,.86,-st*.26+.05)}
  if(E){if(E.A[0])T1.lerp(E.A[0],eu);if(E.A[1])T2.lerp(E.A[1],eu);if(E.st&&!riding){const q=E.st;m.staff.position.lerp(T4.set(q[0],q[1],q[2]),eu);m.staff.rotation.set(m.staff.rotation.x*(1-eu),0,m.staff.rotation.z*(1-eu))}}T1.applyMatrix4(M4);T2.applyMatrix4(M4);Rig.a[0].t.copy(T1);Rig.a[1].t.copy(T2);Rig.a[0].p.copy(pole);Rig.a[1].p.copy(pole);m.ik(m.arms[0],T1,pole);m.ik(m.arms[1],T2,pole);m.root.updateMatrixWorld(true);
  for(let i=0;i<2;i++)HW[i].copy(m.arms[i].h.position).applyMatrix4(m.up.matrixWorld);
  T3.setFromMatrixColumn(m.root.matrixWorld,0);const gust=9+7*sin(t*.31)*sin(t*.13+2),fast=riding||mt&&mp!=='brace';for(const q of strips){q.s.m.visible=P.vis;T4.copy(q.o).applyMatrix4(m.up.matrixWorld);q.s.update(T4,T3,dt,t,gust,!P.air&&!riding,fast?blowV.set(-fr.T.x*70,14,-fr.T.z*70):null)}
  if(dt>0){Line.tick(dt,HW[1]);if(s==='ride')for(let i=0;i<2;i++)reinTick(dt,HW[i],i,Rein[i].pull)}}
