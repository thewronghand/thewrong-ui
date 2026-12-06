import type { SelectOption } from "./types";

/** 옵션에 실행 가능한(비활성이 아닌) 항목 액션이 있는지. */
export const hasRunnableAction = (option: SelectOption | undefined): boolean =>
  Boolean(option?.action && !option.action.disabled);

/** 그릴 status가 있는지. null·undefined·false는 그리지 않는다(빈 자리 방지). */
export const hasStatus = (option: SelectOption): boolean =>
  option.status != null && option.status !== false;

/**
 * 키보드 탐색에서 건너뛸 인덱스 — 비활성이면서 실행 가능한 액션도 없는 옵션.
 * useListNavigation에 배열로 넘긴다(함수형 disabledIndices는 @floating-ui/react 0.27.9+ 전용).
 */
export const getNavDisabledIndices = (options: SelectOption[]): number[] =>
  options.flatMap((option, index) =>
    option.disabled && !hasRunnableAction(option) ? [index] : [],
  );
