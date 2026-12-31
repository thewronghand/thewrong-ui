import { resolve } from "node:path";
import { expect, it } from "vitest";

import { expandSheet } from "../site/states/define.ts";
import { findCoverageProblems } from "../site/states/coverage.ts";
import { GROUPS, SHEETS, UNDRAWN } from "../site/states/index.ts";
import { createApiReader } from "./docs/read-api.mjs";

it("공개한 컴포넌트의 모든 상태가 All states에 있다", { timeout: 60000 }, () => {
  const reader = createApiReader(resolve(import.meta.dirname, ".."), []);
  const entries = reader.folders.flatMap((folder) => reader.read(folder).entries);
  const components = entries.filter(({ kind }) => kind === "component");
  const functions = entries.filter(({ kind }) => kind === "function").map(({ name }) => name);
  expect(components.length).toBeGreaterThan(100);
  expect(findCoverageProblems(SHEETS, UNDRAWN, components, functions).join("\n")).toBe("");
});

it("칸의 주소가 겹치지 않고, 모든 장이 한 탭에 든다", () => {
  const sections = SHEETS.flatMap((sheet) => expandSheet(sheet).flatMap(({ cells }) => cells.map(({ section }) => section)));
  const places = [...sections, ...GROUPS.map(({ id }) => id)];
  expect(places.filter((place, index) => places.indexOf(place) !== index)).toEqual([]);
  expect(GROUPS.flatMap(({ sheets }) => sheets)).toHaveLength(SHEETS.length);
});
