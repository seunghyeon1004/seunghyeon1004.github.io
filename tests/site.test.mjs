import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync, existsSync, statSync} from 'node:fs';
import {projects,kinds} from '../site/projects.mjs';
import {toEnglish} from '../site/english.mjs';
import {SITE,filmPath} from '../site/frame.mjs';

const source=p=>readFileSync(p,'utf8');
const home=source('index.html');
const english=source('en/index.html');
const paths=[...source('sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>new URL(m[1]));
const page=path=>source('.'+path+'index.html');
const text=(s,re)=>[...s.matchAll(re)].map(m=>m[1]);
const scripts=h=>text(h,/<script type="application\/json" id="works">([^<]+)<\/script>/g).map(JSON.parse)[0];
const esc=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;');
const included=(h,fragment,message)=>assert.ok(h.includes(fragment),message);

test('every project has a Korean and English page, canonical path and reciprocal language links',()=>{
  assert.equal(paths.length,2*(2+projects.length));
  assert.equal(new Set(paths.map(u=>u.href)).size,paths.length);
  assert.equal(new Set(projects.map(p=>p.slug)).size,projects.length);
  for(const {origin,pathname} of paths){
    assert.equal(origin,SITE);const html=page(pathname);
    const films=pathname.startsWith('/film/');
    const ko=films?filmPath(false):pathname.replace(/^\/en\//,'/');
    const en=films?filmPath(true):'/en'+ko;
    included(html,'lang="'+(ko===pathname?'ko':'en')+'"',pathname);
    included(html,'rel="canonical" href="'+origin+pathname+'"',pathname);
    included(html,'hreflang="en" href="'+origin+en+'"',pathname);
    included(html,'hreflang="ko" href="'+origin+ko+'"',pathname);
    assert.equal((html.match(/<h1\b/g)||[]).length,1,pathname);
    const ids=text(html,/\sid="([^"]+)"/g);
    assert.equal(new Set(ids).size,ids.length,pathname);
    for(const id of text(html,/aria-labelledby="([^"]+)"/g)) assert.ok(ids.includes(id),pathname+' missing '+id);
  }
});
test('links, stylesheets, scripts, poster frames and image files resolve locally',()=>{
  for(const url of paths){
    const html=page(url.pathname);
    for(const href of text(html,/\s(?:href|src|poster|data-src|data-src-small)="([^"]+)"/g)){
      const dest=new URL(href,url);
      assert.equal(dest.protocol,'https:');
      if(dest.origin!==SITE)continue;
      // These are independent project sites served under the same GitHub Pages origin.
      if(['/bare-bones-kiro/','/olpark30/'].includes(dest.pathname)){
        assert.ok(href.startsWith(SITE+'/'),href+' needs its deployed absolute URL');
        continue;
      }
      const path='.'+dest.pathname+(dest.pathname.endsWith('/')?'index.html':'');
      assert.ok(existsSync(path)&&statSync(path).isFile(),path+' from '+url.pathname);
      if(dest.hash)included(source(path),'id="'+dest.hash.slice(1)+'"',dest.href);
    }
    for(const img of text(html,/(<img\b[^>]+>)/g)){
      for(const name of ['alt','width','height'])included(img,name+'=',img);
    }
  }
});
test('both libraries support all filters and preserve original links, statuses, notes and facts',()=>{
  for(const [prefix,html,entries] of [['/',home,projects],['/en/',english,projects.map(toEnglish)]]){
    const data=scripts(html);
    assert.equal(data.length,projects.length);
    assert.equal(data[0].slug,'handover');
    for(const k of Object.keys(kinds))assert.ok(data.some(p=>p.k===k));
    assert.ok(data.some(p=>p.yt)&&data.some(p=>p.state==='in'));
    for(const p of entries){
      const path=prefix+'work/'+p.slug+'/';
      included(html,'href="'+path+'"',p.slug);
      const detail=page(path);
      const row=data.find(w=>w.slug===p.slug);
      assert.equal(row.state,p.state);assert.equal(row.status,p.status);
      for(const [,link] of p.links)included(detail,'href="'+esc(link)+'"',p.slug+' link');
      for(const [label,value] of p.facts){
        included(detail,esc(label),p.slug+' label');
        included(detail,esc(value),p.slug+' fact');
      }
      if(p.note)included(detail,esc(p.note),p.slug+' note');
    }
  }
});
test('a fictional Nunchi handoff stays separate from private records and live tools',()=>{
  const draft=projects.find(p=>p.slug==='nunchi');
  assert.equal(draft.status,'공개 예정');
  assert.equal(draft.state,'out');
  assert.deepEqual(draft.links,[]);
  for(const route of ['/work/nunchi/','/en/work/nunchi/','/','/en/']){
    const html=page(route);
    assert.match(html,/가상 인계|Fictional handoff/);
    assert.equal(text(html,/data-scene="([^"]+)"/g).join(' '),'start recall done');
    assert.doesNotMatch(html,/nunchi\.git|github\.com\/[^/"<>]+\/nunchi\b|\/Users\/|[a-z]:[\\/]Users[\\/]|\.zip\b|@gmail\.com|(?:^|\D)010[- ]?\d{4}[- ]?\d{4}\b/i);
  }
});
test('repository URLs point only to projects reviewed for public release',()=>{
  const reviewed=new Set([
    'bare-bones-kiro','footnote','handoff-proof','handover-codegeist','heirloom',
    'mac-mini-mesh-ai-video','make-dinner-kiro','olpark30','page100-kiro',
    'pathfinder-qnx','rl-swarm-mac-setup','roadschool','seance-kiro',
    'stock-ai-negative-results-reproducibility','thesis-redteam-live','waning-moon-oath-bell-of-ash'
  ]);
  for(const {pathname} of paths){
    // Include URLs in embedded data as well as rendered anchors.
    for(const [,owner,name] of page(pathname).matchAll(/github\.com\/([\w.-]+)\/([\w.-]+)/gi)){
      assert.equal(owner,'seunghyeon1004',pathname);
      assert.ok(reviewed.has(name),pathname+' contains a repository that needs a publication check');
    }
  }
});
test('published pages exclude private paths and direct personal contacts',()=>{
  for(const {pathname} of paths){
    assert.doesNotMatch(page(pathname),/file:\/\/|localhost|127\.0\.0\.1|[a-z]:[\\/]Users[\\/]|\/Users\/|mailto:|tel:\+|(?:^|\D)010[- ]?\d{4}[- ]?\d{4}\b|\b[\w.+-]+@[\w.-]+\.[a-z]{2,}\b/i,pathname);
  }
});
test('real measurements and verification arithmetic remain in sync',()=>{
  const facts=projects.find(p=>p.slug==='mesh').facts;
  const times=facts.slice(1).map(([,v])=>parseFloat(v));
  assert.deepEqual(times,[338.2,209,164.8]);
  for(const html of [home,english]){
    included(html,(times[0]-times[2]).toFixed(1),'measured difference');
    included(html,((1391457/1344208-1)*100).toFixed(1)+'%','daily averages');
    included(html,'47,249 ÷ 1,344,208','displayed arithmetic');
  }
});
test('film controls, local photo preview and reduced motion fallbacks are present',()=>{
  for(const html of [home,english]){
    assert.equal(text(html,/data-mode="(\d)"/g).length,3);
    assert.match(html,/data-power\b/);
    assert.match(html,/type="range"/);
    assert.match(html,/fetchpriority="high"/);
    assert.match(html,/type="file"/);
    assert.doesNotMatch(html,/<iframe|<script[^>]*src="https?:/);
  }
  for(const path of ['assets/js/harbor.js','assets/js/stage.js','assets/js/site.js','assets/css/harbor.css'])included(source(path),'prefers-reduced-motion',path);
  for(const path of ['assets/js/depth-worker.js','assets/try/sample-depth.webp','assets/js/lib/motion-mini.js','assets/hero/harbor-portrait.mp4'])assert.ok(existsSync(path));
  assert.ok(statSync('assets/fonts/harbour.woff2').size<200000);
  assert.ok(statSync('assets/try/sample-depth.webp').size<15000);
});

test('each film starts on demand and has a named, keyboard-accessible play control',()=>{
  for(const html of [home,english]){
    const videos=text(html,/(<video\b[^>]+\bcontrols\b[^>]*>)/g);
    assert.equal(videos.length,2);
    for(const v of videos){
      included(v,'preload="none"',v);
      included(v,'playsinline',v);
      assert.match(v,/aria-label="[^"]+"/);
      assert.doesNotMatch(v,/\bautoplay\b/);
    }
    const cues=text(html,/<button type="button" class="feature__cue" hidden aria-label="([^"]+)"/g);
    assert.equal(cues.length,2);
    assert.match(cues[0],/26/);
    assert.match(cues[1],/36/);
    assert.match(html,/<details class="film__notes">\s*<summary>.+<\/summary>/);
  }
});

test('shares use absolute local artwork, a matching page URL and descriptive text',()=>{
  for(const {pathname,href} of paths){
    const html=page(pathname);
    included(html,'property="og:url" content="'+href+'"',pathname);
    const [src]=text(html,/<meta property="og:image" content="([^"]+)">/g);
    const img=new URL(src);
    assert.equal(img.origin,SITE);
    assert.ok(statSync('.'+img.pathname).size>1000,pathname);
    assert.match(html,/<meta property="og:image:alt" content="[^"]+">/);
    if(pathname==='/'||pathname==='/en/'){
      assert.equal(img.pathname,'/assets/hero/harbor-share.jpg');
      included(html,'property="og:image:width" content="1200"',pathname);
      included(html,'property="og:image:height" content="630"',pathname);
    }
    if(pathname.endsWith('/work/nunchi/'))assert.equal(img.pathname,'/assets/work/moonlight.webp');
  }
});

test('the English festival URL and its translation keep all three films, stills and six working cuts',()=>{
  for(const en of [true,false]){
    const path=filmPath(en), html=page(path);
    assert.equal(path,en?'/film/':'/film/ko/');
    included(en?english:home,'href="'+path+'"',path);
    included(html,'href="'+filmPath(!en)+'"',path);
    assert.equal(text(html,/(<video\b[^>]*>)/g).length,3);
    for(const name of ['snow','cabin','city']){
      included(html,'src="/assets/film/'+name+'.mp4"',name);
      for(const lang of ['en','ko'])included(html,'src="/assets/film/'+name+'.'+lang+'.vtt"',lang);
    }
    for(const label of ['snow','cabin','city','next','brief-h'])included(html,'id="'+label+'"',label);
    const cuts=text(html,/data-cut="([^"]+)"/g).map(Number);
    assert.equal(cuts.length,6);
    cuts.forEach((v,i)=>assert.ok(Math.abs(v-i*124/24)<.00001));
    for(const href of text(html,/href="#([^"]+)"/g))included(html,'id="'+href+'"',href);
    included(html,'assets/css/film.css',path);
    assert.equal(text(html,/<track kind="captions"/g).length,6);
    assert.equal(text(html,/<track [^>]+ default>/g).length,en?0:1);
    assert.equal(text(en?english:home,/<track kind="captions"/g).length,2);
  }
  assert.ok(statSync('assets/film/snow-cuts.webp').size<80000);
});
test('sound captions and title cards have matching, ordered timestamps within each film',()=>{
  const stamp=s=>s.split(':').reduce((v,d)=>v*60+Number(d),0);
  for(const [name,duration] of Object.entries({city:156,cabin:30.875,snow:31})){
    const timelines=[];
    for(const lang of ['en','ko']){
      const captions=source('assets/film/'+name+'.'+lang+'.vtt').trim().split(/\r?\n\r?\n/);
      assert.equal(captions.shift(),'WEBVTT');
      let end=0;
      timelines.push(captions.map(cue=>{
        const [range,...lines]=cue.split(/\r?\n/);
        assert.match(range,/^\d\d:\d\d:\d\d\.\d{3} --> \d\d:\d\d:\d\d\.\d{3}$/);
        assert.ok(lines.length&&lines.every(Boolean));
        const [a,b]=range.split(' --> ').map(stamp);
        assert.ok(a>=end&&a<b&&b<=duration,name+' '+range);
        end=b;
        return range;
      }));
    }
    assert.deepEqual(...timelines);
  }
});
