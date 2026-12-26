'use strict';
/* ───────────── the cold nights ─────────────
   About one night in COLD.odds the heat goes out of the desert altogether. You are told at dusk. `k` is how cold the night
   is, `v` how far it has got into you: in the open it climbs, under stone it goes again. It takes your legs and your
   coil until all you can do is crawl to a cave, then your health, down to the last of it. It never kills by itself. The host's nights count for the whole room.
   To see one now, open undersong.html#cold */
const COLD={odds:6,open:95,ride:170,thaw:11,slow:.62};
const BV=V(),BD=V();
const Cold={on:false,k:0,v:0,was:0,n:1,bt:0,said:0,test:typeof location!=='undefined'&&/cold/.test(location.hash||''),
  tick(dt){const n=Day.night,s=G.state,out=!['title','dead','doom','fell'].includes(s);
    if(Net.mine){if(this.was<.12&&n>=.12&&s!=='title'){const y=!Storm.on&&(this.test||random()*COLD.odds<1);if(y!==this.on)this.set(y)}else if(this.on&&n<.1&&this.was>=.1)this.set(false)}this.was=n;
    this.k=damp(this.k,this.on&&!Storm.on?ss(.35,.95,n):0,.5,dt);const roof=Rock.cover(P.pos.x,P.pos.z),open=1-ss(.35,.7,roof),q=s==='ride'||s==='pass'?COLD.ride:COLD.open;
    if(out&&this.k>.25&&open>.4)this.v=min(1,this.v+dt*this.k*open/q);else this.v=max(0,this.v-dt/COLD.thaw);if(!this.on&&this.k<.05&&this.v<=0)return;
    if(this.on&&(this.ct=(this.ct||0)-dt)<0){this.ct=2;Storm.find()}
    /* breath */if(out&&this.k>.3&&s!=='fly'&&P.vis)this.breathe(this,Man.head,dt,this.v);if(this.k>.3)for(const p of Net.peers.values())if(p.live&&p.root.visible&&hypot(p.pos.x-camera.position.x,p.pos.z-camera.position.z)<45)this.breathe(p.breath??={bt:rnd(2),bo:0},p.f.head,dt,.5);
    const st=this.v>.98?3:this.v>.6?2:this.v>.25?1:0;if(st>this.said)lore(['','Your fingers have gone stiff.','Your legs are slowing. Get to stone.','You can barely move. The coil will not turn over.'][st],4);else if(!st&&this.said>1)lore('The feeling comes back into your hands.',3);this.said=st},
  /* one breath: it leaves the mask in a stream for half a second, spreads, rises a little and goes off with the wind. The colder you are the quicker they come, and the thicker */
  breathe(o,head,dt,v){o.bt-=dt;if(o.bt<0){o.bt=rnd(2.1,2.8)*(1-.45*v);o.bo=.55;o.bn=0}if(o.bo>0){o.bo-=dt;const n=(1-max(0,o.bo)/.55)*(12+6*v);while(o.bn<n){const u=o.bn++/n;head.getWorldPosition(BV);head.getWorldDirection(BD);BV.addScaledVector(BD,.20).y-=.03;const s=lerp(1.5,.7,o.bn/18);Dust.add(BV.x,BV.y,BV.z,BD.x*s+rnd(-.12,.12),BD.y*s+.42+rnd(-.08,.12),BD.z*s+rnd(-.12,.12),rnd(.09,.17),rnd(1.3,2.3),.30+.16*v,-1)}}},bo:0,bn:0,
  set(y){this.on=y;if(y){this.find=0;lore(EVENTS.cold,8)}else if(this.v>0||this.k>.3)lore(EVENTS.thaw,5);if(Net.lead)World.t=0},
  /* what it does to walking, and whether the coil still refills */
  legs(){return(1-COLD.slow*ss(.45,1,this.v))*Health.legs()},
  hint(){return this.on&&this.k>.2&&this.v>.12?Rock.cover(P.pos.x,P.pos.z)>.6?'Stone holds the day. You are warming up':this.v>.6?'You are freezing. Get under stone':'A hard cold. Get inside a reef mountain':''}};
