'use strict';
/* ───────────── the listening ring ─────────────
   One small dial. You are the dot, up is where you are looking. Rings going out are the vibrations you
   make; the worm is a smooth arc on its true bearing that slides inward and widens as it closes in.
   It only shows clearly when it moves the ground, so a quiet worm fades and a hunting one does not. */
const Vib={p:[],seen:0,rings:[],b:0,r:0,
  mine(k){this.p.push({t:0,k});if(this.p.length>8)this.p.shift()},
  o:[],other(x,z,k){this.o.push({x,z,k,t:0});if(this.o.length>8)this.o.shift()},
  theirs(k=1){this.seen=max(this.seen,k)},
  draw(dt){const c=sg,X=150,s=G.state;c.clearRect(0,0,300,300);c.lineCap='round';const circ=(r,w,col,a)=>{c.globalAlpha=clamp(a);c.lineWidth=w;c.strokeStyle=col;c.beginPath();c.arc(X,X,r,0,7);c.stroke()};
    circ(136,2,'#f3e2cb',.32);c.globalAlpha=.6;c.fillStyle='#f3e2cb';c.beginPath();c.moveTo(X,4);c.lineTo(X-7,17);c.lineTo(X+7,17);c.fill();
    c.globalAlpha=1;c.beginPath();c.arc(X,X,5,0,7);c.fill();
    for(const q of this.p){q.t+=dt*1.15;circ(8+q.t*(40+88*q.k),1.5+4*q.k,q.k>.55?'#ff7a45':'#f3e2cb',(1-q.t)*(.3+.6*q.k))}this.p=this.p.filter(q=>q.t<1);
    for(const q of this.o){/* a friend's staff, at its true bearing */q.t+=dt*1.1;const dx=q.x-P.pos.x,dz=q.z-P.pos.z,d=hypot(dx,dz),r=lerp(14,118,clamp(d/400)),a=-(atan2(dx,dz)-G.cy)-PI/2;c.globalAlpha=clamp((1-q.t)*.9);c.lineWidth=3;c.strokeStyle='#f3e2cb';c.beginPath();c.arc(X+cos(a)*r,X+sin(a)*r,3+q.t*34*q.k,0,7);c.stroke()}this.o=this.o.filter(q=>q.t<1);
    this.seen=max(0,this.seen-dt*.55);if(Worm.active&&!G.leaving&&(s==='walk'||s==='tap'||s==='approach')){const dx=Worm.pos.x-P.pos.x,dz=Worm.pos.z-P.pos.z,d=hypot(dx,dz),n=clamp(1-d/620),b=atan2(dx,dz),r0=lerp(22,128,clamp(d/600)),w=.16+.75*n*n,hot=n>.62;if(!this.live){this.b=b;this.r=r0}this.live=true;this.b+=atan2(sin(b-this.b),cos(b-this.b))*(1-exp(-7*dt));this.r=damp(this.r,r0,7,dt);const a=-(this.b-G.cy)-PI/2;
      c.globalAlpha=clamp(.22+this.seen*.78+n*.35);c.strokeStyle=hot?'#ff7a45':'#7ff0dc';c.lineWidth=5+7*n;c.beginPath();c.arc(X,X,this.r,a-w,a+w);c.stroke()}else this.live=false;
    /* the coil: the faint arc is how long it can lift, and grows with every crystal; the bright one is what is left */
    /* both fill upward from the foot of the dial: the coil on the left, you on the right. In the Flicker it is the hull */
    const arc=(sd,w,k,al,col)=>{const b=PI/2+sd*.13,e=b+sd*w*k;c.globalAlpha=al;c.strokeStyle=col;c.lineWidth=7;c.beginPath();c.arc(X,X,145,min(b,e),max(b,e));c.stroke()};
    if(s==='walk'){const w=2.45*(.18+.82*Boost.cap()/BOOST.most),u=Boost.e/Boost.cap();arc(1,w,1,.22,'#f3e2cb');if(u>.02)arc(1,w,u,.95,u<.25?'#ff7a45':'#7ff0dc')}
    if(s!=='title'){const ship=s==='fly'||s==='pass'&&Pass.slot===9,h=ship?Flicker.hp/100:Health.v;this.h=damp(this.h??1,h,8,dt);const low=this.h<.35,pulse=low?.7+.3*sin(G.t*7):1;arc(-1,2.45,1,.22,'#f3e2cb');if(this.h>.01)arc(-1,2.45,this.h,.95*pulse,low?'#ff7a45':'#f3e2cb')}
    c.globalAlpha=1}};
/* Far off, every so often, it blows a column of sand out of the ground. You see it, then you hear it. */
let spoutT=3;
function spout(x,z,k){const g=dune(x,z);for(let i=0;i<74*k+8;i++){const a=rnd(6.283),c=cos(a),s=sin(a),u=random();Dust.add(x+c*rnd(2,12),g+rnd(0,5),z+s*rnd(2,12),c*rnd(2,8+34*(1-u)),rnd(24,190)*sqrt(k)*u,s*rnd(2,8+34*(1-u)),lerp(30,12,u)*rnd(.6,1.3)*(.6+.4*k),rnd(3.4,7.5),.6,rnd(.4,.85))}
  for(let i=0;i<60*k;i++){const a=rnd(6.283);Grain.add(x+cos(a)*8,g+1,z+sin(a)*8,cos(a)*rnd(2,14),rnd(22,60)*k,sin(a)*rnd(2,14),rnd(.25,.7),rnd(2.5,4.5))}
  const dx=x-P.pos.x,dz=z-P.pos.z,d=hypot(dx,dz);Vib.theirs(1);Snd.spout(d,-sin(atan2(dx,dz)-G.cy),k)}
function heralds(dt,every,k){if((spoutT-=dt)>0)return;spoutT=rnd(every*.65,every*1.4);const w=Worm.yaw,p=Worm.pos;if(!Rock.hit(p.x,p.z,10))spout(p.x+sin(w)*20,p.z+cos(w)*20,k)}
