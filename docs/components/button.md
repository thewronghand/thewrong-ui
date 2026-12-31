<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Button

저장·취소·삭제 같은 일반 버튼과 버튼 모양 링크.

```tsx
import { Button } from "@thewrong/ui/button";
```

추가로 설치할 패키지가 없다.

## 언제 어떻게 쓰나

- 저장·취소·삭제 같은 일반 버튼에 쓴다. 모양을 직접 정하는 블록·손잡이·행에는 `UnstyledButton`을 쓴다.
- 폼을 제출하는 버튼에는 `type="submit"`을 준다. 생략하면 폼 안에서도 제출하지 않는다.
- 저장 중에는 `disabled`가 아니라 `loading`을 준다. 포커스를 유지한 채 중복 클릭을 막는다.
- 페이지 이동은 `as="a"`와 `href`로 쓴다.
- 문장 속 링크 모양은 `appearance="link"`이며 `size`와 `display`를 무시한다. 기본 `<button>`은 줄 끝에서 통째로 넘어가므로 짧게 쓴다.
- 결제·전송처럼 되돌릴 수 없는 작업에는 `clickThrottleMs`로 더블클릭을 막는다.
- 꺼진 이유는 `Tooltip`으로 감싸 알린다.

## Button

기본 버튼. `variant`(primary/secondary/tertiary/danger) × `appearance`(filled/outlined/transparent)
× `size`(mini/small/medium/large) 조합으로 표현한다.

- `type`의 기본값은 `"button"`이다. 폼을 제출하는 버튼에는 `type="submit"`을 준다.
- `loading`이거나 `clickThrottleMs`로 막힌 동안에는 네이티브 `disabled` 대신 `aria-disabled`를 써서 키보드 포커스를 유지한다.
  `disabled`를 함께 주면 포커스가 빠지므로 로딩에는 `loading`만 준다.
- 저장·정산·전송 같은 **비가역 async 액션**에는 `clickThrottleMs`로 더블클릭을 막는다.
- 모달 푸터·모바일 등 부모 폭을 채워야 하면 `display="block"`.
- 시각은 버튼이지만 실제 이동이 필요하면 `as="a"` + `href`(링크로 렌더, loading/disabled 동일 동작).
  비활성인 링크는 눌리지 않게 `pointer-events: none`을 써서 금지 커서가 나오지 않는다. 커서가 필요하면 `cursor: not-allowed`인 요소로 감싼다.
- `appearance="link"`는 문장 안에 배치하며 size와 display를 무시하고 부모 글자 크기·줄높이·글꼴을 상속한다.
  `font-[inherit]`는 font-family만 상속하며, 글자 굵기는 기본 CSS(preflight)의 폼 컨트롤 상속 규칙을 따른다.
  `as="a"`는 문장 사이에서 줄바꿈되며, 기본 button은 브라우저의 인라인 블록으로 배치된다.
- link의 `color="inherit"`는 부모 글자색을 쓴다. 부모가 배경 대비를 확보해야 하며 그렇지 않으면 기본 variant 색을 쓴다.
- 포커스 링이 가려지지 않도록 버튼 사이에 최소 4px 간격을 둔다.
- primary 채움 버튼의 포커스 링 안쪽 띠는 표면 배경색이다. 다른 배경에서는 띠가 보일 수 있으므로 필요하면 style의 `--tw-ring-offset-color`를 배경색으로 지정한다.
- 크기와 색상은 `className`으로 덮어쓸 수 있다.

```tsx
<Button onClick={save}>저장</Button>
<Button variant="danger" appearance="outlined" onClick={remove}>삭제</Button>
<Button display="block" loading={isSaving} clickThrottleMs={1000} type="submit">제출</Button>
<Button as="a" href="/list">목록으로</Button>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `type` | `"button" \| "submit" \| "reset"` | `"button"` | 폼을 제출하려면 "submit"을 준다. |
| `variant` | `"primary" \| "secondary" \| "tertiary" \| "danger"` | `"primary"` | 색 역할. 되돌릴 수 없는 작업은 danger. |
| `appearance` | `"filled" \| "outlined" \| "transparent" \| "link"` | `"filled"` | 채움 정도. |
| `color` | `"inherit"` |  | link에서만 부모 글자색을 상속한다. 부모는 배경 대비를 확보해야 하며, 필요하면 기본 variant 색을 사용한다. |
| `size` | `"mini" \| "small" \| "medium" \| "large"` | `"medium"` | link 모양에서는 크기 대신 부모의 글자 크기·줄높이·글꼴을 상속한다. 굵기는 기본 CSS의 폼 컨트롤 상속 규칙을 따른다. |
| `display` | `"inline" \| "block"` | `"inline"` | link 모양에서는 block도 무시하고 문장 안에 배치한다. |
| `loading` | `boolean` | `false` | 스피너를 보이고 클릭과 제출을 막는다. 키보드 포커스는 유지한다. |
| `clickThrottleMs` | `number` | `0` | 클릭 후 N ms 동안 추가 클릭 무시 — 더블클릭 방지. |
| `leadingIcon` | `ReactNode` |  | 글자 앞 아이콘. 로딩 중에는 스피너로 바뀐다. |
| `trailingIcon` | `ReactNode` |  | 글자 뒤 아이콘. 로딩 중에는 숨긴다. |
| `as` | `"a"` |  | 링크로 그린다. `href`와 함께 준다. |

표에 없는 네이티브 HTML 속성도 그대로 전달한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `button` | `variant:primary \| secondary \| tertiary \| danger`, `appearance:filled \| outlined \| transparent \| link`, `size:mini \| small \| medium \| large`, `pending` |
