<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Stack

한 방향으로 늘어놓고 간격 주기.

```tsx
import { Stack } from "@thewrong/ui/stack";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 자식 사이 간격은 자식의 margin 대신 `gap`으로 준다.
- `direction="responsive"`는 좁은 화면에서 세로, 넓은 화면에서 가로다.
- 같은 폭의 칸이면 `Grid`를 쓴다.

## Stack

자식을 한 줄로 늘어놓고 간격을 준다. Tailwind 없이 `styles.css`만 쓰는 앱에서 배치를 맡는다.

```tsx
<Stack direction="row" gap="small" justify="between">
  <Heading level={2}>주문</Heading>
  <Button>새 주문</Button>
</Stack>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `direction` | `"row" \| "column" \| "responsive"` | `"column"` | `responsive`는 모바일(640px 미만)에서 세로, 그 위에서 가로다. |
| `gap` | `"none" \| "xsmall" \| "small" \| "medium" \| "large" \| "xlarge"` | `"medium"` | 자식 사이 간격. 0·4·8·16·24·32px. |
| `align` | `"start" \| "center" \| "end" \| "stretch" \| "baseline"` | `column은 stretch, 그 밖은 center` | 교차축 정렬. |
| `justify` | `"start" \| "center" \| "end" \| "between"` | `"start"` | 주축 정렬. |
| `wrap` | `"nowrap" \| "wrap"` | `"nowrap"` | 넘치면 다음 줄로 넘긴다. |
| `as` | `"div" \| "section" \| "header" \| "footer" \| "main" \| "nav" \| "aside" \| "ul" \| "ol" \| "li" \| "fieldset"` | `"div"` | 그릴 요소. 목록·내비게이션처럼 의미가 있을 때 바꾼다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `stack` | `direction:row \| column \| responsive`, `gap:none \| xsmall \| small \| medium \| large \| xlarge` |
