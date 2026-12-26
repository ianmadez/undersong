'use strict';
/* every action in the game starts here, whichever device it came from. The jobs per state are in this one place */
function press(c,dev='keys'){if(Menu.on)return;keys[c]=true;if(G.paused)return;const s=G.state,side=c==='KeyA'||c==='KeyD';/* alone there is nobody to throw a rope, so that button looks through the sand */if(c==='KeyH'&&dev==='pad'&&s==='walk'&&!Net.peers.size)c='KeyX';if(s==='ride'&&dev==='pad'&&c==='KeyR'&&Swap.ready())c='KeyF';if(s!=='approach'&&s!=='tap'&&s!=='mount'&&Social.key(c))return;if(c==='KeyX'){Tide.scan();return}if(c==='KeyC'){Cine.flip();return}if(c==='KeyJ'){Book.open();return}
  if(s==='walk'){if(side)Sink.rock(c);else if(c==='KeyF'){if(Flicker.near()&&Flicker.mode==='park')Flicker.feed();else if(!Listen.on)Stow.out(()=>Thump.start(),true)}else if(c==='KeyZ'){if(dev==='pad'&&Flicker.near()&&Flicker.mode==='park')Flicker.feed();else Stow.toggle()}else if(c==='KeyE'){if(Listen.on)Listen.stop();else if(Pass.board());else if(Flicker.near()){if(Storm.on)lore('You can\'t take off in a sandstorm.',3);else Fly.start()}else if(!Listen.key()&&!Crescida.touch())Site.plant()}}
  else if(s==='ride'){if(c==='KeyW')hasten();else if(c==='Space')Vault.key();else if(c==='KeyF')Swap.key();else if(c==='KeyQ'||c==='KeyE')letGo()}
  else if(s==='pass'){if(c==='KeyQ'||c==='KeyE')Pass.jump(true)}
  else if(s==='tap'){if(c==='Space')strike(dev==='pad'?.008:0);else if(c==='KeyE')breakOff()}
  else if(s==='approach'){if(c in KEYS)answer(c)}else if(s==='mount'){if(c in KEYS)Swap.answer(c)}
  else if(s==='fly'){if(c==='KeyE')Fly.land();else if(c==='KeyF')Fly.peck()}}
/* turn the view. `by` is true while the player is pushing it */
function turnView(dy,dp,by){if(G.paused)return;if(by)G.lookT=0;G.cy+=dy;const p=G.cpit+dp*(Opt.inv?-1:1);/* on foot and riding you can look nearly straight up */G.cpit=G.state==='fly'?clamp(p,-.75,1.0):clamp(p,-1.35,.8)}
addEventListener('keydown',e=>{Pad.use('keys');if(Bind.heard(e)||Menu.key(e))return;const c=Bind.at(e.code);if(e.code==='Space'&&e.target.tagName!=='BUTTON'||/^(Tab|Arrow.*|Alt.*|Slash|Quote|Backspace|Page.*|Home|End)$/.test(e.code))e.preventDefault();if(e.repeat)return;
  if(c==='KeyM')Snd.mute();if((c==='KeyP'||c==='Escape')&&Menu.playing()){Menu.pause();return}if(c)press(c)});
addEventListener('keyup',e=>keys[Bind.at(e.code)]=false);addEventListener('blur',()=>{for(const k in keys)keys[k]=false;Pad.hush=true});
let drag=false;$('c').addEventListener('pointerdown',e=>{if(e.pointerType==='touch')return;drag=true;if(G.state==='tap')strike();else if(G.state==='walk'&&document.pointerLockElement){if(!Listen.on)Stow.out(()=>Thump.start(),true)}else if(['walk','ride','fly','pass'].includes(G.state))try{const r=$('c').requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch{}});addEventListener('pointerup',()=>drag=false);
addEventListener('mousemove',e=>{if((document.pointerLockElement||drag)&&!G.paused&&['walk','ride','tap','fly','pass'].includes(G.state)){/* browsers sometimes report one huge jump while the pointer is locked; ignore it */const mx=e.movementX,my=e.movementY;if(abs(mx)>300||abs(my)>300)return;if(abs(mx)+abs(my)>2)Pad.use('keys');if(Wheel.on){Wheel.push(mx,my);return}if(Wheel.hold>0)return;turnView(-mx*.0023*Opt.sens,my*.0018*Opt.sens,true)}});
/* Esc frees the mouse before any key reaches us, so losing the mouse is what opens the pause menu */
document.addEventListener?.('pointerlockchange',()=>{if(!document.pointerLockElement)Menu.pause()});
document.addEventListener?.('visibilitychange',()=>{if(document.hidden)Menu.pause()});
addEventListener('blur',()=>{Stick.x=Stick.y=0});
/* sound waits for a press in every browser, and a controller press does not always count */
for(const v of['pointerdown','keydown'])addEventListener(v,()=>{if(G.state!=='title')Snd.wake?.()});
