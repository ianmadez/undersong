'use strict';
/* ───────────── the journal ─────────────
   A leather book with a page for every murrow whose ground you have stood on: a sketch, what is said of it, and how much of
   its song you hold. The desert has no end, so neither does the book: it is divided by length,
   with a tab for each size (`SIZES`), and only as many names are written out as you have scrolled to. Pick one and the compass and a thread of light lead you back.
   Kept in the browser as `undersong.book`. The marks themselves are `Homes` in song.js */
/* a name, and the lengths that belong to it: from the first number, up to the next one's */
const SIZES=[['Young',0],['Grown',520],['Old',760],['Ancient',1000]];
const Book={k:{},sel:'',tab:0,all:[],n:0,
  load(){try{const d=JSON.parse(localStorage.getItem('undersong.book')||'{}');for(const k in d)if(/^-?\d{1,4},-?\d{1,4}$/.test(k)&&d[k]&&Number.isFinite(d[k].l))this.k[k]={d:+d[k].d||0,l:+d[k].l,r:+d[k].r||0,h:d[k].h?1:0,a:d[k].a?1:0}}catch{}
    /* anything you already knew before there was a book */for(const k of[...Object.keys(Song.known),...Homes.k])if(!this.k[k])this.k[k]={d:Song.known[k]?.t||0,l:Song.known[k]?.t||0,r:0}},
  save(){try{localStorage.setItem('undersong.book',JSON.stringify(this.k))}catch{}},
  meet(m){if(!m)return;const e=this.k[m.k]||(this.k[m.k]={d:Song.now(),l:0,r:0});e.l=Song.now();e.h=0;this.save()},
  /* a voice in a Listening Needle. h: only ever heard, a: you know its temper */
  heard(m){const e=this.k[m.k]||(this.k[m.k]={d:Song.now(),l:Song.now(),r:0,h:1});e.a=1;this.save()},
  rode(m){if(!m)return;this.meet(m);this.k[m.k].r++;this.save()},
  open(){if(Menu.on||!Menu.playing())return;Menu.pause('book')},
  size(m){let i=SIZES.length-1;while(m.len<SIZES[i][1])i--;return i},
  range(i){const a=SIZES[i][1],b=SIZES[i+1]?.[1];return!a?`under ${b} m`:b?`${a} to ${b.toLocaleString('en')} m`:`${a.toLocaleString('en')} m and over`},
  /* the ground you are on first, then the ones you were on last */
  list(){const h=Song.here?.k;return Object.keys(this.k).sort((a,b)=>(b===h)-(a===h)||this.k[b].l-this.k[a].l).map(k=>Homes.who(k))},
  far(m){const d=hypot(m.x-P.pos.x,m.z-P.pos.z);return d<1000?`${Math.round(d/10)*10} m`:`${(d/1000).toFixed(1)} km`},
  tally(m){const n=floor(Song.verses(m)+.05);let s='';for(let i=0;i<m.full;i+=5){const c=min(5,m.full-i);let g='';for(let j=0;j<c;j++){const on=i+j<n?'':' class="no"',w=h3(i+j,m.len,3)*2-1;g+=j<4?`<path${on} d="M${6+j*8+w} ${4+w}L${5+j*8-w} ${27+w*1.5}"/>`:`<path${on} d="M1 ${22+w}L36 ${8-w}"/>`}s+=`<svg viewBox="0 0 38 32" width="38" height="32">${g}</svg>`}return s},
  /* drawn to scale: the longest fills the page */
  sketch(m){const L=m.len/1080*316,T=lerp(7,12,clamp((m.len-400)/680)),x0=(350-L)/2+7,sd=m.x*.013+m.z*.007,Y=x=>58+sin(x*.024+sd)*9+sin(x*.011+sd*2)*7,w=u=>T*(u<.05?.72+u*5.6:1-.93*Math.pow(max(0,(u-.35)/.65),1.5));let up='',dn='',f='',sp='',ha='';
    for(let i=0;i<=60;i++){const u=i/60,x=x0+u*L;up+=`${i?'L':'M'}${x.toFixed(1)} ${(Y(x)-w(u)).toFixed(1)}`;dn+=`${i?'L':'M'}${x.toFixed(1)} ${(Y(x)+w(u)).toFixed(1)}`}
    const n=Math.round(m.len/26);for(let i=2;i<n;i++){const u=i/n,x=x0+u*L,r=w(u);if(r<1.4)break;f+=`M${x.toFixed(1)} ${(Y(x)-r).toFixed(1)}q${(r*.5).toFixed(1)} ${r.toFixed(1)} 0 ${(2*r).toFixed(1)}`;if(u>.16&&u<.8&&i%2)sp+=`M${(x-2).toFixed(1)} ${(Y(x)-r).toFixed(1)}l${(3+h3(i,m.len,1)*2).toFixed(1)} ${(-5-h3(i,m.len,2)*6).toFixed(1)}l2.5 6`;if(i%2)ha+=`M${(x-3).toFixed(1)} ${(Y(x)+r*.95).toFixed(1)}l4 ${(-r*.7).toFixed(1)}M${x.toFixed(1)} ${(Y(x)+r*.95).toFixed(1)}l4 ${(-r*.55).toFixed(1)}`}
    const hx=x0,hy=Y(x0),q=w(.0);const mouth=`M${hx} ${hy-q}q${-T*1.1} ${q*.4} ${-T*1.25} ${q*1.05}l${T*.95} ${q*.12}l${-T*.75} ${q*.5}q${T*.4} ${q*.6} ${T*1.05} ${q*.33}`;let te='';for(let i=0;i<4;i++)te+=`M${(hx-T*1.05+i*T*.27).toFixed(1)} ${(hy+q*.02+i*.3).toFixed(1)}l1 2.6l1-2.4`;
    return`<svg class="sk" viewBox="-4 0 358 118" role="img" aria-label="A drawing of ${m.name}"><g filter="url(#inkf)"><path class="ln" d="M4 ${92+sin(sd)*3}q80 ${-9+sin(sd)*6} 160 0t182 -3M40 101q60 -5 130 0M210 103q50 -5 110 -1"/><path class="fi" d="${up}${dn.split('L').reverse().join('L').replace(/^/,'L').replace('LM','L').replace(/M/,'')}Z"/><path d="${up}${dn}${mouth}"/><path class="ln" d="${f}${ha}"/><path d="${sp}${te}"/></g><g class="sc"><path d="M${345-316/10.8} 112h${316/10.8}m0-3v6m${-316/10.8}-6v6"/><text x="${345-316/10.8-6}" y="115" text-anchor="end">100 m</text></g></svg>`},
  age:m=>SIZES[Book.size(m)][0],
  /* fill the list. The page beside it follows whatever has the focus */
  show(i){const l=$('bk-list'),all=this.all=this.list();if(!l.append)return;/* it opens at the murrow whose ground you are on */if(i===undefined)i=all[0]?this.size(all[0]):0;this.tab=i;const a=this.on=all.filter(m=>this.size(m)===i),t=$('bk-tabs');
    t.textContent='';SIZES.forEach(([n],j)=>{const b=document.createElement('button'),s=document.createElement('span'),c=all.filter(m=>this.size(m)===j).length;b.type='button';b.setAttribute('role','tab');b.setAttribute('aria-selected',j===i);s.textContent=`${this.range(j)}, ${c}`;b.append(n,s);b.onclick=()=>this.turn(j);t.append(b)});
    l.textContent='';l.scrollTop=0;this.n=0;this.more();l.onscroll=()=>{if(l.scrollTop+l.clientHeight>l.scrollHeight-300)this.more()};
    if(!a.length){const p=document.createElement('p');p.textContent=i===SIZES.length-1?'You have not met one this long. There are not many.':'You haven\'t met any this size yet.';l.append(p)}
    const met=all.filter(m=>!this.k[m.k].h).length,w=all.filter(m=>Song.verses(m)>=m.full-.05).length,x=LEARN.at.length-1;$('bk-foot').textContent=`${met} ${met===1?'murrow':'murrows'} met, ${met<all.length?`${all.length-met} only heard, `:''} ${w} whole ${w===1?'song':'songs'}. ${Step.lvl===x?'Drift-step mastered.':`Drift-step ${Step.lvl} of ${x}.`}`;this.sel='';$('bk-page').style.visibility=a.length?'':'hidden';this.page(a[0])},
  turn(j){j=(j+SIZES.length)%SIZES.length;if(j===this.tab)return;Snd.book('leaf');this.show(j);$('bk-tabs').children[j]?.focus()},
  /* the next forty names of this tab */
  more(){const l=$('bk-list'),a=this.on.slice(this.n,this.n+40);this.n+=a.length;for(const m of a){const v=floor(Song.verses(m)+.05),b=document.createElement('button');b.type='button';b.dataset.k=m.k;const n=document.createElement('b'),s=document.createElement('span');n.textContent=m.name;s.textContent=v>=m.full?'Whole song':v?`${v} of ${m.full}${Song.fading(m)?', fading':''}`:this.k[m.k].h?'Only heard':this.k[m.k].r?'Ridden':'Not ridden';if(Homes.has(m))b.classList.add('mk');n.style.setProperty('--tilt',(h3(m.len,m.name.length,2)*1.6-.8).toFixed(2)+'deg');b.append(n,s);b.onclick=()=>{this.page(m);$('bk-go').disabled?0:$('bk-go').focus()};b.onfocus=()=>this.page(m);/* only a mouse that really moves: a list that scrolls under a still one must not choose */b.onpointermove=e=>{if(e.pointerType==='mouse'&&Pad.dev==='keys'&&(e.movementX||e.movementY)&&document.activeElement!==$('bk-go'))this.page(m,true)};l.append(b)}},
  page(m,quiet){if(!m||this.sel===m.k)return;if(this.sel&&!quiet)Snd.book('leaf');this.sel=m.k;const e=this.k[m.k],v=Song.verses(m),n=floor(v+.05),here=m===Song.here,q=$('bk-page');
    for(const b of $('bk-list').children||[])b.classList.toggle('at',b.dataset.k===m.k);
    $('bk-name').textContent=m.name;$('bk-what').textContent=`${this.age(m)} ${m.habit}, ${m.len.toLocaleString('en')} m`;$('bk-line').textContent=m.line;$('bk-draw').innerHTML=this.sketch(m);$('bk-tally').innerHTML=this.tally(m);
    $('bk-song').textContent=n>=m.full?`The whole song, all ${m.full} verses. One strike anywhere on its ground, and it comes.`:n?`${n} of ${m.full} verses.`:`None of its ${m.full} verses yet.`;
    this.knell(m,v);$('bk-more').textContent=[v>0?`It bears you ${Math.round((1/Song.ease(m)-1)*100)}% longer.`:'',e.r?`Ridden ${e.r===1?'once':e.r===2?'twice':e.r+' times'}.`:'',e.a?`Through the needle it sounded ${Listen.mood(m)}.`:'',m.horns>.35?'It lives near Mons Crescida and hears better than most.':''].filter(Boolean).join(' ');
    $('bk-far').textContent=here?'You are standing on its ground.':`Its ground is ${this.far(m)} from here.`;const g=$('bk-go');g.disabled=here;g.textContent=here?'You are here':Homes.has(m)?'Take the mark off':'Lead me there';if(q.scrollTo)q.scrollTo(0,0);this.fit();Menu.hint()},
  /* the page beside the list: written a little smaller when there is a lot to say, never so small it is hard to read. What still does not fit scrolls */
  fit(){const q=$('bk-page');if(!(q.clientHeight>0))return;for(let k=1;k>.77;k-=.04){q.style.setProperty('--fit',k.toFixed(2));if(!this.long())break}},
  long(){const q=$('bk-page');return q.scrollHeight>q.clientHeight+2},
  scroll(d){const q=$('bk-page');q.scrollTop+=d},
  /* up and down the names, whatever has the focus. It stops at both ends */
  step(d){const a=this.on;if(!a?.length)return;const i=a.findIndex(m=>m.k===this.sel),j=clamp(i+d,0,a.length-1);if(i===j)return;while(this.n<=j)this.more();const b=$('bk-list').children[j];this.page(a[j]);b.focus({preventScroll:true});b.scrollIntoView?.({block:'nearest'})},
  days(d){return d<1?'less than a day':d<1.5?'a day':`${Math.round(d)} days`},
  /* how long the knell still holds it: a line of ink that shortens. Full strength while it is held whole, then thin while the verses go */
  knell(m,v){const e=$('bk-keep');e.hidden=!(v>0);if(e.hidden)return;const s=Song.known[m.k],k=Song.keep(m),l=Song.left(m),out=v/m.fade,n=s.r||0,held=l>0;$('bk-ink').setAttribute('class',held?'':'thin');{const w=max(4,296*clamp(held?l/k:v/s.v));$('bk-ink').setAttribute('d',`M2 5q${(w/2).toFixed(0)} -2 ${w.toFixed(0)} 0`)};
    $('bk-kt').textContent=(held?`Safe in the knell for ${l<1.5?this.days(l):Math.round(l)+' more days'}, then it fades.`:`Fading from the knell. The last of it goes in ${this.days(out)}.`)+(n?` Learned again ${n===1?'once':n===2?'twice':n+' times'}, so it holds longer.`:'')},
  go(){const m=this.sel&&Homes.who(this.sel);if(!m||m===Song.here)return;const on=!Homes.has(m);Homes.flip(m);Snd.book('quill');if(!on){const k=m.k;this.show(this.tab);while(this.n<this.on.length&&![...$('bk-list').children].some(b=>b.dataset.k===k))this.more();[...$('bk-list').children].find(b=>b.dataset.k===k)?.focus();return}Menu.resume();Homes.face=1.4}};
Book.load();
$('bk-go').onclick=()=>Book.go();
