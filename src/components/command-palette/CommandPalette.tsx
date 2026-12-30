import { Search } from "@/components/_shared/icons";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { matchesQuery } from "@/components/_shared/text-match";
import { useDialogLayer } from "@/components/_shared/use-dialog-layer";
import { usePresence, type Presence } from "@/components/_shared/use-presence";
import { Kbd } from "@/components/kbd";
import { Portal } from "@/lib/Portal";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

export interface CommandItem {
  /** 겹치지 않는 값. */
  value: string;
  label: string;
  icon?: ReactNode;
  /** 이름 옆 보조 글자. 검색에도 쓴다. */
  description?: string;
  /** 이름에 없지만 이 말로도 찾게 한다. 예: ["logout", "나가기"]. */
  keywords?: readonly string[];
  /** 오른쪽 단축키 표시. */
  shortcut?: string;
  disabled?: boolean;
  onSelect: () => void;
}

export interface CommandGroup {
  label?: string;
  items: readonly CommandItem[];
}

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  groups: readonly CommandGroup[];
  /** 어디서든 여닫는 단축키. 지금은 `mod+` 뒤 글자 하나만 받는다. 예: `"mod+k"`. */
  hotkey?: `mod+${string}`;
  /** @default "Search commands and pages" */
  placeholder?: string;
  /** @default "No results found" */
  emptyMessage?: ReactNode;
  /** 지정하면 직접 거르지 않고 검색어만 전달한다. 서버 검색에 쓴다. */
  onQueryChange?: (query: string) => void;
  /** 불러오는 중 표시. @default false */
  loading?: boolean;
}

/** 검색어에 맞는 항목만 남기고 빈 묶음은 뺀다. */
export function filterCommandGroups(groups: readonly CommandGroup[], query: string): CommandGroup[] {
  return groups
    .map((group) => ({
      ...group,
      items: group.items.filter((item) => matchesQuery(query, item.label, item.description, ...(item.keywords ?? []))),
    }))
    .filter((group) => group.items.length > 0);
}

/** disabled가 아닌 다음 항목의 위치. 끝에서 처음으로 돈다. 고를 것이 없으면 -1. */
export function getNextEnabledIndex(items: readonly { disabled?: boolean }[], from: number, step: 1 | -1): number {
  for (let count = 1; count <= items.length; count += 1) {
    const index = (from + step * count + items.length * (count + 1)) % items.length;
    if (!items[index].disabled) return index;
  }
  return -1;
}

function Palette({
  onOpenChange,
  groups,
  placeholder: givenPlaceholder,
  emptyMessage,
  onQueryChange,
  loading = false,
  isOpen,
  panel: { isMounted, ref: presenceRef },
  backdrop,
}: Omit<CommandPaletteProps, "open" | "hotkey"> & { isOpen: boolean; panel: Presence; backdrop: Presence }) {
  const messages = useMessages();
  const placeholder = givenPlaceholder ?? messages.commandPlaceholder;
  const [sheet, setSheet] = useState<HTMLDivElement | null>(null);
  const [query, setQuery] = useState("");
  const [activeValue, setActiveValue] = useState<string>();
  const listId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  const sheetRef = useCallback(
    (node: HTMLDivElement | null) => {
      setSheet(node);
      presenceRef(node);
    },
    [presenceRef],
  );
  useDialogLayer(sheet, isOpen, () => onOpenChange(false));
  const [opener] = useState(() => (typeof document === "undefined" ? null : (document.activeElement as HTMLElement | null)));

  const isExternalSearch = onQueryChange !== undefined;
  const visibleGroups = useMemo(
    () => (isExternalSearch ? groups.filter((group) => group.items.length > 0) : filterCommandGroups(groups, query)),
    [groups, query, isExternalSearch],
  );
  const items = visibleGroups.flatMap((group) => group.items);
  // 고른 항목이 목록에서 빠지면 첫 항목으로 돌아온다. 결과가 늦게 와도 Enter가 화면에 보이는 항목을 실행한다.
  const foundIndex = items.findIndex((item) => item.value === activeValue && !item.disabled);
  const activeIndex = foundIndex >= 0 ? foundIndex : items.findIndex((item) => !item.disabled);

  useEffect(() => {
    listRef.current?.querySelector("[aria-selected=true]")?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, query]);

  const run = (item: CommandItem) => {
    if (item.disabled) return;
    // 고른 동작이 모달을 열면 모달은 이때의 포커스를 기억했다가 돌려준다. 사라질 입력칸 대신 원래 자리를 남긴다.
    opener?.focus({ preventScroll: true });
    onOpenChange(false);
    item.onSelect();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      const next = getNextEnabledIndex(items, activeIndex, event.key === "ArrowDown" ? 1 : -1);
      if (next >= 0) setActiveValue(items[next].value);
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (items[activeIndex]) run(items[activeIndex]);
    }
  };

  return (
    <Portal>
      {backdrop.isMounted && (
        <div {...slot("command-palette-backdrop")} ref={backdrop.ref} aria-hidden="true" onClick={() => onOpenChange(false)} className="ui-motion-fade fixed inset-0 z-overlay bg-bg-overlay" />
      )}
      {isMounted && (
        <div
          {...slot("command-palette")}
          ref={sheetRef}
          role="dialog"
          aria-modal="true"
          aria-label={placeholder}
          tabIndex={-1}
          className="ui-motion-drop fixed inset-x-0 top-[12vh] z-overlay mx-auto flex max-h-[min(480px,70vh)] w-[min(640px,calc(100vw-2rem))] flex-col overflow-hidden rounded-surface border border-border-subtle bg-bg-surface text-fg-default shadow-overlay outline-none"
        >
          <div className="flex shrink-0 items-center gap-3 border-b border-border-subtle px-4">
            <Search aria-hidden="true" className="size-4 shrink-0 text-icon-secondary" />
            <input
              {...slot("command-palette-input")}
              autoFocus
              type="text"
              role="combobox"
              aria-label={placeholder}
              aria-expanded="true"
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={activeIndex >= 0 ? `${listId}-${activeIndex}` : undefined}
              autoComplete="off"
              spellCheck={false}
              value={query}
              placeholder={placeholder}
              onChange={(event) => {
                setQuery(event.target.value);
                setActiveValue(undefined);
                onQueryChange?.(event.target.value);
              }}
              onKeyDown={handleKeyDown}
              className="h-12 min-w-0 flex-1 bg-transparent text-base outline-hidden placeholder:text-fg-subtle"
            />
            <Kbd keys="esc" className="hidden sm:inline-flex" />
          </div>
          <div ref={listRef} id={listId} role="listbox" aria-label={messages.results} aria-busy={loading || undefined} className="ui-scrollbar min-h-0 flex-1 overflow-y-auto p-2">
            {visibleGroups.map((group, groupIndex) => {
              const offset = visibleGroups.slice(0, groupIndex).reduce((sum, previous) => sum + previous.items.length, 0);
              const labelId = `${listId}-group-${groupIndex}`;
              return (
                <div key={group.label ?? groupIndex} role="group" aria-labelledby={group.label ? labelId : undefined}>
                  {group.label && (
                    <div {...slot("command-palette-label")} id={labelId} className="px-2.5 pt-2 pb-1 text-xs font-medium text-fg-subtle">{group.label}</div>
                  )}
                  {group.items.map((item, itemIndex) => {
                    const index = offset + itemIndex;
                    const isActive = index === activeIndex;
                    return (
                      <div
                        key={item.value}
                        {...slot("command-palette-item", { active: isActive, disabled: item.disabled })}
                        id={`${listId}-${index}`}
                        role="option"
                        aria-selected={isActive}
                        aria-disabled={item.disabled || undefined}
                        onMouseMove={() => {
                          if (!item.disabled && !isActive) setActiveValue(item.value);
                        }}
                        onClick={() => run(item)}
                        className={cn(
                          "flex items-center gap-3 rounded-control-medium px-2.5 py-2 text-sm",
                          item.disabled ? "cursor-not-allowed text-fg-disabled" : "cursor-pointer",
                          isActive && "bg-bg-subtle",
                        )}
                      >
                        {item.icon && (
                          <span aria-hidden="true" className="flex shrink-0 text-icon-secondary [&_svg]:size-4.5">{item.icon}</span>
                        )}
                        <span className="min-w-0 flex-1 truncate">
                          {item.label}
                          {item.description && <span className="ml-2 text-xs text-fg-subtle">{item.description}</span>}
                        </span>
                        {item.shortcut && <Kbd keys={item.shortcut} size="mini" className="shrink-0" />}
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
          {items.length === 0 && (
            <div role="status" className="px-4 pb-8 text-center text-sm text-fg-muted">
              {loading ? messages.loadingList : emptyMessage === undefined ? messages.noResults : emptyMessage}
            </div>
          )}
        </div>
      )}
    </Portal>
  );
}

/**
 * 검색해서 바로 이동하거나 실행하는 창. 화면이 많은 앱에서 단축키로 연다.
 *
 * - 여기에만 있는 기능을 만들지 않는다. 메뉴나 버튼에 있는 동작의 지름길로 쓴다.
 * - 열 때마다 검색어가 비워진다. ESC와 바깥 클릭으로 닫힌다.
 *
 * @example
 * ```tsx
 * <CommandPalette open={open} onOpenChange={setOpen} hotkey="mod+k"
 *   groups={[{ label: "이동", items: [{ value: "orders", label: "주문", onSelect: () => navigate("/orders") }] }]} />
 * ```
 */
export function CommandPalette({ open, onOpenChange, hotkey, ...props }: CommandPaletteProps) {
  const panel = usePresence(open);
  const backdrop = usePresence(open, { isInert: false });
  useEffect(() => {
    if (!hotkey) return;
    const key = hotkey.slice("mod+".length).toLowerCase();
    const handleKeyDown = (event: globalThis.KeyboardEvent) => {
      if (!(event.metaKey || event.ctrlKey) || event.altKey || event.shiftKey) return;
      // 한글 자판에서는 key가 "ㅏ"로 오므로 물리 키(code)도 함께 본다.
      if (event.key.toLowerCase() !== key && event.code !== `Key${key.toUpperCase()}`) return;
      event.preventDefault();
      if (!event.repeat) onOpenChange(!open);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [hotkey, open, onOpenChange]);

  return panel.isMounted || backdrop.isMounted ? <Palette isOpen={open} panel={panel} backdrop={backdrop} onOpenChange={onOpenChange} {...props} /> : null;
}
