<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Slider

범위 안의 숫자를 끌어서 고르는 입력.

```tsx
import { Slider } from "@thewrong/ui/slider";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 폭은 `className="w-32"`로 정한다.
- 범위 밖 값은 화면에서만 보정하며 콜백을 부르지 않는다.
- `snapPoints`와 `valueTooltip`은 가로 방향 LTR에서만 쓴다.
- 트랙과 손잡이의 모양은 테마의 `--slider-*` 토큰으로 바꾼다. [테마 만들기](theme.md)의 "슬라이더"에 목록이 있다.
- 재생 위치처럼 앱이 값을 200ms 안에 거듭 바꾸는 동안에는, 채움이 늦게 따라오는 완성된 테마에서도 채움이 바로 따라간다. 끌거나 키로 옮길 때는 테마의 움직임대로 따라온다.

## Slider

단일 thumb 네이티브 범위 입력. aria-label 또는 연결된 label을 제공한다.
범위 밖 controlled 값은 화면에서만 범위 내로 보정하며 그 자체로 onValueChange를 호출하지 않는다.
className으로 폭을 지정할 수 있다(예: w-32).

`snapPoints`와 `valueTooltip`은 가로 방향 LTR에서만 쓴다 — 트랙 채움과 위치 계산이 왼쪽에서 오른쪽을 전제한다.
RTL이나 세로 슬라이더에서는 두 prop 없이 쓰고 값은 옆에 따로 보인다.

```tsx
<Slider aria-label="음량" min={-30} max={6} step={0.5} snapPoints={[0]} valueTooltip formatValue={(v) => `${v} dB`} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `min` | `number` | `0` | 범위의 시작. 기본 0. |
| `max` | `number` | `100` | 범위의 끝. min 이상이어야 한다. 기본 100. |
| `step` | `number` | `1` | 양수 간격. 기본 1. |
| `value` | `number` |  | 범위 밖 값은 화면에서만 보정하며 그 자체로 콜백을 호출하지 않는다. |
| `defaultValue` | `number` |  | 제어하지 않을 때의 처음 값. |
| `onValueChange` | `(value: number) => void` |  | 값이 바뀌면 새 값으로 호출한다. |
| `formatValue` | `(value: number) => string` |  | 값을 단위 포함 텍스트로 변환한다. 스크린리더와 valueTooltip이 같은 텍스트를 쓴다. |
| `snapPoints` | `readonly number[]` |  | 포인터로 끌거나 누를 때 달라붙는 값들(예: 음량의 0 dB). 트랙에 눈금으로도 보인다. 화면에서 5px 이내면 붙는다. 폭이 좁으면 그 안에 드는 값은 포인터로 고를 수 없으므로 정밀한 값은 키보드나 숫자 입력으로 고른다 — 키보드는 붙지 않는다(붙으면 한 칸씩 벗어날 수 없다). min에서 step 간격에 놓이는 값을 준다. 범위 밖 값은 무시한다. 가로 방향 LTR에서만 쓴다(`Slider` 설명 참고). |
| `valueTooltip` | `boolean` | `false` | 값 툴팁. 올려 두면 그 자리를 누를 때 고를 값을(thumb 위에서는 네이티브 동작상 끌기 시작할 때의 값), 끄는 동안과 키보드 포커스 중에는 현재 값을 그 위치 위에 보인다. Escape나 값을 바꾸지 않는 다른 키를 누르면 닫힌다(Shift 같은 조합 키는 제외). 가로 방향 LTR에서만 쓴다(`Slider` 설명 참고). 화면 전용이다(`aria-hidden`) — 스크린리더에는 `formatValue`의 값이 range 입력으로 전달된다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `slider` |  |
| `slider-tooltip` |  |
