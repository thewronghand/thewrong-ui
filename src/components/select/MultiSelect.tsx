import {
  useClick,
  useDismiss,
  useInteractions,
  useListNavigation,
  useMergeRefs,
  useRole,
} from "@floating-ui/react";
import {
  forwardRef,
  useEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import { Check, Search } from "@/components/_shared/icons";
import { useEarlyArrowFocus } from "@/components/_shared/use-early-arrow-focus";
import { useGlide } from "@/components/_shared/use-glide";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import { ButtonTrigger } from "./ButtonTrigger";
import { LoadingDots } from "./loading-dots";
import { areAllSelected, getSelectableValues, toggleAll, toggleValue } from "./multi-value";
import { OptionList } from "./OptionList";
import { OptionRow } from "./OptionRow";
import { SelectField } from "./SelectField";
import { SelectPanel } from "./SelectPanel";
import type { SelectCommonProps, SelectOption } from "./types";
import { useAutoCollapse } from "./use-auto-collapse";
import { useMultiValue } from "./use-multi-value";
import { useOptionList } from "./use-option-list";
import { useSelectField } from "./use-select-field";
import { useSelectFloating, useSelectPanel } from "./use-select-panel";
import { filterByLabel } from "./utils";

/**
 * MultiSelect의 search 관련 props discriminated union.
 * `searchable=true`일 때만 검색 prop이 의미가 있다 — Select와 동일 패턴.
 */
type MultiSelectSearchProps =
  | {
      /** 패널 위에 검색칸을 두고 옵션을 거른다. @default false */
      searchable?: false;
      searchPlaceholder?: never;
      onSearchChange?: never;
      isSearchLoading?: never;
    }
  | {
      searchable: true;
      /** 패널 검색 input placeholder. @default "Search…" */
      searchPlaceholder?: string;
      /**
       * 외부 검색(서버) 콜백. 제공 시 클라이언트 필터를 끄고 입력만 외부에 전달.
       * 마운트 시점에는 호출되지 않으며, 한 번 열렸다 닫힐 때 빈 문자열로 호출된다.
       * 초기 옵션은 소비자가 직접 불러온다.
       */
      onSearchChange?: (query: string) => void;
      /** 외부 검색 로딩 상태. 패널 검색 input 옆 LoadingDots. */
      isSearchLoading?: boolean;
    };

type MultiSelectBaseProps = Omit<
  SelectCommonProps,
  "searchable" | "searchPlaceholder" | "onSearchChange" | "isSearchLoading"
> & {
  /** 선택 옵션 목록. */
  options: SelectOption[];
  /** 선택된 값들. 빈 배열이면 placeholder 노출. */
  value: string[];
  /** 값 변경 콜백. options 순서를 보존한 배열로 전달. 서버 검색(`onSearchChange`)에서는 고른 순서대로이고, options에서 빠진 값도 남는다. */
  onValueChange?: (values: string[]) => void;
  /**
   * 트리거 추가 className.
   *
   * `labelMode="floating"`(box variant)이면 트리거가 아니라 노치 프레임(필드 외관·테두리를 그리는 바깥 요소)에 붙는다 —
   * 이 모드에서는 필드 외관(높이·배경·테두리)을 프레임이 갖고 트리거는 그 안을 채우는 영역이기 때문이다.
   * 제약: 좌우 안쪽 여백은 트리거가 갖고 프레임은 `px-0`이라, 여기에 `px-*`를 주면 트리거 글자만 밀리고 절대 위치인
   * 쉬는 라벨은 그대로여서 라벨과 값 위치가 어긋난다. `w-*`·`m*-*`는 프레임에만 걸려 라벨·help를 담은 컨테이너와 폭이 갈린다.
   * 대안: 폭·바깥 여백 조정은 `containerProps.className`을 쓴다.
   */
  className?: string;
  /**
   * 드롭다운 패널 추가 className. 긴 라벨이 패널을 뷰포트 밖으로 밀어내지 않도록 인라인 maxWidth가
   * 패널 폭을 `max(트리거 폭, min(가용 폭, 420px))`로 제한하므로 `max-w-*`/`min-w-*`로
   * 이 범위를 넘길 수 없다. 범위 안에서는 `w-*`로 지정하고, 더 큰 폭이 필요하면 트리거 폭을 조정한다.
   */
  panelClassName?: string;
  /**
   * 트리거에 보여줄 풀 텍스트 포맷터. 기본은 라벨을 콤마로 연결.
   * 폭이 부족하면 자동으로 `formatCollapsed`로 폴백 (`disableAutoCollapse`로 끄기 가능).
   */
  formatTrigger?: (selectedOptions: SelectOption[]) => string;
  /**
   * 폭 부족 시 폴백 텍스트 포맷터. 기본은 `${count} selected`.
   * 호출부 사용 예: `(sel) => sel.length > 0 ? `${sel.length}건 선택` : ""`
   */
  formatCollapsed?: (selectedOptions: SelectOption[]) => string;
  /**
   * 트리거 폭에 풀 텍스트가 안 들어갈 때 자동으로 `formatCollapsed`로 전환하는 동작 비활성화.
   * 항상 풀 텍스트 + truncate ellipsis로 보고 싶을 때.
   * @default false
   */
  disableAutoCollapse?: boolean;
  /**
   * 패널 상단에 "전체 선택/해제" 토글 버튼 노출.
   * searchable 모드에서는 검색 결과(`filteredOptions`) 기준으로 동작.
   * disabled 옵션은 자동 제외.
   * @default false
   */
  showSelectAll?: boolean;
  /** id (label htmlFor 연결용). */
  id?: string;
  /** name (form 제출용 hidden input. CSV 직렬화). */
  name?: string;
};

type MultiSelectProps = MultiSelectBaseProps & MultiSelectSearchProps;

const defaultFormatTrigger = (selected: SelectOption[]): string => {
  if (selected.length === 0) return "";
  return selected.map((o) => o.label).join(", ");
};

/** 옵션이 골라졌는지 보여 주는 네모. 누름은 옵션이 받는다. */
function OptionCheck({ checked }: { checked: boolean }) {
  return (
    <span
      className={cn(
        "mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-checkbox border",
        checked ? "border-primary-indicator bg-primary text-fg-on-primary" : "border-border-subtle",
      )}
      aria-hidden
    >
      {checked && <Check className="h-3 w-3" strokeWidth={3} />}
    </span>
  );
}

/**
 * 다중 선택 Select. 옵션 리스트에 체크박스를 표시하고 토글 방식으로 동작.
 * 트리거/패널/슬롯/사이즈 정합은 단일 `Select`와 동일.
 *
 * - searchable: 옵션 안 검색. `onSearchChange` 제공 시 외부 검색.
 * - value는 string[]. options 순서를 보존해 emit. 외부 검색에서는 고른 순서.
 * - 트리거에는 라벨을 콤마로 연결 — 길어지면 `formatTrigger`로 커스텀.
 */
export const MultiSelect = forwardRef<HTMLButtonElement, MultiSelectProps>(
  function MultiSelect(
    {
      options,
      value,
      onValueChange,
      variant = "box",
      size: selectSize = "medium",
      label,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
      labelOption = "appear",
      labelMode,
      floatingLabelFilled = false,
      help,
      placeholder: givenPlaceholder,
      hasError = false,
      disabled = false,
      suffix,
      trailingIcon,
      clearable = false,
      badge,
      searchable = false,
      searchPlaceholder,
      onSearchChange,
      isSearchLoading = false,
      containerProps,
      containerRef,
      className = "",
      panelClassName = "",
      formatTrigger = defaultFormatTrigger,
      formatCollapsed,
      disableAutoCollapse = false,
      showSelectAll = false,
      id,
      name,
      "data-testid": testId,
    },
    ref,
  ) {
    const messages = useMessages();
    const placeholder = givenPlaceholder ?? messages.selectPlaceholder;
    const [isOpen, setIsOpen] = useState(false);
    const [searchQuery, setSearchQuery] = useState("");
    const list = useOptionList();
    const { setActiveIndex } = list;
    const searchInputRef = useRef<HTMLInputElement | null>(null);
    const triggerTextRef = useRef<HTMLSpanElement | null>(null);

    const isExternalSearch = typeof onSearchChange === "function";
    const onSearchChangeRef = useRef(onSearchChange);
    onSearchChangeRef.current = onSearchChange;

    const filter = searchable && !isExternalSearch ? searchQuery : "";
    const filteredOptions = useMemo(() => filterByLabel(options, filter), [options, filter]);

    const valueSet = useMemo(() => new Set(value), [value]);
    const { selectedOptions, arrange } = useMultiValue(options, value, isExternalSearch);
    const filled = selectedOptions.length > 0;

    const floating = useSelectFloating(isOpen, setIsOpen);
    const { context, refs } = floating;
    const click = useClick(context, { enabled: !disabled });
    const dismiss = useDismiss(context);
    const role = useRole(context, { role: "listbox" });
    const listNav = useListNavigation(context, {
      listRef: list.itemsRef,
      activeIndex: list.activeIndex,
      onNavigate: setActiveIndex,
      virtual: searchable,
      loop: true,
    });
    const earlyArrow = useEarlyArrowFocus(context, {
      listRef: list.itemsRef,
      activeIndex: list.activeIndex,
      enabled: !searchable,
    });
    const { getReferenceProps, getFloatingProps, getItemProps } =
      useInteractions([click, dismiss, role, earlyArrow, listNav]);

    const panel = useSelectPanel(floating);
    const activeOption = list.getActiveOption(filteredOptions);
    const glideRef = useGlide("y", () => (activeOption?.disabled ? null : list.getActiveItem()), { isPaused: !isOpen });
    const listRef = useMergeRefs([list.scrollRef, glideRef]);

    const hasOpenedOnceRef = useRef(false);
    useEffect(() => {
      if (isOpen) {
        hasOpenedOnceRef.current = true;
      } else {
        setSearchQuery("");
        setActiveIndex(null);
        if (hasOpenedOnceRef.current) onSearchChangeRef.current?.("");
      }
    }, [isOpen, setActiveIndex]);

    useEffect(() => {
      if (isOpen && searchable) searchInputRef.current?.focus();
    }, [isOpen, searchable]);

    const { isCollapsed, rulerRef } = useAutoCollapse({ isDisabled: disableAutoCollapse, textRef: triggerTextRef, value });
    const triggerRef = useMergeRefs([refs.setReference, ref]);
    const field = useSelectField({
      variant,
      size: selectSize,
      label,
      labelMode,
      labelOption,
      help,
      hasError,
      disabled,
      id,
      className,
      multiple: true,
      filled,
      isOpen,
      textRef: triggerTextRef,
      "aria-label": ariaLabel,
      "aria-labelledby": ariaLabelledBy,
      "aria-describedby": ariaDescribedBy,
    });

    const toggle = (target: string) => onValueChange?.(toggleValue(value, target, arrange));
    const clear = () => onValueChange?.([]);
    const selectableValues = getSelectableValues(filteredOptions);

    const handleSearchChange = (next: string) => {
      if (next !== searchQuery) {
        list.scrollToTop();
        setActiveIndex(null);
      }
      setSearchQuery(next);
      onSearchChange?.(next);
    };

    // ArrowUp/Down은 floating-ui useListNavigation(virtual)이 처리하므로 여기선 Enter만(토글).
    // IME 조합 중 Enter는 글자 확정용이므로 무시.
    const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
      if (event.nativeEvent.isComposing) return;
      if (event.key !== "Enter" || list.activeIndex === null) return;
      event.preventDefault();
      if (activeOption && !activeOption.disabled) toggle(String(activeOption.value));
    };

    const fullText = filled ? formatTrigger(selectedOptions) : "";
    const getTriggerText = () => {
      // 쉬는 플로팅 라벨이 placeholder 자리를 대신하므로 그동안 placeholder는 그리지 않는다.
      if (!filled) return field.placement === "resting" ? undefined : placeholder;
      if (!isCollapsed) return fullText;
      return formatCollapsed?.(selectedOptions) ?? messages.selectedCount(selectedOptions.length);
    };

    return (
      <SelectField
        field={field}
        floatingLabelFilled={floatingLabelFilled}
        containerProps={containerProps}
        containerRef={containerRef}
        name={name}
        formValue={value.join(",")}
        ruler={
          // 풀 텍스트의 자연 폭을 얻는 숨은 span. 화면 밖에 고정해 부모 overflow의 영향을 받지 않게 한다.
          // fontSize는 트리거와 동일해야 측정 정확.
          !disableAutoCollapse && filled && (
            <span
              ref={rulerRef}
              aria-hidden
              className={cn("pointer-events-none fixed left-0 -top-[9999px] whitespace-nowrap", field.fontSize)}
            >
              {fullText}
            </span>
          )
        }
        trigger={
          <ButtonTrigger
            field={field}
            list={list}
            isOpen={isOpen}
            suffix={suffix}
            trailingIcon={trailingIcon}
            badge={badge}
            clear={clearable && filled ? { label: messages.clearAllSelections, onClear: clear } : undefined}
            text={getTriggerText()}
            textRef={triggerTextRef}
            triggerRef={triggerRef}
            getReferenceProps={getReferenceProps}
            // 고른 값이 options에 없으면 X는 보이지 않지만 키보드로는 지울 수 있다.
            onClearByKey={clearable && value.length > 0 ? clear : undefined}
            data-testid={testId}
          />
        }
        panel={
          <SelectPanel
            panel={panel}
            listboxId={list.listboxId}
            getFloatingProps={getFloatingProps}
            searchable={searchable}
            className={cn("text-fg-default", panelClassName)}
          >
            {() => (
              <>
                {searchable && (
                  <div className="flex items-center gap-2 border-b border-border-subtle px-3 py-2">
                    <Search className="h-4 w-4 shrink-0 text-fg-subtle" aria-hidden />
                    <input
                      ref={searchInputRef}
                      type="text"
                      value={searchQuery}
                      onChange={(event) => handleSearchChange(event.target.value)}
                      onKeyDown={handleSearchKeyDown}
                      placeholder={searchPlaceholder ?? messages.searchPlaceholder}
                      className="flex-1 bg-transparent text-sm outline-hidden placeholder:text-fg-subtle"
                    />
                    {isSearchLoading && <LoadingDots className="h-4 w-4 shrink-0 text-fg-subtle" />}
                  </div>
                )}
                {showSelectAll && filteredOptions.length > 0 && (
                  <button
                    type="button"
                    onClick={() => onValueChange?.(toggleAll(value, selectableValues, arrange))}
                    className="flex w-full items-center justify-between border-b border-border-subtle px-3 py-2 text-xs text-fg-muted transition-colors hover:bg-bg-subtle"
                  >
                    <span>{areAllSelected(selectableValues, valueSet) ? messages.deselectAll : messages.selectAll}</span>
                    <span className="text-fg-subtle">{messages.optionCount(selectableValues.length)}</span>
                  </button>
                )}
                <OptionList
                  options={filteredOptions}
                  listRef={listRef}
                  isSearchLoading={isSearchLoading}
                  renderOption={(option, index) => {
                    const checked = valueSet.has(String(option.value));
                    return (
                      <OptionRow
                        key={String(option.value)}
                        option={option}
                        index={index}
                        list={list}
                        isSelected={checked}
                        tintsSelected={false}
                        showsActive={!option.disabled}
                        getItemProps={getItemProps}
                        onPick={toggle}
                        leading={<OptionCheck checked={checked} />}
                        labelClassName={checked ? "font-medium" : undefined}
                      />
                    );
                  }}
                />
              </>
            )}
          </SelectPanel>
        }
      />
    );
  },
);
