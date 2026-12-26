'use strict';
/* ───────────── your place in the desert ─────────────
   Saved every few seconds while you stand on open sand, so it can never put you back inside rock or mid-air. */
const Save={d:null,t:3,
  load(){try{const d=JSON.parse(localStorage.getItem('undersong.place')||'null');if(d&&[d.x,d.z,d.yaw,d.day].every(Number.isFinite)&&abs(d.x)<1e5&&abs(d.z)<1e5)this.d=d}catch{}return this.d},
  write(){if(this.d)try{localStorage.setItem('undersong.place',JSON.stringify(this.d))}catch{}},
  tick(dt){if((this.t-=dt)>0||G.state!=='walk'||Boost.air||P.rock||P.cave>.1||Sink.stuck)return;this.t=5;const S=Flicker,k=S.mine&&S.mode==='park'&&!S.rock;
    this.d={x:P.pos.x,z:P.pos.z,yaw:G.cy,day:Day.t,ship:k?{x:S.pos.x,y:S.pos.y,z:S.pos.z,fuel:S.fuel,q:S.q.toArray()}:null};this.write()},
  /* before the world is built */
  place(){const d=this.d;if(!d)return;P.pos.set(d.x,0,d.z);Day.t=clamp(d.day,0,.9999);const s=d.ship,S=Flicker;if(s&&[s.x,s.y,s.z,s.fuel,...(s.q||[NaN])].every(Number.isFinite)){S.pos.set(s.x,s.y,s.z);S.q.fromArray(s.q);S.fuel=clamp(s.fuel,0,100);S.mode='park';S.mine=true;S.rock=false;S.root.visible=true}},
  /* skylode, songs and settings stay; only the place is forgotten */
  over(){this.d=null;try{localStorage.removeItem('undersong.place')}catch{}P.pos.set(0,dune(0,0),0);Day.t=.1008*.62;Worm.hide();const S=Flicker;S.mine=false;S.mode='away';S.t=25;S.fuel=100;S.root.visible=false;fcx=1e9;camCut=true}};
Save.load();Song.load();Lode.settle();if(Save.d)Day.t=clamp(Save.d.day,0,.9999);Storm.load();
