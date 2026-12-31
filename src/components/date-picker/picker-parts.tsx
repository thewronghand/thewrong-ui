import { useLayoutEffect, useRef, useState, type CSSProperties, type FocusEvent, type ReactNode } from "react";

import { ChevronDown, ChevronLeft, ChevronRight } from "@/components/_shared/icons";
import { slot } from "@/components/_shared/slot";
import { Button } from "@/components/button";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

/** 날짜와 월 칸의 포커스 링. 옆 칸의 띠에 가려지지 않게 앞으로 올린다. */
export const CELL_FOCUS = "focus-visible:z-20 focus-visible:outline-hidden focus-visible:ring-button focus-visible:ring-focus-primary";

/**
 * Tab으로는 한 칸에만 들어가고 나머지는 키로 옮기는 격자의 포커스.
 * `focusCell()`을 부르면 다음 렌더에서 `tabIndex={0}`인 칸으로 포커스를 옮긴다.
 */
export function useCellFocus() {
  const gridRef = useRef<HTMLDivElement>(null);
  const [request, setRequest] = useState(0);
  useLayoutEffect(() => {
    if (request > 0) gridRef.current?.querySelector<HTMLElement>('[role="gridcell"] > [tabindex="0"]')?.focus({ preventScroll: true });
  }, [request]);
  return {
    /** 격자를 감싸는 요소에 펼친다. */
    gridProps: {
      ref: gridRef,
      // 낮은 화면에서는 패널 안이 스크롤된다. 포커스한 칸이 가려져 있으면 보이게 한다.
      onFocus: (event: FocusEvent<HTMLElement>) => event.target.scrollIntoView({ block: "nearest" }),
    },
    focusCell: () => setRequest((count) => count + 1),
  };
}

/**
 * 기간의 띠가 테마에 알리는 자리. 화면에 보이는 띠만 센다. 기간 전체로 세면, 긴 기간의 뒤쪽만 보일 때 안 보이는 앞쪽을 기다리느라 늦게 찬다.
 * 넷 다 기간의 첫 칸을 0으로 센 순서다. last는 기간의 끝나는 칸, firstShown과 lastShown은 화면의 첫 칸과 마지막 칸.
 */
export function bandOrder(index: number, last: number, [firstShown, lastShown]: [number, number]) {
  const start = Math.max(0, firstShown);
  return { "--band-index": index - start, "--band-count": Math.min(last, lastShown) - start + 1 } as CSSProperties;
}

/** 달이나 해를 넘긴 방향. 넘긴 적이 없으면 없다. */
export type Turn = "next" | "previous" | undefined;

interface PanelHeaderProps {
  /** 넘기는 버튼의 이름. */
  previousLabel: string;
  nextLabel: string;
  /** 지금 보이는 달이나 해. */
  label: string;
  /** 주면 label이 버튼이 된다. 달력에서 월 고르기를 여닫는 데 쓴다. */
  toggle?: { isOpen: boolean; name: string; onToggle: () => void };
  /** 생략하면 그쪽 버튼을 그리지 않는다. */
  onPrev?: () => void;
  onNext?: () => void;
  canPrev?: boolean;
  canNext?: boolean;
}

/** 이전·다음 버튼과 그 사이의 제목. */
export function PanelHeader({ previousLabel, nextLabel, label, toggle, onPrev, onNext, canPrev = true, canNext = true }: PanelHeaderProps) {
  // 버튼으로 넘겨도 바뀐 달을 읽어 준다.
  const text = <span aria-live="polite">{label}</span>;
  return (
    <div className="mb-4 flex h-8 items-center justify-between">
      <NavigationButton label={previousLabel} icon={<ChevronLeft className="h-4 w-4" />} onClick={onPrev} isEnabled={canPrev} />
      {toggle ? (
        <button
          type="button"
          aria-expanded={toggle.isOpen}
          aria-description={toggle.name}
          onClick={toggle.onToggle}
          className={cn(
            "flex cursor-pointer items-center gap-1 rounded-control-mini px-3 py-1.5 text-sm font-semibold text-fg-default transition-colors hover:bg-bg-subtle",
            CELL_FOCUS,
          )}
        >
          {text}
          <ChevronDown aria-hidden className={cn("h-3.5 w-3.5 text-fg-subtle transition-transform duration-control", toggle.isOpen && "rotate-180")} />
        </button>
      ) : (
        <div className="text-sm font-semibold text-fg-default">{text}</div>
      )}
      <NavigationButton label={nextLabel} icon={<ChevronRight className="h-4 w-4" />} onClick={onNext} isEnabled={canNext} />
    </div>
  );
}

function NavigationButton({ label, icon, onClick, isEnabled }: { label: string; icon: ReactNode; onClick?: () => void; isEnabled: boolean }) {
  if (!onClick) return <div className="w-8" />;
  return (
    <button
      {...slot("picker-navigation")}
      type="button"
      aria-label={label}
      // 끝까지 넘긴 순간 포커스를 잃지 않도록 disabled를 쓰지 않는다.
      aria-disabled={!isEnabled || undefined}
      onClick={isEnabled ? onClick : undefined}
      className={cn(
        "flex h-8 w-8 items-center justify-center rounded-md border border-border-subtle text-fg-muted transition-colors",
        isEnabled ? "cursor-pointer hover:bg-bg-subtle" : "cursor-not-allowed opacity-40",
        CELL_FOCUS,
      )}
    >
      {icon}
    </button>
  );
}

/** 닫기와 적용 버튼. */
export function PickerActions({ onClose, onApply, disabled, applyIcon }: { onClose: () => void; onApply: () => void; disabled?: boolean; applyIcon?: ReactNode }) {
  const messages = useMessages();
  return (
    <div className="mt-6 flex justify-end gap-2">
      <Button size="small" variant="tertiary" appearance="transparent" onClick={onClose}>
        {messages.close}
      </Button>
      <Button size="small" disabled={disabled} leadingIcon={applyIcon} onClick={onApply}>
        {messages.apply}
      </Button>
    </div>
  );
}
