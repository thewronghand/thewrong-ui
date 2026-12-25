import { ChevronLeft, ChevronRight, Search } from "@/components/_shared/icons";
import { forwardRef, useId, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { matchesQuery } from "@/components/_shared/text-match";
import { useControllable } from "@/components/_shared/use-controllable";
import { CheckboxGroup } from "@/components/checkbox-group";
import { IconButton } from "@/components/icon-button";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

export interface TransferListOption {
  value: string;
  /** 보일 글자. 검색에도 쓴다. */
  label: string;
  description?: ReactNode;
  /** 옮길 수 없는 항목. */
  disabled?: boolean;
}

export interface TransferListProps extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "children"> {
  options: readonly TransferListOption[];
  /** 오른쪽(고른 쪽)에 있는 값 목록(제어). 옮긴 순서대로 쌓인다. */
  value?: string[];
  /** @default [] */
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
  /** @default "Available" */
  sourceLabel?: string;
  /** @default "Selected" */
  targetLabel?: string;
  /** 목록마다 검색칸을 둔다. @default false */
  searchable?: boolean;
  /** 목록 높이(px). @default 240 */
  listHeight?: number;
  /** @default false */
  disabled?: boolean;
}

interface PaneProps {
  label: string;
  options: readonly TransferListOption[];
  checked: string[];
  onCheckedChange: (checked: string[]) => void;
  searchable: boolean;
  listHeight: number;
  disabled: boolean;
}

function Pane({ label, options, checked, onCheckedChange, searchable, listHeight, disabled }: PaneProps) {
  const messages = useMessages();
  const [query, setQuery] = useState("");
  const labelId = useId();
  const visible = options.filter((option) => matchesQuery(query, option.label));
  const visibleValues = visible.map((option) => option.value);
  // 검색으로 가려진 항목의 체크는 건드리지 않는다.
  const hiddenChecked = checked.filter((value) => !visibleValues.includes(value));
  return (
    <div {...slot("transfer-list-pane")} className="flex min-w-0 flex-1 flex-col rounded-surface border border-border-subtle bg-bg-surface">
      <div className="flex items-center justify-between border-b border-border-subtle px-3 py-2 text-sm">
        <span id={labelId} className="font-medium text-fg-default">{label}</span>
        <span className="text-xs text-fg-subtle tabular-nums">
          {checked.length > 0 ? `${checked.length} / ${options.length}` : options.length}
        </span>
      </div>
      {searchable && (
        <div className="flex items-center gap-2 border-b border-border-subtle px-3">
          <Search aria-hidden="true" className="size-4 shrink-0 text-icon-secondary" />
          <input
            type="text"
            aria-label={messages.searchIn(label)}
            placeholder={messages.search}
            value={query}
            disabled={disabled}
            onChange={(event) => setQuery(event.target.value)}
            className="h-9 min-w-0 flex-1 bg-transparent text-sm text-fg-default outline-hidden placeholder:text-fg-subtle"
          />
        </div>
      )}
      <div style={{ height: listHeight }} className="ui-scrollbar overflow-y-auto p-3">
        {visible.length > 0 ? (
          <CheckboxGroup
            aria-labelledby={labelId}
            selectAllLabel={messages.all}
            options={visible}
            disabled={disabled}
            value={checked.filter((value) => visibleValues.includes(value))}
            onValueChange={(next) => onCheckedChange([...hiddenChecked, ...next])}
          />
        ) : (
          <p className="py-6 text-center text-sm text-fg-subtle">{query ? messages.noResults : messages.noItems}</p>
        )}
      </div>
    </div>
  );
}

/**
 * 두 목록 사이에서 항목을 옮겨 고르는 컴포넌트. 권한 배정이나 표시할 열 고르기처럼 전체와 고른 것을 함께 봐야 할 때 쓴다.
 *
 * - 자리를 많이 차지한다. 고르기만 하면 되면 `MultiSelect`나 `CheckboxGroup`이 낫다.
 * - 모바일에서는 위아래로 쌓인다.
 *
 * @example
 * ```tsx
 * <TransferList aria-label="멤버 배정" options={members} value={assigned} onValueChange={setAssigned} targetLabel="배정됨" searchable />
 * ```
 */
export const TransferList = forwardRef<HTMLDivElement, TransferListProps>(
  (
    {
      options,
      value,
      defaultValue = [],
      onValueChange,
      sourceLabel: givenSourceLabel,
      targetLabel: givenTargetLabel,
      searchable = false,
      listHeight = 240,
      disabled = false,
      className,
      ...props
    },
    ref,
  ) => {
    const messages = useMessages();
    const sourceLabel = givenSourceLabel ?? messages.available;
    const targetLabel = givenTargetLabel ?? messages.selected;
    const [selected, setSelected] = useControllable(value, defaultValue, onValueChange);
    const [checkedValues, setCheckedValues] = useState<string[]>([]);
    const [announcement, setAnnouncement] = useState("");

    const source = options.filter((option) => !selected.includes(option.value));
    const target = selected.flatMap((selectedValue) => options.find((option) => option.value === selectedValue) ?? []);
    const pick = (list: readonly TransferListOption[]) =>
      list.filter((option) => !option.disabled && checkedValues.includes(option.value)).map((option) => option.value);
    const checkedSource = pick(source);
    const checkedTarget = pick(target);

    const setPaneChecked = (list: readonly TransferListOption[], next: string[]) =>
      setCheckedValues([...checkedValues.filter((checked) => !list.some((option) => option.value === checked)), ...next]);
    const move = (values: string[], isAdding: boolean) => {
      setSelected(isAdding ? [...selected, ...values] : selected.filter((candidate) => !values.includes(candidate)));
      setCheckedValues(checkedValues.filter((checked) => !values.includes(checked)));
      setAnnouncement(messages.movedTo(values.length, isAdding ? targetLabel : sourceLabel));
    };

    return (
      <div {...slot("transfer-list")} role="group" {...props} ref={ref} className={cn("flex min-w-0 flex-col items-stretch gap-3 sm:flex-row sm:items-center", className)}>
        <Pane
          label={sourceLabel}
          options={source}
          checked={checkedSource}
          onCheckedChange={(next) => setPaneChecked(source, next)}
          searchable={searchable}
          listHeight={listHeight}
          disabled={disabled}
        />
        <div className="flex shrink-0 justify-center gap-2 sm:flex-col">
          <IconButton
            aria-label={messages.moveTo(targetLabel)}
            appearance="outlined"
            size="small"
            disabled={disabled || checkedSource.length === 0}
            onClick={() => move(checkedSource, true)}
          >
            <ChevronRight className="rotate-90 sm:rotate-0" />
          </IconButton>
          <IconButton
            aria-label={messages.moveBackTo(sourceLabel)}
            appearance="outlined"
            size="small"
            disabled={disabled || checkedTarget.length === 0}
            onClick={() => move(checkedTarget, false)}
          >
            <ChevronLeft className="rotate-90 sm:rotate-0" />
          </IconButton>
        </div>
        <Pane
          label={targetLabel}
          options={target}
          checked={checkedTarget}
          onCheckedChange={(next) => setPaneChecked(target, next)}
          searchable={searchable}
          listHeight={listHeight}
          disabled={disabled}
        />
        <span role="status" className="sr-only">{announcement}</span>
      </div>
    );
  },
);

TransferList.displayName = "TransferList";
