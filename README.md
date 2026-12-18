# Mangdu Folio

박성욱의 BX 디자인 포트폴리오입니다. 가스레인지에 불이 켜지면 찜기가 들썩이고, 스크롤할 때마다 한 층씩 열립니다. 다섯 분야의 작품 15개를 찜기 또는 **Works** 목록에서 볼 수 있습니다.

![찜기와 만두가 있는 첫 화면](미리보기_PC.jpg)

## 바로 열기

1. 저장소 폴더에서 `index.html`을 Chrome 또는 Edge로 엽니다. 설치, 빌드, 서버가 필요 없습니다.
2. **Scroll while it's hot!** 을 누르거나 아래로 스크롤합니다. **About**을 누르면 현재 위치에서 프로필이 열립니다.
3. 움직임이 생략되면 `애니메이션으로_열기.html`을 열어 봅니다. WebGL을 쓸 수 없는 기기에서는 정지 화면이 표시됩니다.

[사용 안내](사용안내.md) · [디자인과 인터랙션](DESIGN.md) · [Codex 작업 지침](AGENTS.md) · [변경 기록](CHANGELOG.md) · [다음 작업](TODO.md)

## 다른 컴퓨터에서 이어가기

| 시점 | GitHub Desktop에서 할 일 |
| --- | --- |
| 처음 한 번 | 현재 저장소에서 **Publish repository**를 누릅니다. 이름은 `mangdu-folio`, 개인 작업용은 **Keep this code private**을 선택합니다. 이미 원격 저장소에 연결했다면 이 단계를 건너뜁니다. |
| 새 컴퓨터에서 처음 | 같은 GitHub 계정으로 로그인하고 **File → Clone repository**에서 `mangdu-folio`를 선택합니다. 복제한 폴더를 Codex 프로젝트로 엽니다. |
| 매번 작업 전 | `main`인지 확인하고 **Fetch origin**을 누릅니다. **Pull origin**이 나타나면 받아옵니다. 기존 변경이 있으면 먼저 내용을 확인합니다. |
| 작업 후 | 브라우저로 확인하고 **Changes**에서 변경 파일을 검토합니다. 요약을 쓰고 **Commit to main**을 누른 뒤 **Push origin**까지 마칩니다. |

커밋은 해당 컴퓨터에 기록됩니다. 다른 컴퓨터에서 보려면 GitHub로 올려야 합니다. 두 컴퓨터에서 동시에 같은 파일을 수정했다면 강제 푸시나 변경 폐기를 멈추고 두 버전을 먼저 비교하세요.

Codex에서 새 대화를 열 때 다음처럼 시작할 수 있습니다.

> AGENTS.md, README.md, DESIGN.md와 최근 변경 기록을 읽고 현재 Git 상태를 확인해 줘. 기존 인터랙션을 유지하면서 [수정할 내용]을 반영하고, 확인한 화면과 테스트 결과를 알려 줘.

## 어디를 수정할까

| 변경할 내용 | 위치 |
| --- | --- |
| 첫 문장, 메뉴, 로고, 만두 그림 | `index.html`, `mark.svg`, `dumpling.svg` |
| 작품 제목, 설명, 분류, 장면 순서 | `works.js`, `media/` |
| 프로필, 연락처, 상세 팝업, 웹 미리보기 | `app.js`, `web/` |
| 층 순서, 스크롤, 카드 동작, 주소 전환 | `journey.js` |
| 찜기, 불꽃, 만두 등 Three.js 모델 | `kitchen.js` |
| 메인과 반응형, 갤러리와 상세 | `style.css`, `gallery.css` |
| WebGL 대체 이미지 | `stove.webp`, `tray.webp`, `final.webp` |
| Three.js, 글꼴, 라이선스 | `vendor/` |

Node.js가 있다면 저장소 루트에서 `node check.cjs`로 작품 구성과 파일 누락을 검사할 수 있습니다.

이 저장소는 웹사이트 구동 파일과 전시용 미디어를 담습니다. 별도 디자인 원본과 이전 ZIP은 기존 보관 위치에 있습니다. 공개 전에는 연락처와 작품별 공개 범위를 검토하세요.
