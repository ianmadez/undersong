'use strict';
/* ───────────── menus ─────────────
   A stack of screens: opening one covers the last, Esc or Back returns to it. `Menu.on` is the screen showing, or
   null while you play, and the game takes no keys while it is set. Arrows and Enter work everywhere. */
const SCREENS=['title','dead','pause','settings','controls','me','host','join','sure','book'];
const Menu={st:[],on:null,turn:0,yaw:PI,
  show(){const a=this.st.at(-1)||null;this.on=a;for(const s of SCREENS)$(s).classList.toggle('on',s===a);if(a)(a==='book'&&$('bk-list').querySelector?.('button')||this.items()[0])?.focus({preventScroll:true})},
  wide:false,
  open(s){this.st.push(s);if(s==='me'){this.turn=0;this.wide=false}if(s==='book'){Snd.book('bopen');Book.show()}else Snd.ui('open');this.show()},
  back(){if(this.on==='book')Snd.book('bshut');else Snd.ui('back');if(this.on==='pause'||this.on==='book'&&this.st.length===1)this.resume();else if(this.on==='host'&&Net.on&&Net.peers.size)this.ask('close');else if(this.st.length>1){const was=this.st.pop();if(was==='host')Lobby.shut();this.show();$('b-'+was)?.focus?.()}},
  /* anything that takes you, or your friends, out of the desert is asked about first. The safe answer has the focus */
  ask(w){const n=Net.peers.size,room=Net.on||Net.calling;this.why=w;$('s-h').textContent=w==='close'?'Close the room?':'Leave the desert?';$('s-t').textContent=w==='close'?`${n===1?'One other is':n+' others are'} in there. They will be sent out. The room is kept, and you can open it again with the same code.`:room?`${Lobby.info?.own&&Lobby.info.hosting?`Room ${Net.code} waits five minutes for you, and is kept after that.`:`Room ${Net.code} stays on your Join screen.`} You come back to where you are standing.`:'You go back to the title. Your place is kept from the last time you stood on open sand.';$('s-yes').textContent=w==='close'?'Close it':'Leave';this.open('sure')},
  yes(){const w=this.why;this.st.pop();if(w==='close'){this.st.pop();Lobby.shut();this.show()}else{/* the room waits for its host; closing it for good is on the Host screen */Lobby.pt=0;Lobby.tick(1);Net.leave();setTimeout(()=>location.reload(),80)}},
  clear(){this.st.length=0;this.show()},
  items(){return[...($(this.on).querySelectorAll?.('button:not([disabled]),input')||[])].filter(e=>!e.hidden)},
  move(d){const a=this.items(),i=a.indexOf(document.activeElement);if(a.length)a[(i<0?0:i+d+a.length)%a.length].focus()},
  /* up and down go from row to row: a line of swatches is one row, entered at the one you are wearing */
  row(d){const a=this.items(),of=e=>e.closest?.('.seg,#bk-tabs')||e,f=document.activeElement;if(!a.length)return;if(!a.includes(f)){a[0].focus();return}const R=[...new Set(a.map(of))],r=R[(R.indexOf(of(f))+d+R.length)%R.length],L=a.filter(e=>of(e)===r);(L.find(e=>e.getAttribute?.('aria-pressed')==='true'||e.getAttribute?.('aria-selected')==='true')||L[0]).focus()},
  playing(){return!['title','dead'].includes(G.state)},
  pause(s){if(G.paused||this.on||!this.playing())return;/* with company the desert goes on without you */G.paused=!Net.on;for(const k in keys)keys[k]=false;Snd.hush(true);Stick.x=Stick.y=0;if(document.pointerLockElement)document.exitPointerLock();Lobby.where();this.open(s==='book'?s:'pause')},
  resume(){G.paused=false;Snd.hush(false);this.clear();if(Pad.dev==='keys')lockView()},
  face(){return atan2(SUN.x,SUN.z)-1.5},/* where the camera stands on the Tidewright screen: across the light, so the pale mask does not burn out */
  /* true when the menu used the key */
  key(e){const t=e.target,typing=t?.type==='text',c=e.code;if(!this.on)return false;
    if(c==='Escape'||c==='KeyP'&&this.on==='pause'){e.preventDefault();this.back()}
    else if(this.on==='dead'&&(c==='KeyR'||c==='Space'||c==='Enter')){e.preventDefault();begin()}
    else if(c==='ArrowDown'||c==='ArrowUp'){e.preventDefault();this.row(c==='ArrowDown'?1:-1)}
    else if((c==='ArrowRight'||c==='ArrowLeft')&&!typing&&t?.type!=='range'){e.preventDefault();this.move(c==='ArrowRight'?1:-1)}
    else if((c==='KeyQ'||c==='KeyE')&&this.on==='book'){e.preventDefault();Book.turn(Book.tab+(c==='KeyE'?1:-1))}
    else if(c==='KeyJ'&&this.on==='book'){e.preventDefault();this.back()}
    else if(c==='KeyM'&&!typing)Snd.mute();
    return true},
  place(){const d=Save.d;$('over').hidden=!d;const m=d?hypot(d.x,d.z):0;$('where').textContent=d?m>80?`Your last footprint is ${m<1000?floor(m/10)*10+' m':(m/1000).toFixed(1)+' km'} out.`:'You had only just set off.':''},
  sync(){for(const e of document.querySelectorAll('[data-opt]')){const v=Opt[e.dataset.opt];if(e.type==='range')e.value=v;else if(e.type==='checkbox')e.checked=!!v;else e.setAttribute('aria-pressed',e.dataset.v===String(v))}
    for(const e of document.querySelectorAll('[data-dress]'))e.setAttribute('aria-pressed',+e.dataset.v===Dress[e.dataset.dress]);$('who').value=Dress.name}};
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
 /* full screen is the browser's to give and take away, so the box only follows it */
 /* the finger on the wood, for every button there is, whether a hand, a mouse or a stick got it there. The staff is taller than you, so choosing one steps the camera back */
 addEventListener('focusin',e=>{const t=e.target;if(!Menu.on||!t?.matches?.('button,input'))return;Snd.ui('move');Menu.wide=!!t.closest('#d-staff')});addEventListener('pointerover',e=>{const t=e.target?.closest?.('button,.seg');if(!Menu.on||!t||t===Menu.hov)return;Menu.hov=t;if(t.matches('button'))Snd.ui('move');if(t.closest('#d-staff'))Menu.wide=true});addEventListener('click',e=>{const t=e.target?.closest?.('button');if(Menu.on&&t&&!t.matches('[data-back]'))Snd.ui('ok')},true);
 const full=()=>{try{const e=document.documentElement;if(document.fullscreenElement)document.exitFullscreen();else e.requestFullscreen?.({navigationUI:'hide'})?.catch?.(()=>{})}catch{}};$('o-full').onchange=full;document.addEventListener?.('fullscreenchange',()=>$('o-full').checked=!!document.fullscreenElement);addEventListener('keydown',e=>{if(e.code==='F11'){e.preventDefault();full()}});
 /* a clean page is the surest way back from the middle of a ride */
 $('leave').onclick=()=>Menu.ask('leave');$('s-yes').onclick=()=>Menu.yes();
 /* drag to turn the figure */
 let d=false;$('me').addEventListener('pointerdown',e=>{d=e.target===$('me')});addEventListener('pointerup',()=>d=false);$('me').addEventListener('pointermove',e=>{if(d)Menu.turn+=e.movementX*.011});
 /* a page may not make a sound until it is touched, so the first touch of the title starts it */for(const k of['pointerdown','keydown'])addEventListener(k,()=>{if(G.state==='title')Snd.init()},{passive:true});
 Opt.apply();Menu.sync();Menu.place()}
