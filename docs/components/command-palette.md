<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# CommandPalette

검색해서 이동하거나 동작을 실행하는 창.

```tsx
import { CommandPalette } from "@thewrong/ui/command-palette";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- `hotkey="mod+k"`를 주면 단축키로 여닫는다. 한글 자판에서도 동작한다.
- 단축키를 모르는 사람도 열 수 있게 버튼을 함께 둔다.
- 화면에 없는 다른 이름으로도 찾게 하려면 `keywords`를 준다.
- 서버에서 찾으면 `onQueryChange`로 검색어를 받아 `groups`를 갱신한다. 이때는 안에서 다시 거르지 않는다.

## CommandPalette

검색해서 바로 이동하거나 실행하는 창. 화면이 많은 앱에서 단축키로 연다.

- 여기에만 있는 기능을 만들지 않는다. 메뉴나 버튼에 있는 동작의 지름길로 쓴다.
- 열 때마다 검색어가 비워진다. ESC와 바깥 클릭으로 닫힌다.

```tsx
<CommandPalette open={open} onOpenChange={setOpen} hotkey="mod+k"
  groups={[{ label: "이동", items: [{ value: "orders", label: "주문", onSelect: () => navigate("/orders") }] }]} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `open` (필수) | `boolean` |  |  |
| `onOpenChange` (필수) | `(open: boolean) => void` |  |  |
| `groups` (필수) | `readonly CommandGroup[]` |  |  |
| `hotkey` | ``mod+${string}`` |  | 어디서든 여닫는 단축키. 지금은 `mod+` 뒤 글자 하나만 받는다. 예: `"mod+k"`. |
| `placeholder` | `string` | `"Search commands and pages"` |  |
| `emptyMessage` | `ReactNode` | `"No results found"` |  |
| `onQueryChange` | `(query: string) => void` |  | 지정하면 직접 거르지 않고 검색어만 전달한다. 서버 검색에 쓴다. |
| `loading` | `boolean` | `false` | 불러오는 중 표시. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `command-palette` | `closing` |
| `command-palette-backdrop` | `closing` |
| `command-palette-input` |  |
| `command-palette-label` |  |
| `command-palette-item` | `active`, `disabled` |

## 타입

### CommandGroup

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `items` (필수) | `readonly CommandItem[]` |  |  |
| `label` | `string` |  |  |

### CommandItem

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` (필수) | `string` |  | 겹치지 않는 값. |
| `label` (필수) | `string` |  |  |
| `onSelect` (필수) | `() => void` |  |  |
| `icon` | `ReactNode` |  |  |
| `description` | `string` |  | 이름 옆 보조 글자. 검색에도 쓴다. |
| `keywords` | `readonly string[]` |  | 이름에 없지만 이 말로도 찾게 한다. 예: ["logout", "나가기"]. |
| `shortcut` | `string` |  | 오른쪽 단축키 표시. |
| `disabled` | `boolean` |  |  |
