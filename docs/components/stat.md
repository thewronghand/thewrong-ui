<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Stat

숫자 하나와 이전 기간과의 차이.

```tsx
import { Stat } from "@thewrong/ui/stat";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 방향(`trend`)과 색(`changeColor`)은 따로다. 비용이나 이탈률처럼 늘면 나쁜 값은 `changeColor="error"`를 준다.
- `value`는 다듬은 글자로 준다. 천 단위 구분은 호출부가 한다.
- 여러 개는 `Grid`와 `Card`로 늘어놓는다.

## Stat

숫자 하나와 그 변화를 보이는 지표. 대시보드에서 `Card`나 `Grid`와 함께 쓴다.

```tsx
<Stat label="이번 달 매출" value="1,284" unit="만원" change="12%" trend="up" description="지난달 대비" />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `label` (필수) | `ReactNode` |  | 지표 이름. |
| `value` (필수) | `ReactNode` |  | 값. 자릿수 구분 같은 형식은 호출부에서 맞춰 넘긴다. |
| `unit` | `ReactNode` |  | 값 뒤 단위. |
| `change` | `ReactNode` |  | 변화량 글자. 예: "12%". |
| `trend` | `"up" \| "down" \| "flat"` | `"flat"` | 변화 방향. 화살표와 기본 색을 정한다. |
| `changeColor` | `"neutral" \| "primary" \| "success" \| "warning" \| "error" \| "info"` | `up은 success, down은 error` | 변화량의 색. 이탈률처럼 내려가야 좋은 지표는 직접 정한다. |
| `description` | `ReactNode` |  | 비교 기준 같은 보조 설명. 예: "지난달 대비". |
| `icon` | `ReactNode` |  | 이름 옆 아이콘. |
| `size` | `"small" \| "medium" \| "large"` | `"medium"` |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `stat` | `size:small \| medium \| large` |
| `stat-label` |  |
| `stat-value` |  |
| `stat-change` | `color:neutral \| primary \| success \| warning \| error \| info` |
