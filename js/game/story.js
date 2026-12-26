'use strict';
/* ───────────── the story, a line at a time ─────────────
   `DRIP` plays in order, one line whenever the world has been quiet for a while, and remembers where you
   got to between sessions. `EVENTS` are said the first time something happens. */
const DRIP=[
 'When the sea dried up, the murrows stayed and learned to swim in the sand.',
 'Stand still at night and you can hear them, a long way down. We call it the undersong.',
 'Play a murrow its own verse and it takes you for an echo. It has never once taken anybody for a friend.',
 'Stay away and the sand wears the song out of your staff. A few days is enough.',
 'Where the song soaks into reef stone for long enough, the stone gets light. That is skylode.',
 'The coil on your back was your grandmother\'s. She ran it for forty years on a crystal the size of a tooth.',
 'Tidewrights take one crystal in ten and thank the wall. Your grandmother thanked it twice.',
 'Eleven winters ago a second moon came over the horizon, slowed down, and parked.',
 'The people inside call themselves the Assay. Their own world is so heavy that nothing on it has ever left the ground.',
 'A pinch of skylode lifts a house there. So they came for ours.',
 'They do not come down. Standing on Oumen makes them sick, so they work the camps from up there, by wire and mirror.',
 'That is why the camps are empty. The drill, the lamps and the ship all have someone\'s hands on them, very far away.',
 'The ship is called the Flicker. It knocks on a cliff, listens, and flies straight home with the answer.',
 'There are two seats in the Flicker, one behind the other. I think they meant to come out here in pairs, one to fly and one to listen to the rock.',
 'Then the first two set foot on Oumen and could not keep their food down. Nobody has sat in those seats since.',
 'They lost the first four camps in a night each. Then somebody up there thought of putting cushions under them.',
 'I have watched them weigh a crystal for an hour. I have never seen them ask one of us about it.',
 'Pull enough skylode out of a cliff and the murrows nearby go quiet. A week later they start wandering.',
 'The one that took the southern camp had been asleep for three hundred years. It swam in circles for days afterwards.',
 'My mother\'s chart marks where the song is loudest: Mons Crescida, between the horns. The Assay have a copy now.',
 'I do not know how you stop people who never land. You could start by taking their ship.'];
const EVENTS={tideway:'A tideway, the bed of an old current. The murrows travelled along it when there was a sea. When the water went they stayed where it left them, and nobody has claimed the road since.',cold:'No heat left in the sand tonight. Sleep under stone, or do not sleep.',thaw:'The sun has found us. My hands hurt, so I still have them.',calm:'The wind has stopped. My grandmother would already be running.',storm:'Here it is. Keep a hand on the wall.',after:'It has gone over. Everything out there has moved a little.',verse:'Every murrow sings one song all its life. Your staff keeps the pieces you ride through. We call them verses.',border:'Murrows keep to their own ground. One will not chase you over the line, but its neighbour can hear you too.',duet:'They never share sand unless somebody makes them. That is us, usually.',homeward:'There it goes, straight home. You could follow it.',fly:'No lock on it, and two seats under the glass. Somewhere above you a person has started shouting.',swat:'Nobody told me they could reach this high.',dusk:'Sun is going. The wind goes with it, and the wind was covering your steps.',night:'Your steps carry further at night. Watch the sand: it glows where a murrow is swimming.',dawn:'Morning. The wind is back.',lode:'Skylode. It jumped into the coil before you touched it.',flicker:'That is the Flicker, the Assay\'s ship. Nobody is in it.',assay:'An Assay camp. Everything stands on cushions, and it all moves by itself.',robbed:'That knocking is meant for you. Whoever is steering knows what comes to a noise like that.',seats:'Two seats, and the straps on both are still folded. This was built for two people a long way from home.',pair:'So this is how they were meant to do it. One flies, and the one behind watches the rock.',mons:'Mons Crescida. The sand is humming, and the peaks are above the weather.',valley:'A dry strait. Say something and listen to it come back.'};
const Story={i:0,q:34,said:new Set,
  once(k,now){if(this.said.has(k))return;if(loreT>1.2&&!now&&k!=='robbed'){this.wait=k;return}this.said.add(k);tale(EVENTS[k],7.5);this.q=max(this.q,22)},
  tick(dt){if(G.state!=='walk'||G.leaving||Worm.active&&Brain.mode!=='far'||G.noise>45||Sink.stuck)return;if(this.wait&&loreT<=0){const k=this.wait;this.wait=null;this.once(k);return}
    if(loreT>0)return;if((this.q-=dt)>0||this.i>=DRIP.length)return;tale(DRIP[this.i++],8.5);this.q=rnd(38,58);try{localStorage.setItem('undersong.story',this.i)}catch{}}};
try{Story.i=clamp(+localStorage.getItem('undersong.story')||0,0,DRIP.length)}catch{}
