'use strict';

/* ───────────── hud ───────────── */
const cg=$('compass').getContext('2d'),sg=$('sg').getContext('2d'),tc=$('tc').getContext('2d');
function hud(rdt){if(loreT>0&&(loreT-=rdt)<=0)$('lore').classList.add('off');const s=G.state;Region.tick(rdt);if(s==='title'||s==='dead')return;
  {const on=s==='ride'||s==='pass'&&Pass.slot<9,m=on?Song.m:Song.here,v=Song.verses(m),n=Math.round(v),r=on?Song.pend:0;if(m){$('sc').textContent=m.name;$('vi').style.width=v/SONG.full*100+'%';$('vp').style.width=min(SONG.full-v,r)/SONG.full*100+'%';$('score').classList.toggle('fading',Song.fading(m));$('scl').textContent=s==='ride'&&Song.foreign?`On ${Song.here.name}'s ground`:r?`+${r} ${r>1?'verses':'verse'} if you let go in time`:n?`${n} of ${SONG.full} verses${Song.fading(m)?', fading':''}`:'You carry none of its song'}}
  /* compass */cg.clearRect(0,0,920,88);const view=s==='approach'||s==='mount'?atan2(look.x-off.x,look.z-off.z):G.cy;cg.textAlign='center';cg.font='600 26px Jura,sans-serif';const mark=(a,fn)=>{const d=atan2(sin(view-a),cos(view-a));if(abs(d)<1.15){cg.globalAlpha=1-abs(d)/1.2;fn(460+d*390)}};
  cg.strokeStyle=cg.fillStyle='#f3e2cb';cg.lineWidth=2;for(let i=0;i<48;i++)mark(i*PI/24,x=>{cg.beginPath();cg.moveTo(x,52);cg.lineTo(x,i%6?62:74);cg.stroke()});[...(Day.y>-.05?[['Sun',atan2(SUNT.x,SUNT.z)]]:[]),['Creditor',atan2(.62,-.74)],['Moon',atan2(-.82,-.25)],...(s==='walk'&&Flicker.mine&&Flicker.mode==='park'?[['Flicker',atan2(Flicker.pos.x-P.pos.x,Flicker.pos.z-P.pos.z)]]:[]),...(Song.d<700&&Song.next?[['Border',Song.a]]:[]),...(Storm.phase==='calm'?[['Storm',atan2(-WIND.x,-WIND.z)]]:[]),...Social.marks(),...(Storm.on&&Storm.cave?[['Caves',atan2(Storm.cave.x-P.pos.x,Storm.cave.z-P.pos.z)]]:[]),['Crescida',atan2(Crescida.x-P.pos.x,Crescida.z-P.pos.z)]].forEach(([n,a])=>mark(a,x=>cg.fillText(n,x,40)));
  const pt=s==='ride'?[gates[0].x,gates[0].z]:null;if(pt)mark(atan2(pt[0]-P.pos.x,pt[1]-P.pos.z),x=>{cg.fillStyle='#7ff0dc';cg.beginPath();cg.moveTo(x,50);cg.lineTo(x-11,82);cg.lineTo(x+11,82);cg.fill()});
  if(Worm.active&&s==='tap')mark(atan2(Worm.pos.x-P.pos.x,Worm.pos.z-P.pos.z),x=>{cg.fillStyle='#ff7a45';cg.beginPath();cg.arc(x,68,9,0,7);cg.fill()});cg.globalAlpha=1;
  Vib.draw(rdt);
  const d=Worm.active?floor(hypot(Worm.pos.x-P.pos.x,Worm.pos.z-P.pos.z)):0;$('sgl').textContent=s==='fly'&&!Worm.active?`${floor(Fly.v.length()*3.6)} km/h`:s==='ride'||s==='pass'?`${floor(Rd.sp*3.6)} km/h, ${(Rd.dist/1000).toFixed(1)} km`:Worm.active?s==='walk'?(d<200?'Something is close':'Something is moving'):`${Song.m?.name||'Murrow'}, ${d} m`:'Ground is quiet';
  if(s==='walk'){const n=G.noise;$('fi').style.width=n+'%';$('foot').classList.toggle('hot',n>45);$('fl').textContent=P.quiet>.5&&Gait.name&&n<45?'Drift-step: '+Gait.name:n<20?'Your steps are lost in the wind':n<45?'Your rhythm carries':'It has your rhythm'}
  if(s==='fly'){$('ti').style.width=Flicker.fuel+'%';$('temper').classList.toggle('low',Flicker.fuel<25)}
  if(s==='ride'){$('ti').style.width=max(0,Rd.temper)+'%';$('temper').classList.toggle('low',Rd.temper<28)}
  if(s==='tap'){Tap.judge-=rdt;$('judge').style.opacity=clamp(Tap.judge*3);const c=tc,X=380,now=Tap.t;c.clearRect(0,0,760,760);c.lineCap='round';const arc=(r,a0,a1,w,col)=>{c.beginPath();c.arc(X,X,r,a0,a1);c.lineWidth=w;c.strokeStyle=col;c.stroke()};
    arc(330,PI*.6,PI*1.4,7,'rgba(20,8,5,.5)');arc(330,-PI*.4,PI*.4,7,'rgba(20,8,5,.5)');if(Tap.call>0)arc(330,PI*.6,PI*(.6+.8*Tap.call/100),9,'#7ff0dc');if(Tap.alarm>0)arc(330,PI*(.4-.8*min(1,Tap.alarm/100)),PI*.4,9,'#ff7a45');
    c.font='600 25px Jura,sans-serif';c.textAlign='center';c.fillStyle='#7ff0dc';c.fillText('Call',150,672);c.fillStyle='#ff7a45';c.fillText('Alarm',610,672);
    const p=exp(-P.strike*9);arc(92+p*14,0,7,5+p*9,'#f3e2cb');c.globalAlpha=.18+p*.5;c.beginPath();c.arc(X,X,90,0,7);c.fillStyle='#7ff0dc';c.fill();c.globalAlpha=1;
    for(const n of Tap.notes){const q=n.t-now;if(n.hit||q>1.5||q<-.17)continue;c.globalAlpha=clamp((1.5-q)*2)*.95;arc(92+max(q,-.1)*158,0,7,q<.16?9:5,q<.16?'#7ff0dc':'#f3e2cb')}c.globalAlpha=1}}

