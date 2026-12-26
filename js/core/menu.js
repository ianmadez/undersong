'use strict';
/* ───────────── menus ─────────────
   A stack of screens: opening one covers the last, Esc or Back returns to it. `Menu.on` is the screen showing, or
   null while you play, and the game takes no keys while it is set. Arrows and Enter work everywhere. */
const SCREENS=['title','dead','pause','settings','binds','sticks','controls','me','host','join','sure','book'];
const TABS=['video','graphics','sound','controls'];
const Menu={st:[],from:[],on:null,turn:0,yaw:PI,
  show(){const a=this.st.at(-1)||null;this.on=a;for(const s of SCREENS)$(s).classList.toggle('on',s===a);Update.show();this.hint();if(a)(a==='settings'?$('st-'+this.tab):a==='book'&&$('bk-list').querySelector?.('button')||/* a controller cannot type a name, and wants its own buttons first */Pad.dev==='pad'&&$({me:'d-cloak',binds:'bd-pad'}[a]||'x-none')?.querySelector?.('button')||this.items()[0])?.focus({preventScroll:true})},
  /* what the buttons do here, along the bottom. On a controller everywhere, with keys only in the journal */
  hint(){const h=$('hint'),a=this.on,pad=Pad.dev==='pad',L=[];if(!h.append)return;if(a&&pad){if(a==='book'){const g=$('bk-go');L.push([[12,13],'Choose']);if(!g.disabled&&Book.sel)L.push([[0],g.textContent]);if(Book.long())L.push(['Right stick','Read on']);L.push([[4,5],'Size'],[[1],'Close'])}else{L.push([[0],'Choose']);if(a==='settings')L.push([[4,5],'Tabs']);if(a==='me')L.push(['Right stick','Rotate']);if(a==='controls')L.push(['Right stick','Scroll']);if(!['title','dead'].includes(a))L.push([[1],a==='pause'?'Go on':'Back'])}}
    else if(a==='book'){L.push(['↑ ↓','Choose']);if(!$('bk-go').disabled&&Book.sel)L.push(['Enter',$('bk-go').textContent]);L.push(['Q E','Size'],[Bind.key('KeyJ'),'Close'])}
    h.textContent='';h.hidden=!L.length;for(const[k,t]of L){const s=document.createElement('span'),b=document.createElement('b');put(b,k===L[0][0]&&k[0]===12?'D-pad ↑ ↓':Array.isArray(k)?k.map(i=>Pad.name(i)).join(' '):k);s.append(b,t);h.append(s)}},
  wide:false,tab:'video',
  /* the tabs of the settings screen */
  turnTo(t,quiet){if(!TABS.includes(t))return;this.tab=t;for(const k of TABS){const on=k===t,b=$('st-'+k);b.setAttribute('aria-selected',on);b.tabIndex=on?0:-1;$('sp-'+k).hidden=!on}if(!quiet)$('st-'+t).focus()},
  next(d){const i=TABS.indexOf(this.tab)+d;Snd.ui('move');this.turnTo(TABS[(i+TABS.length)%TABS.length])},
  open(s){this.from[this.st.length]=document.activeElement;this.st.push(s);if(s==='me'){this.turn=0;this.wide=false}if(s==='book'){Snd.book('bopen');Book.show()}else Snd.ui('open');this.show();/* it can only be measured once it is on the screen, and again when the lettering has loaded */if(s==='book'){Book.fit();this.hint();document.fonts?.ready?.then(()=>{if(this.on==='book'){Book.fit();this.hint()}})}},
  back(){if(Update.going)return;Bind.stop();if(this.on==='book')Snd.book('bshut');else Snd.ui('back');if(this.on==='pause'||this.on==='book'&&this.st.length===1)this.resume();else if(this.on==='host'&&Net.on&&Net.peers.size)this.ask('close');else if(this.st.length>1){const was=this.st.pop();if(was==='host')Lobby.shut();this.show();/* back on the button that opened it */const L=this.items();[$('b-'+was),this.from[this.st.length]].find(b=>L.includes(b))?.focus?.()}},
  /* anything that takes you, or your friends, out of the desert is asked about first. The safe answer has the focus */
  ask(w){const n=Net.peers.size,room=Net.on||Net.calling;this.why=w;$('s-yes').hidden=$('s-no').hidden=false;$('s-no').textContent=w==='update'?'Later':'Stay';if(w==='binds'){$('s-no').textContent='Keep them';$('s-h').textContent='Are you sure?';$('s-t').textContent='This resets every key and controller button.';$('s-yes').textContent='Reset them all';this.open('sure');return}if(w==='update'||w==='restart'){const up=w==='update';if(!up)$('s-no').textContent='Not now';$('s-h').textContent=up?'Update ready':'Restart the game?';$('s-t').textContent=(Net.on&&Lobby.info?.hosting&&n?`${n===1?'One other is':n+' others are'} in your room and will be sent out. It is kept, and you can open it again. `:'')+'The game will close and open again. Your progress is saved.';$('s-yes').textContent=up?'Update and restart':'Restart';this.open('sure');return}if(w==='quit'){const h=Net.on&&Lobby.info?.hosting&&n;$('s-h').textContent='Quit to desktop?';$('s-t').textContent=h?`${n===1?'One other is':n+' others are'} in your room and will be sent out. It is kept, and you can open it again with the same code.`:'Your place is kept from the last time you stood on open sand.';$('s-yes').textContent='Quit';this.open('sure');return}$('s-h').textContent=w==='close'?'Close the room?':'Leave the desert?';$('s-t').textContent=w==='close'?`${n===1?'One other is':n+' others are'} in there. They will be sent out. The room is kept, and you can open it again with the same code.`:room?`${Lobby.info?.own&&Lobby.info.hosting?`Room ${Net.code} waits five minutes for you, and is kept after that.`:`Room ${Net.code} stays on your Join screen.`} You come back to where you are standing.`:'You\'ll go back to the title screen. Your last spot on open sand is saved.';$('s-yes').textContent=w==='close'?'Close it':'Leave';this.open('sure')},
  yes(){const w=this.why;if(w==='update'||w==='restart'){Update.go();return}if(w==='binds'){this.back();Bind.reset();return}if(w==='quit'){this.quit();return}this.st.pop();if(w==='close'){this.st.pop();Lobby.shut();this.show()}else{/* the room waits for its host; closing it for good is on the Host screen */Lobby.pt=0;Lobby.tick(1);Net.leave();setTimeout(()=>location.reload(),80)}},
  /* out of the program. From the title with nobody else about there is nothing to ask */
  async quit(){Lobby.pt=0;Lobby.tick(1);if(Net.on&&Lobby.info?.hosting)await Lobby.shut();Net.leave();try{const r=await fetch('/api/leave',{method:'POST'});if(!r.ok)throw r.status}catch{/* a program from before 0.8.3 does not know how */window.close();setTimeout(()=>this.say('Quit to desktop','This version can\'t close itself. Press Alt+F4.','Back'),700)}},
  clear(){this.st.length=0;this.show()},
  items(){return[...($(this.on).querySelectorAll?.('button:not([disabled]),input')||[])].filter(e=>!e.hidden&&!e.closest?.('[hidden]'))},
  move(d){const a=this.items(),i=a.indexOf(document.activeElement);if(a.length)a[(i<0?0:i+d+a.length)%a.length].focus()},
  rowOf:e=>e.closest?.('.seg,.bind,#bk-tabs,#set-tabs')||e,
  /* onto it, with a little of what is above and below it in sight */
  land(e){e.focus({preventScroll:true});e.scrollIntoView?.({block:'nearest'});if(this.rowOf(e)===this.rowOf(this.items()[0]))$(this.on).scrollTop=0},
  scroll(d){$(this.on).scrollTop+=d},
  /* left and right stay on their row. The two lists of keys and buttons stand side by side, so there they cross over */
  side(d){const a=this.items(),f=document.activeElement;if(!a.includes(f)){if(a[0])this.land(a[0]);return}const s=f.closest?.('.bd section');if(s){const o=d>0?s.nextElementSibling:s.previousElementSibling,L=o&&[...o.querySelectorAll('button')];if(L?.length)this.land(L[min(L.length-1,[...s.querySelectorAll('button')].indexOf(f))]);return}const L=a.filter(e=>this.rowOf(e)===this.rowOf(f)),i=L.indexOf(f)+d;if(L[i])this.land(L[i])},
  /* up and down go from row to row: a line of swatches is one row, entered at the one you are wearing */
  row(d,held){const f=document.activeElement,of=this.rowOf,s=f?.closest?.('.bd section'),a=this.items().filter(e=>!s||s.contains(e)||!e.closest('.bd'));if(!a.length)return;if(!a.includes(f)){this.land(a[0]);return}const R=[...new Set(a.map(of))],n=R.indexOf(of(f))+d;/* one button and a lot to read: move the page */if(R.length<2){this.scroll(d*110);return}/* holding it stops at the end, pressing again goes round */if(held&&!R[n])return;const r=R[(n+R.length)%R.length],L=a.filter(e=>of(e)===r),b=(L.find(e=>e.getAttribute?.('aria-pressed')==='true'||e.getAttribute?.('aria-selected')==='true')||L[0]);this.land(b)},
  playing(){return!['title','dead'].includes(G.state)},
  pause(s){if(G.paused||this.on||!this.playing())return;/* with company the desert goes on without you */G.paused=!Net.on;for(const k in keys)keys[k]=false;Snd.hush(true);Stick.x=Stick.y=0;if(document.pointerLockElement)document.exitPointerLock();Lobby.where();this.open(s==='book'?s:'pause')},
  resume(){G.paused=false;Snd.hush(false);this.clear();if(Pad.dev==='keys')lockView()},
  face(){return atan2(SUN.x,SUN.z)-1.5},/* where the camera stands on the Tidewright screen: across the light, so the pale mask does not burn out */
  /* true when the menu used the key */
  key(e){const t=e.target,typing=t?.type==='text',c=e.code,q=typing?'':Bind.at(c);if(!this.on)return false;
    if(c==='Escape'||q==='KeyP'&&this.on==='pause'){e.preventDefault();this.back()}
    else if(this.on==='dead'&&(c==='KeyR'||c==='Space'||c==='Enter')){e.preventDefault();begin()}
    else if(this.on==='book'&&(c==='ArrowDown'||c==='ArrowUp')){e.preventDefault();Book.step(c==='ArrowDown'?1:-1)}
    else if(this.on==='book'&&(c==='PageDown'||c==='PageUp')){e.preventDefault();Book.scroll(c==='PageDown'?160:-160)}
    else if(this.on==='book'&&c==='Enter'&&(t===document.body||t?.closest?.('#bk-list'))){e.preventDefault();if(!e.repeat)Book.go()}
    else if(c==='ArrowDown'||c==='ArrowUp'){e.preventDefault();this.row(c==='ArrowDown'?1:-1,e.repeat)}
    else if((c==='ArrowRight'||c==='ArrowLeft')&&!typing&&t?.type!=='range'){e.preventDefault();this.side(c==='ArrowRight'?1:-1)}
    else if((c==='KeyQ'||c==='KeyE')&&this.on==='book'){e.preventDefault();Book.turn(Book.tab+(c==='KeyE'?1:-1))}
    else if((c==='KeyQ'||c==='KeyE')&&this.on==='settings'){e.preventDefault();this.next(c==='KeyE'?1:-1)}
    else if(q==='KeyJ'&&this.on==='book'){e.preventDefault();this.back()}
    else if(q==='KeyM')Snd.mute();
    return true},
  place(){const d=Save.d;$('over').hidden=!d;const m=d?hypot(d.x,d.z):0;$('where').textContent=d?m>80?`Your last footprint is ${m<1000?floor(m/10)*10+' m':(m/1000).toFixed(1)+' km'} out.`:'You only just started.':''},
  sync(){for(const e of document.querySelectorAll('[data-opt]')){const v=Opt[e.dataset.opt];if(e.type==='range')e.value=v;else if(e.type==='checkbox')e.checked=!!v;else e.setAttribute('aria-pressed',e.dataset.v===String(v))}
    for(const e of document.querySelectorAll('[data-dress]'))e.setAttribute('aria-pressed',+e.dataset.v===Dress[e.dataset.dress]);$('who').value=Dress.name}};
/* The window. Undersong.exe moves the real one; in a browser there is only full screen or not, and it is the browser's to
   give and take away */
const Frame={app:null,was:'window',
  now(){return this.app||(document.fullscreenElement?'full':'window')},
  show(app){if(app)this.app=app;const can=this.app||document.fullscreenEnabled,m=this.now();$('win-l').hidden=$('win-r').hidden=!can;for(const b of document.querySelectorAll('[data-quit]'))b.hidden=!this.app;for(const b of document.querySelectorAll('[data-win]')){b.hidden=b.dataset.win==='borderless'&&!this.app;b.setAttribute('aria-pressed',b.dataset.win===m)}},
  async set(m){if(m===this.now())return;if(this.app){try{const r=await fetch('/api/window',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({mode:m})});if(r.ok){if(m!=='full')this.was=m;this.show((await r.json()).window)}}catch{}return}
    try{if(m==='full')await document.documentElement.requestFullscreen({navigationUI:'hide'});else await document.exitFullscreen()}catch{}},
  flip(){this.set(this.now()==='full'?this.was:'full')}};
/* A newer game, or a newer Undersong.exe, has been downloaded. Asked about once on the title; after that it is the first
   button there and on the pause screen. Only Undersong.exe has any of this */
const Update={ready:false,told:false,busy:false,b:null,
  see(i){/* not while more of it is still on its way: one restart is enough */const on=!!(i?.own&&!i.looking&&((i.waiting??i.ready??false)||i.program));this.ready=on;this.show();if(!on||this.told)return;if(Menu.on==='title'&&G.state==='title'){this.told=true;Menu.ask('update')}else if(Menu.playing()&&!Menu.on){this.told=true;lore('An update is ready. Pause to install it.',6)}},
  show(){if(!this.b){const b=this.b=document.createElement('button');b.type='button';b.id='b-upd';b.textContent='Update and restart';b.onclick=()=>Menu.ask('update')}const s=this.ready&&['title','pause'].includes(Menu.on)&&$(Menu.on).querySelector?.('.menu');if(s){if(this.b.parentNode!==s)s.prepend(this.b)}else this.b.remove?.()},
  /* what the program is busy with, in words */
  line(i){const g=i?.getting;return!i?.looking?'':!g?'Checking for updates.':g[1]?`Downloading an update, ${min(99,floor(g[0]/g[1]*100))}%.`:`Downloading an update, ${(g[0]/1048576).toFixed(1)} MB so far.`},
  async look(){if(this.busy)return;this.busy=true;const v=$('ver'),b=$('b-look');b.disabled=true;v.textContent='Checking for updates.';try{const r=await fetch('/api/update',{method:'POST'});if(!r.ok)throw 0;let i=await r.json();while(i.looking){v.textContent=this.line(i);await new Promise(ok=>setTimeout(ok,500));i=await(await fetch('/api/info')).json()}Lobby.info=i;this.told=false;this.see(i);v.textContent=this.ready?'An update is ready.':i.say?`Could not look for an update: ${i.say}.`:`You have the newest version, ${i.version}.`}catch{v.textContent='Could not look for an update.'}finally{this.busy=false;b.disabled=false}},
  async go(){if(this.going)return;this.going=true;this.say('Restarting','The game will close and open again. Give it a few seconds.');Lobby.pt=0;Lobby.tick(1);Net.leave();try{const r=await fetch('/api/restart',{method:'POST'});if(!r.ok)throw r.status;/* still here after this long: it did not work */setTimeout(()=>{if(this.going)this.stuck()},12000)}catch(e){/* a program from before 0.8.3 can load a new game, but cannot restart itself */if(Lobby.info?.ready&&!Lobby.info.program)location.reload();else this.stuck()}},
  stuck(){this.going=false;this.say('Close the game to finish','This version can\'t restart itself. Close every Undersong window, wait a few seconds and open the game again. Your progress is saved.','Back')},
  /* one screen with nothing to decide on it */
  say(h,t,back){Menu.why='';if(Menu.on!=='sure')Menu.open('sure');$('s-h').textContent=h;$('s-t').textContent=t;$('s-yes').hidden=true;$('s-no').hidden=!back;if(back){$('s-no').textContent=back;$('s-no').focus()}}};
function lockView(){try{const r=$('c').requestPointerLock();if(r&&r.catch)r.catch(()=>{})}catch{}}

{const swatch=(k,list,col)=>{for(let i=0;i<list.length;i++){const b=document.createElement('button');b.type='button';b.dataset.dress=k;b.dataset.v=i;if(col){b.className='sw';b.style.background='#'+list[i][1].toString(16).padStart(6,'0');b.title=list[i][0];b.setAttribute('aria-label',list[i][0])}else b.textContent=list[i];$('d-'+k).append(b)}};
 if($('d-cloak').append){swatch('cloak',CLOAKS,1);swatch('scarf',SCARVES,1);swatch('mask',MASKS);swatch('clay',CLAYS,1);swatch('staff',STAFFS)}
 for(const e of document.querySelectorAll('[data-dress]'))e.onclick=()=>{Dress.set(e.dataset.dress,+e.dataset.v);Menu.sync()};
 for(const e of document.querySelectorAll('[data-opt]')){const k=e.dataset.opt;if(e.type==='range')e.oninput=()=>Opt.set(k,+e.value);else if(e.type==='checkbox')e.onchange=()=>Opt.set(k,e.checked?1:0);else e.onclick=()=>{Opt.set(k,typeof OPT0[k]==='number'?+e.dataset.v:e.dataset.v);Menu.sync()}}
 for(const e of document.querySelectorAll('[data-open]'))e.onclick=()=>Menu.open(e.dataset.open);
 for(const e of document.querySelectorAll('[data-back]'))e.onclick=()=>Menu.back();
 $('who').oninput=()=>{Dress.set('name',$('who').value);if($('who').value!==Dress.name)$('who').value=Dress.name};
 $('go').onclick=()=>begin();$('again').onclick=()=>begin();$('on').onclick=()=>Menu.resume();
 $('over').onclick=()=>{Save.over();Menu.place();$('go').focus()};
 /* the finger on the wood, for every button there is, whether a hand, a mouse or a stick got it there. The staff is taller than you, so choosing one steps the camera back */
 addEventListener('focusin',e=>{const t=e.target;if(!Menu.on||!t?.matches?.('button,input'))return;Snd.ui('move');Menu.wide=!!t.closest('#d-staff')});addEventListener('pointerover',e=>{const t=e.target?.closest?.('button,.seg');if(!Menu.on||!t||t===Menu.hov)return;Menu.hov=t;if(t.matches('button'))Snd.ui('move');if(t.closest('#d-staff'))Menu.wide=true});addEventListener('click',e=>{const t=e.target?.closest?.('button');if(Menu.on&&t&&!t.matches('[data-back]'))Snd.ui('ok')},true);
 Bind.build();Cal.build();for(const t of TABS)$('st-'+t).onclick=()=>Menu.turnTo(t);Menu.turnTo('video',true);
 for(const b of document.querySelectorAll('[data-win]'))b.onclick=()=>Frame.set(b.dataset.win);document.addEventListener?.('fullscreenchange',()=>Frame.show());addEventListener('keydown',e=>{if(e.code==='F11'){e.preventDefault();Frame.flip()}});Frame.show();
 /* a clean page is the surest way back from the middle of a ride */
 for(const b of document.querySelectorAll('[data-quit]'))b.onclick=()=>Menu.on==='title'&&!Net.on?Menu.quit():Menu.ask('quit');
 $('leave').onclick=()=>Menu.ask('leave');$('s-yes').onclick=()=>Menu.yes();
 /* drag to turn the figure */
 let d=false;$('me').addEventListener('pointerdown',e=>{d=e.target===$('me')});addEventListener('pointerup',()=>d=false);$('me').addEventListener('pointermove',e=>{if(d)Menu.turn+=e.movementX*.011});
 /* The app may make a sound at once (main.js starts it), a web page not until it is touched: then the first touch of the title starts it */for(const k of['pointerdown','keydown'])addEventListener(k,()=>{if(G.state==='title')Snd.init()},{passive:true});
 Opt.apply();Menu.sync();Menu.place()}
