# Mangdu Folio 작업 지침

이 폴더가 사이트 루트다. 한국어로 소통하고 README.md, DESIGN.md, CHANGELOG.md, TODO.md를 읽어 현재 상태를 파악한다. 새 요청이 이전 기록과 다르면 사용자의 최신 지시를 따른다.

## 시작과 마무리

- `git status --short --branch`와 `git log -3 --oneline`으로 진행 중인 작업을 확인한다. 기존 수정, 원본 폴더, 별도 ZIP을 보존한다.
- 루트의 `index.html`을 직접 여는 구조를 유지한다. HTML의 일반 스크립트는 Three.js → works.js → kitchen.js → app.js → journey.js 순서로 전역 상태를 공유한다. 파일 경로는 대소문자까지 맞춘 상대 경로로 쓴다.
- 변경 후 `node check.cjs`와 DESIGN.md의 관련 화면을 점검한다. Node.js가 없는 기기에서는 브라우저 확인 결과와 생략한 검사를 구분해 알린다.
- 주요 변경은 CHANGELOG.md에 기록하고 완료한 TODO.md 항목을 갱신한다. 변경한 파일과 남은 확인 사항을 인계한다. 커밋과 원격 게시 범위는 사용자의 요청을 따른다.

## 작품 데이터 편집

- `works.js`의 한 행은 `[cat, id, title, source, role, desc, list]` 순서다. 같은 작품을 수정할 때는 기존 링크를 위해 id를 유지한다. 협업 범위와 비공식 작업 표기를 보존한다.
- list의 예는 `*sun 무빙 포스터 · 20초|sun 원본 일러스트`다. 장면은 `|`로, 파일 키와 설명은 첫 공백으로 구분한다. 각 키에 `media/<키>.webp`가 필요하며 앞에 별표가 붙으면 같은 이름의 MP4도 필요하다. 첫 장면이 카드 대표 이미지다.
- 웹 미리보기는 `app.js`의 `webWorks`와 `web/<id>/index.html`을 함께 관리한다. 이미지가 HTML에 포함돼 크므로 전체 재포맷을 피한다. iframe 격리와 실제 신청·발송 차단을 유지한다.
- 그룹 번호는 Branding 0, Web 1, Motion 2, Content 3, Graphic 4다. 화면 순서는 `journey.js`의 `categories = [0,4,1,2,3]`이다. 현재 한 층은 세 작품을 전제로 한다. 수가 바뀌면 모바일 순환식, 카드 배치, 층 이동, 검사 기준과 문서도 함께 점검한다.
- 작품 상세 주소를 직접 열어 본다. `index.html#project/farm/tray`는 찜기에서, `index.html#project/farm`은 전체 목록에서 연 상태다. 필터 예시는 `index.html#grid/branding`이다.

## 보존할 자료

`media/`, `web/`, `vendor/`와 대체 이미지는 실행에 필요하다. 라이선스 파일을 함께 유지한다. 원본 디자인 파일, 인증 정보, 다른 폴더의 이력서나 고객 자료는 요청 범위를 확인한 뒤 다룬다.

## 웹 포트폴리오 관리 기준

- folio_b는 BX 지원용이다. 브랜드 전략과 아이덴티티 작업을 우선 배치한다. 현재 대표작 순서는 귀인동 먹거리촌, 철갑상어농장, CAFF-GHIBLI다.
- folio_c는 캐릭터 관련 지원용이다. 캐릭터 IP, 캐릭터 브랜딩, 굿즈 작업을 우선 배치한다.
- 두 버전의 작품 순서는 독립적으로 관리한다. 캐릭터 버전 제작 전까지 folio_c의 이전 링크는 folio_b로 연결한다.
