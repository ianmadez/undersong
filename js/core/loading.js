'use strict';
/* ───────────── loading screen ─────────────
   Runs before three.js arrives. A small white murrow swims in a ring on black, and the line under it names what is
   being loaded. The spin is a CSS transform, so it keeps turning while the page is busy, as long as the graphics card is not (see prewarm in main.js). When everything is ready the
   ring opens out and the title comes up through it. */
window.Load=(()=>{
  const NAMES={sounds:'Sounds',util:'Tools',options:'Your settings',dune:'Dunes',renderer:'Renderer',textures:'Textures',scars:'Old trails',sand:'Sand',farshadow:'Long shadows',terrain:'Desert floor',sky:'Sky and the Creditor',particles:'Dust',caves:'Reef mountains and caves',lode:'Skylode',outpost:'Assay camps',crescida:'Mons Crescida',features:'Ruins and arches',bones:'Bones',body:'Murrow',reef:'Murrow senses',wake:'Wakes',herd:'Other murrows',clash:'Collisions',net:'The room',peer:'Other Tidewrights',world:'Shared desert',pass:'Second seats',social:'Waves and marks',voice:'Voices',lobby:'Doors',cine:'Film camera',emotes:'Old dances',rope:'Ropes',flicker:'The Flicker',model:'Tidewright',dress:'Cloaks and masks',markers:'Tide-gates',audio:'Echoes',state:'Starting state',gait:'Drift-step',stow:'The knell on your back',swap:'Changing murrows',slip:'Slipping sand',tideway:'Tideways',dread:'What hunts you',lamps:'Staff lights',boost:'Lift coil',sense:'Seismograph',thump:'Knell',walk:'Footsteps',murrows:'Forty-five murrows',song:'Songs and borders',brain:'Murrow tempers',tap:'Heartbeats',approach:'The approach',mount:'Hooks and lines',ride:'The ride',doom:'Teeth',fly:'Flight',story:'Stories',day:'Day and night',storm:'Sandstorms',save:'Your last place',sim:'Clockwork',input:'Controls',pose:'Movement',camera:'Camera',post:'Lens',hud:'Compass',menu:'Menus',pad:'Controllers',touch:'Touch',main:'Light and shadow'};
  /* the murrow, bent into a ring: head at the top, swimming clockwise, tail almost in its teeth */
  const at=(a,o)=>{const r=37+1.5*Math.sin(a*6)+o;return[50+r*Math.sin(-a),50-r*Math.cos(-a)]},p=q=>q.map(n=>n.toFixed(2)).join(' '),END=5.55;
  const wide=a=>5.1*(.86+.14*Math.min(1,a/.35))*(1-.86*Math.pow(Math.max(0,(a-1.6)/(END-1.6)),1.25));
  function murrow(){const out=[],inn=[];for(let i=0;i<=120;i++){const a=.02+i/120*(END-.02),w=wide(a);out.push(p(at(a,w)));inn.unshift(p(at(a,-w)))}
    let s=`<path d="M${out.join('L')}L${inn.join('L')}Z"/>`;
    /* blunt head: two long jaws, open, with teeth between them */
    const j=(o,k)=>`M${p(at(.06,o*4.9))}L${p(at(-.10,o*5.2))}L${p(at(-.24,o*4.7))}L${p(at(-.335,o*3.3))}L${p(at(-.33,o*2.3))}`+[0,1,2,3,4].map(i=>`L${p(at(-.30+i*.058,o*.55))}L${p(at(-.275+i*.058,o*2))}`).join('')+`L${p(at(.06,0))}Z`;s+=`<path d="${j(1)}${j(-1)}"/>`;
    for(let i=0;i<27;i++){const a=.30+i*.17,w=wide(a),h=(3.3+1.3*Math.sin(i*.9))*(.35+.65*w/5.1);s+=`<path d="M${p(at(a-.045,w-.4))}L${p(at(a+.075,w+h))}L${p(at(a+.05,w-.4))}Z"/>`}
    let f='';for(let i=0;i<42;i++){const a=.10+i*.125,w=wide(a);f+=`M${p(at(a,w*.92))}L${p(at(a+.03,0))}L${p(at(a,-w*.92))}`}return s+`<path class="fold" d="${f}"/>`}
  const box=document.getElementById('load');if(!box)return{step(){},wait:async()=>{},done(){}};
  box.innerHTML=`<svg viewBox="0 0 100 100" aria-hidden="true">${murrow()}</svg><p id="ltxt" role="status">Three.js</p><div class="tr"><i></i></div>`;
  const txt=box.querySelector('p'),bar=box.querySelector('i');
  return{murrow,
    step(file,u){const n=file.split('/').pop();txt.textContent=NAMES[n]||n;bar.style.transform=`scaleX(${u})`},
    /* let the browser paint the line before a long job. A hidden tab never paints, so do not wait for it for ever */
    wait:()=>new Promise(ok=>{requestAnimationFrame(()=>requestAnimationFrame(ok));setTimeout(ok,120)}),
    done(){const t0=performance.now();bar.style.transform='scaleX(1)';/* open once the game is drawing evenly, or after two seconds */let n=0,ok=0,t=performance.now();const go=()=>{const w=performance.now();ok=w-t<34?ok+1:0;t=w;if(++n<4||(ok<6&&n<120&&w-t0<2000)){requestAnimationFrame(go);return}box.classList.add('open');document.body.classList.add('ready');setTimeout(()=>box.remove(),1900)};go()}};
})();
