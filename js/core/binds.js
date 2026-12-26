'use strict';
/* ───────────── which key and which button does what ─────────────
   The rest of the game only knows the keys it started with (KeyE is "use", KeyQ is the coil). This stands in front of it:
   `Bind.at` turns the key you pressed into the one it means, and `Bind.role` does the same for a controller button. So a
   job can sit on any key and nothing else has to know. Two jobs can never share one: taking a key that is in use swaps them.
   Esc always pauses, 1 to 8 are always the emotes, and menus always use the arrows, Enter and the usual buttons. */
const KEYJOBS=[['KeyW','Forward, spur, faster'],['KeyS','Back, soothe, hover'],['KeyA','Left'],['KeyD','Right'],['Space','Run, strike, burst, jump a murrow'],['ShiftLeft','Drift-step'],['KeyE','Knell, climb in, jump off'],['KeyQ','Lift coil'],['KeyF','Bang the staff, feed, hammer, change murrows'],['KeyZ','Knell on your back, in your hand'],['KeyJ','Journal'],['KeyG','Mark a place'],['KeyT','Emote wheel'],['KeyC','Film camera'],['KeyH','Rope'],['KeyV','Microphone'],['KeyR','Race'],['KeyX','Look through the sand'],['KeyM','Mute'],['KeyP','Pause']],
  PADJOBS=[[7,'Run, strike, spur, faster'],[6,'Drift-step, soothe, hover'],[2,'Knell, climb in, jump off'],[0,'Lift coil'],[5,'Bang the staff, burst, jump a murrow'],[3,'Knell on your back or in your hand, feed, race, hammer, change murrows'],[1,'Break off a call'],[8,'Journal'],[15,'Mark a place'],[12,'Emote wheel'],[11,'Film camera'],[14,'Rope, look through the sand'],[13,'Microphone'],[9,'Pause']];
const KEYNAMES={Space:'Space',ShiftLeft:'Shift',ShiftRight:'Right Shift',ControlLeft:'Ctrl',ControlRight:'Right Ctrl',AltLeft:'Alt',AltRight:'Right Alt',ArrowUp:'↑',ArrowDown:'↓',ArrowLeft:'←',ArrowRight:'→',Enter:'Enter',Backspace:'Back',Tab:'Tab',CapsLock:'Caps',Backquote:'`',Minus:'-',Equal:'=',BracketLeft:'[',BracketRight:']',Backslash:'\\',IntlBackslash:'\\',Semicolon:';',Quote:"'",Comma:',',Period:'.',Slash:'/',NumpadAdd:'Num +',NumpadSubtract:'Num -',NumpadMultiply:'Num *',NumpadDivide:'Num /',NumpadDecimal:'Num .',NumpadEnter:'Num Enter',PageUp:'Pg Up',PageDown:'Pg Dn',Delete:'Del',Insert:'Ins',Home:'Home',End:'End'};
const keyName=c=>KEYNAMES[c]||c.replace(/^Key|^Digit/,'').replace(/^Numpad/,'Num ');
/* these belong to the game or to Windows */
const KEPT=/^(Escape|Digit[1-8]|F\d+|Meta.*|ContextMenu|OS.*|PrintScreen|Unidentified|)$/;
const Bind={k:{},b:[],rev:{},back:[],wait:null,quiet:0,
  plain(){for(const[c]of KEYJOBS)this.k[c]=c;this.b=[...Array(16).keys()];this.turn()},
  /* the same tables the other way round */
  turn(){this.rev={};for(const c in this.k)this.rev[this.k[c]]=c;this.back=[];this.b.forEach((p,r)=>this.back[p]=r)},
  load(){this.plain();try{const d=JSON.parse(localStorage.getItem('undersong.binds')||'{}'),k={...this.k};for(const c in k)if(typeof d.k?.[c]==='string'&&/^[A-Z]\w{1,20}$/.test(d.k[c])&&!KEPT.test(d.k[c]))k[c]=d.k[c];/* these two came later: if an older save gave their key to another job, they take a free one */for(const n of['KeyX','KeyZ'])if(!d.k?.[n]&&Object.keys(k).some(c=>c!==n&&k[c]===n))k[n]=['KeyB','KeyN','KeyU','KeyI','KeyO','KeyK','KeyL','KeyY'].find(q=>!Object.values(k).includes(q));if(new Set(Object.values(k)).size===KEYJOBS.length)this.k=k;
    if(Array.isArray(d.b)&&d.b.length===16&&this.b.every(i=>d.b.includes(i)))this.b=d.b.slice()}catch{}this.turn()},
  save(){try{localStorage.setItem('undersong.binds',JSON.stringify({k:this.k,b:this.b}))}catch{}},
  /* what a pressed key means. A key whose job has moved away means nothing; the right Shift helps the left one until it has a job */
  at(c){return this.rev[c]||(c in this.k?'':c==='ShiftRight'&&this.k.ShiftLeft==='ShiftLeft'?'ShiftLeft':c)},
  key(c){return keyName(this.k[c]||c)},
  role(i){return this.back[i]??i},
  set(dev,job,to){const T=dev==='pad'?this.b:this.k,was=T[job];for(const j in T)if(T[j]===to)T[j]=was;T[job]=to;this.changed()},
  reset(){this.plain();this.changed()},
  changed(){this.turn();this.save();for(const k in keys)keys[k]=false;for(const i in Pad.held)Pad.drop(i);this.show();relabel()},
  /* ── the screen ── */
  build(){for(const[dev,L]of[['keys',KEYJOBS],['pad',PADJOBS]]){const box=$('bd-'+dev);if(!box.append)return;for(const[job,label]of L){const r=document.createElement('div'),n=document.createElement('span'),b=document.createElement('button');r.className='bind';n.textContent=label;b.type='button';b.dataset.job=job;b.dataset.dev=dev;b.onclick=()=>this.ask(dev,job,b);r.append(n,b);box.append(r)}}
    $('bd-reset').onclick=()=>{this.stop();Menu.ask('binds')};this.show()},
  show(){for(const b of document.querySelectorAll('[data-job]')){const pad=b.dataset.dev==='pad',n=pad?Pad.name(this.b[+b.dataset.job]):this.key(b.dataset.job);put(b,n);b.classList.remove('wait');b.setAttribute('aria-label',`${b.parentNode.firstChild.textContent}: ${n}`)}},
  say(s){$('bd-say').textContent=s},
  ask(dev,job,el){if(performance.now()<this.quiet)return;this.stop();const w=this.wait={dev,job,el};el.classList.add('wait');el.textContent=dev==='pad'?'Press a button':'Press a key';this.say(dev==='pad'?'Press the controller button you want. Esc leaves it as it was.':'Press the key you want. Esc leaves it as it was.');setTimeout(()=>{if(this.wait===w)this.stop()},9000)},
  stop(){if(!this.wait)return;this.wait=null;this.say('');this.show()},
  take(to){const{dev,job}=this.wait,T=dev==='pad'?this.b:this.k,L=dev==='pad'?PADJOBS:KEYJOBS,o=Object.keys(T).find(j=>T[j]===to&&j!==String(job)),l=o&&L.find(q=>String(q[0])===o);this.wait=null;/* the press that chose it must not also press the button on the screen */this.quiet=performance.now()+250;this.set(dev,job,to);Snd.ui('ok');this.say(l?`That one was taken, so they changed places: ${l[1].toLowerCase()} is now on ${dev==='pad'?Pad.name(this.b[+o]):this.key(o)}.`:'')},
  /* true when it used the key */
  heard(e){if(!this.wait)return false;e.preventDefault();e.stopPropagation?.();if(e.repeat)return true;if(e.code==='Escape')this.stop();else if(this.wait.dev==='pad')this.say('Press it on the controller. Esc leaves it as it was.');else if(KEPT.test(e.code))this.say(`${keyName(e.code)||'That key'} is spoken for. Try another.`);else this.take(e.code);return true}};
Bind.load();
