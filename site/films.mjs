import {esc, icon, tracks} from './frame.mjs';
import {cityStory} from './exhibits.mjs';

// The six shots start 124 frames apart at 24 fps in the published master.
const cuts = [
  ['눈길을 걸어요','A walk in the snow'],
  ['하늘을 올려다봐요','Looking up'],
  ['불 켜진 오두막으로 향해요','Cabin lights'],
  ['문을 열어요','Opening the door'],
  ['난롯가에서 차를 마셔요','Tea by the fire'],
  ['창으로 눈을 바라봐요','At the window'],
];
function cutStrip(en){
  return `<div class="reel" role="group" hidden aria-label="${en?'Play from a shot':'장면을 골라 재생'}">
    ${cuts.map(([ko,english],i)=>{
      const at=i*124/24;
      const tc='0:'+String(Math.floor(at)).padStart(2,'0');
      return `<button type="button" class="cut" data-cut="${at.toFixed(6)}" aria-controls="snow" aria-current="${i===0}" aria-label="${en?'Shot '+(i+1)+', '+english:(i+1)+'번째 장면, '+ko}, ${tc}">
        <span class="cut__image" style="--position:${i*20}%" aria-hidden="true"></span><span class="cut__time">${tc}</span>
      </button>`;
    }).join('\n')}
  </div>`;
}
function projection(en,film,name,seconds){
  const size=film==='cabin'?548:544;
  return `<div class="feature">
    <video src="/assets/film/${film}.mp4" poster="/assets/film/${film}.jpg" width="960" height="${size}" controls playsinline preload="none" aria-label="${esc(name)}">${tracks(film,en)}</video>
    <button type="button" class="feature__cue" hidden aria-label="${en?'Play '+name:name+' 재생'}"><span>${seconds}</span>${icon('play')}</button>
  </div>`;
}
function look(en,name,enText,koText,enLabel,koLabel){
  return `<figure><img src="/assets/film/ref-${name}.jpg" alt="${esc(en?enText:koText)}" width="640" height="360" loading="lazy"><figcaption>${en?enLabel:koLabel}</figcaption></figure>`;
}
export function filmsPage(en){
  const snow=en?'The Snow Path':'눈길';
  const cabin=en?'Cabin at Dawn':'동틀 무렵의 오두막';
  const city=en?'The City Without Time':'멈춘 시계의 도시';
  return `<div class="showing container" id="programme">
    <section class="premiere" aria-labelledby="programme-title">
      <div class="premiere__text">
        <h1 id="programme-title">${en?'Short films':'단편영화'}</h1>
        <p class="lead">${en?'I write, direct and render each shot on four Mac minis.':'직접 장면을 쓰고 연출한 뒤, 맥 미니 4대로 영상을 만들어요.'}</p>
        <nav class="playlist" aria-label="${en?'Film programme':'상영 순서'}">
          <a href="#programme"><span>${snow}</span><time datetime="PT31S">00:31</time></a>
          <a href="#cabin"><span>${cabin}</span><time datetime="PT31S">00:31</time></a>
          <a href="#city"><span>${city}</span><time datetime="PT156S">02:36</time></a>
        </nav>
      </div>
      <figure class="premiere__screen">
        <video id="snow" src="/assets/film/snow.mp4" poster="/assets/film/snow.jpg" controls playsinline muted loop preload="metadata" width="960" height="544" aria-label="${snow}">${tracks('snow',en)}</video>
        ${cutStrip(en)}
        <figcaption><b>${snow}</b> ${en?'I used one reference photo to keep the same character across six shots.':'참고 사진 한 장으로 여섯 장면에서 인물의 모습을 유지했어요.'}</figcaption>
      </figure>
    </section>

    <section class="cut-notes" id="direction" aria-labelledby="brief-h">
      <div>
        <h2 id="brief-h">${en?'The second shot':'두 번째 장면'}</h2>
        <p>${en?'My shot notes for The Snow Path.':'〈눈길〉의 장면 지시문을 옮겼어요.'}</p>
        <blockquote>${en?'“A close-up at eye level, static camera, locked-off. She stands still on the snowy path and slowly tilts her head up toward the sky, a small calm smile appearing. Her breath makes faint white vapor. Snowflakes land on her black hair and red scarf.”':'“눈높이에 카메라를 고정하고 얼굴을 가까이 잡는다. 눈길에 가만히 선 여자가 천천히 하늘을 올려다보며 살짝 미소 짓는다. 입김이 희게 번지고 검은 머리칼과 붉은 목도리에 눈송이가 내려앉는다.”'}</blockquote>
        <button type="button" class="text-link" data-replay hidden>${en?'Replay this shot':'이 장면 다시 보기'} ${icon('play')}</button>
      </div>
      <img src="/assets/film/shot2.jpg" alt="${en?'The woman in a red scarf looks up at the falling snow.':'붉은 목도리를 한 여자가 미소 지으며 내리는 눈을 올려다봐요.'}" width="960" height="544" loading="lazy">
    </section>

    <article class="programme-entry" id="cabin" aria-labelledby="cabin-h">
      <div class="entry-intro">
        <h2 id="cabin-h">${cabin}</h2>
        <p>${en?'I used the last frame of one shot to start the next. The camera travels from the treetops to a kettle on the stove.':'바로 앞 장면의 마지막 프레임에서 다음 장면을 시작했어요. 나무 위를 지나던 카메라가 오두막의 주전자에 닿아요.'}</p>
        <dl>
          <div><dt>${en?'Shots':'장면'}</dt><dd>${en?'6, linked frame to frame':'여섯 장면을 이어 붙였어요.'}</dd></div>
          <div><dt>${en?'Render':'렌더링'}</dt><dd>${en?'41 minutes, no retries':'재시도 없이 41분'}</dd></div>
        </dl>
      </div>
      <div>
        ${projection(en,'cabin',cabin,'00:31')}
        <details class="film__notes">
          <summary>${en?'Read the story':'글로 읽기'}${icon('heart')}</summary>
          <p>${en?'Smoke rises from a cabin in the blue morning light. Inside, steam curls out of a black kettle. Outside, a deer crosses the snow as sunlight spills over the roof.':'푸른 새벽, 숲속 오두막의 굴뚝에서 연기가 피어올라요. 안에서는 검은 주전자에서 김이 솟아요. 지붕 위로 햇살이 퍼지자 사슴이 눈밭을 가로질러요.'}</p>
        </details>
      </div>
    </article>

    <div id="next">
      <article class="programme-entry" id="city" aria-labelledby="city-h">
        <div class="entry-intro">
          <h2 id="city-h">${city}</h2>
          <p>${en?'At noon, time stops in a brass city. Only a clockmaker and her mechanical sparrow can move.':'정오에 멈춰버린 황동 도시에서 시계공과 기계 참새만 움직여요.'}</p>
          <dl>
            <div><dt>${en?'Shots':'구성'}</dt><dd>${en?'28 shots, five title cards':'장면 28개와 자막 카드 5장'}</dd></div>
            <div><dt>${en?'Street':'정지 화면'}</dt><dd>${en?'I placed the moving clockmaker over a still frame of the street.':'거리의 정지 화면 위에 시계공만 따로 오려 움직이게 했어요.'}</dd></div>
          </dl>
        </div>
        <div>
          ${projection(en,'city',city,'02:36')}
          ${cityStory(en)}
        </div>
      </article>
    </div>
    <section class="art-book" aria-labelledby="references-title">
      <h2 id="references-title">${en?'The world of Orbis':'오르비스의 모습'}</h2>
      <div class="art-book__frames">
        ${look(en,'city','An airship above a clock tower in a brass city.','황동 도시의 시계탑과 비행선','Orbis, the city','도시 오르비스')}
        ${look(en,'ida','A clockmaker in goggles and a leather apron.','고글과 가죽 앞치마를 한 시계공','Ida, the clockmaker','시계공 이다')}
        ${look(en,'bird','A mechanical sparrow with a blue crystal in its chest.','가슴에 푸른 수정이 박힌 기계 참새','The mechanical sparrow','기계 참새')}
      </div>
    </section>
    <footer class="rig">
      <p>${en?'I rendered these films with MiniMax H3 on four Mac mini M4 Pro computers.':'맥 미니 M4 Pro 4대를 연결해 MiniMax H3로 세 편을 렌더링했어요.'}</p>
      <a class="text-link" href="${en?'/en':''}/work/mesh/">${en?'How the rig works':'장비와 실험 방법'} ${icon('next')}</a>
    </footer>
  </div>`;
}
