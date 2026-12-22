<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Kbd

기기에 맞춘 단축키 표시.

```tsx
import { Kbd } from "@thewrong/ui/kbd";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- `mod`는 Mac에서 ⌘, 그 밖에서 Ctrl로 보인다. 직접 나눠 쓰지 않는다.
- 표시만 한다. 실제 단축키 처리는 앱이 한다.

## Kbd

단축키 표시. 보이기만 하며 키 입력을 처리하지 않는다.

서버 렌더링에서는 `mod`를 Ctrl로 그리고, 브라우저에서 Mac이면 ⌘로 바꾼다.

```tsx
<Kbd keys="mod+k" />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `keys` (필수) | `string` |  | `+`로 이은 키. `mod`는 Mac에서 ⌘, 그 밖에서 Ctrl로 보인다. 예: `"mod+shift+k"`. |
| `size` | `"mini" \| "small"` | `"small"` |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `kbd` | `size:mini \| small` |
| `kbd-key` |  |
