<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Popover

클릭으로 여닫는 자유 콘텐츠.

```tsx
import { Popover } from "@thewrong/ui/popover";
```

함께 설치할 패키지: `motion`, `@floating-ui/react`

## 언제 어떻게 쓰나

- 메뉴나 작은 폼처럼 안에서 조작하는 내용에 쓴다. 읽기만 하는 짧은 힌트에는 `Tooltip`을 쓴다.
- `trigger`에 `Button`을 그대로 준다. 직접 만든 버튼 컴포넌트는 함수로 감싸 받은 props를 펼친다.

## Popover

Popover — `@floating-ui/react` 기반.

- **클릭 토글** + 외부 클릭/ESC 자동 닫힘(useDismiss)
- **자동 flip / shift**: 공간 부족하면 반대편으로, viewport 경계로 clamp
- **스크롤/resize 자동 추적**(autoUpdate)
- **Portal 렌더**: 부모 overflow:hidden에 잘리지 않음

클릭으로 여닫는 자유 콘텐츠(헤더 드롭다운·메뉴)에 쓴다. 짧은 텍스트 힌트는 `Tooltip`,
물음표 아이콘 도움말은 `InfoTooltip`을 쓸 것.

```tsx
<Popover
  trigger={<Button variant="secondary">더보기</Button>}
  content={(close) => (
    <button onClick={() => { edit(); close(); }}>수정</button>
  )}
/>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `trigger` (필수) | `ReactNode \| ((props: PopoverTriggerProps) => ReactNode)` |  | 팝오버를 여는 트리거. 세 가지로 줄 수 있다. - `Button`·`UnstyledButton`·`<button>`·`<a href>`: 그 요소가 그대로 트리거가 된다. 감싸는 요소가 없다. - 글자·아이콘 같은 비대화형 노드: 키보드로 누를 수 있는 `role="button"` 요소로 감싼다. - 함수: 직접 만든 버튼 컴포넌트에 쓴다. 받은 props를 실제 버튼에 모두 펼치고 ref도 전달한다. `trigger={(props) => <MyButton {...props}>메뉴</MyButton>}` |
| `content` (필수) | `ReactNode \| ((close: () => void) => ReactNode)` |  | 팝오버 내용. 함수로 주면 `close` 콜백을 주입받아 내부에서 팝오버를 닫을 수 있다 (예: 메뉴 항목 클릭 후 닫기). ReactNode를 그대로 줘도 된다. |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | 배치 방향. floating-ui 기반이라 공간 부족 시 자동 flip된다. |
| `open` | `boolean` |  | 지정하면 열림 상태를 제어한다. 생략하면 내부 상태를 사용한다. |
| `defaultOpen` | `boolean` | `false` | 제어하지 않을 때의 처음 열림 상태. |
| `onOpenChange` | `(open: boolean) => void` |  | 열림 상태가 바뀌어야 할 때 새 상태로 호출한다. |
| `className` | `string` |  | 팝오버 카드(콘텐츠 박스)에 병합되는 클래스. 배경·패딩·폭 등을 덮을 때 쓴다. `cn`(tailwind-merge)으로 병합된다. 위치를 잡는 바깥 wrapper(floating-ui 제어)에는 적용 안 됨. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `popover` | `side:top \| right \| bottom \| left`, `closing` |
