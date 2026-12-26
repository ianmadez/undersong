'use strict';
/* ───────────── setting up the sticks ─────────────
   Settings, Controls, Sticks. Both sticks are drawn as the controller sends them, with the dead zone round the middle, so you can see
   what the game sees. Calibrate: let go for a moment (where they rest, how much they tremble), then roll them round the edge (how far
   they go). Kept for each controller by its name. `Pad.read` starts from this and still follows a stick that wears further */
const STICKS={rest:1.4,roll:2.6,most:.45,reach:.62};
const Cal={all:{},c:null,id:'',step:'',t:0,v:[0,0,0,0],n:0,sum:[0,0,0,0],lo:[],hi:[],seen:[0,0],
  load(){try{const d=JSON.parse(localStorage.getItem('undersong.sticks')||'{}');for(const k in d)if(Array.isArray(d[k])&&d[k].length===12&&d[k].every(Number.isFinite))this.all[k]=d[k]}catch{}},
  save(){try{localStorage.setItem('undersong.sticks',JSON.stringify(this.all))}catch{}},
  /* the raw stick to -1..1 from its own middle to its own edge. s: 0 left, 1 right. c is [middle x4, reach below x4, reach above x4] */
  fix(id,s,x,y){const c=this.all[id];if(!c)return[x,y];const f=(v,i)=>{const d=v-c[i];return clamp(d/(d<0?c[4+i]:c[8+i]),-1,1)};return[f(x,s*2),f(y,s*2+1)]},
  has(id){return!!this.all[id]},
  pad(){try{const L=[...navigator.getGamepads?.()||[]].filter(p=>p&&p.connected&&p.axes.length>=4&&p.buttons.length>=10);return L.find(p=>p.index===Pad.id)||L[0]||null}catch{return null}},
  busy(){return Menu.on==='sticks'&&!!this.step},
  start(){const p=this.pad();if(!p){this.say('No controller yet. Connect one and press a button on it.');return}this.id=p.id;this.step='rest';this.t=0;this.wild=0;this.n=0;this.sum=[0,0,0,0];this.lo=[9,9,9,9];this.hi=[-9,-9,-9,-9];this.say('Let go of both sticks.');this.show()},
  stop(s=''){this.step='';this.say(s);this.show()},
  reset(){const p=this.pad();if(p){delete this.all[p.id];this.save()}Pad.who=-1;Opt.set('dead',OPT0.dead);Menu.sync();this.stop('Back to how it was. The game finds the middle by itself.')},
  say(s){$('sk-say').textContent=s},
  show(){$('sk-go').textContent=this.step?'Stop':'Calibrate'},
  tick(dt){if(Menu.on!=='sticks'){if(this.step)this.stop();this.open=false;return}if(!this.open){this.open=true;this.say(this.pad()?'':'No controller yet. Connect one and press a button on it.')}
    const p=this.pad();if(!p){if(this.step)this.stop('Controller disconnected.');return}const a=[0,1,2,3].map(i=>Number.isFinite(p.axes[i])?p.axes[i]:0);
    if(this.step==='rest'){this.t+=dt;/* a hand still on it, or it is springing back: begin again */if(this.t>.35){this.n++;for(let i=0;i<4;i++){this.sum[i]+=a[i];this.lo[i]=min(this.lo[i],a[i]);this.hi[i]=max(this.hi[i],a[i])}
        if(a.some((v,i)=>this.hi[i]-this.lo[i]>.09||abs(v)>STICKS.most)){this.t=0;this.n=0;this.sum=[0,0,0,0];this.lo=[9,9,9,9];this.hi=[-9,-9,-9,-9];if(++this.wild>240)this.stop('The sticks kept moving. Put the controller down and try again.');else this.say('Let go of both sticks and don\'t touch them.')}
        else if(this.t>STICKS.rest&&this.n>12){this.mid=this.sum.map(v=>v/this.n);this.shiver=max(...this.hi.map((v,i)=>v-this.lo[i]));this.step='roll';this.t=0;this.lo=[0,0,0,0];this.hi=[0,0,0,0];this.say('Now roll both sticks slowly round the edge.')}}}
    else if(this.step==='roll'){for(let i=0;i<4;i++){const d=a[i]-this.mid[i];this.lo[i]=min(this.lo[i],d);this.hi[i]=max(this.hi[i],d)}const ok=[0,1,2,3].every(i=>-this.lo[i]>STICKS.reach&&this.hi[i]>STICKS.reach);this.t=ok?this.t+dt:0;if(ok&&this.t>.05)this.say('Once more round, then let go.');
      if(ok&&this.t>STICKS.roll&&a.every((v,i)=>abs(v-this.mid[i])<.3))this.done()}
    this.draw(p.id,a)},
  /* a hair inside the farthest it went, so the edge is always reached */
  done(){this.all[this.id]=[...this.mid,...this.lo.map(v=>-v*.97),...this.hi.map(v=>v*.97)].map(v=>Math.round(v*1e4)/1e4);this.save();Pad.who=-1;/* the dead zone that suits it: past its own trembling, and a little for wear */Opt.set('dead',Math.round(clamp(.07+this.shiver*2,.07,.3)*100)/100);Menu.sync();Snd.ui('ok');this.stop('Done. The dot should sit in the ring when you let go of the stick. Make the dead zone bigger if you still drift.')},
  draw(id,a){for(let s=0;s<2;s++){const[x,y]=this.step?[a[s*2],a[s*2+1]]:this.fix(id,s,a[s*2],a[s*2+1]),d=$('sk-d'+s),l=hypot(x,y),k=l>1?1/l:1;d.setAttribute('cx',Math.round(x*k*840)/10);d.setAttribute('cy',Math.round(y*k*840)/10);d.classList.toggle('live',l>Opt.dead);$('sk-z'+s).setAttribute('r',Math.round(Opt.dead*840)/10)}},
  build(){$('sk-go').onclick=()=>this.step?this.stop():this.start();$('sk-reset').onclick=()=>this.reset()}};
Cal.load();
