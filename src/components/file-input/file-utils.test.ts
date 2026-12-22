import { describe, expect, it } from "vitest";
import { formatFileSize, matchesAccept, splitFiles } from "./file-utils";

const file = (name: string, type: string, size = 1) => new File(["x".repeat(size)], name, { type });

describe("matchesAccept", () => {
  it.each([
    ["사진.PNG", "image/png", ".png,.jpg", true],
    ["사진.webp", "image/webp", "image/*", true],
    ["문서.pdf", "application/pdf", "image/*, application/pdf", true],
    ["문서.pdf", "application/pdf", "image/*", false],
    ["아무거나", "", undefined, true],
  ])("%s (%s) accept=%s → %s", (name, type, accept, expected) => {
    expect(matchesAccept({ name, type }, accept)).toBe(expected);
  });
});

describe("splitFiles", () => {
  it("걸린 이유를 나누고, 걸린 파일은 개수에 넣지 않는다", () => {
    const files = [file("a.txt", "text/plain"), file("큰.png", "image/png", 20), file("b.png", "image/png"), file("c.png", "image/png")];
    const { accepted, rejected } = splitFiles(files, 1, { accept: "image/*", maxSize: 10, maxFiles: 2 });
    expect(accepted.map((item) => item.name)).toEqual(["b.png"]);
    expect(rejected.map((item) => [item.file.name, item.reason])).toEqual([["a.txt", "type"], ["큰.png", "size"], ["c.png", "count"]]);
  });
});

describe("formatFileSize", () => {
  it.each([[0, "0B"], [1023, "1023B"], [1024, "1KB"], [1536, "1.5KB"], [5 * 1024 ** 2, "5MB"], [2 * 1024 ** 4, "2TB"]])("%d → %s", (bytes, expected) => {
    expect(formatFileSize(bytes)).toBe(expected);
  });
});
