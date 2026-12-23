# 단체 주문방 v1.1 — 설정 방법

한 번만 설정해 두면, 그다음부터는 **「새 주문방 만들기」 → 링크 보내기**만 하면 돼요.
참여자는 로그인 없이 링크를 열고, 이름을 쓰고, 메뉴만 고르면 끝이에요.

---

## 1단계. Firebase 만들기 (무료, 약 5분)

1. https://console.firebase.google.com 에 구글 계정으로 들어가기
2. **프로젝트 추가** → 이름 입력 (예: `group-order`) → Google 애널리틱스는 **사용 안 함** → 만들기
3. 왼쪽 메뉴 **빌드 → Realtime Database** → **데이터베이스 만들기**
   - 위치: **싱가포르(asia-southeast1)** 추천
   - 보안 규칙: **잠금 모드로 시작** → 사용 설정
4. 위쪽 **규칙** 탭 → 내용을 모두 지우고 `database.rules.json` 파일 내용을 붙여 넣기 → **게시**
5. 왼쪽 위 ⚙ **프로젝트 설정** → 아래 **내 앱**에서 `</>`(웹) 아이콘 클릭
   - 앱 닉네임 입력 → 앱 등록 (Hosting 체크는 하지 않음)
   - 화면에 나오는 `firebaseConfig = { ... }` 값을 복사

## 2단계. config.js 채우기

`config.js`를 메모장으로 열어서 복사한 값을 넣어요.

```js
window.FIREBASE_CONFIG = {
  apiKey: "AIza....",
  authDomain: "group-order-xxxx.firebaseapp.com",
  databaseURL: "https://group-order-xxxx-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "group-order-xxxx",
  appId: "1:1234:web:abcd"
};
```

> `databaseURL`이 안 보이면 Realtime Database 화면 맨 위에 있는 주소(https://…firebasedatabase.app)를 넣으면 돼요.

## 3단계. GitHub에 올리기

1. https://github.com → 오른쪽 위 **＋ → New repository** → 이름 입력 (예: `order`) → **Public** → Create
2. **uploading an existing file** 클릭 → 이 폴더 안의 파일을 모두 끌어다 놓기
   (`index.html`, `config.js`, `img` 폴더, 나머지는 있어도 상관없음) → **Commit changes**
3. 저장소 **Settings → Pages** → Branch: **main / (root)** → Save
4. 1~2분 뒤 `https://내아이디.github.io/order/` 주소가 생겨요. 이 주소를 즐겨찾기해 두세요.

---

## 쓰는 법

**총무**
- 주소를 열고 **＋ 새 주문방 만들기**를 눌러요.
- 메뉴는 「덕수파스타」를 고르거나, **직접 입력**에 `메뉴이름, 가격`을 한 줄에 하나씩 써요.
  - 메뉴판 사진을 Claude에게 보내면 이 형식으로 바로 만들어 줘요.
- 총무 비밀번호를 정하고 → **단톡방에 링크 보내기**
- 방 안에서 쓸 수 있는 총무 기능:
  - **공용 메뉴**: 같이 먹는 메뉴를 담으면 인원수로 나눠져요.
  - **＋ 대신 담기**: 폰이 없는 사람 몫을 대신 넣어요.
  - **주문 마감**: 더 이상 바꾸지 못하게 잠가요.
  - **주문 지우기**: 한 사람 주문 또는 전체를 지워요.
- **주문서 → 직원에게 보여주기**를 누르면 큰 글씨로 떠요.

**참여자**
- 링크 열기 → 이름 쓰기 → 메뉴 ＋ 누르기. 끝이에요.

---

## 알아 두기
- 주문할 때마다 **방을 새로 만들면** 돼요. GitHub에 다시 올릴 필요가 없어요.
- 화면을 고친 새 버전이 나오면 `index.html`만 바꿔서 올리면 돼요. (`config.js`는 그대로 두기)
- 링크를 아는 사람은 누구나 주문을 넣을 수 있어요. 총무 비밀번호는 지우기·마감 버튼을 숨기는 용도의 간단한 잠금이라, 중요한 개인정보는 넣지 마세요.
- Firebase 무료 요금제(Spark)로 충분해요. 신용카드 등록은 필요 없어요.
- `config.js`를 비워 두면 **연습 모드**(그 폰에서만 저장)로 미리 써 볼 수 있어요.
