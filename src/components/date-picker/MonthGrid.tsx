import { useLayoutEffect, useState, type KeyboardEvent, type RefObject } from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";
import { clampMonth, compareMonths, isMonthDisabled, moveMonth, toMonthValue, type MonthLimits, type MonthValue } from "./month-value";
import { PanelHeader, useCellFocus, type Turn } from "./picker-parts";
import { placeInRange, type RangePlace, type ShownCells } from "./range-place";

const ROWS = [0, 1, 2].map((row) => [1, 2, 3, 4].map((column) => row * 4 + column));

export interface MonthGridProps extends MonthLimits {
  /** 나란히 보일 해의 수. */
  yearCount?: 1 | 2;
  from: MonthValue | null;
  to?: MonthValue | null;
  onSelect: (month: MonthValue) => void;
  /** 처음 포커스할 칸. 여는 쪽이 포커스를 옮길 때 준다. */
  initialFocusRef?: RefObject<HTMLButtonElement | null>;
  /** 나타나자마자 스스로 포커스한다. */
  autoFocus?: boolean;
  /** 달력에서 월을 고르는 중이면 준다. 제목이 돌아가는 버튼이 되고, 날짜를 보일 때와 높이가 같아진다. */
  onReturn?: () => void;
}

/** 열두 달을 고르는 격자. 월 피커와 달력의 월 고르기가 함께 쓴다. */
export function MonthGrid({ yearCount = 1, from, to = null, min, max, onSelect, initialFocusRef, autoFocus = false, onReturn }: MonthGridProps) {
  const messages = useMessages();
  const limits = { min, max };
  const today = toMonthValue(new Date());
  const [focused, setFocused] = useState(() => clampMonth(from ?? today, limits));
  const [firstYear, setFirstYear] = useState(() => {
    // 두 해를 보일 때 max 다음 해를 비워 보이지 않게 앞당긴다.
    const last = max ? max.year - yearCount + 1 : focused.year;
    return Math.max(Math.min(focused.year, last), min?.year ?? -Infinity);
  });
  const [turn, setTurn] = useState<Turn>();
  const [isPicked, setIsPicked] = useState(false);
  const { gridProps, focusCell } = useCellFocus();

  useLayoutEffect(() => {
    if (autoFocus) focusCell();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 나타날 때 한 번만 옮긴다.
  }, []);

  const showYear = (next: number) => {
    if (next === firstYear) return;
    setFirstYear(next);
    setTurn(next > firstYear ? "next" : "previous");
    setIsPicked(false);
  };
  const focusMonth = (next: MonthValue) => {
    setFocused(next);
    if (next.year < firstYear) showYear(next.year);
    if (next.year >= firstYear + yearCount) showYear(next.year - yearCount + 1);
    focusCell();
  };
  /** 버튼으로 해를 넘긴다. 포커스할 칸이 보이는 해 안에 남게 함께 옮긴다. */
  const turnYear = (amount: number) => {
    const next = firstYear + amount;
    showYear(next);
    if (focused.year < next || focused.year >= next + yearCount) setFocused(clampMonth({ ...focused, year: focused.year + amount }, limits));
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const next = moveMonth(focused, event.key);
    if (!next) return;
    event.preventDefault();
    focusMonth(clampMonth(next, limits));
  };

  const shown: ShownCells = from ? [compareMonths({ year: firstYear, month: 1 }, from), compareMonths({ year: firstYear + yearCount - 1, month: 12 }, from)] : [0, 0];
  const years = Array.from({ length: yearCount }, (_, index) => firstYear + index);
  return (
    <div {...gridProps} className="flex justify-center gap-8">
      {years.map((year, index) => (
        <div key={index} className={cn("w-75 min-w-0 sm:w-65", index > 0 && "relative before:absolute before:inset-y-0 before:-left-4 before:w-px before:bg-border-subtle")}>
          <PanelHeader
            previousLabel={messages.previousYear}
            nextLabel={messages.nextYear}
            label={messages.yearTitle(year)}
            toggle={onReturn && { isOpen: true, name: messages.backToDays, onToggle: onReturn }}
            onPrev={index === 0 ? () => turnYear(-1) : undefined}
            onNext={index === yearCount - 1 ? () => turnYear(1) : undefined}
            canPrev={!min || firstYear > min.year}
            canNext={!max || firstYear + yearCount - 1 < max.year}
          />
          {/* 해가 바뀌면 새 칸이다. 같은 칸을 돌려쓰면 다른 해의 달로 넘어갈 때 고른 표시가 새로 고른 것처럼 움직이고, 테마가 줄에 적은 여는 움직임이 돌지 않는다. */}
          <div key={year} {...slot("picker-grid", { picked: isPicked })} data-turn={turn} role="grid" aria-label={messages.yearTitle(year)} className={cn("grid gap-2", onReturn && "min-h-[268px] content-around")} onKeyDown={handleKeyDown}>
            {ROWS.map((months) => (
              <div key={months[0]} {...slot("picker-row")} role="row" className="grid grid-cols-4 gap-2">
                {months.map((month) => {
                  const current = { year, month };
                  return (
                    <MonthCell
                      key={month}
                      month={current}
                      place={placeInRange(from && compareMonths(current, from), to && compareMonths(current, to), shown)}
                      isCurrent={compareMonths(current, today) === 0}
                      isDisabled={isMonthDisabled(current, limits)}
                      isTabStop={compareMonths(current, focused) === 0}
                      initialFocusRef={initialFocusRef}
                      onPress={() => {
                        setFocused(current);
                        onSelect(current);
                        setIsPicked(true);
                      }}
                    />
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

type MonthTone = "edge" | "between" | "current" | "plain" | "disabled";

interface MonthCellProps extends Pick<MonthGridProps, "initialFocusRef"> {
  month: MonthValue;
  place: RangePlace;
  /** 이번 달. */
  isCurrent: boolean;
  isDisabled: boolean;
  isTabStop: boolean;
  onPress: () => void;
}

/** 칸의 모양. 앞의 것이 이긴다. */
function getMonthTone({ place, isCurrent, isDisabled }: Pick<MonthCellProps, "place" | "isCurrent" | "isDisabled">): MonthTone {
  if (place.isEdge) return "edge";
  if (place.isBetween) return "between";
  if (isCurrent) return "current";
  return isDisabled ? "disabled" : "plain";
}

/**
 * 모양마다의 칸, 표시, 글자.
 * 배경은 안쪽의 표시와 띠가 칠한다. 칸을 직접 꾸민 테마에서만 두 변수가 바뀌어 칸이 칠한다(`theme/build-css.ts`).
 */
const MONTH_LOOK: Record<MonthTone, { cell?: string; marker?: string; text?: string }> = {
  edge: {
    cell: "bg-[color:var(--picker-month-cell,var(--color-primary))]",
    marker: "bg-[color:var(--picker-month-inner,var(--color-primary))] forced-colors:bg-[Highlight]",
    text: "font-bold text-fg-on-primary forced-colors:text-[HighlightText] forced-colors:forced-color-adjust-none",
  },
  // 가운데는 띠가 칠한다.
  between: { cell: "bg-[color:var(--picker-month-cell,var(--color-bg-muted))]", text: "text-fg-default" },
  current: {
    cell: "bg-[color:var(--picker-month-cell,var(--color-bg-muted))]",
    marker: "bg-[color:var(--picker-month-inner,var(--color-bg-muted))]",
    text: "font-semibold text-fg-default",
  },
  plain: {
    cell: "hover:bg-[color:var(--picker-month-cell,var(--color-bg-subtle))]",
    marker: "group-hover:bg-[color:var(--picker-month-inner,var(--color-bg-subtle))]",
    text: "text-fg-default",
  },
  disabled: {},
};

function MonthCell({ month: { year, month }, place, isCurrent, isDisabled, isTabStop, initialFocusRef, onPress }: MonthCellProps) {
  const messages = useMessages();
  const { isEdge, isBetween, ends, band } = place;
  const look = MONTH_LOOK[getMonthTone({ place, isCurrent, isDisabled })];
  return (
    <div role="gridcell" aria-selected={isEdge || isBetween}>
      <button
        {...slot("picker-month", { selected: isEdge, ...ends, current: isCurrent, between: isBetween, disabled: isDisabled })}
        ref={isTabStop ? initialFocusRef : undefined}
        type="button"
        tabIndex={isTabStop ? 0 : -1}
        aria-label={messages.monthName(year, month)}
        aria-current={isCurrent ? "date" : undefined}
        aria-disabled={isDisabled || undefined}
        onClick={(event) => {
          if (isDisabled) return;
          // Safari는 누른 버튼에 포커스를 주지 않는다. 고르면 닫으며 포커스를 돌려주는 피커가 있어, 다음 렌더로 미루지 않고 먼저 옮긴다.
          event.currentTarget.focus({ preventScroll: true });
          onPress();
        }}
        className={cn(
          "[--picker-month-cell:transparent]",
          look.cell,
          "group relative h-10 w-full rounded-lg text-sm transition-colors",
          "focus-visible:z-20 focus-visible:outline-hidden",
          isDisabled ? "cursor-not-allowed text-fg-disabled opacity-40 forced-colors:text-[GrayText] forced-colors:opacity-100" : "cursor-pointer",
          look.text,
        )}
      >
        {/* 칸이 서로 떨어져 있어 띠가 이어져 보이지 않는다. 양 끝에서는 칠하지 않고 자리만 두어, 이어 그리는 테마가 쓰게 한다. */}
        {band && (
          <span
            {...slot("picker-month-band", ends)}
            style={band}
            aria-hidden
            className={cn("absolute inset-0 rounded-[inherit]", isBetween && "bg-[color:var(--picker-month-inner,var(--color-bg-muted))] forced-colors:border-2 forced-colors:border-[Highlight]")}
          />
        )}
        {/* 기간의 가운데는 띠가 칠한다. 이번 달이라도 표시가 그 위를 덮지 않게 `current`를 알리지 않는다. */}
        <span
          {...slot("picker-month-marker", { selected: isEdge, current: isCurrent && !isBetween })}
          aria-hidden
          className={cn(
            // 포커스 링은 바탕을 칠하는 요소에 그린다. 버튼에 그리면 둥근 모서리에서 바탕과의 사이가 비친다.
            "absolute inset-0 rounded-[inherit] transition-colors group-focus-visible:ring-button group-focus-visible:ring-focus-primary",
            look.marker,
          )}
        />
        <span className="relative">{messages.monthShort(month)}</span>
      </button>
    </div>
  );
}
