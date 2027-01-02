<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# NumberInput

양옆 버튼으로 더하고 빼는 숫자 입력칸.

```tsx
import { NumberInput } from "@thewrong/ui/number-input";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 수량이나 인원처럼 조금씩 바꾸는 값에 쓴다. 금액처럼 크게 바뀌면 `DecimalInput`을 쓴다.
- 양옆 버튼을 둘 폭이 없거나 음량처럼 직접 치는 일이 잦은 값은 `DecimalInput showStepButtons`로 칸 안에 위아래 버튼을 둔다.
- 값은 `number | null`이다. 비우면 `null`이 온다.
- 기본은 정수만 받는다. 소수는 `decimalPlaces`, 음수는 `allowNegative`로 켠다.

## NumberInput

양옆 버튼으로 더하고 빼는 숫자 입력칸. 수량·인원처럼 조금씩 바꾸는 값에 쓴다.

- 버튼을 누르고 있으면 이어서 바뀌고, 입력칸에서는 ↑·↓(Shift는 10배)로 바꾼다.
- 금액처럼 크게 바뀌는 값은 `DecimalInput`이나 `Input format={inputFormats.price}`를 쓴다.
- 음수를 받으려면 `allowNegative`를 켠다.

```tsx
<NumberInput aria-label="수량" value={quantity} onValueChange={setQuantity} min={1} max={99} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` | `number \| null` |  | 숫자(제어). 빈 칸은 null. |
| `defaultValue` | `number \| null` | `null` |  |
| `onValueChange` | `(value: number \| null) => void` |  | 숫자가 바뀌면 부른다. 비우면 null. |
| `decimalPlaces` | `number` | `0` | 허용할 소수 자릿수. |
| `size` | `"mini" \| "small" \| "medium" \| "large"` | `"medium"` |  |
| `className` | `string` |  | 바깥 상자에 병합하는 클래스. 폭을 정한다. |
| `trailingIcon` | `ReactNode` |  | 우측 트레일링 아이콘 (lucide-react 등). suffix 다음, clearable 앞에 위치. |
| `max` | `number` |  | 허용할 최댓값. |
| `min` | `number` |  | 허용할 최솟값. |
| `step` | `number` | `1` | ↑·↓ 키와 위아래 버튼으로 더하고 빼는 단위. Shift와 함께 누르면 10배. `decimalPlaces` 자릿수로 나타낼 수 있는 양수로 지정한다. 더 작은 단위는 버려져 값이 바뀌지 않는다. 기본 1. |
| `hasError` | `boolean` | `false` | 텍스트 필드의 에러 여부 |
| `badge` | `ReactNode` |  | 우측 가장 끝에 표시할 뱃지/라벨 ReactNode. 단위 표시나 상태 라벨용. |
| `suffix` | `string` |  | 입력 필드 뒤에 표시될 텍스트 (예: "원", "%"). 우측 슬롯의 가장 좌측. |
| `allowNegative` | `boolean` | `false` | 음수 입력 허용. 기본 false. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `number-input` | `size:mini \| small \| medium \| large`, `invalid`, `disabled` |
| `number-input-button` |  |
