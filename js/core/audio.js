'use strict';
/* ───────────── sound: rendered with Earshot, embedded below ───────────── */
const Snd=(()=>{let c,out,amb,rev,low=false,muted=false,ready=false;const B={},L={};
  const data=id=>{const s=atob(id),u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u.buffer};
  const loop=(n,rate=1,type='lowpass',fr=18000)=>{if(!B[n])return;const s=c.createBufferSource(),q=c.createBiquadFilter(),g=c.createGain();s.buffer=B[n];s.loop=true;s.playbackRate.value=rate;q.type=type;q.frequency.value=fr;g.gain.value=0;s.connect(q);q.connect(g);g.connect(amb);s.start(0,rnd(B[n].duration||.5));L[n]={g:g.gain,f:q.frequency,r:s.playbackRate}};
  const play=(n,{g=1,rate=1,wet=.2,lp=18000,pan=0,at=0,off=0}={})=>{if(!ready||!B[n])return;const t=c.currentTime+at,s=c.createBufferSource(),q=c.createBiquadFilter(),a=c.createGain(),w=c.createGain(),p=c.createStereoPanner();
    s.buffer=B[n];s.playbackRate.value=rate;q.type='lowpass';q.frequency.value=lp;a.gain.value=g*Opt.fx;w.gain.value=wet;p.pan.value=clamp(pan,-1,1);s.connect(q);q.connect(a);a.connect(p);p.connect(out);p.connect(w);w.connect(rev);s.start(t,off)};
  /* rock walls hand every sharp sound back, later and duller each time */
  let walls=0;const ECHO=/^(step|drum|hit|thud|roar|rocks)/,say=play,echo=(n,o={})=>{say(n,o);if(walls<.05||!ECHO.test(n)||(o.g??1)<.08)return;const s=o.pan?-sign(o.pan):random()<.5?-1:1;[[.24,.42],[.53,.24],[.94,.13],[1.4,.06]].forEach(([d,k],i)=>say(n,{...o,g:(o.g??1)*k*walls*1.5,at:(o.at||0)+d*rnd(.94,1.06),lp:min(o.lp||18000,3000/(i*.6+1)),pan:s*(i%2?-.75:.75),wet:.9}))};
  let last=-1;
  return{B,io(){return c?{c,out}:null},wake(){if(c&&c.state==='suspended')c.resume()},init(){if(c){c.resume();return}const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;c=new AC;out=c.createGain();amb=c.createGain();amb.connect(out);this.level();const cp=c.createDynamicsCompressor();cp.threshold.value=-14;cp.ratio.value=5;out.connect(cp);cp.connect(c.destination);
     /* open desert: long, dark, quiet tail */
     const ir=c.createBuffer(2,c.sampleRate*3,c.sampleRate);for(let k=0;k<2;k++){const d=ir.getChannelData(k);let l=0;for(let i=0;i<d.length;i++){const u=i/d.length;l+=((random()*2-1)-l)*(.5-.42*u);d[i]=l*Math.pow(1-u,3.4)}}rev=c.createConvolver();rev.buffer=ir;const rg=c.createGain();rg.gain.value=.6;rev.connect(rg);rg.connect(out);
     const S=window.SFX;return Promise.all(Object.keys(S).map(n=>c.decodeAudioData(data(S[n])).then(b=>{B[n]=b}).catch(e=>console.warn('sound',n,e)))).then(()=>{ready=true;loop('wind');loop('howl',.82);loop('rumble',.8,'lowpass',220);loop('pour',.8,'lowpass',5200);loop('drone',.5,'lowpass',900);
     /* the Flicker's blades: 24 chops a second over a low growl */{const R=c.sampleRate,b=c.createBuffer(1,R,R),d=b.getChannelData(0);let l=0;for(let i=0;i<R;i++){const t=i/R,p=t*24%1,e=Math.exp(-p*6)*min(1,p*40);l+=((random()*2-1)-l)*.22;d[i]=clamp(e*(sin(t*PI*2*48)*.55+sin(t*PI*2*72)*.28+sin(t*PI*2*120)*.14+l*1.1)+.10*sin(t*PI*2*24),-1,1)}B.thrum=b;loop('thrum',.8,'lowpass',900)}})},
   tick(t,s){walls=s.walls||0;if(!ready)return;const n=c.currentTime,g=.5+.5*sin(t*.31)*sin(t*.13+2),S=(l,k,v)=>{if(L[l])L[l][k].setTargetAtTime(v,n,.2)};
     /* the wind drops when it is near, and stays outside the caves */S('wind','g',(.5+.45*g+s.speed*.7)*(1-.62*s.hush)*(1-.85*s.cave)+s.storm*1.5);S('wind','r',.92+.12*g+s.speed*.25);S('howl','g',(.1+.3*g*g+s.speed*.3)*(1-.5*s.hush)*(1-.45*s.cave)+s.storm*(1.1+.5*sin(t*1.7)*sin(t*.63+1)));S('howl','r',.78+.1*sin(t*.47)*g+s.speed*.15+s.storm*(.18+.22*sin(t*.9)*sin(t*.37)));S('rumble','g',s.tremor*1.7);S('rumble','f',90+s.tremor*420);S('pour','g',s.hiss*.34);S('pour','f',2200+s.hiss*4200);S('drone','g',s.drone*.5);S('thrum','g',(s.thrum||0)*1.1);S('thrum','r',.72+.55*(s.beat||0));S('thrum','f',500+2600*(s.thrum||0)*(.4+(s.beat||0)));S('drone','r',.42+s.tremor*.12);S('drone','f',180+s.drone*620)},
   strike(ok){if(ok){echo('drum',{g:.85,rate:rnd(.94,1.02),wet:.45});echo('hit',{g:.4,rate:.7})}else{echo('thud',{g:.7,rate:.85});echo('step2',{g:.4})}},
   heart(){echo('beat',{g:.62,rate:.62,lp:420,wet:.25})},
   spout(d,pan,k){const at=d/340;echo('erupt',{g:clamp(1.1-d/800,.25,.9)*(.5+.5*k),rate:.62,lp:lerp(1800,320,clamp(d/600)),wet:.9,pan:pan*.85,at});echo('beat',{g:.5,rate:.4,lp:160,pan:pan*.5,at})},
   boost(){echo('whoosh',{g:.7,rate:.8,wet:.4});echo('drum',{g:.55,rate:.7,lp:900,wet:.5});echo('roar',{g:.16,rate:1.7,lp:1400})},
   bite(){echo('hit',{g:.8,rate:.75,wet:.5});echo('thud',{g:.9,rate:.7,wet:.4});echo('drag1',{g:.4,rate:.6})},snap(){echo('cloth',{g:.9,rate:1.5,wet:.4});echo('drum',{g:.6,rate:.8,lp:1200,wet:.4});echo('hit',{g:.4,rate:.5})},boot(k){echo('thud',{g:.55*k,rate:.9,wet:.2});echo('step2',{g:.4*k,rate:.7})},
   lode(){echo('whoosh',{g:.35,rate:1.5,wet:.8});echo('drum',{g:.3,rate:1.7,lp:1500,wet:.9});echo('drone',{g:.25,rate:1.5,lp:1400,wet:.8})},
   jet(d,pan=0){const g=clamp(1-d/520)**2;echo('drone',{g:.5*g,rate:1.5,lp:lerp(2600,500,clamp(d/500)),pan:pan*.8,wet:.3});echo('whoosh',{g:.3*g,rate:.55,lp:900,pan:pan*.8})},
   /* the Flicker at work: 15 raps on stone, or 12 heavy ones on sand */
   hammer(d,pan,rock){const g=clamp(1-d/760);for(let i=0;i<(rock?15:12);i++)echo(rock?'hit':'thud',{g:(rock?.34:.75)*g*(.6+.4*sin(i/14*PI)),rate:rock?1.15+i*.008:.8,lp:lerp(6500,900,clamp(d/600)),pan:pan*.8,at:d/340+i*(rock?.0625:.125),wet:rock?1.1:.4})},
   bones(n){play('rocks',{g:.7,rate:1.35,wet:.5});play('erupt',{g:.45,rate:1.4,wet:.3});for(let i=0;i<min(7,n);i++)play('hit',{g:rnd(.35,.7),rate:rnd(.45,.95),wet:.6,at:i*rnd(.03,.07),pan:rnd(-.7,.7)})},bone(g){play('hit',{g,rate:rnd(.4,.7),wet:.5,pan:rnd(-.6,.6)});play('thud',{g:g*.8,rate:.7})},
   coil(){play('drone',{g:.5,rate:1.1,lp:1200,wet:.3});play('cloth',{g:.45,rate:.7})},land(f){play('thud',{g:min(1,.3+f*.07),rate:.72,wet:.25});play('beat',{g:min(1,f*.09),rate:.55,lp:200});play('drag1',{g:min(.5,f*.045),rate:.7})},stone(k){echo('hit',{g:.10*k,rate:rnd(.5,.62),lp:1500,wet:.5})},
   drip(){echo('hit',{g:rnd(.03,.09),rate:rnd(2.2,3.1),lp:5200,wet:2.4,pan:rnd(-.8,.8)})},
   mark(d){echo('drum',{g:.16*clamp(1-d/1500),rate:.6,lp:600,wet:.8})},far0(d){echo('drum',{g:.6*clamp(1-d/280),rate:.9,lp:1100,wet:.5})},
   far(){echo('roar',{g:.3,rate:.5,lp:300,wet:1});echo('beat',{g:.4,rate:.45,lp:200,at:.5})},
   drift(n){const r=rnd(.55,.75);if(n==='hop'||n==='skip'){echo('cloth',{g:.12,rate:.8});echo('step'+(1+floor(rnd(4))),{g:.09,rate:.7,lp:1800,wet:.04,at:.36})}else echo('drag'+(1+floor(rnd(2))),{g:.22,rate:r,lp:3200,wet:.05})},
   pull(){echo('pour',{g:.3,rate:.6,lp:1500});echo('drag1',{g:.4,rate:.45,lp:1200})},strain(){echo('cloth',{g:.4,rate:.5,lp:2200});echo('drag2',{g:.3,rate:.35,lp:900})},
   crash(){echo('erupt',{g:.45,rate:1.15,wet:.3});echo('rocks',{g:.25,rate:.9,wet:.2})},surge(){echo('roar',{g:.42,rate:.72,wet:.5});echo('whoosh',{g:.7,rate:.6});echo('drum',{g:.5,rate:.55,lp:500})},
   step(k){let i;do i=1+floor(rnd(4));while(i===last);last=i;echo('step'+i,{g:.34*k,rate:rnd(.8,.95),lp:4200,wet:.06});echo('beat',{g:.16*k,rate:.9,lp:260,wet:.15})},
   roar(k=1){echo('roar',{g:.85*k,rate:rnd(.92,1.05),wet:.75});if(k>1)echo('rocks',{g:.4,rate:.7,wet:.4,at:.3})},
   boom(){echo('erupt',{g:1,rate:rnd(.9,1),wet:.5});echo('rocks',{g:.5,rate:.65,wet:.4,at:.12})},
   whoosh(){echo('whoosh',{g:.6,rate:.9});echo('cloth',{g:.5,rate:.8,at:.1})},gate(n=1){echo('gate',{g:.95,rate:.86+.035*min(n,7),wet:.7});echo('whoosh',{g:.5,rate:.55,lp:1400,at:.02})},
   key(ok){if(ok){echo('cloth',{g:.5});echo('hit',{g:.5,rate:.8})}else echo('erupt',{g:.35,rate:1.5})},level(){if(c){out.gain.value=muted?0:.9*Opt.vol*(low?.25:1);amb.gain.value=Opt.amb}},hush(on){low=on;this.level()},mute(){muted=!muted;this.level()}}})();

