<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Alert

화면에 계속 남는 안내.

```tsx
import { Alert } from "@thewrong/ui/alert";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 버튼 옆에 놓는 한 줄이면 `StatusText`를 쓴다.
- 방금 한 동작의 결과를 잠깐 알리면 `toast`, 지우거나 버리기 전에 확인을 받아야 하면 `useConfirm`을 쓴다.
- `error`와 `warning`은 나타나는 즉시 읽힌다. 처음부터 화면에 있는 안내에는 `color="info"`나 `"neutral"`을 쓴다.

## Alert

페이지 안에 계속 남는 안내. 점검 공지, 폼 제출 실패, 권한 부족처럼 읽고 나서 행동해야 하는 내용에 쓴다.

- 잠깐 알리고 사라지면 `Toast`, 잃는 것이 있는 확인은 `useConfirm`, 그 밖의 짧은 질문은 `ActionToast`, 입력칸 하나의 오류는 `FieldMessage`를 쓴다.
- `error`·`warning`은 `role="alert"`, 나머지는 `role="status"`다. 처음부터 화면에 있는 안내는 읽어 주지 않으며,
  나중에 나타날 때 읽는다. 읽을 필요가 없으면 `role="note"`로 바꾼다.

```tsx
<Alert color="error" title="저장하지 못했습니다" actions={<Button size="small">다시 시도</Button>}>
  네트워크 연결을 확인해 주세요.
</Alert>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `color` | `"neutral" \| "success" \| "warning" \| "error" \| "info"` | `"info"` |  |
| `title` | `ReactNode` |  | 굵은 첫 줄. |
| `children` | `ReactNode` |  | 본문. |
| `icon` | `ReactNode` |  | 기본 아이콘을 바꾼다. `null`이면 숨긴다. |
| `actions` | `ReactNode` |  | 본문 아래 버튼들. |
| `onClose` | `() => void` |  | 지정하면 닫기 버튼을 보인다. 숨기는 일은 호출부가 한다. |
| `closeLabel` | `string` | `"Close"` |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `alert` | `color:neutral \| success \| warning \| error \| info` |
| `alert-icon` |  |
| `alert-title` |  |
| `alert-body` |  |
| `alert-actions` |  |
| `alert-close` |  |
