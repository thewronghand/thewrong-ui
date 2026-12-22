import { flip, offset, shift } from "@floating-ui/react";

/**
 * 피커 popover 공용 배치 규칙.
 *
 * 위아래 어디에도 안 들어가면 오른쪽을 먼저 시도한다(DateInput은 달력 버튼이 필드 오른쪽 끝에
 * 있어 왼쪽으로 열면 입력을 덮는다). 옆에도 못 넣으면 트리거를 일부 덮더라도 화면 안으로 밀어
 * 넣어 하단의 닫기/적용 버튼에 항상 닿을 수 있게 한다.
 */
export const pickerMiddleware = [
  offset(8),
  flip({ fallbackAxisSideDirection: "end" }),
  shift({ padding: 8, crossAxis: true }),
];
