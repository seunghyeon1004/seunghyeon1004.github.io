import {createServer} from 'node:http';
import {createReadStream,realpathSync,statSync} from 'node:fs';
import {extname,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=realpathSync(fileURLToPath(new URL('../',import.meta.url)));
const types={
  '.html':'text/html; charset=utf-8', '.css':'text/css; charset=utf-8', '.js':'text/javascript; charset=utf-8',
  '.webp':'image/webp','.jpg':'image/jpeg','.png':'image/png','.svg':'image/svg+xml','.mp4':'video/mp4',
  '.json':'application/json','.woff2':'font/woff2','.xml':'application/xml','.txt':'text/plain; charset=utf-8','.vtt':'text/vtt; charset=utf-8',
};

// Bind to loopback only. Tests can inject an exact map of extra review files.
export function createPreview(aliases=new Map()){
  return createServer((req,res)=>{
    try{
      const hostname=req.headers.host?.split(':')[0];
      const path=decodeURIComponent(new URL(req.url,'http://localhost').pathname);
      if(!['HEAD','GET'].includes(req.method)||!['localhost','127.0.0.1'].includes(hostname))throw Error('local preview only');
      if(path.includes('\\')||path.split('/').some(part=>part.startsWith('.')))throw Error('unknown asset');
      let file;
      if(aliases.has(path))file=realpathSync(aliases.get(path));
      else {
        if(!/^\/(?:index\.html|sitemap\.xml|app-ads\.txt|(?:krx-)?dashboard\.html|(?:krx-data|dashboard-data|backtest-history)\.json|(?:assets|work|en|film|open-source|studio|pawrelay|history-exam|fox-after-school-lab)(?:\/.*)?)?$/.test(path))throw Error('not a site route');
        file=realpathSync(resolve(root,'.'+path));
        if(statSync(file).isDirectory()){
          if(!path.endsWith('/'))return res.writeHead(301,{Location:encodeURI(path+'/')}).end();
          file=realpathSync(resolve(file,'index.html'));
        }
        if(!file.startsWith(root+sep))throw Error('outside site');
      }
      const type=types[extname(file)];
      const stat=statSync(file);
      if(!type||!stat.isFile())throw Error('unsupported');
      const {size}=stat;
      let start=0,end=size-1,code=200;
      const headers={'Content-Type':type,'Cache-Control':'no-cache','Accept-Ranges':'bytes','X-Content-Type-Options':'nosniff'};
      if(req.headers.range){
        const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
        if(!match||(!match[1]&&!match[2]))return res.writeHead(416,{'Content-Range':'bytes */'+size}).end();
        start=match[1]?Number(match[1]):Math.max(0,size-Number(match[2]));
        if(match[1]&&match[2])end=Math.min(end,Number(match[2]));
        if(start>end)return res.writeHead(416,{'Content-Range':'bytes */'+size}).end();
        headers['Content-Range']='bytes '+start+'-'+end+'/'+size;
        code=206;
      }
      res.writeHead(code,{...headers,'Content-Length':end-start+1});
      if(req.method==='HEAD'||size===0)return res.end();
      const stream=createReadStream(file,{start,end});
      stream.on('error',()=>res.destroy());
      res.on('close',()=>stream.destroy());
      stream.pipe(res);
    }catch{return res.writeHead(404).end('Not found');}
  });
}

if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const port=Number(process.env.PORT||18790);
  createPreview().listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port+'/'));
}
