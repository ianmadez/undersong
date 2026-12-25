'use strict';
/* ───────────── what your Tidewright wears ─────────────
   The first of each is the original look. Colours go on the shared cloth materials and the mask's clay, masks and staff heads are
   built in model.js and switched on and off. */
const CLOAKS=[['Slate',0x2c3338],['Rust',0x63301f],['Dune',0x7d6a4c],['Kelp',0x24402f],['Plum',0x3d2a45],['Coal',0x14161a],['Salt',0x8f8877],['Deep water',0x203c5c],['White',0xf1ece2],['Cream',0xe6d3a8],['Brown',0x6a4226],['Sky',0x8fc4e8],['Pink',0xefa3b8]],
 SCARVES=[['Red',0xc8391f],['Saffron',0xdc9a28],['Teal',0x2c8f86],['Bone',0xe6dccb],['Violet',0x6b41a0],['Ink',0x1b2946],['Lichen',0x8ba53a],['Coral',0xd8646a]],
 CLAYS=[['White',0xe9dfcf],['Black',0x1c1d21],['Grey',0x85868a],['Red',0x9e2b20]],
 MASKS=['Slit','Vigil','Keel','Dial'],STAFFS=['Ring','Fork','Bell','Fin'];
const Dress={name:'',cloak:0,scarf:0,mask:0,staff:0,clay:0,
  load(){try{const d=JSON.parse(localStorage.getItem('undersong.dress')||'{}');for(const[k,n]of[['cloak',CLOAKS.length],['scarf',8],['clay',CLAYS.length],['mask',4],['staff',4]])if(Number.isInteger(d[k])&&d[k]>=0&&d[k]<n)this[k]=d[k];this.name=this.clean(d.name)}catch{}this.apply()},
  look(){const{cloak,scarf,mask,staff,clay}=this;return{cloak,scarf,mask,staff,clay}},
  clean(s){return String(s??'').replace(/[^\p{L}\p{N} '._-]/gu,'').slice(0,16)},
  set(k,v){this[k]=k==='name'?this.clean(v):v;const{name,cloak,scarf,mask,staff,clay}=this;try{localStorage.setItem('undersong.dress',JSON.stringify({name,cloak,scarf,mask,staff,clay}))}catch{}this.apply()},
  apply(){mRobe.color.setHex(CLOAKS[this.cloak][1]);mScarf.color.setHex(SCARVES[this.scarf][1]);Man.mk.color.setHex(CLAYS[this.clay][1]);Man.masks.forEach((g,i)=>g.visible=i===this.mask);Man.crowns.forEach((g,i)=>g.visible=i===this.staff)}};
Dress.load();
