import { describe, expect, it } from "vitest";

import { findCoverageProblems, findLabelProblems, type ComponentApi } from "./coverage";
import { expandSheet, sheet, type Sheet } from "./define";

interface ToggleProps {
  size?: "small" | "large";
  pressed?: boolean;
  disabled?: boolean;
  value?: string;
}
const API: ComponentApi = {
  name: "Toggle",
  members: [{ name: "size", choices: ["small", "large"], default: '"small"' }, { name: "pressed", choices: [false, true] }, { name: "value", choices: [] }],
  nativeStates: ["disabled"],
};
const draw = () => null;
const full = sheet<ToggleProps>({ name: "Toggle", states: { pressed: [false, true], disabled: [false, true] }, alone: { size: ["small", "large"] }, draw });
const check = (target: Sheet) => findCoverageProblems([target], {}, [API]);

describe("축을 모두 적었는지", () => {
  it("모두 적으면 조용하고, prop이나 네이티브의 상태가 빠지면 어디에 적을지 알린다", () => {
    expect(check(full)).toEqual([]);
    expect(check({ ...full, states: { pressed: [false, true] } })).toEqual([expect.stringMatching(/^Toggle: "disabled"\(false, true\)이 빠졌습니다\. site\/states\//)]);
    expect(check({ ...full, alone: {} })).toEqual([expect.stringContaining('"size"("small", "large")이 빠졌습니다')]);
  });

  it("축에 없는 값과, 기본값부터 적지 않은 축을 알린다", () => {
    expect(check({ ...full, alone: { size: ["small"] } })).toEqual([expect.stringContaining('"size"의 값 "large"이 축에 없습니다')]);
    expect(check({ ...full, alone: { size: ["large", "small"] } })).toEqual([expect.stringContaining("기본값 small부터")]);
    expect(check({ ...full, states: { ...full.states, pressed: [true, false] } })).toEqual([expect.stringContaining("기본값 false부터")]);
  });

  it("prop이 아닌 축에 적은 props도 센다. 적지 않은 칸은 기본값이다", () => {
    const cases = sheet<ToggleProps>({ name: "Toggle", states: { "~look": { usual: {}, "big and on": { size: "large", pressed: true } }, disabled: [false, true] }, draw });
    expect(check(cases)).toEqual([]);
    expect(check({ ...cases, states: { ...cases.states, "~look": { usual: {}, on: { pressed: true } } } })).toEqual([expect.stringContaining('"size"(')]);
  });

  it("까닭이 빈 것, 없는 prop, 축에도 있는 것을 skipped에서 찾는다", () => {
    expect(check({ ...full, skipped: { gone: "까닭" } })).toEqual([expect.stringContaining('"gone"은 없는 prop')]);
    expect(check({ ...full, alone: {}, skipped: { size: " " } })).toEqual([expect.stringContaining("까닭을 적으세요")]);
    expect(check({ ...full, skipped: { size: "까닭" } })).toEqual([expect.stringContaining("하나만 남기세요")]);
  });

  it("장이 없는 컴포넌트와, 없어진 컴포넌트의 장을 알린다", () => {
    expect(findCoverageProblems([], {}, [API])).toEqual([expect.stringMatching(/^Toggle: All states에 없습니다/)]);
    expect(findCoverageProblems([], { Toggle: "까닭" }, [API])).toEqual([]);
    expect(findCoverageProblems([full], { Toggle: "까닭" }, [API])).toHaveLength(1);
    expect(findCoverageProblems([full, full], {}, [API])).toEqual([expect.stringContaining("장이 둘")]);
    expect(findCoverageProblems([full], { Gone: "까닭" }, [])).toEqual([expect.stringMatching(/^Gone: /), expect.stringContaining("공개한 컴포넌트에 없는 이름")]);
    expect(findCoverageProblems([full], {}, [], ["Toggle"])).toEqual([]);
  });
});

describe("이름표가 모두 나왔는지", () => {
  const recorded = ["menu", "menu closing", "menu side:top", "drawer closing", "toggle pressed"];
  const seen = new Set(["menu", "toggle pressed"]);

  it("나오지 않은 상태를 알리고, 까닭이 있는 예외는 넘어간다", () => {
    expect(findLabelProblems(recorded, seen, { "* closing": "닫는 동안", "* side:": "자리" })).toEqual([]);
    expect(findLabelProblems(recorded, seen, { "* closing": "닫는 동안" })).toEqual([expect.stringContaining('"menu side:top"가 All states에 나오지 않습니다')]);
  });

  it("이미 나온 것, 없어진 것, 까닭이 빈 예외를 알린다", () => {
    const usual = { "* closing": "닫는 동안", "* side:": "자리" };
    expect(findLabelProblems(recorded, seen, { ...usual, "toggle pressed": "까닭" })).toEqual([expect.stringContaining('"toggle pressed"는 이제 필요 없습니다')]);
    expect(findLabelProblems(recorded, seen, { ...usual, "gone on": "까닭" })).toEqual([expect.stringContaining('"gone on"는 이제 필요 없습니다')]);
    expect(findLabelProblems(recorded, seen, { ...usual, "* closing": "" })).toEqual([expect.stringContaining("까닭을 적으세요")]);
    expect(findLabelProblems(recorded, seen, { ...usual, "* flying": "나는 동안" })).toEqual([expect.stringContaining('"* flying"는 이제 필요 없습니다')]);
    // 움직이는 동안의 상태는 빠르기에 따라 보이기도 한다.
    expect(findLabelProblems(recorded, new Set(recorded), usual)).toEqual([]);
  });
});

describe("조합", () => {
  const sections = (target: Sheet) => expandSheet(target).map(({ cells }) => cells.map(({ section }) => section));

  it("모양마다 한 줄에 평소, 켜짐, 비활성, 켜진 채 비활성을 놓고, 홀로 바꾸는 축은 기본을 빼고 한 줄로 놓는다", () => {
    expect(sections(full)).toEqual([["toggle--default", "toggle--pressed", "toggle--disabled", "toggle--pressed--disabled"], ["toggle--size=large"]]);
    expect(sections({ ...full, states: { pressed: [false, true] }, looks: { size: ["small", "large"] }, alone: {} })).toEqual([["toggle--default", "toggle--pressed"], ["toggle--size=large", "toggle--size=large--pressed"]]);
  });

  it("축을 더해도 있던 칸의 주소는 그대로다", () => {
    const before = sections({ ...full, states: { pressed: [false, true] } }).flat();
    expect(sections(full).flat()).toEqual(expect.arrayContaining(before));
  });

  it("기본과 다른 것만 적는다", () => {
    const [row] = expandSheet({ ...full, states: { "~pick": { none: {}, "one item": { value: "a" } }, disabled: [false, true] } });
    expect(row?.cells.map(({ caption, section }) => [caption, section])).toEqual([["default", "toggle--default"], ["one item", "toggle--pick=one-item"], ["disabled", "toggle--disabled"], ["one item · disabled", "toggle--pick=one-item--disabled"]]);
  });

  it("첫 모양은 상위 분류, 나머지는 하위 분류로 줄에 한 번만 적고, 칸에는 상태만 적는다", () => {
    const button = sheet<{ color?: "primary" | "danger"; look?: "filled" | "link"; loading?: boolean; size?: "small" | "large" }>({
      name: "Button",
      states: { loading: [false, true] },
      looks: { color: ["primary", "danger"], look: ["filled", "link"] },
      alone: { size: ["small", "large"] },
      draw,
    });
    const chips = [["default"], ["loading"]];
    expect(expandSheet(button).map(({ group, label, isStart, cells }) => [group, label, isStart, cells.map((cell) => cell.chips)])).toEqual([
      ["primary", "filled", true, chips],
      [undefined, "link", false, chips],
      ["danger", "filled", true, chips],
      [undefined, "link", false, chips],
      ["size", undefined, true, [["large"]]],
    ]);
  });

  it("칸이 많거나 넓으면 줄을 나누고 이름은 첫 줄에만 적는다", () => {
    const wide = { ...full, width: 500, states: { "~pick": { a: {}, b: {}, c: {} } }, looks: { size: ["small", "large"] }, alone: {} };
    expect(expandSheet(wide).map(({ label, cells }) => [label, cells.length])).toEqual([["small", 2], [undefined, 1], ["large", 2], [undefined, 1]]);
  });

  it("alone 축은 정한 칸만 연다", () => {
    const cells = expandSheet({ ...full, opens: { by: "click", axes: ["size"] } }).flatMap((row) => row.cells);
    expect(cells.filter(({ isOpenable }) => isOpenable).map(({ section }) => section)).toEqual(["toggle--default", "toggle--size=large"]);
    const withoutDefault = expandSheet({ ...full, opens: { by: "click", axes: ["size"], isDefaultClosed: true } }).flatMap((row) => row.cells);
    expect(withoutDefault.filter(({ isOpenable }) => isOpenable).map(({ section }) => section)).toEqual(["toggle--size=large"]);
  });
});
