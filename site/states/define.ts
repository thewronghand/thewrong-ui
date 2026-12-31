import type { ReactNode } from "react";

/** 유니언 props(셀렉트의 searchable 등)는 갈래마다 다른 prop까지 모은다. */
type KeysOf<P> = P extends unknown ? keyof P : never;
type ValueOf<P, K> = P extends unknown ? (K extends keyof P ? P[K] : never) : never;
/** 조합한 props. 갈래를 따지지 않아 무엇이든 빠질 수 있다. */
export type Combination<P> = { [K in KeysOf<P>]?: ValueOf<P, K> };
/** `~`로 시작하는 이름은 prop이 아닌 상태다. 고른 항목이나 값의 있고 없음처럼, 이름마다 그 상태를 만드는 props를 적는다. */
type Cases<P> = Readonly<Record<string, Combination<P>>>;
/** 축과 그 값. 맨 앞이 기본값이거나 끈 것이다. */
export type Axes<P> = { readonly [K in KeysOf<P>]?: readonly ValueOf<P, K>[] } & { readonly [K in `~${string}`]?: Cases<P> };

/** 눌러서 여는 법. */
export interface Opening {
  by: "click" | "hover" | "contextmenu";
  /** 누르거나 가리킬 요소의 선택자. 적지 않으면 여는 버튼을 찾는다. */
  on?: string;
  /** 떠서 열리지 않고 칸 안에서 바뀐다. */
  isInside?: boolean;
  /** 기본 칸과, 여기 적은 `alone` 축의 칸만 연다. 적지 않으면 모든 칸을 연다. */
  axes?: readonly string[];
  /** 기본 칸은 열 것이 없다. */
  isDefaultClosed?: boolean;
}

interface Common {
  /** 공개한 이름. `Radio.Item`처럼 묶인 것은 점까지 적는다. */
  name: string;
  /** 칸의 폭(px). 부모의 폭을 채우는 것에 준다. */
  width?: number;
  opens?: Opening;
  /** 칸의 위를 맞춘다. 적지 않으면 아래를 맞춘다. 입력칸은 라벨이 있고 없음에 따라 높이가 달라 아래를 맞춰야 칸끼리 나란하고, 표나 탭은 위를 맞춰야 한다. */
  isTopAligned?: boolean;
}

/** 컴포넌트 한 장. 상태와 모양의 축만 적으면 조합은 `expandSheet`가 곱한다. */
export interface Definition<P> extends Common {
  /** 서로 겹칠 수 있는 상태. 전부 곱해 한 줄에 놓는다. */
  states?: Axes<P>;
  /** variant나 color처럼 모양을 바꾸는 것. 곱한 것마다 한 줄이 된다. */
  looks?: Axes<P>;
  /** size처럼 상태와 얽히지 않는 것. 다른 것은 기본값으로 두고 하나씩만 바꾼다. */
  alone?: Axes<P>;
  /** 보여 주지 않는 prop과 까닭. */
  skipped?: { readonly [K in KeysOf<P>]?: string };
  /** 조합한 props로 그린다. `id`는 칸마다 다르다. */
  draw: (props: Combination<P>, id: string) => ReactNode;
}

type AnyProps = Readonly<Record<string, unknown>>;
type AnyAxes = Readonly<Record<string, readonly unknown[] | Readonly<Record<string, AnyProps>>>>;
/** 어느 컴포넌트의 것인지 지운 한 장. */
export interface Sheet extends Common {
  states: AnyAxes;
  looks: AnyAxes;
  alone: AnyAxes;
  skipped: Readonly<Record<string, string | undefined>>;
  draw: (props: AnyProps, id: string) => ReactNode;
}

export function sheet<P>({ states = {}, looks = {}, alone = {}, skipped = {}, draw, ...common }: Definition<P>): Sheet {
  return { ...common, states: states as AnyAxes, looks: looks as AnyAxes, alone: alone as AnyAxes, skipped, draw: (props, id) => draw(props as Combination<P>, id) };
}

export const OFF_ON = [false, true] as const;
export const ON_OFF = [true, false] as const;

export interface Cell {
  /** 주소에서 `#states--` 뒤에 오는 것. 기본과 다른 것만 적으므로 축을 더해도 바뀌지 않는다. */
  section: string;
  /** 기본과 다른 것. 다 기본이면 `default`다. */
  caption: string;
  /** 줄의 이름에 없는, 이 칸만의 것. */
  chips: string[];
  props: AnyProps;
  isOpenable: boolean;
}
export interface Row {
  key: string;
  /** 상위 분류. 앞 줄과 같으면 비운다. */
  group?: string;
  /** 하위 분류. */
  label?: string;
  /** 앞 줄과 다른 묶음의 시작이다. */
  isStart?: boolean;
  cells: Cell[];
}

interface Choice {
  axis: string;
  /** 기본값이면 없다. */
  address?: string;
  caption?: string;
  /** 값의 이름. 끈 것이나 아무것도 더하지 않은 기본값이면 없다. */
  name?: string;
  props: AnyProps;
}

const slugify = (text: string) => text.replace(/([a-z0-9])([A-Z])/g, "$1-$2").replace(/[^A-Za-z0-9]+/g, "-").toLowerCase();
/** `Radio.Item`의 주소는 `radio-item`이다. */
export const getSlug = ({ name }: Pick<Sheet, "name">) => slugify(name);

/** prop의 값을 늘어놓은 축인지. 아니면 이름마다 props를 적은 것이다. */
export const isValueList = (values: AnyAxes[string]): values is readonly unknown[] => Array.isArray(values);

/** 축 하나의 값을 props와 이름으로 바꾼다. */
function readChoices(axis: string, values: AnyAxes[string], isAlone: boolean): Choice[] {
  if (!isValueList(values))
    return Object.entries(values).map(([name, props], index) => (index === 0 ? { axis, props } : { axis, props, address: `${slugify(axis.slice(1))}=${slugify(name)}`, caption: name, name }));
  return values.map((value, index) => {
    const props = { [axis]: value };
    if (value === true && index > 0) return { axis, props, address: axis, caption: axis, name: axis };
    // 홀로 놓은 것과 숫자는 값만 적으면 무엇의 값인지 알 수 없다.
    const caption = isAlone || typeof value !== "string" ? `${axis} ${String(value)}` : value;
    if (index === 0) return { axis, props, name: typeof value === "boolean" || value === undefined ? undefined : caption };
    return { axis, props, address: `${axis}=${String(value)}`, caption, name: caption };
  });
}

/** 축을 모두 곱한다. 뒤의 축이 먼저 바뀐다. */
function multiply(axes: AnyAxes): Choice[][] {
  return Object.entries(axes).reduce<Choice[][]>((rows, [axis, values]) => rows.flatMap((row) => readChoices(axis, values, false).map((choice) => [...row, choice])), [[]]);
}

function canOpen(opens: Opening | undefined, changed: readonly Choice[]): boolean {
  if (!opens) return false;
  const [first, ...others] = changed;
  if (!first) return !opens.isDefaultClosed;
  return opens.axes === undefined || (others.length === 0 && opens.axes.includes(first.axis));
}

const readNames = (choices: readonly Choice[]) => choices.flatMap(({ name }) => name ?? []);

/** `own`은 줄의 이름이 말해 주지 않는 이 칸만의 것이다. */
function toCell(target: Sheet, choices: Choice[], own: readonly Choice[]): Cell {
  const changed = choices.filter(({ address }) => address !== undefined);
  const names = readNames(own);
  return {
    section: [getSlug(target), ...(changed.length > 0 ? changed.map(({ address }) => address) : ["default"])].join("--"),
    caption: changed.map(({ caption }) => caption).join(" · ") || "default",
    chips: names.length > 0 ? names : ["default"],
    props: Object.assign({}, ...choices.map(({ props }) => props)),
    isOpenable: canOpen(target.opens, changed),
  };
}

/** 칸에 폭이 있으면 이 폭(px)을 넘지 않을 만큼만 옆으로 놓는다. */
const ROW_WIDTH = 1000;
const countFitting = (target: Sheet, most: number) => (target.width === undefined ? most : Math.max(1, Math.min(most, Math.floor(ROW_WIDTH / target.width))));

type AxisEntry = [string, AnyAxes[string]];
const countValues = (values: AnyAxes[string]) => (isValueList(values) ? values : Object.keys(values)).length;

/** 옆으로 놓을 축과 아래로 놓을 축. 상태가 여럿이면 뒤의 것은 아래로 내려 열이 늘 같은 상태를 뜻하게 한다. */
function splitAxes(target: Sheet): { across: AxisEntry[]; down: AxisEntry[] } {
  const [states, looks] = [Object.entries(target.states), Object.entries(target.looks)];
  // 상태가 없으면 줄마다 한 칸뿐이므로 마지막 모양을 옆으로 놓는다.
  if (states.length === 0) return { across: looks.slice(-1), down: looks.slice(0, -1) };
  const most = countFitting(target, 6);
  let [taken, columns] = [0, 1];
  for (const [, values] of states) {
    columns *= countValues(values);
    if (taken > 0 && columns > most) break;
    taken += 1;
  }
  return { across: states.slice(0, taken), down: [...looks, ...states.slice(taken)] };
}

/** 칸이 많은 줄은 나눠 놓는다. 이름은 첫 줄에만 적는다. */
function wrapRow(target: Sheet, { key, group, label, isStart, cells }: Row): Row[] {
  const size = countFitting(target, 8);
  return Array.from({ length: Math.ceil(cells.length / size) }, (_, line) => ({
    key: `${key} ${line}`,
    ...(line === 0 ? { group, label, isStart } : {}),
    cells: cells.slice(line * size, (line + 1) * size),
  }));
}

/** 한 장의 모든 칸. 첫 모양이 상위 분류, 나머지 모양이 하위 분류이고, 줄마다 상태를 모두 놓는다. 홀로 바꾸는 축은 한 줄씩 뒤에 붙인다. */
export function expandSheet(target: Sheet): Row[] {
  const { across, down } = splitAxes(target);
  const stateNames = Object.keys(target.states);
  // 평소, 켜짐, 비활성, 켜진 채 비활성 순이 되게 앞의 상태가 먼저 바뀐다.
  const columns = multiply(Object.fromEntries([...across].reverse())).map((choices) => choices.reverse());
  // 주소는 모양, 상태의 차례다. 아래로 내린 상태는 옆으로 놓은 상태 뒤에 온다.
  const order = (choices: Choice[]) => [...choices.filter(({ axis }) => !stateNames.includes(axis)), ...stateNames.flatMap((name) => choices.filter(({ axis }) => axis === name))];
  let last: string | undefined;
  const rows = multiply(Object.fromEntries(down)).map((choices) => {
    const [first, ...rest] = choices;
    const isGrouped = first !== undefined && rest.length > 0;
    const group = isGrouped ? (first.name ?? "default") : undefined;
    const label = readNames(isGrouped ? rest : choices).join(" · ") || (choices.length > 0 ? "default" : undefined);
    const row: Row = { key: choices.map(({ address }) => address ?? "").join("--"), group: group === last ? undefined : group, label, isStart: group !== last, cells: columns.map((column) => toCell(target, order([...choices, ...column]), column)) };
    last = group;
    return row;
  });
  const defaults = [...Object.entries(target.states), ...Object.entries(target.looks)].flatMap(([axis, values]) => readChoices(axis, values, false).slice(0, 1));
  const isGrouped = last !== undefined;
  const alone = Object.entries(target.alone).map(([axis, values], index) => {
    const label = axis.replace("~", "");
    return {
      key: `alone ${axis}`,
      // 상위 분류가 있는 장에서 하위 분류로 놓으면 마지막 분류의 것으로 읽힌다.
      ...(isGrouped ? { group: label } : { label }),
      isStart: isGrouped && index === 0,
      // 기본값은 맨 앞의 칸에 이미 있다. 축의 이름은 줄에 적혀 있으므로 값만 적는다.
      cells: readChoices(axis, values, true).slice(1).map((choice) => ({ ...toCell(target, [...defaults, choice], []), chips: [choice.name === label ? "true" : (choice.name?.replace(new RegExp(`^${label} (?=.)`), "") ?? "default")] })),
    };
  });
  return [...rows, ...alone].flatMap((row) => wrapRow(target, row));
}
