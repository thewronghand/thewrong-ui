import { describe, expect, it } from "vitest";
import { getStickyOffsets } from "./useStickyColumns";

describe("고정 컬럼 위치", () => {
  it("앞선 고정 컬럼의 폭을 더한 자리에 놓인다", () => {
    expect(getStickyOffsets([100, 50.5, 80])).toEqual([0, 100, 150.5]);
  });

  it("모바일에서 숨어 폭이 0인 컬럼은 자리를 차지하지 않는다", () => {
    expect(getStickyOffsets([100, 0, 80])).toEqual([0, 100, 100]);
  });
});
