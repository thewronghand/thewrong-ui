import type { ComponentPropsWithoutRef, ReactNode, Ref } from "react";

/**
 * Input 컴포넌트의 Variant 타입
 */
export type InputVariant = "box" | "line" | "big" | "hero";

/**
 * Input 컴포넌트의 사이즈. Button/Select/Textarea와 동일 토큰. box variant에서만 적용.
 * - mini: 다건 입력/표 형식 컴팩트 모드(특히 모바일)
 * - small: 다건 입력/표 형식 기본
 * - medium: 폼 단독 입력 기본
 * - large: 메인 페이지의 강조 입력
 */
export type InputSize = "mini" | "small" | "medium" | "large";

/**
 * Input 컴포넌트의 Label 표시 방식 타입
 */
export type InputLabelOption = "appear" | "sustain";

/** 필드 라벨을 컨트롤 안쪽에 띄워 표시하는 모드(`labelMode`). */
export type InputLabelMode = "floating";

/**
 * Input 컴포넌트의 Value 타입
 */
export type InputValue = string | number;

/**
 * Format 함수 타입
 */
export type FormatTransform = (value: InputValue, inputType?: string) => InputValue;
export type FormatReset = (formattedValue: InputValue) => InputValue;

/**
 * Format 옵션
 */
export interface InputFormat {
  /**
   * 입력값을 포맷팅된 값으로 변환해요.
   * 예: "1000000" → "1,000,000"
   */
  transform: FormatTransform;
  /**
   * 포맷팅된 값을 원본 값으로 복원해요.
   * 예: "1,000,000" → "1000000"
   */
  reset?: FormatReset;
}

/**
 * Input 컴포넌트의 공통 Props
 */
export interface InputCommonProps {
  /**
   * 텍스트 필드의 모양
   * @default "box"
   */
  variant?: InputVariant;
  /**
   * 사이즈 — box variant에서만 동작. 숫자를 주면 네이티브 `size`(글자 수 폭) 속성으로 전달한다.
   * @default 'medium'
   */
  size?: InputSize | number;
  /** @deprecated `size`를 쓴다. 둘 다 주면 `size`가 우선한다. */
  inputSize?: InputSize;
  /**
   * 텍스트 필드의 상단의 라벨
   */
  label?: string;
  /**
   * label 표시 방식
   * 'appear': value가 있을 때만 label이 보여요
   * 'sustain': 항상 label이 보여요
   * @default 'appear'
   */
  labelOption?: InputLabelOption;
  /**
   * 라벨 모드. `"floating"`이면 라벨이 입력 칸 안(placeholder 자리)에 있다가 값이 있거나 포커스되면
   * 위 테두리의 노치(테두리가 끊긴 틈)로 작게 떠오른다. 필드 위 라벨 줄이 없어 세로 공간을 아낀다.
   *
   * - 이 모드에서는 `labelOption`을 보지 않는다. 라벨은 `<label for>`로 input에 연결된다(`id`가 없으면 자동 생성).
   * - 라벨이 placeholder 자리를 대신하므로 placeholder는 포커스됐고 값이 없을 때만 보인다.
   * - 쉬는 라벨은 입력 칸 안에 놓여 prefix 뒤에서 시작하고 suffix·trailingIcon·clearable·badge와 겹치지 않는다(넘치면 말줄임).
   * - 노치는 테두리를 끊어 만들므로 필드 바깥 배경색과 무관하다.
   * - **box variant 전용** — line/big/hero는 테두리 모양이 달라 무시하고 `labelOption`대로 그린다.
   * - 떠오른 라벨은 노치가 위 테두리에 걸치므로 필드 위로 약 7px(라벨 줄 상자 기준) 나온다. `overflow-hidden` 부모 안에
   *   두면 잘리므로 필드 위에 그만큼 여백(예: 부모 `pt-2`)을 둔다.
   * - readOnly 분기는 없다 — box variant에 readOnly 전용 스타일이 없어서 `readOnly` input도 일반 필드와 같은 규칙
   *   (포커스·값이면 떠오름, 같은 라벨 색)으로 그린다.
   */
  labelMode?: InputLabelMode;
  /**
   * 플로팅 라벨이 떠올랐을 때 비활성 필드라면 라벨 뒤를 필드색(`bg-bg-disabled`)으로 채워 탭처럼 보이게 한다.
   * 비활성일 때만 채운다 — readOnly 분기는 없다(box variant에 readOnly 스타일이 없어서).
   * @default false
   */
  floatingLabelFilled?: boolean;
  /**
   * 텍스트 필드의 하단의 도움말
   */
  help?: ReactNode;
  /**
   * 텍스트 필드의 에러 여부
   * @default false
   */
  hasError?: boolean;
  /**
   * 텍스트 필드의 비활성화 여부
   * @default false
   */
  disabled?: boolean;
  /**
   * 입력 필드 앞에 표시될 텍스트
   */
  prefix?: string;
  /**
   * 입력 필드 뒤에 표시될 텍스트 (예: "원", "%"). 우측 슬롯의 가장 좌측.
   */
  suffix?: string;
  /**
   * 우측 트레일링 아이콘 (lucide-react 등). suffix 다음, clearable 앞에 위치.
   */
  trailingIcon?: ReactNode;
  /**
   * 값이 있을 때 우측에 X 버튼(CircleX)을 노출. 클릭 시 onChange로 빈 값을 emit.
   * disabled 또는 readOnly에서는 노출하지 않는다. trailingIcon 다음, badge 앞에 위치.
   * @default false
   */
  clearable?: boolean;
  /**
   * 우측 가장 끝에 표시할 뱃지/라벨 ReactNode. 단위 표시나 상태 라벨용.
   */
  badge?: ReactNode;
  /**
   * placeholder 텍스트
   */
  placeholder?: string;
  /**
   * 금액, 휴대폰번호 등 특정 형식으로 변환해요
   */
  format?: InputFormat;
  /**
   * 컨테이너의 추가 props. className이 있으면 기본 w-full을 유지하며 병합하고 충돌하는 폭 유틸은 전달한 값으로 바꾼다.
   * 이전에는 className을 전달하면 기본 컨테이너 클래스가 모두 대체됐다.
   */
  containerProps?: ComponentPropsWithoutRef<"div">;
  /**
   * 컨테이너의 ref
   */
  containerRef?: Ref<HTMLDivElement>;
}

/**
 * Input 컴포넌트의 Props
 */
export interface InputProps
  extends Omit<
      ComponentPropsWithoutRef<"input">,
      "color" | "value" | "defaultValue" | "size"
    >,
    InputCommonProps {
  /**
   * 입력값
   */
  value?: InputValue;
  /**
   * 기본값
   */
  defaultValue?: InputValue;
  /** 값이 바뀌면 새 값을 문자열로 전달한다. `format`을 쓰면 포맷을 벗긴 원본 값이다. 이벤트가 필요하면 `onChange`를 쓴다. */
  onValueChange?: (value: string) => void;
}
