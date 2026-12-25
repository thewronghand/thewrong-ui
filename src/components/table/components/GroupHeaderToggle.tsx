import { useId, useLayoutEffect, useRef, type ReactNode } from "react";

import { ChevronRight } from "@/components/_shared/icons";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

interface GroupHeaderToggleProps {
  header: ReactNode;
  collapsed: boolean;
  /** 접으면 숨는 컬럼 수. */
  hiddenCount: number;
  onToggle: () => void;
  /** 접힌 동안 제목이 잘리지 않는 데 필요한 셀 폭(px). */
  onRequiredWidthChange: (width: number) => void;
}

/** 접을 수 있는 컬럼 그룹의 제목과 버튼. */
export function GroupHeaderToggle({ header, collapsed, hiddenCount, onToggle, onRequiredWidthChange }: GroupHeaderToggleProps) {
  const messages = useMessages();
  const id = useId();
  const contentRef = useRef<HTMLDivElement>(null);
  const reportRef = useRef(onRequiredWidthChange);
  reportRef.current = onRequiredWidthChange;

  useLayoutEffect(() => {
    const content = contentRef.current;
    const cell = content?.closest("th");
    if (!collapsed || !content || !cell) return;
    const measure = () => {
      const style = getComputedStyle(cell);
      const inset = [style.paddingLeft, style.paddingRight, style.borderLeftWidth, style.borderRightWidth]
        .reduce((sum, value) => sum + (parseFloat(value) || 0), 0);
      reportRef.current(Math.ceil(content.offsetWidth + inset));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(content);
    return () => observer.disconnect();
  }, [collapsed]);

  return (
    <div ref={contentRef} className="mx-auto flex w-max select-none items-center justify-center gap-1">
      <span id={`${id}-label`}>{header}</span>
      <button
        type="button"
        aria-labelledby={`${id}-label ${id}-action`}
        aria-expanded={!collapsed}
        className="inline-flex min-w-6 shrink-0 cursor-pointer items-center justify-center gap-0.5 rounded-control-small px-1 text-fg-muted hover:text-fg-default focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-focus-primary"
        onClick={onToggle}
        // 헤더 셀 전체가 컬럼 이동을 받으므로, 버튼을 누르는 키가 이동을 시작하지 않게 한다.
        onKeyDown={(event) => {
          if (event.key === " " || event.key === "Enter") event.stopPropagation();
        }}
      >
        <span id={`${id}-action`} className="sr-only">
          {messages.toggleColumns(hiddenCount, collapsed)}
        </span>
        {collapsed && <span aria-hidden="true">+{hiddenCount}</span>}
        <ChevronRight
          aria-hidden="true"
          className={cn("size-[1em] shrink-0 transition-transform duration-control", !collapsed && "rotate-180")}
        />
      </button>
    </div>
  );
}
