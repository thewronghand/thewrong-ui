<div align="center">
  <img src="https://raw.githubusercontent.com/thewronghand/thewrong-ui/main/logo.png" alt="thewrong-ui" height="72" />
  <h1>thewrong-ui</h1>
  <p><a href="https://github.com/thewronghand">@thewronghand</a>의 개인 프로젝트용 React UI 컴포넌트 라이브러리</p>
</div>

---

## 설치

```bash
npm install @thewrong/ui
```

```tsx
// 1. 스타일 한 줄 (Tailwind 설치 불필요 — CSS가 번들에 자체포함)
import "@thewrong/ui/styles.css";

// 2. 컴포넌트는 폴더별 경로에서 import
import { Button } from "@thewrong/ui/button";
import { Modal } from "@thewrong/ui/modal";
```

컴포넌트마다 필요한 패키지가 다르다. `Button`과 `Input`은 추가 설치가 없고 `Modal`은 `motion`이 필요하다. 각 문서의 "함께 설치할 패키지"에 적혀 있으며, 빠진 것은 `npx @thewrong/ui doctor`로 찾는다.

`@thewrong/ui`에서 한꺼번에 가져올 수도 있다. 이때는 하나만 써도 선택 peer 패키지를 모두 설치해야 한다.

```bash
npm install motion @floating-ui/react react-hot-toast date-fns @dnd-kit/core @dnd-kit/sortable @dnd-kit/utilities @tanstack/react-virtual
```

TypeScript 선언은 ESM용이다. `moduleResolution: "bundler"` 또는 `"nodenext"`의 ESM에서 사용한다. CJS 런타임의 `require`는 지원하며, 타입 사용에는 `nodenext` ESM을 권장한다 (`node16` CJS에서 일반 `import`는 TS1479, `import x = require()`는 TS1471이 발생한다).

## 특징

- **CSS 자체포함** — `styles.css` 한 줄이면 끝. Tailwind 설정 불필요.
- **토큰 2계층** — 프리미티브(`--p-*`) → 시맨틱(역할). 시맨틱 CSS Variable을 덮어쓰면 테마가 바뀐다. 다크는 `.dark` 클래스 하나.
- **가벼운 코어** — 무거운 의존(motion, floating-ui, dnd-kit, react-virtual, date-fns, react-hot-toast)은 **optional peerDependency**. 폴더별 경로로 가져오면 그 컴포넌트가 쓰는 패키지만 설치하면 된다.
- **서버 컴포넌트** — 상태를 쓰는 모듈에 `"use client"`가 붙어 있어 Next.js 서버 컴포넌트에서 바로 가져올 수 있다.
- **React 19**, TypeScript, Vite(lib mode).

## 문서

- [소개 사이트](https://thewronghand.github.io/thewrong-ui/): 전체 컴포넌트, 예제와 코드, 스타일 편집기
- [llms.txt](llms.txt): 전체 컴포넌트 목록과 문서 링크
- [이름 규칙](docs/conventions.md) · [컴포넌트 고르기](docs/choosing.md) · [화면 구성](docs/patterns.md) · [스타일과 테마](docs/theming.md)
- `docs/components/`: 컴포넌트별 사용법과 props. 설치된 프로젝트에서는 CLI로 같은 버전의 문서를 본다.

```bash
npx @thewrong/ui docs                # 목록
npx @thewrong/ui docs Button Modal   # 사용법과 props
npx @thewrong/ui doctor              # 빠진 스타일과 패키지 검사
npx @thewrong/ui init                # AGENTS.md에 에이전트 지침 추가
npx @thewrong/ui theme --accent "#ffd54a"   # 강조색 하나로 테마 CSS 만들기
```

## 테마 · 토큰

강조색 하나면 버튼, 선택, 포커스, 옅은 배경과 그 위의 글자색이 라이트와 다크 모두 정해진다.

```bash
npx @thewrong/ui theme --accent "#ffd54a" --out theme.css   # styles.css 다음에 불러온다
```

완성된 테마 다섯 종(`carrot`, `harbor`, `ink`, `terminal`, `rpg`)은 CSS만 불러오면 된다.

```ts
import "@thewrong/ui/styles.css";
import "@thewrong/ui/themes/carrot.css"; // <html data-theme="carrot">
```

회색과 상태 색, 모서리, 글꼴, 움직임, 컴포넌트의 모양을 바꾸거나 새 variant와 아이콘을 넣으려면 `defineTheme`을 쓴다. 사용법은 [테마 만들기](docs/components/theme.md)에 있다.

- **층**: 프리미티브(`--p-*`, 원료 — 직접 쓰지 않는다) → 시맨틱(`--color-bg-surface`, `--radius-control-medium` 같은 역할). 변수명이 곧 Tailwind 유틸 이름이다(`bg-bg-surface`, `rounded-control-medium`).
- **다크**: 시맨틱 토큰은 조상 요소의 `.dark`를 따른다. Modal·Drawer·Tooltip·Popover·Select·DatePicker 등 body로 portal되는 컴포넌트에도 적용하고 `:root` 오버라이드와 함께 쓰려면 `<html>`에 붙인다. `<body>`에 붙여도 포털은 덮지만 `:root` 값이 body의 다크 선언보다 우선하지는 않는다. `styles.css`의 `dark:` 유틸도 `.dark`를 따르며 OS 설정은 따르지 않는다.
- **테마**: `styles.css`와 `tokens.css`에 포함된 `quiet`, `high-contrast`는 `data-theme`으로 선택하며 `.dark`와 조합할 수 있다. 페이지 전체의 테마는 `<html>`에 지정한다. 다른 테마나 모드를 화면의 한 부분에만 쓸 때는 `ThemeScope`로 감싼다. 테마 안에 다른 테마를 넣을 수 있고, 안에서 연 Modal·Menu·Select 목록에도 이어진다. 테마 안에 다른 테마를 넣거나 모드를 바꾸면 `:root`에 덮은 색은 그 안으로 이어지지 않는다.
- **오버라이드**: 시맨틱 변수를 덮는다. 아래 예시는 별도 오버라이드 CSS에 두고 항상 `styles.css` 뒤에 로드하며, 다크 값은 `.dark` 블록에 따로 적는다. 테마 활성 시 테마의 다크 선언은 특이도(0,2,0)가 `.dark`(0,1,0)보다 높으므로, 테마 위에서 다크 값을 바꾸려면 배치에 맞는 같은 테마 선택자로 재선언한다.
- **구형 브라우저**: Chrome 111 미만, Safari 16.2 미만, Firefox 113 미만은 `color-mix`를 지원하지 않아 배포 CSS의 `high-contrast` 보조 버튼 상태·입력 지우기 링에 기본 테마 폴백 색이 적용된다(avocado와 같은 구조). `--color-icon-button-primary-active`에는 정적 폴백이 없으므로 지원 브라우저를 쓰거나 명시적 색을 덮어쓴다.
- **그림자**: `shadow-control` 등 그림자 유틸의 값은 `--shadow-control-src` 같은 `--shadow-*-src` 변수를 덮어 조절한다.

```css
:root {
  --color-bg-page: #fafaf9;
}
.dark {
  --color-bg-surface: #0b1220;
}
```

- **내 Tailwind에서 토큰 유틸 쓰기** (Tailwind v4):

```css
@import "tailwindcss";
@import "@thewrong/ui/tokens.css"; /* bg-bg-surface, rounded-control-medium, z-floating … 생성 */
@custom-variant dark (&:where(.dark, .dark *)); /* 소비자 dark:도 .dark를 따르게 할 때 */
```

`tokens.css`를 컴파일한 소비자 CSS와 `styles.css`를 함께 쓸 수 있다. 별도 사용자 오버라이드 CSS는 둘 다 로드한 뒤에 둔다.

`tokens.css`는 소비자의 variant를 강제하지 않으므로 `@custom-variant dark`를 포함하지 않는다. 위 선언이 없으면 소비자 Tailwind의 기본 `dark:`는 `prefers-color-scheme`을 따른다.

## 개발

```bash
npm run dev        # Storybook (:6006) — 상태와 테마 확인
npm run dev:site   # 소개 사이트 (:5180) — 전체 목록, 예제와 코드, 스타일 편집기
npm run build      # 라이브러리 빌드 (dist/)
npm run build:site # 소개 사이트 빌드 (site-dist/)
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
npm run docs       # llms.txt와 docs/components 생성
npm run test:unit  # Node와 실제 Chromium 상호작용 테스트
```

`test:unit`의 상호작용 테스트는 기존 Playwright와 설치된 Chromium을 사용한다. 브라우저가 없으면 `npx playwright install chromium`으로 설치한다.

`QA_BROWSER=firefox npm run test:browser`처럼 다른 엔진으로도 돌린다(`firefox`, `webkit`). PR에서는 세 엔진이 모두 돈다. `scripts/qa/accessibility.test.mjs`가 모든 예제를 테마마다 axe로 검사하고, 고대비 모드에서 켜진 상태와 포커스가 보이는지 본다.

`llms.txt`, `docs/components/`, `docs/manifest.json`은 생성물이다. 컴포넌트를 추가하거나 props를 바꾸면 폴더의 `guide.md`와 JSDoc을 고치고 `npm run docs`를 실행한다. 소스와 다르면 `test:unit`이 실패한다.

`guide.md`는 첫머리에 `title`, `category`(폼·오버레이·날짜·데이터·레이아웃·표시·내비게이션·유틸), `summary`를 적고, 본문에는 언제 쓰는지와 주의할 점만 적는다. props 표와 필요한 패키지는 코드에서 자동으로 뽑는다.

예제는 `src/components/<이름>/examples/`에 한 번만 적고 스토리북과 소개 사이트가 함께 쓴다. 제목과 화면에 나오는 글은 영어로 적는다. `basic.tsx`는 전체 목록에도 나오므로 짧게 둔다. 상태를 모두 펼치는 검증용 화면은 스토리에 직접 적는다. 소개 사이트의 문서는 `docs/`를 그대로 보여 준다.

## License

MIT
