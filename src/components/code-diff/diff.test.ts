import { describe, expect, it } from "vitest";
import { diffLines, diffSequences, diffWords, groupHunks, pairRows } from "./diff";

const show = (before: string, after: string) =>
  diffLines(before, after).map((line) => ({ added: "+", removed: "-", context: " " })[line.kind] + line.text);

describe("diffLines", () => {
  it("바뀐 줄만 추가와 삭제로 나눈다", () => {
    expect(show("a\nb\nc\n", "a\nB\nc\nd\n")).toEqual([" a", "-b", "+B", " c", "+d"]);
  });
  it("빈 글과 CRLF를 다룬다", () => {
    expect(show("", "a\n")).toEqual(["+a"]);
    expect(show("a\n", "")).toEqual(["-a"]);
    expect(show("a\r\nb", "a\nb")).toEqual([" a", " b"]);
  });
  it("양쪽 줄 번호를 따로 센다", () => {
    expect(diffLines("a\nb", "x\na\nb").map((line) => [line.oldNumber, line.newNumber])).toEqual([[undefined, 1], [1, 2], [2, 3]]);
  });
});

describe("diffSequences", () => {
  /** 비교용 최장 공통 부분열 길이. */
  const lcsLength = (a: string[], b: string[]) => {
    const row = new Array<number>(b.length + 1).fill(0);
    for (const x of a) {
      let diagonal = 0;
      b.forEach((y, index) => {
        const above = row[index + 1];
        row[index + 1] = x === y ? diagonal + 1 : Math.max(above, row[index]);
        diagonal = above;
      });
    }
    return row[b.length];
  };

  it("무작위 입력에서 원본과 결과를 되살리고 공통 줄이 최대다", () => {
    let seed = 7;
    const random = (max: number) => {
      seed = (seed * 1103515245 + 12345) % 2147483648;
      return Math.floor((seed / 2147483648) * max);
    };
    for (let round = 0; round < 300; round += 1) {
      const make = () => Array.from({ length: random(12) }, () => "abcd"[random(4)]);
      const a = make();
      const b = make();
      const edits = diffSequences(a, b);
      let i = 0;
      let j = 0;
      for (const edit of edits) {
        if (edit === "equal") expect(a[i]).toBe(b[j]);
        if (edit !== "insert") i += 1;
        if (edit !== "delete") j += 1;
      }
      expect([i, j]).toEqual([a.length, b.length]);
      expect(edits.filter((edit) => edit === "equal")).toHaveLength(lcsLength(a, b));
    }
  });
  it("차이가 제한을 넘으면 통째로 바뀐 것으로 본다", () => {
    expect(diffSequences(["a", "x", "b"], ["c", "x", "d"], 1)).toEqual(["delete", "delete", "delete", "insert", "insert", "insert"]);
  });
});

describe("보기용 묶음", () => {
  const lines = diffLines("1\n2\n3\n4\n5\n6\n7\n8", "1\n2\n3\n4\nX\n6\n7\n8");
  it("바뀐 줄 둘레만 남기고 접은 줄 수를 센다", () => {
    const { hunks, skippedAfter } = groupHunks(lines, 1);
    expect(hunks).toHaveLength(1);
    expect(hunks[0].skippedBefore).toBe(3);
    expect(hunks[0].lines.map((line) => line.text)).toEqual(["4", "5", "X", "6"]);
    expect(skippedAfter).toBe(2);
    expect(groupHunks(lines, Infinity).hunks[0].lines).toHaveLength(9);
  });
  it("지운 줄과 들어온 줄을 짝짓는다", () => {
    const rows = pairRows(diffLines("a\nb", "A\nB\nC"));
    expect(rows.map(({ left, right }) => [left?.text, right?.text])).toEqual([["a", "A"], ["b", "B"], [undefined, "C"]]);
  });
  it("바뀐 낱말을 나누고, 많이 다르면 나누지 않는다", () => {
    expect(diffWords("port: 3000", "port: 8080")?.after).toEqual([{ text: "port: ", isChanged: false }, { text: "8080", isChanged: true }]);
    expect(diffWords("완전히 다른 글", "something else")).toBeUndefined();
  });
});
