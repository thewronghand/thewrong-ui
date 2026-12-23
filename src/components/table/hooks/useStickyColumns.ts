import { useLayoutEffect, type CSSProperties, type RefObject } from "react";

interface UseStickyColumnsOptions {
  /** 고정할 컬럼 키. 화면에 보이는 순서대로 준다. */
  keys: string[];
  tableRef: RefObject<HTMLTableElement | null>;
  theadRef: RefObject<HTMLTableSectionElement | null>;
  /** 표가 그려져 있는지. 로딩이나 빈 상태에서는 표가 없다. */
  enabled: boolean;
}

/** 각 폭 앞에 놓인 폭의 합. `[100, 50, 80]` → `[0, 100, 150]` */
export function getStickyOffsets(widths: number[]): number[] {
  let offset = 0;
  return widths.map((width) => {
    const current = offset;
    offset += width;
    return current;
  });
}

const offsetVariable = (index: number) => `--table-sticky-${index}`;

/**
 * 고정 컬럼이 앞선 고정 컬럼 옆에 멈추도록 `left`를 정한다.
 *
 * 컬럼 폭은 `%`이거나 남는 공간만큼 늘어날 수 있어 지정값을 더해서는 맞지 않는다.
 * 헤더 셀의 실제 폭을 재고 표의 CSS 변수에 직접 적어, 너비를 끄는 동안에도 다시 렌더하지 않고 따라간다.
 */
export function useStickyColumns({
  keys,
  tableRef,
  theadRef,
  enabled,
}: UseStickyColumnsOptions) {
  const signature = JSON.stringify(keys);

  useLayoutEffect(() => {
    const table = tableRef.current;
    const thead = theadRef.current;
    const stickyKeys = JSON.parse(signature) as string[];
    // 고정 컬럼이 하나면 항상 0이라 잴 필요가 없다.
    if (!enabled || !table || !thead || stickyKeys.length < 2) return;

    const cells = stickyKeys.map((key) =>
      thead.querySelector<HTMLElement>(`th[data-sticky-key="${CSS.escape(key)}"]`),
    );
    const widths = cells.map((cell) => cell?.offsetWidth ?? 0);
    const apply = () => {
      getStickyOffsets(widths).forEach((offset, index) => {
        table.style.setProperty(offsetVariable(index), `${offset}px`);
      });
    };
    apply();

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const index = cells.indexOf(entry.target as HTMLElement);
        if (index === -1) continue;
        // offsetWidth는 정수로 반올림돼 셀 사이에 틈이 생길 수 있다.
        widths[index] =
          entry.borderBoxSize?.[0]?.inlineSize ?? (entry.target as HTMLElement).offsetWidth;
      }
      apply();
    });
    for (const cell of cells) if (cell) observer.observe(cell);
    return () => observer.disconnect();
  }, [signature, enabled, tableRef, theadRef]);

  /** 고정 컬럼 셀의 `left`. 고정하지 않는 컬럼이면 undefined. */
  return (key: string): CSSProperties | undefined => {
    const index = keys.indexOf(key);
    return index === -1 ? undefined : { left: `var(${offsetVariable(index)}, 0px)` };
  };
}
