import type { ThemeInput } from "@/theme";
import { IN_DARK } from "@/theme/scope";
import { GROUND_INSIDE } from "@/themes/ground";
import { svgUrl } from "@/themes/svg-url";

import { COLORS, GLOBES, MASKS, TAILS } from "./images";
import { flat, GROUND, INK, stripes, ui } from "./parts";

/**
 * 잉크와 바탕, 두 색뿐이다. 잉크는 `--color-primary-fg`, 바탕은 `--color-bg-surface`이고 나머지 토큰은 둘을 가리킨다.
 * 잉크로 채운 면 안에서는 두 색을 통째로 바꿔, 안에 놓은 컴포넌트가 고치지 않아도 읽힌다.
 */

const pair = (part: "ink" | "ground"): [string, string] => [COLORS.light[part], COLORS.dark[part]];

const INKED = [
  "primary", "primary-hover", "primary-active", "primary-indicator", "primary-border", "focus-primary", "focus-primary-soft", "focus-danger",
  "fg-default", "fg-muted", "fg-subtle", "fg-accent", "fg-danger", "fg-danger-placeholder", "icon-primary", "icon-secondary", "icon-tertiary", "bg-handle",
  "border-default", "border-danger", "border-primary", "border-table-header", "success", "warning", "info", "error", "error-hover", "error-active",
  ...["success", "warning", "info", "error", "neutral"].flatMap((status) => [`${status}-fg`, `${status}-border`]), "neutral-fill",
  "chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-6",
];
const GROUNDED = [
  "fg-on-primary", "fg-on-success", "fg-on-error", "fg-on-warning", "fg-on-info", "fg-inverse", "icon-inverse", "bg-page", "bg-faint", "error-surface",
  ...["primary", "success", "warning", "info", "error", "neutral"].map((status) => `${status}-subtle`), "bg-table-header", "bg-table-row-even", "bg-table-row-odd", "bg-table-row-plain",
];
/** 묽은 잉크. 숫자는 잉크의 몫(%)이다. 가는 선과 옅은 면, 끈 것에만 쓴다. */
const THIN = {
  "fg-disabled": 68, "icon-disabled": 50, "border-disabled": 40, "border-subtle": 50, "border-faint": 36, "border-table-cell": 36, "border-table-row-dashed": 36,
  "bg-subtle": 8, "bg-muted": 14, "bg-disabled": 6, "bg-radio-disabled-indicator": 16, "error-muted": 14, "button-secondary-hover": 8, "button-secondary-active": 14,
  "bg-table-row-hover": 8, "bg-table-row-selected": 10, "bg-table-row-selected-hover": 14,
};

const channel = (hex: string, at: number) => Number.parseInt(hex.slice(at, at + 2), 16);
/** 토큰은 대비를 검사할 수 있게 hex로 적는다. */
const thin = (share: number): [string, string] => {
  const mix = ({ ink, ground }: { ink: string; ground: string }) => `#${[1, 3, 5].map((at) => Math.round((channel(ink, at) * share + channel(ground, at) * (100 - share)) / 100).toString(16).padStart(2, "0")).join("")}`;
  return [mix(COLORS.light), mix(COLORS.dark)];
};
/** 바탕색을 반투명하게. */
const veiled = (alpha: string): [string, string] => [`${COLORS.light.ground}${alpha}`, `${COLORS.dark.ground}${alpha}`];
const named = <Value>(names: readonly string[], value: Value) => names.map((name) => [`--color-${name}`, value] as const);

/** 토스트 위에 놓이는 색. */
const ON_TOAST = ["fg-toast", "fg-toast-muted", "fg-toast-hover", "toast-tone-success", "toast-tone-danger", "toast-tone-warning", "toast-tone-info"] as const;
/** 토스트의 옅은 버튼과 선. */
const EDGES = ["bg-toast-tertiary", "bg-toast-tertiary-hover", "bg-toast-tertiary-active", "border-toast"] as const;

export const TOKENS: ThemeInput["tokens"] = Object.fromEntries([
  ["--color-primary-fg", pair("ink")],
  ["--color-bg-surface", pair("ground")],
  ...named(INKED, INK),
  ...named(GROUNDED, GROUND),
  ...Object.entries(THIN).map(([name, share]) => [`--color-${name}`, thin(share)] as const),
  ["--color-bg-overlay", veiled("d9")],
  ["--color-bg-toast-backdrop", veiled("99")],
  ...named(["bg-toast", "bg-tooltip"], INK),
  ...named(["fg-tooltip", ...ON_TOAST], GROUND),
  ...named(EDGES, thin(80)),
]);

/** 컴포넌트가 늘 `dark`를 붙이는 묻는 토스트는 화면의 모드를 따르게 뺀다. */
const ROOTS = `:theme:where(:root, [data-theme], .light, .dark):where(:not(${ui("action-toast")}))`;
/** 잉크로 채운 채 다른 컴포넌트를 담는 면. */
export const FACES = `:is(${ui("card")}[data-variant="filled"], ${ui("list-item")}[data-selected]:not([data-disabled]), ${ui("table-row")}[data-selected], ${ui("chat-bubble")}[data-side="sent"], ${ui("table-header-cell", "modal-header", "drawer-header", "toast", "action-toast", "tooltip", "info-tooltip-content")})`;

const DRAWN = Object.keys(TAILS["light-ink"]);
/** 그림은 테마를 켠 요소에 한 번만 적고, 쓰는 자리에서는 지금의 잉크와 바탕에 맞는 것을 가리킨다. */
const painted = (mode: "light" | "dark") => [["a", "ink"], ["b", "ground"]].map(([side, part]) => Object.entries(TAILS[`${mode}-${part}` as keyof typeof TAILS]).map(([name, data]) => `--akira-${side}-${name}: url("data:image/png;base64,${data}");`).join(" ")).join(" ");
const point = (ink: "a" | "b", ground: "a" | "b") => DRAWN.map((name) => `--akira-${name}-ink: var(--akira-${ink}-${name}); --akira-${name}-ground: var(--akira-${ground}-${name});`).join(" ");
/** 두 색을 바꾼 면 안의 토큰. */
export const turned = (ink: "a" | "b", ground: "a" | "b") => {
  const [one, other] = [`var(--akira-${ink})`, `var(--akira-${ground})`];
  return `--color-primary-fg: ${one}; --color-bg-surface: ${other}; ${INKED.map((name) => `--color-${name}: ${one};`).join(" ")} ${GROUNDED.map((name) => `--color-${name}: ${other};`).join(" ")}
  ${Object.entries(THIN).map(([name, share]) => `--color-${name}: color-mix(in srgb, ${one} ${share}%, ${other});`).join(" ")}
  --slider-thumb-background: ${one}; --slider-thumb-border: ${other}; --slider-track-filled: ${one}; --slider-track-rest: ${other}; --scrollbar-thumb: ${one}; ${point(ink, ground)}`;
};

/** 이어받은 테마가 강조색을 바꾸면 라이브러리가 이 토큰들을 여러 색으로 다시 만든다. 두 색을 지키려고 CSS에서 한 번 더 잉크와 바탕을 가리킨다. `:not(#akira)`는 토큰을 적은 규칙보다 앞서게 한다. */
const REMADE = new Set(["primary", "primary-hover", "primary-active", "fg-on-primary", "primary-indicator", "primary-subtle", "primary-border", "border-primary", "focus-primary", "fg-accent", "chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-6", "info", "fg-on-info", "info-subtle", "info-border", "info-fg"]);
const kept = [[INKED, INK], [GROUNDED, GROUND]] as const;

export const INKS = `
${ROOTS}:not(#akira) { ${kept.flatMap(([names, value]) => names.filter((name) => REMADE.has(name)).map((name) => `--color-${name}: ${value};`)).join(" ")} --color-toast-tone-info: ${GROUND}; }
${ROOTS} { --akira-a: ${INK}; --akira-b: ${GROUND}; ${painted("light")} ${point("a", "b")}
  ${Object.entries(MASKS).map(([name, data]) => `--akira-${name}: url("data:image/png;base64,${data}");`).join(" ")} ${Object.entries(GLOBES).map(([name, svg]) => `--akira-globe-${name}: ${svgUrl(svg)};`).join(" ")} }
${ROOTS}${IN_DARK} { ${painted("dark")} }
${ui("toast", "action-toast", "tooltip", "info-tooltip-content")}:theme { background-color: var(--akira-a); color: var(--akira-b); }
/* 묻는 토스트에 늘 붙는 \`dark\`가 토큰을 다크의 색으로 되돌리므로 다시 적는다. \`:not(#akira)\`는 그 규칙보다 앞서게 한다. */
${ui("action-toast")}:theme:not(#akira) { ${ON_TOAST.map((name) => `--color-${name}: var(--akira-b);`).join(" ")} --color-bg-toast: var(--akira-a); ${EDGES.map((name) => `--color-${name}: color-mix(in srgb, var(--akira-a) 80%, var(--akira-b));`).join(" ")} }
/* 주의와 위험은 아이콘이 같아 색으로만 갈린다. 위험은 빗금을 두른다. */
${ui("action-toast")}[data-tone="danger"]:theme { border: 6px solid transparent; background: ${flat("var(--akira-a)")} padding-box, ${stripes(4, "var(--akira-b)", "var(--akira-a)")} border-box; }
${FACES}:theme ${GROUND_INSIDE} { ${turned("b", "a")} }
${FACES} ${FACES}:theme { background-color: var(--akira-b); color: var(--akira-a); }
${FACES} ${FACES}:theme ${GROUND_INSIDE} { ${turned("a", "b")} }`;
