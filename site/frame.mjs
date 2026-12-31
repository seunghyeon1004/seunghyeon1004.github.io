// Shared masthead and player. Strings are authored here, never copied from a visitor's device.
export const NAME = 'Seunghyeon';
export const SITE = 'https://seunghyeon1004.github.io';
export const UPWORK = 'https://www.upwork.com/freelancers/~0174b0a69c6fc7c34d';
export const KMONG = 'https://kmong.com/gig/789934';
export const X = 'https://x.com/baegseungh7061';
export const GH = 'https://github.com/seunghyeon1004';
export const esc = s => String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
export const ext = href=>href.startsWith('http')?' target="_blank" rel="noopener noreferrer"':'';
const shapes = {
  menu:'<path d="M2 8h20M2 16h20"/>',
  down:'<path d="M12 3v17m-7-7 7 7 7-7"/>',
  up:'<path d="M12 21V4M5 11l7-7 7 7"/>',
  play:'<path d="m7 4 13 8-13 8z" stroke-linejoin="round" fill="currentColor"/>',
  pause:'<path d="M8 5v14M16 5v14" stroke-width="3.5"/>',
  screen:'<rect x="2" y="5" width="20" height="14" rx="1.6"/><path d="m3 16 6-6 6 6m-1-1 3-3 5 5"/>',
  sweep:'<path d="M8 3H3v5m13-5h5v5m0 8v5h-5m-8 0H3v-5M1 12h22"/>',
  points:Array.from({length:16},(_,i)=>`<circle cx="${3+(i%4)*6}" cy="${3+Math.floor(i/4)*6}" r="${i%4>1?1.25:.8}" stroke="none" fill="currentColor"/>`).join(''),
  next:'<path d="M4 12h16m-7-7 7 7-7 7"/>',
  prev:'<path d="M20 12H4m7-7-7 7 7 7"/>',
  reset:'<path d="M5 8a8 8 0 1 1-1 7M5 3v5h5"/>',
  close:'<path d="m5 5 14 14M5 19 19 5"/>',
  check:'<path d="m4 13 5 5L20 6"/>',
  upload:'<path d="M12 16V3M6 9l6-6 6 6M3 16v5h18v-5"/>',
  heart:'<path d="M12 3v18M3 12h18"/>',
};
export const icon=(name)=>`<svg class="icon icon--${name}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true">${shapes[name]}</svg>`;
const mark=`<svg class="mark" width="44" height="36" viewBox="0 0 44 36" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.65">
  ${Array.from({length:6},(_,i)=>`<ellipse cx="${12+i*4}" cy="18" rx="7.1" ry="17" transform="rotate(23 ${12+i*4} 18)"/>`).join('')}
</svg>`;
// Preserve the English festival link that has already been shared.
export const filmPath = en=>en?'/film/':'/film/ko/';
export function tracks(movie,en){
  return [en,!en].map(english=>`<track kind="captions" src="/assets/film/${movie}.${english?'en':'ko'}.vtt" srclang="${english?'en':'ko'}" label="${english?'English':'한국어'}"${!en&&!english&&movie==='city'?' default':''}>`).join('');
}
export function header(en, total, slug='', films=false){
  const home=en?'/en/':'/';
  const alternate=films?filmPath(!en):(en?'/':'/en/')+(slug?`work/${slug}/`:'');
  return `<a class="skip" href="#main">${en?'Skip to content':'본문으로 건너뛰기'}</a>
<header class="mast">
  <nav class="mast__bar surround" aria-label="${en?'Main menu':'주요 메뉴'}">
    <a class="wordmark" href="${home}" rel="home">${mark}${NAME}</a>
    <div class="mast__links">
      <a href="${home}#work">${en?'Work':'작업'} <sup>${total}</sup></a>
      <a href="${home}#try">${en?'Photo lab':'사진 실험실'}</a>
      <a href="${films?'#programme':filmPath(en)}">${en?'Films':'단편영화'}</a>
    </div>
    <a class="language" data-alt href="${alternate}" lang="${en?'ko':'en'}" hreflang="${en?'ko':'en'}" aria-label="${en?'한국어':'English'}">${en?'한글':'EN'}</a>
    <details class="menu">
      <summary aria-label="${en?'All sections':'전체 메뉴'}">${icon('menu')}${icon('close')}</summary>
      <div class="menu__items">
        <a href="${home}#nunchi">${en?'Nunchi':'눈치'}</a>
        <a href="${home}#work">${en?'All work':'전체 작업'} <sup>${total}</sup></a>
        <a href="${home}#try">${en?'Photo lab':'사진 실험실'}</a>
        <a href="${home}#mesh">${en?'Mac mini test':'맥 미니 실험'}</a>
        <a href="${films?'#programme':filmPath(en)}">${en?'Films':'단편영화'}</a>
        <a href="/studio/">Studio</a><a href="/open-source/">Open Source</a>
        <a href="${home}#contact">${en?'Contact':'연락'}</a>
      </div>
    </details>
  </nav>
</header>`;
}

export function hero(en,total) {
  const modes=en?['Film','Scan','Points']:['원본','스캔','입자'];
  const play=en?'Play film':'영상 재생', pause=en?'Pause film':'영상 멈춤';
  return `<section class="hero" aria-labelledby="title">
    <h1 class="visually-hidden" id="title">${en?'Interactive films and AI projects by Seunghyeon':'Seunghyeon이 만든 인터랙티브 영상과 AI 프로젝트'}</h1>
    <div class="hero__stage">
      <img src="/assets/hero/poster.webp" alt="${en?'An AI-generated film of a red fishing boat in a harbour at dawn.':'새벽 항구의 붉은 고깃배와 불이 켜진 집들. AI로 만든 영상이에요.'}" width="1280" height="720" fetchpriority="high">
      <video loop muted playsinline poster="/assets/hero/poster.webp" preload="none" aria-hidden="true" tabindex="-1"></video>
      <canvas data-src="/assets/hero/harbor-depth.mp4" data-src-small="/assets/hero/harbor-depth-small.mp4" aria-hidden="true"></canvas>
    </div>
    <div class="deck surround">
      <div class="playback">
        <button class="power" data-power data-pause="${pause}" data-play="${play}" aria-label="${play}" type="button" hidden>${icon('play')}${icon('pause')}</button>
        <div class="transport" hidden>
          <span data-time aria-hidden="true">0:00</span>
          <div class="timeline">
            <input data-position type="range" min="0" max="30" value="0" step="0.1" aria-label="${en?'Film position':'영상 재생 위치'}">
          </div>
          <span aria-hidden="true">0:30</span>
        </div>
      </div>
      <div class="mode-set" role="group" aria-label="${en?'Rendering mode':'영상 표현 방식'}" hidden>
        ${modes.map((label,i)=>`<button type="button" data-mode="${i}" aria-pressed="${i===1}">${icon(['screen','sweep','points'][i])}${label}</button>`).join('')}
      </div>
      <a class="dive" href="#nunchi">${en?'Explore work':'작업 보기'}${icon('down')}</a>
    </div>
  </section>`;
}
