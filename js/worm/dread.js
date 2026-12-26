'use strict';
/* ───────────── the voice of what is hunting you ─────────────
   Cut from one recording of a Parasaurolophus call (old/parasaurolophus-original.mp3): slowed to about half and an octave deeper.
     vlow   a rumble, felt more than heard      vcall  the horn of it, its call        vfall  the same call, sinking: it gave up
     vgr    single syllables, breath and growl  vthr   the rough throat, close to you   vscr   everything at once: it strikes
   Made from the same voice, where the recording has nothing: vhuge a call with no end to it, vhum content under its rider, vpass the length of it
   going by underneath, vhurt pain, vang out of patience, vcrk its throat creaking while it listens for you.
   Nothing here is a loop. Every voice comes from where the murrow is and stays with it while it sounds: further off it is duller, later and
   more echo than sound. When the next one comes depends on how it hunts you, never evenly, and no take comes twice running.
   What frightens is the waiting: the desert goes quiet before it answers, it holds its breath now and then, and just before it strikes
   there is nothing at all. And how big it is: the ground brings its rumble before the air brings the call, the mountains hand the call back, and
   the tail answers long after the head. Long murrows are deeper. A stalker keeps its mouth shut until it has you */
const DREAD={/* seconds between voices, the shortest and the longest */gap:{far:[11,27],tap:[10,20],charge:[2.3,7],ring:[1.5,3.8]},/* how often it holds its breath instead */hold:.18,
  /* loudness of each kind */g:{low:.80,call:1.05,gr:1.0,thr:.85,fall:1.0,huge:1.1,hum:.42,pass:1.0,ang:.85,crk:.62},/* seconds between two far off that have nothing to do with you */lone:[100,240],far:1100,/* how near the strike it falls silent */still:.84,most:7};
const Dread={v:[],bag:{},next:0,was:'',hush:0,quiet:0,at:-1,under:0,far:60,ans:null,rt:4,st:'',tail:0,left:false,F:{x:0,z:0},/* what others can hear of it */KIND:['vcall','vgr','vfall','vlow','vhuge','vang'],N:{vlow:2,vcall:3,vgr:5,vthr:2,vhum:2,vhurt:2,vang:3,vcrk:3},
  /* every take once, in a new order each time, and never the last one first */
  take(n){const k=this.N[n];if(!k)return n;let b=this.bag[n]??={l:[],w:0};if(!b.l.length){b.l=Array.from({length:k},(_,i)=>i+1).sort(()=>random()-.5);if(b.l[0]===b.w)b.l.push(b.l.shift())}return n+(b.w=b.l.shift())},
  own(l=Song.m?.len||600){return lerp(1.12,.80,clamp((l-400)/680))},
  /* from its head, or from p, to your ears */
  ear(p=Worm.pos){const dx=p.x-P.pos.x,dz=p.z-P.pos.z,d=hypot(dx,dz),u=clamp(d/DREAD.far);return{d,g:(1-u)*.92+.08,lp:lerp(6500,520,Math.pow(u,.5)),pan:-sin(atan2(dx,dz)-G.cy)*.8*ss(6,60,d),wet:lerp(.18,1.25,sqrt(u))}},
  say(n,{g=1,rate=1,at=0,own=true,lp=1,from,tell=true}={}){if(this.v.length>=DREAD.most){/* full: only a kind that is not sounding yet gets in, and the oldest gives way */if(this.v.some(q=>q.n.startsWith(n)&&!q.cut))return null;const o=this.v.shift();if(!o.cut)o.h.end(.25)}const e=this.ear(from),k=this.take(n),r=rate*(own?this.own():1),h=Snd.voice(k,{g:g*e.g,rate:r,lp:e.lp*lp,pan:e.pan,wet:e.wet,at:at+min(e.d/340,3.4)});if(!h)return null;const v={h,g,r,lp,n:k,d:e.d,vr:0,cut:false,from};this.v.push(v);
    const i=this.KIND.indexOf(n);if(i>=0&&tell)Heard.tell('cry',[i+clamp(r-.5,0,.99)]);return v},
  /* a call as something that size makes it: through the ground first, then through the air, then back from the nearest mountain */
  call(n,g,o={}){const v=this.say(n,{...o,g}),e=this.ear(o.from),p=o.from||Worm.pos;if(!v)return null;if(e.d>90)Snd.voice(this.take('vlow'),{g:.5*g*e.g,rate:.92*this.own(),lp:170,pan:0,wet:.1,at:o.at||0});
    let m=null,b=1500;for(const q of Rock.live)if(q.type==='massif'||q.type==='mons'){const d=hypot(q.x-P.pos.x,q.z-P.pos.z);if(d<b){b=d;m=q}}if(m){const t=(hypot(m.x-p.x,m.z-p.z)+b)/340;if(t>.7)Snd.voice(v.n,{g:g*e.g*.34*(1-b/1700),rate:v.r*.985,lp:e.lp*.4,pan:-sin(atan2(m.x-P.pos.x,m.z-P.pos.z)-G.cy)*.8,wet:1.2,at:(o.at||0)+min(t,6)})}return v},
  /* the far end of it */
  end(){Worm.at(LEN*.88,this.F);return this.F},
  /* let what is sounding now die away */
  drop(s=.3){for(const v of this.v)if(!v.cut){v.cut=true;v.h.end(s)}},
  wait(m,k=1){const[a,b]=DREAD.gap[m];return lerp(a,b,Math.pow(random(),.8))*k},
  /* everything besides the hunt */
  rest(dt,s,was){const g=DREAD.g,R=Rd;
    /* under you, while you ride: it breathes, and tells you how it feels before the dial does. Never on a beat */
    if(s==='ride'){if(was!=='ride')this.rt=rnd(3,6);if((this.rt-=dt)<=0){const bad=R.bail>0||R.temper<30,sp=R.push>.4,at={from:Worm.pos,tell:bad};if(bad){this.say('vang',{g:g.ang*lerp(1.1,.8,R.temper/30),...at});this.rt=rnd(2.2,4.4)}else if(sp){this.say(random()<.6?'vang':'vgr',{g:g.ang*.6,rate:rnd(.95,1.12),lp:.7,...at});this.rt=rnd(4,8)}else{this.say(random()<.75?'vhum':'vlow',{g:g.hum*(keys.KeyS?1.4:1),rate:rnd(.92,1.06),lp:.6,...at});this.rt=rnd(8,15)}}
      /* the owner of the ground: they shout at each other, and each has a voice of its own */
      const d=Duet.on&&Duet.m;if(d&&Duet.ph==='warn'&&this.ph!=='warn'){this.say('vcall',{g:g.call*1.2,own:false,rate:this.own(Duet.of.len),from:d.pos});this.say('vang',{g:g.ang,at:rnd(1.5,2.1),from:Worm.pos})}this.ph=d?Duet.ph:''}
    /* it breaks the ground for you */if(s==='approach'){if(Ap.out&&!this.out)this.call('vhuge',g.huge);this.out=Ap.out}else this.out=false;
    /* it has gone quiet under you. Then it comes */if(s==='doom'&&!Dm.up){this.quiet=.4;if(was!=='doom')this.drop(.2)}
    /* and when you part, it says so from under the sand */if(G.leaving&&Worm.active){if(!this.left){this.left=true;this.tail=2.6}else if(this.tail>0&&(this.tail-=dt)<=0)this.call('vfall',g.fall*.8)}else{this.left=false;this.tail=0}
    /* nothing is after you. Two of them, further off than you could walk in a day, and what they say is not about you */
    if((s==='walk'||s==='fly')&&!Worm.active&&!(P.den>.5)&&Storm.k<.2){if(this.ans&&(this.ans.t-=dt)<=0){const a=this.ans;this.ans=null;this.lone(a.a,a.l)}else if((this.far-=dt)<=0){this.far=rnd(...DREAD.lone)*lerp(1,.6,Day.night);const a=rnd(2*PI);this.lone(a,rnd(620,1080));if(random()<.7)this.ans={t:rnd(15,22),a:a+rnd(1.2,3.6),l:rnd(400,900)}}}else this.ans=null},
  lone(a,l){Snd.voice(random()<.6?'vhuge':this.take('vcall'),{g:.20,rate:this.own(l)*rnd(.86,1),lp:620,pan:-sin(a-G.cy)*.7,wet:1.7})},
  /* somebody else's, coming the other way */meet(m){this.say('vcall',{g:DREAD.g.call*1.1,own:false,rate:this.own(m.len),from:m.pos})},
  tick(dt){if(dt<=0)return;const s=G.state,was=this.st;this.st=s;this.rest(dt,s,was);const on=(s==='walk'||s==='fly'||s==='tap')&&Worm.active&&!G.leaving&&!(P.den>.5),b=Brain,sly=Song.m?.habit==='stalker';
    this.v=this.v.filter(v=>!v.h.done);this.quiet=max(0,this.quiet-dt);
    if(!on){if(this.was){for(const v of this.v)if(!v.from)v.cut||(v.cut=true,v.h.end(s==='walk'?1.2:.35));this.was='';this.at=-1}
      for(const v of this.v)if(v.from&&!v.cut&&Worm.active){const e=this.ear(v.from),r=v.from===Worm.pos&&s==='ride';v.h.set({g:v.g*(r?1:e.g),lp:r?4200*v.lp:e.lp*v.lp,pan:r?0:e.pan,rate:v.r})}}
    else{this.under-=dt;const e=this.ear(),m=s==='tap'?'tap':b.mode==='sink'?'lose':b.mode,G0=DREAD.g;
      for(const v of this.v){if(v.cut||v.from)continue;/* it swims while it sounds, so the voice moves with it, and rises a little as it comes at you */v.vr=damp(v.vr,clamp((v.d-e.d)/dt,-90,90),3,dt);v.d=e.d;v.h.set({g:v.g*e.g*(v.k?v.k():1),lp:e.lp*v.lp,pan:e.pan,rate:v.r*(1+v.vr/340)})}
      if(m!==this.was){const w=this.was;this.was=m;
        if(m==='far')this.next=rnd(3.5,8);
        else if(m==='tap')this.next=rnd(6,12);
        else if(m==='charge'){this.next=rnd(3.5,5.5);if(w!=='ring'&&!sly){/* the whole desert stops, and then it answers you */this.drop(.25);this.quiet=1.25;this.at=.85}}
        else if(m==='ring')this.next=.4;
        else if(m==='lose'&&(w==='charge'||w==='ring')){this.drop(.9);this.next=1e9;/* it still listens for a while: be still */this.say('vcrk',{g:G0.crk,at:rnd(4,6)});if(!sly)this.call('vfall',G0.fall,{at:1.5})}
        else this.next=1e9}
      if(this.at>=0&&(this.at-=dt)<0){this.at=-1;this.call('vcall',G0.call*1.25);/* and the other end of it */this.say('vlow',{g:G0.low,at:2.6,from:this.end()})}
      /* right under your feet */if((m==='charge'||m==='ring')&&e.d<58&&this.under<=0&&b.grip<.6){this.under=rnd(11,18);const v=this.say('vpass',{g:G0.pass});if(v)v.h.set({g:G0.pass,lp:2600,pan:0,rate:v.r})}
      /* you moved while it was listening: it stops */for(const v of this.v)if(v.n[1]==='c'&&v.n[2]==='r'&&!v.cut&&G.noise>26){v.cut=true;v.h.end(.08);this.quiet=1.1}
      /* it has you: nothing at all, for as long as it takes to understand that */
      const end=m==='ring'&&b.grip>DREAD.still;if(end){this.quiet=.5;this.drop(.22);this.next=max(this.next,.8)}
      else if((this.next-=dt)<=0){const near=1-clamp(e.d/520),hold=random()<DREAD.hold;
        if(m==='far'){const u=random();if(G.noise<14||sly&&u<.5)/* you stand still, and it knows you are there somewhere */this.say('vcrk',{g:G0.crk*1.3,rate:rnd(.85,1.1)});else if(!sly&&u<.16)this.call('vhuge',G0.huge*.8);else if(!sly&&u<.6)this.call('vcall',G0.call*.85,{rate:rnd(.90,1.06),lp:.8});else this.say('vlow',{g:G0.low,rate:rnd(.90,1.06),from:u>.8?this.end():undefined});this.next=this.wait('far',lerp(1.25,.7,clamp(G.noise/45)))}
        else if(m==='tap'){/* you called it. It must not talk over the heartbeat */this.say(random()<.6?'vlow':'vcall',{g:.32,rate:rnd(.82,.96),lp:.6});this.next=this.wait('tap')}
        else if(m==='charge'){if(sly&&e.d>140){if(e.d<330&&random()<.5)this.say('vcrk',{g:G0.crk,rate:rnd(.85,1.1)})}else{this.say('vgr',{g:G0.gr*lerp(.7,1,near),rate:rnd(.86,1.12)});if(random()<.30+.4*near)this.say('vlow',{g:G0.low*.8,rate:rnd(.92,1.1),at:rnd(0,.5)})}this.next=this.wait('charge',lerp(1.15,.6,near));if(hold){this.next+=2.6;this.quiet=1.6}}
        else if(m==='ring'){/* two of the same rumble, not quite in tune, so the air between them shakes; syllables that jump in pitch; and the throat, the tighter its hold the more of it */
          const low=this.v.filter(v=>v.n[1]==='l'&&!v.cut).length;if(low<2)this.say('vlow',{g:G0.low*(low?.7:.9),rate:low?1.07:1});if(random()<.75)this.say('vgr',{g:G0.gr,rate:pick3(.76,1,1.27)*rnd(.95,1.05),at:rnd(0,.3)});
          if(b.grip>.3&&!this.v.some(v=>v.n[1]==='t'&&!v.cut)){const v=this.say('vthr',{g:G0.thr,rate:rnd(.9,1.05)});if(v)v.k=()=>ss(.2,.8,Brain.grip)}
          this.next=this.wait('ring',lerp(1.2,.6,b.grip));if(hold&&b.grip<.6){this.next+=1.4;this.quiet=.9}}}}
    /* the wind steps back for it, more the closer it is, and altogether when it should be silent */
    let k=0;for(const v of this.v)if(!v.cut)k=max(k,.45*clamp(1-v.d/500));this.hush=damp(this.hush,this.quiet>0?.86:k,this.quiet>0?7:1.6,dt);Snd.back(this.hush)}};
function pick3(a,b,c){const u=random();return u<.33?a:u<.7?b:c}
