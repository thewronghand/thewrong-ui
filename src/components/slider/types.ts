import type { ComponentPropsWithoutRef } from "react";

export interface SliderProps extends Omit<
  ComponentPropsWithoutRef<"input">,
  "type" | "value" | "defaultValue" | "onChange" | "min" | "max" | "step"
> {
  /** 범위의 시작. 기본 0. */
  min?: number;
  /** 범위의 끝. min 이상이어야 한다. 기본 100. */
  max?: number;
  /** 양수 간격. 기본 1. */
  step?: number;
  /** 범위 밖 값은 화면에서만 보정하며 그 자체로 콜백을 호출하지 않는다. */
  value?: number;
  /** 제어하지 않을 때의 처음 값. */
  defaultValue?: number;
  /** 값이 바뀌면 새 값으로 호출한다. */
  onValueChange?: (value: number) => void;
  /** 값을 단위 포함 텍스트로 변환한다. 스크린리더와 valueTooltip이 같은 텍스트를 쓴다. */
  formatValue?: (value: number) => string;
  /**
   * 포인터로 끌거나 누를 때 달라붙는 값들(예: 음량의 0 dB). 트랙에 눈금으로도 보인다.
   *
   * 화면에서 5px 이내면 붙는다. 폭이 좁으면 그 안에 드는 값은 포인터로 고를 수 없으므로 정밀한 값은
   * 키보드나 숫자 입력으로 고른다 — 키보드는 붙지 않는다(붙으면 한 칸씩 벗어날 수 없다).
   * min에서 step 간격에 놓이는 값을 준다. 범위 밖 값은 무시한다. 가로 방향 LTR에서만 쓴다(`Slider` 설명 참고).
   */
  snapPoints?: readonly number[];
  /**
   * 값 툴팁. 올려 두면 그 자리를 누를 때 고를 값을(thumb 위에서는 네이티브 동작상 끌기 시작할 때의 값), 끄는 동안과 키보드 포커스 중에는 현재 값을 그 위치 위에 보인다.
   * Escape나 값을 바꾸지 않는 다른 키를 누르면 닫힌다(Shift 같은 조합 키는 제외). 가로 방향 LTR에서만 쓴다(`Slider` 설명 참고).
   * 화면 전용이다(`aria-hidden`) — 스크린리더에는 `formatValue`의 값이 range 입력으로 전달된다.
   */
  valueTooltip?: boolean;
}
