<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# ToggleButton

켜고 끄는 버튼. 서식 도구와 고정에 쓴다.

```tsx
import { ToggleButton } from "@thewrong/ui/toggle-button";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 설정을 켜고 끄면 `Switch`, 여러 화면 중 하나를 고르면 `SegmentedControl`을 쓴다.
- 켜졌을 때 라벨을 바꾸지 않는다. "고정"을 "고정 해제"로 바꾸면 `aria-pressed`와 뜻이 겹친다.

## ToggleButton

누른 상태가 남는 버튼. 굵게·즐겨찾기·음소거처럼 켜고 끄는 동작에 쓴다.

- 이름은 상태와 무관하게 고정한다("음소거"). 상태는 `aria-pressed`가 전달하므로 "음소거 해제"로 바꾸면 뜻이 뒤집힌다.
- 여러 개 중 하나만 고르면 `SegmentedControl`, 설정값을 켜고 끄면 `Switch`를 쓴다.
- 여러 개를 나란히 붙이려면 `ButtonGroup`으로 감싼다.

```tsx
<ToggleButton aria-label="굵게" pressed={isBold} onPressedChange={setIsBold}><Bold /></ToggleButton>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  | 아이콘만 넣으면 `aria-label`을 함께 준다. |
| `pressed` | `boolean` |  | 눌림 상태(제어). |
| `defaultPressed` | `boolean` | `false` | 처음 눌림 상태(비제어). |
| `onPressedChange` | `(pressed: boolean) => void` |  | 누를 때마다 바뀔 상태를 전달한다. |
| `size` | `"mini" \| "small" \| "medium" \| "large"` | `"medium"` |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `toggle-button` | `size:mini \| small \| medium \| large`, `pressed` |
