<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# CopyableText

누르면 클립보드에 복사되는 글자.

```tsx
import { CopyableText } from "@thewrong/ui/copyable-text";
```

함께 설치할 패키지: `react-hot-toast`

## 언제 어떻게 쓰나

- 앱 루트에 `ToastProvider`가 있어야 복사 결과가 보인다.
- 클립보드는 HTTPS나 localhost에서만 동작한다.

## CopyableText

클립보드 복사 결과를 아이콘과 토스트로 알린다. 보안 컨텍스트와 clipboard 권한이 필요하며,
앱 루트에 ToastProvider를 둔다. 표시 텍스트가 복사 값과 다르면 children을 지정한다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` (필수) | `string` |  | 클립보드에 복사할 실제 값. |
| `children` | `ReactNode` |  | 화면에 렌더할 내용. 생략하면 `value`를 그대로 보여준다. 값과 표시 텍스트가 다른 소비처(예: 코드 + 부가 라벨)를 위한 옵션. |
| `label` | `string` |  | 토스트·aria-label에 쓰는 항목 이름(예: "코드"). 생략하면 일반 문구를 쓴다. packages는 도메인 단어를 소유하지 않으므로 호출부가 넘긴 문자열을 그대로 쓴다. |
| `className` | `string` |  | 바깥 요소에 병합하는 클래스. |
| `iconOnly` | `boolean` | `false` | 값 옆이 아닌 폼 컨트롤의 trailing slot에 놓을 때 아이콘만 표시한다. |
| `feedbackDurationMs` | `number` |  | 복사 성공 상태(아이콘 전환)를 유지하는 시간(ms). 기본 1500. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `copyable-text` | `copied` |
