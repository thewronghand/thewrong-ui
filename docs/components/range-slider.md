<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# RangeSlider

손잡이 두 개로 구간을 고르는 슬라이더.

```tsx
import { RangeSlider } from "@thewrong/ui/range-slider";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 값 하나면 `Slider`를 쓴다.
- 고른 값은 화면에 나타나지 않는다. 옆에 글자로 보인다.
- 서버 조회는 끄는 동안 계속 불리는 `onValueChange` 대신 `onValueCommit`에서 한다.
- 이름은 `aria-label`로 준다. 두 손잡이의 묶음이라 `Field`의 라벨과 이어지지 않는다.

## RangeSlider

손잡이 두 개로 구간을 고르는 슬라이더. 가격대·기간 필터에 쓴다. 값 하나면 `Slider`를 쓴다.

- `aria-label`로 무엇의 구간인지 알린다. 고른 값은 화면에 나타나지 않으니 옆에 글자로 보인다.
- 가로 방향 LTR에서만 쓴다.

```tsx
<RangeSlider aria-label="가격" min={0} max={100} value={price} onValueChange={setPrice} formatValue={(v) => `${v}만원`} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` | `RangeValue` |  | `[작은 값, 큰 값]`(제어). |
| `defaultValue` | `RangeValue` | `[min, max]` |  |
| `onValueChange` | `(value: RangeValue) => void` |  |  |
| `onValueCommit` | `(value: RangeValue) => void` |  | 끌기를 마치거나 키를 뗄 때 한 번 부른다. 서버 조회처럼 비싼 일에 쓴다. |
| `min` | `number` | `0` |  |
| `max` | `number` | `100` |  |
| `step` | `number` | `1` |  |
| `minGap` | `number` | `0` | 두 값 사이의 최소 간격. |
| `formatValue` | `(value: number) => string` |  | 스크린리더에 읽힐 값의 글자. 예: `(v) => \`${v}만원\``. |
| `startLabel` | `string` | `"Minimum"` |  |
| `endLabel` | `string` | `"Maximum"` |  |
| `name` | `string` |  | 폼 제출용 이름. 같은 이름으로 작은 값, 큰 값 순서로 보낸다. |
| `disabled` | `boolean` | `false` |  |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `range-slider` | `disabled`, `dragging`, `offscreen` |

## 타입

### RangeValue

```ts
type RangeValue = [number, number]
```
