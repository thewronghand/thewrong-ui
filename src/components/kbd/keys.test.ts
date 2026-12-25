import { describe, expect, it } from "vitest";
import { en } from "@/locale/en";
import { ko } from "@/locale/ko";
import { parseKeys } from "./keys";

const symbols = (keys: string, isMac: boolean) => parseKeys(keys, isMac, en).map((key) => key.symbol);

describe("parseKeys", () => {
  it("mod를 기기에 맞게 바꾼다", () => {
    expect(symbols("mod+shift+k", true)).toEqual(["⌘", "⇧", "K"]);
    expect(symbols("mod+shift+k", false)).toEqual(["Ctrl", "⇧", "K"]);
  });
  it("+ 키 자체도 나타낸다", () => {
    expect(symbols("mod++", false)).toEqual(["Ctrl", "+"]);
    expect(symbols("+", false)).toEqual(["+"]);
  });
  it("보조기술이 읽을 이름을 준다", () => {
    expect(parseKeys("up", false, en)[0].name).toBe("Up arrow");
    expect(parseKeys("up", false, ko)[0].name).toBe("위쪽 화살표");
  });
});
