import { describe, expect, it } from "vitest";

import { buildThemeCss, describeContrastProblem } from "@/theme";

import * as themes from "./index";

describe("완성된 테마", () => {
  it.each(Object.entries(themes))("%s는 이름이 같고 모든 짝이 대비 기준을 지킨다", (name, theme) => {
    expect(theme.name).toBe(name);
    expect(buildThemeCss(theme).problems.map(describeContrastProblem)).toEqual([]);
  });
});
