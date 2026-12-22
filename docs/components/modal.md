<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Modal

중앙 대화상자. 모바일에서는 바텀시트.

```tsx
import { Modal, ModalSubView, StandardModal } from "@thewrong/ui/modal";
```

함께 설치할 패키지: `motion`

## 언제 어떻게 쓰나

- 저장·취소 버튼이 있는 폼에는 `StandardModal`, 자유로운 구성에는 `Modal`을 쓴다.
- 모달 위에 모달을 쌓지 않는다. 더 깊은 화면은 `ModalSubView`, 재확인은 `ActionToast`로 푼다.
- 너비는 애니메이션하지 않는다. 내용에 따라 폭이 바뀌면 `widthPx`로 고정한다.
- 높이가 바뀌는 본문은 `AnimatedHeight`로 감싼다.
- `ModalSubView`의 내용은 부모 본문보다 길지 않게 한다.
- 설명은 자동으로 연결하지 않는다. 필요하면 `describedBy`에 요소 id를 준다.

## Modal

데스크탑(`sm`+)에서는 중앙 정렬 모달, 모바일에서는 화면 하단에서 올라오는 bottom-sheet으로 동작.
열리면 `initialFocus`를 우선하며, 미지정 시 기존 autoFocus 또는 첫 tabbable에 포커스한다.
제목과 활성 닫기 버튼이 있으면 닫기 버튼이 첫 tabbable이다.
`initialFocus`는 열 때만 적용한다. 서브뷰와 함께 열린 경우 서브뷰를 닫으면
기본 규칙에 따라 포커스하며, 제목과 활성 닫기 버튼이 있으면 닫기 버튼으로 간다.
지정 대상으로 포커스를 옮길 때만 `canTrap()`을 확인해 이미 열린 상위 레이어의 포커스를 지킨다.

- 모바일: 시트가 화면 하단에 붙고 상단 모서리만 둥글다. 핸들 바 표시.
  진입/퇴장 모션은 화면 밖에서 슬라이드 (`y: "100%" → 0 → "100%"`).
- 데스크탑: 중앙 카드. 살짝 위로 올라오면서 페이드 인/아웃.

**높이 변화**: 콘텐츠 높이가 변하는 인터랙션(토글/조건부 영역)은 본문을 `<AnimatedHeight>`로
감싸면 시트 높이가 부드럽게 이행된다. 미적용 시 instant jump.

**너비는 고정한다**: 동적 너비 트랜지션은 데스크탑 중앙 정렬(`translateX(-50%)`)의 기준점과
함께 움직여 한쪽으로 밀리는 부자연스러운 모션이 된다(framer-motion `layout`도 transform 정렬과
충돌). 그래서 높이만 애니메이션하고 너비는 고정하는 것을 정책으로 한다. 콘텐츠 폭이 모드 전환
등으로 변할 수 있으면 `widthPx`로 고정해 시트가 흔들리지 않게 할 것.

**레이어드 오버레이**: ESC/백드롭은 `overlayStack`에서 자신이 top일 때만 반응한다.
ActionToast나 열린 ModalSubView가 위에 떠 있으면 자동으로 양보된다.
모달 위에 또 모달을 쌓는 대신 ModalSubView(푸시 네비)나 ActionToast(재확인)로 푸는 것을 권장.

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
| `open` | `boolean` |  | 열림 상태. |
| `onOpenChange` | `(open: boolean) => void` |  | 열림 상태가 바뀌어야 할 때 새 상태로 호출한다. 닫기 버튼·ESC·백드롭·드래그는 `false`를 보낸다. |
| `onClose` | `() => void` |  | 닫아야 할 때 호출한다. `onOpenChange`와 함께 주면 둘 다 호출한다. |
| `title` | `string` |  | 머리글 제목이자 대화상자의 접근성 이름. |
| `initialFocus` | `RefObject<HTMLElement \| null>` |  | 열릴 때 우선 포커스할 모달 내부 요소. 없거나 포커스할 수 없으면 기존 규칙을 따른다. |
| `describedBy` | `string` |  | 설명할 요소의 id. 기본은 연결하지 않으며 서브뷰가 열린 동안에는 연결을 해제한다. |
| `dismissible` | `boolean` | `true` | false면 ESC, 백드롭, 닫기 버튼과 바텀시트 드래그로 닫히지 않는다. |
| `trapFocus` | `boolean` | `true` | false면 Tab 가두기, 배경 포커스 복귀와 레이어·토스트 제거로 body에 유실된 포커스 복구를 끈다. 초기 포커스와 닫힐 때의 복원 규칙은 유지한다 — 닫는 시점에 포커스가 시트·부유 레이어 안이거나 body이면 열기 직전 요소로 복원하고, 소비자가 배경의 다른 요소로 옮겨 둔 포커스는 그대로 둔다. ModalSubView에도 같은 설정이 적용된다. |
| `onExitComplete` | `() => void` |  | 닫힘 모션이 끝난 뒤 호출한다. open을 false로 바꾸지 않고 컴포넌트를 언마운트하면 호출되지 않는다. |
| `widthPx` | `number` |  | 데스크탑(sm+) 모달의 고정 폭(px). 지정하지 않으면 콘텐츠 폭에 fit (`sm:w-auto`). 모달은 너비를 애니메이션하지 않는 것이 정책이다(컴포넌트 설명 참고). 따라서 콘텐츠 폭이 인터랙션으로 변할 수 있는 모달은 `widthPx`로 폭을 고정해 폭 변동에 따른 시각적 흔들림을 막는다. 폭이 변하지 않는 단순 모달은 생략해 콘텐츠 폭에 맞춰도 된다. 모바일은 무조건 w-full (이 값 무시). |
| `footer` | `ReactNode` |  | 푸터 영역. 지정하면 헤더-바디-푸터 3단 구조로 동작 — 푸터는 스크롤 영역 밖에 고정되고 children(=바디)만 자체 스크롤된다. 미지정이면 children 전체가 한 영역에서 스크롤(기본). |
| `bodyPadded` | `boolean` | `false` | 바디 스크롤 컨테이너 자체에 좌우 패딩을 부여해 스크롤바가 시트 가장자리가 아니라 안쪽에 떠 있는 모양을 만든다. 이 옵션을 켜면 사용처 본문에서는 좌우 패딩을 제거하고 세로만 둘 것. |
| `subView` | `ReactNode` |  | 모달 바디 위에 우측에서 슬라이드 인 하는 서브뷰. ModalSubView 컴포넌트를 그대로 넘기면 된다. 별도 wrapper(scroll-isolated)에 두어 본문 스크롤과 무관하게 viewport 100% 덮음. subView가 있으면 시트 높이가 자동으로 viewport 기준으로 강제된다 (콘텐츠 따라 자라지 않음). |
| `className` | `string` |  | 시트(카드) 루트에 병합되는 클래스. 인스턴스별로 배경·여백 등을 덮을 때 쓴다. `cn`(tailwind-merge)으로 병합되어 같은 속성은 이 값이 이긴다. 백드롭에는 적용되지 않는다. 폭은 `widthPx`로 고정하는 것이 정책이므로 너비 클래스 대신 `widthPx`를 우선 쓸 것. |

이전 이름(동작하지만 새 코드에는 쓰지 않는다): `isOpen` — `open`을 쓴다. 둘 다 주면 `open`이 우선한다.

## ModalSubView

모달 본문 위에 우측에서 슬라이드 인 하는 서브뷰.

데스크탑/모바일 동일하게 부모 Modal의 영역을 `absolute inset-0`로 덮어 한 번에 한 화면만
보이게 한다. 모바일 바텀시트에서 두 시트를 겹치는 어색함 없이 자연스러운 푸시 네비.
(레이어드 모달 회피)

**부모 Modal 요구사항**: 자식이 `absolute inset-0`로 자리 잡으려면 어딘가에 `position: relative`가
있어야 한다. Modal 컴포넌트 자체가 `relative` 시트라 별도 처리 불필요.

**높이 정책 — 서브뷰 콘텐츠 ≤ 부모 모달 콘텐츠**: 서브뷰는 부모 시트 영역을 `absolute inset-0`로
덮으므로 부모 시트의 높이를 그대로 물려받는다. 모달 너비를 애니메이션하지 않는 것과 같은 이유로
시트 높이도 서브뷰 진입 때마다 출렁이게 하지 않는다. 따라서 **서브뷰 콘텐츠 높이는 부모 모달
본문 높이와 같거나 작게** 설계하는 것을 권장한다. "작은 모달인데 서브뷰에만 아주 긴 내용"이
들어가면 서브뷰 안에서만 스크롤이 생겨 부모와 높이가 어긋나 보인다. 긴 목록은 부모 모달 자체를
그만큼 키우거나(`widthPx`/콘텐츠 양 조정), 별도 페이지/Drawer로 분리할 것.

**포커스**: 열리면 뒤로 가기 버튼에 포커스하고 닫히면 연 요소로 돌아간다. 열린 동안 Tab은
서브뷰와, 서브뷰가 덮지 않은 부모 시트 영역(헤더·footer 등)을 DOM 순서로 돈다. 덮인 본문으로는
가지 않는다 — 화면에 보이고 마우스로 누를 수 있는 요소는 키보드로도 닿아야 하기 때문이다.
부모와 서브뷰가 같은 커밋에서 함께 열리는 경우도 지원한다.

**ESC 동작**: SubView가 열려있는 동안 ESC는 SubView의 `onOpenChange(false)`와 `onBack`을 부르고 모달은 유지된다.
부모가 열린 서브뷰에 양보하므로 부모와 동시에 열려도 서브뷰부터 닫힌다.

```tsx
const [subOpen, setSubOpen] = useState(false);

<Modal open={open} onOpenChange={setOpen} title="한도 수정">
  <button onClick={() => setSubOpen(true)}>변경 이력 보기</button>
  <ModalSubView open={subOpen} onOpenChange={setSubOpen} title="변경 이력">
    <AuditLogList ... />
  </ModalSubView>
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
| `open` | `boolean` |  | 열림 상태. |
| `onOpenChange` | `(open: boolean) => void` |  | 열림 상태가 바뀌어야 할 때 새 상태로 호출한다. 닫기 버튼·ESC·백드롭·드래그는 `false`를 보낸다. |
| `onClose` | `() => void` |  | 닫아야 할 때 호출한다. `onOpenChange`와 함께 주면 둘 다 호출한다. |
| `title` | `string` |  | 머리글 제목이자 대화상자의 접근성 이름. |
| `initialFocus` | `RefObject<HTMLElement \| null>` |  | Modal의 첫 포커스 대상. 액션 버튼은 해당 action의 ref로 지정한다. |
| `describedBy` | `string` |  | 설명할 요소의 id. 기본은 연결하지 않으며 서브뷰가 열린 동안에는 해제한다. |
| `dismissible` | `boolean` | `true` | Modal의 `dismissible`로 전달한다. footer 액션 버튼의 표시는 바꾸지 않는다. |
| `trapFocus` | `boolean` | `true` | Modal의 `trapFocus`로 전달한다(규칙은 Modal 참고). |
| `onExitComplete` | `() => void` |  | Modal의 `onExitComplete`로 전달한다. 닫힘 모션이 끝난 뒤 호출된다. |
| `widthPx` | `number` |  | 데스크톱에서의 고정 폭(px). 생략하면 콘텐츠 폭에 맞춘다. |
| `subView` | `ReactNode` |  | 우측 슬라이드 서브뷰. ModalSubView 그대로 전달. |
| `primaryAction` | `StandardModalAction` |  | 우측 주 액션. 보통 "저장" / "확인" 등. variant 기본 primary. 미지정이면 footer 자체가 안 그려진다 (단순 알림성 모달은 base Modal로). |
| `secondaryAction` | `StandardModalAction` |  | 우측 보조 액션. 보통 "취소" / "닫기". variant 기본 secondary, appearance 기본 outlined. |
| `leftAction` | `StandardModalAction` |  | 좌측 보조 액션. 비대칭 footer (예: 좌측 "변경이력", 우측 "닫기/저장")가 필요할 때. 일반 모달에서는 미지정. |
| `bodyNoPadding` | `boolean` |  | 본문 자동 padding(`px-4 py-5`)을 끄고 호출부가 직접 padding 책임진다. 본문이 카드/테이블/이미지처럼 자체 가장자리까지 가야 하는 경우. |

이전 이름(동작하지만 새 코드에는 쓰지 않는다): `isOpen` — `open`을 쓴다. 둘 다 주면 `open`이 우선한다.

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `modal` |  |
| `modal-backdrop` |  |
| `modal-handle` |  |
| `modal-header` |  |
| `modal-title` |  |
| `modal-close` |  |
| `modal-body` |  |
| `modal-footer` |  |
| `modal-sub-view` | `variant:full \| drawer` |
| `modal-sub-view-header` |  |
| `modal-sub-view-backdrop` |  |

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
