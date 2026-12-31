import type { FormFieldVariant } from "./field-classes";

/**
 * Input·Select·MultiSelect의 라벨이 놓인 자리. 한 번에 한 곳에만 있다.
 *
 * - `none`: 화면에 없다.
 * - `above`: 필드 위에 한 줄로 있다.
 * - `resting`: 필드 안에서 placeholder 자리를 대신한다(플로팅).
 * - `notch`: 위 테두리의 끊긴 틈으로 떠올랐다(플로팅).
 */
export type LabelPlacement = "none" | "above" | "resting" | "notch";

export type FloatingPlacement = Extract<LabelPlacement, "resting" | "notch">;

export const isFloatingPlacement = (placement: LabelPlacement): placement is FloatingPlacement =>
  placement === "resting" || placement === "notch";

interface PlaceLabelOptions {
  variant: FormFieldVariant;
  label: string | undefined;
  labelMode?: "floating";
  labelOption: "appear" | "sustain";
  /** 값이 있는지. */
  filled: boolean;
  /** 쓰는 중인지. 컨트롤에 포커스가 있거나 패널이 열려 있다. */
  isEngaged: boolean;
}

/** 플로팅 라벨(노치)은 box variant 전용이다. 다른 variant는 labelMode를 무시하고 labelOption대로 그린다. */
export function placeLabel({ variant, label, labelMode, labelOption, filled, isEngaged }: PlaceLabelOptions): LabelPlacement {
  if (!label) return "none";
  if (labelMode === "floating" && variant === "box") return filled || isEngaged ? "notch" : "resting";
  if (labelOption === "sustain") return "above";
  return labelOption === "appear" && filled ? "above" : "none";
}
