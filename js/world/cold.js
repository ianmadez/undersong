'use strict';
/* ───────────── the cold nights ─────────────
   About one night in COLD.odds the heat goes out of the desert altogether. You are told at dusk. `k` is how cold the night
   is, `v` how far it has got into you: in the open it climbs, under stone it goes again. It takes your legs and your
   coil until all you can do is crawl to a cave, then your health, down to the last of it. It never kills by itself. The host's nights count for the whole room.
   To see one now, open undersong.html#cold */
const COLD={odds:6,open:95,ride:170,thaw:11,slow:.62};
const Cold={on:false,k:0,v:0,was:0,n:1,bt:0,said:0,test:typeof location!=='undefined'&&/cold/.test(location.hash||''),
  tick(dt){const n=Day.night,s=G.state,out=!['title','dead','doom','fell'].includes(s);
    if(Net.mine){if(this.was<.12&&n>=.12&&s!=='title'){const y=!Storm.on&&(this.test||random()*COLD.odds<1);if(y!==this.on)this.set(y)}else if(this.on&&n<.1&&this.was>=.1)this.set(false)}this.was=n;
    this.k=damp(this.k,this.on&&!Storm.on?ss(.35,.95,n):0,.5,dt);const roof=Rock.cover(P.pos.x,P.pos.z),open=1-ss(.35,.7,roof),q=s==='ride'||s==='pass'?COLD.ride:COLD.open;
    if(out&&this.k>.25&&open>.4)this.v=min(1,this.v+dt*this.k*open/q);else this.v=max(0,this.v-dt/COLD.thaw);if(!this.on&&this.k<.05&&this.v<=0)return;
    if(this.on&&(this.ct=(this.ct||0)-dt)<0){this.ct=2;Storm.find()}
    /* breath */if(out&&this.k>.3&&s!=='fly'&&(this.bt-=dt)<0){this.bt=rnd(2.2,3)*(1-.4*this.v);const x=P.pos.x+sin(P.yaw)*.35,z=P.pos.z+cos(P.yaw)*.35;for(let i=0;i<3;i++)Dust.add(x,P.pos.y+1.58,z,sin(P.yaw)*.7,.25,cos(P.yaw)*.7,.16,1.1,.30)}
    const st=this.v>.98?3:this.v>.6?2:this.v>.25?1:0;if(st>this.said)lore(['','Your fingers have gone stiff.','Your legs are slowing. Get to stone.','You can barely move. The coil will not turn over.'][st],4);else if(!st&&this.said>1)lore('The feeling comes back into your hands.',3);this.said=st},
  set(y){this.on=y;if(y){this.find=0;lore(EVENTS.cold,8)}else if(this.v>0||this.k>.3)lore(EVENTS.thaw,5);if(Net.lead)World.t=0},
  /* what it does to walking, and whether the coil still refills */
  legs(){return(1-COLD.slow*ss(.45,1,this.v))*Health.legs()},
  hint(){return this.on&&this.k>.2&&this.v>.12?Rock.cover(P.pos.x,P.pos.z)>.6?'Stone holds the day. You are warming up':this.v>.6?'You are freezing. Get under stone':'A hard cold. Get inside a reef mountain':''}};
