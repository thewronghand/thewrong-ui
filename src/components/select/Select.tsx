import { useMergeRefs } from "@floating-ui/react";
import { forwardRef, useRef, type KeyboardEvent } from "react";

import { useControllable } from "@/components/_shared/use-controllable";
import { useGlide } from "@/components/_shared/use-glide";
import { useReturnFocus } from "@/components/_shared/use-return-focus";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import { ActionOptionRow } from "./ActionOptionRow";
import { ButtonTrigger } from "./ButtonTrigger";
import { LoadingDots } from "./loading-dots";
import { runActionByKey, showsActive } from "./option-action";
import { OptionList } from "./OptionList";
import { SearchTrigger } from "./SearchTrigger";
import { SelectField } from "./SelectField";
import { SelectPanel } from "./SelectPanel";
import type { SelectCommonProps, SelectOption } from "./types";
import { useLoadMore } from "./use-load-more";
import { useOptionList } from "./use-option-list";
import { useSelectField } from "./use-select-field";
import { useSelectNavigation } from "./use-select-navigation";
import { useSelectFloating, useSelectPanel } from "./use-select-panel";
import { useSelectSearch } from "./use-select-search";
import { useStartOption } from "./use-start-option";

/**
 * Select의 search 관련 props discriminated union.
 * `searchable=true`일 때만 onSearchChange/isSearchLoading/onLoadMore/hasMore/searchDebounceMs/searchPlaceholder가 의미가 있다.
 * 호출부가 `searchable=false`인데 검색 관련 prop을 넘기면 컴파일 에러로 차단.
 */
type SelectSearchProps =
  | {
      /** 트리거에 직접 입력해 옵션을 거른다. @default false */
      searchable?: false;
      searchPlaceholder?: never;
      onSearchChange?: never;
      isSearchLoading?: never;
      onLoadMore?: never;
      hasMore?: never;
      searchDebounceMs?: never;
      openOnFocus?: never;
      validateSearchQuery?: never;
    }
  | {
      searchable: true;
      /** 트리거 input의 검색 placeholder. selected 있을 때 fallback으로 노출. @default "Search…" */
      searchPlaceholder?: string;
      /** 외부 검색(서버) 콜백. 제공 시 클라이언트 필터를 끄고 입력만 외부에 전달. */
      onSearchChange?: (query: string) => void;
      /** 외부 검색 로딩 상태. true면 트리거 우측에 스피너 + 무한스크롤 sentinel 동작 가드. */
      isSearchLoading?: boolean;
      /**
       * 무한스크롤: 옵션 패널 끝에 도달하면 호출. 호출부가 다음 페이지 fetch + options append.
       * `hasMore=true`일 때만 sentinel이 활성화되며, `isSearchLoading` 상태에서는 중복 호출 안 함.
       */
      onLoadMore?: () => void;
      /** 무한스크롤: 더 가져올 페이지가 있는지. true일 때만 sentinel 노출. */
      hasMore?: boolean;
      /**
       * `onSearchChange` 호출 디바운스 (ms). 0 또는 false면 즉시 호출.
       * 클라이언트 필터(`onSearchChange` 미제공)에는 영향 없음.
       * @default 300
       */
      searchDebounceMs?: number | false;
      /** searchable 입력에 포커스만 해도 패널을 연다. @default false */
      openOnFocus?: boolean;
      /** searchable 입력의 다음 검색어를 검사한다. false면 검색어와 검색 콜백에 반영하지 않는다. */
      validateSearchQuery?: (query: string) => boolean;
    };

/** Select의 search 외 base props (SelectCommonProps에서 search 관련 제외). */
type SelectBaseProps = Omit<
  SelectCommonProps,
  "searchable" | "searchPlaceholder" | "onSearchChange" | "isSearchLoading"
> & {
  /** 선택 옵션 목록. */
  options: SelectOption[];
  /**
   * 선택된 값. 제어 컴포넌트로 사용. 빈 문자열이면 placeholder 노출.
   *
   * 패널은 이 값의 옵션에서 시작한다. `options`에 이 값이 없으면(외부 검색·무한스크롤로 아직 못 받은 경우) 첫 옵션에서
   * 시작해, 키보드로 열고 바로 Enter를 누르면 값이 바뀐다. 고른 옵션을 `options`에 보존하되 맨 앞에 둔다 — 맨 뒤에 두면
   * 다음 쪽이 이어질 때 자리가 밀려 활성 위치가 다른 옵션을 가리킨다. 나중에 받은 쪽에 같은 옵션이 있으면 맨 앞 것을 두고
   * 뒤쪽 것을 뺀다.
   */
  value: string;
  /** 값 변경 콜백. clearable로 비울 때도 빈 문자열로 호출. */
  onValueChange?: (value: string) => void;
  /**
   * 드롭다운 패널 추가 className. 긴 라벨이 패널을 뷰포트 밖으로 밀어내지 않도록 인라인 maxWidth가
   * 패널 폭을 `max(트리거 폭, min(가용 폭, 420px))`로 제한하므로 `max-w-*`/`min-w-*`로
   * 이 범위를 넘길 수 없다. 범위 안에서는 `w-*`로 지정하고, 더 큰 폭이 필요하면 트리거 폭을 조정한다.
   */
  panelClassName?: string;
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
  /** id (label htmlFor 연결용). */
  id?: string;
  /** name (form 제출용 hidden input). */
  name?: string;
  /** 지정하면 드롭다운 열림 상태를 제어한다. 생략하면 내부 상태를 사용한다. */
  open?: boolean;
  /** 드롭다운 열기·닫기 요청을 전달한다. open을 제어할 때는 이 값으로 상태를 갱신한다. */
  onOpenChange?: (open: boolean) => void;
};

type SelectProps = SelectBaseProps & SelectSearchProps;

/**
 * ref 타입은 trigger element를 가리킨다. searchable=false면 button, searchable=true면 input.
 * 외부에서 보통 `.focus()` 정도만 사용하므로 union으로 정직하게 노출.
 */
export type SelectTriggerRef = HTMLButtonElement | HTMLInputElement;

/**
 * 단일 선택 Select. floating-ui 기반으로 트리거 폭과 패널 폭이 정합되며 a11y 표준 키보드 동작을 갖춘다.
 *
 * - 트리거 외관(슬롯/사이즈/variant)은 Input과 동일 토큰을 공유.
 * - searchable: 옵션 안 검색 input. `onSearchChange` 제공 시 외부 검색(서버), 미제공 시 클라이언트 필터.
 * - 열면 고른 값에서 시작하고 그 옵션이 보이게 스크롤한다. 값이 없거나 비활성이면 고를 수 있는 첫 옵션에서 시작한다.
 *   시작 위치는 열 때 한 번만 정하므로 열린 동안 옵션이 뒤에 추가돼도 옮긴 위치를 유지한다.
 * - description/trailing은 옵션 리스트에서만 노출 — 트리거에는 label만.
 * - 옵션의 `action`: 항목 우측 아이콘 버튼. 눌러도 선택·닫힘이 일어나지 않고, 키보드는 활성 옵션에서 Shift+Enter
 *   (활성 행에 `⇧↵` 힌트). 버튼은 포인터 전용이고 보조기술에는 옵션 설명·`aria-keyshortcuts`로 노출한다(listbox는 option만 담는다).
 * - 옵션의 `status`: 액션 자리의 상태 표시(예: 설치 진행 "37%").
 *
 * @example
 * ```tsx
 * <Select
 *   options={[{ value: "kr", label: "한국" }]}
 *   value={value}
 *   onValueChange={setValue}
 *   placeholder="국가 선택"
 * />
 * ```
 */
export const Select = forwardRef<SelectTriggerRef, SelectProps>(function Select(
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
    searchPlaceholder: givenSearchPlaceholder,
    onSearchChange,
    isSearchLoading = false,
    containerProps,
    containerRef,
    className = "",
    panelClassName = "",
    id,
    name,
    onLoadMore,
    hasMore = false,
    searchDebounceMs = 300,
    openOnFocus = false,
    validateSearchQuery,
    open,
    onOpenChange,
    "data-testid": testId,
  },
  ref,
) {
  const messages = useMessages();
  const placeholder = givenPlaceholder ?? messages.selectPlaceholder;
  const searchPlaceholder = givenSearchPlaceholder ?? messages.searchPlaceholder;
  const [isOpen, setIsOpen] = useControllable(open, false, onOpenChange);
  const selectedOption = options.find((option) => String(option.value) === value);
  const list = useOptionList();
  const start = useStartOption(isOpen, list);
  const search = useSelectSearch({
    searchable,
    isOpen,
    setIsOpen,
    options,
    value,
    selectedOption,
    onSearchChange,
    searchDebounceMs,
    validateSearchQuery,
    list,
    restart: start.restart,
  });
  const { filteredOptions } = search;

  const floating = useSelectFloating(isOpen, setIsOpen);
  const { context, refs } = floating;
  const { getReferenceProps, getFloatingProps, getItemProps } = useSelectNavigation(context, {
    list,
    start,
    options: filteredOptions,
    value,
    searchable,
    disabled,
  });
  const returnFocus = useReturnFocus(context);
  const panel = useSelectPanel(floating);
  const activeOption = list.getActiveOption(filteredOptions);
  const glideRef = useGlide("y", () => (activeOption && showsActive(activeOption) ? list.getActiveItem() : null), { isPaused: !isOpen });
  const loadMore = useLoadMore({ isOpen, onLoadMore, hasMore, isLoading: isSearchLoading });
  const listRef = useMergeRefs([list.scrollRef, loadMore.setScroller, glideRef]);

  const triggerTextRef = useRef<HTMLSpanElement | null>(null);
  const buttonRef = useMergeRefs<SelectTriggerRef>([refs.setReference, ref]);
  const inputRef = useMergeRefs<SelectTriggerRef>([search.inputRef, ref]);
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
    multiple: false,
    filled: Boolean(selectedOption),
    isOpen,
    textRef: searchable ? search.inputRef : triggerTextRef,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
  });

  const pick = (next: string) => {
    returnFocus.returnNow(search.inputRef.current);
    onValueChange?.(next);
    setIsOpen(false);
  };
  // 값만 비우면 고른 옵션이 활성으로 남아 Enter로 다시 선택된다.
  const clear = () => {
    onValueChange?.("");
    search.clear();
    start.restart();
  };
  // X가 보일 때만 닫힌 트리거에서도 키보드로 지울 수 있다.
  const clearAction = clearable && selectedOption ? { label: messages.clearSelection, onClear: clear } : undefined;

  // ArrowUp/Down은 floating-ui useListNavigation(virtual)이 처리하므로 여기선 Enter / Backspace / Delete만. IME 조합 중은 무시.
  const handleSearchKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing || runActionByKey(event, activeOption)) return;
    if (event.key === "Enter" && list.activeIndex !== null) {
      event.preventDefault();
      if (activeOption && !activeOption.disabled) pick(String(activeOption.value));
      return;
    }
    // 지울 수 있으면 Backspace/Delete로 통째 지운다(chip 삭제 의도).
    // 닫힌 상태에선 readOnly라 native 편집은 막혀있고, 열린 상태에서는 검색어가 비어있을 때만 지운다.
    const isErasing = event.key === "Backspace" || event.key === "Delete";
    if (isErasing && clearAction && !disabled && (!isOpen || search.query === "")) {
      event.preventDefault();
      clearAction.onClear();
    }
  };

  // 쉬는 플로팅 라벨이 placeholder 자리를 대신하므로 그동안 placeholder는 그리지 않는다.
  const visiblePlaceholder = field.placement === "resting" ? undefined : placeholder;
  const slots = { field, isOpen, suffix, trailingIcon, badge, clear: clearAction, list, getReferenceProps, "data-testid": testId };

  return (
    <SelectField
      field={field}
      floatingLabelFilled={floatingLabelFilled}
      containerProps={containerProps}
      containerRef={containerRef}
      name={name}
      formValue={value}
      trigger={
        searchable ? (
          <SearchTrigger
            {...slots}
            boxRef={refs.setReference}
            inputRef={inputRef}
            focusInput={() => search.inputRef.current?.focus()}
            text={search.text}
            // 검색어를 다 지웠을 때 보인다.
            placeholder={selectedOption ? searchPlaceholder : visiblePlaceholder}
            isLoading={isSearchLoading}
            openOnFocus={openOnFocus}
            onOpen={() => setIsOpen(true)}
            onTextChange={search.change}
            onKeyDown={handleSearchKeyDown}
          />
        ) : (
          <ButtonTrigger
            {...slots}
            triggerRef={buttonRef}
            textRef={triggerTextRef}
            text={selectedOption ? selectedOption.label : visiblePlaceholder}
            onClearByKey={clearAction?.onClear}
          />
        )
      }
      panel={
        <SelectPanel
          panel={panel}
          listboxId={list.listboxId}
          getFloatingProps={getFloatingProps}
          searchable={searchable}
          returnFocus={returnFocus.target}
          // 화면이 낮아 패널이 줄면 안쪽 스크롤 영역도 함께 줄인다. 없으면 시작 옵션으로 스크롤할 때
          // overflow-hidden인 패널이 대신 밀려 위쪽 옵션에 마우스로 닿을 수 없다.
          className={cn("flex flex-col", panelClassName)}
        >
          {() => (
            <OptionList
              options={filteredOptions}
              listRef={listRef}
              isSearchLoading={isSearchLoading}
              renderOption={(option, index) => (
                <ActionOptionRow
                  key={String(option.value)}
                  option={option}
                  index={index}
                  list={list}
                  isSelected={String(option.value) === value}
                  getItemProps={getItemProps}
                  onPick={pick}
                />
              )}
              footer={
                loadMore.isActive && (
                  <div
                    ref={loadMore.setSentinel}
                    aria-hidden
                    className="flex items-center justify-center px-3 py-3 text-fg-subtle"
                  >
                    {isSearchLoading && <LoadingDots />}
                  </div>
                )
              }
            />
          )}
        </SelectPanel>
      }
    />
  );
});
