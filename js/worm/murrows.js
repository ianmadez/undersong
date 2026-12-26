'use strict';
/* ───────────── who they are ─────────────
   name, length in metres, habit, and what people say about it. `profile` turns the length and the habit into the
   numbers the hunt and the ride run on. Short means young: quick to hear, quick to anger, fast, and hard on a
   stranger. Long means old: slow, deep and hard to impress. The habit is how it hunts.
     sleeper  hard to wake, and does not let go once it has you      stalker  comes without spouts, hardly a heartbeat
     circler  wide long circles, hard to shake off in the ring       striker  strikes early, often where you just were
     feinter  breaks off its first charge, then comes again faster   warden   hears you sooner near its border */
const MURROWS=[
 ["Patientia Antiqua",1080,"sleeper","The first one most Tidewrights ever ride. It has carried nine generations and noticed perhaps three of them."],
 ["Longa Gyratrix",760,"circler","Goes round you for so long that people have fallen asleep. They do not wake up."],
 ["Exactor",640,"warden","Swims its border every night. Step over the line and it comes to collect."],
 ["Anna Cava",720,"stalker","You feel nothing until she is under you. Her heart is so slow that people take it for their own."],
 ["Denarius",430,"striker","Young, and cheap with its temper. It would rather hit the wrong spot now than the right one later."],
 ["Avunculus Tacitus",780,"stalker","Never known to roar. Three villages thought their valley was empty."],
 ["Mater Salis",700,"circler","Holds the old salt flats. She presses her circle tighter whenever somebody runs."],
 ["Molitura",460,"striker","Grinds stone when it has nothing else to hit. You can hear it practising."],
 ["Bimus",400,"feinter","Two winters old, by the rings on a shed tooth. Charges everything, including weather."],
 ["Vidua",740,"sleeper","Shares ground with the bones of her mate. Hard to wake. Do not be there when she does."],
 ["Lucernarius",560,"feinter","Follows lanterns, or the people who carry them. It comes close, turns off, and comes again."],
 ["Ignosce",620,"circler","Named for what the last rider said to it. It circles wide, as if it is thinking it over."],
 ["Diaconus",680,"warden","Keeps strict hours and a strict border. Dusk is the worst time to be on its ground."],
 ["Tumulus",590,"sleeper","Lies so still that sand has settled on it. Children used to sledge on its back."],
 ["Amita Tonans",520,"striker","You will hear her long before she arrives. It does not help."],
 ["Abyssus",790,"stalker","Lives deeper than any other. By the time the sand moves it is already on the way up."],
 ["Inquilinus",480,"warden","Moved in where an old one died, and guards the place like somebody might ask for it back."],
 ["Portus Frigidus",670,"sleeper","Sleeps under the old docks. The mooring rings knock together when it turns over."],
 ["Medulla",610,"striker","Broke its own jaw on a reef and kept swimming. It has hit everything since."],
 ["Dubiolum",410,"feinter","Turns back twice on every charge. The third time it means it."],
 ["Portitor",750,"circler","The smoothest ride in the south, if you can stand the wait."],
 ["Inquietus",440,"feinter","Barely grown, and never still. It chases its own wake."],
 ["Vagitus",420,"striker","Someone let a baby cry on its ground once. The village is called something else now."],
 ["Magistratus",730,"warden","Gives one warning, and the warning is a hole forty metres across."],
 ["Ioannes Mersus",690,"stalker","Comes up under water carriers. It may like the sound of a full skin."],
 ["Furiosulus",450,"warden","Small and furious. It has driven off murrows twice its length."],
 ["Cena Sera",570,"sleeper","Hunts after dark and is slow about it. It has never been seen to hurry."],
 ["Soror Alta",770,"circler","Breaches higher than any of them. Riders say you can see the Creditor's far side from her back."],
 ["Saburra",650,"sleeper","Heavy even for a murrow. It turns when it is ready."],
 ["Domina Paludis",600,"stalker","Swims under other sounds. Listen for the place where the wind goes missing."],
 ["Vortex",540,"circler","Its circle drags the sand in after it. More people drown than get bitten."],
 ["Obliqua",660,"feinter","An old break in her back makes her swim sideways. You will guess the wrong side."],
 ["Glarea",470,"striker","Lives where the sand is thin and takes it out on visitors."],
 ["Sponsa",580,"circler","Came to the ribs at the Ninth Nave every spring for years. Nobody knows whose they were."],
 ["Campana Septima",630,"warden","Beats seven to the turn. Tidewrights set their first drums by it."],
 ["Episcopus Pulveris",710,"sleeper","Every breach leaves a cloud that stands for an hour. Pilgrims used to wait for it."],
 ["Dextrorsus",550,"circler","Turns one way only. That is worth knowing."],
 ["Lis Antiqua",780,"warden","Has fought its neighbour over the same dune since before the towns. The dune has moved twice."],
 ["Occa",490,"striker","Rakes the sand with its spines up. It leaves its ground looking ploughed."],
 ["Dormiens",800,"sleeper","Woken once in living memory. Nobody will say who by."],
 ["Paenitentia",510,"feinter","Follows you to the border and waits there all night. By morning you will be sorry for something."],
 ["Scala Nigra",640,"stalker","Its spines are what you see last. One, then another, then all of them."],
 ["Carpentarius",530,"warden","Breaks sledges and leaves the people. No one has worked out why."],
 ["Clementia",400,"striker","The youngest on the chart and the worst. A Tidewright with a sense of humour named it."]];
const OLD_ONE=["Primigenius",800,"stalker","Older than the drought. It lives in the bay between the horns, where the song is loudest, and the others go quiet when it moves."];
/* The desert has no edge, so past the murrows with stories of their own the rest are made up on the spot: same
   rules, a Latin name of their own, and always the same one in the same place. About 1 in 25 is a giant. */
const HEADS='Rex Custos Umbra Filia Vox Rector Nutrix Dens Fames Ira Spina Testis Vigil Praedo Latro Hospes Pater Frater Erro Iudex Nauta Faber Cursor Heres Comes Furor'.split(' '),
  TAILS='Harenae Salis Noctis Maris Ventorum Ossium Abyssi Silentii Umbrarum Pulveris Lapidum Cinerum Solis Ferri Tempestatis Profundi Siccitatis Scopuli Undarum Aurorae Crepusculi Litoris Turbinis Mortuorum Famis Ruinae Lunae'.split(' ');
const RUMOUR={sleeper:['Nobody has ever woken it on purpose.','The sand over it has not moved in years.','It takes ages to wake up and holds a grudge for longer.'],stalker:['No one has ever heard this one coming.','If the wind stops, look at your feet.','It barely disturbs the sand on its way to you.'],circler:['It likes to take its time.','You will see its wake twice before you see it.','It can circle you for an hour before it charges.'],striker:['It hits first and looks for you afterwards.','Keep moving. It aims for where you were.','Its territory is full of holes from missed strikes.'],feinter:['It always fakes the first charge.','It turns away once and comes straight back.','It likes to see which way you run.'],warden:['It knows its border to the metre.','It chases off anything that crosses its border.','Step lightly near the line.']};
const HABITS=Object.keys(RUMOUR);
function stranger(i,j){const h=q=>h3(i*7+q,j*3-q*5,q+31),a=floor(h(1)*HEADS.length*.9999),b=floor(h(2)*TAILS.length*.9999),habit=HABITS[floor(h(3)*5.999)];return[HEADS[a]+' '+TAILS[b],h(4)<.04?1080:400+10*Math.round(h(5)*40),habit,RUMOUR[habit][floor(h(6)*2.999)]]}
/* the forty-four live nearest to where you start, in this order going outward */
const NEAR44=new Map;{const c=[];for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++)c.push([i,j,hypot(i,j)+atan2(j,i)*1e-4]);c.sort((a,b)=>a[2]-b[2]).slice(0,MURROWS.length).forEach(([i,j],n)=>NEAR44.set(i+','+j,MURROWS[n]))}
/* what people call it, by its name */
const HERS=/^(Longa|Anna|Mater|Vidua|Amita|Soror|Domina|Obliqua|Sponsa|Scala|Clementia|Paenitentia|Patientia|Medulla|Campana|Umbra|Filia|Vox|Nutrix|Fames|Ira|Spina)\b/,his=m=>HERS.test(m.name)?'her':'his';
/* how angry it is, 0 to 1: youth, the way it hunts, and how near it lives to Mons Crescida. `horns` is that last part, 1 at the
   foot of the mountain. Anger is in the figure it makes you drum (tap.js) and in how soon it loses patience with you, so whoever
   listens to the call already knows the ride. Nothing in the game says so.
   A long murrow has a long song, and a bigger gift for learning it. A young one's song is short, quick and worth less */
const SORE={sleeper:-.10,stalker:.04,circler:.04,feinter:.16,warden:.18,striker:.28},HORNS=[15000,27000];
const songOf=len=>max(6,Math.round(6+(len-400)/400*9));
function temper(m,horns){const a=clamp(.55*m.young+SORE[m.habit]+.45*horns);return Object.assign(m,{horns,anger:a,full:songOf(m.len),carry:max(3,Math.round(songOf(m.len)/4)),most:lerp(.20,.45,clamp((m.len-400)/680)),
  /* the long ones are patient with a memory: days the knell holds its song whole, then verses lost a day */keep:Math.round(lerp(5,14,clamp((m.len-400)/680))*(1-.2*a)),fade:lerp(1,.5,clamp((m.len-400)/680)),
  pat:Math.round(a*(PAT.length-1)),drain:lerp(.90,1.38,a),hear:m.hear*(1+.35*horns),wake:m.wake-12*horns,grip:m.grip*(1+.2*horns)})}
function profile([name,len,habit,line]){const y=clamp((800-len)/400)/* anything over 800 m counts as old */,l=(a,b)=>lerp(a,b,y),h=habit;return{name,len,habit,line,young:y,level:1+Math.round(y*3),
  hear:l(.9,1.25),wake:l(52,36)+(h==='sleeper'?12:0),keep:h==='sleeper'?18:26,drop:h==='sleeper'?16:h==='circler'?14:20,
  chase:l(.92,1.22),grip:l(.85,1.25)*(h==='striker'?1.3:h==='circler'?.75:h==='stalker'?.9:1),wide:h==='circler'?26:0,miss:h==='striker'?19:30,
  pace:l(.94,1.12),turn:l(.9,1.25),drain:l(.95,1.2),beat:floor(l(-8,14)),tint:l(1.10,.86),warm:l(-.03,.08)}}
