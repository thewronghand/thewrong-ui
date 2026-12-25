<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# StatusText

저장됨, 연결 끊김 같은 한 줄 상태 글.

```tsx
import { StatusText } from "@thewrong/ui/status-text";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 버튼 옆이나 패널 아래에서 진행과 결과를 한 줄로 알린다.
- 입력칸 하나의 오류에는 `FieldMessage`, 제목이나 버튼이 붙는 안내에는 `Alert`, 이름 옆의 상태 점에는 `StatusDot`을 쓴다.
- 요소를 지우지 말고 `children`만 비운다. 스크린리더는 이미 있던 자리의 글이 바뀔 때 가장 잘 읽는다.
- `error`와 `warning`은 나타나는 즉시 읽힌다. 나머지는 하던 말이 끝난 뒤에 읽힌다.
- 남은 시간이나 백분율처럼 계속 바뀌는 글에는 `role="none"`을 준다.
- 나타나고 사라질 때 아래 내용이 밀리면 `AnimatedHeight`로 감싸거나 자리의 높이를 정해 둔다.

## StatusText

방금 한 일의 결과나 진행을 알리는 한 줄. "저장됨", "연결 끊김", "목록을 불러오는 중…" 같은 글에 쓴다.

- **지우지 말고 비운다.** 알릴 것이 없으면 `children`만 비운다. 스크린리더는 이미 있던 자리의 글이 바뀔 때 가장 잘 읽는다.
- `error`와 `warning`은 하던 말을 끊고 바로 읽고(`role="alert"`), 나머지는 기다렸다 읽는다(`role="status"`).
- 숫자처럼 계속 바뀌는 글에는 `role="none"`을 준다. 바뀔 때마다 읽으면 다른 것을 들을 수 없다.
- 좁은 자리에서 한 줄을 지키려면 안에 `TruncatedText`를 넣는다. 그러지 않으면 줄을 바꾼다.
  표의 셀과 `List` 안에서는 줄이 바뀌지 않고 잘리므로 꼭 넣는다.

```tsx
<StatusText color="success">저장됨</StatusText>
<StatusText loading={isSaving} color="error">{isSaving ? "저장하는 중…" : errorMessage}</StatusText>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `color` | `"neutral" \| "success" \| "warning" \| "error" \| "info"` | `"neutral"` | 상태의 뜻. `neutral`은 아이콘 없는 흐린 글자다. |
| `size` | `"mini" \| "small"` | `"small"` | mini 12px, small 14px. |
| `loading` | `boolean` | `false` | 진행 중임을 도는 표시로 알린다. 그동안 `color`와 `icon`은 쓰지 않고 `neutral`로 그린다. |
| `icon` | `ReactNode` |  | 기본 아이콘을 바꾼다. `null`이면 숨긴다. `terminal` 테마에서는 `[ OK ]` 같은 글자가 아이콘을 대신하며 `null`이어도 남는다. |
| `children` | `ReactNode` |  | 상태를 알리는 짧은 글. 비우면 자리만 남고 아무것도 보이지 않는다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `status-text` | `color:neutral \| success \| warning \| error \| info`, `size:mini \| small` |
| `status-text-icon` | `color:neutral \| success \| warning \| error \| info` |
| `status-text-message` | `color:neutral \| success \| warning \| error \| info` |
