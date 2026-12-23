import { defineTheme } from "@thewrong/ui/theme";
import * as themes from "@thewrong/ui/themes";
import { describe, expect, it } from "vitest";

import { listStyles, setStyle, toCode } from "./theme-code";

const HOVER = { slot: "button", selector: "variant:primary", state: ":hover" };
const BASE = { slot: "button", selector: "base", state: "" };

describe("setStyle", () => {
  it("값을 지우면 비게 된 자리도 함께 지운다", () => {
    const one = setStyle(undefined, HOVER, "color", "#ffffff");
    expect(one).toEqual({ button: { "variant:primary": { ":hover": { color: "#ffffff" } } } });
    const two = setStyle(one, BASE, "borderRadius", "4px");
    expect(setStyle(two, HOVER, "color", undefined)).toEqual({ button: { base: { borderRadius: "4px" } } });
    expect(setStyle(one, HOVER, "color", undefined)).toBeUndefined();
  });

  it("바꾼 것을 모두 펼친다", () => {
    const styles = setStyle(setStyle(undefined, HOVER, "color", "#ffffff"), BASE, "borderRadius", "4px");
    expect(listStyles(styles)).toEqual([
      { ...HOVER, property: "color", value: "#ffffff" },
      { ...BASE, property: "borderRadius", value: "4px" },
    ]);
  });
});

describe("toCode", () => {
  it("만든 코드를 실행하면 화면에서 쓴 테마와 같다", () => {
    const input = {
      accent: "#0f8b8d",
      radius: 9,
      text: { base: 15 },
      font: 'ui-rounded, "SF Pro Rounded", sans-serif',
      components: { button: { base: { fontWeight: "700" }, "variant:primary": { color: ["#111111", "#eeeeee"] as const, ":hover": { opacity: "0.9" } } } },
    };
    const code = toCode({ base: "carrot", input }, "my-theme");
    const body = code.replace(/^import .*$/gm, "").replace("export default", "return");
    const made = new Function("defineTheme", "carrot", body)(defineTheme, themes.carrot);
    expect(made).toEqual(defineTheme({ name: "my-theme", extends: themes.carrot, ...input }));
  });
});
