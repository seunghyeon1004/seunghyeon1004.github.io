import {renderer} from './harbor.js';

// Share the film renderer with the photo lab. One draw per input, no idle loop.
export function initLab(section,en){
  const $=selector=>section.querySelector(selector);
  const stage=$('.try__stage'),sample=$('.try__stage img'), canvas=$('canvas');
  const sampleButton=$('[data-sample]'), upload=$('input[type=file]'), tools=$('[data-try-controls]');
  const erase=$('[data-erase]'), depthButton=$('[data-depth]'), scan=$('[data-scan]'),status=$('[role=status]');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  let render,worker,watchdog,job=0,live=false,depth=false,mode=1,frame=0;
  let packed=null, aspect=1, fresh=false, x=0, y=0;
  const msg=(ko,eng)=>{status.textContent=en?eng:ko;};
  let fallback;
  const paint=()=>{
    frame=0;
    if(!packed||!canvas.clientWidth)return;
    const dpr=Math.min(2,devicePixelRatio);
    const w=Math.min(1440,Math.round(canvas.clientWidth*dpr)),h=Math.round(w/aspect);
    const spacing=Math.max(1.85,Math.sqrt(w*h/173000));
    if(render){
      render(packed,{res:[w,h],eye:[x,y],edge:depth?1.48:mode===2?-.45:.56+x*.39,orbit:mode===2?1:0,
        crop:depth?[1,1]:[.961,.961],center:[.5,.5],spacing,cells:Math.ceil(w*1.15/spacing),time:0},fresh);
      fresh=false;
    }else if(fallback){
      canvas.width=w;canvas.height=h;
      fallback.drawImage(packed,0,0,packed.width/2,packed.height,0,0,w,h);
    }
  };
  function requestDraw(){if(!frame&&packed)frame=requestAnimationFrame(paint);}
  const show=()=>{
    const ctx=packed.getContext('2d');
    const w=packed.width/2,h=packed.height;
    ctx.drawImage(depth?map:image,0,0,w,h);
    ctx.drawImage(map,w,0,w,h);
    fresh=true;
    depthButton.setAttribute('aria-pressed',String(depth));
    depthButton.textContent=depth?(en?'Back to photo':'사진으로 돌아가기'):(en?'View depth map':'깊이 지도 보기');
    scan.hidden=depth||!render;
    scan.setAttribute('aria-pressed',String(mode===2));
    scan.textContent=mode===2?(en?'Scan mode':'스캔으로 보기'):(en?'Point cloud':'입자로 보기');
    requestDraw();
  };
  let image,map;
  const finish=(source,dist)=>{
    image=source;map=dist;
    const w=source.naturalWidth||source.width,h=source.naturalHeight||source.height;
    aspect=w/h;
    if(!render&&!fallback){
      try{render=renderer(canvas);}catch{render=null;}
      if(!render) fallback=canvas.getContext('2d');
    }
    if(!render&&!fallback)throw Error('canvas');
    packed=Object.assign(document.createElement('canvas'),{width:w*2,height:h});
    canvas.width=w;canvas.height=h;
    canvas.style.aspectRatio=w+' / '+h;
    stage.classList.add('has-result');
    canvas.classList.add('is-on');
    depth=false;mode=1;x=y=0;
    canvas.tabIndex=render?0:-1;
    canvas.removeAttribute('aria-hidden');
    canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',en?'Photo preview. Use left and right arrows to move the scan.':'사진 미리보기. 좌우 방향키로 스캔 위치를 바꿀 수 있어요.');
    depthButton.hidden=false;
    show();
  };
  function busy(state){
    live=state;
    sampleButton.disabled=state;upload.disabled=state;
    section.setAttribute('aria-busy',String(state));
    erase.hidden=false;
    if(state)depthButton.hidden=scan.hidden=true;
  }
  function reset(){
    job++;clearTimeout(watchdog);worker?.terminate();worker=null;busy(false);
    canvas.classList.remove('is-on');stage.classList.remove('has-result');
    canvas.width=canvas.height=1;canvas.removeAttribute('tabindex');canvas.setAttribute('aria-hidden','true');
    if(render)render(null,{res:[1,1]},false);
    map=image=packed=null;upload.value='';
    depthButton.hidden=erase.hidden=scan.hidden=true;status.textContent='';
  }
  const fail=()=>{
    reset();
    msg('처리하지 못했어요. 연결을 확인하거나 예시 사진으로 해보세요.','Could not process the photo. Check your connection or try the sample.');
  };
  sampleButton.addEventListener('click',async()=>{
    if(live)return;
    reset();busy(true);
    const ticket=job;
    msg('거리 정보를 읽고 있어요.','Reading the depth map.');
    try{
      const distances=new Image();
      distances.src='/assets/try/sample-depth.webp';
      await Promise.all([sample.decode(),distances.decode()]);
      if(ticket!==job)return;
      finish(sample,distances);busy(false);
      if(render)msg('사진 위에서 움직이거나 방향키를 눌러 보세요.','Move across the photo or use the arrow keys.');
      else msg('사진과 깊이 지도를 번갈아 볼 수 있어요.','Switch between the photo and its depth map.');
    }catch{if(ticket===job)fail();}
  });

  upload.addEventListener('change',async()=>{
    const file=upload.files?.[0];
    upload.value='';
    if(!file||live)return;
    reset();
    if(!/^image\/(png|jpeg|webp|gif|avif)$/i.test(file.type)){
      msg('JPG, PNG, WebP, GIF, AVIF 사진을 골라 주세요.','Choose a JPG, PNG, WebP, GIF or AVIF picture.');return;
    }
    busy(true);
    const ticket=job;
    try{
      const bitmap=await createImageBitmap(file);
      if(ticket!==job){bitmap.close();return;}
      const ratio=Math.min(1,1024/Math.max(bitmap.width,bitmap.height));
      const width=Math.max(1,Math.round(bitmap.width*ratio)),height=Math.max(1,Math.round(bitmap.height*ratio));
      const source=Object.assign(document.createElement('canvas'),{width,height});
      const ctx=source.getContext('2d');
      ctx.drawImage(bitmap,0,0,width,height);bitmap.close();
      const {data:rgba}=ctx.getImageData(0,0,width,height);
      msg('이 기기에서 쓸 모델을 준비해요.','Preparing the model on this device.');
      worker=new Worker(new URL('./depth-worker.js',import.meta.url),{type:'module'});
      worker.onerror=()=>{if(ticket===job)fail();};
      watchdog=setTimeout(()=>{if(ticket===job)fail();},120000);
      worker.onmessage=({data:d})=>{
        if(ticket!==job)return;
        if(d.failed){fail();return;}
        if(d.computing){msg('사진의 깊이를 계산하고 있어요.','Estimating the depth of the photo.');return;}
        if('progress' in d){msg('AI 모델 다운로드 '+d.progress+'%','Downloading model '+d.progress+'%');return;}
        try{
          clearTimeout(watchdog);
          const dist=Object.assign(document.createElement('canvas'),{width:d.width,height:d.height});
          const dc=dist.getContext('2d'), pixels=dc.createImageData(d.width,d.height);
          for(let i=0;i<d.width*d.height;i++){
            pixels.data[i*4]=pixels.data[i*4+1]=pixels.data[i*4+2]=d.pixels[i*d.channels];
            pixels.data[i*4+3]=255;
          }
          dc.putImageData(pixels,0,0);finish(source,dist);
          busy(false);worker.terminate();worker=null;
          const device=d.device==='webgpu'?'WebGPU':'WebAssembly';
          msg(device+'로 '+d.seconds.toFixed(1)+'초 만에 계산했어요.',device+' processed the photo in '+d.seconds.toFixed(1)+' s.');
        }catch{fail();}
      };
      worker.postMessage({rgba,width,height},[rgba.buffer]);
    }catch{if(ticket===job)fail();}
  });
  depthButton.addEventListener('click',()=>{depth=!depth;show();});
  scan.addEventListener('click',()=>{mode=mode===1?2:1;show();});
  erase.addEventListener('click',()=>{reset();sampleButton.focus({preventScroll:true});});
  const move=e=>{
    if(!packed||!render||depth||(reduced.matches&&e.type==='pointermove'))return;
    const rect=canvas.getBoundingClientRect();
    x=(e.clientX-rect.left)*2/rect.width-1;
    y=(e.clientY-rect.top)*2/rect.height-1;
    requestDraw();
  };
  canvas.addEventListener('pointerdown',move,{passive:true});
  canvas.addEventListener('pointermove',move,{passive:true});
  canvas.addEventListener('keydown',e=>{
    if(!['ArrowRight','ArrowLeft'].includes(e.key))return;
    e.preventDefault();x=Math.min(1,Math.max(-1,x+(e.key==='ArrowLeft'?-.15:.15)));requestDraw();
  });
  new ResizeObserver(requestDraw).observe(stage);
  addEventListener('pagehide',reset);
  tools.hidden=false;
}
const lab=document.querySelector('.try');
if(lab)initLab(lab,document.documentElement.lang==='en');
