# 수합 허브 v2.0

링크 하나로 **주문 · 참석 · 설문** 같은 걸 실시간으로 모으는 공통 틀이에요.
**공통 틀은 한 번만 올려 두고, 새로 필요한 건 앱 HTML 하나만 만들어 `apps` 폴더에 올리면 끝**이에요.

```
order/                  ← 이 저장소
├─ index.html           메인 화면 (apps 폴더의 앱이 자동으로 목록에 떠요)
├─ hub.js               공통 틀: 방 만들기·링크 공유·총무 비밀번호·마감·실시간 저장
├─ hub.css              공통 디자인 (색·버튼·카드·아래 조작 바)
├─ config.js            Firebase 설정값 (한 번만 채우기)
├─ database.rules.json  Firebase 보안 규칙 (한 번만 붙여 넣기)
└─ apps/
   ├─ order.html        🍝 단체 주문
   ├─ attend.html       🙋 참석 조사
   └─ _template.html    📝 새 앱 만들 때 쓰는 빈 틀 (목록엔 안 보임)
```

주소: **https://lovebank198307291-tech.github.io/order/**

---

## 처음 한 번만

### 1. GitHub Pages 켜기
저장소 **Settings → Pages** → Branch **main / (root)** → Save

### 2. Firebase 만들기 (무료, 5분)
1. https://console.firebase.google.com 에서 **프로젝트 추가** (애널리틱스는 사용 안 함)
2. **빌드 → Realtime Database → 데이터베이스 만들기** → 위치는 **싱가포르**, **잠금 모드**
3. **규칙** 탭에 `database.rules.json` 내용을 붙여 넣고 **게시**
4. ⚙ **프로젝트 설정 → 내 앱 → `</>` 웹** → 등록 → `firebaseConfig` 값 복사
5. `config.js`에 붙여 넣기 (또는 Claude에게 보내면 넣어 줌)

`config.js`가 비어 있으면 **연습 모드**(그 폰에서만 저장)로 돌아가요.

---

## 새 앱 추가하기 (이게 핵심)

1. Claude에게 이렇게 말해요:
   > "수합 허브 `_template.html` 틀로 ○○ 수합 앱 만들어 줘"
   > 예: 점심 메뉴 투표, 안전교육 서명, 물품 신청, 차량 배차, 회비 납부 확인 …
2. 받은 HTML을 GitHub `apps` 폴더에 올려요. (**Add file → Upload files**)
3. 끝이에요. 메인 화면에 자동으로 떠요.

### 앱 HTML 규칙 (Claude가 알아서 지킴)
- 머리말에 `<title>`, `<meta name="description">`, `<meta name="hub-icon" content="이모지">`
- `<link rel="stylesheet" href="../hub.css">` + `<script src="../hub.js"></script>`
- `Hub.start({ app:"영문이름", title, onRoom(room){…} })`
  - `app` 이름은 앱마다 달라야 해요.
- 저장할 때는 `room.set("people/" + room.pid, {...})`
- 화면은 `room.onChange(room => …)`에서 `room.data`로 그려요. 모두의 입력이 실시간으로 들어와요.
- 총무 여부는 `room.isAdmin`, 마감 여부는 `room.data._closed`
- 도구: `Hub.toast()` `Hub.copy()` `Hub.show()` `Hub.sheet()` `Hub.esc()` `Hub.won()` `room.share()`

### 공통 틀이 대신 해 주는 것
- 방 목록 / **＋ 새 방 만들기** (방 이름, 총무 비밀번호, 앱별 추가 입력)
- 링크 만들기 → **단톡방에 보내기**
- 위쪽 제목줄 · 실시간 표시 · **이름 입력칸**
- **총무** 버튼: 비밀번호 확인 → 마감 / 마감 풀기 / 전체 지우기 / 링크 보내기
- Firebase 실시간 저장 · 연습 모드

---

## 알아 두기
- 공통 틀(`hub.js`·`hub.css`)을 고치면 모든 앱에 한꺼번에 적용돼요.
- 메인 화면 목록은 GitHub에서 `apps` 폴더를 자동으로 읽어요. 안 뜨면 `apps.json`에 파일 이름을 넣어 주세요.
- 링크를 아는 사람은 누구나 입력할 수 있어요. 총무 비밀번호는 지우기·마감 버튼을 숨기는 간단한 잠금이라, 주민번호 같은 민감한 정보는 모으지 마세요.
- Firebase 무료 요금제(Spark)로 충분해요. 카드 등록은 필요 없어요.
