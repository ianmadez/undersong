'use strict';
/* ───────────── settings, kept in the browser ─────────────
   Read `Opt.x` wherever a setting matters. `Opt.set` saves it and applies the ones that need pushing somewhere. */
const OPT0={sens:1,inv:0,vol:1,amb:1,fx:1,gfx:'auto',shake:1,blur:1,text:1,psens:1,rumble:1,voice:1};
const Opt={...OPT0,
  load(){try{const d=JSON.parse(localStorage.getItem('undersong.opt')||'{}');for(const k in OPT0)if(typeof d[k]===typeof OPT0[k])this[k]=d[k]}catch{}},
  set(k,v){if(!(k in OPT0))return;this[k]=v;const d={};for(const n in OPT0)d[n]=this[n];try{localStorage.setItem('undersong.opt',JSON.stringify(d))}catch{}this.apply(k)},
  apply(k){if(!k||k==='text')document.documentElement?.style.setProperty('--k',this.text);if(!k||k==='gfx')setGfx();if(k==='vol'||k==='amb')Snd.level()}};
Opt.load();
