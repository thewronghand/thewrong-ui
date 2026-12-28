<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Progress

0~100 진행률 막대.

```tsx
import { Progress } from "@thewrong/ui/progress";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 값은 0~1이 아니라 0~100이다. 끝을 모르면 `value`를 생략한다.

## Progress

Progress — 결정형 또는 불확정 진행률 바 원자.

`value`는 0~100 스케일이다. 서버 계약이 0~1(비율)을 내려주는 도메인이
있더라도 이 컴포넌트에는 항상 0~100으로 변환해 넘긴다 — 컴포넌트가
스케일을 추측하지 않는다.

접근성: `role="progressbar"`를 유지한다. 결정형은 값과 범위를 알리고,
불확정형은 값과 범위를 생략한다. 움직임 감소 설정에서는 정적으로 표시한다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` | `number` |  | 진행률. **0~100 스케일이다(0~1 아님)** — 소비처는 백분율 값을 그대로 넘긴다. 생략하면 불확정 진행 상태를 표시한다. |
| `size` | `"small" \| "medium"` | `"medium"` | 트랙 높이. |
| `aria-label` | `string` |  | 접근성 이름. 시각적 라벨이 이미 화면에 있으면 소비처에서 함께 넘긴다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `progress` | `size:small \| medium`, `resumed:a \| b`, `indeterminate`, `offscreen` |
| `progress-bar` |  |
