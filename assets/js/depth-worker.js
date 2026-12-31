// Only pixels from a downsized canvas enter this worker. File names and EXIF never do.
let model, device;
self.onmessage=async ({data:{rgba,width,height}})=>{
  try{
    const {env,RawImage,pipeline}=await import('https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2');
    env.allowLocalModels=false;
    const progress_callback=e=>{
      if(e.status==='progress'&&e.file?.endsWith('.onnx')&&Number.isFinite(e.progress)){
        postMessage({progress:Math.round(e.progress)});
      }
    };
    const load=async backend=>{
      const args={device:backend,dtype:backend==='webgpu'?'fp16':'q8',progress_callback};
      model=await pipeline('depth-estimation','onnx-community/depth-anything-v2-small',args);
      device=backend;
    };
    const input=new RawImage(rgba,width,height,4);
    const compute=async backend=>{
      if(!model||device!==backend)await load(backend);
      postMessage({computing:true});
      const start=performance.now();
      const {depth}=await model(input);
      const pixels=new Uint8ClampedArray(depth.data);
      postMessage({pixels,width:depth.width,height:depth.height,channels:depth.channels,device,seconds:(performance.now()-start)/1000},[pixels.buffer]);
    };
    if(navigator.gpu&&device!=='wasm'){
      try{ await compute('webgpu');return; }
      catch{await model?.dispose().catch(()=>{});model=null;}
    }
    await compute('wasm');
  }catch{postMessage({failed:true});}
};
