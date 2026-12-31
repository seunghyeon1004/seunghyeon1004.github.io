// One stream: the left half is the film, the right half its per-frame depth map.
// The same texel feeds a continuous surface and a second, projected point pass.
const common = `
precision highp float;
uniform sampler2D film;
uniform vec2 crop, center, eye, res;
uniform float time, edge, orbit, cells, spacing;
vec2 imageAt(vec2 p){ return clamp(center+(p-.5)*crop,.002,.998); }
float depthAt(vec2 u){ return texture(film,vec2(.5+.5*u.x,u.y)).r; }
vec3 colorAt(vec2 u){ return texture(film,vec2(.5*u.x,u.y)).rgb; }
float boundary(vec2 p, float z){
  float ripple=.043*sin(p.y*5.8+time*.52)+.013*cos(p.y*13.-time*.65);
  return p.x-edge+.22*(p.y-.46)+ripple+.095*(z-.36);
}
`;
const plane = `#version 300 es
out vec2 screen;
void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  screen=vec2(p.x,1.-p.y);
  gl_Position=vec4(p*2.-1.,0.,1.);
}`;
const photo = `#version 300 es
${common}
in vec2 screen;
out vec4 pixel;
void main(){
  vec2 u=imageAt(screen);
  vec2 ray=eye*crop*vec2(.031,.024);
  vec2 q=u-ray*(depthAt(u)-.45);
  q=clamp(u-ray*(depthAt(q)-.45),.002,.998);
  float z=depthAt(q);
  vec3 c=colorAt(q);
  vec3 ink=vec3(.009,.028,.065)+vec3(.022,.072,.135)*smoothstep(.02,.54,z);
  float d=boundary(screen,z);
  float split=smoothstep(-.06,.075,d);
  float blue=dot(c,vec3(.24,.65,.11));
  vec3 faint=c*(.075+smoothstep(.26,.7,blue)*.24);
  vec3 fog=mix(c*.42,ink,smoothstep(.01,.19,z));
  pixel=vec4(mix(c, fog+faint,split),1.);
}`;
const cloud = `#version 300 es
${common}
out vec3 tint;
float seed(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*vec3(.1031,.1030,.0973));
  p3+=dot(p3,p3.yzx+33.33); return fract((p3.x+p3.y)*p3.z);
}
void main(){
  float id=float(gl_VertexID);
  vec2 grid=vec2(mod(id,cells),floor(id/cells));
  float a=seed(grid),b=seed(grid.yx+3.12),c=seed(grid+.5);
  vec2 p=(grid+vec2(.5)+vec2(a-.5,b-.5)*.34)*spacing/res-.075;
  vec2 u=imageAt(p);
  float z=depthAt(u);
  p+=eye*vec2(.031,.024)*(z-.45);
  float d=boundary(p,z);
  if(d<-.135){gl_Position=vec4(-3.,0.,0.,1.);gl_PointSize=1.;tint=vec3(0.);return;}
  vec3 rgb=colorAt(u);
  vec2 texel=vec2(1./640.,1./360.);
  vec3 nearby=colorAt(u+texel);
  float diff=length(rgb-nearby);
  float dz=abs(depthAt(u+texel)-z);
  float line=smoothstep(.018,.16,diff)+smoothstep(.0015,.022,dz);
  float intensity=dot(rgb,vec3(.29,.58,.13));
  float light=smoothstep(.04,.32,rgb.r-rgb.b+.032);
  float blend=smoothstep(-.12,.075,d);
  float front=exp(-abs(d)*26.);
  float z0=z-.43;
  // Perspective about the optical centre. The sweep loosens the outermost points.
  vec2 pos=(p-.5)*vec2(res.x/res.y,1.);
  float relief=(.17+.63*orbit)*blend;
  float ang=relief*(eye.x*.69+sin(time*.48)*.11-.19);
  float depth=z0*.68*cos(ang)-pos.x*sin(ang);
  pos.x=pos.x*cos(ang)+z0*.68*sin(ang);
  pos.y+=relief*(eye.y*.25+.095)*z0;
  pos*=1./max(.4,1.-depth*.35*relief);
  float spray=front*pow(a,6.)*mix(.15,1.,smoothstep(.04,.24,z));
  pos+=spray*vec2((b-.43)*.13,-c*.15)*(.7+.3*sin(time+25.*a));
  pos+=vec2(b-.5,c-.5)*.0025*blend*orbit;
  pos/=vec2(res.x/res.y,1.);
  gl_Position=vec4(pos*vec2(2.,-2.),0.,1.);
  // Deep water stays indigo, the harbour catches the colour of the lamps.
  vec3 ice=mix(vec3(.18,.53,.88),vec3(.44,.93,1.),smoothstep(.13,.73,z));
  vec3 lamp=vec3(1.,.43,.108);
  float hot=clamp(light+.18*line,0.,1.);
  vec3 col=mix(ice,lamp,hot);
  float level=smoothstep(.024,.17,z)*.85+.15;
  float ridge=pow(.5+.5*cos(z*134.+.35),6.);
  float heat=clamp(front*(.74+.26*b)+light*.83,0.,1.);
  col=mix(col,vec3(1.,.54,.186),heat);
  col=mix(col,vec3(1.,.91,.71),smoothstep(.52,.94,intensity));
  float magnitude=level*(.17+intensity*.93+.30*ridge+.47*line);
  magnitude+=.62*front*(.2+level)+.69*light;
  tint=col*magnitude*(.39+.83*c)*smoothstep(-.135,.014,d);
  gl_PointSize=clamp(spacing*(.60+.36*b+.084*line+.095*front+.14*ridge),1.,5.);
}`;
const speck = `#version 300 es
precision mediump float;
in vec3 tint;
out vec4 pixel;
void main(){
  vec2 delta=gl_PointCoord*2.-1.;
  float r=dot(delta,delta);
  pixel=vec4(tint*(1.-smoothstep(.08,1.,r)),1.);
}`;

export function renderer(canvas) {
  const gl = canvas.getContext('webgl2', {alpha:false, antialias:false, depth:false, powerPreference:'low-power'});
  if (!gl) return null;
  const program = (vs, fs) => {
    const prog=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,src);
      gl.compileShader(shader);
      gl.attachShader(prog,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
    const loc = Object.fromEntries(['film','crop','center','eye','res','time','edge','orbit','cells','spacing'].map(k=>[k,gl.getUniformLocation(prog,k)]));
    return (state) => {
      gl.useProgram(prog);
      gl.uniform1i(loc.film,0);
      for(const k of ['crop','center','eye','res']) gl.uniform2fv(loc[k],state[k]);
      for(const k of ['time','edge','orbit','cells','spacing']) gl.uniform1f(loc[k],state[k]);
    };
  };
  const surface=program(plane,photo), dots=program(cloud,speck);
  const texture=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,texture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.blendFunc(gl.ONE,gl.ONE);
  return (video, state, fresh) => {
    const [w,h]=state.res;
    if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;gl.viewport(0,0,w,h);}
    if(!video){
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.clear(gl.COLOR_BUFFER_BIT);
      return;
    }
    if(fresh) gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,video);
    gl.disable(gl.BLEND);
    surface(state); gl.drawArrays(gl.TRIANGLES,0,3);
    if(state.edge<1.38){
      gl.enable(gl.BLEND);
      dots(state);gl.drawArrays(gl.POINTS,0,state.cells*Math.ceil(1.15*h/state.spacing));
    }
  };
}

export function initHarbor(hero) {
  const $=sel=>hero.querySelector(sel);
  const canvas=$('canvas'), stage=$('.hero__stage'), video=$('video');
  const power=$('[data-power]'), seek=$('[data-position]'), time=$('[data-time]');
  const modes=[...hero.querySelectorAll('[data-mode]')];
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const lowData=!!navigator.connection?.saveData;
  const small=matchMedia('(max-width: 720px)').matches;
  const portrait=matchMedia('(max-aspect-ratio: 4/5)').matches;
  let draw=null, playing=!reduced.matches&&!lowData, onScreen=false;
  let frame=0, fresh=true, last=0, lastVideo=-1, lastMove=-1e5, mode=1, scale=1, slow=0;
  const eye=[0,0], target=[0,0];
  let edge=.63,orbit=0,split=.63;
  let width=1,height=1, input=false;
  const clock=t=>'0:'+String(Math.floor(t)).padStart(2,'0');
  const label=()=>{
    const running=playing&&!video.paused;
    power.setAttribute('aria-label',running?power.dataset.pause:power.dataset.play);
    power.dataset.playing=String(running);
  };
  const failing=()=>{
    draw=null;mode=0;canvas.hidden=true;video.classList.add('film-fallback');
    $('.mode-set').hidden=true;
  };
  try { draw=renderer(canvas); } catch (error) { console.warn('Harbor shader', error.message); }
  if(!draw) failing();
  canvas.addEventListener('webglcontextlost',failing,{once:true});
  const resize=()=>{
    width=stage.clientWidth; height=stage.clientHeight;
    // Each frame packs colour on the left and depth on the right.
    // Size from the colour half so the fallback never shows the depth strip.
    const aspect=video.videoWidth ? video.videoWidth/(2*video.videoHeight) : portrait&&!lowData ? .8 : 16/9;
    const cover=Math.max(width,height*aspect);
    stage.style.setProperty('--film-width',(2*cover)+'px');
    stage.style.setProperty('--film-height',(cover/aspect)+'px');
    stage.style.setProperty('--film-left',((width-cover)*(aspect<1?.61:.69))+'px');
    kick();
  };
  const sync=()=>{
    const elapsed=video.currentTime;
    if(!input) seek.value=elapsed;
    const t=clock(elapsed);
    if(time.textContent!==t){time.textContent=t;seek.setAttribute('aria-valuetext',t);}
    hero.style.setProperty('--progress',String(elapsed/(video.duration||30)));
  };
  const update=(t)=>{
    frame=0;
    if(!onScreen||document.hidden||video.readyState<2||width<1||height<1)return;
    const dt=t-last;
    const live=playing&&!video.paused;
    const idle=t-lastMove>2700;
    const motion=!reduced.matches;
    const p=live&&idle&&motion?Math.sin(video.currentTime*.61):0;
    const cursor=idle&&live?[p*.44,.19*Math.cos(video.currentTime*.73)]:target;
    const ease=motion?Math.min(1,1-Math.exp(-Math.max(1,dt)/110)):1;
    const next=mode===0?1.48:mode===2?-.45:idle&&live ? .662+.135*p:split;
    const moving=Math.abs(edge-next)+Math.abs(orbit-Number(mode===2))+Math.abs(eye[0]-cursor[0])+Math.abs(eye[1]-cursor[1])>.001;
    if(live&&dt<30&&last){kick();return;}
    if(live&&last&&dt>85&&dt<450&&slow++>7&&scale>.55){scale*=.84;slow=0;}
    last=t;
    edge+=(next-edge)*ease;orbit+=(Number(mode===2)-orbit)*ease;
    for(let i=0;i<2;i++) eye[i]+=(cursor[i]-eye[i])*ease;
    sync();
    if(draw){
      const dpr=Math.min(devicePixelRatio,1.75,Math.sqrt(2140000/(width*height)))*scale;
      const w=Math.round(width*dpr),h=Math.round(height*dpr),ar=w/h,ratio=video.videoWidth/(2*video.videoHeight);
      const crop=[.963*Math.min(1,ar/ratio),.963*Math.min(1,ratio/ar)];
      const center=[.5+(ratio<1?.11:.19)*(1-crop[0]),.5];
      const spacing=Math.max(1.92,Math.sqrt(w*h/(small?135000:284000)));
      const changed=fresh||(!video.requestVideoFrameCallback&&video.currentTime!==lastVideo);
      try{
        draw(video,{res:[w,h],eye,edge,orbit,crop,center,spacing,cells:Math.ceil(1.15*w/spacing),time:video.currentTime},changed);
        fresh=false; lastVideo=video.currentTime;
        canvas.classList.add('is-on');
      }catch{failing();}
    }
    if((live&&(!video.requestVideoFrameCallback||moving&&!idle))||(!live&&moving&&motion))kick();
  };
  function kick(){ if(!frame&&onScreen&&!document.hidden)frame=requestAnimationFrame(update); }
  const newFrame=()=>{fresh=true;kick();video.requestVideoFrameCallback(newFrame);};
  if(video.requestVideoFrameCallback)video.requestVideoFrameCallback(newFrame);
  const load=()=>{
    if(video.getAttribute('src'))return;
    video.muted=true;
    video.src=lowData?canvas.dataset.srcSmall:portrait?'/assets/hero/harbor-portrait.mp4':canvas.dataset.src;
  };
  const run=()=>{
    last=0;
    if(!onScreen||document.hidden||!playing){video.pause();label();kick();return;}
    load();
    video.play().catch(error=>{if(error.name!=='AbortError'){playing=false;label();}});
    kick();
  };
  for(const event of ['loadeddata','seeked','playing','pause']){
    video.addEventListener(event,()=>{fresh=true;label();kick();});
  }
  video.addEventListener('loadedmetadata',resize);
  video.addEventListener('loadeddata',()=>{ $('.transport').hidden=false;if(draw)$('.mode-set').hidden=false; });
  video.addEventListener('error',()=>{ $('.transport').hidden=true;$('.mode-set').hidden=true;power.hidden=true;stage.classList.add('is-static'); });
  power.addEventListener('click',()=>{
    if(playing){
      target[0]=eye[0];target[1]=eye[1];
      if(mode===1)split=edge;
    }
    playing=!playing;run();
  });
  const change=(e)=>{
    mode=Number(e.currentTarget.dataset.mode);
    for(const btn of modes)btn.setAttribute('aria-pressed',String(btn===e.currentTarget));
    split=.60; lastMove=-1e5;
    kick();
  };
  modes.forEach(b=>b.addEventListener('click',change));
  const move=e=>{
    if(reduced.matches||!draw||e.target.closest('button, a, input, nav')||e.pointerType==='touch'&&e.type==='pointermove'&&!e.isPrimary)return;
    const rect=stage.getBoundingClientRect();
    const x=(e.clientX-rect.left)/rect.width,y=(e.clientY-rect.top)/rect.height;
    target[0]=2*x-1;target[1]=2*y-1;
    split=.12+.78*x;
    lastMove=performance.now();kick();
  };
  hero.addEventListener('pointermove',move,{passive:true});
  hero.addEventListener('pointerdown',move,{passive:true});
  seek.addEventListener('input',()=>{input=true;video.currentTime=Number(seek.value);sync();});
  seek.addEventListener('change',()=>{input=false;});
  reduced.addEventListener('change',()=>{playing=!reduced.matches&&!lowData;target.fill(0);split=.62;run();});
  new ResizeObserver(resize).observe(stage);
  new IntersectionObserver(([entry])=>{onScreen=entry.isIntersecting;run();},{rootMargin:'-86px 0px 0px'}).observe(hero);
  document.addEventListener('visibilitychange',run);
  power.hidden=false;
  if(!lowData&&!reduced.matches&&hero.getBoundingClientRect().bottom>86)load();
  label();
}
