/**
 * 색으로 채운 면(보낸 말풍선, 토스트, 툴팁) 안에 놓은 것이 읽히게, 색 토큰을 면의 색과 글자의 색에서 다시 만든다.
 * 면과 글자가 화면의 모드와 반대로 밝거나 어두워, 그 안에 놓은 것이 화면의 색을 쓰면 묻힌다. 테마마다 다른 것(강조색, 바탕)만 `own`에 적는다.
 */

/** 면 안에 놓은 다른 테마나 모드. 제 바탕을 깔고 있으므로 면의 색을 쓰지 않는다. */
export const GROUND_SCOPE = ':is([data-ui="theme-scope"], [data-theme], .light, .dark)';
export const GROUND_INSIDE = `> :where(:not(${GROUND_SCOPE}))`;

export const mix = (color: string, share: number, base: string) => `color-mix(in oklab, ${color} ${share}%, ${base})`;

/** 색 하나와 그것을 쓰는 토큰의 이름(`--color-` 뒤). */
export type GroundToken = [value: string, ...names: string[]];

/** `text`는 글자의 색, `away`는 글자가 옅어지지 않게 면을 미는 반대쪽 색이다. */
export function createGround({ face, text, away }: Record<"face" | "text" | "away", string>) {
  const toward = (share: number) => mix(text, share, face);
  const beyond = (share: number) => mix(away, share, face);
  const shared: GroundToken[] = [
    [text, "primary-fg", "focus-primary", "focus-primary-soft", "focus-danger", "fg-default", "fg-accent", "fg-danger", "fg-danger-placeholder", "fg-muted", "fg-subtle", "neutral-fg", "icon-primary"],
    [toward(70), "fg-disabled", "icon-secondary"],
    [toward(50), "border-default", "border-primary", "primary-border"],
    [toward(30), "border-subtle", "border-faint", "neutral-border", "border-table-cell", "border-table-header"],
    [beyond(16), "bg-surface", "bg-table-row-plain", "bg-table-row-even", "bg-table-row-odd"],
    [beyond(28), "bg-subtle", "bg-faint", "neutral-subtle", "bg-table-header", "bg-table-row-hover"],
    [beyond(40), "bg-muted", "bg-disabled", "bg-radio-disabled-indicator", "primary-subtle", "bg-table-row-selected"],
    ["var(--color-error-subtle)", "error-surface"],
    // 글자색에 종류의 색을 조금만 섞어, 읽히면서 오름과 내림이 갈린다.
    ...["success", "warning", "error", "info"].flatMap((status): GroundToken[] => [
      [mix(`var(--color-${status})`, 24, beyond(28)), `${status}-subtle`],
      [mix(`var(--color-${status})`, 10, text), `${status}-fg`],
    ]),
  ];
  return {
    toward,
    beyond,
    tokens: (own: GroundToken[]) =>
      [...shared, ...own].flatMap(([value, ...names]) => names.map((name) => `  --color-${name}: ${value};`)).join("\n"),
  };
}
