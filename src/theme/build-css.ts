import { findContrastProblems, reconnectAliases, type ContrastProblem, type ThemeMode } from "./contrast";
import { parseSelector, type ComponentStyles, type RadiusPreset, type StyleRule, type Theme, type ThemeValue } from "./define-theme";
import { accentColors, infoColors } from "./roles";
import { SLOTS, type SlotDefinition, type SlotName } from "./slots";
import type { ThemeToken } from "./tokens";

const DEFAULT_INFO = "#2563eb";

const RADIUS_NAMES = ["control-mini", "control-small", "control-medium", "control-large", "surface", "badge", "checkbox", "toast", "sheet", "tooltip"];
const RADIUS_VALUES: Record<RadiusPreset, readonly number[]> = {
  none: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  small: [2, 3, 4, 4, 4, 2, 2, 4, 6, 2],
  medium: [5, 7, 9, 10, 12, 5, 4, 12, 16, 6],
  large: [8, 11, 14, 16, 20, 8, 6, 18, 24, 10],
  full: [9999, 9999, 9999, 9999, 24, 9999, 6, 24, 28, 12],
};

/** 반경 토큰을 쓰지 않고 고정된 값으로 그리는 자리. radius를 정한 테마에서는 나머지와 같은 단계를 따른다. */
const FIXED_RADIUS_SLOTS: ComponentStyles = {
  "chat-bubble": {
    base: { borderRadius: "var(--radius-surface)" },
    "side:sent": { borderBottomRightRadius: "var(--radius-control-mini)" },
    "side:received": { borderBottomLeftRadius: "var(--radius-control-mini)" },
  },
  "chat-composer": { base: { borderRadius: "var(--radius-surface)" } },
  "chat-typing": { base: { borderRadius: "var(--radius-surface)" } },
  "date-input": { base: { borderRadius: "var(--radius-control-medium)" } },
  "picker-panel": {
    base: { borderRadius: "var(--radius-surface)" },
    sheet: { borderRadius: "var(--radius-sheet) var(--radius-sheet) 0 0" },
  },
  "picker-navigation": { base: { borderRadius: "var(--radius-control-small)" } },
  "picker-month": { base: { borderRadius: "var(--radius-control-medium)" } },
  "table-page-layout-card": { base: { borderRadius: "var(--radius-surface)" } },
  "toolbar-menu-item": { base: { borderRadius: "var(--radius-control-mini)" } },
  input: {
    "variant:big": { borderRadius: "var(--radius-control-large)" },
    "variant:hero": { borderRadius: "var(--radius-control-large)" },
  },
  select: {
    "variant:big": { borderRadius: "var(--radius-control-large)" },
    "variant:hero": { borderRadius: "var(--radius-control-large)" },
  },
};

/** 알약 모양은 한 줄짜리 칸에만 어울린다. 높이가 있는 자리는 카드와 같은 반경을 쓴다. */
const FULL_RADIUS_EXCEPTIONS: ComponentStyles = {
  ...Object.fromEntries(
    (["textarea", "tag-input", "radio", "file-input-item", "error-boundary", "skeleton"] satisfies SlotName[]).map((name) => [
      name,
      { base: { borderRadius: "var(--radius-surface)" } },
    ]),
  ),
  // 한 모서리만 알약 반경이면 나머지 모서리가 0으로 눌린다. 말풍선 꼬리는 작은 반경으로 둔다.
  "chat-bubble": {
    "side:sent": { borderBottomRightRadius: "6px" },
    "side:received": { borderBottomLeftRadius: "6px" },
  },
  // 밑줄만 있는 칸이 활처럼 휜다.
  "segmented-code-input-cell": { "variant:line": { borderRadius: "4px" } },
};

const MODES = ["light", "dark"] as const;
const valueFor = (mode: ThemeMode, value: ThemeValue) => (typeof value === "string" ? value : value[mode === "light" ? 0 : 1]);

/** 테마가 한 모드에서 선언할 토큰. */
function declaredTokens(theme: Theme, mode: ThemeMode): Map<string, string> {
  const declared = new Map<string, string>();
  const add = (values: Partial<Record<ThemeToken, string>>) => {
    for (const [name, value] of Object.entries(values)) declared.set(name, value);
  };
  if (theme.accent !== undefined) add(accentColors(mode, theme.accent));
  if (theme.info !== undefined || theme.accent !== undefined) add(infoColors(mode, theme.info ?? DEFAULT_INFO));
  if (mode === "light") {
    if (theme.radius !== undefined)
      RADIUS_NAMES.forEach((name, index) => declared.set(`--radius-${name}`, `${RADIUS_VALUES[theme.radius!][index]}px`));
    const font = typeof theme.font === "string" ? { body: theme.font, display: theme.font, control: theme.font } : theme.font;
    for (const [name, value] of Object.entries(font ?? {})) if (value !== undefined) declared.set(`--font-${name}`, value);
  }
  for (const [name, value] of Object.entries(theme.tokens ?? {}) as [string, ThemeValue][]) {
    // 라이브러리의 다크 블록이 색과 그림자를 다시 선언하므로, 값이 하나여도 다크에 다시 적는다.
    const isRedeclaredInDark = /^--(color|shadow)-/.test(name);
    if (mode === "light" || isRedeclaredInDark || typeof value !== "string") declared.set(name, valueFor(mode, value));
  }
  reconnectAliases(mode, declared);
  return declared;
}

function toDeclaration(property: string, value: string): string {
  // 포커스 링도 box-shadow로 그린다. 그림자를 통째로 덮으면 링이 사라지므로 그림자 자리만 바꾼다.
  if (property === "boxShadow") {
    const layers = ["--tw-inset-shadow", "--tw-inset-ring-shadow", "--tw-ring-offset-shadow", "--tw-ring-shadow"];
    const important = /\s*!important$/.test(value) ? " !important" : "";
    const shadow = value.replace(/\s*!important$/, "");
    return `--tw-shadow: ${shadow === "none" ? "0 0 #0000" : shadow}; box-shadow: ${layers.map((name) => `var(${name}, 0 0 #0000)`).join(", ")}, var(--tw-shadow)${important};`;
  }
  const name = property.startsWith("--")
    ? property
    : property.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`).replace(/^(webkit|moz|ms)-/, "-$1-");
  return `${name}: ${value};`;
}

/** 자리 하나를 고르는 선택자. 특이도는 조건 수로만 정해지도록 테마 범위는 :where로 감싼다. */
function slotSelector(slot: SlotName, conditions: string, state: string | undefined, scope: string): string {
  const definition: SlotDefinition = SLOTS[slot];
  const target = `[data-ui="${slot}"]${conditions}`;
  if (state === undefined) return `${target}${scope}`;
  const isPointerState = state === ":hover" || state === ":active";
  const guard = isPointerState ? ':where(:not(:disabled, [aria-disabled="true"], [data-disabled]))' : "";
  if (definition.control === undefined) return `${target}${state}${guard}${scope}`;
  return `${state}${guard} ~ ${definition.control === "inside" ? "* " : ""}${target}${scope}`;
}

function componentRules(components: ComponentStyles, scopes: Record<ThemeMode, string>): string[] {
  const rules: string[] = [];
  const emit = (slot: SlotName, conditions: string, state: string | undefined, declarations: [string, ThemeValue][]) => {
    for (const mode of MODES) {
      const own = mode === "light" ? declarations : declarations.filter(([, value]) => typeof value !== "string");
      if (own.length === 0) continue;
      const body = own.map(([property, value]) => toDeclaration(property, valueFor(mode, value))).join(" ");
      const rule = `${slotSelector(slot, conditions, state, scopes[mode])} { ${body} }`;
      // 터치 화면에서는 누른 뒤 hover가 남는다.
      rules.push(state === ":hover" ? `@media (hover: hover) { ${rule} }` : rule);
    }
  };
  for (const [slot, styles] of Object.entries(components) as [SlotName, Record<string, StyleRule>][]) {
    // 조건이 적은 규칙을 먼저 둔다. 특이도가 같을 때만 적은 순서를 따른다.
    const entries = Object.entries(styles).sort(([a], [b]) => Number(b === "base") - Number(a === "base"));
    for (const [selector, rule] of entries) {
      const conditions = parseSelector(slot, selector)
        .map(({ name, value }) => (value === "" ? `[data-${name}]` : `[data-${name}="${value}"]`))
        .join("");
      const all = Object.entries(rule) as [string, ThemeValue | StyleRule][];
      emit(slot, conditions, undefined, all.filter(([key]) => !key.startsWith(":")) as [string, ThemeValue][]);
      for (const [state, declarations] of all.filter(([key]) => key.startsWith(":")))
        emit(slot, conditions, state, Object.entries(declarations) as [string, ThemeValue][]);
    }
  }
  return rules;
}

export interface ThemeCss {
  css: string;
  /** 테마가 바꾼 색 가운데 읽기 어려운 짝. 비어 있으면 모두 기준을 지킨다. */
  problems: ContrastProblem[];
}

/** 테마를 CSS로 만든다. `styles.css`나 `tokens.css` 다음에 불러온다. */
export function buildThemeCss(theme: Theme): ThemeCss {
  const own = theme.name === undefined ? undefined : `[data-theme="${theme.name}"]`;
  const blocks = own ? [own, `.dark${own},\n.dark ${own},\n${own} .dark`] : [":root", ".dark"];
  const darkRoots = own ? [`.dark${own}`, `.dark ${own}`, `${own} .dark`] : [".dark"];
  const scopes = {
    light: own ? `:where(${own}, ${own} *)` : "",
    dark: `:where(${darkRoots.flatMap((root) => [root, `${root} *`]).join(", ")})`,
  };
  const problems: ContrastProblem[] = [];
  const parts = ["/* @thewrong/ui 테마. defineTheme으로 만든 파일이므로 직접 고치지 않는다. */"];
  MODES.forEach((mode, index) => {
    const declared = declaredTokens(theme, mode);
    problems.push(...findContrastProblems(mode, declared));
    if (declared.size > 0)
      parts.push(`${blocks[index]} {\n${[...declared].map(([name, value]) => `  ${name}: ${value};`).join("\n")}\n}`);
  });
  const rules = [
    ...(theme.radius !== undefined ? componentRules(FIXED_RADIUS_SLOTS, scopes) : []),
    ...(theme.radius === "full" ? componentRules(FULL_RADIUS_EXCEPTIONS, scopes) : []),
    ...componentRules(theme.components ?? {}, scopes),
  ];
  if (rules.length > 0) parts.push(rules.join("\n"));
  return { css: `${parts.join("\n\n")}\n`, problems };
}

/** 대비 문제를 사람이 읽을 한 줄로 바꾼다. */
export function describeContrastProblem({ mode, foreground, background, ratio, minimum }: ContrastProblem): string {
  const place = `${mode === "light" ? "라이트" : "다크"}: ${foreground} / ${background}`;
  if (ratio === undefined) return `${place} 대비를 계산할 수 없습니다. 6자리 색이 아니면 직접 확인하세요.`;
  return `${place} 대비가 ${(Math.floor(ratio * 100) / 100).toFixed(2)}:1입니다. ${minimum}:1 이상이어야 합니다.`;
}
