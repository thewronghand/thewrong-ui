import {
  autoUpdate,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useRole,
} from "@floating-ui/react";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameDay,
  isSameMonth,
  isValid,
  parseISO,
  startOfMonth,
  startOfWeek,
  subMonths,
} from "date-fns";
import { ko } from "date-fns/locale";
import { ChevronDown, ChevronLeft, ChevronRight } from "@/components/_shared/icons";
import { useMemo, useState, type ReactNode } from "react";

import { cn } from "@/lib/utils";
import { PickerSheet, usePickerMobile } from "./PickerSheet";
import { pickerMiddleware } from "./picker-middleware";
import { slot } from "@/components/_shared/slot";
import { AnimatedHeight } from "@/components/animated-height";

interface DatePickerProps {
  /** 트리거 — children 자체가 클릭 대상. */
  children: ReactNode;
  /** yyyy-MM-dd. 빈 문자열/null이면 미선택. */
  value?: string | null;
  /** 적용을 누르면 새 값으로 호출한다. */
  onValueChange?: (value: string) => void;
  /** @deprecated `onValueChange`를 쓴다. 인자는 같다. */
  onApply?: (date: string) => void;
  /** 트리거로 열지 못하게 한다. */
  disabled?: boolean;
  /**
   * true면 모바일에서도 자체 바텀시트 대신 데스크톱과 동일한 popover로 표시.
   * 호출부가 이미 바텀시트(예: SearchBox 모바일 시트) 안에 있어 시트 두 개가 겹치는 걸 피할 때 사용.
   * 생략하면 Modal 안에서는 자동으로 popover를 쓰며, false를 명시하면 바텀시트를 유지한다.
   */
  disableMobileSheet?: boolean;
}

const MONTH_LIST_RANGE = 24;

/**
 * 단일 날짜 선택 popover.
 *
 * 위치 계산은 floating-ui 위임 — autoUpdate가 스크롤/리사이즈 시 좌표 자동 갱신.
 * 모바일에선 바텀시트로 풀스크린 전환(트리거 위치 계산 무시).
 */
export function DatePicker({
  children,
  value,
  onValueChange,
  onApply,
  disabled,
  disableMobileSheet,
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const { useSheet } = usePickerMobile(disableMobileSheet);

  const { refs, floatingStyles, context } = useFloating({
    open: isOpen,
    onOpenChange: (next) => {
      if (disabled) return;
      setIsOpen(next);
    },
    placement: "bottom-start",
    whileElementsMounted: autoUpdate,
    middleware: pickerMiddleware,
  });

  const click = useClick(context, { enabled: !disabled });
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "dialog" });

  const { getReferenceProps, getFloatingProps } = useInteractions([
    click,
    dismiss,
    role,
  ]);

  const handleApply = (date: string) => {
    onValueChange?.(date);
    onApply?.(date);
    setIsOpen(false);
  };

  return (
    <>
      <span
        ref={refs.setReference}
        {...getReferenceProps()}
        className="inline-flex"
      >
        {children}
      </span>
      <PickerSheet
        isOpen={isOpen}
        onClose={() => setIsOpen(false)}
        useSheet={useSheet}
        context={context}
        setFloating={refs.setFloating}
        floatingStyles={floatingStyles}
        getFloatingProps={getFloatingProps}
        desktopClassName="z-floating w-80 rounded-2xl border border-border-subtle bg-bg-surface text-fg-default p-6 shadow-tooltip"
      >
        <DatePickerBody
          initialValue={value}
          onApply={handleApply}
          onClose={() => setIsOpen(false)}
        />
      </PickerSheet>
    </>
  );
}

interface DatePickerBodyProps {
  /** 처음 선택된 날짜(yyyy-MM-dd). */
  initialValue?: string | null;
  /** 적용을 누르면 날짜(yyyy-MM-dd)로 호출한다. */
  onApply: (date: string) => void;
  /** 취소를 누르면 호출한다. */
  onClose: () => void;
}

/**
 * DatePicker 본체(캘린더 + 닫기/적용 버튼)만 — 컨테이너(popover/시트) 없이.
 *
 * SearchBox 바텀시트 안처럼 부모 컨테이너(ModalSubView 등)에 직접 캘린더만 마운트하고 싶을 때 쓴다.
 * 일반 사용처는 `<DatePicker>`를 그대로 사용.
 */
export function DatePickerBody({ initialValue, onApply, onClose }: DatePickerBodyProps) {
  const initial = parseSafe(initialValue);
  const [pending, setPending] = useState<Date | null>(initial);
  const [month, setMonth] = useState<Date>(initial ?? new Date());

  const handleApplyClick = () => {
    if (!pending) {
      onClose();
      return;
    }
    onApply(format(pending, "yyyy-MM-dd"));
  };

  return (
    <>
      <CalendarPanel
        month={month}
        onMonthChange={setMonth}
        onPrev={() => setMonth(subMonths(month, 1))}
        onNext={() => setMonth(addMonths(month, 1))}
        selected={pending}
        onDayClick={(day) => setPending(day)}
      />
      <div className="mt-6 flex items-center justify-end gap-2">
        <button
          {...slot("picker-cancel")}
          type="button"
          onClick={onClose}
          className="cursor-pointer rounded-full bg-bg-subtle px-5 py-2 text-sm font-semibold text-fg-muted transition-colors hover:bg-bg-muted"
        >
          닫기
        </button>
        <button
          {...slot("picker-apply")}
          type="button"
          onClick={handleApplyClick}
          className="cursor-pointer rounded-full bg-primary px-5 py-2 text-sm font-semibold text-fg-on-primary transition-opacity hover:opacity-90"
        >
          적용
        </button>
      </div>
    </>
  );
}

interface CalendarPanelProps {
  month: Date;
  onMonthChange: (m: Date) => void;
  onPrev: () => void;
  onNext: () => void;
  selected: Date | null;
  onDayClick: (day: Date) => void;
}

function CalendarPanel({
  month,
  onMonthChange,
  onPrev,
  onNext,
  selected,
  onDayClick,
}: CalendarPanelProps) {
  const [dropdownOpen, setDropdownOpen] = useState(false);

  const days = useMemo(() => {
    const start = startOfWeek(startOfMonth(month), { weekStartsOn: 0 });
    const end = endOfWeek(endOfMonth(month), { weekStartsOn: 0 });
    return eachDayOfInterval({ start, end });
  }, [month]);

  const monthOptions = useMemo(() => {
    const list: Date[] = [];
    for (let i = -MONTH_LIST_RANGE; i <= MONTH_LIST_RANGE; i++) {
      list.push(addMonths(startOfMonth(new Date()), i));
    }
    return list;
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-75 flex-col sm:w-65">
      <div className="mb-4 flex items-center justify-between">
        <NavButton direction="left" onClick={onPrev} />
        <div className="relative flex flex-1 justify-center">
          <button
            type="button"
            onClick={() => setDropdownOpen((v) => !v)}
            className="flex cursor-pointer items-center gap-1 rounded px-3 py-1.5 text-sm font-semibold text-fg-default transition-colors hover:bg-bg-subtle"
          >
            {format(month, "yyyy. MM.")}
            <ChevronDown className="h-3.5 w-3.5 text-fg-subtle" />
          </button>
          {dropdownOpen && (
            <div className="scrollbar-brand absolute top-full z-20 mt-1 max-h-60 w-35 overflow-y-auto rounded-lg border border-border-subtle bg-bg-surface py-1 shadow-overlay">
              {monthOptions.map((m) => {
                const isSelected = isSameMonth(m, month);
                return (
                  <button
                    key={m.toISOString()}
                    type="button"
                    onClick={() => {
                      onMonthChange(m);
                      setDropdownOpen(false);
                    }}
                    className={cn(
                      "w-full cursor-pointer bg-bg-surface px-4 py-2 text-left text-sm transition-colors",
                      isSelected
                        ? "bg-bg-muted font-semibold text-fg-default"
                        : "text-fg-muted hover:bg-bg-subtle",
                    )}
                  >
                    {format(m, "yyyy. MM.")}
                  </button>
                );
              })}
            </div>
          )}
        </div>
        <NavButton direction="right" onClick={onNext} />
      </div>

      <div className="mb-2 grid grid-cols-7">
        {["일", "월", "화", "수", "목", "금", "토"].map((d) => (
          <div
            key={d}
            className="py-1 text-center text-xs font-medium text-fg-subtle"
          >
            {d}
          </div>
        ))}
      </div>

      <AnimatedHeight>
        <div className="grid grid-cols-7 gap-y-1">
          {days.map((day) => {
          const inMonth = isSameMonth(day, month);
          const isSelected = !!(selected && isSameDay(day, selected));

          return (
            <button
              key={day.toISOString()}
              {...slot("picker-day", { selected: isSelected, outside: !inMonth, between: false })}
              type="button"
              onClick={() => {
                if (!inMonth) onMonthChange(day);
                onDayClick(day);
              }}
              className="group relative flex h-9 cursor-pointer items-center justify-center text-sm"
              aria-label={format(day, "yyyy년 M월 d일", { locale: ko })}
            >
              {isSelected && (
                <span
                  {...slot("picker-day-marker")}
                  className="absolute left-1/2 top-1/2 h-9 w-9 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary"
                  aria-hidden
                />
              )}
              <span
                className={cn(
                  "relative z-10",
                  !inMonth && "text-fg-disabled",
                  inMonth && !isSelected && "text-fg-default",
                  isSelected && "font-bold text-fg-on-primary",
                )}
              >
                {format(day, "d")}
              </span>
            </button>
          );
        })}
        </div>
      </AnimatedHeight>
    </div>
  );
}

function NavButton({
  direction,
  onClick,
}: {
  direction: "left" | "right";
  onClick: () => void;
}) {
  const Icon = direction === "left" ? ChevronLeft : ChevronRight;
  return (
    <button
      {...slot("picker-navigation")}
      type="button"
      onClick={onClick}
      className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-md border border-border-subtle text-fg-muted transition-colors hover:bg-bg-subtle"
      aria-label={direction === "left" ? "이전 달" : "다음 달"}
    >
      <Icon className="h-4 w-4" />
    </button>
  );
}

function parseSafe(s: string | null | undefined): Date | null {
  if (!s) return null;
  const d = parseISO(s);
  return isValid(d) ? d : null;
}
