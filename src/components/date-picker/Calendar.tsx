import { addMonths, differenceInCalendarDays, differenceInCalendarMonths, endOfMonth, endOfWeek, isAfter, isBefore, isSameDay, isSameMonth, isToday, startOfMonth, startOfWeek } from "date-fns";
import { useState, type KeyboardEvent, type RefObject } from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";
import { formatDate, getInitialDay, getWeeks, moveDay, type DateRules } from "./calendar-date";
import { MonthGrid } from "./MonthGrid";
import { compareMonths, toMonthValue, type MonthValue } from "./month-value";
import { bandOrder, CELL_FOCUS, PanelHeader, useCellFocus, type Turn } from "./picker-parts";

interface CalendarProps {
  /** 나란히 보일 달의 수. */
  monthCount?: 1 | 2;
  /** 고른 날. 기간이면 시작하는 날. */
  from: Date | null;
  /** 기간의 끝나는 날. 하루만 고르면 생략한다. */
  to?: Date | null;
  rules: DateRules;
  onSelect: (day: Date) => void;
  /** 열릴 때 포커스할 칸이 담긴다. */
  initialFocusRef?: RefObject<HTMLButtonElement | null>;
}

/** 여러 달을 보일 때 max 다음 달을 비워 보이지 않게 앞당긴다. */
function getFirstMonth(day: Date, monthCount: number, { min, max }: DateRules) {
  const month = startOfMonth(day);
  if (!max || !isAfter(addMonths(month, monthCount - 1), max)) return month;
  const earlier = addMonths(startOfMonth(max), 1 - monthCount);
  return min && isBefore(earlier, startOfMonth(min)) ? startOfMonth(min) : earlier;
}

/**
 * 날짜를 고르는 달력. 하루와 기간 피커가 함께 쓴다.
 *
 * Tab은 한 칸에만 멈추고 화살표로 하루나 한 주, Home·End로 주의 처음과 끝, PageUp·PageDown으로 달(Shift는 해)을 옮긴다.
 * min과 max 밖으로는 옮겨 가지 않는다. 그 사이의 고를 수 없는 날은 지나갈 수 있지만 골라지지 않는다.
 */
export function Calendar({ monthCount = 1, from, to = null, rules, onSelect, initialFocusRef }: CalendarProps) {
  const messages = useMessages();
  const [focused, setFocused] = useState(() => getInitialDay(from, rules));
  const [firstMonth, setFirstMonth] = useState(() => getFirstMonth(focused, monthCount, rules));
  /** 월을 고르는 중인 자리. */
  const [monthPanel, setMonthPanel] = useState<number | null>(null);
  const [turn, setTurn] = useState<{ to: Turn; count: number; isPicked: boolean }>({ to: undefined, count: 0, isPicked: false });
  const { gridProps, focusCell } = useCellFocus();

  const { min, max } = rules;
  const lastMonth = addMonths(firstMonth, monthCount - 1);
  const shown: [number, number] = from ? [differenceInCalendarDays(startOfWeek(firstMonth), from), differenceInCalendarDays(endOfWeek(endOfMonth(lastMonth)), from)] : [0, 0];

  /**
   * 처음에 올 달을 정한다. 달을 넘기면(`isTurn`) 격자를 새로 만들어, 앞뒤 달에 겹치는 주까지 모든 줄이 새로 들어온다.
   * 월을 고르다 그냥 돌아온 것은 넘긴 것이 아니다.
   */
  const showMonth = (month: Date, isTurn = true) => {
    const amount = differenceInCalendarMonths(month, firstMonth);
    setFirstMonth(month);
    if (amount !== 0 && isTurn) setTurn({ to: amount > 0 ? "next" : "previous", count: turn.count + 1, isPicked: false });
    else if (amount !== 0 || monthPanel !== null) setTurn({ to: undefined, count: turn.count, isPicked: false });
  };
  const focusDay = (day: Date, isTurn?: boolean) => {
    setFocused(day);
    if (isBefore(day, firstMonth)) showMonth(startOfMonth(day), isTurn);
    else showMonth(differenceInCalendarMonths(day, lastMonth) > 0 ? addMonths(startOfMonth(day), 1 - monthCount) : firstMonth, isTurn);
    setMonthPanel(null); // 월을 고르던 달에 가려진 날로 옮길 수도 있다.
    focusCell();
  };
  /** 버튼으로 달을 넘긴다. 포커스할 칸이 보이는 달 안에 남게 함께 옮긴다. */
  const turnMonth = (amount: number) => {
    const next = addMonths(firstMonth, amount);
    showMonth(next);
    const offset = differenceInCalendarMonths(focused, next);
    if (offset < 0 || offset >= monthCount) setFocused(rules.clamp(addMonths(focused, amount)));
  };
  const selectMonth = (picked: MonthValue, index: number) => {
    const day = addMonths(focused, compareMonths(picked, toMonthValue(focused)));
    showMonth(addMonths(startOfMonth(day), -index));
    setFocused(rules.clamp(day));
    setMonthPanel(null);
    focusCell();
  };
  /** 월을 고르던 다른 달은 날짜로 돌아오며 격자를 새로 만든다. 방금 넘겼거나 고른 것으로 알리지 않는다. */
  const openMonths = (index: number) => {
    setMonthPanel(index);
    setTurn({ to: undefined, count: turn.count, isPicked: false });
  };
  const closeMonths = () => {
    showMonth(firstMonth);
    setMonthPanel(null);
    focusCell();
  };
  const handleKeyDown = (event: KeyboardEvent) => {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const next = moveDay(focused, event.key, event.shiftKey);
    if (!next) return;
    event.preventDefault();
    focusDay(rules.clamp(next));
  };

  return (
    <div {...gridProps} className="flex justify-center gap-8">
      {Array.from({ length: monthCount }, (_, index) => {
        const month = addMonths(firstMonth, index);
        return (
          <div
            key={index}
            className={cn("flex w-75 min-w-0 flex-col sm:w-65", index > 0 && "relative before:absolute before:inset-y-0 before:-left-4 before:w-px before:bg-border-subtle")}
          >
            {monthPanel === index ? (
              <div
                onKeyDown={(event) => {
                  if (event.key !== "Escape") return;
                  event.stopPropagation(); // 피커는 열어 두고 날짜로 돌아간다.
                  closeMonths();
                }}
              >
                <MonthGrid
                  autoFocus
                  from={toMonthValue(month)}
                  min={min ? toMonthValue(min) : undefined}
                  max={max ? toMonthValue(max) : undefined}
                  onSelect={(next) => selectMonth(next, index)}
                  onReturn={closeMonths}
                />
              </div>
            ) : (
              <>
                <PanelHeader
                  previousLabel={messages.previousMonth}
                  nextLabel={messages.nextMonth}
                  label={messages.monthTitle(month.getFullYear(), month.getMonth() + 1)}
                  toggle={{ isOpen: false, name: messages.chooseMonthInCalendar, onToggle: () => openMonths(index) }}
                  onPrev={index === 0 ? () => turnMonth(-1) : undefined}
                  onNext={index === monthCount - 1 ? () => turnMonth(1) : undefined}
                  canPrev={!min || differenceInCalendarMonths(firstMonth, min) > 0}
                  canNext={!max || differenceInCalendarMonths(max, lastMonth) > 0}
                />
                {/* 여섯 주를 기준으로 높이를 잡아 달을 넘겨도 버튼이 움직이지 않는다. */}
                <div key={turn.count} {...slot("picker-grid", { picked: turn.isPicked })} data-turn={turn.to} role="grid" aria-label={messages.monthName(month.getFullYear(), month.getMonth() + 1)} className="min-h-[268px]" onKeyDown={handleKeyDown}>
                  <div role="row" className="mb-2 grid grid-cols-7">
                    {messages.weekdays.map((name, weekday) => (
                      <div key={weekday} role="columnheader" aria-label={messages.weekdayNames[weekday]} className="py-1 text-center text-xs font-medium text-fg-subtle">
                        {name}
                      </div>
                    ))}
                  </div>
                  <div role="rowgroup" className="grid gap-y-1">
                    {getWeeks(month).map((week) => (
                      <div key={formatDate(week[0])} {...slot("picker-row")} role="row" className="grid grid-cols-7">
                        {week.map((day) => (
                          <DayCell
                            key={formatDate(day)}
                            day={day}
                            isOutside={!isSameMonth(day, month)}
                            isFocused={isSameDay(day, focused)}
                            from={from}
                            to={to}
                            shown={shown}
                            rules={rules}
                            initialFocusRef={initialFocusRef}
                            onPress={() => {
                              // 앞뒤 달의 날을 눌러도 격자를 새로 만들지 않는다. 새로 만들면 고른 칸의 전환이 돌지 않는다.
                              if (!rules.isOutOfRange(day)) focusDay(day, false);
                              if (rules.isDisabled(day)) return;
                              onSelect(day);
                              setTurn((current) => ({ ...current, isPicked: true }));
                            }}
                          />
                        ))}
                      </div>
                    ))}
                  </div>
                </div>
              </>
            )}
          </div>
        );
      })}
    </div>
  );
}

interface DayCellProps extends Pick<CalendarProps, "from" | "rules" | "initialFocusRef"> {
  day: Date;
  to: Date | null;
  /** 화면에 보이는 첫날과 마지막 날. 기간의 시작을 0으로 센다. */
  shown: [number, number];
  /** 앞뒤 달의 날. */
  isOutside: boolean;
  isFocused: boolean;
  onPress: () => void;
}

function DayCell({ day, from, to, shown, rules, isOutside, isFocused, initialFocusRef, onPress }: DayCellProps) {
  const messages = useMessages();
  const isFrom = Boolean(from && isSameDay(day, from));
  const isTo = Boolean(to && isSameDay(day, to));
  const isEdge = isFrom || isTo;
  const isBetween = Boolean(from && to && isAfter(day, from) && isBefore(day, to));
  const isRange = Boolean(from && to);
  const ends = { start: isRange && isFrom, end: isRange && isTo };
  const band = from && to && (isBetween || isFrom !== isTo) ? bandOrder(differenceInCalendarDays(day, from), differenceInCalendarDays(to, from), shown) : null;
  const isDisabled = rules.isDisabled(day);
  // 두 달을 나란히 보이면 같은 날이 양쪽에 나온다. 그 달의 칸에만 멈춘다.
  const isTabStop = isFocused && !isOutside;
  return (
    <div role="gridcell" aria-selected={isEdge || isBetween}>
      <button
        {...slot("picker-day", { selected: isEdge, ...ends, outside: isOutside, between: isBetween, current: isToday(day), disabled: isDisabled })}
        ref={isTabStop ? initialFocusRef : undefined}
        type="button"
        tabIndex={isTabStop ? 0 : -1}
        aria-label={messages.dayName(day.getFullYear(), day.getMonth() + 1, day.getDate(), day.getDay())}
        aria-current={isToday(day) ? "date" : undefined}
        aria-disabled={isDisabled || undefined}
        onClick={onPress}
        className={cn(
          "group relative flex h-9 w-full items-center justify-center rounded-control-mini text-sm",
          CELL_FOCUS,
          isDisabled ? "cursor-not-allowed" : "cursor-pointer",
        )}
      >
        {/* 기간의 띠가 칸 사이에서 끊기지 않게 양 끝에서는 반쪽만 칠한다. 앞뒤 달은 흐린 글자가 읽히게 띠도 옅게 칠한다. */}
        {band && (
          <span {...slot("picker-day-band", ends)} style={band} aria-hidden className={cn("absolute inset-y-0 forced-colors:border-y-2 forced-colors:border-[Highlight]", isOutside ? "bg-bg-subtle" : "bg-bg-muted", isFrom ? "left-1/2" : "left-0", isTo ? "right-1/2" : "right-0")} />
        )}
        <span
          {...slot("picker-day-marker", { selected: isEdge })}
          aria-hidden
          className={cn(
            "absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full",
            isEdge
              ? "bg-primary forced-colors:bg-[Highlight] forced-colors:forced-color-adjust-none"
              : !isDisabled && cn("transition-colors duration-control", band && isOutside ? "group-hover:bg-bg-surface" : "group-hover:bg-bg-subtle"),
          )}
        />
        <span
          className={cn(
            "relative z-10",
            isEdge
              ? "font-bold text-fg-on-primary forced-colors:text-[HighlightText] forced-colors:forced-color-adjust-none"
              : isOutside
                ? "text-fg-subtle"
                : isToday(day)
                  ? cn("font-bold", band ? "text-fg-default" : "text-primary-fg") // 띠 위에서는 강조색의 대비가 모자란다.
                  : "text-fg-default",
            isDisabled && "opacity-40 forced-colors:text-[GrayText] forced-colors:opacity-100",
            // 범위 밖은 이어진 날 전체라 흐리게만 두고, 사이사이 빠진 날은 줄을 긋는다.
            isDisabled && !rules.isOutOfRange(day) && "line-through",
          )}
        >
          {day.getDate()}
        </span>
      </button>
    </div>
  );
}
