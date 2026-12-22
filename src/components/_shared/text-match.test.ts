import { describe, expect, it } from "vitest";
import { matchesQuery } from "./text-match";

describe("matchesQuery", () => {
  it("대소문자와 앞뒤 공백을 무시하고 여러 필드에서 찾는다", () => {
    expect(matchesQuery(" SET ", "설정", "settings")).toBe(true);
    expect(matchesQuery("없음", "설정", undefined)).toBe(false);
    expect(matchesQuery("", "설정")).toBe(true);
  });
});
