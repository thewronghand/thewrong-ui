/**
 * 플로팅 라벨(labelMode="floating") 공통 토큰 — Input·Select·MultiSelect가 같은 노치 계약을 쓴다.
 */
import type { FormFieldSize } from "./form-size-tokens";

/** 노치 테두리(fieldset)의 좌우 패딩 — legend(노치 틈)가 라벨 상자와 같은 x에서 시작하게 한다. */
export const FLOATING_OUTLINE_PADDING_CLASS: Record<FormFieldSize, string> = {
  mini: "px-control-pad-mini",
  small: "px-control-pad-small",
  medium: "px-control-pad-medium",
  large: "px-control-pad-large",
};

/**
 * 플로팅 라벨 글자색. 비활성 > 오류 > 포커스(primary) > 떠오름(muted) > 쉼(placeholder색) 순.
 */
export const getFloatingLabelColor = ({
  disabled,
  hasError,
  floated,
  focused,
}: {
  disabled: boolean;
  hasError: boolean;
  floated: boolean;
  focused: boolean;
}): string => {
  if (disabled) return "text-fg-disabled";
  if (hasError) return floated ? "text-fg-danger" : "text-fg-danger-placeholder";
  if (focused) return "text-primary-fg";
  return floated ? "text-fg-muted" : "text-fg-subtle";
};
