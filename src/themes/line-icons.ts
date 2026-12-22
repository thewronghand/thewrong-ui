import type { ThemeInput } from "@/theme";

const PATHS = {
  check: "M5 12.5l4.5 4.5L19 7.5",
  x: "M6 6l12 12M18 6L6 18",
  minus: "M5 12h14",
  plus: "M5 12h14M12 5v14",
  "chevron-down": "M6 9l6 6 6-6",
  "chevron-left": "M15 6l-6 6 6 6",
  "chevron-right": "M9 6l6 6-6 6",
  "chevrons-left": "M12 6l-6 6 6 6M19 6l-6 6 6 6",
  "chevrons-right": "M5 6l6 6-6 6M12 6l6 6-6 6",
  "arrow-down": "M12 5v14M6 13l6 6 6-6",
  "arrow-left": "M19 12H5M11 6l-6 6 6 6",
  "arrow-up": "M12 19V5M6 11l6-6 6 6",
  search: "M16.5 16.5L20.5 20.5M4 11a7 7 0 1 0 14 0a7 7 0 1 0-14 0",
} as const;

/** 자주 보이는 선 아이콘을 같은 굵기와 끝 모양으로 다시 그린다. */
export function lineIcons(width: number, end: "round" | "square"): ThemeInput["icons"] {
  const join = end === "round" ? "round" : "miter";
  return Object.fromEntries(
    Object.entries(PATHS).map(([name, path]) => [
      name,
      `<svg viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="${width}" stroke-linecap="${end}" stroke-linejoin="${join}"><path d="${path}"/></svg>`,
    ]),
  );
}
