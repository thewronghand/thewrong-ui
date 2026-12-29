import { useLayoutEffect, useState, type KeyboardEvent, type RefObject } from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";
import { clampMonth, compareMonths, isMonthDisabled, moveMonth, toMonthValue, type MonthLimits, type MonthValue } from "./month-value";
import { CELL_FOCUS, PanelHeader, useCellFocus } from "./picker-parts";

const ROWS = [0, 1, 2].map((row) => [1, 2, 3, 4].map((column) => row * 4 + column));

interface MonthGridProps extends MonthLimits {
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
  const { gridProps, focusCell } = useCellFocus();

  useLayoutEffect(() => {
    if (autoFocus) focusCell();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- 나타날 때 한 번만 옮긴다.
  }, []);

  const focusMonth = (next: MonthValue) => {
    setFocused(next);
    if (next.year < firstYear) setFirstYear(next.year);
    if (next.year >= firstYear + yearCount) setFirstYear(next.year - yearCount + 1);
    focusCell();
  };
  /** 버튼으로 해를 넘긴다. 포커스할 칸이 보이는 해 안에 남게 함께 옮긴다. */
  const turnYear = (amount: number) => {
    const next = firstYear + amount;
    setFirstYear(next);
    if (focused.year < next || focused.year >= next + yearCount) setFocused(clampMonth({ ...focused, year: focused.year + amount }, limits));
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const next = moveMonth(focused, event.key);
    if (!next) return;
    event.preventDefault();
    focusMonth(clampMonth(next, limits));
  };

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
          {/* 해가 바뀌면 새 칸이다. 같은 칸을 돌려쓰면 다른 해의 달로 넘어갈 때 고른 표시가 새로 고른 것처럼 움직인다. */}
          <div key={year} role="grid" aria-label={messages.yearTitle(year)} className={cn("grid gap-2", onReturn && "min-h-[268px] content-around")} onKeyDown={handleKeyDown}>
            {ROWS.map((months) => (
              <div key={months[0]} role="row" className="grid grid-cols-4 gap-2">
                {months.map((month) => {
                  const current = { year, month };
                  const isEdge = [from, to].some((edge) => edge && compareMonths(current, edge) === 0);
                  const isBetween = Boolean(from && to && compareMonths(current, from) > 0 && compareMonths(current, to) < 0);
                  const isCurrent = compareMonths(current, today) === 0;
                  const isDisabled = isMonthDisabled(current, limits);
                  const isTabStop = compareMonths(current, focused) === 0;
                  return (
                    <div key={month} role="gridcell" aria-selected={isEdge || isBetween}>
                      <button
                        {...slot("picker-month", { selected: isEdge, current: isCurrent, between: isBetween, disabled: isDisabled })}
                        ref={isTabStop ? initialFocusRef : undefined}
                        type="button"
                        tabIndex={isTabStop ? 0 : -1}
                        aria-label={messages.monthName(year, month)}
                        aria-current={isCurrent ? "date" : undefined}
                        aria-disabled={isDisabled || undefined}
                        onClick={() => {
                          if (isDisabled) return;
                          focusMonth(current);
                          onSelect(current);
                        }}
                        className={cn(
                          "relative h-10 w-full rounded-lg text-sm transition-colors",
                          CELL_FOCUS,
                          isDisabled ? "cursor-not-allowed text-fg-disabled opacity-40 forced-colors:text-[GrayText] forced-colors:opacity-100" : "cursor-pointer",
                          isEdge
                            ? "bg-primary font-bold text-fg-on-primary forced-colors:bg-[Highlight] forced-colors:text-[HighlightText] forced-colors:forced-color-adjust-none"
                            : isBetween
                              ? "bg-bg-muted text-fg-default forced-colors:border-2 forced-colors:border-[Highlight]"
                              : isCurrent
                                ? "bg-bg-muted font-semibold text-fg-default"
                                : !isDisabled && "text-fg-default hover:bg-bg-subtle",
                        )}
                      >
                        {messages.monthShort(month)}
                      </button>
                    </div>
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
