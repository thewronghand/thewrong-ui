<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# DateInput

직접 입력과 달력을 함께 쓰는 날짜 칸.

```tsx
import { DateInput } from "@thewrong/ui/date-input";
```

함께 설치할 패키지: `motion`, `@floating-ui/react`, `date-fns`

## 언제 어떻게 쓰나

- 폼 안의 날짜에 쓴다. 값은 `yyyy-MM-dd` 문자열이고 비우면 빈 문자열이다.

## DateInput

단일 날짜 입력 — `<input type="date">` + 우측 trailing 캘린더 버튼(DatePicker popover).

네이티브 캘린더 indicator는 `.search-box-date-input` 클래스 + globals CSS로 숨김.
사용자는 직접 타이핑(브라우저가 yyyy-MM-dd 형식 강제) 또는 trailing 버튼으로 캘린더 선택.
value 빈 값일 땐 placeholder(브라우저 기본 "연도-월-일")가 회색으로 표기.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `value` (필수) | `string` |  | yyyy-MM-dd 또는 빈 문자열. |
| `onValueChange` | `(value: string) => void` |  | 직접 입력하거나 달력에서 고르면 새 날짜(yyyy-MM-dd, 지우면 빈 문자열)로 호출한다. |
| `id` | `string` |  | 입력 id. 생략하면 자동으로 만들고, `Field` 안에서는 라벨과 자동으로 연결된다. |
| `size` | `"mini" \| "small"` | `"small"` |  |
| `ariaLabel` | `string` |  | 보이는 라벨이 없을 때 쓰는 접근성 이름. `Field` 안에서는 생략한다. |
| `hasError` | `boolean` | `false` | 오류 상태. 테두리를 오류 색으로 바꾸고 `aria-invalid`를 준다. |
| `aria-describedby` | `string` |  | 추가로 연결할 설명 요소의 id. `FieldMessage`는 자동으로 연결된다. |
| `label` | `string` |  | SearchBox 플로팅 라벨 패턴을 적용한다. 지정하면 상단에 작은 라벨이 부유로 떠 다른 검색 필드와 같은 톤. 값 없음 + 미포커스면 인풋 중앙 placeholder 위치, 포커스/값 있음이면 상단 보더 위. |
| `className` | `string` | `""` | 입력 상자에 병합하는 클래스. 폭은 `w-full`처럼 정한다. |
| `disableMobileSheet` | `boolean` |  | true면 trailing 캘린더 버튼이 모바일에서도 popover로만 떠 자체 바텀시트를 만들지 않는다. 호출부가 이미 시트(예: SearchBox 모바일 바텀시트) 안에 있을 때 시트 두 개 겹침 회피. 생략하면 Modal·Drawer 안에서 자동 적용되며, false를 명시하면 시트를 유지한다. |

이전 이름(동작하지만 새 코드에는 쓰지 않는다): `onChange` — `onValueChange`를 쓴다. 인자는 같다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `date-input` | `size:mini \| small`, `invalid` |
