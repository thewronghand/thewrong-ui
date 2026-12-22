import { describe, expect, it } from "vitest";
import { addTags } from "./tag-utils";

describe("addTags", () => {
  it("쉼표와 줄바꿈으로 나누고 빈 것과 겹치는 것을 뺀다", () => {
    expect(addTags(["가"], " 나, 가,,다\n나", {})).toEqual({ tags: ["가", "나", "다"], rejected: [] });
  });
  it("개수 제한과 검사에 걸린 것은 rejected로 돌려준다", () => {
    expect(addTags(["가"], "나,다", { maxTags: 2 })).toEqual({ tags: ["가", "나"], rejected: ["다"] });
    expect(addTags([], "a@b, 이상함", { validate: (tag) => tag.includes("@") })).toEqual({ tags: ["a@b"], rejected: ["이상함"] });
  });
});
