<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# LoadingSpinner

영역을 채우는 로딩 표시와 작은 스피너.

```tsx
import { LoadingSpinner, InlineSpinner, Spinner } from "@thewrong/ui/loading-spinner";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 화면이나 카드 전체를 불러올 때는 `LoadingSpinner`, 목록 끝의 더 불러오기에는 `InlineSpinner`, 아이콘만 필요하면 `Spinner`를 쓴다.
- 빈 폼처럼 이미 그려 둔 내용 위를 덮으려면 `LoadingOverlay`를 쓴다.
- 자리 모양이 정해져 있으면 `Skeleton`을 쓴다. 버튼에는 `loading`을 쓴다.

## LoadingSpinner

영역 중앙에 스피너 + 메시지를 표시하는 로딩 표시. 데이터 페칭 중 컨테이너에 채워 쓴다.
텍스트 줄 안에 인라인으로 넣을 작은 스피너는 `InlineSpinner`, 스피너 단독은 `Spinner`.

```tsx
{isLoading ? <LoadingSpinner /> : <Table ... />}
<LoadingSpinner message="정산 내역을 불러오는 중이에요..." size="large" />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `message` | `string` | `"데이터를 불러오는 중이에요..."` | 스피너 아래 문구. 빈 문자열이면 그리지 않는다. |
| `size` | `"small" \| "medium" \| "large" \| "sm" \| "md" \| "lg"` | `"medium"` | 스피너 크기. |
| `className` | `string` | `""` | 바깥 요소에 병합하는 클래스. |

## InlineSpinner

인라인(작은) 스피너 — 리스트 하단 더보기 로딩 등.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `size` | `"small" \| "medium" \| "large" \| "sm" \| "md" \| "lg"` | `"small"` |  |

## Spinner

스피너 아이콘만 그린다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `size` | `"small" \| "medium" \| "large" \| "sm" \| "md" \| "lg"` | `"medium"` |  |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `loading-spinner` |  |
| `spinner` | `size:small \| medium \| large` |
