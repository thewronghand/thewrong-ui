import type { ComponentPropsWithoutRef, ReactNode, Ref } from "react";

/**
 * Select 컴포넌트의 Variant 타입
 */
export type SelectVariant = "box" | "line" | "big" | "hero";

/**
 * Select 컴포넌트의 사이즈. Button/Input/Textarea와 동일 토큰. box variant에서만 적용.
 * - mini: 모바일/매우 좁은 영역의 다건 입력
 * - small: 다건 입력/표 형식 기본
 * - medium: 폼 단독 입력 기본
 * - large: 메인 페이지의 강조 선택
 */
export type SelectSize = "mini" | "small" | "medium" | "large";

/**
 * Select 컴포넌트의 Label 표시 방식 타입
 */
export type SelectLabelOption = "appear" | "sustain";

/**
 * Select 컴포넌트의 공통 Props
 */
export interface SelectCommonProps {
  /**
   * Select 필드의 모양
   */
  variant: SelectVariant;
  /**
   * Select 필드의 크기
   * @default 'medium'
   */
  selectSize?: SelectSize;
  /**
   * Select 필드의 상단의 라벨
   */
  label?: string;
  /**
   * 트리거의 접근성 이름. 명시된 aria 속성은 시각 label보다 우선한다.
   * 보이는 라벨이 있으면 그 텍스트를 포함한다(WCAG 2.5.3).
   */
  "aria-label"?: string;
  /** 참조한 요소로 접근성 이름을 지정한다. aria-label보다 우선하며 보이는 라벨 텍스트를 포함해야 한다. */
  "aria-labelledby"?: string;
  /**
   * label 표시 방식
   * 'appear': value가 있을 때만 label이 보여요
   * 'sustain': 항상 label이 보여요
   * @default 'sustain'
   */
  labelOption?: SelectLabelOption;
  /**
   * Select 필드의 하단의 도움말
   */
  help?: ReactNode;
  /**
   * placeholder 텍스트 (첫 번째 옵션의 라벨로 표시)
   */
  placeholder?: string;
  /**
   * Select 필드의 에러 여부
   * @default false
   */
  hasError?: boolean;
  /**
   * Select 필드의 비활성화 여부
   * @default false
   */
  disabled?: boolean;
  /**
   * 트리거 텍스트 뒤에 붙는 단위 텍스트 (예: "원"). chevron 앞쪽 슬롯의 가장 좌측.
   */
  suffix?: string;
  /**
   * 우측 트레일링 아이콘 (lucide-react 등). suffix 다음, clearable 앞.
   */
  trailingIcon?: ReactNode;
  /**
   * 값이 있을 때 우측에 X 버튼(CircleX)을 노출. 클릭 시 onChange로 빈 값을 emit.
   * disabled에서는 노출하지 않는다. trailingIcon 다음, badge 앞.
   * @default false
   */
  clearable?: boolean;
  /**
   * chevron 바로 앞에 표시할 뱃지/라벨 ReactNode.
   */
  badge?: ReactNode;
  /**
   * 검색 기능 활성화 여부
   * @default false
   */
  searchable?: boolean;
  /**
   * 검색 입력 필드 placeholder
   * @default "검색..."
   */
  searchPlaceholder?: string;
  /**
   * 검색어 변경 시 호출되는 콜백 (서버 필터링용)
   * 이 콜백이 제공되면 클라이언트 필터링을 비활성화하고 외부에서 options를 업데이트해야 함
   */
  onSearchChange?: (query: string) => void;
  /**
   * 서버 검색 중 로딩 상태
   * @default false
   */
  isSearchLoading?: boolean;
  /**
   * 컨테이너의 추가 props. className은 기본 클래스와 병합한다(예: { className: "w-40" }).
   */
  containerProps?: ComponentPropsWithoutRef<"div">;
  /**
   * 컨테이너의 ref
   */
  containerRef?: Ref<HTMLDivElement>;
  /**
   * 테스트 ID (data-testid)
   */
  "data-testid"?: string;
}

/**
 * Select Option 타입
 */
export interface SelectOption {
  value: string | number;
  label: string;
  /**
   * 라벨 아래에 작게 표시되는 보조 설명. 두 줄 옵션이 필요할 때 사용.
   * 트리거(닫힌 상태)에는 노출되지 않고 드롭다운 옵션 리스트에서만 보인다.
   */
  description?: string;
  /**
   * 라벨 우측에 작게 표시되는 보조 정보. 잔고/금액 등 정렬해서 보여주고 싶을 때.
   * 트리거에는 노출되지 않고 드롭다운 옵션 리스트에서만 보인다.
   *
   * 문자열 외에 아이콘+텍스트 같은 ReactNode도 받는다(예: 설치 진행 "37%"). 옵션의 접근성 이름에
   * 포함되므로 읽을 수 있는 텍스트를 담는다. 옵션 안은 표현용 영역이라 버튼·링크 같은 상호작용 요소는
   * 넣지 않는다 — 항목 안 버튼이 필요하면 `action`을 쓴다.
   */
  trailing?: ReactNode;
  disabled?: boolean;
  /**
   * 항목 액션 — 옵션 우측 끝의 아이콘 버튼(예: 미설치 모델의 "설치"). **Select 전용**이며 MultiSelect는 무시한다.
   *
   * - 버튼을 눌러도 항목 선택·목록 닫힘·포커스 이동이 일어나지 않고 `onAction`만 실행된다. 목록은 열린 채 남는다.
   * - `disabled` 옵션에서도 액션은 동작한다. 이런 옵션은 키보드 탐색에서도 건너뛰지 않는다(액션에 닿게 하기 위해).
   * - 키보드: 활성 옵션에서 `Shift+Enter`로 실행한다. 옵션에 `aria-keyshortcuts`와 설명(라벨+단축키)이 붙는다.
   * - 버튼 자체는 포인터 전용(포커스 불가 요소 + `aria-hidden`)이다 — listbox의 option 안팎에 상호작용 요소를 두면
   *   option만 허용하는 listbox 구조와 충돌하므로, 보조기술에는 옵션 설명 + 단축키로 노출한다.
   * - 진행 상태는 액션을 빼고 같은 자리 근처의 `trailing`(예: "37%")으로 보여준다.
   */
  action?: SelectOptionAction;
}

/**
 * Select 옵션의 항목 액션. 자세한 동작 정책은 `SelectOption.action` 참고.
 */
export interface SelectOptionAction {
  /** 액션 이름. 툴팁(title)과 옵션의 접근성 설명에 쓰인다. 예: "설치" */
  label: string;
  /** 버튼에 그릴 아이콘(lucide-react 등). 장식으로 취급한다. */
  icon: ReactNode;
  /** 버튼 클릭 또는 활성 옵션에서 Shift+Enter 시 호출된다. */
  onAction: () => void;
  /** 액션만 비활성화한다. 옵션 자체의 disabled와 독립이다. @default false */
  disabled?: boolean;
}

/**
 * Select 컴포넌트의 Props
 */
export interface SelectProps
  extends Omit<ComponentPropsWithoutRef<"select">, "color">, SelectCommonProps {
  /**
   * Select 옵션 목록
   */
  options?: SelectOption[];
  /**
   * children으로 option을 직접 전달할 수도 있어요
   */
  children?: ReactNode;
}
