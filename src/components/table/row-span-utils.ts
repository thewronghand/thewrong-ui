export interface RowSpan {
  /** 묶음 첫 행이면 묶인 행 수, 나머지 행이면 0. */
  rowSpan: number;
  /** 이 행이 속한 묶음의 첫 행 번호. */
  groupStart: number;
}

/**
 * 이어진 행 중 `groupKey`가 같은 것을 한 묶음으로 센다.
 * 떨어져 있는 같은 값은 따로 묶는다. `[A, B, A]`는 묶음이 셋이다.
 */
export function computeRowSpans<T>(data: readonly T[], groupKey: (row: T) => string): RowSpan[] {
  const spans: RowSpan[] = [];
  let groupStart = 0;
  let previousKey: string | undefined;
  data.forEach((row, index) => {
    const key = groupKey(row);
    if (index === 0 || key !== previousKey) {
      groupStart = index;
      previousKey = key;
      spans.push({ rowSpan: 1, groupStart });
      return;
    }
    spans[groupStart].rowSpan += 1;
    spans.push({ rowSpan: 0, groupStart });
  });
  return spans;
}
