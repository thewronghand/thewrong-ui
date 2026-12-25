<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# ContextMenu

오른쪽 클릭, 길게 누르기, Shift+F10으로 여는 메뉴.

```tsx
import { ContextMenu } from "@thewrong/ui/context-menu";
```

함께 설치할 패키지: `@floating-ui/react`

## 언제 어떻게 쓰나

- 숨은 기능이므로 같은 동작을 화면에 보이는 버튼이나 `Menu`로도 둔다.
- 키보드로 열려면 안쪽에 포커스를 받는 요소가 있어야 한다.
- 항목 모양은 `Menu`와 같다.

## ContextMenu

영역을 오른쪽 클릭하거나 길게 누르면 그 자리에 열리는 메뉴.

- 눈에 보이지 않는 기능이라 발견하기 어렵다. 같은 동작을 `Menu`나 버튼으로도 할 수 있게 둔다.
- 키보드로 열려면 영역 안에 포커스를 받는 요소가 있어야 한다(Shift+F10, 메뉴 키).

```tsx
<ContextMenu items={[{ label: "복사", shortcut: "mod+c", onSelect: copy }]}>
  <FileCard file={file} />
</ContextMenu>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  | 오른쪽 클릭을 받을 영역. |
| `items` (필수) | `readonly MenuEntry[]` |  | `Menu`와 같은 항목 형식. |
| `menuLabel` | `string` | `"Context menu"` | 메뉴의 이름. |
| `onOpenChange` | `(open: boolean) => void` |  |  |
| `disabled` | `boolean` | `false` | 끄면 브라우저 기본 메뉴가 뜬다. |
| `renderLink` | `RenderLink` |  |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.
