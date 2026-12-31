import { icon,KMONG,UPWORK,X,GH,filmPath,tracks } from './frame.mjs';

// This fictional handoff is self-contained. No production notes, prompts or chat transcripts.
export function handoff(en, detail=false) {
  const heading='h2';
  return `<section class="memory" id="nunchi" aria-labelledby="nunchi-title" data-handoff="start">
    <div class="container memory__in">
      <div class="memory__intro">
        <div class="project-title">
          <${heading} id="nunchi-title">${detail?(en?'Try a handoff':'인계 체험'):(en?'Nunchi':'눈치')}</${heading}>
          <span>${en?'Coming soon':'공개 예정'}</span>
        </div>
        <p class="lead">${en?'Nunchi lets Codex recall what I decided in Claude Code and why.':'Claude Code에서 내린 결정을 Codex에서 이유까지 찾아주는 도구를 만들고 있어요.'}</p>
      </div>
      <figure class="press">
        <div class="print">
          <img class="print__art" src="/assets/work/moonlight.webp" alt="${en?'An illustrated flyer for a fictional moonlight festival':'보름달 아래 등을 든 사람들이 걷는 가상의 축제 안내장'}" width="1024" height="1536" loading="lazy">
          <div class="print__title" aria-hidden="true" hidden>${en?'Moonlight Festival':'달빛축제'}</div>
          <div class="print__mono" aria-hidden="true"></div>
        </div>
        <figcaption>${en?'Fictional handoff. AI artwork. Local demo.':'가상 인계 예시예요. 그림은 AI로 만들었어요.'}</figcaption>
      </figure>
      <div class="memory__story">
        <div class="memory__lines" aria-live="polite" aria-atomic="true">
          <div data-scene="start">
            <p class="source">${en?'In Claude Code':'Claude Code에서 내린 결정'}</p>
            <p class="dialogue">${en?'“Our printer can’t print in color. Let’s go monochrome and decide the title later.”':'“프린터가 흑백 전용이니까 안내장은 흑백으로 하자. 제목은 나중에 정하고.”'}</p>
          </div>
          <div data-scene="recall" hidden>
            <p class="source">${en?'New Codex chat':'Codex의 새 대화'}</p>
            <p class="dialogue">${en?'“Where did we leave the flyer?”':'“안내장 어디까지 했더라?”'}</p>
            <p class="reply">${en?'Monochrome to suit your printer. You still need a title.':'프린터가 흑백 전용이라 흑백으로 인쇄하기로 했어요. 이제 제목만 정하면 돼요.'}</p>
          </div>
          <div data-scene="done" hidden>
            <p class="source">${en?'Back in Claude Code':'다시 Claude Code에서'}</p>
            <p class="dialogue">${en?'“Moonlight Festival” it is. Still monochrome.':'제목은 ‘달빛축제’로 정했어요. 처음에 정한 흑백 인쇄도 그대로예요.'}</p>
            <p class="reply">${en?'Nunchi synced the decisions. The artwork stayed here.':'눈치가 동기화하는 건 결정 기록이에요. 안내장 파일은 따로 옮겨요.'}</p>
          </div>
        </div>
        <div class="actions">
          <button class="btn btn--primary" type="button" data-next hidden><span>${en?'Continue in Codex':'Codex에서 이어가기'}</span>${icon('next')}${icon('reset')}</button>
          ${detail?'':`<a class="text-link" href="${en?'/en':''}/work/nunchi/">${en?'How Nunchi works':'눈치 소개'}</a>`}
        </div>
      </div>
    </div>
  </section>`;
}

// Both periods and daily averages are printed in the project's original result.
const past=1344208, recent=1391457;
export function jeju(en){
  const rate=((recent-past)/past*100).toFixed(1);
  const rows=en?[['5 Aug to 1 Sep 2025',past],['4 to 31 Aug 2026',recent]]:[['2025년 8월 5일~9월 1일',past],['2026년 8월 4일~31일',recent]];
  return `<section class="jeju light" id="jeju" aria-labelledby="jeju-title">
    <div class="container">
      <div class="jeju__row">
        <h2 id="jeju-title">${en?'“Is Nohyeong-dong getting busier?”':'“노형동 요즘 사람 늘었어?”'}</h2>
        <span class="origin">${en?'Mureobopseo':'물어봅서'}</span>
      </div>
      <div class="jeju__data">
        <div class="result">
          <p class="ratio"><span class="visually-hidden">${en?rate+' percent increase':rate+'% 증가'}</span><span aria-hidden="true">+${rate}<span>%</span></span></p>
          <p>${en?'Average daily foot traffic across two 28-day periods.':'각각 28일씩 비교한 노형동 하루 평균 유동인구 변화예요.'}</p>
        </div>
        <div class="calculation">
          <p class="lead">${en?'My assistant understands questions in Korean. Code queries Jeju’s public data and verifies each figure.':'제주 공공데이터에 말로 질문하는 앱을 만들었어요. AI가 질문을 해석하면 코드가 계산하고, 답에 적힌 숫자를 한 번 더 대조해요.'}</p>
          <details class="math">
            <summary>${en?'Check the calculation':'계산 과정 보기'}${icon('heart')}</summary>
            <dl>${rows.map(([date,n])=>`<div><dt>${date}</dt><dd>${n.toLocaleString('en-US')}${en?'':'명'}</dd></div>`).join('')}</dl>
            <p>${en?'Daily average difference':'하루 평균 차이'} ${(recent-past).toLocaleString('en-US')}${en?'':'명'}</p>
            <p>${(recent-past).toLocaleString('en-US')} ÷ ${past.toLocaleString('en-US')} × 100 ≈ ${rate}%</p>
          </details>
          <a class="text-link" href="${en?'/en':''}/work/mureobopseo/">${en?'View the original result':'물어봅서 결과 화면 보기'}</a>
        </div>
      </div>
    </div>
  </section>`;
}

export function lab(en) {
  return `<section class="try" id="try" aria-labelledby="try-title">
    <div class="container">
      <h2 id="try-title">${en?'Photo lab':'사진 실험실'}</h2>
      <div class="try__in">
        <figure class="shot try__stage">
          <img src="/assets/try/sample.webp" alt="${en?'A red boat at a stone quay, from the opening film':'첫 영상 속 돌 부두와 붉은 고깃배'}" loading="lazy" width="1280" height="720">
          <canvas aria-hidden="true"></canvas>
        </figure>
        <div class="try__text">
          <p class="lead">${en?'Try the film’s depth effect. Your photo stays on this device.':'첫 화면에서 배와 먼 산이 다르게 움직이는 건 거리 차이 때문이에요. 내 사진에서도 가까운 곳과 먼 곳을 나눠 보세요.'}</p>
          <div class="actions" data-try-controls hidden>
            <label class="btn btn--primary try__file">${icon('upload')}${en?'Choose a photo':'내 사진 고르기'}<input class="visually-hidden" type="file" accept="image/png,image/jpeg,image/webp,image/avif,image/gif"></label>
            <button class="btn" type="button" data-sample>${en?'Use the sample':'예시로 해보기'}</button>
            </div>
          <div class="try__modes" aria-label="${en?'Photo controls':'사진 제어'}" role="group">
            <button class="text-link" type="button" data-scan aria-pressed="false" hidden>${en?'Point cloud':'입자로 보기'}</button>
            <button class="text-link" type="button" data-depth aria-pressed="false" hidden>${en?'View depth map':'깊이 지도 보기'}</button>
            <button class="text-link" type="button" data-erase hidden>${en?'Clear':'초기화'}</button>
          </div>
          <p class="privacy">${en?'Your photos need a one-time model download (about 50 MB).':'사진은 기기 안에서만 처리해요. 내 사진을 고르면 처음 한 번 약 50MB의 모델을 받아요.'}</p>
          <p class="try__status" role="status"></p>
          <noscript>${en?'Enable JavaScript to run the lab.':'사진 실험실을 사용하려면 자바스크립트를 켜 주세요.'}</noscript>
        </div>
      </div>
    </div>
  </section>`;
}

export function proof(en,mesh){
  const times=mesh.facts.slice(1).map(([,v])=>parseFloat(v));
  const delta=(times[0]-times[2]).toFixed(1);
  return `<section class="proof" id="mesh" aria-labelledby="proof-title">
    <div class="container proof__in">
      <div class="proof__text">
        <h2 id="proof-title">${en?'Three seconds of film.':'3초짜리 영상 한 편.'}<br>${en?delta+' seconds saved.':delta+'초를 줄였어요.'}</h2>
        <p class="lead">${en?'I timed the same three-second render with one video model split across Mac minis connected by Thunderbolt.':'썬더볼트로 연결한 맥 미니에 영상 모델 하나를 나눠 돌렸어요. 같은 3초 영상을 만들 때 걸린 시간을 쟀어요.'}</p>
        <ol class="bars">
          ${times.map((n,i)=>`<li><span>${en?(i+1)+(i?' Macs':' Mac'):'맥 미니 '+(i+1)+'대'}</span><span class="track" aria-hidden="true"><span style="--amount:${(n/times[0]).toFixed(4)}"></span></span><b>${n.toFixed(1)}${en?' s':'초'}</b></li>`).join('')}
        </ol>
        <a class="text-link" href="${en?'/en':''}/work/mesh/">${en?'Hardware and results':'장비와 실험 방법 보기'}</a>
      </div>
      <figure>
        <div class="feature" data-feature>
          <video class="shot proof__film" src="/assets/work/mesh-film.mp4" poster="/assets/work/mesh-film.webp" controls muted playsinline preload="none" width="672" height="384" aria-label="${en?'Harbour video from the four-Mac setup':'맥 미니 4대로 만든 항구 영상'}"></video>
          <button type="button" class="feature__cue" hidden aria-label="${en?'Play the harbour film, 26 seconds':'항구 영상 재생, 26초'}">${icon('play')}<span>00:26</span></button>
        </div>
        <figcaption>${en?'A separate AI film generated on four Mac minis.':'맥 미니 4대로 따로 만든 AI 항구 영상이에요.'}</figcaption>
      </figure>
    </div>
  </section>`;
}

export function cityStory(en){
  return `<details class="film__notes">
        <summary>${en?'Read the story, including the ending':'글로 읽기 · 결말 포함'}${icon('heart')}</summary>
        <p>${en?'In the brass city of Orbis, a clockmaker fits a blue stone into a mechanical bird. At noon the tower clock stops. A wheel freezes mid-turn. Birds hang in the air.':'황동으로 만든 도시 오르비스의 시계는 모두 시계탑을 따라가요. 시계공이 작은 기계 새에 푸른 돌을 끼워 넣어요. 정오가 되자 시계탑이 멈춰요. 바퀴는 구르다 말고, 날던 새들도 공중에 멈춰 있어요.'}</p>
        <p>${en?'She climbs the tower, finds a cracked crystal and plugs the gap with the bird’s stone. Blue light spreads through the gears. A bell rings. Orbis moves again. That night she returns to her workbench.':'탑을 오른 시계공은 커다란 푸른 수정에 난 금을 발견해요. 기계 새에서 빛나는 돌을 꺼내 그 틈에 끼우자 톱니바퀴를 따라 푸른 빛이 번져요. 종이 울리고 거리가 다시 움직여요. 그날 밤 시계공은 작업대로 돌아와요.'}</p>
      </details>`;
}

export function cinema(en) {
  return `<section class="cinema" id="films" aria-labelledby="films-title">
    <div class="container">
      <div class="film__heading">
        <h2 id="films-title">${en?'The City Without Time':'멈춘 시계의 도시'}</h2>
        <a class="text-link" href="${filmPath(en)}">${en?'All films':'단편영화 더 보기'}</a>
      </div>
      <div class="screen feature" data-feature>
        <video src="/assets/film/city.mp4" poster="/assets/film/city.jpg" preload="none" controls playsinline width="960" height="544" aria-label="${en?'The City Without Time, AI short film without dialogue':'대사 없는 AI 단편영화 멈춘 시계의 도시'}">${tracks('city',en)}</video>
        <button type="button" class="feature__cue" hidden aria-label="${en?'Play The City Without Time, 2 minutes 36 seconds':'멈춘 시계의 도시 재생, 2분 36초'}">${icon('play')}<span>02:36</span></button>
      </div>
      <p class="caption">${en?'At noon, time stops for everyone except a clockmaker and a mechanical sparrow. An AI short made with MiniMax H3.':'정오가 되자 도시가 멈추고, 시계공과 기계 참새만 움직여요. MiniMax H3로 만든 대사 없는 AI 단편이에요.'}</p>
      ${cityStory(en)}
    </div>
  </section>`;
}

export function footer(en){
  return `<footer class="foot" id="contact">
    <div class="container foot__in">
      <section class="foot__about">
        <h2>Seunghyeon</h2>
        <p>${en?'I build AI tools and automate workflows. I mapped each frame of the Grok harbour film in depth.':'AI로 앱을 만들고 API를 연결해 반복 작업을 자동화해요. 홈의 항구 영상은 Grok으로 만들고 프레임마다 거리를 계산해 입자로 표현했어요.'}</p>
      </section>
      <nav aria-label="${en?'Contact':'연락처'}">
        <h3 id="contact-title">${en?'Contact':'연락'}</h3>
        <a href="${UPWORK}" target="_blank" rel="noopener noreferrer">${en?'Upwork':'업워크'}</a>
        <a href="${KMONG}" target="_blank" rel="noopener noreferrer">${en?'Kmong':'크몽'}</a>
        <a href="${X}" target="_blank" rel="noopener noreferrer">X</a>
        <a href="${GH}" target="_blank" rel="noopener noreferrer">GitHub</a>
      </nav>
      <nav aria-label="${en?'Other sites':'운영 중인 페이지'}">
        <h3>${en?'More sites':'운영 중인 페이지'}</h3>
        <a href="/pawrelay/">PawRelay</a>
        <a href="/pawrelay/privacy-policy.html">${en?'PawRelay privacy policy':'PawRelay 개인정보처리방침'}</a>
        <a href="/fox-after-school-lab/">Fox’s After-School Lab</a>
        <a href="/history-exam/">${en?'Korean history practice':'한국사 실전 시험실'}</a>
      </nav>
      <a class="back" href="#top" aria-label="${en?'Back to top':'맨 위로'}">${icon('up')}</a>
    </div>
  </footer>`;
}
