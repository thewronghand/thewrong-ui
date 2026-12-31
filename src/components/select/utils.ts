import type { SelectOption, SelectSize } from "./types";

/** 검색어가 라벨에 들어 있는 옵션만 남긴다. 검색어가 없으면 받은 목록을 그대로 준다. */
export const filterByLabel = (options: SelectOption[], query: string): SelectOption[] => {
  if (query === "") return options;
  const lowered = query.toLowerCase();
  return options.filter((option) => option.label.toLowerCase().includes(lowered));
};

/**
 * 플로팅 라벨 상자의 left. 라벨은 양옆 `px-control-pad-mini` 여백을 가지므로, 글자 시작이 트리거 글자 시작
 * (필드 패딩 `control-pad-{size}`)과 맞도록 그 차이만큼 둔다. 기준은 프레임의 패딩 박스.
 */
export const FLOATING_LABEL_LEFT_CLASS: Record<SelectSize, string> = {
  mini: "left-0",
  small:
    "left-[calc(var(--spacing-control-pad-small)-var(--spacing-control-pad-mini))]",
  medium:
    "left-[calc(var(--spacing-control-pad-medium)-var(--spacing-control-pad-mini))]",
  large:
    "left-[calc(var(--spacing-control-pad-large)-var(--spacing-control-pad-mini))]",
};

/**
 * labelMode="floating"일 때 프레임 안에 넣는 트리거 클래스 — 테두리·배경은 프레임이 갖고, 좌우 패딩은 트리거가 가져
 * 필드 전체(가장자리 패딩 포함)가 트리거 영역이 된다.
 */
export const FLOATING_TRIGGER_CLASS: Record<SelectSize, string> = {
  mini: "flex h-full w-full min-w-0 items-center border-0 bg-transparent px-control-pad-mini py-0 outline-none",
  small:
    "flex h-full w-full min-w-0 items-center border-0 bg-transparent px-control-pad-small py-0 outline-none",
  medium:
    "flex h-full w-full min-w-0 items-center border-0 bg-transparent px-control-pad-medium py-0 outline-none",
  large:
    "flex h-full w-full min-w-0 items-center border-0 bg-transparent px-control-pad-large py-0 outline-none",
};
