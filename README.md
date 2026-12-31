# Seunghyeon

[한국어](https://seunghyeon1004.github.io/) · [English](https://seunghyeon1004.github.io/en/) · [Films](https://seunghyeon1004.github.io/film/)

첫 화면에서 새벽 항구 영상을 원본, 스캔, 입자로 바꿔 볼 수 있습니다. 이어서 눈치의 가상 인계, 제주 유동인구 검산, 사진 실험실과 단편영화를 체험합니다. 전체 작업에는 프로젝트별 결과와 근거, 공개 상태를 표시합니다.

## 만들고 확인하기

저장소 루트에서 Node.js 22 이상과 npm으로 실행합니다. 기본 빌드와 테스트에는 패키지 설치가 필요 없습니다.

```sh
node build.mjs
npm test
node tools/preview.mjs
```

Windows PowerShell에서 실행 정책에 따라 `npm.cmd test`를 사용합니다. `npm test`는 정적 페이지를 다시 만들고 파일 검사와 실제 로컬 HTTP 요청 검사를 실행합니다. 테스트 서버는 검사 후 종료됩니다. 미리보기 서버는 [이 컴퓨터의 18790번 포트](http://127.0.0.1:18790/)에서 열립니다. 포트를 바꾸려면 `PORT` 환경 변수를 지정합니다.

## 편집 위치

| 바꿀 내용 | 편집할 파일 |
| --- | --- |
| 프로젝트 이름, 상태, 지표, 외부 링크 | `site/projects.mjs` |
| 영문 제목, 본문, 지표 설명 | `site/english.mjs` |
| 공통 머리말, 언어 이동, 영상 제어 | `site/frame.mjs` |
| 눈치 인계, 제주 계산, 사진 실험, 맥 미니 측정, 하단 링크 | `site/exhibits.mjs` |
| 단편영화 상영 순서와 제작 설명 | `site/films.mjs` |
| 주소, 검색 정보, 공유 카드, 작업 목록, 상세 페이지 | `build.mjs` |
| 글꼴과 화면 배치 | `assets/css/harbor.css`, `site.css`, `film.css` |
| 영상 합성, 작업 선택, 사진 처리, 장면 재생 | `assets/js/` |
| 실적, 검증 범위와 제외 자료 | [근거 기록](docs/portfolio-evidence.md) |

작업을 추가할 때는 양쪽 언어로 같은 `slug`를 사용합니다. 실제 화면이 있으면 `assets/work/<slug>.webp`와 `assets/work/thumb/<slug>.webp`를 넣고 `img: true`로 표시합니다. 각각 가로 1600px, 800px 이내를 권장합니다. 빌더가 WebP 헤더를 읽어 화면 크기를 기록합니다. GitHub 링크를 추가할 때는 공개 저장소인지 확인한 뒤 `tests/site.test.mjs`의 `reviewed` 목록에도 등록합니다.

자동 생성 대상은 `index.html`, `en/index.html`, `work/<slug>/index.html`, `en/work/<slug>/index.html`, `film/index.html`, `film/ko/index.html`과 `sitemap.xml`입니다. 외부에 이미 공유한 영문 상영관 주소 `/film/`을 유지합니다. 목록에서 프로젝트를 뺄 때는 기존 방문자를 위한 연결 경로도 확인합니다.

## 영상과 사진 처리

- 항구 영상 한 프레임에 왼쪽 색상과 오른쪽 깊이 지도를 나란히 저장합니다. 세로 화면용 파일은 같은 시점과 구도를 양쪽에 적용합니다. WebGL을 쓸 수 없으면 색상 쪽만 재생합니다. 동작 줄이기나 데이터 절약 설정에서는 직접 재생할 때까지 포스터를 보여 줍니다.
- 사진 실험실의 기본 샘플은 저장소에 포함한 깊이 지도를 사용합니다. 방문자가 직접 사진을 고르면 워커가 Transformers.js 4.3.2와 Depth Anything V2 Small 모델을 받아 기기에서 처리합니다. 네트워크 연결이 필요하며 모델 파일은 약 50MB입니다. 서버로 사진을 보내지 않습니다.
- 단편 세 편의 자막은 `assets/film/<name>.<ko|en>.vtt`입니다. 영상 원본을 바꿀 때 자막과 재생 시간을 함께 확인합니다. 〈눈길〉은 초당 24프레임이며 124프레임마다 장면이 바뀝니다. `snow-cuts.webp`는 장면마다 한 프레임씩 뽑아 가로로 놓은 파일입니다.

## 글꼴과 라이브러리

- Familjen Grotesk와 Pretendard에서 만든 Harbour Sans를 로컬에서 제공합니다. OFL 고지는 `assets/fonts/`에 있습니다. 한글이 추가되면 기본 빌드 후 글꼴에 빠진 글자가 없는지 확인합니다. 갱신용 스크립트는 Python의 fontTools와 Brotli, Pretendard 1.3.9의 원본 가변 글꼴이 필요합니다.
- `python tools/subset.py 경로/PretendardVariable.woff2`를 실행하면 사이트와 자막에 쓰인 한글 글리프를 검사하고 `assets/fonts/harbour.woff2`를 만듭니다.
- `assets/js/lib/motion-mini.js`는 Motion 15.0.4의 `motion/mini`에서 `animate`만 내보낸 ES 모듈입니다. esbuild 0.28.2의 `--bundle --format=esm --minify`로 묶었습니다. MIT 고지는 같은 디렉터리에 있습니다.

## 공개 전 확인

작업 중인 제품은 가상의 자료로 시연합니다. 개인 파일 경로, 실제 대화, 연락처, 계정 정보, 비공개 저장소 주소를 이미지와 코드에서 확인합니다. 수치는 원자료에서 검증한 범위만 표시합니다. X 자동화와 가족 관련 프로젝트는 제외합니다.

`/pawrelay/`의 약관과 개인정보 처리방침, `/fox-after-school-lab/`, `/app-ads.txt`, `.github/workflows/daily-report.yml`은 기존 서비스에서 사용합니다. 포트폴리오 빌드는 이 경로를 변경하지 않습니다. 배포 직전 원격 `main`의 최신 리포트와 작업 브랜치를 대조합니다.
