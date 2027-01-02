# 작업 규칙

끝내기 전에 `npm run check`의 검사가 모두 통과해야 한다. 타입, 린트, 토큰, 컴포넌트 필수 사항, 생성 문서, 단위 테스트를 모두 본다. PR을 열 때와 초안을 풀 때 GitHub이 이 검사를 나눠 돌리므로, 로컬에서 전체를 되풀이하지 않아도 된다. push만으로는 돌지 않으니 PR은 초안으로 열고, 리뷰를 마친 뒤 초안을 푼다. npm 배포는 버전을 올린 PR을 `main`에 병합한 뒤 GitHub의 Publish 작업(`.github/workflows/publish.yml`)을 `main`에서 실행해서 한다. 정적 검사와 빌드를 거쳐 npm에 올리고 태그까지 단다.

고치는 동안에는 `npm run check:static`(단위 테스트를 뺀 나머지)과 `npm run test:changed`를 돌린다. `test:changed`는 GitHub에 올린 곳과 비교해, 테마 하나만 바뀌었으면 그 테마를 다루는 테스트만, 함께 쓰는 코드가 바뀌었으면 전체를 돌린다.

브라우저 테스트에서 화면을 찍거나 움직임을 붙들 때는 `scripts/qa/painted.mjs`의 `shootClip`·`shootFace`(다 그려진 뒤에 찍기), `holdAnimation`(시작하는 순간 세우기), `focusByKeyboard`(포커스 링 켜기)를 쓴다. 직접 하면 Chromium에서는 통과하고 Firefox와 WebKit에서만 실패한다.

PR을 병합할 준비가 됐다고 알리기 전에 리뷰 루프를 돌린다. 구현 맥락을 모르는 새 에이전트에게 변경분을 리뷰하게 하고, 타당한 지적을 고친 뒤, 고칠 것이 더 나오지 않을 때까지 다시 새 에이전트에게 맡긴다. PR 본문에 리뷰에서 무엇이 나와 고쳤는지 한 줄로 적는다.

## 코드의 모양과 의존 방향

`npm run lint`와 `npm run check:imports`가 겹친 삼항, `!`, `as unknown as`, 비었거나 로그만 남기는 `catch`, 너무 복잡한 함수, 긴 파일, 폴더 사이의 잘못된 의존을 막는다. 까닭과 고치는 법은 오류 문구에 있다.

- 전부터 있던 위반은 `eslint-suppressions.json`, `scripts/lint/limits.json`, `scripts/import-baseline.json`에 적혀 있다. 줄이기만 한다. 새 코드를 통과시키려고 더하거나 값을 올리지 않고, `eslint-disable`로 끄지도 않는다(`local/` 규칙을 끄면 검사가 실패한다). 꼭 필요하면 까닭과 함께 사용자에게 묻는다.
- 위반을 고쳤으면 적힌 것도 지운다. 남겨 두면 검사가 실패한다. `eslint-suppressions.json`은 `npm run lint -- --prune-suppressions`로 줄이고, 나머지 둘은 오류 문구가 알려 주는 대로 직접 고친다.
- 숫자를 맞추려고 뜻 없이 함수나 파일을 쪼개지 않는다. 따로 이름을 붙일 수 있는 일을 나눈다. 복잡도는 `&&`, `??`, `?.`, 매개변수의 기본값도 센다. 기본값이 많아 넘은 것이면 기본값을 정하는 일을 따로 뺀다.

## 컴포넌트를 새로 만들 때

`npm run check:components`가 빠진 항목과 고치는 방법을 알려 준다.

1. `src/components/<이름>/`에 컴포넌트, `index.ts`, `guide.md`, `<이름>.stories.tsx`를 만들고 `src/index.ts`에서 내보낸다.
2. `src/theme/slots.ts`에 이름표를 등록하고 `{...slot("<이름>", { ... })}`을 `{...props}` 앞에 펼친다. 열림, 선택처럼 테마가 구분할 상태도 함께 넣는다.
3. `npm run check:components -- --write`로 이름표를 기록한다. 기록한 이름은 공개 API라 지우거나 바꾸지 않는다.
4. prop 이름은 `docs/conventions.md`를 따른다. `variant`와 `size`에는 기본값을 둔다.
5. 테마가 닿도록 아래 것만 쓴다. 직접 쓰면 검사가 실패한다.
   - 아이콘: `@/components/_shared/icons`. 새 아이콘은 `src/theme/icons.ts`에도 더한다.
   - `document.body`에 그리기: `@/lib/Portal`의 `Portal`이나 `_shared/floating-portal`의 `FloatingPortal`.
   - 움직임: CSS는 `duration-control`이나 `duration-(--duration-fast)`, motion은 `_shared/themed-motion`의 `useThemedMotion()`. 자리를 옮기는 움직임은 `move()`로 감싸야 끊는 테마에서 끊긴다.
   - 스크롤: `overflow-auto`를 쓰는 요소에 `ui-scrollbar`를 함께 적는다.
6. 색은 시맨틱 토큰만 쓴다. `bg-primary` 위의 글자는 `text-fg-on-primary`, 강조색 글자는 `text-primary-fg`다. 배경색이나 그림자로만 나타내는 상태는 Windows 고대비 모드에서 사라지므로 `src/styles/forced-colors.css`에 시스템 색으로 다시 그린다.
7. `examples/basic.tsx`에 대표 예제를 만들고 스토리에서 불러온다. 소개 사이트도 같은 파일을 쓰므로 제목과 화면 글은 영어로 적는다. 아이콘은 `Icon`으로 쓴다.
   - 복사해서 바로 쓸 수 있게 `@thewrong/ui/<이름>`에서 가져온다. 내부 경로와 Tailwind 클래스는 쓰지 않는다.
   - `export default` 바로 위 JSDoc의 첫 문단이 제목, 다음 문단이 설명이다.
   - `basic.tsx`는 전체 목록에도 나오므로 작게 둔다. 더 보여 줄 것은 파일을 나눈다.
   - 한 문서에 모양이 다른 컴포넌트가 여럿이면(막대·선·원 차트) `site/Board.tsx`의 `SPLIT`과 `site/basics.ts`에 더해 전체 목록에도 따로 나오게 한다.
8. 소개 사이트의 All states에 나오게 `site/states/`의 분류 파일에 `sheet()`로 축을 적는다. 겹칠 수 있는 상태는 `states`, variant와 color처럼 모양을 바꾸는 것은 `looks`, size처럼 따로인 것은 `alone`, 보여 줄 것이 없는 prop은 까닭과 함께 `skipped`다. **prop이나 이름표의 상태를 더할 때도** 적는다. 빠지면 `scripts/all-states.test.mjs`와 `scripts/qa/all-states.test.mjs`가 실패한다.
9. 컴포넌트가 스스로 쓰는 글은 화면 글이든 스크린리더용이든 `src/locale/en.ts`와 `ko.ts`에 함께 더하고 `useMessages()`로 읽는다. 앱이 바꿀 만한 글은 prop으로도 받고 `prop ?? messages.<이름>`으로 쓴다.
10. `docs/choosing.md`에 비슷한 컴포넌트와 비교한 고르는 기준을 적는다.
11. `npm run docs`로 문서를 만든다. `llms.txt`, `docs/components/`, `docs/manifest.json`은 직접 고치지 않는다.

`src/styles/semantic.css`나 `src/styles/themes/`를 고쳤으면 `npm run tokens`로 `scopes.css`를 다시 만든다.

예외가 필요하면 `scripts/check-components.mjs`의 예외 목록에 이유와 함께 적는다.

화면이 바뀌는 변경은 `npm run looks`로 다른 컴포넌트나 테마까지 바뀌지 않았는지 본다. PR에서도 같은 비교가 돌아 댓글로 알린다.

검사가 잡지 못하는 것은 직접 확인한다: 라이트와 다크 화면, 키보드 조작, 여닫힘과 누름의 움직임, 움직임 줄이기 설정.
