import { describe, expect, it } from "vitest";

import { buildDocs, findStaleDocs } from "./generate.mjs";

describe("생성 문서", () => {
  it("저장소의 문서가 소스와 같다 (다르면 npm run docs)", () => {
    expect(findStaleDocs()).toEqual([]);
  }, 30000);

  it("props, 기본값, 필요한 패키지와 이전 이름을 코드에서 읽는다", () => {
    const files = buildDocs();
    const button = files.get("docs/components/button.md");
    expect(button).toContain('| `size` | `"mini" \\| "small" \\| "medium" \\| "large"` | `"medium"` |');
    expect(button).toContain("추가로 설치할 패키지가 없다.");
    const modal = files.get("docs/components/modal.md");
    expect(modal).toContain("함께 설치할 패키지: `motion`");
    expect(modal).not.toMatch(/^\| `isOpen`/m);
    expect(modal).toContain("이전 이름(동작하지만 새 코드에는 쓰지 않는다): `isOpen`");
    // 갈래마다 다른 유니언 props도 빠지지 않는다.
    expect(files.get("docs/components/select.md")).toContain("| `onLoadMore` |");
    expect(files.get("docs/components/toolbar.md")).toContain("## Toolbar.Summary.Item");
  }, 30000);
});
