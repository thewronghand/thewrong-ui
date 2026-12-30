import { findContrastProblems, type ContrastProblem } from "./contrast";
import { contrast, normalizeHex } from "./color";
import { scopeCss } from "./custom-css";
import { declaredTokens, valueFor } from "./declared-tokens";
import {
  parseSelector,
  type ComponentStyles,
  type StyleRule,
  type Theme,
  type ThemeCondition,
  type ThemeInput,
  type ThemeValue,
  type VariantStyles,
} from "./define-theme";
import { themeScopes, type ThemeScopes } from "./scope";
import { SLOTS, type OpenSlotName, type SlotDefinition, type SlotName } from "./slots";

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
  "picker-panel": { base: { borderRadius: "var(--radius-surface)" } },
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

function toDeclaration(property: string, value: string): string {
  // 앞뒤에 붙인 장식은 스크린리더가 읽지 않게 빈 대체 텍스트를 준다. 모르는 브라우저는 앞의 선언을 쓴다.
  if (property === "content" && /^"[^"]*"$/.test(value)) return `content: ${value}; content: ${value} / "";`;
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

const OFF_STATES = ["disabled", "pending", "loading"];
const NOT_OFF = ':where(:not(:disabled, [aria-disabled="true"], [data-disabled], [data-pending], [data-loading]))';
const isPaint = (property: string) => /^(color|background|border\w*Color|boxShadow|opacity|filter)/.test(property);

/** 자리 하나를 고르는 선택자. 특이도는 조건 수로만 정해지도록 테마 범위는 :where로 감싼다. */
function slotSelector(slot: SlotName, conditions: string, state: string | undefined, scope: string): string {
  const definition: SlotDefinition = SLOTS[slot];
  const target = `[data-ui="${slot}"]${conditions}`;
  if (state === undefined) return `${target}${scope}`;
  if (state.startsWith("::")) return `${target}${scope}${state}`; // 가상 요소 뒤에는 조건을 둘 수 없다.
  const isPointerState = state === ":hover" || state === ":active";
  const guard = isPointerState ? NOT_OFF : "";
  if (definition.control === undefined) return `${target}${state}${guard}${scope}`;
  return `${state}${guard} ~ ${definition.control === "inside" ? "* " : ""}${target}${scope}`;
}

type Declaration = [property: string, value: ThemeValue];

/**
 * 월 칸은 안쪽의 표시와 띠가 칠한다. 둘이 생기기 전처럼 칸을 직접 꾸민 테마에서는 둘을 비우고 칸이 칠하게 되돌린다.
 * 표시나 띠를 적은 테마는 새 구조를 아는 것이므로 그대로 둔다.
 */
function monthCellRules({ components = {}, conditions = [] }: Theme, scope: string): string[] {
  const all = [components, ...conditions.map((condition) => condition.components ?? {})];
  if (all.some((own) => own["picker-month-marker"] !== undefined || own["picker-month-band"] !== undefined)) return [];
  // 칠을 셈하면 테두리나 윤곽선처럼 빠지는 것이 생긴다. 표시와 띠에 가려지지 않는 것만 빼고 모두 꾸민 것으로 본다.
  const isCoverProof = (property: string) => /^(--|color$|font|letterSpacing$|lineHeight$|text|border\w*Radius$)/.test(property);
  const isDecorated = (rule: object): boolean =>
    Object.entries(rule).some(([key, value]) => (/^:[^:]/.test(key) ? isDecorated(value) : !isCoverProof(key)));
  if (!all.some((own) => Object.values(own["picker-month"] ?? {}).some(isDecorated))) return [];
  return [`[data-ui="picker-month"]${scope} { --picker-month-inner: transparent; --picker-month-cell: initial; }`];
}

function componentRules(components: ComponentStyles, scopes: ThemeScopes["rules"], variants?: VariantStyles): string[] {
  const rules: string[] = [];
  const emit = (slot: SlotName, conditions: string, state: string | undefined, declarations: Declaration[]) => {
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
    const states: readonly string[] = (SLOTS[slot] as SlotDefinition).states ?? [];
    // 조건이 적은 규칙을 먼저 둔다. 특이도가 같을 때만 적은 순서를 따른다.
    const entries = Object.entries(styles).sort(([a], [b]) => Number(b === "base") - Number(a === "base"));
    for (const [selector, rule] of entries) {
      const parts = parseSelector(slot, selector, variants);
      const conditions = parts.map(({ name, value }) => (value === "" ? `[data-${name}]` : `[data-${name}="${value}"]`)).join("");
      const all = Object.entries(rule) as [string, ThemeValue | StyleRule][];
      const plain = all.filter(([key]) => !key.startsWith(":")) as Declaration[];
      // 색을 바꿔도 비활성과 로딩 중에는 라이브러리의 흐린 색을 지킨다. 그 상태를 직접 고른 규칙은 그대로 둔다.
      const keepsOffLook = states.some((state) => OFF_STATES.includes(state)) && !parts.some(({ name }) => OFF_STATES.includes(name));
      if (keepsOffLook) {
        emit(slot, conditions, undefined, plain.filter(([property]) => !isPaint(property)));
        emit(slot, `${conditions}${NOT_OFF}`, undefined, plain.filter(([property]) => isPaint(property)));
      } else emit(slot, conditions, undefined, plain);
      for (const [state, declarations] of all.filter(([key]) => key.startsWith(":")) as [string, StyleRule][])
        emit(slot, conditions, state, Object.entries(state.startsWith("::") ? { content: '""', ...declarations } : declarations) as Declaration[]);
    }
  }
  return rules;
}

const variantComponents = (variants: VariantStyles): ComponentStyles =>
  Object.fromEntries(
    Object.entries(variants).map(([slot, styles]) => [
      slot,
      Object.fromEntries(Object.entries(styles).map(([name, rule]) => [`${(SLOTS[slot as OpenSlotName] as SlotDefinition).open}:${name}`, rule])),
    ]),
  );

/**
 * 아이콘의 선은 감추고, 새 그림 모양으로 글자색을 오려 낸다. 크기와 회전은 원래 아이콘의 것을 쓴다.
 * 그림은 변수에 담아, 길이가 긴 범위 선택자를 아이콘마다 되풀이하지 않는다.
 */
function iconRules(icons: Readonly<Record<string, string>>, scopes: ThemeScopes): string[] {
  const names = Object.keys(icons);
  if (names.length === 0) return [];
  const images = Object.entries(icons).map(([name, svg]) => {
    const text = svg.trim().replace(/\s+/g, " ");
    const source = text.includes("xmlns=") ? text : text.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
    // 마스크는 불투명한 부분만 쓰므로 그림의 색은 상관없다.
    return `  --icon-${name}: url("data:image/svg+xml,${encodeURIComponent(source).replace(/'/g, "%27")}");`;
  });
  const targets = `:is(${names.map((name) => `[data-icon="${name}"]`).join(", ")})${scopes.rules.light}`;
  const mask = "var(--icon) center / contain no-repeat";
  return [
    `${scopes.tokens.light} {\n${images.join("\n")}\n}`,
    ...names.map((name) => `[data-icon="${name}"] { --icon: var(--icon-${name}); }`),
    `${targets} { background-color: currentColor; -webkit-mask: ${mask}; mask: ${mask}; }`,
    `${targets} > * { display: none; }`,
  ];
}

function mediaQuery({ width, pointer, contrast: preference }: ThemeCondition["when"]): string {
  return [
    ...(width?.from !== undefined ? [`(min-width: ${width.from}px)`] : []),
    ...(width?.below !== undefined ? [`(max-width: ${width.below - 0.02}px)`] : []),
    ...(pointer !== undefined ? [`(pointer: ${pointer})`] : []),
    ...(preference !== undefined ? ["(prefers-contrast: more)"] : []),
  ].join(" and ");
}

const isHex = (value: unknown): value is string => typeof value === "string" && /^#([\da-f]{3}|[\da-f]{6})$/i.test(value);

/** 한 규칙 안에 글자색과 배경색을 함께 적었으면 그 짝도 확인한다. */
function findRuleProblems(components: ComponentStyles): ContrastProblem[] {
  return Object.entries(components).flatMap(([slot, styles]) =>
    Object.entries(styles as Record<string, StyleRule>).flatMap(([selector, rule]) =>
      MODES.flatMap((mode) => {
        const [color, background] = [rule.color, rule.backgroundColor].map((value) => (value === undefined ? undefined : valueFor(mode, value)));
        if (!isHex(color) || !isHex(background)) return [];
        const ratio = contrast(normalizeHex(color), normalizeHex(background));
        if (ratio >= 4.5) return [];
        return [{ mode, foreground: `${slot} "${selector}" color`, background: "backgroundColor", ratio, minimum: 4.5 }];
      }),
    ),
  );
}

export interface ThemeCss {
  css: string;
  /** 테마가 바꾼 색 가운데 읽기 어려운 짝. 비어 있으면 모두 기준을 지킨다. */
  problems: ContrastProblem[];
}

const toBlock = (selector: string, declared: ReadonlyMap<string, string>) =>
  `${selector} {\n${[...declared].map(([name, value]) => `  ${name}: ${value};`).join("\n")}\n}`;

/** 앱이 `:root`에서 조절하는 토큰. 테마가 불러온 순서와 상관없이 지도록 특이도 없이 선언한다. */
const APP_TOKENS = ["--splash-drops"];

/** 테마의 토큰 선언. 앱이 조절하는 토큰은 따로 떼어 낸다. */
function tokenBlocks(selector: string, declared: ReadonlyMap<string, string>): string[] {
  const own = new Map([...declared].filter(([name]) => !APP_TOKENS.includes(name)));
  const adjustable = new Map([...declared].filter(([name]) => APP_TOKENS.includes(name)));
  // 모드만 바꾼 안쪽에서 다시 선언하면 `ThemeScope`에 적은 값이 거기서 풀린다.
  const outer = selector.split(",\n").filter((part) => !part.startsWith(".light")).join(", ");
  return [...(own.size > 0 ? [toBlock(selector, own)] : []), ...(adjustable.size > 0 ? [toBlock(`:where(${outer})`, adjustable)] : [])];
}

function radiusRules(radius: ThemeInput["radius"], scopes: ThemeScopes["rules"]): string[] {
  return [
    ...(radius !== undefined ? componentRules(FIXED_RADIUS_SLOTS, scopes) : []),
    ...(radius === "full" ? componentRules(FULL_RADIUS_EXCEPTIONS, scopes) : []),
  ];
}

/** 테마를 CSS로 만든다. `styles.css`나 `tokens.css` 다음에 불러온다. */
export function buildThemeCss(theme: Theme): ThemeCss {
  const scopes = themeScopes(theme.name);
  const problems: ContrastProblem[] = [];
  const parts = ["/* @thewrong/ui 테마. defineTheme으로 만든 파일이므로 직접 고치지 않는다. */"];
  for (const mode of MODES) {
    const declared = declaredTokens(theme, mode);
    problems.push(...findContrastProblems(mode, declared));
    parts.push(...tokenBlocks(scopes.tokens[mode], declared));
  }
  const added = variantComponents(theme.variants ?? {});
  problems.push(...findRuleProblems(added), ...findRuleProblems(theme.components ?? {}));
  const body = typeof theme.font === "string" ? theme.font : theme.font?.body;
  const rules = [
    // 글꼴은 물려받는 속성이라, 앱이 body의 글꼴을 따로 정했으면 그 값이 이긴다.
    ...(body !== undefined ? [`${scopes.tokens.light} { font-family: var(--font-body); }`] : []),
    ...radiusRules(theme.radius, scopes.rules),
    ...componentRules(added, scopes.rules, theme.variants),
    ...componentRules(theme.components ?? {}, scopes.rules, theme.variants),
    ...monthCellRules(theme, scopes.rules.light),
    ...iconRules({ ...theme.icons, ...theme.appIcons }, scopes),
  ];
  if (rules.length > 0) parts.push(rules.join("\n"));
  if (theme.css !== undefined) parts.push(scopeCss(theme.css, scopes.rules.light));

  for (const { when, radius, text, tokens, components = {} } of theme.conditions ?? []) {
    const inner: string[] = [];
    for (const mode of MODES) {
      const own = declaredTokens({ radius, text, tokens }, mode);
      if (own.size === 0) continue;
      inner.push(...tokenBlocks(scopes.tokens[mode], own));
      const known = new Set(findContrastProblems(mode, declaredTokens(theme, mode)).map(describeContrastProblem));
      problems.push(
        ...findContrastProblems(mode, new Map([...declaredTokens(theme, mode), ...own])).filter((problem) => !known.has(describeContrastProblem(problem))),
      );
    }
    problems.push(...findRuleProblems(components));
    inner.push(...radiusRules(radius, scopes.rules), ...componentRules(components, scopes.rules, theme.variants));
    if (inner.length > 0) parts.push(`@media ${mediaQuery(when)} {\n${inner.join("\n")}\n}`);
  }
  return { css: `${parts.join("\n\n")}\n`, problems };
}

/** 테마가 더한 variant를 `<Button variant="brand">`로 쓸 수 있게 하는 타입 선언. 더한 것이 없으면 undefined다. */
export function buildVariantTypes(theme: Theme): string | undefined {
  const names = Object.entries(theme.variants ?? {}).flatMap(([slot, styles]) => Object.keys(styles).map((name) => `    "${slot} ${name}": true;`));
  if (names.length === 0) return undefined;
  return `// @thewrong/ui 테마가 더한 variant. defineTheme으로 만든 파일이므로 직접 고치지 않는다.
import "@thewrong/ui/theme";

declare module "@thewrong/ui/theme" {
  interface CustomVariants {
${names.join("\n")}
  }
}
`;
}

/** 대비 문제를 사람이 읽을 한 줄로 바꾼다. */
export function describeContrastProblem({ mode, foreground, background, ratio, minimum }: ContrastProblem): string {
  const place = `${mode === "light" ? "라이트" : "다크"}: ${foreground} / ${background}`;
  if (ratio === undefined) return `${place} 대비를 계산할 수 없습니다. 6자리 색이 아니면 직접 확인하세요.`;
  return `${place} 대비가 ${(Math.floor(ratio * 100) / 100).toFixed(2)}:1입니다. ${minimum}:1 이상이어야 합니다.`;
}
