<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Badge

상태나 분류를 나타내는 작은 표시.

```tsx
import { Badge } from "@thewrong/ui/badge";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 눈에 띄어야 하는 상태에만 단다. 모든 행에 "정상"을 달지 않고, 기간이나 개수는 글자로 적는다.
- 상태 색은 `color`로 고른다.

## Badge

상태·분류를 나타내는 작은 표시. 상태 색은 `color`(success·warning·error·info 등)로 고른다.
누를 수 없는 표시용이다. 누르는 칩이 필요하면 `Button`이나 `UnstyledButton`을 쓴다.

```tsx
<Badge color="success">지급 완료</Badge>
<Badge color="warning" variant="weak" size="small">검토 중</Badge>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  | Badge의 내용 |
| `as` (필수) | `"div"` |  | `as` prop을 통해 Badge의 태그를 변경할 수 있어요. |
| `size` | `"xsmall" \| "small" \| "medium" \| "large"` | `"medium"` | Badge의 크기 |
| `variant` | `"fill" \| "weak"` | `"fill"` | Badge의 스타일 (모양) |
| `color` | `"primary" \| "secondary" \| "success" \| "error" \| "warning" \| "info" \| "neutral"` | `"neutral"` | Badge의 색상 |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `badge` | `variant:fill \| weak`, `color:primary \| secondary \| success \| error \| warning \| info \| neutral`, `size:xsmall \| small \| medium \| large` |
