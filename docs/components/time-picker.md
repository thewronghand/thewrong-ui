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
| `ariaLabel` | `string` | `"시간"` | 접근성 이름. `Field` 안에서는 생략하면 Field의 라벨을 쓴다. |
| `placeholder` | `string` |  | 빈 칸 안내. 기본은 `00:00` 또는 `00:00:00`. |
| `disabled` | `boolean` |  | 입력과 피커를 막는다. |
| `readOnly` | `boolean` | `false` | 값의 대비를 유지하면서 입력과 선택을 막는다. |
| `className` | `string` |  | 입력 상자에 병합하는 클래스. |
| `disableMobileSheet` | `boolean` |  | 모바일에서도 시트 대신 popover를 쓴다. Modal·Drawer 안에서는 자동으로 적용된다. |
| `size` | `"small" \| "medium"` | `"medium"` | 높이. |
| `aria-describedby` | `string` |  | 추가로 연결할 설명 요소의 id. `FieldMessage`는 자동으로 연결된다. |
| `aria-invalid` | `boolean` |  | 오류 상태를 보조기술에 알린다. |
| `data-rhf-invalid` | `boolean` |  | react-hook-form이 첫 오류 칸을 찾을 때 쓰는 표시. |

이전 이름(동작하지만 새 코드에는 쓰지 않는다): `onChange` — `onValueChange`를 쓴다. 인자는 같다.

## TimePicker

시·분 또는 시·분·초를 선택하고 적용할 때 값을 전달한다.
모바일 시트는 포커스를 가두지 않는다. 포커스 순환이 필요하면 Modal 안에서 사용한다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactElement` |  |  |
| `value` (필수) | `string` |  | `"HH:mm"` 또는 `"HH:mm:ss"`. 빈 문자열이면 미선택. |
| `precision` (필수) | `"minute" \| "second"` |  | 초까지 고르면 `"second"`. |
| `onValueChange` | `(value: string) => void` |  | 적용을 누르면 새 시각으로 호출한다. |
| `disabled` | `boolean` | `false` | 트리거로 열지 못하게 한다. |
| `disableMobileSheet` | `boolean` |  | 이미 바텀시트 안이면 모바일에서도 popover를 사용한다. 생략하면 Modal 안에서 자동 적용되며, false를 명시하면 시트를 유지한다. |
| `referenceClassName` | `string` |  | 트리거를 감싸는 요소의 클래스. 기본은 `w-full`. |

이전 이름(동작하지만 새 코드에는 쓰지 않는다): `onApply` — `onValueChange`를 쓴다. 인자는 같다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `time-input` | `size:small \| medium`, `disabled` |
