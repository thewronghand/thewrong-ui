<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Menu

버튼을 누르면 펼쳐지는 동작 목록. 체크 항목과 하위 메뉴 지원.

```tsx
import { Menu } from "@thewrong/ui/menu";
```

함께 설치할 패키지: `@floating-ui/react`

## 언제 어떻게 쓰나

- 동작이나 이동에 쓴다. 값을 고르면 `Select`, 자유로운 내용이면 `Popover`를 쓴다.
- `trigger`는 props와 ref를 버튼까지 넘기는 요소여야 한다. `Button`과 `IconButton`은 그대로 넣는다.
- `label`은 글자여야 한다. 첫 글자로 찾아갈 때 쓴다.
- 체크 항목은 눌러도 닫히지 않는다.
- 라우터 링크는 `renderLink={({ href, ...props }) => <Link to={href} {...props} />}`로 연결한다.

## Menu

버튼을 누르면 열리는 동작 목록. 표 행의 더보기, 계정 메뉴에 쓴다.

- 키보드: 트리거에서 Enter·Space·↓로 열고, ↑·↓·Home·End와 글자 입력으로 옮기고, →·←로 하위 메뉴를 여닫는다.
- 값을 고르는 것은 `Select`, 자유로운 내용을 담는 것은 `Popover`를 쓴다. 메뉴에는 입력칸을 넣지 않는다.
- 오른쪽 클릭으로 여는 것은 `ContextMenu`다. 항목 형식이 같다.
- 트리거에 `Tooltip`을 붙이려면 `Menu` 바깥을 감싼다.

```tsx
<Menu
  trigger={<IconButton aria-label="더보기"><Ellipsis /></IconButton>}
  items={[
    { label: "이름 바꾸기", icon: <Pencil />, onSelect: rename },
    { type: "separator" },
    { label: "삭제", icon: <Trash2 />, isDanger: true, onSelect: remove },
  ]}
/>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `trigger` (필수) | `ReactElement` |  | 메뉴를 여는 버튼. ref와 버튼 props를 받는 요소 하나여야 한다(`Button`, `IconButton`, `<button>`). |
| `items` (필수) | `readonly MenuEntry[]` |  | 항목·구분선·묶음 제목. |
| `open` | `boolean` |  | 열림(제어). |
| `defaultOpen` | `boolean` | `false` |  |
| `onOpenChange` | `(open: boolean) => void` |  |  |
| `placement` | `"top" \| "bottom" \| "left" \| "right" \| "top-end" \| "top-start" \| "bottom-end" \| "bottom-start" \| "left-end" \| "left-start" \| "right-end" \| "right-start"` | `"bottom-start"` | 자리가 부족하면 반대쪽으로 뒤집는다. |
| `renderLink` | `RenderLink` |  | `href` 항목을 라우터 링크로 그린다. |
| `className` | `string` |  | 패널에 병합하는 클래스. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `menu` | `side:top \| right \| bottom \| left`, `closing`, `gliding` |
| `menu-item` | `danger`, `checked`, `disabled` |
| `menu-label` |  |
| `menu-separator` |  |

## 타입

### MenuEntry

```ts
type MenuEntry = MenuActionItem | MenuSeparator | MenuLabel
```

### MenuActionItem

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `label` (필수) | `string` |  | 항목 글자. 글자를 쳐서 찾을 때도 쓴다. |
| `type` | `"item"` |  |  |
| `icon` | `ReactNode` |  |  |
| `description` | `ReactNode` |  | 둘째 줄 설명. |
| `shortcut` | `string` |  | 오른쪽 끝 단축키 표시. 예: `"mod+d"`. 표시만 하며 키는 처리하지 않는다. |
| `disabled` | `boolean` |  |  |
| `isDanger` | `boolean` |  | 삭제처럼 되돌리기 어려운 동작을 빨간색으로 보인다. |
| `onSelect` | `() => void` |  | 누르면 실행하고 메뉴를 닫는다. |
| `href` | `string` |  | 링크 항목으로 만든다. |
| `checked` | `boolean` |  | 지정하면 켜고 끄는 항목이 된다. 눌러도 메뉴가 닫히지 않는다. |
| `onCheckedChange` | `(checked: boolean) => void` |  |  |
| `children` | `readonly MenuEntry[]` |  | 하위 메뉴. |

### MenuSeparator

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `type` (필수) | `"separator"` |  |  |

### MenuLabel

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `type` (필수) | `"label"` |  |  |
| `label` (필수) | `string` |  | 아래 항목들의 제목. 누를 수 없다. |
