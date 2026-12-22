---
title: 테마 만들기
category: 유틸
summary: 기준 색 몇 개로 테마 CSS를 만들고 컴포넌트 모양, variant, 아이콘까지 바꾸기
---

완성된 테마를 그대로 쓰려면 CSS만 불러온다. `honey`, `carrot`, `moss`, `ink`, `blossom`, `harbor`, `terminal`이 있다.

```ts
import "@thewrong/ui/styles.css";
import "@thewrong/ui/themes/honey.css"; // <html data-theme="honey">
```

제목이나 본문에 전용 글꼴을 쓰는 테마는 글꼴 CSS가 따로 있다. 글꼴 패키지를 설치하고 함께 불러온다. 생략하면 기기의 글꼴로 보인다.

| 테마 | 글꼴 CSS | 설치할 패키지 |
|---|---|---|
| `honey` | `themes/honey-fonts.css` | `@fontsource/jua` |
| `moss` | `themes/moss-fonts.css` | `@fontsource-variable/hahmlet` |
| `blossom` | `themes/blossom-fonts.css` | `@fontsource/gowun-batang` |
| `terminal` | `themes/terminal-fonts.css` | `@fontsource/d2coding` |

```ts
import "@thewrong/ui/themes/terminal-fonts.css"; // npm i @fontsource/d2coding
import "@thewrong/ui/themes/terminal.css";
```

`@fontsource/d2coding`은 글꼴 파일이 나뉘어 있지 않아 굵기마다 약 1.7MB를 받는다.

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
| `text` | `{ base, ratio }`. 본문 크기(px)와 제목이 커지는 비율 |
| `motion` | `none` `fast` `normal` `slow` 또는 시간에 곱하는 배율 |
| `tokens` | 토큰을 직접 바꾼다. 위의 항목보다 우선한다 |
| `components` | 컴포넌트의 모양 |
| `variants` | 새 variant |
| `icons` | 아이콘 그림 |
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

## 다른 테마 이어받기

```js
import { honey } from "@thewrong/ui/themes";

export default defineTheme({ name: "acme", extends: honey, accent: "#ff7a59" });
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

컴포넌트가 스스로 그리는 아이콘만 바뀐다. 앱이 `icon`으로 넘긴 것은 그대로다. 그림은 글자색 하나로 칠한다. 쓸 수 있는 이름은 `ICONS`로 내보낸다.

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
