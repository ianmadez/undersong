'use strict';
/* ───────────── a rope down a hole ─────────────
   {H} calls for one. Anybody on their feet within HAUL.reach of you can throw theirs with the same button, and pull you
   up to where they stand. The way out is searched for through the open air between the rocks, so nobody is dragged
   through a wall; if there is none from there, the thrower is told to try another spot. The one being pulled works the
   path out and sends it round, and every screen draws the rope along it. Heights are above the sand, like Boost.alt. */
const HAUL={reach:60,call:60,cell:1.5,fly:.8,clip:.35,speed:5,longest:9};
const Haul={ask:0,asks:new Map,me:null,help:null,wait:0,lines:new Map,ph:0,p:V(),
  busy(){return!!(this.me||this.help)},
  out(id){for(const l of this.lines.values())if(l.by===id)return true;return false},
  offer(){return Net.on},
  /* the nearest friend who is calling, and how far off they are */
  target(){let b=null,bd=1e9;for(const[id,t]of this.asks){const p=Net.peers.get(id);if(!p?.live||p.state!=='walk'||t<G.t){this.asks.delete(id);continue}const d=p.pos.distanceTo(P.pos);if(d<bd){bd=d;b=p}}return b&&{p:b,d:bd}},
  hint(){if(!Net.on)return'';if(this.me)return`${Net.peers.get(this.me.by)?.name||'They'} ${this.me.t<HAUL.fly+HAUL.clip?'threw you a rope':'is pulling you up'}`;if(this.help)return`Pulling ${Net.peers.get(this.help.id)?.name||'them'} up`;const q=this.target();if(q)return q.d<HAUL.reach?`${q.p.name} needs a rope. Press {H} to throw yours`:`${q.p.name} needs a rope, ${floor(q.d)} m away`;if(this.ask>0)return'Waiting for a rope. {H} to stop asking';return Feel.trap&&Net.peers.size?'No way up. Press {H} to ask for a rope':''},
  key(){if(!Net.on){lore('Nobody out here to throw you a rope.',2.5);return}if(G.state!=='walk'||this.busy()||Sink.stuck)return;const q=this.target();
    if(q&&q.d<HAUL.reach){if(this.wait>0)return;if(Boost.air||Emote.holds()){lore('Get your feet under you first.',2);return}this.wait=2.5;Net.ev({t:'throw',x:P.pos.x,h:Boost.alt,z:P.pos.z},q.p.id);return}
    if(this.ask>0){this.ask=0;Net.ev({t:'sos',on:0});lore('You stop calling.',2);return}
    if(!Net.peers.size){lore('Nobody out here to throw you a rope.',2.5);return}this.ask=HAUL.call;Net.ev({t:'sos',on:1});Snd.whoosh();lore('You call for a rope.',3)},
  free(x,h,z){return h>=0&&Rock.d(x,h+.35,z)<-.3&&Rock.d(x,h+1.4,z)<-.35},
  clear(a,b){const n=ceil(hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2])/.5);for(let i=1;i<n;i++){const u=i/n;if(!this.free(lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u)))return false}return true},
  /* somewhere to stand beside whoever is pulling, on the side the rope comes from */
  spot(a,b){let r=null,rd=1e9;for(const R of[1.5,1.1])for(let i=0;i<12;i++){const q=i*PI/6,x=b[0]+sin(q)*R,z=b[2]+cos(q)*R,y=Rock.floor(x,z,b[1]+.3);if(abs(y-b[1])>.6||!this.free(x,y+.1,z)||Rock.steep(x,z,y))continue;const d=hypot(x-a[0],z-a[2])+(R<1.4?3:0);if(d<rd){rd=d;r=[x,y,z]}}return r||[b[0],b[1],b[2]]},
  /* A* over the open cells between a and b, then the slack is pulled out of it */
  path(a,b){b=this.spot(a,b);const C=HAUL.cell,x0=min(a[0],b[0])-15,z0=min(a[2],b[2])-15,X=ceil((abs(a[0]-b[0])+30)/C),Z=ceil((abs(a[2]-b[2])+30)/C),Y=ceil((max(a[1],b[1])+14)/C),id=(i,j,k)=>(j*Z+k)*X+i,at=(i,j,k)=>[x0+i*C,j*C,z0+k*C],ok=new Int8Array(X*Y*Z),g=new Float32Array(X*Y*Z).fill(1e9),from=new Int32Array(X*Y*Z).fill(-1);
    const cell=p=>[clamp(Math.round((p[0]-x0)/C),0,X-1),clamp(Math.round(p[1]/C),0,Y-1),clamp(Math.round((p[2]-z0)/C),0,Z-1)],s=cell(a),e=cell(b),S=id(...s),E=id(...e),heap=[],put=(n,f)=>{let i=heap.push([f,n])-1;while(i){const q=(i-1)>>1;if(heap[q][0]<=f)break;[heap[i],heap[q]]=[heap[q],heap[i]];i=q}},pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let c=i*2+1;if(c>=heap.length)break;if(c+1<heap.length&&heap[c+1][0]<heap[c][0])c++;if(heap[c][0]>=heap[i][0])break;[heap[i],heap[c]]=[heap[c],heap[i]];i=c}}return t};
    if(this.clear(a,b))return this.trim([a,b]);
    const near=(i,j,k)=>abs(i-s[0])<2&&abs(j-s[1])<2&&abs(k-s[2])<2||abs(i-e[0])<2&&abs(j-e[1])<2&&abs(k-e[2])<2;g[S]=0;put(S,0);let n=0,got=false;while(heap.length&&n++<60000){const[,c]=pop();if(c===E){got=true;break}if(ok[c]===3)continue;ok[c]=3;const i=c%X,k=floor(c/X)%Z,j=floor(c/X/Z);
      for(let dj=-1;dj<2;dj++)for(let dk=-1;dk<2;dk++)for(let di=-1;di<2;di++){if(!di&&!dj&&!dk)continue;const I=i+di,J=j+dj,K=k+dk;if(I<0||J<0||K<0||I>=X||J>=Y||K>=Z)continue;const m=id(I,J,K);if(ok[m]===3||ok[m]===2)continue;if(!ok[m]){const p=at(I,J,K);ok[m]=this.free(...p)||near(I,J,K)&&Rock.d(p[0],p[1]+1,p[2])<-.1?1:2;if(ok[m]===2)continue}const w=g[c]+C*sqrt(di*di+dj*dj+dk*dk);if(w<g[m]-1e-4){g[m]=w;from[m]=c;put(m,w+C*hypot(I-e[0],J-e[1],K-e[2]))}}}
    if(!got)return null;const L=[b];for(let c=from[E];c!==S&&c>=0;c=from[c])L.push(at(c%X,floor(c/X/Z),floor(c/X)%Z));L.push(a);L.reverse();const o=[L[0]];let i=0;while(i<L.length-1){let j=min(L.length-1,i+40);while(j>i+1&&!this.clear(L[i],L[j]))j--;o.push(L[j]);i=j}return this.trim(o)},
  /* round the corners off wherever there is room to */
  trim(p){for(let n=0;n<2;n++){const o=[p[0]];for(let i=1;i<p.length-1;i++){const m=(q,u)=>[0,1,2].map(k=>lerp(p[i][k],q[k],u)),a=m(p[i-1],.25),b=m(p[i+1],.25);if(this.clear(a,b))o.push(a,b);else o.push(p[i])}o.push(p[p.length-1]);p=o}return p.slice(0,60)},
  len(p){const l=[0];for(let i=1;i<p.length;i++)l.push(l[i-1]+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1],p[i][2]-p[i-1][2]));return l},
  on(l,s,o){const{p,l:L}=l;let i=1;while(i<p.length-1&&L[i]<s)i++;const u=clamp((s-L[i-1])/(L[i]-L[i-1]||1)),a=p[i-1],b=p[i];return o.set(lerp(a[0],b[0],u),lerp(a[1],b[1],u),lerp(a[2],b[2],u))},
  line(id,by,p){this.cut(id);const l={by,p,l:this.len(p),s:0,t:0,r:new Rope(44,.03),h:mesh(hookGeo,steelMat)};l.h.scale.setScalar(1.1);scene.add(l.h);l.r.m.visible=true;this.lines.set(id,l);return l},
  cut(id){const l=this.lines.get(id);if(!l)return;scene.remove(l.r.m,l.h);l.r.g.dispose();this.lines.delete(id)},
  /* off the rope, wherever that is */
  drop(say){const id=Net.id;if(this.me){this.me=null;this.cut(id);Net.ev({t:'rope',off:1});if(G.state==='walk'){Boost.air=true;Boost.on=false;Boost.vy=0}if(say)lore(say,3)}},
  tick(dt){this.wait=max(0,this.wait-dt);if(!Net.on){this.ask=0;this.asks.clear();this.help=null;if(this.me)this.drop('The line went slack.');for(const id of[...this.lines.keys()])this.cut(id);return}
    if(this.ask>0){if(G.state!=='walk')this.ask=0;else{this.ask-=dt;if((this.at=(this.at||0)-dt)<=0){this.at=5;Net.ev({t:'sos',on:1})}}if(this.ask<=0)Net.ev({t:'sos',on:0})}else this.at=0;
    for(const[id,l]of this.lines){l.t+=dt;if(id!==Net.id&&(!Net.peers.get(id)?.live||l.t>HAUL.longest+6))this.cut(id)}
    if(this.help){const p=Net.peers.get(this.help.id);if(!this.lines.has(this.help.id)||!p?.live||G.state!=='walk')this.help=null}
    if(this.me){const p=Net.peers.get(this.me.by);if(G.state!=='walk'||!p?.live||p.state!=='walk'){if(G.state==='walk')this.drop('The rope has gone slack.');else this.drop()}}},
  /* you, on the end of it. True while it has you */
  ride(dt){const m=this.me;if(!m)return false;m.t+=dt;const l=m.l,T=l.l[l.l.length-1],t=m.t-HAUL.fly-HAUL.clip;if(m.t-dt<HAUL.fly&&m.t>=HAUL.fly){Snd.bite();G.shake=max(G.shake,.2)}
    if(t>0){/* it comes in pulls, an arm's length at a time */const v=max(HAUL.speed,T/(HAUL.longest-2))*min(1,t*1.6);l.s=min(T,l.s+v*(1+.45*sin(m.t*5.2))*min(1,.35+(T-l.s)*.6)*dt);const o=this.on(l,l.s,this.p);P.pos.x=o.x;P.pos.z=o.z;Boost.alt=Boost.lag=o.y;Boost.air=true;Boost.on=false;Boost.vy=0;P.rock=false;if((m.n=(m.n||0)-dt)<=0){m.n=1.2;Snd.pull()}
      const d=this.on(l,min(T,l.s+1.2),T3);if(hypot(d.x-o.x,d.z-o.z)>.15){const y=atan2(d.x-o.x,d.z-o.z);P.yaw+=atan2(sin(y-P.yaw),cos(y-P.yaw))*(1-exp(-4*dt))}}
    P.speed=0;P.pos.y=Rock.wy(P.pos.x,P.pos.z,Boost.alt);G.noise=0;G.grace=max(G.grace||0,4);if(Worm.active&&!G.leaving&&Brain.mode!=='sink')Brain.mode='lose';
    if(l.s>=T-.03){const n=Net.peers.get(m.by)?.name||'They';this.drop();Snd.boot(1);lore(`${n} has you. Up on your feet.`,3)}return true},
  /* how both of them hold it */
  P:{lean:0,c:0,tw:0,roll:0,hz:0,L:[V(),V()],A:[V(),V()]},
  pose(){if(G.state!=='walk'||!this.busy())return null;const q=this.P,t=G.t,[a,b]=q.A,[l,r]=q.L;
    if(this.help){const ln=this.lines.get(this.help.id);if(!ln||ln.t<HAUL.fly*.5){const u=ln?ln.t/(HAUL.fly*.5):0;q.lean=.05+.35*u;q.c=.14;q.tw=-.35+.7*u;q.roll=0;q.hz=0;a.set(.30,1.1,.35);b.set(-.24,1.55-.2*u,-.2+.8*u);l.set(.18,.02,.26);r.set(-.18,.02,-.24);return q}
      const k=sin(ln.t*5.2);q.c=.24+.05*k;q.lean=-.20-.12*k;q.tw=.16*k;q.roll=0;q.hz=-.16-.05*k;a.set(.09,1.0+.04*k,.44+.20*k);b.set(-.09,1.0-.04*k,.44-.20*k);l.set(.19,.02,.38);r.set(-.19,.02,-.10);return q}
    const m=this.me;if(m.t<HAUL.fly+HAUL.clip){const u=ss(.2,HAUL.fly,m.t);q.lean=-.08*u;q.c=.05;q.tw=q.roll=q.hz=0;a.set(.12,1.1+.72*u,.28);b.set(-.12,1.1+.62*u,.28);l.set(.11,.02,.08);r.set(-.11,.02,-.08);return q}
    const k=sin(m.t*5.2),up=ss(0,.4,m.t-HAUL.fly-HAUL.clip);q.lean=-.24*up;q.c=.08*up;q.tw=.10*k;q.roll=.03*k;q.hz=-.12*up;a.set(.07,1.74+.13*k,.30);b.set(-.07,1.74-.13*k,.30);const w=m.t*5.2;l.set(.13,.16+.18*max(0,cos(w)),.30+.10*sin(w));r.set(-.13,.16+.18*max(0,-cos(w)),.30-.10*sin(w));return q},
  hand(id,o){if(id===Net.id)return o.copy(HW[0]).lerp(HW[1],.5);const p=Net.peers.get(id);if(!p?.f)return null;o.copy(p.f.arms[0].h.position).lerp(p.f.arms[1].h.position,.5);return o.applyMatrix4(p.f.up.matrixWorld)},
  A:V(),B:V(),C:V(),D:V(),
  draw(dt){if(!this.lines.size)return;for(const[id,l]of this.lines){const A=this.hand(l.by,this.A),B=this.hand(id,this.B);if(!A||!B)continue;const T=l.l[l.l.length-1],R=l.r,n=R.n,C=this.C,D=this.D;
      if(id!==Net.id){/* where they have got to on it */const p=Net.peers.get(id).pos,h=Rock.hy(p.x,p.z,p.y);let bs=l.s,bd=1e9;for(let s=l.s;s<=min(T,l.s+3);s+=.25){this.on(l,s,C);const d=hypot(C.x-p.x,C.y-h,C.z-p.z);if(d<bd){bd=d;bs=s}}l.s=damp(l.s,bs,12,dt)}
      const u=clamp(l.t/HAUL.fly),fly=u<1,e=l.s+(T-l.s)*(1-ss(0,1,u)),sag=fly?.10*(T-e)*(1-u)+.2:.015*(T-l.s);/* from the thrower's hands back along the way out, to the other's */
      for(let i=0;i<=n;i++){const v=i/n,s=lerp(T,e,v);this.on(l,s,C);D.set(C.x,Rock.wy(C.x,C.z,C.y+.85),C.z);D.y-=sag*sin(v*PI);const a=clamp(1-(T-s)/1.6),b=fly?0:clamp(1-(s-e)/1.6);D.lerp(A,ss(0,1,a));D.lerp(B,ss(0,1,b));const g=dune(D.x,D.z)+.05;if(D.y<g)D.y=g;R.p[i].copy(D)}R.draw();
      l.h.position.copy(R.p[n]);l.h.quaternion.setFromUnitVectors(UP0,this.D.copy(R.p[n-2]).sub(R.p[n]).normalize());if(fly)l.h.rotateX(l.t*13)}}};
Object.assign(Net.hear,{
  sos(m,p){if(m.on){if(!Haul.asks.has(p.id)&&p.pos.distanceTo(P.pos)<900){lore(`${p.name} is calling for a rope.`,4);Snd.whoosh()}Haul.asks.set(p.id,G.t+8)}else Haul.asks.delete(p.id)},
  throw(m,p){if(![m.x,m.h,m.z].every(Number.isFinite)||G.state!=='walk'||Haul.me||Haul.ask<=0||hypot(m.x-P.pos.x,m.z-P.pos.z)>HAUL.reach*1.3)return;const w=Haul.path([P.pos.x,Boost.alt,P.pos.z],[m.x,m.h,m.z]);if(!w){Net.ev({t:'norope'},p.id);lore(`${p.name}'s rope will not reach from there.`,3);return}
    Haul.ask=0;Net.ev({t:'sos',on:0});Emote.stop();Haul.me={by:p.id,t:0,l:Haul.line(Net.id,p.id,w)};Net.ev({t:'rope',by:p.id,p:w.map(q=>q.map(v=>Math.round(v*100)/100))})},
  norope(m,p){Haul.wait=0;lore(`There is no way through to ${p.name} from here. Try closer to the opening.`,4)},
  rope(m,p){if(m.off){Haul.cut(p.id);if(Haul.help?.id===p.id)Haul.help=null;return}if(!Array.isArray(m.p)||m.p.length<2||m.p.length>60||!m.p.every(q=>Array.isArray(q)&&q.length===3&&q.every(v=>Number.isFinite(v)&&abs(v)<1e6)))return;Haul.asks.delete(p.id);Haul.line(p.id,m.by,m.p);if(m.by===Net.id&&G.state==='walk'){Haul.wait=0;Haul.help={id:p.id};Emote.stop();Snd.whoosh();lore(`You brace and throw ${p.name} your rope.`,3)}}});
