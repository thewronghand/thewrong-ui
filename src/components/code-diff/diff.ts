export type DiffKind = "added" | "removed" | "context";

export interface DiffLine {
  kind: DiffKind;
  text: string;
  /** 이전 파일의 줄 번호(1부터). 추가된 줄에는 없다. */
  oldNumber?: number;
  /** 새 파일의 줄 번호(1부터). 지워진 줄에는 없다. */
  newNumber?: number;
}

export interface DiffHunk {
  lines: DiffLine[];
  /** 이 묶음 앞에 접힌 줄 수. */
  skippedBefore: number;
}

export interface DiffSegment {
  text: string;
  isChanged: boolean;
}

/** 이보다 많이 다르면 비교를 멈추고 통째로 바뀐 것으로 본다. 비교 시간과 메모리가 차이의 제곱으로 늘기 때문이다. */
const MAX_EDITS = 2000;

type Edit = "equal" | "delete" | "insert";

/** Myers 알고리즘으로 두 배열의 최소 편집을 구한다. 차이가 너무 크면 전체 삭제 + 전체 추가로 돌려준다. */
export function diffSequences(before: readonly string[], after: readonly string[], maxEdits = MAX_EDITS): Edit[] {
  let start = 0;
  while (start < before.length && start < after.length && before[start] === after[start]) start += 1;
  let endBefore = before.length;
  let endAfter = after.length;
  while (endBefore > start && endAfter > start && before[endBefore - 1] === after[endAfter - 1]) {
    endBefore -= 1;
    endAfter -= 1;
  }
  const n = endBefore - start;
  const m = endAfter - start;
  const middle = diffMiddle(before.slice(start, endBefore), after.slice(start, endAfter), Math.min(maxEdits, n + m));
  return [
    ...Array<Edit>(start).fill("equal"),
    ...(middle ?? [...Array<Edit>(n).fill("delete"), ...Array<Edit>(m).fill("insert")]),
    ...Array<Edit>(before.length - endBefore).fill("equal"),
  ];
}

function diffMiddle(a: readonly string[], b: readonly string[], limit: number): Edit[] | undefined {
  const n = a.length;
  const m = b.length;
  // furthest[k]는 대각선 k(= x - y)에서 가장 멀리 간 x. 편집 횟수마다 저장해 두고 끝에서 되짚는다.
  let furthest = new Map<number, number>([[1, 0]]);
  const history: Map<number, number>[] = [];
  for (let edits = 0; edits <= limit; edits += 1) {
    history.push(furthest);
    const next = new Map<number, number>();
    for (let k = -edits; k <= edits; k += 2) {
      const goesDown = k === -edits || (k !== edits && (furthest.get(k - 1) ?? -1) < (furthest.get(k + 1) ?? -1));
      let x = goesDown ? (furthest.get(k + 1) ?? 0) : (furthest.get(k - 1) ?? 0) + 1;
      let y = x - k;
      while (x < n && y < m && a[x] === b[y]) {
        x += 1;
        y += 1;
      }
      next.set(k, x);
      if (x >= n && y >= m) return backtrack(history, n, m);
    }
    furthest = next;
  }
  return undefined;
}

function backtrack(history: readonly Map<number, number>[], n: number, m: number): Edit[] {
  const edits: Edit[] = [];
  let x = n;
  let y = m;
  for (let step = history.length - 1; step >= 0; step -= 1) {
    const furthest = history[step];
    const k = x - y;
    const goesDown = k === -step || (k !== step && (furthest.get(k - 1) ?? -1) < (furthest.get(k + 1) ?? -1));
    const previousK = goesDown ? k + 1 : k - 1;
    const previousX = step === 0 ? 0 : (furthest.get(previousK) ?? 0);
    const previousY = step === 0 ? 0 : previousX - previousK;
    while (x > previousX && y > previousY) {
      edits.push("equal");
      x -= 1;
      y -= 1;
    }
    if (step > 0) edits.push(goesDown ? "insert" : "delete");
    x = previousX;
    y = previousY;
  }
  return edits.reverse();
}

const splitLines = (text: string): string[] => {
  if (text === "") return [];
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  if (lines[lines.length - 1] === "") lines.pop();
  return lines;
};

/** 두 글을 줄 단위로 비교한다. 줄 끝의 CRLF와 LF 차이는 무시한다. */
export function diffLines(before: string, after: string): DiffLine[] {
  const a = splitLines(before);
  const b = splitLines(after);
  let oldNumber = 0;
  let newNumber = 0;
  return diffSequences(a, b).map((edit): DiffLine => {
    if (edit === "delete") {
      oldNumber += 1;
      return { kind: "removed", text: a[oldNumber - 1], oldNumber };
    }
    newNumber += 1;
    if (edit === "insert") return { kind: "added", text: b[newNumber - 1], newNumber };
    oldNumber += 1;
    return { kind: "context", text: b[newNumber - 1], oldNumber, newNumber };
  });
}

/** 바뀐 줄 둘레의 `contextLines`줄만 남기고 나머지를 접는다. */
export function groupHunks(lines: readonly DiffLine[], contextLines: number): { hunks: DiffHunk[]; skippedAfter: number } {
  const isKept = new Array<boolean>(lines.length).fill(false);
  lines.forEach((line, index) => {
    if (line.kind === "context") return;
    const from = Math.max(0, index - contextLines);
    const to = Math.min(lines.length - 1, index + contextLines);
    for (let kept = from; kept <= to; kept += 1) isKept[kept] = true;
  });
  const hunks: DiffHunk[] = [];
  let skipped = 0;
  lines.forEach((line, index) => {
    if (!isKept[index]) {
      skipped += 1;
      return;
    }
    if (skipped > 0 || hunks.length === 0) hunks.push({ lines: [], skippedBefore: skipped });
    skipped = 0;
    hunks[hunks.length - 1].lines.push(line);
  });
  return { hunks, skippedAfter: skipped };
}

/** 나란히 보기의 한 행. 지워진 줄과 그 자리에 들어온 줄을 짝짓는다. */
export interface DiffRow {
  left?: DiffLine;
  right?: DiffLine;
}

export function pairRows(lines: readonly DiffLine[]): DiffRow[] {
  const rows: DiffRow[] = [];
  let index = 0;
  while (index < lines.length) {
    if (lines[index].kind === "context") {
      rows.push({ left: lines[index], right: lines[index] });
      index += 1;
      continue;
    }
    const removed: DiffLine[] = [];
    const added: DiffLine[] = [];
    while (index < lines.length && lines[index].kind !== "context") {
      (lines[index].kind === "removed" ? removed : added).push(lines[index]);
      index += 1;
    }
    for (let row = 0; row < Math.max(removed.length, added.length); row += 1) {
      rows.push({ left: removed[row], right: added[row] });
    }
  }
  return rows;
}

/** 짝지은 두 줄에서 바뀐 낱말을 나눈다. 절반 넘게 다르면 강조가 뜻이 없어 undefined다. */
export function diffWords(before: string, after: string): { before: DiffSegment[]; after: DiffSegment[] } | undefined {
  const tokenize = (text: string) => text.match(/\s+|[\p{L}\p{N}_]+|[^\s\p{L}\p{N}_]/gu) ?? [];
  const a = tokenize(before);
  const b = tokenize(after);
  const result = { before: [] as DiffSegment[], after: [] as DiffSegment[] };
  const push = (side: DiffSegment[], text: string, isChanged: boolean) => {
    const last = side[side.length - 1];
    if (last?.isChanged === isChanged) last.text += text;
    else side.push({ text, isChanged });
  };
  let i = 0;
  let j = 0;
  let sharedLength = 0;
  for (const edit of diffSequences(a, b, 200)) {
    if (edit !== "insert") push(result.before, a[i], edit === "delete");
    if (edit !== "delete") push(result.after, b[j], edit === "insert");
    if (edit === "equal") sharedLength += a[i].trim().length;
    if (edit !== "insert") i += 1;
    if (edit !== "delete") j += 1;
  }
  const shorter = Math.min(before.replace(/\s/g, "").length, after.replace(/\s/g, "").length);
  return shorter > 0 && sharedLength * 2 >= shorter ? result : undefined;
}
