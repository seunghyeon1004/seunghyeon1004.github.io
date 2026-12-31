import {test, before, after} from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';
import {readFileSync} from 'node:fs';
import {createPreview} from '../tools/preview.mjs';

const server=createPreview();
let base;
before(async()=>{
  server.listen(0,'127.0.0.1');
  await once(server,'listening');
  base='http://127.0.0.1:'+server.address().port;
});
after(()=>server.close());
const get=(path,opts)=>fetch(base+path,opts);

test('every sitemap route is served with its canonical URL',async()=>{
  const links=[...readFileSync('sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g)];
  assert.ok(links.length>0);
  for(const [,href] of links){
    const {pathname}=new URL(href);
    const res=await get(pathname);
    assert.equal(res.status,200,pathname);
    assert.match(res.headers.get('content-type'),/^text\/html/);
    assert.ok((await res.text()).includes('rel="canonical" href="'+href+'"'),pathname);
  }
});
test('browsers can seek inside both the opening stream and the short films',async()=>{
  for(const path of ['/assets/hero/harbor-depth.mp4','/assets/hero/harbor-portrait.mp4','/assets/film/city.mp4']){
    const head=await get(path,{method:'HEAD'});
    assert.equal(head.status,200);
    assert.equal(head.headers.get('content-type'),'video/mp4');
    const bytes=Number(head.headers.get('content-length'));
    assert.ok(bytes>100000);
    for(const [range,lo,hi] of [['123-222',123,222],['-25',bytes-25,bytes-1],[(bytes-10)+'-',bytes-10,bytes-1]]){
      const part=await get(path,{headers:{range:'bytes='+range}});
      assert.equal(part.status,206);
      assert.equal(part.headers.get('content-range'),'bytes '+lo+'-'+hi+'/'+bytes);
      assert.equal((await part.arrayBuffer()).byteLength,hi-lo+1);
    }
    assert.equal((await get(path,{headers:{range:'bytes='+bytes+'-'}})).status,416);
  }
});
test('scripts, captions, stills, fonts and redirects reach the browser with the right content type',async()=>{
  for(const [path,type] of Object.entries({
    '/assets/js/depth-worker.js':'text/javascript','/assets/css/film.css':'text/css',
    '/assets/film/city.ko.vtt':'text/vtt','/assets/film/snow.en.vtt':'text/vtt',
    '/assets/film/snow-cuts.webp':'image/webp','/assets/fonts/harbour.woff2':'font/woff2'
  })){
    const r=await get(path,{method:'HEAD'});
    assert.equal(r.status,200);
    assert.equal(r.headers.get('content-type').split(';')[0],type);
  }
  const redirected=await get('/film/ko',{redirect:'manual'});
  assert.equal(redirected.status,301);
  assert.equal(redirected.headers.get('location'),'/film/ko/');
  for(const path of ['/tools/preview.mjs','/docs/portfolio-evidence.md','/artifacts/','/package.json','/__compare/']){
    assert.equal((await get(path,{method:'HEAD'})).status,404);
  }
});

test('local navigation works for all portfolio pages including links to the older public projects',async()=>{
  const destinations=new Set();
  for(const [,href] of readFileSync('sitemap.xml','utf8').matchAll(/<loc>(.*?)<\/loc>/g)){
    const url=new URL(href);
    for(const [,target] of readFileSync('.'+url.pathname+'index.html','utf8').matchAll(/\b(?:href|src|poster)="([^"]+)"/g)){
      const dest=new URL(target,url);
      if(dest.origin===url.origin&&!['/olpark30/','/bare-bones-kiro/'].includes(dest.pathname))destinations.add(dest.pathname);
    }
  }
  for(const path of destinations)assert.equal((await get(path,{method:'HEAD'})).status,200,path);
});
