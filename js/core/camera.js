'use strict';
/* ───────────── camera ───────────── */
/* deepest a point sits inside the hide near the rider, 0 = clear; leaves the way out in hideOut */
const hf={P:V(),T:V(),S:V(),N:V()},hideOut=V(),hp=V();
function inHide(p,m){const W=G.state==='pass'&&Pass.m||Worm;let b=0;for(let s=SEAT-26;s<=SEAT+44;s+=2){W.frame(s,hf);hp.copy(p).sub(hf.P);if(abs(hp.dot(hf.T))>2.2)continue;const r=W===Worm?bodyR(s):W.r(s),A=r*1.06+m,B=r*.94+m,x=hp.dot(hf.S)/A,y=hp.dot(hf.N)/B,q=hypot(x,y);if(q<1&&(1-q)*B>b){b=(1-q)*B;hideOut.copy(hf.S).multiplyScalar(x*.5).addScaledVector(hf.N,max(.35,y)).normalize()}}return b}
let camLift=0,camUp=0;const cl0=V(),cl1=V();
let camCut=true;const off=V(6,3,6),look=V(),dOff=V(),dLook=V(),lastBase=V(),base=V(),UPV=V(0,1,0);let lastCy=0,camK=1;
function cam(dt,rdt){const s=G.state,cy=G.cy,cp=G.cpit;let k=6,fov=52,foc=8,ap=1.7;const nb=s==='doom'||s==='dead'?'d':'p';base.copy(nb==='d'?Dm.p:P.pos);if(nb!==G.base){off.add(lastBase).sub(base);look.add(lastBase).sub(base);G.base=nb}lastBase.copy(base);
  if(Cine.shoot(rdt)){lastCy=G.cy;camCut=true;return}
  /* Yaw is applied rigidly to the whole rig before any smoothing. Blending offsets in a straight line
     instead would drag the camera through the player on a half turn and leave it stuck facing backwards. */
  {const d=cy-lastCy;lastCy=cy;if(d&&(s==='walk'||s==='tap'||s==='ride'||s==='leap'||s==='fly'||s==='pass')){off.applyAxisAngle(UPV,d);look.applyAxisAngle(UPV,d)}}
  /* below c0 the camera stays put, just off the sand, and only the view tips up into the sky */
  const free=s==='walk'||s==='tap'||s==='ride'||s==='leap'||s==='pass',c0=free?max(cp,-.12):cp,up=free?max(0,-.12-cp):0,sky1=ss(.08,.45,up);
  const orbit=(d,h,ah,lh,side=0)=>{dOff.set(-sin(cy)*cos(c0)*d+cos(cy)*side,sin(c0)*d+h,-cos(cy)*cos(c0)*d-sin(cy)*side);dLook.set(sin(cy)*ah,lh-sin(c0)*ah*.5+Math.tan(up)*(ah+d),cos(cy)*ah)};
  if(s==='title'&&Menu.on==='me'){const a=Menu.face();const w=Menu.wide?1:0,d=lerp(3.1,4.7,w);dOff.set(sin(a)*d,lerp(1.5,1.62,w),cos(a)*d);dLook.set(-cos(a)*lerp(.42,.62,w),lerp(1.08,1.12,w),sin(a)*lerp(.42,.62,w));k=3.5;fov=39;foc=d;ap=.5}
  else if(s==='title'){const a=.55+sin(G.t*.05)*.18;dOff.set(-sin(a+1.9)*7.5-1.5,1.1,-cos(a+1.9)*7.5);dOff.y=max(1.1,groundH(base.x+dOff.x,base.z+dOff.z)-base.y+.8);dLook.set(sin(a+1.9)*20,5.5,cos(a+1.9)*20);k=1;fov=44;foc=8;ap=1.4}
  else if(s==='walk'){orbit(6.2+min(P.speed,9)*.12,1.15,8,1.9,-.9);k=9;fov=52+min(P.speed,9)*.6+(Boost.on?6*Boost.th:0);foc=6.6;ap=1.5}
  else if(s==='tap'){const z=1+Tap.call*.004;orbit(5*z,1.1,14,2.7,-1.5);k=2.5;fov=48-Tap.call*.06;const wd=hypot(Worm.pos.x-P.pos.x,Worm.pos.z-P.pos.z);foc=lerp(6,14,Tap.call/100);ap=2.1;void wd}
  else if(s==='approach'){const c=Ap.w-PI,l=-Ap.side*2.2;dOff.set(-Ap.dir.x*7.5+cos(c)*l,.75,-Ap.dir.z*7.5-sin(c)*l);dOff.multiplyScalar(1+ss(40,190,Ap.d)*.55);v1.copy(Worm.pos).sub(P.pos);v1.y+=8;const d=v1.length();v1.multiplyScalar(26/d);v1.y=min(v1.y,13);dLook.copy(v1);dLook.y+=1.4;if(Ap.d<30){dLook.set(Ap.dir.x*12+cos(c)*Ap.side*13,7,Ap.dir.z*12-sin(c)*Ap.side*13)}k=3;fov=lerp(68,38,ss(20,210,Ap.d));foc=Ap.q&&Ap.i%2===0?8:max(9,Ap.d*.8);ap=3.4}
  else if(s==='mount'){/* low and outside while it drags you, swinging in behind as you reach the top */
    fwd(Worm.yaw,v1);const h=Mt.ph,o=Mt.sd,ox=v1.z*o,oz=-v1.x*o,g=h==='brace'?[4.6,2.6,1.1,9,3.6]:h==='ski'?[4.8,2.8,1.5,7,1.6]:h==='swing'?[4.6,5.2,1.6,4,2.2]:h==='climb'?[5.2,4.2,2.0,4,1.6]:[5.8,.6,2.5,16,1.6];
    dOff.set(-v1.x*g[0]+ox*g[1],g[2],-v1.z*g[0]+oz*g[1]);dLook.set(v1.x*g[3]-ox*2,g[4],v1.z*g[3]-oz*2);k=h==='brace'?4:7;fov=h==='ski'?72:h==='plant'?58:62;foc=6;ap=1.1}
  else if(s==='ride'||s==='pass'&&Pass.slot<9){orbit(5.3+G.speed*1.1-Rd.push*.7,1.55,30,2.2,-Rd.lean*1.1-Rd.yv*1.6);k=6;fov=58+G.speed*13+Rd.push*10;foc=6.6;ap=1.1}
  else if(s==='fly'||s==='pass'){const k1=G.speed;const gr=s==='fly'&&Fly.ph!=='air';orbit(gr?Fly.ph==='peck'?21:Fly.ph==='sit'?13:8.5:17+5*k1,gr?2.6:3.6,gr?14:34,gr?1.8:2.6,s==='fly'?Fly.bank*2.2:0);k=6;fov=58+24*k1;foc=20;ap=.6}
  else if(s==='gone'||s==='fell'){orbit(6.8,1.9,9,.6);k=3;fov=60;foc=7;ap=.8}
  else if(Whole.on&&Whole.w&&G.st<2){/* you in the air, near and small, and the head of it behind you */v1.copy(Whole.w.pos).sub(P.pos);const h=hypot(v1.x,v1.z)||1,a=atan2(v1.x,v1.z)+.16+G.st*.10,d=8.5;dOff.set(-sin(a)*d,.1,-cos(a)*d);dLook.set(v1.x/h*30,clamp(v1.y/h,-.25,.5)*30+2.5,v1.z/h*30);k=4.5;fov=50;foc=11;ap=1.2}
  else if(s==='leap'){orbit(15,4,10,1);k=2;fov=56;foc=15}
  else{const gu=s==='gulp',mw=gu?Net.peers.get(Gulp.id)?.worm?.m?.pos||P.pos:Worm.pos,Up=Dm.up||gu;if(gu&&Gulp.t<.05&&!Gulp.eaten)Dm.cam=G.cy+.5;const a=Dm.cam,d=Up?118:9;dOff.set(sin(a)*d,Up?2.6:1.5,cos(a)*d);if(Up){dLook.copy(mw).sub(Dm.p);dLook.y=max(8,dLook.y+16);dLook.multiplyScalar(.85);k=4;fov=66;foc=118;ap=5}else{dLook.set(0,1.1,0);k=1.6;fov=42;foc=9;ap=3}
    if(Up&&!Dm.cut){Dm.cut=true;off.copy(dOff);look.copy(dLook)}}
  if(sky1>0){foc=lerp(foc,400,sky1);ap*=1-.7*sky1}/* the planets come into focus */
  if(s!=='doom'&&s!=='dead'&&s!=='gulp')Dm.cut=false;if(camCut){off.copy(dOff);look.copy(dLook);camCut=false}
  const e=1-exp(-k*rdt);off.lerp(dOff,e);look.lerp(dLook,e);G.fov=damp(G.fov,fov,3,rdt);G.focus=damp(G.focus,foc,3.2,rdt);G.ap=damp(G.ap,ap,2,rdt);
  camera.position.copy(base).add(off);const g=groundH(camera.position.x,camera.position.z)+.55;if(camera.position.y<g)camera.position.y=g;
  if(s==='walk'){/* the coil has weight: the view hangs back as you rise and dips when you land */camera.position.y+=(Boost.lag-Boost.alt)*.42-Boost.sq*.32;const g1=groundH(camera.position.x,camera.position.z)+.5;if(camera.position.y<g1)camera.position.y=g1}
  /* in a cave the camera comes in at once when rock is behind it, and eases back out */
  if(s==='walk'||s==='tap'||s==='fly'||s==='pass'&&Pass.slot===9){const flat=s==='fly'||s==='pass',seen=c=>flat?Rock.sight(v2,c):min(Rock.sight(v2,c),Solids.sight(v2,c));v2.copy(base);v2.y+=flat&&P.vis===false?2.6:1.55;let f=seen(camera.position),up=0;/* on open rock, look over the hump behind you instead of closing in */if(f<.8&&!(P.cave>.2)){let b=f;for(const u of[1.2,2.6,4.5,7]){cl1.copy(camera.position);cl1.y+=u;const g=seen(cl1);if(g>b+.1){b=g;up=u}if(b>.95)break}}camUp=damp(camUp,up,up>camUp?9:2.5,rdt);if(camUp>.02){camera.position.y+=camUp;f=seen(camera.position)}camK=f<camK?f:damp(camK,f,3,rdt);if(camK<.999)camera.position.lerpVectors(v2,camera.position,camK)}else camK=1;
  Clash.eye(camera.position);
  /* riding: stay outside the hide, and high enough that no hump comes between you and the rider */
  if(s==='ride'||s==='pass'&&Pass.m&&Pass.u>=1||s==='mount'&&Mt.ph!=='brace'&&Mt.ph!=='ski'){cl0.copy(P.pos).addScaledVector(fr.N,1.5);cl1.copy(camera.position);let up=0;for(let k=0;k<14;k++){camera.position.copy(cl1).addScaledVector(UPV,up);let bad=inHide(camera.position,1.0)>0;for(let i=1;i<4&&!bad;i++)bad=inHide(v2.lerpVectors(cl0,camera.position,i/4),.12)>0;if(!bad)break;up+=.55}
    camLift=up>camLift?damp(camLift,up,16,rdt):damp(camLift,up,2.2,rdt);camera.position.copy(cl1).addScaledVector(UPV,camLift);for(let k=0;k<4;k++){const d=inHide(camera.position,.7);if(d<=0)break;camera.position.addScaledVector(hideOut,d*1.25+.05)}}else camLift=0;
  v1.copy(base).add(look);camera.lookAt(v1);
  G.shake=max(0,G.shake-rdt*.9);const q=(G.shake*G.shake*.035+G.tremor*G.tremor*.007)*Opt.shake,t=performance.now()*.001;camera.rotateX((n3(t*17,1,0)-.5)*q*2);camera.rotateY((n3(t*17,5,0)-.5)*q*2);camera.rotateZ((n3(t*14,9,0)-.5)*q*2+(s==='ride'?Rd.yv*.2+Rd.lean*.03:s==='fly'?Fly.bank*.28:0));
  camera.fov=G.fov;camera.updateProjectionMatrix();camera.updateMatrixWorld()}
