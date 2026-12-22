<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# MonthRangePicker

시작 월과 끝 월을 고르는 피커.

```tsx
import { MonthRangePicker } from "@thewrong/ui/month-range-picker";
```

함께 설치할 패키지: `motion`, `@floating-ui/react`

## 언제 어떻게 쓰나

- 모바일에서는 한 해, 데스크톱에서는 두 해를 나란히 보인다.

## MonthRangePicker

두 월을 선택해 범위를 적용한다. 한 월만 선택하면 시작과 끝이 같은 범위가 된다.
모바일 시트는 포커스를 가두지 않는다. 포커스 순환이 필요하면 Modal 안에서 사용한다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactElement` |  |  |
| `value` | `MonthRange` |  | 선택된 월 범위. 생략하면 미선택. |
| `onValueChange` | `(value: MonthRange) => void` |  | 적용을 누르면 새 값으로 호출한다. |
| `disabled` | `boolean` | `false` | 트리거로 열지 못하게 한다. |
| `disableMobileSheet` | `boolean` |  | 이미 바텀시트 안이면 모바일에서도 popover를 사용한다. 생략하면 Modal 안에서 자동 적용되며, false를 명시하면 시트를 유지한다. |

이전 이름(동작하지만 새 코드에는 쓰지 않는다): `onApply` — `onValueChange`를 쓴다. 인자는 같다.

## 타입

### MonthRange

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `from` (필수) | `MonthValue \| null` |  |  |
| `to` (필수) | `MonthValue \| null` |  |  |
