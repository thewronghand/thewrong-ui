<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# IconButton

아이콘만 있는 버튼.

```tsx
import { IconButton } from "@thewrong/ui/icon-button";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- `aria-label`에 동작을 적는다. "휴지통 아이콘"이 아니라 "삭제"처럼 쓴다.
- 뜻이 낯선 아이콘이면 `Tooltip`으로 감싸거나 글자가 있는 `Button`을 쓴다.
- 편집기처럼 도구가 많은 화면은 모두 `Tooltip`으로 감싸고 이름, 하는 일, 단축키를 적는다. 자주 쓰는 주된 동작에는 글자를 남긴다.
- `loading` 중에는 포커스를 잃지 않으면서 눌리지 않는다.

## IconButton

아이콘만 있는 정사각형 버튼. 표 행의 동작, 닫기, 더보기처럼 자리가 좁은 곳에 쓴다.

- 이름(`aria-label`)이 필수다. 눈으로도 뜻을 알려야 하면 `Tooltip`으로 감싼다.
- 켜고 끄는 상태가 있으면 `ToggleButton`, 글자가 함께 있으면 `Button`의 `leadingIcon`을 쓴다.
- `type`의 기본값은 `button`이라 폼 안에서도 제출하지 않는다.

```tsx
<IconButton aria-label="삭제" variant="danger" onClick={remove}><Trash2 /></IconButton>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `aria-label` (필수) | `string` |  | 버튼 이름. 보이는 글자가 없으므로 필수다. "삭제"처럼 하는 일을 적는다. |
| `children` (필수) | `ReactNode` |  | 아이콘 하나. svg 크기는 `size`가 정한다. |
| `variant` | `"primary" \| "secondary" \| "tertiary" \| "danger"` | `"secondary"` |  |
| `appearance` | `"filled" \| "outlined" \| "transparent"` | `"transparent"` |  |
| `size` | `"mini" \| "small" \| "medium" \| "large"` | `"medium"` | 같은 size의 Button·Input과 높이가 같다. |
| `shape` | `"square" \| "circle"` | `"square"` |  |
| `loading` | `boolean` | `false` | 진행 중 표시. 포커스를 잃지 않도록 disabled 대신 aria-disabled로 클릭만 막는다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `icon-button` | `variant:primary \| secondary \| tertiary \| danger`, `appearance:filled \| outlined \| transparent \| link`, `size:mini \| small \| medium \| large`, `shape:square \| circle`, `loading` |
