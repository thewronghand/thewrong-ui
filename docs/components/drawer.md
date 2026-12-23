<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->

# Drawer

오른쪽에서 나오는 패널. 모바일에서는 바텀시트.

```tsx
import { Drawer } from "@thewrong/ui/drawer";
```

함께 설치할 패키지: `motion`

## 언제 어떻게 쓰나

- 목록을 보면서 상세를 여는 화면에 쓴다. 짧은 확인이나 폼에는 `Modal`을 쓴다.
- 본문에는 기본 여백이 없다. 목록이나 표를 끝까지 채울 때는 그대로 쓰고, 글이나 폼을 넣을 때는 `padding="medium"`을 준다. 머리글과 같은 자리에 맞춰진다.
- 열림 상태와 포커스 규칙은 `Modal`과 같다.

## Drawer

데스크탑(`sm`+)에서는 화면 우측에서 슬라이드 인 하는 사이드 드로어,
모바일에서는 화면 하단에서 올라오는 bottom-sheet으로 동작.
열리면 `initialFocus`를 우선하며, 미지정 시 기존 autoFocus 또는 첫 tabbable에 포커스한다.

모바일 분기·드래그-다운 닫기·바텀시트 하단 틈 방지 패턴은 Modal과 동일.

**레이어드 오버레이**: ESC/백드롭은 `overlayStack`에서 자신이 top일 때만 반응한다.
ActionToast나 열린 ModalSubView가 위에 떠 있으면 자동으로 양보된다.

**포커스 트랩**: `aria-controls`로 연결된 Floating UI 포털 또는 `data-focus-trap-layer`가
붙은 포털만 부유 레이어로 인정한다. 연결을 알 수 없는 포털의 Tab은 드로어로 돌아오므로
해당 포털에 표식을 붙이거나 `trapFocus={false}`를 사용한다. 표식은 문서 전체에서 찾으므로
현재 트랩에 편입할 포털에만 붙인다. `role="dialog"` + `aria-modal="true"`인 포털(서드파티
다이얼로그 등)은 표식이 있어도 편입하지 않으므로 `trapFocus={false}`를 사용한다.
액션 토스트가 top이면 트랩은 양보하며, 그동안에는 Tab이 드로어 밖으로 나갈 수 있다
(`backdrop: false` 알림성 토스트 포함). Tab으로 드로어 밖에 떨어진 포커스는 고리로 되돌리고,
마우스로 옮긴 포커스는 건드리지 않는다.

| 이름 | 타입 | 기본값 | 설명 |
|---|---|---|---|
| `open` (필수) | `boolean` |  | 열림 상태. |
| `children` (필수) | `ReactNode` |  |  |
| `onOpenChange` | `(open: boolean) => void` |  | 열림 상태가 바뀌어야 할 때 새 상태로 호출한다. 닫기 버튼·ESC·백드롭·드래그는 `false`를 보낸다. |
| `onClose` | `() => void` |  | 닫아야 할 때 호출한다. `onOpenChange`와 함께 주면 둘 다 호출한다. |
| `title` | `string` |  | 머리글 제목이자 대화상자의 접근성 이름. |
| `initialFocus` | `RefObject<HTMLElement \| null>` |  | 열릴 때 우선 포커스할 드로어 내부 요소. 없거나 포커스할 수 없으면 기존 규칙을 따른다. |
| `describedBy` | `string` |  | 설명할 요소의 id. 기본은 연결하지 않으며 서브뷰가 열린 동안에는 해제한다. |
| `dismissible` | `boolean` | `true` | false면 ESC, 백드롭, 닫기 버튼과 바텀시트 드래그로 닫히지 않는다. |
| `trapFocus` | `boolean` | `true` | false면 Tab 가두기, 배경 포커스 복귀와 레이어·토스트 제거로 body에 유실된 포커스 복구를 끈다. 초기 포커스와 닫힐 때의 복원 규칙은 유지한다 — 닫는 시점에 포커스가 시트·부유 레이어 안이거나 body이면 열기 직전 요소로 복원하고, 소비자가 배경의 다른 요소로 옮겨 둔 포커스는 그대로 둔다. 안에 둔 ModalSubView에도 같은 설정이 적용된다. |
| `onExitComplete` | `() => void` |  | 닫힘 모션이 끝난 뒤 호출한다. open을 false로 바꾸지 않고 컴포넌트를 언마운트하면 호출되지 않는다. |
| `widthPx` | `number` | `480` | 데스크탑(sm+) 드로어 폭(px). 기본 480. 모바일은 무관 (바텀시트). |
| `padding` | `"none" \| "small" \| "medium" \| "large"` | `"none"` | 본문 안쪽 여백. 기본은 여백 없이 내용이 끝까지 닿는다. |
| `className` | `string` |  | 시트(패널) 루트에 병합되는 클래스. 인스턴스별로 배경·여백 등을 덮을 때 쓴다. `cn`(tailwind-merge)으로 병합되어 같은 속성은 이 값이 이긴다. 백드롭에는 적용되지 않는다. |

## 테마로 바꿀 수 있는 자리

| 이름 | 조건 |
|---|---|
| `drawer` |  |
| `drawer-backdrop` |  |
| `drawer-handle` |  |
| `drawer-header` |  |
| `drawer-title` |  |
| `drawer-close` |  |
| `drawer-body` |  |
