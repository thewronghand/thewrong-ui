<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# ResponsiveOverlay

넓은 화면에서는 모달이나 드로어, 640px 미만에서는 바텀시트.

```tsx
import { ResponsiveOverlay } from "@thewrong/ui/responsive-overlay";
```

함께 설치할 패키지: `motion`

## 언제 어떻게 쓰나

- `variant`로 넓은 화면의 모양을 고르고, 나머지는 그 컴포넌트의 prop을 그대로 준다. `modal`(기본)은 `Modal`, `standard-modal`은 `StandardModal`, `drawer`는 `Drawer`다.
- `size`는 `modal`과 `standard-modal`에만 있다. `drawer`의 폭은 `widthPx`로 주고, 기본값 480px도 `drawer`의 것이다.
- `Modal`, `Drawer`, `BottomSheet`는 화면 폭을 보지 않는다. 폭에 따라 바뀌는 것은 이 컴포넌트뿐이다.
- 짧은 확인처럼 모바일에서도 가운데에 뜨는 편이 나은 것은 `Modal`이나 `StandardModal`을 바로 쓴다.
- 열려 있는 동안 화면을 돌려도 내용은 그대로라 입력하던 값이 남는다.
- 다른 폭에서 바꾸려면 `useMediaQuery`로 직접 `Modal`과 `BottomSheet`를 고른다. 이때는 폭이 바뀌면 내용이 새로 그려진다.

## ResponsiveOverlay

넓은 화면에서는 모달이나 드로어, 640px보다 좁은 화면에서는 바텀시트로 보이는 대화상자.

- 바텀시트일 때 `size`와 `widthPx`는 쓰지 않는다.
- 열려 있는 동안 화면 폭이 바뀌어도 내용은 그대로라 입력하던 값이 남는다.
- 화면 폭과 상관없이 한 가지 모양이면 `Modal`, `Drawer`, `BottomSheet`를 바로 쓴다.

```tsx
<ResponsiveOverlay
  variant="standard-modal"
  open={open}
  onOpenChange={setOpen}
  title="역할 수정"
  primaryAction={{ label: "저장", onClick: save }}
>
  <Input label="이름" />
</ResponsiveOverlay>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  |  |
| `variant` | `"modal" \| "standard-modal" \| "drawer"` | `"modal"` | 넓은 화면(640px 이상)에서 쓸 모양. 나머지 prop은 고른 컴포넌트의 것을 그대로 받는다. |
| `size` | `"small" \| "medium" \| "large" \| "xlarge"` |  | 폭의 단계. 지정하지 않으면 내용 폭에 맞추므로, 조작하는 동안 폭이 흔들리지 않게 되도록 지정한다. 화면보다 넓으면 화면에 맞게 줄어든다. - `small`(400px): 확인, 짧은 안내, 입력 1~2개 - `medium`(480px): 한 열로 쌓는 폼과 상세, 긴 글 - `large`(640px): 두 열로 놓는 폼, 열이 서너 개인 표 - `xlarge`(960px): 열이 많은 표, 목록과 상세처럼 좌우로 나눈 화면 |
| `widthPx` | `number` | `480` | 맞는 `size`가 없을 때 직접 적는 폭(px). 함께 주면 `size`를 이긴다. |
| `bodyPadded` | `boolean` | `false` | 바디 스크롤 컨테이너 자체에 좌우 여백을 줘 스크롤바가 가장자리가 아니라 안쪽에 떠 있게 한다. 이 옵션을 켜면 본문에서는 좌우 패딩을 빼고 세로만 둔다. |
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
| `bodyNoPadding` | `boolean` | `false` | 본문 자동 padding(`px-4 py-5`)을 끄고 호출부가 직접 padding 책임진다. 본문이 카드/테이블/이미지처럼 자체 가장자리까지 가야 하는 경우. |
| `primaryAction` | `StandardModalAction` |  | 우측 주 액션. 보통 "저장" / "확인" 등. variant 기본 primary. |
| `secondaryAction` | `StandardModalAction` |  | 우측 보조 액션. 보통 "취소" / "닫기". variant 기본 secondary, appearance 기본 outlined. |
| `leftAction` | `StandardModalAction` |  | 좌측 보조 액션. 비대칭 footer (예: 좌측 "변경이력", 우측 "닫기/저장")가 필요할 때. 일반 모달에서는 미지정. |
| `padding` | `"none" \| "small" \| "medium" \| "large"` | `"none"` | 본문 안쪽 여백. 기본은 여백 없이 내용이 끝까지 닿는다. |
