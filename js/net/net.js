'use strict';
/* ───────────── the room ─────────────
   Private rooms of up to eight. Every player runs their own game and owns their own body and their own murrow, and
   tells the others twenty times a second where those are. The room itself (app/src/room.rs) only passes messages on.
   A frame is [who][kind][...]: kind 1 a state (peer.js), 2 an event as JSON (`Net.on_x`), 9 a fact the room keeps.
   One player is the host: they keep the time, the storms and the ship. If they leave, the next in line takes over. */
const NET={rate:1/20,hold:300};/* seconds a dropped player keeps trying, the same as the room waits for its host */
const Net={ws:null,on:false,id:-1,host:-1,peers:new Map,facts:{},at:'',code:'',st:0,left:false,hear:{},ms:null,
  get mine(){return!this.on||this.host===this.id},get lead(){return this.on&&this.host===this.id},
  url(at,code){const u=/^wss?:\/\//.test(at)?at.replace(/\/+$/,''):'ws://'+at.replace(/^https?:\/\//,'').replace(/[/#].*$/,'');return`${u}/ws?code=${encodeURIComponent(code)}&name=${encodeURIComponent(Dress.name||'Tidewright')}`},
  /* resolves once the room has let you in; rejects with a sentence the player can use */
  join(at,code){this.left=false;this.at=at;this.code=code;return new Promise((ok,no)=>{let ws,done=false;const fail=s=>{if(done)return;done=true;try{ws?.close()}catch{}no(Error(s))};try{ws=new WebSocket(this.url(at,code))}catch{fail('That address does not look right.');return}ws.binaryType='arraybuffer';const tm=setTimeout(()=>fail('No answer from that address. Is the host in the game, on the same Wi-Fi?'),8000);
      ws.onmessage=e=>{const b=new Uint8Array(e.data);if(b[0]===255){let m;try{m=JSON.parse(TXT.decode(b.subarray(1)))}catch{return}if(m.t==='no'){const why=WHY[m.why]||'The room would not open.';if(done)this.kicked=why;else fail(why)}else if(m.t==='hi'){clearTimeout(tm);done=true;this.enter(ws,m);ok(m)}else if(this.ws===ws)this.seat(m)}else if(this.ws===ws)this.take(b)};
      ws.onerror=()=>{};ws.onclose=()=>{clearTimeout(tm);if(!done)fail('Could not reach that address.');else if(this.ws===ws)this.lost()}})},
  enter(ws,m){this.ws=ws;this.on=true;this.calling=false;this.kicked='';this.id=m.id;this.host=m.host;this.facts=m.facts||{};for(const p of this.peers.values())p.gone();this.peers.clear();for(const p of m.peers)this.peers.set(p.id,new Peer(p.id,p.name));World.enter();this.ev({t:'me',...Dress.look()})},
  seat(m){const was=this.host;this.host=m.host;if(m.t==='in'){this.peers.get(m.id)?.gone();this.peers.set(m.id,new Peer(m.id,m.name));lore(`${this.peers.get(m.id).name} is here.`,3.5);this.ev({t:'me',...Dress.look()},m.id);if(this.lead)World.brief(m.id)}else if(m.t==='out'){const p=this.peers.get(m.id);if(p){lore(`${p.name} has gone.`,3.5);p.gone();this.peers.delete(m.id)}World.out(m.id)}Voice.sync();if(was!==this.host&&this.lead)World.crowned()},
  take(b){const p=this.peers.get(b[0]);if(!p)return;/* what a message sets off here is not sent back out */Heard.hold++;try{if(b[1]===1)p.read(b);else{const m=JSON.parse(TXT.decode(b.subarray(2)));if(b[1]===9)World.fact(m.k,m.v);else if(b[1]===2&&typeof m.t==='string'&&Object.hasOwn(this.hear,m.t))this.hear[m.t](m,p)}}catch(e){if(!this.moan){this.moan=true;console.warn('a message made no sense',e)}}finally{Heard.hold--}},
  raw(to,b){const w=this.ws;/* a slow line drops states instead of queueing them up */if(!this.on||!w||w.readyState!==1||b[1]===1&&w.bufferedAmount>20000)return;b[0]=to;w.send(b)},
  json(to,kind,o){const d=ENC.encode(JSON.stringify(o)),b=new Uint8Array(d.length+2);b[1]=kind;b.set(d,2);this.raw(to,b)},
  ev(o,to=255){if(this.on)this.json(to,2,o)},fact(k,v){this.facts[k]=v;if(this.on)this.json(255,9,{k,v})},
  /* the line dropped: walk on alone, and try the door a few times */
  async lost(){this.ws=null;this.on=false;for(const p of this.peers.values())p.gone();this.peers.clear();World.alone();if(this.left)return;if(this.kicked){lore(this.kicked,6);this.kicked='';return}lore('The others have gone quiet. Calling again.',4);this.calling=true;const end=Date.now()+NET.hold*1000;for(let i=0;Date.now()<end;i++){await new Promise(r=>setTimeout(r,min(5000,1200+i*600)));if(this.on||this.left)return;try{await this.join(this.at,this.code);lore('There they are.',3);return}catch(e){if(e.message===WHY.closed||e.message===WHY.code)break}}this.calling=false;lore('No answer. You are alone out here.',6)},
  leave(){this.left=true;this.calling=false;try{this.ws?.close()}catch{}},
  /* after your own murrow has moved, before anyone is drawn */
  frame(dt){if(!this.on){Lamps.tick();return}World.tick(dt);for(const p of this.peers.values())p.tick(dt);for(const p of this.peers.values())p.body(dt);Lamps.tick()},
  send(dt){if(!this.on||(this.st-=dt)>0)return;this.st=max(0,this.st+NET.rate);if(G.state!=='title')this.raw(255,writeState())},
  each(f){for(const p of this.peers.values())if(p.live)f(p)}};
const TXT=new TextDecoder,ENC=new TextEncoder,WHY={code:'That code is not right. Ask the host for the new one.',full:'That room already has eight people in it.',closed:'The host has closed the room.',wait:'Too many wrong codes. Wait a minute.'};
