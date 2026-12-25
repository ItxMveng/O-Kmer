import test from 'node:test';
import assert from 'node:assert/strict';
import {titlePlayer,chatBubbles} from '../dist/mobile-life.js';
test('Musique du menu, geste après blocage, sourdine, onglet et départ',async t=>{
 let change,blocked=true;

 globalThis.document={hidden:false,addEventListener(_,fn){change=fn;}};
 t.after(()=>delete globalThis.document);
 const audio={paused:true,getAttribute(){return this.src;},removeAttribute(){delete this.src;},
 async play(){if(blocked)throw Error();this.paused=false;},pause(){this.paused=true;},load(){}};
 const button={setAttribute(){}},next={};
 const player=titlePlayer(audio,button,next,()=>.32);
 player.play();await Promise.resolve();assert.ok(audio.paused);
 blocked=false;button.onclick();assert.equal(audio.volume,.32);assert.match(audio.src,/makossa/);
 next.onclick();assert.match(audio.src,/bikutsi/);
 audio.onended();assert.match(audio.src,/makossa/);
 button.onclick();change();assert.ok(audio.paused);
 button.onclick();document.hidden=true;change();assert.ok(audio.paused);
 document.hidden=false;change();assert.equal(audio.paused,false);
 player.close();change();assert.ok(audio.paused);assert.equal(audio.src,undefined);
});
test('Les bulles séparent auteur et texte et la réponse reste unique',t=>{
 const make=()=>({items:[],append(...nodes){this.items.push(...nodes);},replaceChildren(){this.items=[];}});
 globalThis.document={createElement:make,createTextNode:text=>text};
 t.after(()=>delete globalThis.document);
 const panel=make();
 for(let i=0;i<2;i++)chatBubbles(panel,[['Junior','Asso']], 'Je suis là');
 assert.equal(panel.items.length,2);
 assert.equal(panel.items[0].items[0].textContent,'Junior');
 assert.equal(panel.items[1].className,'sent');
});
