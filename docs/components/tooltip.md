<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Tooltip

올리거나 포커스하면 뜨는 짧은 힌트.

```tsx
import { Tooltip } from "@thewrong/ui/tooltip";
```

함께 설치할 패키지: `@floating-ui/react`

## 언제 어떻게 쓰나

- 짧은 글에 쓴다. 안에 버튼이나 링크를 넣지 않는다. 그런 내용에는 `Popover`를 쓴다.
- 꼭 읽어야 하는 정보는 툴팁에만 두지 않는다.
- 내용이 `null`이거나 빈 문자열이면 열리지 않는다.

## Tooltip

툴팁 — `@floating-ui/react` 기반.

- **자동 flip**: 위 공간 부족하면 아래로 자동 전환
- **viewport boundary clamp**: 화면 끝에 닿으면 자동 shift
- **스크롤/resize 자동 추적**: trigger가 움직여도 따라감
- **Portal 렌더**: 부모 overflow:hidden에 잘리지 않음
- **focus/keyboard 접근성** 내장

hover/focus로 뜨는 짧은 힌트에 쓴다. 문자열은 한 줄, 불릿 목록 같은 ReactNode는 최대 폭 20rem 안에서
여러 줄로 그린다. 툴팁은 포인터를 받지 않는 설명 전용이므로 안에서 클릭·선택이 필요한
콘텐츠는 `Popover`를 쓸 것. 물음표 아이콘 도움말은 `InfoTooltip`.

```tsx
<Tooltip content="최근 30일 기준">
  <InfoIcon />
</Tooltip>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  |  |
| `content` (필수) | `ReactNode` |  | 툴팁 내용. `string`이면 한 줄(`whitespace-nowrap`)로 그린다. 불릿 목록처럼 조립한 `ReactNode`를 넘기면 최대 폭(20rem, `max-w-xs`) 안에서 여러 줄로 그린다 — 줄바꿈 여부는 별도 prop 없이 내용의 타입으로 정한다. 문자열 안의 `\n`은 줄바꿈하지 않는다(여러 줄이 필요하면 ReactNode로 넘긴다). 빈 내용: `null`·`undefined`·`false`(`true` 포함, React가 그리지 않는 값)·`""`·공백뿐인 문자열이면 툴팁을 열지 않고 트리거에 툴팁 연결(aria)도 붙이지 않는다. `0` 같은 숫자는 React가 그리는 값이라 내용으로 보고 연다. 툴팁은 포인터를 받지 않으므로 버튼·링크 같은 상호작용 요소는 넣지 않는다(필요하면 `Popover`). 설명 연결 제약: 열린 동안 `aria-describedby`는 children을 감싼 span에 붙는다. 포커스를 받는 것은 children(버튼 등)이라 스크린리더가 포커스 시 이 설명을 읽는다는 보장은 없다(문자열·ReactNode 동일). 꼭 읽혀야 하는 정보는 툴팁에만 두지 말고 화면 텍스트나 children의 접근성 이름에 넣는다. 후속 과제: reference props를 children 요소에 직접 붙이는 방식(avocado의 `asChild`)으로 포커스 대상에 설명 연결. |
| `position` | `"top" \| "bottom" \| "left" \| "right"` | `"top"` | 뜨는 방향. 공간이 부족하면 반대편으로 바뀐다. |
| `delayMs` | `number` | `100` | hover/focus 후 노출까지 딜레이(ms). 기본 100. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `tooltip` |  |
