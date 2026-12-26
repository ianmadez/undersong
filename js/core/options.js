'use strict';
/* ───────────── settings, kept in the browser ─────────────
   Read `Opt.x` wherever a setting matters. `Opt.set` saves it and applies the ones that need pushing somewhere. */
const OPT0={sens:1,inv:0,vol:1,amb:1,fx:1,gfx:'auto',res:'auto',shad:'auto',dof:'auto',haze:'auto',ratio:'auto',look:'memory',shake:1,blur:1,text:1,psens:1,dead:.13,rumble:1,voice:1,idle:1};
/* `gfx` sets all of these at once, and reads 'mix' when they differ */
const PARTS=['res','shad','dof','haze'];
const SIZES_=['auto','540','720','900','1080','1440','2160'],preset=(k,v)=>k==='res'?{low:'540',medium:'720',high:'1080'}[v]||'auto':v;
const Opt={...OPT0,
  load(){try{const d=JSON.parse(localStorage.getItem('undersong.opt')||'{}');for(const k in OPT0)if(typeof d[k]===typeof OPT0[k])this[k]=d[k];/* saved before each part had its own setting */if(d.gfx&&!d.shad)for(const k of PARTS)this[k]=preset(k,d.gfx);/* and before resolution was a number of lines */if(!SIZES_.includes(this.res))this.res=preset('res',this.res)}catch{}},
  set(k,v){if(!(k in OPT0))return;this[k]=v;if(k==='gfx')for(const p of PARTS)this[p]=preset(p,v);else if(PARTS.includes(k))this.gfx=['auto','low','medium','high'].find(g=>PARTS.every(p=>this[p]===preset(p,g)))||'mix';const d={};for(const n in OPT0)d[n]=this[n];try{localStorage.setItem('undersong.opt',JSON.stringify(d))}catch{}this.apply(k)},
  apply(k){if(!k||k==='text')document.documentElement?.style.setProperty('--k',this.text);if(!k||k==='gfx'||PARTS.includes(k))setGfx();else if(k==='ratio'||k==='look')resize();if(k==='vol'||k==='amb')Snd.level()}};
Opt.load();
