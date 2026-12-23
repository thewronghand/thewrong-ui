<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Icon

테마를 따르는 아이콘. 앱의 아이콘도 등록할 수 있다.

```tsx
import { Icon, createIcon } from "@thewrong/ui/icon";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 글자 옆이나 버튼 안의 아이콘에 쓴다. 누르는 아이콘은 `IconButton` 안에 넣는다.
- 색은 글자색을 따른다. `className="text-icon-secondary"`처럼 바꾼다.
- 목록에 없는 아이콘은 `createIcon`으로 이름을 붙인다. 테마의 그림은 [테마 만들기](theme.md)의 "앱의 아이콘도 바꾸기"를 따라 넣는다.
- 이름을 화면에서 정하지 않으면 `createIcon`이 가볍다. `Icon`은 목록의 그림을 모두 불러온다.

## Icon

테마를 따르는 아이콘. 글자색으로 그린다.

- 그림만으로 뜻을 전할 때는 `role="img"`와 `aria-label`을 준다. 글자 옆의 아이콘은 스크린리더가 읽지 않는다.
- 목록에 없는 아이콘은 `createIcon`으로 만든다.

```tsx
<Icon name="play" size={16} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `name` (필수) | `"link" \| "menu" \| "search" \| "image" \| "info" \| "square" \| "x" \| "archive" \| "arrow-down" \| "arrow-left" \| "arrow-right" \| "arrow-up" \| "arrow-up-down" \| "bell" \| "bold" \| "calendar" \| "calendar-days" \| "check" \| "chevron-down" \| "chevron-left" \| "chevron-right" \| "chevrons-left" \| "chevrons-right" \| "circle-check" \| "circle-x" \| "clock" \| "copy" \| "ellipsis" \| "eye" \| "eye-off" \| "file" \| "file-plus" \| "file-text" \| "folder" \| "grip-vertical" \| "house" \| "inbox" \| "italic" \| "keyboard" \| "list-filter" \| "loader" \| "mic" \| "minus" \| "moon" \| "package" \| "paintbrush" \| "pause" \| "pencil" \| "play" \| "plus" \| "rotate-ccw" \| "save" \| "settings" \| "share" \| "star" \| "sun" \| "trash" \| "trending-down" \| "trending-up" \| "triangle-alert" \| "truck" \| "underline" \| "upload" \| "users" \| "wrench" \| "zoom-in" \| "zoom-out"` |  | 그릴 아이콘. 전체 목록은 `@thewrong/ui/theme`의 `ICONS`다. |
| `size` | `number` | `24` | 가로세로 크기(px). `className`의 `size-4`가 있으면 그것이 이긴다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 함수와 값

### createIcon

앱의 아이콘을 테마가 바꿀 수 있는 아이콘으로 만든다. 테마에 같은 이름의 그림이 없으면 원래 그림을 보인다.

- 컴포넌트 밖에서 한 번만 부른다.
- `Drawing`은 받은 props를 `<svg>`에 넘겨야 한다. `lucide-react` 아이콘은 그대로 쓸 수 있다.
- 테마의 그림은 `defineTheme`의 `appIcons`에 같은 이름으로 적는다.

```ts
createIcon<P extends object>(name: string, Drawing: ComponentType<P>): ThemedIcon<P>
```

```tsx
export const SkipBack = createIcon("skip-back", LucideSkipBack);
<SkipBack size={16} />
```

## 타입

### ThemedIcon

```ts
type ThemedIcon = ForwardRefExoticComponent<PropsWithoutRef<P> & RefAttributes<SVGSVGElement>>
```
