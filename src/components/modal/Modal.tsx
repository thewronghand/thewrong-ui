import { OverlaySurface, type OverlayForm, type OverlayProps, type OverlaySurfaceProps } from "@/components/_shared/overlay-surface";
import { slot } from "@/components/_shared/slot";

export interface ModalProps extends OverlayProps {
  /** @deprecated `open`을 쓴다. 둘 다 주면 `open`이 우선한다. */
  isOpen?: boolean;
  /**
   * 고정 폭(px). 지정하지 않으면 내용 폭에 맞춘다. 화면보다 넓으면 화면에 맞게 줄어든다.
   *
   * 모달은 너비를 애니메이션하지 않으므로, 조작하는 동안 내용의 폭이 바뀌면 이 값으로 고정해 흔들림을 막는다.
   */
  widthPx?: number;
  /**
   * 바디 스크롤 컨테이너 자체에 좌우 여백을 줘 스크롤바가 가장자리가 아니라 안쪽에 떠 있게 한다.
   * 이 옵션을 켜면 본문에서는 좌우 패딩을 빼고 세로만 둔다. @default false
   */
  bodyPadded?: boolean;
}

const MODAL_FORM: OverlayForm = {
  slots: {
    backdrop: slot("modal-backdrop"),
    root: slot("modal"),
    header: slot("modal-header"),
    title: slot("modal-title"),
    close: slot("modal-close"),
    body: slot("modal-body"),
    footer: slot("modal-footer"),
  },
  className:
    "left-1/2 top-1/2 max-h-[90vh] w-[calc(100vw-2rem)] max-w-[calc(100vw-2rem)] rounded-surface shadow-overlay sm:w-auto sm:min-w-[320px] sm:max-w-[90vw]",
  bodyClassName: "overflow-x-hidden",
  style: (widthPx) => ({ translateX: "-50%", translateY: "-50%", ...(widthPx ? { width: widthPx } : {}) }),
  hidden: { opacity: 0, y: 24, scale: 0.96 },
  transitions: ({ seconds }) => {
    const panel = { duration: seconds(0.25), ease: [0.32, 0.72, 0, 1] as const };
    return { backdrop: { duration: seconds(0.2) }, enter: panel, exit: panel };
  },
};

export const modalSurface = ({ isOpen, open = isOpen, bodyPadded = false, ...props }: ModalProps): OverlaySurfaceProps => ({
  ...props,
  open,
  form: MODAL_FORM,
  bodyClassName: bodyPadded ? "mx-1 sm:mx-4" : undefined,
});

/**
 * 화면 가운데에 뜨는 대화상자. 화면 폭과 상관없이 언제나 가운데에 뜬다.
 * 좁은 화면에서 바텀시트로 바꾸려면 `ResponsiveOverlay`를 쓴다.
 *
 * 열리면 `initialFocus`를 우선하며, 미지정 시 기존 autoFocus 또는 첫 tabbable에 포커스한다.
 * 제목과 활성 닫기 버튼이 있으면 닫기 버튼이 첫 tabbable이다.
 * `initialFocus`는 열 때만 적용한다. 서브뷰와 함께 열린 경우 서브뷰를 닫으면
 * 기본 규칙에 따라 포커스하며, 제목과 활성 닫기 버튼이 있으면 닫기 버튼으로 간다.
 * 지정 대상으로 포커스를 옮길 때만 `canTrap()`을 확인해 이미 열린 상위 레이어의 포커스를 지킨다.
 *
 * **높이 변화**: 콘텐츠 높이가 변하는 인터랙션(토글/조건부 영역)은 본문을 `<AnimatedHeight>`로
 * 감싸면 높이가 부드럽게 이행된다. 미적용 시 instant jump.
 *
 * **너비는 고정한다**: 너비를 애니메이션하면 가운데 정렬의 기준점이 함께 움직여 한쪽으로 밀려 보인다.
 * 콘텐츠 폭이 모드 전환 등으로 변할 수 있으면 `widthPx`로 고정한다.
 *
 * **레이어드 오버레이**: ESC/백드롭은 `overlayStack`에서 자신이 top일 때만 반응한다.
 * ActionToast나 열린 ModalSubView가 위에 떠 있으면 자동으로 양보된다.
 * 편집 화면은 모달 위에 쌓지 않고 ModalSubView로 넘긴다. 잃는 것이 있는 확인만 모달 위에 StandardModal로 띄운다.
 *
 * **포커스 트랩**: `aria-controls`로 연결된 Floating UI 포털 또는 `data-focus-trap-layer`가
 * 붙은 포털만 부유 레이어로 인정한다. 연결을 알 수 없는 포털의 Tab은 모달로 돌아오므로
 * 해당 포털에 표식을 붙이거나 `trapFocus={false}`를 사용한다. 표식은 문서 전체에서 찾으므로
 * 현재 트랩에 편입할 포털에만 붙인다. `role="dialog"` + `aria-modal="true"`인 포털(서드파티
 * 다이얼로그 등)은 표식이 있어도 편입하지 않으므로 `trapFocus={false}`를 사용한다.
 * 가드 없는 부유 레이어(Popover·표식 포털)는 트리거 바로 뒤가 아니라 모달의
 * 모든 tabbable 뒤에 붙는다. 포털 DOM 위치와 무관하게 순환을 일정하게 하기 위해 트리거에서
 * Tab을 누르면 다음 필드로 가고, 패널은 한 바퀴의 마지막에 지난다. 열자마자 패널을 조작하려면
 * 패널 안으로 바로 포커스를 옮기는 컴포넌트나 Select·DatePicker처럼 floating-ui 포커스 관리가 있는 패널을 쓴다.
 * 액션 토스트가 top이면 트랩은 양보하며, 그동안에는 Tab이 모달 밖으로 나갈 수 있다
 * (`backdrop: false` 알림성 토스트 포함). Tab으로 모달 밖에 떨어진 포커스는 고리로 되돌리고,
 * 마우스로 옮긴 포커스는 건드리지 않는다.
 */
export function Modal(props: ModalProps) {
  return <OverlaySurface {...modalSurface(props)} />;
}
