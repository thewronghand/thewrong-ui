---
title: 테마 만들기
category: 유틸
summary: 기준 색 몇 개로 테마 CSS를 만들고 컴포넌트 모양, variant, 아이콘까지 바꾸기
---

완성된 테마를 그대로 쓰려면 CSS만 불러온다. `carrot`, `harbor`, `ink`, `terminal`, `rpg`, `paper`, `jelly`, `dither`, `riso`, `gum`, `synth`, `akira`, `resol`이 있다.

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

`jelly`는 무광 연분홍 젤리 모양이고, 누르거나 고르면 출렁이며 방울이 튄다. 방울의 양은 [튀는 방울](#튀는-방울)에서 바꾼다. Pretendard로 보이게 만들었다. `pretendard`를 설치하고 글꼴 CSS를 함께 불러온다. 생략하면 기기의 고딕 글꼴로 보인다.

```ts
import "@thewrong/ui/themes/jelly-fonts.css"; // npm i pretendard
import "@thewrong/ui/themes/jelly.css";
```

`dither`는 가지색의 각진 모양이다. 채우는 것과 띄우는 것은 4px 칸이 하나씩 켜지며 나타나고, 버튼을 누르면 손끝에서 물결이 번진다. 글꼴은 `jelly`처럼 Pretendard다.

```ts
import "@thewrong/ui/themes/dither-fonts.css"; // npm i pretendard
import "@thewrong/ui/themes/dither.css";
```

`riso`는 파랑과 분홍 잉크로 찍은 리소그래프 인쇄물 모양이다. 두 잉크가 따로 움직이다가 겹치면 보라가 되고, 짙고 옅음은 망점의 크기로 나타난다. 커서 둘레에 점이 돋고, 버튼을 누르면 그 자리에서 번진다. 글꼴은 `jelly`처럼 Pretendard다. 망점은 Safari에서 27.3부터 보인다. 그보다 낮으면 점 없이 같은 색과 모양이다.

```ts
import "@thewrong/ui/themes/riso-fonts.css"; // npm i pretendard
import "@thewrong/ui/themes/riso.css";
```

`gum`은 종이색 바탕에 1px 검은 선과 분홍을 쓴 네오브루탈리즘 모양이다. 평소에는 납작하고, 누를 것에 커서를 올리면 왼쪽 위로 4px 떠오르며 그림자가 생긴다. 고른 것은 분홍이다. 영문은 Schibsted Grotesk, 한글은 Wanted Sans로 보이게 만들었다. 두 글꼴을 설치하고 글꼴 CSS를 함께 불러온다. 생략하면 기기의 고딕 글꼴로 보인다.

```ts
import "@thewrong/ui/themes/gum-fonts.css"; // npm i @fontsource-variable/schibsted-grotesk wanted-sans
import "@thewrong/ui/themes/gum.css";
```

`synth`는 노을을 가로살로 끊어 그린 신스웨이브 모양이다. 다크는 밤, 라이트는 새벽이다. 버튼은 하늘이 보이는 창이라 커서를 올리면 시간이 조금 흐르고, 누르면 하루가 지나간다. 고른 칸에는 해가 뜨고, 창은 가로살이 굵어지며 열린다. 포커스는 노을에 없는 청록이다. 제목은 Black Han Sans를 기울인 Synth Display(함께 들어 있다), 나머지는 Pretendard로 보인다. 생략하면 둘 다 기기의 고딕 글꼴로 보인다.

```ts
import "@thewrong/ui/themes/synth-fonts.css"; // npm i pretendard
import "@thewrong/ui/themes/synth.css";
```

`akira`는 바탕과 잉크, 두 색만 쓴다. 다크는 검정에 분홍, 라이트는 흰 종이에 짙은 분홍이다. 누르고 고르고 채우고 여닫는 움직임은 모두 길이가 다른 가로줄(꼬리빛)을 앞세우고, 불러오는 동안에는 노이즈가 제자리에서 지지직거린다. 상태는 색이 아니라 채운 정도로 가른다. 성공은 꽉 채우고, 오류는 빗금, 주의는 가로줄, 안내는 빈칸이며, 끈 것은 점선이다. 영문은 넓은 Archivo, 한글 제목은 함께 든 넓은 고딕, 본문은 Pretendard로 보이게 만들었다. 두 글꼴을 설치하고 글꼴 CSS를 함께 불러온다. 생략하면 기기의 고딕 글꼴로 보인다.

```ts
import "@thewrong/ui/themes/akira-fonts.css"; // npm i @fontsource-variable/archivo pretendard
import "@thewrong/ui/themes/akira.css";
```

`resol`은 해상도가 테마다. 가만히 있을 때는 각진 무채색이고, 열리거나 차오르거나 눌린 순간에만 굵은 점이 되었다가 잘게 쪼개지며 또렷해진다. 굵을 때만 다크는 빨강, 초록, 파랑, 라이트는 청록, 자홍, 노랑이 보인다. 커서를 올리거나 키보드로 초점을 옮기면 네 귀퉁이에 손잡이가 달린 틀이 그 요소로 날아간다. 글꼴은 Pretendard다. 생략하면 기기의 고딕 글꼴로 보인다.

```ts
import "@thewrong/ui/themes/resol-fonts.css"; // npm i pretendard
import "@thewrong/ui/themes/resol.css";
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
| `css` | `components`로 적을 수 없는 것만 적는 CSS. [직접 쓰는 CSS](#직접-쓰는-css) |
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

`jelly`의 막대는 스크롤하면 늘어나며 방울이 떨어지고, 멈추면 출렁인다. 막대가 늘어날 자리로 스크롤바의 폭을 `--scrollbar-size`보다 4px 넓게 잡는다. 다음에서는 모양만 같고 움직이지 않는다.

- 움직임을 줄인 화면.
- 막대가 60px보다 짧을 때. 늘어날 자리가 없는 낮은 상자(높이 100px 아래)가 그렇다. `Textarea`는 방울을 작게 그려 글 쓰는 자리의 높이 72px(기본 크기로 네 줄)부터 움직이고, `resize`를 켜면 손잡이가 막대의 자리를 차지해 86px부터 움직인다. Safari에서는 막대의 최소 길이를 상자에 맞춰 정할 수 없어, 내용이 상자보다 많이 긴 경우에도 멈춰 있다.
- 바로 안쪽 자식이 100개를 넘는 상자와, 그런 부모 바로 안에 있는 상자. 스크롤할 때마다 자식의 스타일이 다시 계산되기 때문이다. 줄을 요소 하나로 감싸 넣으면 움직인다.
- 한 부모 안에 나란한 스크롤 영역의 셋째부터, 스크롤 영역 바로 안에 넣은 것 가운데 둘째부터. 부모가 자리를 재는데 이름이 둘뿐이기 때문이다. 하나씩 요소로 감싸면 움직인다.
- 스크롤 영역에 앱이 적은 `transition`이, 바로 바깥 요소에 앱이 적은 `animation`이 있을 때. 앱의 것이 이긴다. 그것을 다른 요소로 옮기면 움직인다.

막대는 스크롤 영역(`ui-scrollbar`)에 전환을, 바로 바깥 요소에 끝나지 않는 애니메이션을 건다. 그 요소에서 앱이 다음을 쓰면 확인한다.

- `getAnimations()`의 `finished`를 모두 기다리면 끝나지 않는다. `animation.timeline === document.timeline && Number.isFinite(animation.effect?.getComputedTiming().endTime)`으로 끝나는 것만 거른다. `Popover`, `Select`처럼 라이브러리가 닫는 창은 바꿀 것이 없다.
- 스크롤 영역이 생기고 스크롤하고 사라질 때 `--jelly-*`의 `transition*` 이벤트와 `jelly-*`의 `animationstart`, `animationcancel`이 난다. `propertyName`과 `animationName`을 보고 앱의 것만 다룬다.
- `transition-property`나 `animation-name`을 낱개 속성으로 여덟 개 넘게 적으면 아홉째부터 막대의 곡선과 타임라인이 붙는다. `transition`과 `animation`으로 적는다.
- `@thewrong/ui/styles.css`는 앱의 `@layer`보다 먼저 불러온다. 막대의 규칙은 가장 낮은 `theme` 레이어에 있어, 앱의 레이어가 먼저 선언되면 앱의 것을 이긴다.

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

### 테마가 움직임에 쓸 수 있는 값

컴포넌트가 지금 상태를 CSS 변수와 `data-*`로 적어 둔다. 테마는 `var()`로 읽거나 조건으로 고른다. 쓰지 않으면 아무것도 바뀌지 않는다.

`--glide-*`와 `gliding`은 화면을 재야 알 수 있고 목록이 길면 무거워서, `tokens`에 `"--motion-track": "1"`을 적은 테마에서만 붙는다.

| 이름표 | 값 | 뜻 |
|---|---|---|
| `segmented-control` `tabs-list` `menu` `select-list` | `--glide-start` `--glide-end` | 고른 칸이나 짚은 항목의 시작과 끝(px). 앞의 둘은 왼쪽부터, 뒤의 둘은 위부터 잰다 |
| | `--glide-direction` | 마지막으로 옮겨 간 방향. 오른쪽이나 아래면 1, 왼쪽이나 위면 -1 |
| | `--glide-on` | 고르거나 짚은 것이 있으면 1, 없으면 0. 없어도 마지막 자리는 남는다 |
| | `gliding` | 자리를 잡은 뒤부터 붙는다. 전환은 여기에 적어야 처음 나타날 때 0에서 날아오지 않는다 |
| `slider` | `--slider-value` | 0~1 |
| `range-slider` | `--range-start` `--range-end` | 0~1 |
| | `dragging` | 포인터로 손잡이를 잡은 동안 |
| `progress` | `--progress-value` | 0~1. 진행률을 모르면 없다 |
| `level-meter` | `--level-value` `--segment-count` | 0~1, 칸의 개수. `--level-value`는 자주 바뀌어 안쪽 요소에 물려주지 않는다. 칸에서 쓰려면 `level-meter`에서 테마의 변수에 옮겨 적는다 |
| `level-meter-segment` | `--segment-index` `tone` | 0부터 세는 순서, 켜지지 않아도 붙는 구간(`normal` `warning` `danger`) |
| `rating` | `--rating-value` | 보이는 점수. 마우스로 가리킨 점수를 포함한다. `--level-value`처럼 물려주지 않는다 |
| `rating-star` | `--rating-index` | 0부터 세는 순서. 색을 채운 부분은 `rating-star-fill`이다 |
| 테마가 고른 요소 | `--pointer-x` `--pointer-y` | 커서의 자리(px). 떠난 뒤에는 마지막 자리로 남는다. 아래 "커서를 따르는 움직임"을 본다 |
| | `--press-x` `--press-y` | 마지막에 누른 자리(px). 키보드로 누르면 가운데다 |
| | `data-press` | 누를 때마다 `a`와 `b`가 번갈아 붙는다. `components`에는 적을 수 없어 `css`에 `[data-ui="button"][data-press="a"]:theme`처럼 적는다. 둘에 이름만 다른 애니메이션을 걸면 짧게 눌러도 끝까지 다시 돈다 |
| `split-pane-handle` | `--split-pane-size` | 칸의 지금 크기(px) |
| `menu` `select-panel` `popover` `tooltip` `picker-panel` `suggestion-panel` `search-box-panel` | `side` | 실제로 뜬 쪽(`top` `right` `bottom` `left`). 여는 `animation`은 이 쪽이 정해진 뒤에 시작한다 |
| `menu` `select-panel` `popover` `tooltip` `picker-panel` | `closing` | 닫히는 동안. 여기에 `animation`을 적으면 끝날 때까지 남고, 적지 않은 `select-panel`, `tooltip`, `picker-panel`은 바로 사라진다. 같은 속성을 움직이는 것을 여럿 적으면 나중에 끝나는 것을 뒤에 적는다 |
| `modal` `drawer` `bottom-sheet` `modal-sub-view` `command-palette` `app-shell-navigation` `action-toast`와 각각의 백드롭 | `closing` | 닫히는 동안. 여기에 `animation`을 적으면 끝날 때까지 남는다. `base`에만 적으면 원래의 닫는 움직임까지 덮어 바로 사라진다. `drawer`, `bottom-sheet`, `modal-sub-view`, `modal-sub-view-backdrop`은 컴포넌트의 움직임도 함께 돌아 그것이 끝날 때까지 남고, 더 짧은 `animation`은 끝난 모습에 머문다. 같은 속성을 움직이는 것을 여럿 적으면 나중에 끝나는 것을 뒤에 적는다. `action-toast`는 닫은 지 1초가 되면 움직임이 남아 있어도 사라진다 |
| `toast` | `closing` | 닫히는 동안. 움직임의 길이와 상관없이 닫은 지 1초 뒤에 지워진다. `animation`은 1초 안에 끝내고 `forwards`를 함께 적는다 |
| `picker-grid` | `turn` | 달이나 해를 넘겨 새로 그린 격자에만 붙는다. 다음 달이나 해로 넘겼으면 `next`, 이전으로 넘겼으면 `previous`. 창을 열 때와 앞뒤 달의 날을 눌러 넘어갈 때는 없다. 넘길 때마다 `picker-row`가 모두 새로 들어온다 |
| `picker-grid` | `picked` | 지금 보이는 격자에서 날이나 달을 고른 뒤에 붙고, 달이나 해를 넘기면 떨어진다. 넘길 때는 띠도 새로 그려지므로, 띠가 차는 움직임을 여기에 적지 않으면 넘길 때마다 다시 찬다 |
| `picker-day` `picker-month`와 각각의 `-band` | `start` `end` | 시작과 끝이 모두 정해진 기간의 두 끝. 하루나 한 달짜리면 칸에 둘 다 붙고 띠는 없다 |
| `picker-day-band` `picker-month-band` | `--band-index` `--band-count` | 화면에 보이는 기간에서 0부터 세는 순서와, 보이는 날이나 달의 수(1 이상). 1월부터 12월까지 골라도 11월과 12월이 보이면 11월의 첫 칸이 0이다. 줄이 바뀌고 나란한 다음 달이나 해로 가도 이어서 센다. 두 달을 나란히 보이면 겹치는 앞뒤 달의 날에는 같은 순서가 붙는다 |
| `picker-month` | `--picker-month-inner` `--picker-month-cell` | 배경은 안쪽의 `picker-month-marker`와 `picker-month-band`가 칠한다. 둘을 적지 않고 칸에 배경, 그림자, 테두리, `::before`처럼 글자와 모서리 말고 다른 것을 적은 테마에서는 `defineTheme`이 이 변수로 둘을 비우고 칸이 칠하게 한다. 새 테마는 칸이 아니라 표시와 띠에 적는다 |
| `chat-message` `chip` `file-input-item` | `new` | 쓰는 동안 새로 들어온 것. 여기에 유한한 `animation`을 적으면 끝날 때까지 붙어 있다. 처음 그릴 때부터 있던 것에는 붙지 않는다. `chip`은 `TagInput` 안에서만 붙는다. 태그나 파일이 수백 개면 붙지 않는다 |
| `select-panel` `popover` `tooltip` | `--opener-x` `--opener-y` | 패널 안에서 잰, 연 버튼의 가운데(px). `transform-origin`에 쓰면 버튼에서 자라난다 |
| `bottom-sheet` | `--sheet-pull` | 손잡이로 끌어 내린 거리(px). 놓으면 돌아가는 동안 줄어 0이 된다 |

사용자가 움직임 줄이기를 켜면 `gliding`이 붙은 요소, `select-panel`, `tooltip`에서는 그 요소와 `::before`, `::after`의 `animation`과 `transition`이 꺼진다. 표시는 바로 옮겨 간다. `closing`에 적은 움직임은 기다리지 않고 바로 사라진다. `toast`만 1초 동안 남으므로, `::before`나 안쪽에 넣은 움직임은 테마가 끈다. 다른 자리에 넣은 움직임은 `@keyframes`를 `@media (prefers-reduced-motion: no-preference)` 안에 적어 막는다. `transition`은 `css` 칸의 `@media (prefers-reduced-motion: reduce)` 안에 `transition: none`을 적어 끈다.

고른 탭의 밑줄이 옆으로 미끄러지게 하려면 이렇게 적는다.

```js
defineTheme({
  name: "acme",
  tokens: { "--motion-track": "1" },
  components: {
    "tabs-list": {
      base: {
        "::after": {
          content: '""',
          position: "absolute",
          bottom: "0",
          left: "var(--glide-start)",
          width: "calc(var(--glide-end) - var(--glide-start))",
          height: "2px",
          background: "var(--color-primary)",
        },
      },
      gliding: { "::after": { transition: "left 240ms, width 240ms" } },
    },
    "select-panel": { closing: { animation: "ui-fade-out 150ms forwards" } },
  },
});
```

달을 넘기면 넘긴 쪽에서 줄이 밀려 들어오고, 기간을 고르면 띠가 보이는 첫날부터 끝나는 날까지 한 줄로 이어서 차게 하려면 이렇게 적는다. 달을 넘기거나 창을 다시 열면 이미 찬 채로 보인다. 양 끝의 띠는 반 칸이라 시간도 반만 준다.

```js
defineTheme({
  name: "acme",
  components: {
    "picker-row": { base: { animation: "row-in 200ms ease-out" } },
  },
  css: `
    [data-ui="picker-grid"][data-turn="next"]:theme { --from: 24px; }
    [data-ui="picker-grid"][data-turn="previous"]:theme { --from: -24px; }
    /* 기간이 길어도 480ms 안에 끝까지 찬다. */
    [data-ui="picker-grid"][data-picked]:theme [data-ui="picker-day-band"] {
      --step: calc(480ms / var(--band-count));
      transform-origin: left;
      animation: band-in var(--step) linear max(0s, (var(--band-index) - 0.5) * var(--step)) backwards;
    }
    [data-ui="picker-grid"][data-picked]:theme [data-ui="picker-day-band"]:is([data-start], [data-end]) { animation-duration: calc(var(--step) / 2); }
    @media (prefers-reduced-motion: no-preference) {
      @keyframes row-in { from { opacity: 0; translate: var(--from, 0) 0; } }
      @keyframes band-in { from { scale: 0 1; } }
    }
  `,
});
```

날짜 창(`picker-panel`)은 `transform`으로 자리를 잡는다. 창의 `animation`에는 `opacity`와 `translate`를 쓴다. `transform`을 적으면 자리를 잃고, `scale`을 적으면 옮긴 거리까지 줄어 다른 곳에서 날아온다. 크기를 바꾸려면 `transform: scale()`에 `animationComposition: "add"`를 함께 적는다.

### 커서를 따르는 움직임

커서 둘레에 무늬가 돋거나 누른 자리에서 번지는 움직임은 받을 요소를 테마가 고른다. `--motion-track`을 켜고, 이름표에 `--track-pointer: 1`을 적는다. 이름표가 겹쳐 있으면 가장 안쪽의 고른 요소 하나에만 적는다.

```js
defineTheme({
  name: "acme",
  tokens: { "--motion-track": "1" },
  components: {
    "menu-item": {
      base: {
        "--track-pointer": "1",
        ":hover": { background: "radial-gradient(60px at var(--pointer-x) var(--pointer-y), var(--color-bg-muted), transparent)" },
      },
    },
  },
});
```

`--pointer-x`와 `--pointer-y`는 커서를 따라 계속 바뀌어 안쪽으로 물려주지 않는다. `::before`나 `::after`에서 읽으려면 그 안에 `--pointer-x: inherit; --pointer-y: inherit;`을 적는다.

### `jelly`의 말풍선 색

`jelly`의 보낸 말풍선과 토스트는 툴팁의 색을 함께 쓴다. `jelly`를 이어받아 `accent`를 바꾸면 밝은 화면에서는 따라 바뀐다. 안에 넣은 글이 묻히지 않도록 짙은 강조색은 밝히고 선명한 강조색은 옅게 한다. 어두운 화면의 짙은 분홍은 고정값이다. 어두운 화면까지 바꾸려면 `"--color-bg-tooltip": ["var(--jelly-speech, var(--color-primary))", "#23485a"]`처럼 짝으로 적는다. 밝은 화면에 `var(--color-primary)`처럼 다른 색을 적으면 그 색을 그대로 칠하고, 글자색은 `--color-fg-on-primary`가 된다. 이때 안에 넣은 목록이나 옅은 글은 묻힐 수 있다. `neutral`을 바꾸면 셋 다 새 회색 바탕에 흰 글자가 된다.

### `dither`의 스크롤 막대

`.ui-scrollbar`를 붙인 곳은 스크롤하면 세로 막대의 지나온 쪽 끝이 옅어졌다가 따라 찬다. 다음에서는 막대가 네모로만 있다.

- 움직임을 줄인 화면.
- 바로 안쪽 자식이 40개를 넘는 상자와, 그런 부모 바로 안에 있는 상자. 스크롤할 때마다 자식의 스타일이 다시 계산되기 때문이다. 줄을 요소 하나로 감싸 넣으면 움직인다.
- 한 부모 안에 나란한 스크롤 영역의 셋째부터, 스크롤 영역 바로 안에 넣은 것 가운데 둘째부터. 부모가 자리를 재는데 이름이 둘뿐이기 때문이다. 하나씩 요소로 감싸면 움직인다.
- 스크롤 영역에 앱이 적은 `transition`이, 바로 바깥 요소에 앱이 적은 `animation`이 있을 때. 앱의 것이 이긴다. 그것을 다른 요소로 옮기면 움직인다.

막대는 스크롤 영역에 전환을, 바로 바깥 요소에 끝나지 않는 애니메이션을 건다. 앱이 그 요소에서 확인할 것은 [`jelly`의 막대](#스크롤바)와 같고, 이름은 `--dither-*`와 `dither-*`다.

### `dither`의 펼친 내용

펼쳐 둔 `Accordion`과 `Collapsible`의 내용, 차트는 숨긴 탭에서 돌아오는 것처럼 화면에 다시 나타날 때마다 칸으로 켜진다.

### `dither`의 그림자

떠 있는 창의 그림자는 면과 함께 칸으로 켜진다. Safari는 상자 밖을 마스크로 그리지 못해, 면이 다 켜진 뒤에 그림자가 나타난다.

### `dither`에 남는 색

`dither`를 이어받아 `accent`를 바꾸면 채움, 고른 것, 도는 고리가 따라 바뀐다. 그림에 든 색은 가지색으로 남는다. 버튼의 얼룩과 누를 때의 물결, 입력칸의 밑줄이 그어질 때 지나가는 앞머리, 올렸을 때의 옅은 면이다. 라이트의 그림자에도 옅게 남는데, 이것은 `tokens`의 `--shadow-overlay-src`로 바꿀 수 있다.

### `riso`의 스크롤 막대

`.ui-scrollbar`를 붙인 곳은 스크롤하면 세로 막대의 가는 쪽 끝에 분홍이, 지나온 쪽 끝에 파랑이 드러났다가 다시 겹친다. 막대가 그대로 있는 곳과 앱의 CSS가 이기는 조건은 위의 `dither`와 같다.

### `riso`에 남는 색

`riso`를 이어받아 `accent`를 바꾸면 파랑 판과, 그 위에 분홍이 겹친 색이 함께 바뀐다. 분홍 판은 그대로다. 그림에 든 색도 그대로 남는다. 분홍 망점, 떠 있는 창 밑의 파란 망점 그림자, 창이 열릴 때의 종이색 점, 불러오는 동안 덮는 점이다. 강조색이 어중간하게 밝으면 토스트, 툴팁, 보낸 말풍선에서는 글이 읽히도록 강조색을 라이트에서 어둡게, 다크에서 밝게 고쳐 쓴다.

### `riso`에서 커서를 올린 카드의 상태 글자

누르는 `Card`, 줄, `FileInput`에 커서를 올리면 글과 아이콘이 점 위에서 읽히는 색으로 바뀐다. `StatusText`, `Stat`의 변화량, `Alert`의 아이콘처럼 상태의 색을 가진 것은 색이 곧 뜻이라 그대로 두므로, 점과 겹치는 동안 덜 보인다. 올린 채로도 꼭 읽혀야 하면 색 면이 있는 `Badge`를 쓴다.

### `gum`에 남는 색

`gum`을 이어받아 `accent`를 바꾸면 고른 것, 채움, 모달의 그림자가 따라 바뀐다. 검은 선과 그림자, 큰 주 버튼 뒤에 펼쳐지는 노랑과 빨강, 스피너의 노랑과 청록, 아바타와 빈 화면 아이콘의 노랑은 그대로 남는다. 강조색이 짙으면 글이나 다른 컴포넌트를 담는 고른 면(목록의 고른 줄, 보낸 말풍선 등)은 검은 글이 읽히도록 밝혀서 쓴다.

### `synth`의 스크롤 막대

`.ui-scrollbar`를 붙인 곳은 스크롤하면 세로 막대에 노을색이 켜지고, 지나온 쪽 끝이 가로살로 갈라졌다가 다시 찬다. 바로 안쪽 자식이 60개를 넘으면 움직이지 않는다. 그 밖에 막대가 그대로 있는 곳과 앱의 CSS가 이기는 조건은 위의 `dither`와 같다.

### `synth`에 남는 색

`synth`를 이어받아 `accent`를 바꾸면 고른 글자와 옅은 강조 면, 채운 배지처럼 `--color-primary`로 칠하는 면이 따라 바뀐다. 노을과 해의 그림은 그대로다. 주 버튼, 체크와 스위치, 고른 날짜, 막대, 스피너, 계열이 하나인 막대 차트, 보낸 말풍선, 창 둘레의 네온이 여기에 든다.

### `akira`의 브라우저별 차이

`.ui-scrollbar`를 붙인 곳은 스크롤하면 지나온 쪽 끝이 꼬리빛으로 풀렸다가 따라붙는다. 자식이 60개를 넘는 곳과, 스크롤을 CSS 애니메이션으로 잇지 못하는 브라우저에서는 움직이지 않는 네모다. 앱의 CSS가 이기는 조건은 위의 `dither`와 같다. Firefox에서는 버튼과 칩의 글자가 지나가는 빛을 따라 조금씩 뒤집히지 않고 한 번에 바뀐다.

### `akira`에 남는 색

`akira`를 이어받아 `accent`를 바꾸면 잉크가 모두 따라 바뀐다. 꼬리빛은 그림이라 분홍으로 남고, 끈 것의 점선과 옅은 선도 분홍을 섞은 색으로 남는다. 옅은 색은 `tokens`의 `--color-fg-disabled`, `--color-border-subtle` 등으로 바꿀 수 있다. `--color-info`, `--color-chart-1`, `--color-fg-accent`처럼 강조색에서 만들어지는 토큰은 직접 적어도 잉크나 바탕의 색을 따른다. 바탕은 `--color-bg-surface`를 따른다.

### `resol`의 틀

나는 틀은 `body::after`, 모달의 틀은 `html::after`에 그린다. 앱이 이 자리를 쓰면 틀이 보이지 않는다. 테마를 `<html>`이나 `<body>`에 걸었을 때만 있고, `ThemeScope`로 화면의 일부만 감싸거나 브라우저가 CSS 앵커를 모르면 요소가 제 테두리를 두르고 초점은 라이브러리의 링이 알린다. 터치 화면에서는 입력칸에 초점이 갔을 때만 나온다. Chromium 밖에서는 날지 않고 곧바로 옮겨 앉는다.

- 요소의 제 테두리는 틀의 선과 같은 자리에 겹쳐 있다. 커서와 초점이 다른 요소에 있으면 틀은 커서를 따르고, 초점은 제 테두리로 남는다. 틀은 페이지의 색으로 그리므로, 보낸 말풍선과 토스트, 페이지와 모드가 다른 `ThemeScope` 안에서는 제 테두리만 두른다.
- 틀은 화면 맨 위에 그린다. 스크롤 영역의 가장자리에 걸친 요소에서는 틀이 영역 밖으로 나와 보인다.

### `resol`의 넘기는 장

`Carousel`의 장은 화면에 들어온 만큼 점이 되었다가 또렷해진다. 오른쪽에서 왼쪽으로 쓰는 화면(`dir="rtl"`)에서는 브라우저가 장의 자리를 거꾸로 재어 멈춘 장이 뭉개지므로, 장은 그대로 넘어가고 아래의 표시 막대만 움직인다.

### `resol`의 스크롤 막대

`.ui-scrollbar`를 붙인 곳은 막대가 지나온 길에 점이 남았다가 막대 쪽으로 사라진다. 바로 안쪽 자식이 40개를 넘으면 움직이지 않는다. 그 밖에 막대가 그대로 있는 곳과 앱의 CSS가 이기는 조건은 위의 `dither`와 같다.

### `resol`에 남는 색

`resol`을 이어받아 `accent`를 바꾸면 고른 글자와 옅은 강조 면처럼 `--color-primary`로 칠하는 면이 따라 바뀐다. 주 버튼, 체크와 스위치, 고른 날짜, 막대, 틀, 굵은 점의 색은 그대로다.

### 튀는 방울

`jelly`에서 튀는 방울의 양은 `--splash-drops`로 바꾼다. 0이면 튀지 않고, 1이면 조금, 2면 많이 튄다. 다른 테마의 기본값은 0이다.

```css
:root { --splash-drops: 0; }
```

화면의 한 부분만 바꾸려면 `ThemeScope`의 `style`에 이 변수를 적는다. Tailwind 클래스로 적으면 테마가 이긴다.

메뉴, 선택 목록, 팝오버, 대화상자, 시트, 토스트는 넘친 것을 자르므로, 값이 0보다 크면 이름표 `splash`를 패널 뒤에 같은 크기로 한 번 그린다. 직접 만드는 테마는 여기에 가상 요소와 끝이 있는 `animation`을 적는다. 애니메이션이 모두 끝나면 요소가 사라진다. 움직임 줄이기에서는 그리지 않는다.

## 직접 쓰는 CSS

`components`로 적을 수 없을 때만 `css`에 적는다. `@keyframes`, `@property`, 브라우저가 그리는 부품(`::-moz-range-track`), 옆 요소의 상태를 읽는 선택자(`:checked ~`)가 그렇다.

```js
defineTheme({
  name: "acme",
  components: { button: { ":active": { animation: "acme-press 300ms" } } },
  css: `
    @keyframes acme-press { 40% { scale: 0.96; } }
    [data-ui="slider"]:theme::-moz-range-progress { background: var(--color-primary); }
  `,
});
```

- 선택자마다 `:theme`을 이름표 바로 뒤에 붙인다. 그 테마가 적용된 요소로 바뀌며, 다른 테마의 `ThemeScope` 안에는 걸리지 않는다. 빠진 선택자가 있으면 오류가 난다.
- `[라이트, 다크]` 쌍은 쓸 수 없다. 두 모드에서 다른 값은 `tokens`나 `components`에 적고 `var()`로 읽는다.
- `extends`로 이어받으면 받은 CSS 뒤에 새로 적은 CSS가 붙는다.
- `@keyframes`와 `@property`의 이름은 앱 전체가 함께 쓰므로 테마 이름을 앞에 붙인다.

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
