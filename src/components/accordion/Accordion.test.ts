import { describe, expect, it } from "vitest";
import { toggleAccordionValue } from "./Accordion";

describe("toggleAccordionValue", () => {
  it("single은 다른 항목을 접고 multiple은 남긴다", () => {
    expect(toggleAccordionValue(["a"], "b", "single")).toEqual(["b"]);
    expect(toggleAccordionValue(["a"], "b", "multiple")).toEqual(["a", "b"]);
    expect(toggleAccordionValue(["a"], "a", "single")).toEqual([]);
  });
});
