<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# InfoTooltip

라벨 옆 물음표 도움말.

```tsx
import { InfoTooltip } from "@thewrong/ui/info-tooltip";
```

함께 설치할 패키지: `@floating-ui/react`

## 언제 어떻게 쓰나

- 라벨 옆 보조 설명에 쓴다. 열어야 보이므로 꼭 필요한 정보는 화면에 적는다.
- 마우스를 올리거나 키보드로 포커스하거나 누르면 열린다. 누르면 마우스를 치워도 남는다.
- 한 화면에 여럿이면 `aria-label`에 "정산 주기 도움말"처럼 무엇의 도움말인지 적는다.
- 안에 버튼이나 링크를 넣지 않는다. 그런 내용에는 `Popover`를 쓴다.

## InfoTooltip

라벨 옆 물음표 도움말.

- 마우스를 올리거나, 키보드로 포커스하거나, 누르면 열린다. 터치 화면에서는 눌러서 연다.
- 누르면 마우스를 치워도 남는다. 다시 누르거나 바깥을 누르거나 ESC를 누르면 닫힌다.
- 내용은 닫혀 있어도 물음표의 설명으로 이어져 스크린리더가 읽는다.
- 다른 버튼이나 글자에 붙이는 힌트는 `Tooltip`, 안에서 조작할 내용은 `Popover`를 쓴다.

```tsx
<label htmlFor="cycle">정산 주기</label>
<InfoTooltip aria-label="정산 주기 도움말" content={<>영업일 기준 <b>D+2</b></>} />
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `content` (필수) | `ReactNode` |  | 도움말 내용. 강조나 줄바꿈을 넣을 수 있다. 버튼이나 링크는 누를 수 없으므로 넣지 않는다(필요하면 `Popover`). 닫혀 있어도 읽히도록 숨긴 사본을 함께 그리므로 `id`를 넣지 않는다. |
| `position` | `"top" \| "bottom" \| "left" \| "right"` | `"top"` | 뜨는 방향. 공간이 부족하면 반대편으로 바뀐다. |
| `aria-label` | `string` | `"Help"` | 물음표의 이름. 한 화면에 여럿이면 "정산 주기 도움말"처럼 무엇의 도움말인지 적는다. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `info-tooltip` |  |
| `info-tooltip-content` |  |
