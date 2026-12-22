import { describe, expect, it } from "vitest";
import { getInitials } from "./initials";

describe("getInitials", () => {
  it.each([
    ["홍길동", "길동"],
    ["김솔", "김솔"],
    ["Ada Lovelace", "AL"],
    ["ada", "A"],
    ["  ", ""],
    ["😀 웃음", "😀웃"],
  ])("%s → %s", (name, expected) => expect(getInitials(name)).toBe(expected));

  it("팀 이름은 앞 두 글자를 쓴다", () => expect(getInitials("디자인팀", true)).toBe("디자"));
});
