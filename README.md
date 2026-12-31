# 나루섬

나만의 섬과 넓은 대륙을 오가며 하고 싶은 일로 살아가는 쿼터뷰 도트 게임입니다. 설치 없이 브라우저에서 바로 실행되고, 폰과 컴퓨터를 모두 지원합니다.

## 설치하기

| 기기 | 방법 |
|---|---|
| **윈도우 10, 11 (64비트)** | [Releases](https://github.com/kdh61313-chico/naru-island/releases/latest)에서 `NaruIsland-Setup-….exe`를 받아 실행 |
| **안드로이드 8 이상** | 같은 곳에서 `NaruIsland-….apk`를 받아 실행 |
| **아이폰, 아이패드** | [게임 주소](https://kdh61313-chico.github.io/naru-island/)를 Safari로 열고 공유 → 홈 화면에 추가 |
| **맥** | 게임 주소를 Safari로 열고 파일 → Dock에 추가 (macOS Sonoma 이상), 또는 Chrome의 주소창 설치 단추 |

- 윈도우에서 "PC를 보호했습니다"가 나오면 **추가 정보 → 실행**을 누릅니다. 유료 서명이 없는 앱에 늘 나오는 안내입니다.
- 안드로이드에서는 "출처를 알 수 없는 앱" 설치를 허용해야 합니다.
- 게임 주소는 저장소의 Settings → Pages에서 "Deploy from a branch", `main`, `/ (root)`를 골라야 열립니다.
- 저장은 기기와 앱마다 따로입니다. 설정의 "저장 글 복사"와 "불러오기"로 옮길 수 있습니다.

## 직접 실행하기

`index.html`을 브라우저로 열면 됩니다. 빌드 과정은 없습니다.

## 설치 파일 만들기

- **윈도우:** `cd apps/windows && npm install && npm run build` (리눅스에서는 32비트를 포함한 Wine이 필요합니다)
- **안드로이드:** `apps/android/build.sh` 위쪽의 설명대로 실행합니다. 새 버전은 **처음과 같은 서명 열쇠**로 만들어야 기존 앱 위에 설치됩니다. 열쇠 파일은 저장소에 올리지 마세요.
- 새 버전을 낼 때는 `apps/windows/package.json`의 `version`과 `apps/android/AndroidManifest.xml`의 `versionCode`, `versionName`을 올립니다.
- 결과는 `dist/`에 생깁니다.

## 지금 할 수 있는 것

- **내 섬:** 땅 모양 바꾸기, 집 짓기, 꾸미기
- **생업:** 농사, 낚시, 채집, 곤충, 요리와 나만의 상표, 장사, 채광, 공예, 목장
- **자동화:** 보관 상자와 기계 붙이기 → 로봇과 다람쥐 일꾼 → 벨트, 집게 팔, 분류기
- **대륙:** 시작 마을, 큰 호수, 숲, 풍차 들판, 항구 도시, 모래 해변, 날마다 바뀌는 20층 동굴
- **이웃:** 대륙에서 만나 말하기, 꺼져 있어도 팔리는 장터, 섬 구경과 방명록, 편지와 선물, 친구, 신고와 차단 ([서버 여는 법](server/README.md)을 따라 한 뒤에 켜집니다)
- **그 밖에:** 사계절과 날씨, 도감, 박물관, 의뢰, 비석의 비밀

## 폴더

| 파일 | 내용 |
|---|---|
| `js/data.js`, `js/data2.js` | 작물, 물고기, 요리, 건축, 기계, 주민 데이터 |
| `js/art.js`, `js/art2.js` | 코드로 그리는 도트 그림 |
| `js/world.js` | 대륙, 섬, 동굴 만들기와 저장 형식 |
| `js/game.js` | 하루, 농사, 낚시, 장사, 건축 규칙 |
| `js/auto.js` | 기계, 벨트, 일꾼, 목장, 동굴, 박물관 규칙 |
| `js/render.js`, `js/audio.js` | 화면과 소리 |
| `js/config.js`, `js/net.js` | 온라인 서버 주소와 이웃 기능 |
| `js/ui.js`, `js/ui2.js`, `js/ui3.js`, `js/main.js` | 창, 입력, 게임 돌리기 |
| `js/app.js`, `sw.js`, `manifest.webmanifest`, `icons/` | 앱으로 설치하기, 인터넷 없이 켜기 |
| `apps/` | 윈도우와 안드로이드 앱 껍데기 |
| `server/` | 서버 보안 규칙과 여는 법 |
| `lib/` | Firebase 라이브러리 (Apache 2.0) |

## 앞으로

공동 농장, 낚시 대회와 축제, 새 지역(설산, 사막, 섬), 전투와 안개 땅

글꼴은 [Galmuri](https://github.com/quiple/galmuri)이며 SIL Open Font License를 따릅니다. (`font/Galmuri-LICENSE.txt`)
