import { isValueList, type Sheet } from "./define";

/** `scripts/docs/read-api.mjs`가 읽은 컴포넌트에서 여기서 보는 것. */
export interface ComponentApi {
  name: string;
  members: readonly { name: string; choices: readonly unknown[]; default?: string }[];
  /** 네이티브에서 물려받은 `disabled`, `readOnly`, `checked`. */
  nativeStates: readonly string[];
}
type CheckedSheet = Pick<Sheet, "name" | "states" | "looks" | "alone" | "skipped">;

const WHERE = "site/states/";
const show = (values: readonly unknown[]) => values.map((value) => JSON.stringify(value)).join(", ");
const getDefault = (text: string | undefined) => text?.replace(/^["'`](.*)["'`]$/, "$1");

/** 한 장의 축이 보여 주는 prop과 그 값. `~`로 시작하는 축은 안에 적은 props를 본다. */
function readShown({ states, looks, alone }: CheckedSheet): Map<string, Set<unknown>> {
  const shown = new Map<string, Set<unknown>>();
  const add = (name: string, value: unknown) => shown.set(name, (shown.get(name) ?? new Set()).add(value));
  for (const [axis, values] of [states, looks, alone].flatMap((axes) => Object.entries(axes))) {
    if (isValueList(values)) values.forEach((value) => add(axis, value));
    else for (const props of Object.values(values)) for (const [name, value] of Object.entries(props)) add(name, value);
  }
  return shown;
}

/** 축에 적은 값이 그 prop의 값을 모두 담고 기본값부터 시작하는지 본다. */
function findValueProblems(target: CheckedSheet, { name, choices, default: initial }: ComponentApi["members"][number], values: ReadonlySet<unknown>): string[] {
  const axis = [target.states, target.looks, target.alone].map((axes) => axes[name]).find((found) => found !== undefined);
  // boolean의 기본값을 적지 않은 것은 false다.
  const usual = getDefault(initial) ?? (choices.includes(false) ? "false" : undefined);
  // `~` 축 안에서만 준 prop은 적지 않은 칸에서 기본값이 나온다.
  const missing = choices.filter((value) => !values.has(value) && (axis !== undefined || String(value) !== usual));
  const problems = missing.length > 0 ? [`"${name}"의 값 ${show(missing)}이 축에 없습니다. ${WHERE}의 그 축에 더하세요.`] : [];
  const hasUsual = choices.some((value) => String(value) === usual);
  if (axis && isValueList(axis) && hasUsual && String(axis[0]) !== usual) problems.push(`"${name}"의 축은 기본값 ${usual}부터 적어야 합니다. 맨 앞이 이름 없는 기본 칸이 됩니다.`);
  return problems;
}

/** 까닭 없이 뺐거나, 이제 없는 prop을 뺀 것. */
function findSkipProblems({ skipped }: CheckedSheet, names: readonly string[]): string[] {
  return Object.entries(skipped).flatMap(([name, reason]) => [
    ...(names.includes(name) ? [] : [`skipped의 "${name}"은 없는 prop입니다. 지우세요.`]),
    ...(reason?.trim() ? [] : [`skipped의 "${name}"에 까닭을 적으세요.`]),
  ]);
}

function findSheetProblems(target: CheckedSheet, { members, nativeStates }: ComponentApi): string[] {
  const shown = readShown(target);
  const names = [...members.map(({ name }) => name), ...nativeStates];
  const inherited = nativeStates.filter((name) => !members.some((member) => member.name === name)).map((name) => ({ name, choices: [false, true] }));
  const problems = [...members.filter(({ choices }) => choices.length > 0), ...inherited].flatMap((prop) => {
    const { name, choices } = prop;
    const values = shown.get(name);
    if (name in target.skipped) return values ? [`"${name}"이 축에도 있고 skipped에도 있습니다. 하나만 남기세요.`] : [];
    if (values) return findValueProblems(target, prop, values);
    return [`"${name}"(${show(choices)})이 빠졌습니다. ${WHERE}에서 겹칠 수 있는 상태면 states, 모양이면 looks, 다른 것과 얽히지 않으면 alone에 적고, 보여 줄 것이 없으면 skipped에 까닭을 적으세요.`];
  });
  return [...problems, ...findSkipProblems(target, names)].map((text) => `${target.name}: ${text}`);
}

/**
 * 축이 빠진 곳을 고치는 방법과 함께 돌려준다. `functions`는 컴포넌트가 아니지만 화면에 무언가 띄우는 공개 함수다.
 * `undrawn`은 그릴 것이 없는 컴포넌트와 까닭이다.
 */
export function findCoverageProblems(sheets: readonly CheckedSheet[], undrawn: Readonly<Record<string, string>>, components: readonly ComponentApi[], functions: readonly string[] = []): string[] {
  const problems: string[] = [];
  const names = sheets.map(({ name }) => name);
  for (const component of components) {
    const found = sheets.find(({ name }) => name === component.name);
    const isUndrawn = component.name in undrawn;
    if (found && isUndrawn) problems.push(`${component.name}: 장이 있는데 UNDRAWN에도 있습니다. 하나만 남기세요.`);
    if (found) problems.push(...findSheetProblems(found, component));
    else if (!isUndrawn) problems.push(`${component.name}: All states에 없습니다. ${WHERE}의 알맞은 분류 파일에 sheet()로 축을 적으세요. 그릴 것이 없으면 ${WHERE}index.ts의 UNDRAWN에 까닭을 적습니다.`);
  }
  for (const [name, reason] of Object.entries(undrawn)) {
    if (!components.some((component) => component.name === name)) problems.push(`${name}: UNDRAWN에 적힌 컴포넌트가 없습니다. 지우세요.`);
    if (!reason.trim()) problems.push(`${name}: UNDRAWN에 까닭을 적으세요.`);
  }
  for (const [index, name] of names.entries()) {
    if (!components.some((component) => component.name === name) && !functions.includes(name)) problems.push(`${name}: 공개한 컴포넌트에 없는 이름입니다. 지우거나 고치세요.`);
    if (names.indexOf(name) !== index) problems.push(`${name}: 장이 둘입니다. 하나로 합치세요.`);
  }
  return problems;
}

/**
 * 화면에 나온 이름표를 기록한 것과 견준다. `exceptions`는 볼 수 없는 이름표와 까닭이고,
 * `* closing`처럼 적으면 그 상태 모두다. 화면에 나온 것을 적었거나 걸리는 것이 없으면 낡은 예외다.
 */
export function findLabelProblems(recorded: readonly string[], seen: ReadonlySet<string>, exceptions: Readonly<Record<string, string>>): string[] {
  const covers = (pattern: string, label: string) => (pattern.startsWith("* ") ? label.split(" ")[1]?.startsWith(pattern.slice(2)) ?? false : pattern === label);
  const problems = recorded
    .filter((label) => !seen.has(label) && !Object.keys(exceptions).some((pattern) => covers(pattern, label)))
    .map((label) => `이름표 "${label}"가 All states에 나오지 않습니다. ${WHERE}의 그 컴포넌트에 이 상태가 되는 축을 더하고, 볼 수 없으면 예외에 까닭을 적으세요.`);
  for (const [pattern, reason] of Object.entries(exceptions)) {
    const labels = recorded.filter((label) => covers(pattern, label));
    // 움직이는 동안의 상태처럼 묶어 적은 것은 빠르기에 따라 보이기도 하므로, 걸리는 이름표가 있으면 둔다.
    const isStale = pattern.startsWith("* ") ? labels.length === 0 : labels.every((label) => seen.has(label));
    if (isStale) problems.push(`예외 "${pattern}"는 이제 필요 없습니다. 지우세요.`);
    if (!reason.trim()) problems.push(`예외 "${pattern}"에 까닭을 적으세요.`);
  }
  return problems;
}
