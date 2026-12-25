<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# TransferList

두 목록 사이에서 항목을 옮겨 고르기.

```tsx
import { TransferList } from "@thewrong/ui/transfer-list";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 전체와 고른 것을 나란히 봐야 할 때만 쓴다. 고르기만 하면 `MultiSelect`나 `CheckboxGroup`이 자리를 덜 차지한다.
- 고른 목록은 옮긴 순서대로 쌓인다.
- 항목을 모두 그린다. 수백 개가 넘으면 검색과 페이지가 있는 `Table`이 낫다.

## TransferList

두 목록 사이에서 항목을 옮겨 고르는 컴포넌트. 권한 배정이나 표시할 열 고르기처럼 전체와 고른 것을 함께 봐야 할 때 쓴다.

- 자리를 많이 차지한다. 고르기만 하면 되면 `MultiSelect`나 `CheckboxGroup`이 낫다.
- 모바일에서는 위아래로 쌓인다.

```tsx
<TransferList aria-label="멤버 배정" options={members} value={assigned} onValueChange={setAssigned} targetLabel="배정됨" searchable />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `options` (필수) | `readonly TransferListOption[]` |  |  |
| `value` | `string[]` |  | 오른쪽(고른 쪽)에 있는 값 목록(제어). 옮긴 순서대로 쌓인다. |
| `defaultValue` | `string[]` | `[]` |  |
| `onValueChange` | `(value: string[]) => void` |  |  |
| `sourceLabel` | `string` | `"Available"` |  |
| `targetLabel` | `string` | `"Selected"` |  |
| `searchable` | `boolean` | `false` | 목록마다 검색칸을 둔다. |
| `listHeight` | `number` | `240` | 목록 높이(px). |
| `disabled` | `boolean` | `false` |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `transfer-list` |  |
| `transfer-list-pane` |  |

## 타입

### TransferListOption

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` (필수) | `string` |  |  |
| `label` (필수) | `string` |  | 보일 글자. 검색에도 쓴다. |
| `description` | `ReactNode` |  |  |
| `disabled` | `boolean` |  | 옮길 수 없는 항목. |
