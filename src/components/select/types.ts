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

/** 필드 라벨을 컨트롤 안쪽에 띄워 표시하는 모드(`labelMode`). */
export type SelectLabelMode = "floating";

/**
 * Select 컴포넌트의 공통 Props
 */
export interface SelectCommonProps {
  /**
   * Select 필드의 모양
   * @default "box"
   */
  variant?: SelectVariant;
  /**
   * Select 필드의 크기
   * @default "medium"
   */
  size?: SelectSize;
  /** @deprecated `size`를 쓴다. 둘 다 주면 `size`가 우선한다. */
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
  /** 추가로 연결할 설명 요소의 id. `help`와 `FieldMessage`는 자동으로 연결된다. */
  "aria-describedby"?: string;
  /**
   * label 표시 방식
   * 'appear': value가 있을 때만 label이 보여요
   * 'sustain': 항상 label이 보여요
   * @default 'appear'
   */
  labelOption?: SelectLabelOption;
  /**
   * 라벨 모드. `"floating"`이면 라벨이 필드 안(placeholder 자리)에 있다가 값이 있거나 포커스·열림이면
   * 위 테두리의 노치(테두리가 끊긴 틈)로 작게 떠오른다. 필드 위 라벨 줄이 없어 세로 공간을 아낀다.
   *
   * - 이 모드에서는 `labelOption`을 보지 않는다(필드 위 라벨을 따로 그리지 않음). `<label for>` 연결은 같다.
   * - 라벨이 placeholder 자리를 대신하므로 placeholder는 떠오른 뒤(포커스·열림이고 값이 없을 때)에만 보인다.
   * - 노치는 테두리를 끊어 만들므로 필드 바깥 배경색과 무관하다(배경 띠를 깔지 않는다).
   * - 쉬는 라벨은 트리거 텍스트 영역 폭까지만 쓰고 넘치면 말줄임한다(suffix·trailingIcon·badge·clearable과 겹치지
   *   않게 폭을 잰다). 긴 라벨은 떠오른 뒤 온전히 보인다.
   * - **box variant 전용** — line/big/hero는 테두리 모양이 달라 노치를 만들 수 없으므로 무시하고 `labelOption`대로 그린다.
   * - 떠오른 라벨은 노치가 위 테두리에 걸치므로 필드 위로 약 7px(라벨 줄 상자 기준) 나온다. `overflow-hidden` 부모 안에
   *   두면 잘리므로 필드 위에 그만큼 여백(예: 부모 `pt-2`)을 둔다.
   * - readOnly 분기는 없다 — box variant에 readOnly 전용 스타일이 없어서(Select에는 readOnly prop도 없다).
   * - 이 모드에서 `className`은 트리거가 아니라 노치 프레임에 붙는다(`className` 참고).
   * - `Select`·`MultiSelect`가 같은 계약을 쓴다.
   */
  labelMode?: SelectLabelMode;
  /**
   * 플로팅 라벨이 떠올랐을 때 비활성 필드라면 라벨 뒤를 필드색(`bg-bg-disabled`)으로 채워 탭처럼 보이게 한다.
   * 기본은 채우지 않는다(노치만). 비활성일 때만 채운다 — readOnly 분기는 없다(box variant에 readOnly 스타일이 없어서).
   * @default false
   */
  floatingLabelFilled?: boolean;
  /**
   * Select 필드의 하단의 도움말
   */
  help?: ReactNode;
  /**
   * placeholder 텍스트 (첫 번째 옵션의 라벨로 표시)
   * @default "Select"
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
   * 값이 있을 때 우측에 X 버튼(CircleX)을 노출. 클릭 시 onValueChange로 빈 값을 emit.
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
   * @default "Search…"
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
   */
  trailing?: string;
  disabled?: boolean;
  /**
   * 항목 액션 자리의 상태 표시(예: 설치 진행 "37%", 스피너+텍스트). 옵션 우측 끝, `action` 버튼과 같은 자리에 그린다.
   * **`Select`만 그린다** — `MultiSelect`·`SearchBoxFloatingSelect`·`SearchBoxMultiSelect`는 무시한다.
   *
   * - 옵션의 접근성 이름에 포함되므로 읽을 수 있는 텍스트를 담는다(아이콘만 넣으면 이름에 안 들어간다).
   * - 옵션 안은 표현용 영역이라 버튼·링크 같은 상호작용 요소는 넣지 않는다 — 항목 안 버튼은 `action`을 쓴다.
   * - 진행 중에는 `action`을 빼고 `status`만 둔다(둘 다 주면 status 뒤에 버튼이 붙는다).
   * - 값이 바뀌어도 스크린리더가 자동으로 읽지 않는다. 진행률 변화 낭독(live region)은 소비자 몫이다.
   * - `trailing`(string)과 별도 필드인 이유: `trailing`을 ReactNode로 넓히면 그 값을 읽는 소비자
   *   (예: MultiSelect `formatTrigger`에서 문자열로 쓰는 코드)에 타입 breaking이 되므로 새 필드로 둔다.
   */
  status?: ReactNode;
  /**
   * 항목 액션 — 옵션 우측 끝의 아이콘 버튼(예: 미설치 모델의 "설치").
   * **`Select`만 그린다** — `MultiSelect`·`SearchBoxFloatingSelect`·`SearchBoxMultiSelect`는 무시한다.
   *
   * - 버튼을 눌러도(마우스·터치) 항목 선택·목록 닫힘·포커스 이동이 일어나지 않고 `onAction`만 실행된다. 목록은 열린 채 남는다.
   * - `disabled` 옵션에서도 액션은 동작한다. 실행 가능한 액션이 있으면 키보드 탐색에서도 건너뛰지 않는다(액션에 닿게 하기 위해).
   * - 키보드: 활성 옵션에서 `Shift+Enter`로 실행한다. 실행 가능할 때만 옵션에 `aria-keyshortcuts`가 붙고,
   *   설명(라벨+단축키)이 `aria-describedby`로 연결된다. 시각적으로는 활성 행에만 `⇧↵` 힌트가 보인다.
   * - 버튼 자체는 포인터 전용(포커스 불가 요소 + `aria-hidden`)이다 — listbox는 option만 담고, option 안의
   *   포커스 가능 요소는 nested-interactive가 되므로 키보드·보조기술은 옵션 설명 + 단축키로 접근한다.
   *   단축키 대신 버튼에 직접 포커스해야 한다면 listbox가 아니라 grid 패턴이 필요하다 — 이 Select의 범위 밖이므로
   *   그런 화면은 목록 밖(예: 옵션 선택 후 별도 버튼)에 액션을 둔다.
   * - 진행 상태는 `action`을 빼고 같은 자리의 `status`(예: "37%")로 보여준다.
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
  extends Omit<ComponentPropsWithoutRef<"select">, "color" | "size">, SelectCommonProps {
  /**
   * Select 옵션 목록
   */
  options?: SelectOption[];
  /**
   * children으로 option을 직접 전달할 수도 있어요
   */
  children?: ReactNode;
}
