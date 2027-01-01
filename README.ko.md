<div align="center">
  <img src="https://raw.githubusercontent.com/thewronghand/thewrong-ui/main/logo.png" alt="" height="72" />
  <h1>thewrong-ui</h1>
  <p><strong>What could possibly go wrong?</strong></p>
  <p>앱을 터미널로 바꿀 수 있는 React 컴포넌트 90여 개. 옛날 RPG로도 됩니다.</p>
  <p>
    <a href="https://thewronghand.github.io/thewrong-ui/">데모</a> ·
    <a href="#설치">설치</a> ·
    <a href="#테마">테마</a> ·
    <a href="https://github.com/thewronghand/thewrong-ui/blob/main/README.md">English</a>
  </p>
  <img src="https://raw.githubusercontent.com/thewronghand/thewrong-ui/main/.github/demo.gif" alt="밝고 평범한 배포 화면에서 Terminal 스위치를 켜자 같은 화면이 호박색 글자 화면으로 바뀐다. 금요일인데도 배포 버튼을 누른다." width="880" />
</div>

컴포넌트도 마크업도 그대로입니다. 나머지는 테마가 합니다.

```diff
- <html>
+ <html class="dark" data-theme="terminal">
```

## 설치

```bash
npm install @thewrong/ui
```

```tsx
import "@thewrong/ui/styles.css"; // 앱 진입점에서 한 번만
import { Button } from "@thewrong/ui/button";

export default function App() {
  return <Button onClick={() => alert("배포했습니다.")}>배포하기</Button>;
}
```

React 18 이상이 필요합니다. 스타일은 CSS 파일 하나에 모두 컴파일되어 있어 Tailwind는 없어도 됩니다.

셋 중 하나쯤은 패키지를 더 설치해야 합니다. 대부분 한두 개입니다. `Modal`에는 `motion`이 필요합니다. `Table`은 욕심이 많아 일곱 개가 필요합니다. 빠뜨린 것은 이 명령이 알려 줍니다.

```bash
npx @thewrong/ui doctor
```

`@thewrong/ui/button`처럼 컴포넌트별 경로에서 가져오세요. `@thewrong/ui`에서도 가져올 수 있지만, 그러면 선택 패키지를 모두 설치해야 합니다.

## 테마

![같은 배포 화면을 여섯 테마로 그린 모습: default, carrot, harbor, ink, rpg, terminal](https://raw.githubusercontent.com/thewronghand/thewrong-ui/main/.github/themes.png)

테마는 색만 바꾸지 않습니다. `terminal`은 버튼을 대괄호로 감싸고, 아이콘을 도트로 그리고, 드로어를 뚝뚝 끊어 움직입니다. `rpg`는 고른 메뉴 앞에 ▶를 붙입니다. `paper`는 고른 칸에 색연필로 동그라미를 치고, 다크에서는 칠판이 됩니다. `jelly`는 누르면 출렁이고 방울이 조금 튑니다. `dither`는 채우는 것과 띄우는 것을 모두 4px 칸으로 켜고, 버튼을 누르면 손끝에서 물결이 번집니다. `riso`는 파랑과 분홍 잉크로 찍은 인쇄물 모양입니다. 커서 둘레에 망점이 돋고, 두 잉크가 겹치면 보라가 됩니다. `gum`은 검은 선에 분홍을 쓴 네오브루탈리즘입니다. 누를 것은 커서를 올리면 그림자를 남기고 떠올랐다가, 누르면 바닥에 붙습니다. `synth`는 노을을 가로살로 끊어 그린 신스웨이브입니다. 버튼은 하늘이 보이는 창이고, 누르면 그 안에서 하루가 지나갑니다. `akira`는 바탕에 잉크 한 색만 씁니다. 차오르는 것은 모두 밤길의 꼬리빛처럼 길이가 다른 줄을 앞세우고, 불러오는 동안에는 노이즈가 지지직거립니다. 상태는 색 대신 채운 정도로 가릅니다. `resol`은 해상도가 테마입니다. 평소에는 각진 흑백이고, 열리고 채워지고 눌리는 순간에만 굵은 색 점으로 흩어졌다가 또렷해집니다.

`styles.css` 다음에 테마를 불러오고 `<html>`에 이름을 적습니다. 테마마다 라이트와 다크가 있고, `class="dark"`를 붙이면 다크가 됩니다.

```ts
import "@thewrong/ui/styles.css";
import "@thewrong/ui/themes/terminal.css";
```

`terminal`, `rpg`, `paper`, `jelly`, `dither`, `riso`, `gum`, `synth`, `akira`, `resol`은 전용 글꼴로 볼 때 가장 좋습니다. 글꼴은 따로 설치합니다.

| 테마 | 설치 | 불러오기 |
|---|---|---|
| `terminal` | `npm install @fontsource/d2coding` | `@thewrong/ui/themes/terminal-fonts.css` |
| `rpg` | `npm install @kfonts/neodgm` | `@thewrong/ui/themes/rpg-fonts.css` |
| `paper` | `npm install @fontsource-variable/noto-serif-kr @fontsource/nanum-pen-script` | `@thewrong/ui/themes/paper-fonts.css` |
| `jelly` | `npm install pretendard` | `@thewrong/ui/themes/jelly-fonts.css` |
| `dither` | `npm install pretendard` | `@thewrong/ui/themes/dither-fonts.css` |
| `riso` | `npm install pretendard` | `@thewrong/ui/themes/riso-fonts.css` |
| `gum` | `npm install @fontsource-variable/schibsted-grotesk wanted-sans` | `@thewrong/ui/themes/gum-fonts.css` |
| `synth` | `npm install pretendard` | `@thewrong/ui/themes/synth-fonts.css` |
| `akira` | `npm install @fontsource-variable/archivo pretendard` | `@thewrong/ui/themes/akira-fonts.css` |
| `resol` | `npm install pretendard` | `@thewrong/ui/themes/resol-fonts.css` |

`jelly`의 방울이 거슬리면 `:root`에 `--splash-drops: 0`을 적습니다. 기본은 `1`이고, `2`면 많이 튑니다.

### 직접 만들기

강조색 하나면 됩니다. hover, 포커스, 옅은 배경과 그 위의 글자색이 라이트와 다크 모두 정해집니다.

```bash
npx @thewrong/ui theme --accent "#0f766e" --out theme.css
```

모양, 글꼴, 움직임, 아이콘이나 컴포넌트 하나하나를 바꾸려면 `defineTheme`을 씁니다. [스타일 편집기](https://thewronghand.github.io/thewrong-ui/#editor)에서 만지면 그 코드가 나옵니다. 자세한 것은 [테마 만들기](https://github.com/thewronghand/thewrong-ui/blob/main/docs/components/theme.md)와 [스타일과 테마](https://github.com/thewronghand/thewrong-ui/blob/main/docs/theming.md)에 있습니다. 토큰을 직접 덮거나 내 Tailwind에서 쓰는 방법도 거기 있습니다.

## 들어 있는 것

- **폼**: Button, Input, Select, Autocomplete, Checkbox, Switch, Slider, TagInput, FileInput 등
- **날짜**: DateInput, DatePicker, MonthRangePicker, TimePicker
- **오버레이**: Modal, Drawer, BottomSheet, Popover, Menu, CommandPalette, Toast, ConfirmDialog 등
- **데이터**: Table, List, TreeView, SearchBox, Chat 등
- **레이아웃과 내비게이션**: AppShell, Card, SplitPane, SideNav, Tabs, Stepper 등
- **표시**: Badge, Progress, Skeleton, Timeline, CodeBlock, CodeDiff, Carousel, 차트(막대·선·원) 등

전부 [데모 사이트](https://thewronghand.github.io/thewrong-ui/)에서 볼 수 있고 코드를 복사할 수 있습니다.

키보드로 조작할 수 있고 Windows 고대비 모드에서도 보입니다. Next.js 서버 컴포넌트에서 바로 가져올 수 있습니다. `onClick`처럼 함수 props를 넘기는 파일에는 직접 `"use client"`를 붙입니다.

## 쓰기 전에

혼자 사이드 프로젝트에 쓰려고 만들기 시작했고 지금도 그렇습니다. 마음껏 쓰셔도 됩니다. 다만 먼저 알아 두면 좋은 것이 있습니다.

- **내장 문구의 기본값은 영어입니다.** 달력의 요일, 표의 페이지 줄, 빈 목록 안내, 스크린리더가 읽는 이름 등이 그렇습니다. 한국어로 바꾸려면 앱을 `LocaleProvider`로 감쌉니다.

  ```tsx
  import { LocaleProvider, ko } from "@thewrong/ui/locale-provider";

  <LocaleProvider messages={ko}>
    <App />
  </LocaleProvider>
  ```

- **0.x입니다.** 마이너 버전에서도 바뀌는 것이 있습니다. 앱에서 고칠 것은 [변경 기록](https://github.com/thewronghand/thewrong-ui/blob/main/CHANGELOG.md)에 적습니다.
- **타입 선언은 ESM용입니다.** `moduleResolution`은 `"bundler"`나 `"nodenext"`를 쓰세요. CJS의 `require`는 실행만 지원합니다.

문제가 생기면 [이슈](https://github.com/thewronghand/thewrong-ui/issues)로 알려 주세요.

## 문서

문서가 패키지에 들어 있어 설치한 버전과 항상 맞습니다.

```bash
npx @thewrong/ui docs                # 목록
npx @thewrong/ui docs Button Modal   # 사용법과 props
npx @thewrong/ui init                # AGENTS.md에 코딩 에이전트용 지침 추가
```

GitHub에서도 읽을 수 있습니다: [이름 규칙](https://github.com/thewronghand/thewrong-ui/blob/main/docs/conventions.md) · [컴포넌트 고르기](https://github.com/thewronghand/thewrong-ui/blob/main/docs/choosing.md) · [화면 구성](https://github.com/thewronghand/thewrong-ui/blob/main/docs/patterns.md) · [컴포넌트별 문서](https://github.com/thewronghand/thewrong-ui/tree/main/docs/components) · [llms.txt](https://github.com/thewronghand/thewrong-ui/blob/main/llms.txt)

## 개발

```bash
npm install
npm run check:static # 타입, 린트, 토큰, 문서
npm run test:changed # 바뀐 파일에 걸린 테스트만
npm run check      # 위 검사와 테스트 전체. PR을 열 때와 초안을 풀 때 GitHub도 나눠 돌린다
npm run dev        # Storybook (:6006) — 상태와 테마 확인
npm run dev:site   # 소개 사이트 (:5180) — 전체 목록, 예제와 코드, 스타일 편집기
npm run build      # 라이브러리 빌드 (dist/)
npm run build:site # 소개 사이트 빌드 (site-dist/)
npm run typecheck  # tsc --noEmit
npm run lint       # eslint
npm run docs       # llms.txt와 docs/components 생성
npm run test:unit  # Node와 실제 Chromium 상호작용 테스트
npm run looks      # main과 모양이 달라진 곳을 전후 사진으로 보기 (looks/)
```

`test:unit`의 상호작용 테스트는 기존 Playwright와 설치된 Chromium을 사용한다. 브라우저가 없으면 `npx playwright install chromium`으로 설치한다.

`QA_BROWSER=firefox npm run test:browser`처럼 다른 엔진으로도 돌린다(`firefox`, `webkit`). PR에서는 세 엔진이 모두 돈다. `npm run test:stories`는 스토리를 모두 그려 보고, `npm run test:react-18`은 여닫기, 선택, 표의 테스트를 React 18로 돌린다. 둘 다 PR에서도 돈다. `scripts/qa/accessibility.test.mjs`가 모든 예제를 테마마다 axe로 검사하고, 고대비 모드에서 켜진 상태와 포커스가 보이는지 본다.

`npm run looks`는 소개 사이트의 전체 목록과 카드를 테마마다 찍어 main에서 갈라진 곳과 칸마다 비교하고, 모달과 메뉴처럼 눌러야 나오는 것도 열어서 비교한다. 바뀐 곳이 있으면 `looks/looks.html`에 전후 사진이 나온다. `npm run looks -- <커밋> --theme rpg,terminal`처럼 기준과 테마를 고를 수 있다. PR에서도 돌아 바뀐 곳을 댓글로 알린다. 모양이 바뀐 것은 실패가 아니므로 일부러 바꾼 것인지 직접 확인한다. 새 컴포넌트는 `basic.tsx`만 있으면 저절로 들어온다. 마우스를 올리거나 포커스한 모양과 좁은 화면은 보지 않는다.

`llms.txt`, `docs/components/`, `docs/manifest.json`은 생성물이다. 컴포넌트를 추가하거나 props를 바꾸면 폴더의 `guide.md`와 JSDoc을 고치고 `npm run docs`를 실행한다. 소스와 다르면 `test:unit`이 실패한다.

`guide.md`는 첫머리에 `title`, `category`(폼·오버레이·날짜·데이터·레이아웃·표시·내비게이션·유틸), `summary`를 적고, 본문에는 언제 쓰는지와 주의할 점만 적는다. props 표와 필요한 패키지는 코드에서 자동으로 뽑는다.

예제는 `src/components/<이름>/examples/`에 한 번만 적고 스토리북과 소개 사이트가 함께 쓴다. 제목과 화면에 나오는 글은 영어로 적는다. `basic.tsx`는 전체 목록에도 나오므로 짧게 둔다. 상태를 모두 펼치는 검증용 화면은 스토리에 직접 적는다. 소개 사이트의 문서는 `docs/`를 그대로 보여 준다.

## 라이선스

[MIT](https://github.com/thewronghand/thewrong-ui/blob/main/LICENSE). `paper` 테마에 함께 담은 글꼴 Paper Myeongjo는 [SIL Open Font License 1.1](https://github.com/thewronghand/thewrong-ui/blob/main/src/themes/fonts/paper/OFL.txt)을 따릅니다.
