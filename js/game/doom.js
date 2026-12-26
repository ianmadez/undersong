'use strict';
/* ───────────── eaten: a held silence while the ground sinks, then all of it at once ───────────── */
/* how long you see it go back in before the dark */const DIVE=1.7;
const Dm={hit:0,hp:V(),p:V(),v:V(),up:false,why:'',cam:0,closed:false};
function startDoom(why){$('dh').textContent='Swallowed';Line.off();reinsOff();const riding=P.air;Dm.why=why;Dm.up=false;Dm.hit=0;Dm.closed=false;Dm.riding=riding;setState('doom');G.slowT=1;Dm.cam=G.cy+.5;Dm.hx=0;if(riding){const x=P.pos.x+fr.S.x*96,z=P.pos.z+fr.S.z*96;Mt.a.copy(P.pos);Mt.b.set(x,groundH(x,z),z);Reef.slide(Mt.b,BR+14);Mt.b.y=groundH(Mt.b.x,Mt.b.z);Dm.p.copy(Mt.b)}else Dm.p.copy(P.pos);
  for(const g of gates)g.g.visible=false;lore('Why has it gone so quiet?',2.2);G.tremor=0;G.noise=0;/* everybody standing with you is told, and has three seconds */Net.ev({t:'gulp',x:Dm.p.x,z:Dm.p.z})}
/* `lie`: leave the body where it fell */
function die(lie){if(!lie){Rag.stop();Rag.k=0}setState('dead');$('fade').style.opacity=1;$('dtxt').textContent=Dm.why+(n=>n?` Your staff still holds ${n===1?'one murrow\'s song':`the songs of ${n} murrows`}.`:' Your staff is empty.')(Song.count());setTimeout(()=>{if(G.state==='dead')Menu.open('dead')},700);if(document.exitPointerLock)document.exitPointerLock()}
/* it does not stop in the air because you did */
/* and it comes down head first. The ground is thrown out and up all round the hole, a low wall of dust runs outwards, and sand keeps
   being dragged up for as long as the body is still going in */
function plunge(x,z){const g=dune(x,z);Dm.hit=.001;Dm.hp.set(x,g+14,z);crater(x,z,1);spout(x,z,1.1);G.shake=1.5;Vib.mine(1);rip[ripI].set(x,z,0,1);ripI=(ripI+1)%4;for(let i=0;i<120;i++){const a=i/120*6.283+rnd(.05),c=cos(a),s=sin(a),v=rnd(26,74),r=rnd(18,34);Dust.add(x+c*r,dune(x+c*r,z+s*r)+rnd(1,6),z+s*r,c*v,rnd(2,12),s*v,rnd(9,20),rnd(3.5,6.5),.55,rnd(.1,.4))}for(let i=0;i<260;i++){const a=rnd(6.283),v=rnd(8,46);Grain.add(x+cos(a)*24,g+2,z+sin(a)*24,cos(a)*v*.6,rnd(14,62),sin(a)*v*.6,rnd(.12,.5),rnd(2,4.5))}}
function going(dt){if(!Dm.hit||Dm.hit>7)return;Dm.hit+=dt;const h=Dm.hp,k=1-ss(4,7,Dm.hit);for(let i=0;i<3;i++)if(random()<.7*k){const a=rnd(6.283),c=cos(a),s=sin(a),r=rnd(22,36),X=h.x+c*r,Z=h.z+s*r;Dust.add(X,dune(X,Z)+1,Z,c*rnd(6,20),rnd(8,26),s*rnd(6,20),rnd(7,15),rnd(2.4,4.4),.42,rnd(0,.35));Grain.add(X,dune(X,Z)+1,Z,c*rnd(2,12),rnd(8,30),s*rnd(2,12),rnd(.1,.35),2.4)}}
Modes.dead=dt=>{going(dt);if(!Dm.up||!Worm.active)return;const p=Worm.pos,w=Worm.yaw,v=Dm.v,g=dune(p.x,p.z);v.y=p.y>g-60?max(-80,v.y-30*dt):damp(v.y,0,2,dt);v.x=damp(v.x,60,1,dt);Worm.move(p.x+sin(w)*v.x*dt,p.y+v.y*dt,p.z+cos(w)*v.x*dt,w);F.trem=.6*clamp(1-G.st/6);if(p.y>g-40)shed(dt*.5);wake(dt,50);if(G.st>9)Worm.sink+=dt*8;if(G.st>18){Worm.hide();Dm.up=false}};
Modes.doom=dt=>{const c=bulge[NW-1],t=G.st,L=U.uL.value;if(Dm.riding){const u=clamp(t/1.5);P.pos.lerpVectors(Mt.a,Mt.b,u);P.pos.y+=sin(u*PI)*9;if(u>=1)P.air=false}
  L.x=Dm.p.x;L.y=Dm.p.z;L.z=60;L.w=damp(L.w,Dm.up?0:1,2,dt);
  if(!Dm.up){const p=Worm.pos,w=Reef.swim(p,Worm.yaw,Worm.yaw,44,.8,dt);Worm.move(SW.x,p.y-30*dt,SW.z,w);const k=ss(1.3,3.0,t);if(!P.air)P.pos.y=groundH(P.pos.x,P.pos.z)-Sink.v*.72-k*.3;F.trem=k*1.15;c.set(Dm.p.x,Dm.p.z,27,-k*5);
    if(random()<k*.9){const a=rnd(6.28),r=rnd(4,22),x=Dm.p.x+cos(a)*r,z=Dm.p.z+sin(a)*r;Dust.add(x,groundH(x,z),z,-cos(a)*3,rnd(1,5),-sin(a)*3,rnd(1,3),1.6,.35);Grain.add(x,groundH(x,z),z,0,rnd(3,8),0,rnd(.05,.12),1.4)}
    if(t>3.1){Dm.up=true;P.air=true;for(let i=0;i<NB;i++)bulge[i].w=0;Dm.v.set(0,128,0);const g=dune(Dm.p.x,Dm.p.z);const rk=Reef.at(Dm.p.x,Dm.p.z,130);/* it falls away from the rock */Worm.place(Dm.p.x,g-150,Dm.p.z,rk?atan2(Dm.p.x-rk.x,Dm.p.z-rk.z):Dm.cam+PI/2,V(0,1,0));Worm.open=1.25;Worm.mark=1;Snd.roar(1.5);G.slowT=.55;Dm.fv=58;Rag.start(7,1,.3);Dm.g=g;Dm.b=false}}
  else{const v=Dm.v,p=Worm.pos,w=Worm.yaw,g=Dm.g;v.y-=30*dt;const hx=8+max(0,70-v.y)*.42;if(p.y<g+20)v.x=0;else v.x=damp(v.x,hx,1.4,dt);Worm.move(p.x+sin(w)*v.x*dt,p.y+v.y*dt,p.z+cos(w)*v.x*dt,w);F.trem=1;c.set(Dm.p.x,Dm.p.z,46,7);shed(dt*.6);
    if(!Dm.b&&p.y+62>g){Dm.b=true;crater(Dm.p.x,Dm.p.z,1.1)}
    if(p.y>g-80&&random()<.85){const a=rnd(6.28);Dust.add(Dm.p.x+cos(a)*32,g+1,Dm.p.z+sin(a)*32,cos(a)*14,rnd(5,18),sin(a)*14,rnd(5,11),2.6,.3);const y=rnd(g,max(g+1,p.y));for(let i=0;i<3;i++)Grain.add(Dm.p.x+cos(a+i)*28,y,Dm.p.z+sin(a+i)*28,cos(a)*4,0,sin(a)*4,rnd(.12,.45),3)}
    if(!Dm.closed){Rag.tick(dt,false);if(p.y+44<=P.pos.y||Dm.fv>8&&p.y<g-70){/* you go up with the sand, and it catches you on the way */Dm.fv-=30*dt;P.pos.y+=Dm.fv*dt}}
    if(p.y+44>P.pos.y&&!Dm.closed){Worm.frame(0,fr);P.pos.copy(fr.P).addScaledVector(fr.T,44);if(p.y>g+8)Worm.open=0;if(p.y>g+48){Dm.closed=true;P.vis=false;Rag.stop();Snd.boom()}}
    if(p.y>g+4)G.slowT=.85;const g1=dune(p.x,p.z);if(!Dm.hit&&v.y<0&&p.y-34<g1)plunge(p.x+sin(w)*v.x*.3,p.z+cos(w)*v.x*.3);going(dt);if(Dm.hit>DIVE||t>16)die()}};
