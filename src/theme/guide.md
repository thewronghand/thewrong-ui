---
title: 테마 만들기
category: 유틸
summary: 기준 색 몇 개로 테마 CSS를 만들고 컴포넌트 모양, variant, 아이콘까지 바꾸기
---

완성된 테마를 그대로 쓰려면 CSS만 불러온다. `carrot`, `harbor`, `ink`, `terminal`, `rpg`, `paper`가 있다.

```ts
import "@thewrong/ui/styles.css";
import "@thewrong/ui/themes/carrot.css"; // <html data-theme="carrot">
```

`terminal`은 D2Coding 글꼴로 보이게 만들었다. `@fontsource/d2coding`을 설치하고 글꼴 CSS를 함께 불러온다. 생략하면 기기의 고정폭 글꼴로 보인다.

```ts
import "@thewrong/ui/themes/terminal-fonts.css"; // npm i @fontsource/d2coding
import "@thewrong/ui/themes/terminal.css";
```

글꼴 파일이 나뉘어 있지 않아 굵기마다 약 1.7MB를 받는다.

`rpg`는 옛날 RPG의 메뉴창 모양이고, 한글과 영문이 모두 있는 도트 글꼴 Neo둥근모로 보이게 만들었다. `@kfonts/neodgm`을 설치하고 글꼴 CSS를 함께 불러온다.

```ts
import "@thewrong/ui/themes/rpg-fonts.css"; // npm i @kfonts/neodgm
import "@thewrong/ui/themes/rpg.css";
```

Neo둥근모는 16px의 배수에서만 도트가 화면의 점과 맞는다. `rpg`의 글자 크기 토큰은 모두 16px이나 32px이므로 앱에서 직접 정하는 크기도 여기에 맞춘다. 좁은 칸에 넣는 아바타의 이름과 `InfoTooltip`의 물음표처럼 이보다 작은 글자도 몇 군데 있다. 굵은 글꼴은 없다.

`paper`는 갱지에 인쇄한 시험지와 관공서 서식 모양이고, 다크는 칠판이다. 본문은 Noto Serif KR의 외곽선을 거칠게 바꾼 Paper Myeongjo, 토스트와 인증번호 칸은 손글씨인 나눔손글씨 펜으로 보이게 만들었다. 두 글꼴을 설치하고 글꼴 CSS를 함께 불러온다. 생략하면 기기의 명조 글꼴로 보인다. Paper Myeongjo는 글꼴 CSS에 들어 있고, 여기에 없는 드문 한글과 한자는 Noto Serif KR로 보인다. 글꼴 파일은 화면에 나온 글자의 것만 나눠 받는다.

```ts
import "@thewrong/ui/themes/paper-fonts.css"; // npm i @fontsource-variable/noto-serif-kr @fontsource/nanum-pen-script
import "@thewrong/ui/themes/paper.css";
```

`carrot`의 주황 위 흰 글자는 대비가 2.9:1로 WCAG AA 기준(4.5:1)보다 낮다. 기기에서 높은 대비를 고르면 5:1을 넘는 짙은 주황으로 바뀐다. 항상 기준을 지켜야 하면 `extends: carrot`으로 이어받아 `accent`를 `#c24100`으로 적는다.

직접 만들 때는 테마 파일을 CSS로 바꾼다.

```js
// theme.mjs
import { defineTheme } from "@thewrong/ui/theme";

export default defineTheme({
  name: "acme",
  accent: "#0f766e",
  neutral: "#64748b",
  radius: "large",
  text: { base: 15 },
  components: {
    button: {
      base: { fontWeight: "700" },
      "variant:primary": { boxShadow: "0 3px 0 #134e4a", ":active": { transform: "translateY(2px)" } },
    },
  },
});
```

```bash
npx @thewrong/ui theme theme.mjs --out theme.css
npx @thewrong/ui theme --accent "#0f766e" --neutral "#64748b" --out theme.css   # 색만 바꿀 때
```

만든 `theme.css`를 `styles.css` 다음에 불러온다. `name`을 적었으면 `<html data-theme="acme">`로 켜고, 생략했으면 앱 전체의 기본 테마가 된다. 스토리북의 "테마 만들기" 편집기에서 값을 고르고 코드를 복사할 수 있다.

## 정할 수 있는 것

| 항목 | 값 |
|---|---|
| `accent` | 버튼, 선택, 포커스와 그 위의 글자색을 정하는 색 |
| `neutral` | 배경, 테두리, 글자의 회색을 물들이는 색 |
| `success` `warning` `error` `info` | 상태 색. 옅은 배경과 글자색을 함께 만든다 |
| `radius` | `none` `small` `medium` `large` `full` 또는 중간 크기 버튼의 반경(px) |
| `font` | 글꼴 하나, 또는 `{ body, display, control }` |
| `text` | `{ base, ratio }`. 본문 크기(px)와 제목이 커지는 비율. 비율이 1이면 제목도 본문과 같은 크기다 |
| `motion` | `none` `fast` `normal` `slow` 또는 시간에 곱하는 배율 |
| `tokens` | 토큰을 직접 바꾼다. 위의 항목보다 우선한다 |
| `components` | 컴포넌트의 모양 |
| `variants` | 새 variant |
| `icons` | 아이콘 그림 |
| `appIcons` | 앱이 `createIcon`으로 만든 아이콘의 그림 |
| `conditions` | 화면 폭, 입력 장치, 대비 설정에 따라 덮을 값 |
| `extends` | 이어받을 테마 |

- 색과 CSS 값은 하나면 두 모드에 함께 쓰고, 다르게 하려면 `[라이트, 다크]`로 적는다.
- 상태 색을 적지 않으면 기본 색을 쓴다. `neutral`을 적으면 물든 배경에 맞춰 옅은 배경과 글자색을 다시 만들고, 정보 색은 강조색과 헷갈리지 않도록 파랑이 된다.
- 이름이나 값이 틀리면 바로 오류가 난다. 직접 정한 색이 읽기 어려우면 CLI가 어느 짝인지 알려 준다.

## 컴포넌트 모양

- `components`의 이름과 조건은 각 컴포넌트 문서의 "테마로 바꿀 수 있는 자리"에 있다. 조건 두 개를 함께 걸 때는 `"variant:primary size:large"`처럼 띄어 쓴다.
- 상태는 `:hover`, `:active`, `:focus-visible`, `:focus-within`, `:checked`, `:disabled`를 쓴다. 비활성인 컨트롤에는 `:hover`와 `:active`를 적용하지 않는다.
- 앞뒤에 장식을 붙일 때는 `"::before": { content: '"["' }`처럼 적는다. 글자 장식은 스크린리더가 읽지 않는다.
- `components`에 적은 모양은 `className`의 Tailwind 유틸보다 우선한다. 화면 하나만 다르게 할 속성은 테마에 넣지 않는다.

### 슬라이더

`Slider`와 `RangeSlider`의 트랙과 손잡이는 이름표 대신 `--slider-*` 토큰으로 바꾼다. 브라우저가 그리는 부품이라 이름표를 붙일 수 없다.

```js
const slider = {
  "--slider-track-height": "8px",
  "--slider-track-radius": "2px",
  "--slider-track-filled": "var(--color-primary)",
  "--slider-thumb-width": "8px",
  "--slider-thumb-height": "20px",
  "--slider-thumb-radius": "2px",
};
defineTheme({ name: "acme", components: { slider: { base: slider }, "range-slider": { base: slider } } });
```

| 토큰 | 정하는 것 |
|---|---|
| `--slider-track-height` `--slider-track-radius` | 트랙의 높이와 모서리 |
| `--slider-track-filled` `--slider-track-rest` | 채운 부분과 남은 부분의 색 |
| `--slider-track-pattern` | 남은 부분에 까는 무늬(CSS `background`). `--slider-track-rest`를 `transparent`로 두어야 보인다 |
| `--slider-thumb-width` `--slider-thumb-height` `--slider-thumb-radius` | 손잡이의 크기와 모서리. 폭은 눈금과 툴팁 위치도 정하므로 px로 적는다 |
| `--slider-thumb-background` `--slider-thumb-border` | 손잡이의 색과 2px 테두리의 색 |
| `--slider-mark` `--slider-mark-height` | `snapPoints` 눈금의 색과 높이 |

비활성 색은 `slider`의 `":disabled"`와 `range-slider`의 `disabled`에 따로 적는다.

### 스크롤바

스크롤바도 `--scrollbar-*` 토큰으로 바꾼다. 라이브러리에서 스크롤이 생기는 자리에 모두 적용된다.

```js
defineTheme({
  name: "acme",
  tokens: { "--scrollbar-size": "10px", "--scrollbar-radius": "2px", "--scrollbar-thumb": ["#8a857c", "#ffb000"] },
});
```

| 토큰 | 정하는 것 |
|---|---|
| `--scrollbar-size` | 굵기. 기본 8px |
| `--scrollbar-radius` | 막대와 트랙의 모서리. 기본은 둥글다 |
| `--scrollbar-thumb` `--scrollbar-thumb-hover` | 막대의 색. hover를 적지 않으면 막대와 같은 색이다 |
| `--scrollbar-track` | 트랙의 색이나 무늬(CSS `background`). 기본은 투명하다 |

앱이 만든 스크롤 영역에는 `className="ui-scrollbar"`를 붙인다. 페이지 전체는 `<html class="ui-scrollbar">`로 적고, 스크롤바가 생기고 사라질 때 폭이 흔들리지 않게 `html { scrollbar-gutter: stable; }`을 함께 둔다. Firefox에서는 막대의 색만 따르고, 굵기는 브라우저의 얇은 스크롤바를 쓴다.

### 차트

`accent`나 `neutral`을 정하면 차트 색 6개도 함께 만든다. 첫 색은 강조색이고, 나머지는 색각 이상에서도 이웃한 색과 구분되고 바탕과 3:1을 넘는 것으로 고른다. 직접 정하려면 토큰에 적는다.

| 토큰 | 정하는 것 |
|---|---|
| `--color-chart-1` ~ `--color-chart-6` | 계열의 색. 순서대로 쓴다 |
| `--chart-line-width` | 선 굵기. 기본 2px |
| `--chart-dot` | 선과 원을 찍을 네모의 크기. 기본값 0이면 매끈하게 그린다 |

막대, 원의 조각, 범례의 무늬는 `chart-bar`, `chart-slice`, `chart-swatch`의 `background`에 적는다. 계열의 색은 `var(--chart-series)`로 읽는다.

### 끊어지는 움직임

자리를 옮기는 움직임은 `--motion-steps`에 적은 횟수로 끊는다. `Drawer`, `BottomSheet`, `ModalSubView`, 날짜 선택 시트, `Carousel`, 대화의 "맨 아래로", 표의 프리셋 표시와 컬럼 끌기가 따른다. `SplitPane`의 경계는 횟수와 상관없이 16px씩 끊어 끌린다. 한 칸에 50ms씩 머물고, 2 이상일 때만 끊는다. 컬럼 끌기는 횟수와 상관없이 세 번에 옮긴다.

끝없이 도는 움직임은 속도 곡선을 `steps()`로 적어 끊는다.

```js
defineTheme({
  name: "acme",
  motion: "none",
  tokens: { "--motion-steps": "6", "--ease-spin": "steps(8)", "--ease-pulse": "steps(2)" },
});
```

| 토큰 | 정하는 것 |
|---|---|
| `--motion-steps` | 자리를 옮기는 횟수. 기본값 0이면 `motion`을 따른다. `motion: "none"`과 함께 쓰면 나머지는 바로 바뀌고 이 자리만 끊어 움직인다 |
| `--ease-spin` | 도는 로딩 표시. `LoadingSpinner`, 버튼과 `Autocomplete`의 로딩, 토스트 |
| `--ease-pulse` | `Skeleton`, `TypingDots`, 선택 목록을 불러오는 점 |
| `--ease-ping` | `StatusDot`의 깜빡임 |
| `--ease-progress` | 끝을 모르는 `Progress` |

그 밖에 CSS로 움직이는 자리는 `animationTimingFunction: "steps(4)"`처럼 적는다. 사용자가 움직임 감소를 켜면 끊는 움직임도 멈춘다.

## 다른 테마 이어받기

```js
import { carrot } from "@thewrong/ui/themes";

export default defineTheme({ name: "acme", extends: carrot, accent: "#ff7a59" });
```

적은 것만 바뀐다. 이어받은 테마의 CSS를 따로 불러올 필요는 없다.

## variant 더하기

```js
defineTheme({
  name: "acme",
  variants: {
    button: { brand: { backgroundColor: "#4c1d95", color: "#ffffff", ":hover": { backgroundColor: "#5b21b6" } } },
  },
});
```

```tsx
<Button variant="brand">시작하기</Button>
```

- `button`, `icon-button`, `card`에는 `variant`를, `badge`, `alert`에는 `color`를 더한다.
- CLI가 `theme.css` 옆에 `theme-variants.d.ts`를 만든다. TypeScript가 읽는 폴더에 두면 더한 이름을 타입이 알아본다.
- 그 variant를 정하지 않은 테마에서는 기본 모양으로 보인다.

## 아이콘 바꾸기

```js
defineTheme({
  name: "acme",
  icons: { check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3"><path d="M5 13l4 4L19 7"/></svg>' },
});
```

컴포넌트가 스스로 그리는 아이콘과 `Icon`으로 그린 것이 바뀐다. 그림은 글자색 하나로 칠한다. 쓸 수 있는 이름은 `ICONS`로 내보낸다.

### 앱의 아이콘도 바꾸기

`ICONS`에 없는 아이콘은 앱에서 이름을 붙이고, 테마의 `appIcons`에 같은 이름으로 그림을 적는다. 그림이 없는 테마에서는 원래 아이콘이 보인다.

```tsx
// icons.ts
import { createIcon } from "@thewrong/ui/icon";
import { SkipBack as LucideSkipBack } from "lucide-react";

export const SkipBack = createIcon("skip-back", LucideSkipBack); // <SkipBack size={16} />
```

```js
// terminal-icons.mjs
import { defineTheme, pixelIcon } from "@thewrong/ui/theme";

export default defineTheme({
  name: "terminal",
  appIcons: {
    "skip-back": pixelIcon(`
      ............
      .##.......#.
      .##.....###.
      .##...#####.
      .##.#######.
      .##.#######.
      .##.#######.
      .##.#######.
      .##...#####.
      .##.....###.
      .##.......#.
      ............
    `),
  },
});
```

```bash
npx @thewrong/ui theme terminal-icons.mjs --out terminal-icons.css
```

완성된 테마에 더할 때는 위처럼 `name`을 그 테마와 같게 적고 `extends`는 적지 않는다. 만든 CSS에는 아이콘만 들어 있으므로 `themes/terminal.css`와 함께 불러온다. `pixelIcon` 대신 `<svg …>` 문자열을 적어도 된다.

## 화면과 입력에 따라 바꾸기

```js
defineTheme({
  name: "acme",
  text: { base: 15 },
  conditions: [
    { when: { pointer: "coarse" }, text: { base: 16 } },
    { when: { width: { below: 640 } }, components: { card: { base: { borderRadius: "0" } } } },
  ],
});
```

`when`에 여러 개를 적으면 모두 맞을 때만 적용한다. 여러 조건이 맞으면 뒤에 적은 것이 이긴다.

## 여러 테마 함께 쓰기

여러 테마 CSS를 함께 불러오고 `data-theme`으로 바꾼다. 화면의 한 부분만 다르게 하거나 테마 안에 다른 테마를 넣을 때는 `ThemeScope`를 쓴다.

만든 CSS만 앱에 들어간다. `@thewrong/ui/theme`은 화면에서 테마를 바로 만들어 보일 때만 앱에서 불러온다.
