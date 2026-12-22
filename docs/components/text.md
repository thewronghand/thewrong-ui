<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Text와 Heading

정해진 단계의 글자 크기와 색.

```tsx
import { Text, Heading } from "@thewrong/ui/text";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 제목 단계(`level`)는 문서 구조로, 크기(`size`)는 모양으로 따로 고른다. 크게 보이려고 `level`을 바꾸지 않는다.
- 숫자가 자주 바뀌거나 세로로 줄을 맞추면 `hasTabularNumbers`를 켠다.
- 화면의 가장 큰 제목은 `PageTitle`을 쓴다.

## Text

본문 글자. 크기와 색을 토큰 안에서만 고른다. 제목은 `Heading`을 쓴다.

```tsx
<Text size="small" color="muted" maxLines={2}>{product.summary}</Text>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `as` | `"p" \| "span" \| "div" \| "label" \| "strong" \| "em" \| "small" \| "time" \| "figcaption"` | `"p"` | 문단은 p, 문장 안은 span, 라벨은 label. |
| `size` | `"mini" \| "small" \| "medium" \| "large"` | `"medium"` | mini 12px, small 14px, medium 16px, large 18px. |
| `weight` | `"regular" \| "medium" \| "semibold" \| "bold"` | `"regular"` |  |
| `hasTabularNumbers` | `boolean` | `false` | 숫자의 폭을 맞춘다. 세로로 늘어놓은 금액·시각에 쓴다. |
| `htmlFor` | `string` |  | `as="label"`일 때 연결할 입력의 id. |
| `dateTime` | `string` |  | `as="time"`일 때 기계가 읽는 시각. |
| `color` | `"default" \| "muted" \| "subtle" \| "accent" \| "success" \| "warning" \| "error" \| "inherit"` | `"default"` |  |
| `align` | `"start" \| "center" \| "end"` | `상속` |  |
| `maxLines` | `2 \| 3 \| 4 \| 1` |  | 이 줄 수를 넘으면 말줄임한다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## Heading

제목. 크기가 마음에 들지 않는다고 level을 건너뛰지 말고 `size`를 바꾼다.

```tsx
<Heading level={1} size="medium">주문 관리</Heading>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `level` (필수) | `HeadingLevel` |  | 문서 구조상의 단계(h1~h6). 보이는 크기와 별개다. |
| `size` | `"mini" \| "small" \| "medium" \| "large" \| "xlarge"` | `level이 정한다(1은 xlarge, 5 이상은 mini)` | mini 16px, small 18px, medium 20px, large 24px, xlarge 30px. |
| `color` | `"default" \| "muted" \| "subtle" \| "accent" \| "success" \| "warning" \| "error" \| "inherit"` | `"default"` |  |
| `align` | `"start" \| "center" \| "end"` | `상속` |  |
| `maxLines` | `2 \| 3 \| 4 \| 1` |  | 이 줄 수를 넘으면 말줄임한다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `text` | `size:mini \| small \| medium \| large`, `color:default \| muted \| subtle \| accent \| success \| warning \| error \| inherit`, `weight:regular \| medium \| semibold \| bold` |
| `heading` | `size:mini \| small \| medium \| large \| xlarge`, `color:default \| muted \| subtle \| accent \| success \| warning \| error \| inherit`, `level:1 \| 2 \| 3 \| 4 \| 5 \| 6` |

## 타입

### HeadingLevel

```ts
type HeadingLevel = 2 | 3 | 4 | 5 | 6 | 1
```
