import { countTicks, sum, TICK_GAP } from "./scale";
import type { SeriesValues } from "./series";

/** 막대 끝에 적는 값. */
export interface BarValue {
  total: number;
  text: string;
}

/** 칸마다의 합. 양쪽으로 쌓은 막대는 끝이 둘이라 합을 적을 자리가 없어 null이다. */
export function readTotals(series: readonly SeriesValues[], count: number): (number | null)[] {
  return Array.from({ length: count }, (_, index) => {
    const values = series.map((row) => row.values[index]).filter((value) => value != null);
    const isMixed = values.some((value) => value > 0) && values.some((value) => value < 0);
    return values.length === 0 || isMixed ? null : sum(values);
  });
}

interface Size {
  width: number;
  height: number;
}

interface PlanOptions {
  /** 값을 적으려는지. */
  hasLabels: boolean;
  hasNegative: boolean;
  /** 칸의 수. */
  count: number;
  plot: Size;
  /** 가장 넓은 값의 크기. */
  label: Size;
}

/** 값을 적을지, 그 자리로 얼마나 비울지, 남은 길이에 눈금을 몇 개 그을지. */
interface ValuePlan {
  isShown: boolean;
  headroom?: { top?: number; bottom?: number; left?: number; right?: number };
  tickCount: number;
}

/** 가로 막대에서 값의 자리를 빼고도 남아야 하는 폭(px). 이보다 좁으면 값을 적지 않는다. */
const MIN_WIDTH = 96;
/** 값 한 줄을 적을 수 있는 칸의 높이(px). */
const MIN_BAND = 14;

/** 가로 막대. 값을 막대 옆에 적으므로 막대가 그만큼 짧아진다. */
function planHorizontal({ hasLabels, hasNegative, count, plot, label }: PlanOptions): ValuePlan {
  const room = label.width + 8;
  const width = plot.width - room * (hasNegative ? 2 : 1);
  const isRoomy = plot.width === 0 || (plot.height / count >= MIN_BAND && width >= MIN_WIDTH);
  if (!hasLabels || !isRoomy) return { isShown: false, tickCount: countTicks(plot.width, 80) };
  return { isShown: true, headroom: { right: room, left: hasNegative ? room : undefined }, tickCount: countTicks(width, 80) };
}

/** 세로 막대. 값을 적지 않게 되어도 위의 자리를 남긴다. 폭에 따라 막대의 높이가 바뀌지 않게 하려는 것이다. */
function planVertical({ hasLabels, hasNegative, count, plot, label }: PlanOptions): ValuePlan {
  return {
    isShown: hasLabels && (plot.width === 0 || label.width <= plot.width / count),
    headroom: hasLabels ? { top: 20, bottom: hasNegative ? 20 : undefined } : undefined,
    tickCount: countTicks(plot.height, TICK_GAP),
  };
}

export const planValues = (options: PlanOptions, isHorizontal: boolean) => (isHorizontal ? planHorizontal(options) : planVertical(options));
