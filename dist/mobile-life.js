// Reuse a single audio element across menu interactions and tab changes.
export function titlePlayer(audio,button,next,level){
 const songs=[['Makossa','makossa'],['Bikutsi','bikutsi']];
 let index=0,muted=false,closed=false;
 const label=()=>{
  const on=!audio.paused;
  button.textContent=(on?'Ⅱ ':'♫ ')+songs[index][0];
  button.setAttribute('aria-pressed',String(on));
  button.title=on?'Couper la musique':'Écouter la musique';
 };
 const play=()=>{
  if(muted||closed||document.hidden)return;
  audio.volume=level();
  if(!audio.getAttribute('src'))audio.src='assets/ql-'+songs[index][1]+'.mp3';
  audio.play().then(label,label);
 };
 const advance=()=>{
  index=(index+1)%songs.length;
  audio.removeAttribute('src');play();
 };
 button.onclick=()=>{
  muted=!audio.paused;
  if(muted)audio.pause();else play();
  label();
 };
 next.onclick=()=>{muted=false;advance();};
 audio.onended=advance;
 document.addEventListener('visibilitychange',()=>{
  if(document.hidden)audio.pause();else play();
 });
 return {play,close(){closed=true;audio.pause();audio.removeAttribute('src');audio.load();}};
}

export function chatBubbles(element,messages,reply){
 element.replaceChildren();
 for(const [sender,text] of messages){
  const bubble=document.createElement('span'),name=document.createElement('strong');
  name.textContent=sender;
  bubble.append(name,document.createTextNode(text));
  element.append(bubble);
 }
 if(reply){
  const mine=document.createElement('span');
  mine.className='sent';mine.textContent=reply+'  ✓✓';
  element.append(mine);
 }
}
