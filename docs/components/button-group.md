<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# ButtonGroup

관련된 버튼을 한 덩어리로 묶기.

```tsx
import { ButtonGroup } from "@thewrong/ui/button-group";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 이어 붙인 모양은 `appearance="outlined"` 버튼이나 `ToggleButton`에 쓴다. 채움 버튼은 `isAttached={false}`로 띄운다.
- 버튼을 직접 자식으로 넣는다. 감싸는 요소가 끼면 모서리가 이어지지 않는다.
- `Menu`를 넣으면 분할 버튼이 된다.

## ButtonGroup

관련된 버튼을 한 덩어리로 묶는다. `aria-label`로 묶음의 이름을 준다.

- 이어 붙인 모양은 테두리가 칸을 나누므로 `appearance="outlined"` 버튼이나 `ToggleButton`에 쓴다.
  채움·투명 버튼은 경계가 보이지 않으니 `isAttached={false}`로 둔다.
- 버튼을 직접 자식으로 넣는다. `Tooltip`처럼 감싸는 요소가 끼면 모서리가 이어지지 않는다.
- 하나만 고르는 선택지는 `SegmentedControl`을 쓴다.

```tsx
<ButtonGroup aria-label="글자 모양">
  <ToggleButton aria-label="굵게"><Bold /></ToggleButton>
  <ToggleButton aria-label="기울임"><Italic /></ToggleButton>
</ButtonGroup>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `orientation` | `"horizontal" \| "vertical"` | `"horizontal"` |  |
| `isAttached` | `boolean` | `true` | 버튼을 이어 붙인다. false면 간격을 두고 늘어놓는다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `button-group` | `orientation:horizontal \| vertical`, `attached` |
