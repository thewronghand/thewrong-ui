import type { KeyboardEvent } from "react";

import type { SelectOption } from "./types";

/** 옵션에 실행 가능한(비활성이 아닌) 항목 액션이 있는지. */
export const hasRunnableAction = (option: SelectOption | undefined): boolean =>
  Boolean(option?.action && !option.action.disabled);

/** 그릴 status가 있는지. null·undefined·false는 그리지 않는다(빈 자리 방지). */
export const hasStatus = (option: SelectOption): boolean =>
  option.status != null && option.status !== false;

/**
 * 짚었을 때 짚은 것으로 보일 옵션. 비활성 옵션은 보이지 않지만, 액션이 있으면 키보드로 도달하므로 보여야 한다.
 * 액션을 실행한 뒤 status로 바뀐 옵션도(권장 흐름) 짚여 있는 동안 표시를 유지한다.
 */
export const showsActive = (option: SelectOption): boolean =>
  !option.disabled || hasRunnableAction(option) || hasStatus(option);

/**
 * 키보드 탐색에서 건너뛸 인덱스 — 비활성이면서 실행 가능한 액션도 없는 옵션.
 * useListNavigation에 배열로 넘긴다(함수형 disabledIndices는 @floating-ui/react 0.27.9+ 전용).
 */
export const getNavDisabledIndices = (options: SelectOption[]): number[] =>
  options.flatMap((option, index) =>
    option.disabled && !hasRunnableAction(option) ? [index] : [],
  );

/** 항목 액션 단축키(Shift+Enter). 선택·닫힘 없이 액션만 실행한다. 처리했으면 true. */
export const runActionByKey = (event: KeyboardEvent<HTMLElement>, option: SelectOption | undefined): boolean => {
  if (event.key !== "Enter" || !event.shiftKey || !option?.action) return false;
  event.preventDefault();
  // 키를 누르고 있으면 반복 keydown이 오므로 첫 입력만 실행한다.
  if (!event.repeat && !option.action.disabled) option.action.onAction();
  return true;
};
