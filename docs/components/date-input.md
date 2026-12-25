<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# DateInput

직접 입력과 달력을 함께 쓰는 날짜 칸.

```tsx
import { DateInput } from "@thewrong/ui/date-input";
```

함께 설치할 패키지: `motion`, `@floating-ui/react`, `date-fns`

## 언제 어떻게 쓰나

- 폼 안의 날짜에 쓴다. 값은 `yyyy-MM-dd` 문자열이고 비우면 빈 문자열이다.
- `name`, `required`, `onBlur` 같은 입력 속성과 `ref`는 안쪽 `<input>`에 붙는다.
- `min`, `max`, `isDateDisabled`는 달력에서 고르는 것을 막는다. 직접 친 날짜는 그대로 `onValueChange`로 보내고 브라우저의 폼 검사에서 오류가 된다. 화면에 바로 알리려면 `hasError`를 준다.

## DateInput

직접 치거나 오른쪽 버튼의 달력에서 고르는 날짜 칸. `ref`와 나머지 속성은 안쪽 `<input type="date">`에 붙는다.

```tsx
<Field label="시작일">
  <DateInput name="start" value={start} onValueChange={setStart} min="2026-01-01" required />
</Field>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` (필수) | `string` |  | yyyy-MM-dd 또는 빈 문자열. |
| `onValueChange` | `(value: string) => void` |  | 직접 입력하거나 달력에서 고르면 새 날짜(yyyy-MM-dd, 지우면 빈 문자열)로 호출한다. |
| `min` | `string` | `"1900-01-01"` | 고를 수 있는 가장 이른 날(yyyy-MM-dd). 직접 친 날짜는 막지 않고 브라우저의 폼 검사에서 오류가 된다. |
| `max` | `string` | `"9999-12-31"` | 고를 수 있는 가장 늦은 날(yyyy-MM-dd). 직접 친 날짜는 막지 않고 브라우저의 폼 검사에서 오류가 된다. |
| `isDateDisabled` | `(date: string) => boolean` |  | 고를 수 없는 날이면 true를 돌려준다. 직접 친 날짜는 막지 않고 브라우저의 폼 검사에서 오류가 된다. |
| `name` | `string` |  | 폼을 제출할 때 쓰는 이름. 값은 yyyy-MM-dd로 보낸다. |
| `disabled` | `boolean` | `false` | 입력과 달력을 막는다. 폼을 제출할 때 값도 빠진다. |
| `readOnly` | `boolean` | `false` | 값의 대비를 유지하면서 입력과 달력을 막는다. 폼을 제출할 때 값은 보낸다. |
| `required` | `boolean` |  | 비워 두면 폼을 제출하지 못하게 한다. |
| `id` | `string` |  | 입력 id. 생략하면 자동으로 만들고, `Field` 안에서는 라벨과 자동으로 연결된다. |
| `size` | `"mini" \| "small"` | `"small"` |  |
| `aria-label` | `string` |  | 보이는 라벨이 없을 때 쓰는 접근성 이름. `Field` 안에서는 생략한다. |
| `hasError` | `boolean` | `false` | 오류 상태. 테두리를 오류 색으로 바꾸고 `aria-invalid`를 준다. |
| `label` | `string` |  | 위쪽 테두리에 걸쳐 보이는 작은 라벨. `SearchBox`의 다른 칸과 같은 모양이다. |
| `className` | `string` |  | 입력 상자에 병합하는 클래스. 폭은 `w-full`처럼 정한다. |
| `disableMobileSheet` | `boolean` |  | true면 모바일에서도 달력을 popover로 연다. `Modal`, `Drawer`, `BottomSheet` 안에서는 자동으로 적용된다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `date-input` | `size:mini \| small`, `invalid`, `disabled` |
| `date-input-label` |  |
