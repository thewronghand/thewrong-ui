<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# SegmentedCodeInput

자릿수 칸으로 나뉜 인증번호·PIN 입력.

```tsx
import { SegmentedCodeInput } from "@thewrong/ui/segmented-code-input";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 문자로 받은 인증번호에는 `masked={false}`를 준다. PIN처럼 계속 쓰는 비밀값은 기본값 그대로 가린다.
- 숫자만 받는다. 붙여넣기와 브라우저의 인증번호 자동 완성을 지원한다.

## SegmentedCodeInput

브라우저의 OTP 자동 완성·붙여넣기는 단일 input에 맡기고,
화면에서는 각 자리를 분리된 슬롯으로 표현한다. 숫자만 허용하며 length는 1 이상의 정수로 지정한다.
값과 onChange는 호출부에서 관리하고, 일회용 코드는 masked={false}로 표시할 수 있다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` (필수) | `string` |  | 입력된 숫자. |
| `onValueChange` | `(value: string) => void` |  | 숫자만 남긴 새 값으로 호출한다. |
| `length` | `number` | `6` | 자릿수. |
| `hasError` | `boolean` | `false` | 오류 색으로 바꾸고 `aria-invalid`를 준다. |
| `describedBy` | `string` |  | 추가로 연결할 설명 요소의 id. `FieldMessage`는 자동으로 연결된다. |
| `autoFocus` | `boolean` | `false` | 마운트될 때 포커스한다. |
| `onKeyDown` | `(event: KeyboardEvent<HTMLInputElement>) => void` |  | 숨겨진 실제 input의 keydown 핸들러. `<form>` 안에 놓이면 Enter가 자동으로 submit되지만, 모달처럼 제출 버튼이 폼 밖에 있는 경우엔 Enter가 갈 곳이 없다. 그런 호출부가 Enter를 직접 처리할 수 있게 열어둔다. |
| `id` | `string` |  | 숨겨진 실제 input의 `id`. 생략하면 고유한 값을 만든다. |
| `aria-label` | `string` |  | 숨겨진 실제 input의 접근성 이름. `Field` 안에서는 생략하면 Field의 라벨을 쓴다. |
| `masked` | `boolean` | `true` | 값 마스킹 여부. 기본값 `true`(마스킹 + 눈 토글). 영구 비밀값(예: PIN)은 가려야 하지만, 1회용 인증번호(OTP·SMS·이메일)는 사용자가 다른 앱·문자를 보며 옮겨 적는 값이라 가리면 대조하기만 불편해진다(GitHub·Slack·Stripe 등 주요 서비스도 1회용 코드를 마스킹하지 않는다). `masked={false}`면 마스킹도 눈 토글 버튼도 렌더하지 않는다. |
| `variant` | `"box" \| "line"` | `"box"` | 슬롯 외형. 기본값 `"box"`(사방 테두리 + 라운드). `"line"`은 아래 보더만 남긴 얇은 형태다. 자릿수가 적을 때 상자가 과하게 무거워 보이는 자리에 쓴다. |
| `disabled` | `boolean` | `false` | true면 입력을 막는다(예: 코드 만료). 기본값 `false`. |
| `maskToggleLabels` | `{ show: string; hide: string; }` |  | 마스킹 해제 토글 버튼의 접근성 라벨. 기본값 "Show code"/"Hide code". |

이전 이름(동작하지만 새 코드에는 쓰지 않는다): `onChange` — `onValueChange`를 쓴다. 인자는 같다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `segmented-code-input` | `variant:box \| line` |
| `segmented-code-input-cell` | `variant:box \| line`, `active`, `invalid` |
