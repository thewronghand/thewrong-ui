<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# CoachMark

화면에 있는 요소를 강조하고 그 옆에 띄우는 안내.

```tsx
import { CoachMark } from "@thewrong/ui/coach-mark";
```

함께 설치할 패키지: `@floating-ui/react`

## 언제 어떻게 쓰나

- 처음 쓰는 사람에게 화면의 사용법을 순서대로 알려 줄 때 쓴다. 눌러서 여는 내용은 `Popover`, 짧은 힌트는 `Tooltip`이다.
- 단계의 순서는 앱이 정한다. `CoachMark` 하나를 그려 두고 `step`, `target`, 내용을 바꾼다. 단계마다 따로 그리면 옮겨 가지 않고 닫혔다 다시 열린다.
- 대상과 바깥을 그대로 쓸 수 있다. 바깥을 눌러도 닫히지 않으므로 그만두는 길을 `onOpenChange`로 연다.
- 모달 안의 요소를 가리킬 때는 모달 안에 그린다. 그래야 스크린 리더가 단계를 읽는다.
- `Popover` 안의 요소를 가리킬 때는 그 `content` 안에 그린다. 밖에 그리면 말풍선의 버튼을 누르는 것이 팝오버의 바깥을 누르는 것이 되어 팝오버가 닫힌다.
- 모달의 내용처럼 늦게 생기는 대상은 `ref={setField}`로 받은 요소를 `useState`에 담아 `target`에 넘긴다. ref 객체는 채워져도 화면을 다시 그리지 않는다.
- 진행률처럼 `children`만 바뀌면 스크린 리더가 다시 읽지 않는다. 새로 읽혀야 하는 안내면 `step`이나 `title`도 바꾼다.
- 상자는 `Popover`와 같은 이름표(`popover`)를 써서 테마의 모양과 여닫는 움직임이 같다. 강조 테두리는 `coach-mark-ring`, 꼬리는 `coach-mark-arrow`로 꾸민다. 꼬리의 선은 `color`, 면은 `fill`이고, 적지 않으면 상자의 테두리와 바탕을 따른다.

## CoachMark

화면에 이미 있는 요소를 테두리로 강조하고 그 옆에 안내를 띄운다. 처음 쓰는 사람에게 순서대로 알려 줄 때 쓴다.

- **단계의 순서는 앱이 정한다.** `target`과 내용을 바꾸면 말풍선이 옮겨 간다. 하나만 그려 두고 `step`을 바꾼다.
- **화면을 막지 않는다.** 대상과 바깥을 그대로 누르고 입력할 수 있고, 바깥을 눌러도 닫히지 않는다.
- **포커스를 가져가지 않는다.** 열리거나 단계가 바뀌면 스크린 리더가 한 번 읽고, Tab으로 들어갈 수 있다. 모달 안의 요소를 가리키면 모달의 Tab 순서에 든다.
- **대상을 따라간다.** 보이지 않으면 열릴 때 보이는 곳으로 스크롤하고, 그 뒤에 가려지거나 사라지면 다시 보일 때까지 숨는다.
  대상이 모달이나 서브뷰, 배경이 있는 `ActionToast`에 덮여 있는 동안에도 숨는다.
- 모달 안의 요소를 가리킬 때는 모달 안에 그린다. 모달 밖의 알림 영역은 스크린 리더가 읽지 않는다.
- `Popover` 안의 요소를 가리킬 때는 그 `content` 안에 그린다. 밖에 그리면 말풍선을 누르는 것이 바깥을 누르는 것이 되어 팝오버가 닫힌다.
- 눌러서 여는 내용은 `Popover`, 짧은 힌트는 `Tooltip`을 쓴다.

```tsx
<CoachMark
  open={step === 1}
  onOpenChange={stop}
  target={formatRef}
  step={1}
  stepCount={3}
  title="파일 형식"
  actions={<Button size="small" onClick={next}>다음</Button>}
>
  어디서나 열 수 있는 형식이에요.
</CoachMark>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `open` (필수) | `boolean` |  | 열림 상태. 앱이 정한다. |
| `target` (필수) | `CoachTarget` |  | 강조할 요소. 요소를 그대로 주거나 ref를 준다. `null`이면 말풍선을 그리지 않는다. 모달의 내용처럼 늦게 생기는 요소는 콜백 ref로 받아 `useState`에 담아 넘긴다. ref 객체는 채워져도 화면을 다시 그리지 않아, 다른 까닭으로 다시 그려질 때까지 말풍선이 뜨지 않는다. |
| `onOpenChange` | `(open: boolean) => void` |  | X를 누르거나 말풍선 안에 포커스가 있을 때 ESC를 누르면 `false`로 부른다. 바깥을 눌러도, 대상이 가려지거나 사라져도 부르지 않는다. 주지 않으면 X를 그리지 않고 ESC도 가져가지 않는다. |
| `placement` | `"top" \| "bottom" \| "left" \| "right"` | `"bottom"` | 뜨는 쪽. 자리가 없으면 반대쪽, 옆쪽 순으로 옮긴다. |
| `step` | `number` |  | 지금 단계. 1부터 센다. `stepCount`와 함께 줄 때만 "3/7"처럼 보인다. |
| `stepCount` | `number` |  | 전체 단계의 수. |
| `title` | `ReactNode` |  | 제목. 스크린 리더가 말풍선의 이름으로 읽는다. |
| `children` | `ReactNode` |  | 안내하는 글. `Progress`처럼 글이 아닌 것도 넣을 수 있다. 이것만 바뀌면 스크린 리더가 다시 읽지 않는다. |
| `actions` | `ReactNode` |  | 아래 오른쪽에 놓는 버튼들. |
| `className` | `string` |  | 말풍선 상자에 병합되는 클래스. 폭이나 배경을 덮을 때 쓴다. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `coach-mark` | `side:top \| right \| bottom \| left` |
| `coach-mark-ring` | `closing` |
| `coach-mark-arrow` | `closing` |
| `coach-mark-title` |  |
| `coach-mark-body` |  |
| `coach-mark-step` |  |
| `coach-mark-actions` |  |
