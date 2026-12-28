import type { ComponentPropsWithoutRef, ReactNode } from "react";

/**
 * 계열의 색. 숫자는 테마가 정한 차트 색이고, 이름은 상태의 색이다.
 * 상태 색은 실패나 경고처럼 뜻이 있는 계열에만 쓴다.
 */
export type ChartColor = 1 | 2 | 3 | 4 | 5 | 6 | "neutral" | "success" | "warning" | "error" | "info";

export interface ChartSeries<T> {
  /** 값을 읽을 필드. 숫자가 아니면 빈 값으로 본다. */
  key: keyof T & string;
  /** 범례, 툴팁, 스크린리더에 쓰는 이름. */
  label: string;
  /** 정하지 않으면 순서대로 1~6번 색을 쓴다. 계열을 걸러 내는 화면에서는 직접 정해야 색이 옮겨 다니지 않는다. */
  color?: ChartColor;
}

export interface AxisChartProps<T> extends Omit<ComponentPropsWithoutRef<"div">, "children" | "aria-label"> {
  /** 한 항목이 가로축의 한 칸이다. */
  data: readonly T[];
  /** 칸 이름을 읽을 필드. */
  category: keyof T & string;
  /** 그릴 값들. 6개까지 색으로 구분하고, 그보다 많으면 나머지를 회색으로 그린다. */
  series: readonly ChartSeries<T>[];
  /** 무엇을 나타낸 차트인지. 스크린리더가 읽는다. */
  "aria-label": string;
  /** 범례와 축을 포함한 높이. */
  height?: number | string;
  /** 툴팁, 막대 위의 값, 스크린리더에 쓰는 글자. @default 천 단위 구분 */
  formatValue?: (value: number) => string;
  /** 축 눈금의 글자. "12만"처럼 줄여 쓸 때 준다. @default `formatValue` */
  formatTick?: (value: number) => string;
  /** 보일 값이 없을 때의 글자. */
  emptyMessage?: ReactNode;
}
