'use strict';
/* ───────────── loop ───────────── */
let prev=performance.now(),frameAt=prev,slowN=0,slowS=0;
function frame(now){requestAnimationFrame(frame);const raw=(now-prev)/1000;prev=now;frameAt=performance.now();if(raw<=0)return;const rdt=min(.05,raw);
  if(raw<.2){slowS+=raw;if(++slowN===90){if(Opt.gfx==='auto'&&slowS/90>.0215&&qual>.5){qual=max(.5,qual*.82);resize()}slowN=slowS=0}}
  Pad.tick(rdt);Touch.tick();Stat.tick(raw);
  if(!G.paused){G.slow=damp(G.slow,G.slowT,9,rdt);const dt=rdt*G.slow;sim(dt,rdt);if(G.state!=='ride'&&G.state!=='fly'&&G.state!=='pass')Sand.update(P.pos,rdt);Worm.update(dt,G.t);Net.frame(dt);if(G.state==='pass')Pass.seat();Herd.update(dt);if(G.state==='pass'&&Pass.u>=1)Rid.tick(dt);if(G.state==='ride'){seat(P.pos);Rid.tick(dt);Worm.root.updateMatrixWorld(true)}pose(dt);Net.send(rdt);Dust.update(dt);Grain.update(dt);cam(dt,rdt)}
  hud(G.paused?0:rdt);draw()}

/* Compile every material before play. Otherwise the first rope, bone or ship to appear freezes the game while
   its shader is built, always at the worst moment */
function prewarm(){const off=[],cull=[],b=mesh(ribBits[0].g,bitMat);scene.add(b);scene.traverse(o=>{if(!o.visible){o.visible=true;off.push(o)}if(o.frustumCulled){o.frustumCulled=false;cull.push(o)}});try{renderer.compile(scene,camera);draw()}catch(e){console.warn('prewarm',e)}for(const o of off)o.visible=false;for(const o of cull)o.frustumCulled=true;scene.remove(b)}
Save.place();P.pos.y=dune(P.pos.x,P.pos.z);updateFeatures(P.pos);setState('title');Song.tick(0);Menu.open('title');$('fade').style.opacity=0;resize();Day.tick(0);prewarm();requestAnimationFrame(frame);window.Load?.done();
