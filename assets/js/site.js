// Keep links and copy usable if motion, WebGL or the photo model cannot load.
import {animate} from './lib/motion-mini.js';

const en=document.documentElement.lang==='en';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const $=s=>document.querySelector(s);
const mast=$('.mast'), menu=$('.menu'), alt=$('[data-alt]');
const hero=$('.hero');
const reveal=(node,delay=0)=>{
  if(!reduced.matches&&node.animate) animate(node,{opacity:[.18,1],transform:['translateY(9px)','translateY(0px)']},{duration:.48,delay,ease:[.17,.76,.25,1]});
};

if(hero){
  const solid=()=>mast.classList.toggle('is-solid',scrollY>42);
  solid();addEventListener('scroll',solid,{passive:true});
  import('./harbor.js').then(({initHarbor})=>initHarbor(hero)).catch(()=>{ /* The poster is always available. */ });
}
if(hero||document.body.classList.contains('programme')){
  const alignLanguage=()=>{alt.hash=document.getElementById(location.hash.slice(1))?location.hash:'';};
  addEventListener('hashchange',alignLanguage);alignLanguage();
}

function closeMenu(restore){
  if(!menu.open)return;
  menu.open=false;
  if(restore)menu.querySelector('summary').focus({preventScroll:true});
}
document.addEventListener('click',event=>{
  if(event.target.closest('.menu a'))closeMenu(false);
  else if(!menu.contains(event.target))closeMenu(false);
});
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeMenu(true);});
document.addEventListener('focusin',e=>{if(!menu.contains(e.target))closeMenu(false);});

const handoff=$('[data-handoff]');
if(handoff){
  const next=handoff.querySelector('[data-next]');
  const labels=en?['Continue in Codex','Use “Moonlight Festival”','Start over']:['Codex에서 이어가기','제목을 ‘달빛축제’로 정하기','다시 해보기'];
  const scenes=[...handoff.querySelectorAll('[data-scene]')];
  let index=0;
  next.hidden=false;
  next.addEventListener('click',()=>{
    index=(index+1)%scenes.length;
    handoff.dataset.handoff=scenes[index].dataset.scene;
    handoff.querySelector('.print__title').hidden=index!==2;
    scenes.forEach((node,i)=>node.hidden=i!==index);
    next.querySelector('span').textContent=labels[index];
    reveal(scenes[index]);
    if(index===2)reveal(handoff.querySelector('.print__title'),.12);
    if(matchMedia('(max-width:48rem)').matches){
      const print=handoff.querySelector('.print');
      const start=print.getBoundingClientRect().top;
      const end=next.getBoundingClientRect().bottom;
      const space=innerHeight-mast.offsetHeight-30;
      const delta=end-start<space?start-mast.offsetHeight-12:end-innerHeight+24;
      if(start<mast.offsetHeight||end>innerHeight-10)scrollBy({top:delta,behavior:reduced.matches?'instant':'smooth'});
    }
  });
}

const observer=new IntersectionObserver(entries=>{
  entries.forEach(({target,isIntersecting})=>{if(!isIntersecting)target.pause();});
});
const videos=[...document.querySelectorAll('video[controls]')];
videos.forEach(v=>{
  const cue=v.parentElement.querySelector('.feature__cue');
  if(cue){
    // Leave native controls in place for no-JS browsers and after the first play.
    v.controls=false;
    cue.hidden=false;
    const present=()=>{
      const fromButton=document.activeElement===cue;
      v.controls=true;cue.hidden=true;
      if(fromButton)v.focus({preventScroll:true});
    };
    cue.addEventListener('click',()=>{
      present();
      v.play().catch(()=>{ /* Let the visitor retry with native controls. */ });
    });
    v.addEventListener('play',present,{once:true});
  }
  observer.observe(v);
  v.addEventListener('play',()=>videos.forEach(other=>{if(other!==v)other.pause();}));
});

const element=(tag,props={},children=[])=>{
  const el=Object.assign(document.createElement(tag),props);
  el.append(...children);
  return el;
};
const player=(id,title)=>element('iframe',{
  src:'https://www.youtube-nocookie.com/embed/'+id+'?autoplay=1&rel=0',
  title,className:'yt__frame',allow:'autoplay; encrypted-media; picture-in-picture; fullscreen',
  referrerPolicy:'strict-origin-when-cross-origin'
});
document.querySelectorAll('.yt[data-yt]').forEach(button=>{
  button.disabled=false;
  button.addEventListener('click',()=>{
    const movie=player(button.dataset.yt,button.getAttribute('aria-label'));
    button.replaceWith(movie);movie.focus({preventScroll:true});
  });
});

function catalogue(){
  const data=JSON.parse($('#works').textContent);
  const bySlug=new Map(data.map(w=>[w.slug,w]));
  const rows=[...document.querySelectorAll('.pick')];
  const filters=[...document.querySelectorAll('.chip[data-q]')];
  const view=$('.con__view'), media=$('.con__media'), acts=$('.con__acts'), heading=$('.con__name'), list=$('.picks');
  const compact=matchMedia('(max-width:48rem)');
  const behaviour=()=>reduced.matches?'instant':'smooth';
  const shown=()=>rows.filter(row=>!row.parentElement.hidden);
  const local=slug=>(en?'/en':'')+'/work/'+slug+'/';
  const action=(label,href)=>element('a',{textContent:label,href,className:'btn',...(href.startsWith('https:')?{target:'_blank',rel:'noopener noreferrer'}:{})});
  let current='',active='all',pending;
  const select=(slug,withMotion=true)=>{
    if(current===slug)return;
    current=slug;
    const w=bySlug.get(slug);
    rows.forEach(row=>row.setAttribute('aria-current',String(row.dataset.slug===slug)));
    let picture;
    if(w.img){
      picture=element('img',{src:w.thumb,alt:w.name+(en?' project screenshot':' 결과 화면'),decoding:'async',loading:'lazy'});
      picture.srcset=`${w.thumb} 800w, ${w.img} 1600w`;
      picture.sizes='(max-width:768px) 90vw, 50vw';
    }else if(slug==='nunchi'){
      picture=element('img',{src:'/assets/work/moonlight.webp',alt:en?'Artwork from the fictional handoff demo':'가상의 달빛축제 인계 예시',loading:'lazy'});
    }else{
      const [key,value]=w.facts[0];
      picture=element('p',{className:'placeholder'},[element('small',{textContent:key}),value]);
    }
    media.toggleAttribute('data-print',slug==='nunchi');
    media.replaceChildren(picture);
    heading.textContent=w.name;
    $('.con__meta').textContent=w.status+' / '+w.year;
    $('.con__line').textContent=w.line;
    const facts=$('.con__facts');
    facts.replaceChildren(...w.facts.map(([k,v])=>element('div',{},[element('dt',{textContent:k}),element('dd',{textContent:v})])));
    facts.hidden=false;
    const open=action(en?'View project':'자세히 보기',local(w.slug));
    const buttons=[open];
    open.classList.add('btn--primary');
    if(w.yt){
      const play=element('button',{type:'button',textContent:en?'Play demo':'영상 재생',className:'btn'});
      play.addEventListener('click',()=>{
        const movie=player(w.yt,w.name+(en?' demo':' 시연 영상'));
        media.replaceChildren(movie);
        movie.focus({preventScroll:true});
      });
      buttons.push(play);
    }
    if(w.link)buttons.push(action(...w.link));
    const back=element('button',{type:'button',textContent:en?'List':'목록으로',className:'text-link back-list'});
    back.addEventListener('click',()=>{
      const selected=rows.find(row=>row.dataset.slug===current);
      selected.focus({preventScroll:true});
      selected.scrollIntoView({behavior:behaviour(),block:'center'});
    });
    buttons.push(back);
    acts.replaceChildren(...buttons);
    if(withMotion)reveal(media);
  };
  const matches=(w,id)=>id==='all'||(id==='live'&&w.state==='in')||(id==='video'&&!!w.yt)||id===w.k;
  const filter=(id)=>{
    active=id;clearTimeout(pending);
    filters.forEach(f=>f.setAttribute('aria-pressed',String(f.dataset.q===id)));
    rows.forEach(row=>{row.parentElement.hidden=!matches(bySlug.get(row.dataset.slug),id);});
    const remaining=shown();
    select(remaining[0].dataset.slug);
    list.scrollTop=0;
    $('.con__say').textContent=en?remaining.length+' '+(remaining.length===1?'project':'projects'):'작업 '+remaining.length+'개';
  };
  $('.filter').hidden=false;
  filters.forEach(f=>f.addEventListener('click',()=>{if(active!==f.dataset.q)filter(f.dataset.q);}));
  rows.forEach(row=>{
    row.addEventListener('pointerenter',e=>{
      clearTimeout(pending);
      if(!compact.matches&&e.pointerType==='mouse'&&!media.querySelector('iframe')){
        pending=setTimeout(()=>select(row.dataset.slug),140);
      }
    });
    row.addEventListener('pointerleave',()=>clearTimeout(pending));
    row.addEventListener('focus',()=>{
      if(!compact.matches&&row.matches(':focus-visible'))select(row.dataset.slug,false);
    });
    row.addEventListener('click',e=>{
      if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
      e.preventDefault();
      clearTimeout(pending);select(row.dataset.slug);
      if(compact.matches||view.getBoundingClientRect().top<mast.offsetHeight-10){
        view.scrollIntoView({behavior:behaviour(),block:'start'});
      }
      if(compact.matches||e.detail===0)heading.focus({preventScroll:true});
    });
    row.addEventListener('keydown',e=>{
      const step={ArrowDown:1,ArrowUp:-1}[e.key];
      if(!step)return;
      const items=shown(),dest=items[items.indexOf(row)+step];
      e.preventDefault();dest?.focus();
    });
  });
  select(data[0].slug,false);
  document.documentElement.classList.add('js');
}
if($('#works'))catalogue();
