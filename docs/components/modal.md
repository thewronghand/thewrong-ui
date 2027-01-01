<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Modal

화면 가운데에 뜨는 대화상자.

```tsx
import { Modal, ModalSubView, StandardModal, ModalActions } from "@thewrong/ui/modal";
```

함께 설치할 패키지: `motion`

## 언제 어떻게 쓰나

- 저장·취소 버튼이 있는 폼에는 `StandardModal`, 자유로운 구성에는 `Modal`을 쓴다.
- 모바일에서도 가운데에 뜬다. 바텀시트로 바꾸려면 `ResponsiveOverlay`를 쓴다.
- 열고 나서 값을 불러오는 폼은 빈 폼을 바로 그리고 `loading`을 준다. 본문을 스피너로 바꾸면 값이 올 때 높이가 튄다.
- 편집 화면을 모달 위에 쌓지 않는다. 더 깊은 화면은 `ModalSubView`로 넘긴다.
- 삭제나 버리기처럼 잃는 것이 있는 확인은 모달 위라도 `useConfirm`으로 묻는다. 폼이 함께 필요해 `StandardModal`로 만들면 처음 포커스를 취소에 둔다. `secondaryAction.ref`와 `initialFocus`에 같은 ref를 준다.
- `size`는 내용으로 고른다. 확인과 입력 1~2개는 `small`, 한 열로 쌓는 폼은 `medium`, 두 열 폼은 `large`, 열이 많은 표나 좌우로 나눈 화면은 `xlarge`다. 배치하는 법과 페이지로 보낼 때는 [화면 구성](../patterns.md)의 "모달의 크기와 배치"에 있다.
- 너비는 애니메이션하지 않는다. `size`를 주면 내용이 바뀌어도 폭이 그대로다. `widthPx`는 맞는 단계가 없을 때만 쓴다.
- 높이가 바뀌는 본문은 `AnimatedHeight`로 감싼다.
- `ModalSubView`의 내용은 부모 본문보다 길지 않게 한다.
- 설명은 자동으로 연결하지 않는다. 필요하면 `describedBy`에 요소 id를 준다.
- 머리글 없이 쓰면 `aria-label`로 이름을 준다. 이름이 없으면 스크린리더가 무슨 창인지 읽지 못한다.

## Modal

화면 가운데에 뜨는 대화상자. 화면 폭과 상관없이 언제나 가운데에 뜬다.
좁은 화면에서 바텀시트로 바꾸려면 `ResponsiveOverlay`를 쓴다.

열리면 `initialFocus`를 우선하며, 미지정 시 기존 autoFocus 또는 첫 tabbable에 포커스한다.
제목과 활성 닫기 버튼이 있으면 닫기 버튼이 첫 tabbable이다.
`initialFocus`는 열 때만 적용한다. 서브뷰와 함께 열린 경우 서브뷰를 닫으면
기본 규칙에 따라 포커스하며, 제목과 활성 닫기 버튼이 있으면 닫기 버튼으로 간다.
지정 대상으로 포커스를 옮길 때만 `canTrap()`을 확인해 이미 열린 상위 레이어의 포커스를 지킨다.

**높이 변화**: 콘텐츠 높이가 변하는 인터랙션(토글/조건부 영역)은 본문을 `<AnimatedHeight>`로
감싸면 높이가 부드럽게 이행된다. 미적용 시 instant jump.

**너비는 고정한다**: 너비를 애니메이션하면 가운데 정렬의 기준점이 함께 움직여 한쪽으로 밀려 보인다.
`size`로 고정하고, 맞는 단계가 없을 때만 `widthPx`를 쓴다.

**레이어드 오버레이**: ESC/백드롭은 `overlayStack`에서 자신이 top일 때만 반응한다.
ActionToast나 열린 ModalSubView가 위에 떠 있으면 자동으로 양보된다.
편집 화면은 모달 위에 쌓지 않고 ModalSubView로 넘긴다. 잃는 것이 있는 확인만 모달 위에 useConfirm으로 띄운다.

**포커스 트랩**: `aria-controls`로 연결된 Floating UI 포털 또는 `data-focus-trap-layer`가
붙은 포털만 부유 레이어로 인정한다. 연결을 알 수 없는 포털의 Tab은 모달로 돌아오므로
해당 포털에 표식을 붙이거나 `trapFocus={false}`를 사용한다. 표식은 문서 전체에서 찾으므로
현재 트랩에 편입할 포털에만 붙인다. `role="dialog"` + `aria-modal="true"`인 포털(서드파티
다이얼로그 등)은 표식이 있어도 편입하지 않으므로 `trapFocus={false}`를 사용한다.
가드 없는 부유 레이어(Popover·표식 포털)는 트리거 바로 뒤가 아니라 모달의
모든 tabbable 뒤에 붙는다. 포털 DOM 위치와 무관하게 순환을 일정하게 하기 위해 트리거에서
Tab을 누르면 다음 필드로 가고, 패널은 한 바퀴의 마지막에 지난다. 열자마자 패널을 조작하려면
패널 안으로 바로 포커스를 옮기는 컴포넌트나 Select·DatePicker처럼 floating-ui 포커스 관리가 있는 패널을 쓴다.
액션 토스트가 top이면 트랩은 양보하며, 그동안에는 Tab이 모달 밖으로 나갈 수 있다
(`backdrop: false` 알림성 토스트 포함). Tab으로 모달 밖에 떨어진 포커스는 고리로 되돌리고,
마우스로 옮긴 포커스는 건드리지 않는다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  |  |
| `size` | `"small" \| "medium" \| "large" \| "xlarge"` |  | 폭의 단계. 지정하지 않으면 내용 폭에 맞추므로, 조작하는 동안 폭이 흔들리지 않게 되도록 지정한다. 화면보다 넓으면 화면에 맞게 줄어든다. - `small`(400px): 확인, 짧은 안내, 입력 1~2개 - `medium`(480px): 한 열로 쌓는 폼과 상세, 긴 글 - `large`(640px): 두 열로 놓는 폼, 열이 서너 개인 표 - `xlarge`(960px): 열이 많은 표, 목록과 상세처럼 좌우로 나눈 화면 |
| `widthPx` | `number` |  | 맞는 `size`가 없을 때 직접 적는 폭(px). 함께 주면 `size`를 이긴다. |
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

## ModalSubView

모달 본문 위에 우측에서 슬라이드 인 하는 서브뷰.

부모(`Modal`, `Drawer`, `BottomSheet`)의 본문 영역을 `absolute inset-0`로 덮어 한 번에 한 화면만
보이게 한다. 시트 위에 시트를 겹치는 어색함 없이 자연스러운 푸시 네비.
(레이어드 모달 회피)

부모의 `subView`에 넘긴다. 본문의 스크롤 위치와 상관없이 본문 전체를 덮는다.

**높이 정책 — 서브뷰 콘텐츠 ≤ 부모 모달 콘텐츠**: 서브뷰는 부모 시트 영역을 `absolute inset-0`로
덮으므로 부모 시트의 높이를 그대로 물려받는다. 모달 너비를 애니메이션하지 않는 것과 같은 이유로
시트 높이도 서브뷰 진입 때마다 출렁이게 하지 않는다. 따라서 **서브뷰 콘텐츠 높이는 부모 모달
본문 높이와 같거나 작게** 설계하는 것을 권장한다. "작은 모달인데 서브뷰에만 아주 긴 내용"이
들어가면 서브뷰 안에서만 스크롤이 생겨 부모와 높이가 어긋나 보인다. 긴 목록은 부모 모달 자체를
그만큼 키우거나(`size`/콘텐츠 양 조정), 별도 페이지/Drawer로 분리할 것.

**포커스**: 열리면 뒤로 가기 버튼에 포커스하고 닫히면 연 요소로 돌아간다. 열린 동안 Tab은
서브뷰와, 서브뷰가 덮지 않은 부모 시트 영역(헤더·footer 등)을 DOM 순서로 돈다. 덮인 본문으로는
가지 않는다 — 화면에 보이고 마우스로 누를 수 있는 요소는 키보드로도 닿아야 하기 때문이다.
부모와 서브뷰가 같은 커밋에서 함께 열리는 경우도 지원한다.

**ESC 동작**: SubView가 열려있는 동안 ESC는 SubView의 `onOpenChange(false)`와 `onBack`을 부르고 모달은 유지된다.
부모가 열린 서브뷰에 양보하므로 부모와 동시에 열려도 서브뷰부터 닫힌다.

```tsx
const [subOpen, setSubOpen] = useState(false);

<Modal
  open={open}
  onOpenChange={setOpen}
  title="한도 수정"
  subView={
    <ModalSubView open={subOpen} onOpenChange={setSubOpen} title="변경 이력">
      <AuditLogList ... />
    </ModalSubView>
  }
>
  <button onClick={() => setSubOpen(true)}>변경 이력 보기</button>
</Modal>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `open` (필수) | `boolean` |  | 열림 상태. |
| `children` (필수) | `ReactNode` |  |  |
| `onOpenChange` | `(open: boolean) => void` |  | 뒤로가기 버튼이나 ESC로 닫아야 할 때 `false`로 호출한다. |
| `onBack` | `() => void` |  | 뒤로가기 버튼이나 ESC를 누르면 호출한다. `onOpenChange`와 함께 주면 둘 다 호출한다. |
| `title` | `ReactNode` |  | 서브뷰 머리글 제목. |
| `headerRight` | `ReactNode` |  | 헤더 우측에 추가 액션. 예: 새로고침 버튼. |
| `bodyPadded` | `boolean` | `true` | 바디 스크롤 컨테이너에 좌우 margin(mx-4)을 부여해 스크롤바가 시트 가장자리가 아닌 안쪽에 떠 있는 모양을 만든다. 본 Modal의 bodyPadded와 동일 정책. 디폴트 true. 본문이 카드/테이블처럼 가장자리까지 가야 하면 false로 끄고 호출부가 padding 책임. |
| `contentPadded` | `boolean` | `true` | children을 px-4 py-5 wrapper로 자동 감싼다 (StandardModal과 동일 정책). 호출부가 자체 padding을 가지면 false로 끌 것. 디폴트 true. |
| `variant` | `"full" \| "drawer"` | `"full"` | 표시 방식. - "full" (기본): 부모 시트를 통째로 덮으며 우측에서 슬라이드 인. - "drawer": 백드롭 + 우측 일부 영역만 차지하는 사이드 드로어. 부모 본문이 백드롭 뒤로 흐릿하게 보이며 드로어는 우측에서 슬라이드 인. |

## StandardModal

표준 폼 모달 — Modal 위에 표준 footer + 본문 padding을 강제로 입힌 고수준 컴포넌트.

80% 폼 모달 케이스를 한 번에 표준화한다. 비대칭 액션도 `leftAction` 으로 커버.
`loading`인 동안에는 주 액션도 비활성이다. 아직 오지 않은 값을 저장하지 않게 한다.

자유도가 더 필요한 케이스(footer 자체 자유 배치, 본문에 다른 인터랙션 영역)는
base `Modal`로 직접 내려가서 footer/bodyPadded prop을 자유롭게 쓸 것.

```tsx
<StandardModal
  open={open}
  onOpenChange={setOpen}
  title="역할 수정"
  primaryAction={{ label: "저장", onClick: handleSave, loading: isSaving }}
  secondaryAction={{ label: "닫기", onClick: () => setOpen(false) }}
>
  <Input ... />
</StandardModal>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `children` (필수) | `ReactNode` |  |  |
| `bodyNoPadding` | `boolean` | `false` | 본문 자동 padding(`px-4 py-5`)을 끄고 호출부가 직접 padding 책임진다. 본문이 카드/테이블/이미지처럼 자체 가장자리까지 가야 하는 경우. |
| `title` | `string` |  | 머리글 제목이자 대화상자의 접근성 이름. 머리글 없이 쓰면 `aria-label`로 이름을 준다. |
| `className` | `string` |  | 패널 루트에 병합되는 클래스. 인스턴스별로 배경·여백 등을 덮을 때 쓴다. `cn`(tailwind-merge)으로 병합되어 같은 속성은 이 값이 이긴다. 백드롭에는 적용되지 않는다. |
| `aria-label` | `string` |  | 스크린리더가 읽는 대화상자의 이름. `title`과 함께 주면 이것을 읽는다. |
| `size` | `"small" \| "medium" \| "large" \| "xlarge"` |  | 폭의 단계. 지정하지 않으면 내용 폭에 맞추므로, 조작하는 동안 폭이 흔들리지 않게 되도록 지정한다. 화면보다 넓으면 화면에 맞게 줄어든다. - `small`(400px): 확인, 짧은 안내, 입력 1~2개 - `medium`(480px): 한 열로 쌓는 폼과 상세, 긴 글 - `large`(640px): 두 열로 놓는 폼, 열이 서너 개인 표 - `xlarge`(960px): 열이 많은 표, 목록과 상세처럼 좌우로 나눈 화면 |
| `loading` | `boolean` |  | 본문을 불러오는 중인지. 빈 폼을 그려 둔 채 `true`를 주면 본문만 덮고 조작을 막는다. 머리글의 닫기 버튼과 `footer`는 그대로 쓸 수 있다. 덮는 규칙은 `LoadingOverlay`와 같다. 끝나면 `initialFocus`나 덮이기 전에 포커스하던 본문의 요소로 포커스가 간다. 푸터는 본문이 아니다. `initialFocus`는 빈 폼에도 있는 요소를 가리켜야 한다. 값이 온 뒤에야 나타나는 요소로는 가지 않는다. |
| `onClose` | `() => void` |  | 닫아야 할 때 호출한다. `onOpenChange`와 함께 주면 둘 다 호출한다. |
| `widthPx` | `number` |  | 맞는 `size`가 없을 때 직접 적는 폭(px). 함께 주면 `size`를 이긴다. |
| `open` | `boolean` |  | 열림 상태. |
| `onOpenChange` | `(open: boolean) => void` |  | 열림 상태가 바뀌어야 할 때 새 상태로 호출한다. 닫기 버튼·ESC·백드롭·드래그는 `false`를 보낸다. |
| `initialFocus` | `RefObject<HTMLElement \| null>` |  | 열릴 때 우선 포커스할 내부 요소. 없거나 포커스할 수 없으면 autoFocus 요소나 첫 tabbable에 포커스한다. |
| `describedBy` | `string` |  | 설명할 요소의 id. 기본은 연결하지 않으며 서브뷰가 열린 동안에는 연결을 해제한다. |
| `dismissible` | `boolean` | `true` | false면 ESC, 백드롭, 닫기 버튼, 드래그로 닫히지 않는다. |
| `trapFocus` | `boolean` | `true` | false면 Tab 가두기, 배경 포커스 복귀와 레이어·토스트 제거로 body에 유실된 포커스 복구를 끈다. 초기 포커스와 닫힐 때의 복원 규칙은 유지한다 — 닫는 시점에 포커스가 패널·부유 레이어 안이거나 body이면 열기 직전 요소로 복원하고, 소비자가 배경의 다른 요소로 옮겨 둔 포커스는 그대로 둔다. ModalSubView에도 같은 설정이 적용된다. |
| `onExitComplete` | `() => void` |  | 닫힘 모션이 끝난 뒤 호출한다. open을 false로 바꾸지 않고 컴포넌트를 언마운트하면 호출되지 않는다. |
| `loadingMessage` | `string` | `"Loading"` | 본문을 덮는 동안 보일 문구. 빈 문자열이면 스크린리더만 "Loading"으로 읽는다. |
| `subView` | `ReactNode` |  | 본문을 덮으며 오른쪽에서 들어오는 화면. `ModalSubView`를 넘긴다. 본문의 스크롤 위치와 상관없이 전체를 덮는다. |
| `primaryAction` | `StandardModalAction` |  | 우측 주 액션. 보통 "저장" / "확인" 등. variant 기본 primary. |
| `secondaryAction` | `StandardModalAction` |  | 우측 보조 액션. 보통 "취소" / "닫기". variant 기본 secondary, appearance 기본 outlined. |
| `leftAction` | `StandardModalAction` |  | 좌측 보조 액션. 비대칭 footer (예: 좌측 "변경이력", 우측 "닫기/저장")가 필요할 때. 일반 모달에서는 미지정. |

## ModalActions

저장·취소 버튼 줄. `Modal`, `Drawer`, `BottomSheet`의 `footer`에 넣는다. `StandardModal`에는 이미 들어 있다.

```tsx
<BottomSheet
  open={open}
  onOpenChange={setOpen}
  title="필터"
  footer={<ModalActions primaryAction={{ label: "적용", onClick: apply }} />}
>
```

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `primaryAction` | `StandardModalAction` |  | 우측 주 액션. 보통 "저장" / "확인" 등. variant 기본 primary. |
| `secondaryAction` | `StandardModalAction` |  | 우측 보조 액션. 보통 "취소" / "닫기". variant 기본 secondary, appearance 기본 outlined. |
| `leftAction` | `StandardModalAction` |  | 좌측 보조 액션. 비대칭 footer (예: 좌측 "변경이력", 우측 "닫기/저장")가 필요할 때. 일반 모달에서는 미지정. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `modal` | `closing` |
| `modal-backdrop` | `closing` |
| `modal-header` |  |
| `modal-title` |  |
| `modal-close` |  |
| `modal-body` |  |
| `modal-footer` |  |
| `modal-sub-view` | `variant:full \| drawer`, `closing` |
| `modal-sub-view-header` |  |
| `modal-sub-view-backdrop` | `closing` |

## 타입

### StandardModalAction

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `label` (필수) | `ReactNode` |  |  |
| `onClick` (필수) | `() => void` |  |  |
| `variant` | `"primary" \| "secondary" \| "tertiary" \| "danger"` |  |  |
| `appearance` | `"filled" \| "outlined" \| "transparent" \| "link"` |  |  |
| `leadingIcon` | `ReactNode` |  | 좌측에 아이콘. 우측 액션엔 거의 안 쓰지만 leftAction(예: 변경이력)에선 자주 사용. |
| `loading` | `boolean` |  |  |
| `disabled` | `boolean` |  |  |
| `ref` | `RefObject<HTMLButtonElement \| null>` |  | 액션 버튼을 initialFocus 대상으로 지정할 때 사용한다. |
