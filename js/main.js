'use strict';
/* ───────────── loop ───────────── */
let prev=performance.now(),frameAt=prev,slowN=0,slowS=0,good=0,patience=8;
/* Nobody has touched anything for a while and nothing is happening: every other picture is left out, so the computer can rest.
   The first touch brings it all back. Not while riding, flying or calling, not with a murrow after you, and not when the game is
   already slow */
const Idle={after:20,t:performance.now(),last:0,on:false,odd:false,
  poke(){this.t=performance.now();this.on=false},
  calm(){const s=G.state;return!!Menu.on||s==='title'||s==='dead'||s==='walk'&&P.speed<.1&&!Boost.air&&!Sink.stuck&&!(Worm.active&&!G.leaving)&&!Haul.busy()},
  skip(now){const gap=now-this.last;this.last=now;this.on=!!Opt.idle&&performance.now()-this.t>this.after*1000&&this.calm();if(!this.on)return this.odd=false;/* these frames say nothing about the graphics card */slowN=slowS=0;this.odd=!this.odd&&gap<34;return this.odd}};
for(const v of['keydown','keyup','pointerdown','pointermove','mousemove','wheel','touchstart'])addEventListener(v,()=>Idle.poke(),{passive:true,capture:true});
function frame(now){requestAnimationFrame(frame);if(Idle.skip(now))return;const raw=(now-prev)/1000;prev=now;frameAt=performance.now();if(raw<=0)return;const rdt=min(.05,raw);
  if(raw<.2){slowS+=raw;if(++slowN===90){const ms=slowS/90;/* slow for a second and a half: a step softer. Steady for a while: a step sharper again, and each time that turns out too much it waits twice as long */if(ms>Auto.slow){if(Auto.step(-1)&&good<0)patience=min(240,patience*2);good=0}else if(ms<Auto.quick&&Auto.down){if(++good>=patience)good=Auto.step(1)?-6:0}else if(good<0)good++;else good=0;slowN=slowS=0}}
  Pad.tick(rdt);Touch.tick();Stat.tick(raw);
  if(!G.paused){Watch.tick(rdt);G.slow=damp(G.slow,min(G.slowT,Watch.rate),9,rdt);const dt=rdt*G.slow;sim(dt,rdt);if(G.state!=='ride'&&G.state!=='fly'&&G.state!=='pass')Sand.update(P.pos,rdt);Worm.update(dt,G.t);Net.frame(dt);if(G.state==='pass')Pass.seat();Herd.update(dt);if(G.state==='pass'&&Pass.u>=1)Rid.tick(dt);if(G.state==='ride'){seat(P.pos);Rid.tick(dt);Worm.root.updateMatrixWorld(true)}pose(dt);Net.send(rdt);Dust.update(dt);Grain.update(dt);cam(dt,rdt)}
  hud(G.paused?0:rdt);draw()}

/* Build every material before play. Otherwise the first rope, bone or ship to appear freezes the game while its shader
   is built, always at the worst moment. The browser shares the graphics card with us, so one long job there also stops
   the murrow on the loading screen: shaders are built in the background, and the world is then handed over a few pieces
   per frame. Built for `rtA`, where the world is drawn; for the screen they would be different shaders, and built twice */
async function prewarm(){const off=[],cull=[],lay=[],b=mesh(new THREE.BoxGeometry(1,1,1),bitMat),turn=()=>new Promise(ok=>{requestAnimationFrame(ok);setTimeout(ok,100)}),
    built=o=>Promise.race([renderer.compileAsync(o,camera),new Promise(ok=>setTimeout(ok,15000))]);
  scene.add(b);scene.traverse(o=>{if(!o.visible){o.visible=true;off.push(o)}if(o.frustumCulled){o.frustumCulled=false;cull.push(o)}if(o.isMesh||o.isPoints||o.isLine||o.isSprite)lay.push([o,o.layers.mask])});
  try{renderer.setRenderTarget(rtA);const world=built(scene);await world;
    for(const q of[dof,fin,StormFx.q,...(Look.on?[shrink,dream,melt,shine]:[]),lift]){renderer.setRenderTarget(q===dof?rtB:q===fin?(Look.on?rtC:null):q===shrink?rtS:q===melt||q===shine?rtM:q===dream||q===lift?null:StormFx.rt);await built(q._mesh);await turn()}
    for(const[o]of lay)o.layers.mask=0;
    for(let i=0;i<lay.length;i+=10){const part=lay.slice(i,i+10);for(const[o,m]of part)o.layers.mask=m;renderer.setRenderTarget(rtA);renderer.render(scene,camera);for(const[o]of part)o.layers.mask=0;await turn()}}
  catch(e){console.warn('prewarm',e)}
  for(const[o,m]of lay)o.layers.mask=m;for(const o of off)o.visible=false;for(const o of cull)o.frustumCulled=true;scene.remove(b);try{renderer.setRenderTarget(null);draw()}catch(e){console.warn('prewarm',e)}}
Save.place();P.pos.y=dune(P.pos.x,P.pos.z);updateFeatures(P.pos);setState('title');Song.tick(0);Menu.open('title');$('fade').style.opacity=0;resize();Day.tick(0);prewarm().finally(()=>{prev=performance.now();requestAnimationFrame(frame);window.Load?.done();if(G.state==='title')Snd.init()});
