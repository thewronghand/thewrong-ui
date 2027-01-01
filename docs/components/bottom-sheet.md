<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# BottomSheet

화면 아래에서 올라오는 시트. 끌어내려 닫을 수 있다.

```tsx
import { BottomSheet } from "@thewrong/ui/bottom-sheet";
```

함께 설치할 패키지: `motion`

## 언제 어떻게 쓰나

- 화면 폭과 상관없이 언제나 시트다. 넓은 화면에서 모달이나 드로어로 바꾸려면 `ResponsiveOverlay`를 쓴다.
- 본문에는 기본 여백이 없다. 글이나 폼을 넣을 때는 `padding="medium"`을 준다.
- 저장·취소 버튼은 `footer`에 `ModalActions`를 넣는다.
- 날짜 선택처럼 스스로 시트가 되는 컴포넌트는 시트 안에서 popover로 열린다.
- 시트 위에 시트를 쌓지 않는다. 더 깊은 화면은 `subView`에 `ModalSubView`를 넣는다.

## BottomSheet

화면 아래에서 올라오는 시트. 화면 폭과 상관없이 언제나 시트다.

- 손잡이를 아래로 100px 넘게 끌거나 빠르게 튕기면 닫힌다. 본문에서 시작한 끌기는 스크롤로만 쓴다.
- 넓은 화면에서는 폭 640px까지만 넓어지고 가운데에 놓인다.
- 포커스, ESC, 백드롭, 서브뷰의 규칙은 `Modal`과 같다.

```tsx
<BottomSheet open={open} onOpenChange={setOpen} title="정렬" padding="medium">
  <Radio.Group … />
</BottomSheet>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  |  |
| `padding` | `"none" \| "small" \| "medium" \| "large"` | `"none"` | 본문 안쪽 여백. 기본은 여백 없이 내용이 끝까지 닿는다. |
| `open` | `boolean` |  | 열림 상태. |
| `onOpenChange` | `(open: boolean) => void` |  | 열림 상태가 바뀌어야 할 때 새 상태로 호출한다. 닫기 버튼·ESC·백드롭·드래그는 `false`를 보낸다. |
| `onClose` | `() => void` |  | 닫아야 할 때 호출한다. `onOpenChange`와 함께 주면 둘 다 호출한다. |
| `title` | `string` |  | 머리글 제목이자 대화상자의 접근성 이름. 머리글 없이 쓰면 `aria-label`로 이름을 준다. |
| `aria-label` | `string` |  | 스크린리더가 읽는 대화상자의 이름. `title`과 함께 주면 이것을 읽는다. |
| `initialFocus` | `RefObject<HTMLElement \| null>` |  | 열릴 때 우선 포커스할 내부 요소. 없거나 포커스할 수 없으면 autoFocus 요소나 첫 tabbable에 포커스한다. |
| `describedBy` | `string` |  | 설명할 요소의 id. 기본은 연결하지 않으며 서브뷰가 열린 동안에는 연결을 해제한다. |
| `dismissible` | `boolean` | `true` | false면 ESC, 백드롭, 닫기 버튼, 드래그로 닫히지 않는다. |
| `trapFocus` | `boolean` | `true` | false면 Tab 가두기, 배경 포커스 복귀와 레이어·토스트 제거로 body에 유실된 포커스 복구를 끈다. 초기 포커스와 닫힐 때의 복원 규칙은 유지한다 — 닫는 시점에 포커스가 패널·부유 레이어 안이거나 body이면 열기 직전 요소로 복원하고, 소비자가 배경의 다른 요소로 옮겨 둔 포커스는 그대로 둔다. ModalSubView에도 같은 설정이 적용된다. |
| `onExitComplete` | `() => void` |  | 닫힘 모션이 끝난 뒤 호출한다. open을 false로 바꾸지 않고 컴포넌트를 언마운트하면 호출되지 않는다. |
| `loading` | `boolean` |  | 본문을 불러오는 중인지. 빈 폼을 그려 둔 채 `true`를 주면 본문만 덮고 조작을 막는다. 머리글의 닫기 버튼과 `footer`는 그대로 쓸 수 있다. 덮는 규칙은 `LoadingOverlay`와 같다. 끝나면 `initialFocus`나 덮이기 전에 포커스하던 본문의 요소로 포커스가 간다. 푸터는 본문이 아니다. `initialFocus`는 빈 폼에도 있는 요소를 가리켜야 한다. 값이 온 뒤에야 나타나는 요소로는 가지 않는다. |
| `loadingMessage` | `string` | `"Loading"` | 본문을 덮는 동안 보일 문구. 빈 문자열이면 스크린리더만 "Loading"으로 읽는다. |
| `footer` | `ReactNode` |  | 푸터 영역. 스크롤 영역 밖에 고정되고 본문만 스크롤된다. |
| `subView` | `ReactNode` |  | 본문을 덮으며 오른쪽에서 들어오는 화면. `ModalSubView`를 넘긴다. 본문의 스크롤 위치와 상관없이 전체를 덮는다. |
| `className` | `string` |  | 패널 루트에 병합되는 클래스. 인스턴스별로 배경·여백 등을 덮을 때 쓴다. `cn`(tailwind-merge)으로 병합되어 같은 속성은 이 값이 이긴다. 백드롭에는 적용되지 않는다. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `bottom-sheet` | `closing` |
| `bottom-sheet-backdrop` | `closing` |
| `bottom-sheet-handle` |  |
| `bottom-sheet-header` |  |
| `bottom-sheet-title` |  |
| `bottom-sheet-close` |  |
| `bottom-sheet-body` |  |
| `bottom-sheet-footer` |  |
