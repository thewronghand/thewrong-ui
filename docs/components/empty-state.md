<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# EmptyState

보일 것이 없는 자리의 안내.

```tsx
import { EmptyState } from "@thewrong/ui/empty-state";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 왜 비었는지와 다음에 할 일을 적는다. 검색 결과가 없을 때와 아직 만든 것이 없을 때의 문구를 나눈다.
- 오류로 못 불러온 것은 빈 상태가 아니다. `Alert`로 알린다.

## EmptyState

보여 줄 것이 없는 자리를 채우는 안내. 첫 사용, 검색 결과 없음, 권한 없음에 쓴다.
불러오는 중에는 `Skeleton`이나 `LoadingSpinner`를 쓴다.

```tsx
<EmptyState icon={<Inbox />} title="받은 문의가 없습니다" actions={<Button>문의 양식 만들기</Button>} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `title` (필수) | `ReactNode` |  | 무엇이 없는지. 예: "등록된 상품이 없습니다". |
| `description` | `ReactNode` |  | 왜 비었는지, 무엇을 하면 되는지. |
| `icon` | `ReactNode` |  | 장식 아이콘이나 그림. |
| `actions` | `ReactNode` |  | 다음 행동 버튼. |
| `size` | `"small" \| "medium"` | `"medium"` | 카드·패널 안은 small. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `empty-state` | `size:small \| medium` |
| `empty-state-icon` |  |
| `empty-state-title` |  |
| `empty-state-description` |  |
