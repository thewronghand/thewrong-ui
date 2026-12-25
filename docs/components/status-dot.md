<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# StatusDot

상태를 나타내는 색 점.

```tsx
import { StatusDot } from "@thewrong/ui/status-dot";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 색만으로는 뜻이 전해지지 않는다. 글자를 넣거나 `aria-label`을 준다.
- "저장됨", "연결 끊김"처럼 바뀌면 읽혀야 하는 글에는 `StatusText`를 쓴다.
- 글자를 상자에 담아 강조하려면 `Badge`를 쓴다.

## StatusDot

온라인·처리 중·실패 같은 상태를 색 점으로 보인다.

```tsx
<StatusDot color="success">연결됨</StatusDot>
<StatusDot color="error" aria-label="오프라인" />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `color` | `"neutral" \| "primary" \| "success" \| "warning" \| "error" \| "info"` | `"neutral"` |  |
| `size` | `"mini" \| "small" \| "medium"` | `"small"` |  |
| `isPulsing` | `boolean` | `false` | 지금 진행 중임을 물결로 알린다. 움직임 감소 설정에서는 멈춘다. |
| `children` | `ReactNode` |  | 점 옆 글자. 색만으로는 뜻이 전달되지 않으므로 글자나 `aria-label` 중 하나를 꼭 준다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `status-dot` | `color:neutral \| primary \| success \| warning \| error \| info`, `size:mini \| small \| medium` |
| `status-dot-mark` | `color:neutral \| primary \| success \| warning \| error \| info` |
