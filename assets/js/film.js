// Standard video controls remain available, including captions and mute.
const film=document.getElementById('snow');
const cuts=[...document.querySelectorAll('[data-cut]')];
const replay=document.querySelector('[data-replay]');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const links=[...document.querySelectorAll('.playlist a')];
const pieces=[film,...document.querySelectorAll('.programme-entry video')];
let active=0;
function showShot(){
  const at=film.currentTime+.0001;
  let i=cuts.length-1;
  while(i>0&&Number(cuts[i].dataset.cut)>at)i--;
  if(i!==active){
    cuts[active].setAttribute('aria-current','false');
    cuts[i].setAttribute('aria-current','true');
    active=i;
  }
}
const begin=()=>film.play().catch(()=>{ /* Native playback stays available. */ });
function playFrom(button){
  // Seek just inside the shot so rounding never shows the previous frame.
  film.currentTime=Number(button.dataset.cut)+.018;
  showShot();begin();
}
cuts.forEach(button=>button.addEventListener('click',()=>playFrom(button)));
replay.addEventListener('click',()=>{
  film.scrollIntoView({behavior:'instant',block:'center'});
  cuts[1].focus({preventScroll:true});
  playFrom(cuts[1]);
});
film.addEventListener('timeupdate',showShot);
film.addEventListener('seeked',showShot);
document.querySelector('.reel').hidden=false;
replay.hidden=false;
pieces.forEach((video,i)=>{
  video.addEventListener('play',()=>{
    links.forEach((link,j)=>link.setAttribute('aria-current',String(i===j)));
  });
});
reduced.addEventListener('change',()=>{if(reduced.matches)film.pause();});
if(!reduced.matches&&!navigator.connection?.saveData&&(!location.hash||['#programme','#top','#snow'].includes(location.hash)))begin();
