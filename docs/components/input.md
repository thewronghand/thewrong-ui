<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Input

한 줄 입력. 비밀번호는 PasswordInput, 숫자·금액은 DecimalInput.

```tsx
import { Input, PasswordInput, DecimalInput, useInputFormat } from "@thewrong/ui/input";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 값은 `onValueChange(value)`로 받는다. 이벤트가 필요하면 네이티브 `onChange(event)`를 쓴다.
- 라벨은 `Field`로 붙이거나 `label`을 쓴다. 둘 다 `id` 없이 연결된다.
- `help`와 `hasError`는 `aria-describedby`와 `aria-invalid`로도 전달된다.
- 바깥 폭은 `containerProps={{ className: "w-40" }}`로 정한다.
- 전화번호·사업자번호·금액 서식은 `format={inputFormats.phoneNumber}`처럼 프리셋을 넘긴다. `businessNumber`와 `price`도 있다.
- 소수나 범위가 있는 숫자는 `DecimalInput`을 쓴다. 값은 문자열이며, 빈 값도 받으려면 `emitEmpty`를 켠다.
- `labelMode="floating"`은 box 모양에서만 쓴다. 떠오른 라벨이 필드 위로 약 7px 나오므로 `overflow-hidden` 부모 안에서는 위쪽 여백을 둔다.

## Input

Input 컴포넌트

`label`과 `help`는 입력칸의 이름과 설명으로 자동 연결되고, `hasError`는 `aria-invalid`로 전달된다.

```tsx
<Input label="이름" value={name} onValueChange={setName} placeholder="이름을 입력하세요" />
<Input hasError help="에러 메시지" />
<Input disabled />
<Input label="이름" labelMode="floating" />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` | `InputValue` |  | 입력값 |
| `defaultValue` | `InputValue` |  | 기본값 |
| `onValueChange` | `(value: string) => void` |  | 값이 바뀌면 새 값을 문자열로 전달한다. `format`을 쓰면 포맷을 벗긴 원본 값이다. 이벤트가 필요하면 `onChange`를 쓴다. |
| `variant` | `"box" \| "line" \| "big" \| "hero"` | `"box"` | 텍스트 필드의 모양 |
| `size` | `number \| "small" \| "mini" \| "medium" \| "large"` | `'medium'` | 사이즈 — box variant에서만 동작. 숫자를 주면 네이티브 `size`(글자 수 폭) 속성으로 전달한다. |
| `label` | `string` |  | 텍스트 필드의 상단의 라벨 |
| `labelOption` | `"appear" \| "sustain"` | `"appear"` | label 표시 방식 'appear': value가 있을 때만 label이 보여요 'sustain': 항상 label이 보여요 |
| `labelMode` | `"floating"` |  | 라벨 모드. `"floating"`이면 라벨이 입력 칸 안(placeholder 자리)에 있다가 값이 있거나 포커스되면 위 테두리의 노치(테두리가 끊긴 틈)로 작게 떠오른다. 필드 위 라벨 줄이 없어 세로 공간을 아낀다. - 이 모드에서는 `labelOption`을 보지 않는다. 라벨은 `<label for>`로 input에 연결된다(`id`가 없으면 자동 생성). - 라벨이 placeholder 자리를 대신하므로 placeholder는 포커스됐고 값이 없을 때만 보인다. - 쉬는 라벨은 입력 칸 안에 놓여 prefix 뒤에서 시작하고 suffix·trailingIcon·clearable·badge와 겹치지 않는다(넘치면 말줄임). - 노치는 테두리를 끊어 만들므로 필드 바깥 배경색과 무관하다. - **box variant 전용** — line/big/hero는 테두리 모양이 달라 무시하고 `labelOption`대로 그린다. - 떠오른 라벨은 노치가 위 테두리에 걸치므로 필드 위로 약 7px(라벨 줄 상자 기준) 나온다. `overflow-hidden` 부모 안에 두면 잘리므로 필드 위에 그만큼 여백(예: 부모 `pt-2`)을 둔다. - readOnly 분기는 없다 — box variant에 readOnly 전용 스타일이 없어서 `readOnly` input도 일반 필드와 같은 규칙 (포커스·값이면 떠오름, 같은 라벨 색)으로 그린다. |
| `floatingLabelFilled` | `boolean` | `false` | 플로팅 라벨이 떠올랐을 때 비활성 필드라면 라벨 뒤를 필드색(`bg-bg-disabled`)으로 채워 탭처럼 보이게 한다. 비활성일 때만 채운다 — readOnly 분기는 없다(box variant에 readOnly 스타일이 없어서). |
| `help` | `ReactNode` |  | 텍스트 필드의 하단의 도움말 |
| `hasError` | `boolean` | `false` | 텍스트 필드의 에러 여부 |
| `suffix` | `string` |  | 입력 필드 뒤에 표시될 텍스트 (예: "원", "%"). 우측 슬롯의 가장 좌측. |
| `trailingIcon` | `ReactNode` |  | 우측 트레일링 아이콘 (lucide-react 등). suffix 다음, clearable 앞에 위치. |
| `clearable` | `boolean` | `false` | 값이 있을 때 우측에 X 버튼(CircleX)을 노출. 클릭 시 onChange로 빈 값을 emit. disabled 또는 readOnly에서는 노출하지 않는다. trailingIcon 다음, badge 앞에 위치. |
| `badge` | `ReactNode` |  | 우측 가장 끝에 표시할 뱃지/라벨 ReactNode. 단위 표시나 상태 라벨용. |
| `format` | `InputFormat` |  | 금액, 휴대폰번호 등 특정 형식으로 변환해요 |
| `containerProps` | `Omit<DetailedHTMLProps<HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref">` |  | 컨테이너의 추가 props. className이 있으면 기본 w-full을 유지하며 병합하고 충돌하는 폭 유틸은 전달한 값으로 바꾼다. 이전에는 className을 전달하면 기본 컨테이너 클래스가 모두 대체됐다. |
| `containerRef` | `Ref<HTMLDivElement>` |  | 컨테이너의 ref |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

이전 이름(동작하지만 새 코드에는 쓰지 않는다): `inputSize` — `size`를 쓴다. 둘 다 주면 `size`가 우선한다.

## PasswordInput

비밀번호 입력 — 마스킹 토글(눈 아이콘) 내장.
`Input`을 그대로 감싸서 type/trailingIcon만 제어. 다른 prop은 모두 통과.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `label` | `string` |  | 텍스트 필드의 상단의 라벨 |
| `defaultValue` | `InputValue` |  | 기본값 |
| `value` | `InputValue` |  | 입력값 |
| `onValueChange` | `(value: string) => void` |  | 값이 바뀌면 새 값을 문자열로 전달한다. `format`을 쓰면 포맷을 벗긴 원본 값이다. 이벤트가 필요하면 `onChange`를 쓴다. |
| `variant` | `"big" \| "line" \| "box" \| "hero"` | `"box"` | 텍스트 필드의 모양 |
| `size` | `number \| "small" \| "mini" \| "medium" \| "large"` | `'medium'` | 사이즈 — box variant에서만 동작. 숫자를 주면 네이티브 `size`(글자 수 폭) 속성으로 전달한다. |
| `hasError` | `boolean` | `false` | 텍스트 필드의 에러 여부 |
| `clearable` | `boolean` | `false` | 값이 있을 때 우측에 X 버튼(CircleX)을 노출. 클릭 시 onChange로 빈 값을 emit. disabled 또는 readOnly에서는 노출하지 않는다. trailingIcon 다음, badge 앞에 위치. |
| `badge` | `ReactNode` |  | 우측 가장 끝에 표시할 뱃지/라벨 ReactNode. 단위 표시나 상태 라벨용. |
| `help` | `ReactNode` |  | 텍스트 필드의 하단의 도움말 |
| `containerProps` | `Omit<DetailedHTMLProps<HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref">` |  | 컨테이너의 추가 props. className이 있으면 기본 w-full을 유지하며 병합하고 충돌하는 폭 유틸은 전달한 값으로 바꾼다. 이전에는 className을 전달하면 기본 컨테이너 클래스가 모두 대체됐다. |
| `format` | `InputFormat` |  | 금액, 휴대폰번호 등 특정 형식으로 변환해요 |
| `labelOption` | `"appear" \| "sustain"` | `'appear'` | label 표시 방식 'appear': value가 있을 때만 label이 보여요 'sustain': 항상 label이 보여요 |
| `labelMode` | `"floating"` |  | 라벨 모드. `"floating"`이면 라벨이 입력 칸 안(placeholder 자리)에 있다가 값이 있거나 포커스되면 위 테두리의 노치(테두리가 끊긴 틈)로 작게 떠오른다. 필드 위 라벨 줄이 없어 세로 공간을 아낀다. - 이 모드에서는 `labelOption`을 보지 않는다. 라벨은 `<label for>`로 input에 연결된다(`id`가 없으면 자동 생성). - 라벨이 placeholder 자리를 대신하므로 placeholder는 포커스됐고 값이 없을 때만 보인다. - 쉬는 라벨은 입력 칸 안에 놓여 prefix 뒤에서 시작하고 suffix·trailingIcon·clearable·badge와 겹치지 않는다(넘치면 말줄임). - 노치는 테두리를 끊어 만들므로 필드 바깥 배경색과 무관하다. - **box variant 전용** — line/big/hero는 테두리 모양이 달라 무시하고 `labelOption`대로 그린다. - 떠오른 라벨은 노치가 위 테두리에 걸치므로 필드 위로 약 7px(라벨 줄 상자 기준) 나온다. `overflow-hidden` 부모 안에 두면 잘리므로 필드 위에 그만큼 여백(예: 부모 `pt-2`)을 둔다. - readOnly 분기는 없다 — box variant에 readOnly 전용 스타일이 없어서 `readOnly` input도 일반 필드와 같은 규칙 (포커스·값이면 떠오름, 같은 라벨 색)으로 그린다. |
| `floatingLabelFilled` | `boolean` | `false` | 플로팅 라벨이 떠올랐을 때 비활성 필드라면 라벨 뒤를 필드색(`bg-bg-disabled`)으로 채워 탭처럼 보이게 한다. 비활성일 때만 채운다 — readOnly 분기는 없다(box variant에 readOnly 스타일이 없어서). |
| `suffix` | `string` |  | 입력 필드 뒤에 표시될 텍스트 (예: "원", "%"). 우측 슬롯의 가장 좌측. |
| `containerRef` | `Ref<HTMLDivElement>` |  | 컨테이너의 ref |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

이전 이름(동작하지만 새 코드에는 쓰지 않는다): `inputSize` — `size`를 쓴다. 둘 다 주면 `size`가 우선한다.

## DecimalInput

소수 입력을 문자열로 전달한다. 범위 밖이지만 완성 가능한 접두사는 임시로 유지하고
포커스를 잃으면 마지막 유효 값으로 복원한다. 빈 값도 전달하려면 emitEmpty를 켠다.
↑·↓ 키는 값을 step만큼 바꾸고 min·max에서 멈춘다. 이 키의 커서 이동과
Shift 선택은 하지 않으며, onKeyDown에서 preventDefault하면 값을 바꾸지 않는다.
decimalPlaces보다 긴 제어 값은 이때 그 자릿수로 잘린다.
역할은 글자를 직접 치는 칸이라 textbox로 둔다. 단위나 범위를 보조기술에 알리려면 aria-describedby로 연결한다.
소수점 자릿수와 범위는 호출부에서 지정한다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` | `string \| number \| null` |  | 제어 값. `null`과 `undefined`는 빈 칸이다. |
| `defaultValue` | `string \| number \| null` |  | 제어하지 않을 때의 처음 값. |
| `onValueChange` | `(value: string) => void` |  | 유효한 값이 되면 문자열로 전달한다. |
| `decimalPlaces` | `number` | `2` | 허용할 소수 자릿수. 0 이상의 유한한 정수로 지정한다. 기본 2. |
| `allowNegative` | `boolean` | `false` | 음수 입력 허용. 기본 false. |
| `emitEmpty` | `boolean` | `false` | 빈 값을 onChange로 전달할지 여부. 기본 false. |
| `min` | `number` |  | 허용할 최솟값. |
| `max` | `number` |  | 허용할 최댓값. |
| `step` | `number` | `1` | ↑·↓ 키로 더하고 빼는 단위. Shift와 함께 누르면 10배. `decimalPlaces` 자릿수로 나타낼 수 있는 양수로 지정한다. 더 작은 단위는 버려져 값이 바뀌지 않는다. 기본 1. |
| `label` | `string` |  | 텍스트 필드의 상단의 라벨 |
| `variant` | `"big" \| "line" \| "box" \| "hero"` | `"box"` | 텍스트 필드의 모양 |
| `size` | `number \| "small" \| "mini" \| "medium" \| "large"` | `'medium'` | 사이즈 — box variant에서만 동작. 숫자를 주면 네이티브 `size`(글자 수 폭) 속성으로 전달한다. |
| `trailingIcon` | `ReactNode` |  | 우측 트레일링 아이콘 (lucide-react 등). suffix 다음, clearable 앞에 위치. |
| `hasError` | `boolean` | `false` | 텍스트 필드의 에러 여부 |
| `clearable` | `boolean` | `false` | 값이 있을 때 우측에 X 버튼(CircleX)을 노출. 클릭 시 onChange로 빈 값을 emit. disabled 또는 readOnly에서는 노출하지 않는다. trailingIcon 다음, badge 앞에 위치. |
| `badge` | `ReactNode` |  | 우측 가장 끝에 표시할 뱃지/라벨 ReactNode. 단위 표시나 상태 라벨용. |
| `help` | `ReactNode` |  | 텍스트 필드의 하단의 도움말 |
| `containerProps` | `Omit<DetailedHTMLProps<HTMLAttributes<HTMLDivElement>, HTMLDivElement>, "ref">` |  | 컨테이너의 추가 props. className이 있으면 기본 w-full을 유지하며 병합하고 충돌하는 폭 유틸은 전달한 값으로 바꾼다. 이전에는 className을 전달하면 기본 컨테이너 클래스가 모두 대체됐다. |
| `format` | `InputFormat` |  | 금액, 휴대폰번호 등 특정 형식으로 변환해요 |
| `labelOption` | `"appear" \| "sustain"` | `'appear'` | label 표시 방식 'appear': value가 있을 때만 label이 보여요 'sustain': 항상 label이 보여요 |
| `labelMode` | `"floating"` |  | 라벨 모드. `"floating"`이면 라벨이 입력 칸 안(placeholder 자리)에 있다가 값이 있거나 포커스되면 위 테두리의 노치(테두리가 끊긴 틈)로 작게 떠오른다. 필드 위 라벨 줄이 없어 세로 공간을 아낀다. - 이 모드에서는 `labelOption`을 보지 않는다. 라벨은 `<label for>`로 input에 연결된다(`id`가 없으면 자동 생성). - 라벨이 placeholder 자리를 대신하므로 placeholder는 포커스됐고 값이 없을 때만 보인다. - 쉬는 라벨은 입력 칸 안에 놓여 prefix 뒤에서 시작하고 suffix·trailingIcon·clearable·badge와 겹치지 않는다(넘치면 말줄임). - 노치는 테두리를 끊어 만들므로 필드 바깥 배경색과 무관하다. - **box variant 전용** — line/big/hero는 테두리 모양이 달라 무시하고 `labelOption`대로 그린다. - 떠오른 라벨은 노치가 위 테두리에 걸치므로 필드 위로 약 7px(라벨 줄 상자 기준) 나온다. `overflow-hidden` 부모 안에 두면 잘리므로 필드 위에 그만큼 여백(예: 부모 `pt-2`)을 둔다. - readOnly 분기는 없다 — box variant에 readOnly 전용 스타일이 없어서 `readOnly` input도 일반 필드와 같은 규칙 (포커스·값이면 떠오름, 같은 라벨 색)으로 그린다. |
| `floatingLabelFilled` | `boolean` | `false` | 플로팅 라벨이 떠올랐을 때 비활성 필드라면 라벨 뒤를 필드색(`bg-bg-disabled`)으로 채워 탭처럼 보이게 한다. 비활성일 때만 채운다 — readOnly 분기는 없다(box variant에 readOnly 스타일이 없어서). |
| `suffix` | `string` |  | 입력 필드 뒤에 표시될 텍스트 (예: "원", "%"). 우측 슬롯의 가장 좌측. |
| `containerRef` | `Ref<HTMLDivElement>` |  | 컨테이너의 ref |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

이전 이름(동작하지만 새 코드에는 쓰지 않는다): `onChange` — `onValueChange`를 쓴다. 둘 다 주면 둘 다 불린다. / `inputSize` — `size`를 쓴다. 둘 다 주면 `size`가 우선한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `input` | `variant:box \| line \| big \| hero`, `size:mini \| small \| medium \| large`, `invalid`, `disabled`, `floating` |
| `input-label` |  |
| `input-help` |  |

## 함수와 값

### useInputFormat

Input 포맷 훅.
controlled/uncontrolled 양쪽을 지원하며 format 변환을 일관되게 처리한다.

## RHF (react-hook-form) 호환
format 적용 시 `e.target.value`를 네이티브 setter로 변경한 뒤 원본 이벤트를 전달.
이렇게 하면 `e.target`이 실제 DOM 엘리먼트라 `name`·`type` 등 모든 속성이 보존된다.
`{ ...e.target, value }` 스프레드는 prototype 속성을 복사하지 않으므로 사용하지 않는다.
원본 값은 onChange 호출 중 읽어야 하며, 호출 직후에는 표시 값으로 돌아간다.
format 사용 중 IME 조합 단계에서는 포맷하지 않은 입력 원문을 onChange로 전달하고,
조합 확정 시 변환 및 reset을 적용한 원본 값을 onChange로 한 번 더 전달한다.

```ts
useInputFormat({ value, defaultValue, format, onChange, readOnly, }: { value?: InputValue; defaultValue?: InputValue; format?: InputFormat; onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void; readOnly?: boolean; }): { displayValue: string; handleChange: (e: React.ChangeEvent<HTMLInputElement>) => void; handleCompositionStart: (e: React.CompositionEvent<HTMLInputElement>) => void; handleCompositionEnd: (e: React.CompositionEvent<HTMLInputElement>) => void; setMergedInputRef: (externalRef: React.ForwardedRef<HTMLInputElement>, rhfRef?: React.Ref<HTMLInputElement>) => (node: HTMLInputElement | null) => void; handleClear: () => void; }
```

### inputFormats

내장 Format 객체

```ts
inputFormats: { readonly phoneNumber: InputFormat; readonly businessNumber: InputFormat; readonly price: InputFormat; }
```

## 타입

### InputValue

Input 컴포넌트의 Value 타입

```ts
type InputValue = string | number
```

### InputFormat

Format 옵션

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `transform` (필수) | `FormatTransform` |  | 입력값을 포맷팅된 값으로 변환해요. 예: "1000000" → "1,000,000" |
| `reset` | `FormatReset` |  | 포맷팅된 값을 원본 값으로 복원해요. 예: "1,000,000" → "1000000" |

### FormatTransform

Format 함수 타입

```ts
type FormatTransform = (value: InputValue, inputType?: string) => InputValue
```

### FormatReset

```ts
type FormatReset = (formattedValue: InputValue) => InputValue
```
