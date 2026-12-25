'use strict';
/* Everything the worm does to loose sand: the wake, the riding plumes, and sand sheeting off a breach. */
let wakeAcc=0,plumeAcc=0,shedAcc=0;const wq={};
function wake(dt,speed,near=1){if(!Worm.active)return;wakeAcc+=dt*min(speed,70)*1.1*near;while(wakeAcc>1){wakeAcc--;const s=random()<.45?rnd(0,50):rnd(0,LEN*.7),c=Worm.at(s,wq),g=dune(c.x,c.z),r=bodyR(s),top=c.y+r-g;if(top<-26||c.y-r>g+4)continue;
  const side=random()<.5?-1:1,w=c.w,lat=side*r*rnd(.8,1.2)*(top>0?1:.6),x=c.x+cos(w)*lat,z=c.z-sin(w)*lat,p=top>0?1:.4;
  Dust.add(x,g+1,z,cos(w)*side*rnd(3,12)*p,rnd(4,14)*p,-sin(w)*side*rnd(3,12)*p,rnd(5,15)*(.6+.4*p),rnd(1.6,3.8),.34);
  for(let k=0;k<2;k++)Grain.add(x,g+.5,z,cos(w)*side*rnd(3,16)*p,rnd(6,20)*p,-sin(w)*side*rnd(3,16)*p,rnd(.08,.34),2.4)}}
/* rooster tails either side of the rider. k: 0 idle, 1 cruising, 2 hastened. inner: side it is turning toward */
function plume(dt,k,inner,m=Worm){plumeAcc+=dt*(46+48*k);while(plumeAcc>1){plumeAcc--;const s=rnd(-125,25),side=random()<.5+inner*.3?1:-1,c=m.at(max(0,s),wq),w=c.w,f=s<0?-s:0,r=BR*rnd(.92,1.12),x=c.x+cos(w)*side*r+sin(w)*f,z=c.z-sin(w)*side*r+cos(w)*f,g=dune(x,z),up=rnd(38,72)*(.62+.34*k),ou=rnd(12,34)*(.6+.35*k),fo=m.spd*rnd(.55,.95);
  Dust.add(x,g+2,z,cos(w)*side*ou+sin(w)*fo,up,-sin(w)*side*ou+cos(w)*fo,rnd(9,21),rnd(1.8,3.4),.40);
  for(let q=0;q<4;q++)Grain.add(x,g+2,z,cos(w)*side*ou*rnd(.6,1.5)+sin(w)*fo,up*rnd(.8,1.6),-sin(w)*side*ou*rnd(.6,1.5)+cos(w)*fo,rnd(.12,.5),rnd(2,3.6))}}
/* a wall of sand going up around a hole the size of a building */
function eruption(x,g,z,k){for(let i=0;i<150*k;i++){const a=rnd(6.283),r=rnd(8,34),c=cos(a),s=sin(a),u=random();Dust.add(x+c*r,g+rnd(0,6),z+s*r,c*rnd(6,34)*k,rnd(14,95)*k*(1-u*.6),s*rnd(6,34)*k,rnd(11,27),rnd(2.6,5.2),.48);for(let q=0;q<5;q++)Grain.add(x+c*r,g+1,z+s*r,c*rnd(4,30),rnd(24,72)*k,s*rnd(4,30),rnd(.2,.75),rnd(3,5))}}
/* sand pouring off the parts of it that are in the air */
function shed(dt){shedAcc+=dt*75;while(shedAcc>1){shedAcc--;const s=rnd(0,430),c=Worm.at(s,wq),r=bodyR(s),g=dune(c.x,c.z);if(c.y-r<g+6)continue;const a=rnd(-1,1),x=c.x+cos(c.w)*a*r,z=c.z-sin(c.w)*a*r,y=c.y-r*sqrt(1-a*a)*.9;
  Dust.add(x,y,z,rnd(-2,2),rnd(-16,-7),rnd(-2,2),rnd(6,14),rnd(2,3.6),.5);for(let q=0;q<5;q++)Grain.add(x+rnd(-4,4),y,z+rnd(-4,4),rnd(-1,1),rnd(-8,0),rnd(-1,1),rnd(.1,.4),rnd(2,4))}}
