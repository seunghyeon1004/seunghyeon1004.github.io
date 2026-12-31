// Static bilingual site. Run from the repository root with node build.mjs.
import { readFileSync,writeFileSync,mkdirSync } from 'node:fs';
import { projects,kinds } from './site/projects.mjs';
import { toEnglish,kindsEN } from './site/english.mjs';
import { esc,ext,header,hero,icon,filmPath,SITE,NAME,GH,X } from './site/frame.mjs';
import { handoff,jeju,lab,proof,cinema,footer } from './site/exhibits.mjs';

import {filmsPage} from './site/films.mjs';

const siteMap=[];
const directory=(en)=>en?'/en/':'/';
const urlFor=(en,slug)=>directory(en)+(slug?'work/'+slug+'/':'');
const incoming=(p)=>p.links.map(([,url])=>url.match(/youtu\.be\/([\w-]{11})(?:[?#]|$)/)?.[1]).find(Boolean)||null;
const safeJSON=(data)=>JSON.stringify(data).replaceAll('<','\\u003c');
const picture=(p,thumb=false)=>p.img?'/assets/work/'+(thumb?'thumb/':'')+p.slug+'.webp':null;

// The WebP header already carries intrinsic dimensions. No external executable required.
const sizes=new Map();
function size(path){
  if(sizes.has(path)) return sizes.get(path);
  const buf=readFileSync('.'+path);
  if(buf.toString('ascii',8,12)!=='WEBP') throw Error('Expected WebP '+path);
  let w,h;
  switch(buf.toString('ascii',12,16)){
    case 'VP8 ': w=buf.readUInt16LE(26)&16383; h=buf.readUInt16LE(28)&16383;break;
    case 'VP8L':{const bits=buf.readUInt32LE(21); w=(bits&16383)+1; h=((bits>>>14)&16383)+1;break;}
    case 'VP8X': w=buf.readUIntLE(24,3)+1;h=buf.readUIntLE(27,3)+1;break;
    default: throw Error('Unknown WebP header '+path);
  }
  const text=`width="${w}" height="${h}"`;
  sizes.set(path,text);
  return text;
}

const identity=(en)=>({
  '@context':'https://schema.org','@graph':[
    {'@type':'WebSite','@id':SITE+'/#website',url:SITE+'/',name:NAME,inLanguage:['ko','en'],publisher:{'@id':SITE+'/#person'}},
    {'@type':'Person','@id':SITE+'/#person',name:NAME,url:SITE+'/',sameAs:['https://seunghyeonlab.blogspot.com/','https://www.youtube.com/@seunghyeonlab',GH,X]},
  ]
});
function page({en,slug='',title,desc,img,main,films=false}){
  const route=lang=>films?filmPath(lang):urlFor(lang,slug);
  const lang=en?'en':'ko',path=route(en),self=SITE+path;
  const root='../'.repeat(path.split('/').filter(Boolean).length);
  const cover=img||(slug==='nunchi'?'/assets/work/moonlight.webp':'/assets/hero/harbor-share.jpg');
  const share=SITE+cover;
  const alt=films?(en?'The Snow Path, a woman in a red scarf in a wintry forest':'눈 내린 숲에 붉은 목도리를 한 여자가 서 있어요.'):img?title+(en?' project screenshot':' 결과 화면'):slug==='nunchi'?(en?'Fictional moonlight festival print':'가상의 달빛축제 안내장'):(en?'A fishing boat at dawn, dissolving into a point cloud':'새벽 항구와 붉은 배가 입자로 바뀌는 장면');
  siteMap.push(path);
  return `<!doctype html>
<html lang="${lang}" id="top">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${self}">
<link rel="alternate" hreflang="ko" href="${SITE+route(false)}">
<link rel="alternate" hreflang="en" href="${SITE+route(true)}">
<link rel="alternate" hreflang="x-default" href="${SITE+route(films)}">
<meta property="og:type" content="website">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${self}">
<meta property="og:image" content="${share}">
<meta property="og:image:alt" content="${esc(alt)}">
${cover.endsWith('harbor-share.jpg')?'<meta property="og:image:width" content="1200">\n<meta property="og:image:height" content="630">':''}
<meta property="og:locale" content="${en?'en_US':'ko_KR'}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/assets/mark.svg" type="image/svg+xml">
<link rel="preload" href="/assets/fonts/familjen.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="/assets/fonts/harbour.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="${root}assets/css/harbor.css">
<link rel="stylesheet" href="${root}assets/css/site.css">
${films?`<link rel="stylesheet" href="${root}assets/css/film.css">`:slug?'':`<script type="application/ld+json">${safeJSON(identity(en))}</script>`}
</head>
<body class="${films?'programme':slug?'detail':'home'}">
${header(en,projects.length,slug,films)}
<main id="main">
${main}
</main>
${footer(en)}
${films?'<script type="module" src="/assets/js/film.js"></script>':slug?'':'<script type="module" src="/assets/js/stage.js"></script>'}
<script type="module" src="/assets/js/site.js"></script>
</body>
</html>
`;
}

function archive(en,items,labels) {
  const order=['handover','nunchi','mureobopseo','seance','pawrelay','video-pipeline'];
  const rank=p=>{const index=order.indexOf(p.slug);return index<0?order.length:index;};
  const list=items.slice().sort((a,b)=>rank(a)-rank(b));
  const works=list.map(p=>({
    name:p.name,slug:p.slug,line:p.line,year:p.year,status:p.status,state:p.state,kind:labels[p.kind],k:p.kind,
    img:picture(p),thumb:picture(p,true),yt:incoming(p),facts:p.facts.slice(0,3),link:p.links.find(([,u])=>!u.includes('youtu.be/'))||null,
  }));
  const filters=[
    ['all',en?'All':'전체'],['live',en?'Live projects':'공개·운영 중'],['video',en?'Video demos':'영상 있는 작업'],
    ...Object.entries(labels)
  ];
  const first=list[0];
  return `<section class="con" id="work" aria-labelledby="work-title">
    <div class="container">
      <div class="con__top">
        <h2 id="work-title">${en?'All work':'전체 작업'} <sup>${items.length}</sup></h2>
        <div class="filter" role="group" aria-label="${en?'Filter work':'작업 걸러 보기'}" hidden>
          ${filters.map(([value,label],i)=>`<button class="chip" type="button" data-q="${value}" aria-pressed="${i===0}">${esc(label)}</button>`).join('')}
        </div>
      </div>
      <div class="con__in">
        <article class="con__view" aria-labelledby="selected-title">
          <div class="shot con__media"><img loading="lazy" src="${picture(first,true)}" alt="${first.name} ${en?'project screenshot':'결과 화면'}" ${size(picture(first,true))}></div>
          <div class="con__info">
            <div class="con__title">
              <h3 id="selected-title" tabindex="-1" class="con__name">${first.name}</h3>
              <p class="con__meta">${esc(first.status)} / ${first.year}</p>
            </div>
            <p class="con__line">${esc(first.line)}</p>
            <div class="actions con__acts"><a class="btn btn--primary" href="${urlFor(en,first.slug)}">${en?'Open project':'자세히 보기'}</a></div>
            <dl class="con__facts" hidden></dl>
          </div>
        </article>
        <div class="con__side">
          <p class="con__say" role="status">${en?items.length+' projects':'작업 '+items.length+'개'}</p>
          <ol class="picks">
            ${list.map(p=>`<li><a class="pick" href="${urlFor(en,p.slug)}" data-slug="${p.slug}">
              <span class="pick__name">${esc(p.name)}</span>
              <span class="pick__kind">${esc(p.slug==='nunchi'?p.status:labels[p.kind])}</span>
              ${icon('next')}
            </a></li>`).join('\n')}
          </ol>
        </div>
      </div>
    </div>
    <script type="application/json" id="works">${safeJSON(works)}</script>
  </section>`;
}

function homePage(en,items,labels){
  const title=NAME+(en?' | AI tools, automation and interactive films':' | AI 제품과 자동화, 인터랙티브 영상');
  const desc=en?`Explore ${items.length} projects by Seunghyeon. Step inside a depth-mapped film, try Nunchi’s handoff demo and check the numbers in a Jeju data app.`:
    `Seunghyeon이 만든 ${items.length}개 작업을 모았어요. 입체 영상과 눈치의 인계 예시를 체험하고 제주 공공데이터를 검산해 보세요.`;
  return page({en,title,desc,main:[
    hero(en,items.length),
    handoff(en),
    jeju(en),
    archive(en,items,labels),
    lab(en),
    proof(en,items.find(p=>p.slug==='mesh')),
    cinema(en)
  ].join('\n')});
}
function detailPage(en,items,labels,index){
  const p=items[index],img=picture(p),yt=incoming(p);
  const image=img?`<img src="${img}" alt="${esc(p.name)} ${en?'project screenshot':'결과 화면'}" ${size(img)}>`:'';
  const preview=!img?'':yt?`<button class="proj__shot yt shot" type="button" data-yt="${yt}" aria-label="${esc(p.name)} ${en?'play demo':'시연 영상 재생'}" disabled>
        ${image}<span class="yt__play">${icon('play')}${en?'Play demo':'시연 영상 재생'}</span></button>`:
       `<figure class="proj__shot shot">${image}</figure>`;
  const links=p.links.map(([label,url],i)=>`<a class="btn${i===0?' btn--primary':''}" href="${esc(url)}"${ext(url)}>${esc(label)}</a>`).join('\n');
  const nav=(dir,label)=>{
    const sibling=items[(index+dir+items.length)%items.length];
    return `<a href="${urlFor(en,sibling.slug)}"><span>${label}</span><b>${esc(sibling.name)}</b></a>`;
  };
  const main=`<article class="proj">
    <div class="container">
      <p class="crumb"><a href="${directory(en)}#work">${en?'All work':'전체 작업'}</a> / ${esc(labels[p.kind])}</p>
      <header class="proj__head">
        <h1>${esc(p.name)}</h1>
        <div class="proj__side">
          <p class="lead">${esc(p.line)}</p>
          <p class="proj__meta">${esc(p.status)} / ${p.year}</p>
        </div>
      </header>
      ${preview}
    </div>
    ${p.slug==='nunchi'?handoff(en,true):''}
    <div class="container">
      <div class="proj__body">
        <div class="proj__text">
          ${p.body.map(t=>`<p>${esc(t)}</p>`).join('\n')}
          ${p.note?`<p class="proj__note">${esc(p.note)}</p>`:''}
          ${links?`<div class="actions">${links}</div>`:''}
        </div>
        <dl class="facts">
          ${p.facts.map(([k,v])=>`<div><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('\n')}
        </dl>
      </div>
      <nav class="pager" aria-label="${en?'Other work':'다른 작업'}">
        ${nav(-1,en?'Previous':'이전 작업')}${nav(1,en?'Next':'다음 작업')}
      </nav>
    </div>
  </article>`;
  return page({en,slug:p.slug,title:p.name+' | '+NAME,desc:p.line,img,main});
}

// Assemble and validate the entire collection before writing any page.
const output=new Map();
for(const p of projects){
  if(!/^[a-z0-9-]+$/.test(p.slug)||projects.filter(o=>o.slug===p.slug).length!==1) throw Error('Invalid project slug');
  if(p.img)for(const thumb of [false,true]) size(picture(p,thumb));
  for(const [,href] of p.links)if(!/^(https:\/\/|\/(?!\/))/.test(href))throw Error('Invalid project link '+p.slug);
}
for(const en of [false,true]){
  const items=en?projects.map(toEnglish):projects;
  const labels=en?kindsEN:kinds;
  output.set(directory(en),homePage(en,items,labels));
  items.forEach((p,i)=>output.set(urlFor(en,p.slug),detailPage(en,items,labels,i)));
  output.set(filmPath(en), page({
    en,films:true,title:(en?'Films':'단편영화')+' | '+NAME,
    desc:en?'Three short films by Seunghyeon. Explore the six cuts of The Snow Path and see how a shot went from brief to screen.':'눈길, 동틀 무렵의 오두막, 멈춘 시계의 도시를 상영해요. 여섯 장면을 직접 골라 보고 지시문과 영상을 비교해 보세요.',
    img:'/assets/film/snow.jpg',main:filmsPage(en)
  }));
}
for(const [route,html] of output){
  const dir='.'+route;
  mkdirSync(dir,{recursive:true});
  writeFileSync(dir+'index.html',html.replace(/[ \t]+$/gm,''));
}
writeFileSync('sitemap.xml',`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${siteMap.map(path=>`  <url><loc>${SITE+path}</loc></url>`).join('\n')}
</urlset>
`);
console.log('Built '+output.size+' pages in Korean and English ('+projects.length+' projects).');
