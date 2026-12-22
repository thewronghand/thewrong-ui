<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# DescriptionList

이름과 값을 짝지어 보이는 상세 정보.

```tsx
import { DescriptionList } from "@thewrong/ui/description-list";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 행마다 항목이 같은 여러 건이면 `Table`을 쓴다.
- 값이 비면 `emptyText`를 보인다.
- 고칠 수 있는 값은 `Field`나 `EditableText`를 쓴다.

## DescriptionList

이름과 값의 쌍을 늘어놓는 상세 정보. 주문 상세나 계정 정보처럼 대상 하나를 설명할 때 쓴다.
같은 항목이 여러 건이면 `Table`을 쓴다.

```tsx
<DescriptionList columns={2} items={[{ label: "이름", value: "홍길동" }, { label: "연락처", value: null }]} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `items` (필수) | `readonly DescriptionListItem[]` |  |  |
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` | 라벨을 값 왼쪽(horizontal)에 둘지 위(vertical)에 둘지. |
| `columns` | `2 \| 3 \| 1` | `1` | 넓은 화면의 열 수. 모바일은 항상 1열이다. |
| `labelWidth` | `number` | `120` | horizontal에서 라벨 폭(px). |
| `isDivided` | `boolean` | `false` | 항목 사이 선. |
| `emptyText` | `ReactNode` | `"-"` | 값이 없을 때 보일 글자. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `description-list` | `orientation:horizontal \| vertical`, `divided` |
| `description-list-term` |  |
| `description-list-value` |  |

## 타입

### DescriptionListItem

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `label` (필수) | `ReactNode` |  |  |
| `value` (필수) | `ReactNode` |  | 빈 값(null·undefined·"")은 `emptyText`로 보인다. |
| `key` | `string` |  | React key. 생략하면 순서를 쓴다. |
