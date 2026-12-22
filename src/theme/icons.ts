/**
 * 테마가 그림을 바꿀 수 있는 아이콘. 화면에는 `data-icon="check"`처럼 붙는다.
 * 이름은 공개 API다. src/components/_shared/icons.tsx와 어긋나면 `npm run check:components`가 실패한다.
 */
export const ICONS = [
  "arrow-down",
  "arrow-left",
  "arrow-up",
  "arrow-up-down",
  "calendar",
  "check",
  "chevron-down",
  "chevron-left",
  "chevron-right",
  "chevrons-left",
  "chevrons-right",
  "circle-check",
  "circle-x",
  "clock",
  "copy",
  "ellipsis",
  "eye",
  "eye-off",
  "file",
  "grip-vertical",
  "info",
  "keyboard",
  "list-filter",
  "loader",
  "menu",
  "minus",
  "pause",
  "play",
  "plus",
  "rotate-ccw",
  "save",
  "search",
  "settings",
  "square",
  "star",
  "trending-down",
  "trending-up",
  "triangle-alert",
  "upload",
  "wrench",
  "x",
  "zoom-in",
  "zoom-out",
] as const;

export type IconName = (typeof ICONS)[number];

/** 앱이 더하는 아이콘의 이름. CSS 변수 이름에 그대로 들어간다. */
export const ICON_NAME = /^[a-z][a-z\d]*(-[a-z\d]+)*$/;
export const ICON_NAME_RULE = "이름은 skip-back처럼 영어 소문자, 숫자, -로 적습니다.";
