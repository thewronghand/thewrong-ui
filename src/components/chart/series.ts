import type { CSSProperties } from "react";

import type { ChartColor, ChartSeries } from "./types";
import { toNumber } from "./scale";

const COLOR: Record<ChartColor, string> = {
  1: "var(--color-chart-1)",
  2: "var(--color-chart-2)",
  3: "var(--color-chart-3)",
  4: "var(--color-chart-4)",
  5: "var(--color-chart-5)",
  6: "var(--color-chart-6)",
  neutral: "var(--color-icon-secondary)",
  success: "var(--color-success-fg)",
  warning: "var(--color-warning-fg)",
  error: "var(--color-error-fg)",
  info: "var(--color-info-fg)",
};

/** 일곱째부터는 비슷한 색을 지어내지 않고 회색으로 둔다. */
export const defaultColor = (index: number): ChartColor => ([1, 2, 3, 4, 5, 6] as const)[index] ?? "neutral";

/** `ui-chart-mark`와 테마의 무늬가 읽는 색. */
export const markStyle = (color: ChartColor) => ({ "--chart-series": COLOR[color] }) as CSSProperties;

/** 이름표의 `color`에 넣는 값. */
export const colorName = (color: ChartColor) => String(color) as `${ChartColor}`;

export interface SeriesValues {
  key: string;
  label: string;
  color: ChartColor;
  /** 칸마다 하나. 빈 값은 null이다. */
  values: (number | null)[];
}

export const readSeries = <T>(data: readonly T[], series: readonly ChartSeries<T>[]): SeriesValues[] =>
  series.map(({ key, label, color }, index) => ({
    key,
    label,
    color: color ?? defaultColor(index),
    values: data.map((row) => toNumber(row[key])),
  }));

export const presentValues = (series: readonly SeriesValues[]) => series.flatMap(({ values }) => values.filter((value) => value !== null));

const plain = new Intl.NumberFormat("en", { maximumFractionDigits: 20 });
export const formatNumber = (value: number) => plain.format(value);
