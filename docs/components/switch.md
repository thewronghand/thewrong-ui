<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Switch

즉시 적용되는 켜고 끄기.

```tsx
import { Switch } from "@thewrong/ui/switch";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 누르는 즉시 적용되는 설정에 쓴다. 저장 버튼을 눌러야 적용되는 항목에는 `Checkbox`를 쓴다.
- Playwright `check()`에는 `force`가 필요하다.

## Switch

On/Off 토글 스위치.

`<input type="checkbox">`를 시각적으로 가리고(`sr-only peer`) 트랙·노브를 그린다.
키보드(스페이스), 클릭, label 클릭 모두 native 동작 그대로 작동.
구조는 변경되지 않아 Playwright의 input `check()`에는 force가 필요하다.

```tsx
<Switch
  checked={enabled}
  onCheckedChange={setEnabled}
  label="잔여한도 지급 기능 사용"
/>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `size` | `"small" \| "medium"` | `"medium"` | 트랙·노브 사이즈. 기본 medium. |
| `label` | `string` |  | 우측 라벨. 지정하면 클릭 가능한 label로 감싸진다. |
| `onCheckedChange` | `(checked: boolean) => void` |  | 체크 상태 변경 콜백. onChange와 함께 호출된다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `switch` | `size:small \| medium` |
| `switch-thumb` | `size:small \| medium` |
