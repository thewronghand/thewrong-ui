<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# TimePicker

시·분·초를 고르는 피커와 직접 입력하는 TimeInput.

```tsx
import { TimeInput, TimePicker } from "@thewrong/ui/time-picker";
```

함께 설치할 패키지: `motion`, `@floating-ui/react`

## 언제 어떻게 쓰나

- 폼 안에서는 직접 입력도 되는 `TimeInput`을 쓴다. 버튼으로만 열려면 `TimePicker`를 쓴다.
- `TimeInput`은 `"12:3"`처럼 덜 쓴 값도 전달하므로 저장 전에 형식을 확인한다.

## TimeInput

직접 시간 입력과 피커 버튼을 함께 제공하는 제어 입력.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` (필수) | `string` |  | `"HH:mm"` 또는 `"HH:mm:ss"`. 빈 문자열이면 미입력. |
| `precision` (필수) | `"minute" \| "second"` |  | 초까지 받으면 `"second"`. |
| `onValueChange` | `(value: string) => void` |  | 입력 중인 값(`"12:3"`처럼 덜 쓴 값 포함)이나 피커에서 적용한 시각으로 호출한다. |
| `id` | `string` |  | 입력 id. 생략하면 자동으로 만들고, `Field` 안에서는 라벨과 자동으로 연결된다. |
| `aria-label` | `string` | `"Time"` | 접근성 이름. `Field` 안에서는 생략하면 Field의 라벨을 쓴다. |
| `placeholder` | `string` |  | 빈 칸 안내. 기본은 `00:00` 또는 `00:00:00`. |
| `disabled` | `boolean` |  | 입력과 피커를 막는다. |
| `readOnly` | `boolean` | `false` | 값의 대비를 유지하면서 입력과 선택을 막는다. |
| `className` | `string` |  | 입력 상자에 병합하는 클래스. |
| `disableMobileSheet` | `boolean` |  | 모바일에서도 시트 대신 popover를 쓴다. Modal·Drawer 안에서는 자동으로 적용된다. |
| `size` | `"small" \| "medium"` | `"medium"` | 높이. |
| `aria-describedby` | `string` |  | 추가로 연결할 설명 요소의 id. `FieldMessage`는 자동으로 연결된다. |
| `aria-invalid` | `boolean` |  | 오류 상태. 테두리를 오류 색으로 바꾸고 보조기술에 알린다. |
| `data-rhf-invalid` | `boolean` |  | react-hook-form이 첫 오류 칸을 찾을 때 쓰는 표시. |

## TimePicker

버튼을 눌러 시·분 또는 시·분·초를 고른다. 모바일에서는 바텀시트로 열린다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` (필수) | `string` |  | `"HH:mm"` 또는 `"HH:mm:ss"`. 빈 문자열이면 미선택. |
| `precision` (필수) | `"minute" \| "second"` |  | 초까지 고르면 `"second"`. |
| `children` (필수) | `ReactElement` |  | 누르면 피커가 열리는 버튼 하나. `Button`이나 `<button>`처럼 받은 props와 ref를 실제 버튼에 넘기는 요소를 준다. 감싸는 요소 없이 이 버튼에 바로 열림 상태를 붙인다. |
| `onValueChange` | `(value: string) => void` |  | 적용을 누르면 새 시각으로 호출한다. |
| `disabled` | `boolean` | `false` | 열지 못하게 한다. 버튼도 함께 비활성화한다. |
| `disableMobileSheet` | `boolean` |  | true면 모바일에서도 바텀시트 대신 popover로 연다. 생략하면 `Modal`, `Drawer`, `BottomSheet` 안에서만 popover로 열고, false면 그 안에서도 바텀시트로 연다. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `time-input` | `size:small \| medium`, `invalid`, `disabled` |
