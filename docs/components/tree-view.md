<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# TreeView

계층이 있는 목록. 폴더와 분류에 쓴다.

```tsx
import { TreeView } from "@thewrong/ui/tree-view";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 화면 이동 메뉴에는 `SideNav`를 쓴다.
- 모든 항목의 `value`는 계층과 상관없이 겹치지 않아야 한다.
- 항목 안에 버튼이나 입력칸을 넣지 않는다. 키보드로 닿을 수 없다.

## TreeView

폴더·카테고리·조직도처럼 층이 있는 목록. `aria-label`을 준다.

- 클릭하면 고르고, 하위 항목이 있으면 함께 펼치거나 접는다.
- 키보드: ↑·↓ 이동, → 펼침 또는 첫 하위 항목, ← 접음 또는 상위 항목, Home·End, Enter·Space 선택.
- 페이지를 옮기는 메뉴는 링크가 있는 `SideNav`를 쓴다.

```tsx
<TreeView aria-label="카테고리" defaultExpanded={["clothes"]} value={category} onValueChange={setCategory}
  items={[{ value: "clothes", label: "의류", children: [{ value: "coat", label: "코트" }] }]} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `items` (필수) | `readonly TreeViewItem[]` |  |  |
| `value` | `string` |  | 고른 항목(제어). |
| `defaultValue` | `string` |  |  |
| `onValueChange` | `(value: string) => void` |  |  |
| `expanded` | `string[]` |  | 펼친 항목의 value 목록(제어). |
| `defaultExpanded` | `string[]` | `[]` |  |
| `onExpandedChange` | `(expanded: string[]) => void` |  |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `tree-view` |  |
| `tree-view-item` | `selected`, `expanded`, `disabled` |

## 타입

### TreeViewItem

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` (필수) | `string` |  | 트리 전체에서 겹치지 않는 값. |
| `label` (필수) | `ReactNode` |  |  |
| `icon` | `ReactNode` |  |  |
| `disabled` | `boolean` |  |  |
| `children` | `readonly TreeViewItem[]` |  |  |
