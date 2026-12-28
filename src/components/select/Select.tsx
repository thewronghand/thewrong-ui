import {
  FloatingFocusManager,
  autoUpdate,
  flip,
  offset,
  shift,
  size as floatingSize,
  useClick,
  useDismiss,
  useFloating,
  useInteractions,
  useListNavigation,
  useMergeRefs,
  useRole,
  useTypeahead,
} from "@floating-ui/react";
import { FloatingPortal } from "@/components/_shared/floating-portal";
import { ChevronDown, CircleX } from "@/components/_shared/icons";
import {
  forwardRef,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";
import { useDebouncedCallback } from "use-debounce";

import {
  CHEVRON_SIZE_CLASS,
  CONTROL_TEXT_CLASS,
  SLOT_BADGE_TEXT_CLASS,
  SLOT_CHILD_ICON_CLASS,
  SLOT_GAP_CLASS,
  SLOT_ICON_SIZE_CLASS,
} from "@/components/_shared/form-size-tokens";
import { openerPosition, sideOf } from "@/components/_shared/side";
import { slot } from "@/components/_shared/slot";
import { Splash } from "@/components/_shared/splash";
import { useEarlyArrowFocus } from "@/components/_shared/use-early-arrow-focus";
import { useGlide } from "@/components/_shared/use-glide";
import { useLastOpenContent, usePresence } from "@/components/_shared/use-presence";
import { useReturnFocus } from "@/components/_shared/use-return-focus";
import { useFieldControl } from "@/components/_shared/field-context";
import {
  FLOATING_OUTLINE_PADDING_CLASS,
  getFloatingLabelColor,
} from "@/components/_shared/floating-label";
import {
  getInputContainerClasses,
  getInputHelpClasses,
  getInputLabelClasses,
  getInputTrailingIconColor,
  getInputVariantClasses,
} from "@/components/input/utils";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import { LoadingDots } from "./loading-dots";
import {
  SelectFloatingFrame,
  useFloatingLabelRestWidth,
} from "./floating-frame";
import { FLOATING_LABEL_LEFT_CLASS, FLOATING_TRIGGER_CLASS } from "./utils";
import {
  getNavDisabledIndices,
  hasRunnableAction,
  hasStatus,
} from "./option-action";
import { computeSelectPanelMaxWidth } from "./panel-width";
import type { SelectCommonProps, SelectOption } from "./types";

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
  const [internalOpen, setInternalOpen] = useState(false);
  const isOpen = open ?? internalOpen;
  const setIsOpen = (next: boolean) => {
    if (open === undefined) setInternalOpen(next);
    onOpenChange?.(next);
  };
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  // 플로팅 라벨 떠오름 판정용 — 트리거(버튼·검색 input) 자체의 포커스.
  const [isTriggerFocused, setIsTriggerFocused] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const listRef = useRef<Array<HTMLElement | null>>([]);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  // FloatingPortal 안의 sentinel/scroll 컨테이너는 첫 effect 실행 시점엔 아직 mount 안 된 상태일 수 있다.
  // useRef + ref.current 접근은 mount 변화를 react가 감지 못 해 effect 의존성으로 작동 안 함.
  // 해결: callback ref + state로 노드를 추적 → effect가 노드 mount 시점에 자동 재실행.
  const [loadMoreNode, setLoadMoreNode] = useState<HTMLDivElement | null>(null);
  // 옵션 리스트의 실제 스크롤 컨테이너. IntersectionObserver root로 사용해 viewport가 아닌
  // 패널 내부 스크롤 영역 기준으로 sentinel 가시성 판정 (첫 페이지가 패널을 못 채워도 무한 fetch 방지).
  const [optionsScrollNode, setOptionsScrollNode] =
    useState<HTMLDivElement | null>(null);
  // a11y: aria-controls / aria-activedescendant 연결용 안정 ID.
  const listboxId = useId();
  const optionId = (index: number) => `${listboxId}-opt-${index}`;
  const activeOptionId =
    activeIndex !== null ? optionId(activeIndex) : undefined;

  // 외부 검색(서버) 모드: onSearchChange 제공 시 클라이언트 필터를 끄고 입력만 외부에 전달.
  const isExternalSearch = typeof onSearchChange === "function";
  const onSearchChangeRef = useRef(onSearchChange);
  onSearchChangeRef.current = onSearchChange;

  // 외부 검색 디바운스. searchDebounceMs > 0일 때만 적용. 0/false면 즉시 호출.
  const debounceMs =
    searchDebounceMs === false || searchDebounceMs <= 0 ? 0 : searchDebounceMs;
  const debouncedSearch = useDebouncedCallback((q: string) => {
    onSearchChangeRef.current?.(q);
  }, debounceMs);

  // close 시점에 빈 query를 즉시 emit해야 부모 옵션 리셋이 한 프레임 늦어지지 않는다.
  // 닫힐 때 pending된 디바운스가 있다면 cancel하고 우리가 빈 값을 직접 부른다.
  const emitSearch = (q: string, immediate: boolean) => {
    if (!isExternalSearch) return;
    if (immediate || debounceMs === 0) {
      debouncedSearch.cancel();
      onSearchChangeRef.current?.(q);
    } else {
      debouncedSearch(q);
    }
  };

  const selectedOption = options.find((o) => String(o.value) === value);
  const selectedLabelRef = useRef(selectedOption?.label ?? "");
  selectedLabelRef.current = selectedOption?.label ?? "";
  const emitSearchRef = useRef(emitSearch);
  emitSearchRef.current = emitSearch;

  // 검색어가 selected.label과 정확히 같으면 "사용자가 아직 편집 안 함" 상태 — 전체 옵션 노출.
  // 사용자가 한 글자라도 다르게 입력하면 자유 편집 모드로 전환되어 필터링 시작.
  // value가 비어있지 않은데 selectedOption이 일시적 undefined인 경우(외부 검색 모드에서
  // 옵션 슬라이스 갱신 직후 한 프레임 등)도 "편집 안 함"으로 판정해 필터링 race 방지.
  const isShowingSelectedAsQuery =
    searchable &&
    ((selectedOption !== undefined && searchQuery === selectedOption.label) ||
      (selectedOption === undefined && value !== "" && searchQuery !== ""));

  const filteredOptions = useMemo(() => {
    if (
      !searchable ||
      isExternalSearch ||
      searchQuery.length === 0 ||
      isShowingSelectedAsQuery
    ) {
      return options;
    }
    const q = searchQuery.toLowerCase();
    return options.filter((o) => o.label.toLowerCase().includes(q));
  }, [
    options,
    searchable,
    isExternalSearch,
    searchQuery,
    isShowingSelectedAsQuery,
  ]);

  const { refs, floatingStyles, context } = useFloating({
    open: isOpen,
    onOpenChange: setIsOpen,
    placement: "bottom-start",
    whileElementsMounted: autoUpdate,
    // 테마가 scale로 여닫을 수 있도록 위치에는 transform을 쓰지 않는다.
    transform: false,
    middleware: [
      offset(4),
      flip({ padding: 8 }),
      shift({ padding: 8 }),
      // 트리거 폭을 하한으로, 가용 화면과 최대 폭을 상한으로 사용한다.
      floatingSize({
        apply({ rects, elements, availableHeight, availableWidth }) {
          Object.assign(elements.floating.style, {
            minWidth: `${rects.reference.width}px`,
            maxWidth: `${computeSelectPanelMaxWidth(rects.reference.width, availableWidth)}px`,
            maxHeight: `${Math.min(availableHeight, 320)}px`,
          });
        },
        padding: 8,
      }),
      openerPosition,
    ],
  });

  // searchable일 땐 useClick의 토글이 input click마다 발화해 옵션 선택 후 다시 open되는 race를 만든다.
  // input의 onClick(open)과 handleSearchChange(입력 시 자동 open) + handleSelect(setIsOpen(false))로 충분.
  const click = useClick(context, { enabled: !disabled && !searchable });
  const dismiss = useDismiss(context);
  const role = useRole(context, { role: "listbox" });
  // 비활성 옵션은 건너뛰되, 실행 가능한 액션이 있으면 키보드로 액션에 닿을 수 있게 탐색에 포함한다.
  // 배열로 넘긴다 — 함수형 disabledIndices는 @floating-ui/react 0.27.9부터라 peer 범위(>=0.26)의
  // 이전 버전에서는 화살표 탐색 시 TypeError가 난다.
  const disabledIndices = useMemo(
    () => getNavDisabledIndices(filteredOptions),
    [filteredOptions],
  );
  // disabledIndices를 넘기면 floating-ui는 listRef의 빈(null) 칸을 비활성으로 보지 않는다. 목록이 줄면
  // (검색 필터·options 축소) 언마운트된 옵션 칸이 null로 남아 화살표가 DOM에 없는 옵션으로 가므로,
  // 커밋마다 listRef를 현재 옵션 수로 자른다.
  const optionCount = filteredOptions.length;
  useLayoutEffect(() => {
    listRef.current.length = optionCount;
  });
  // 열 때 시작할 옵션 — 고른 값에서 시작한다. 넘기지 않으면 키보드로 열 때 첫 옵션이 활성이 되어, 열고 바로
  // Enter만 눌러도 값이 첫 옵션으로 바뀐다.
  // - 한 번 열 때 한 번만 정한다(undefined = 아직). floating-ui는 selectedIndex가 바뀔 때마다 그 옵션을 활성으로
  //   만들고 스크롤하므로, 렌더마다 다시 계산하면 옵션이 추가될 때 사용자가 옮긴 위치를 잃고 onLoadMore가 잇달아 불린다.
  // - 빈 목록으로 열면 옵션이 처음 도착했을 때 정한다.
  // - 닫힌 채 글자로 찾은 옵션(typeahead)이 있으면 그 옵션이 먼저다.
  // - 고른 옵션이 없거나 비활성이면 null — 고를 수 있는 첫 옵션에서 시작한다.
  const startIndexRef = useRef<number | null | undefined>(undefined);
  if (!isOpen) {
    startIndexRef.current = activeIndex ?? undefined;
  } else if (startIndexRef.current === undefined && optionCount > 0) {
    const valueIndex = filteredOptions.findIndex(
      (o) => String(o.value) === value,
    );
    startIndexRef.current =
      valueIndex === -1 || disabledIndices.includes(valueIndex)
        ? null
        : valueIndex;
  }
  const listNav = useListNavigation(context, {
    listRef,
    activeIndex,
    // 닫힌 채 글자로 찾은 옵션까지 넘기면, 패널이 닫히는 동안 바뀐 것으로 보고 찾은 옵션을 비운다.
    selectedIndex: isOpen ? (startIndexRef.current ?? null) : null,
    onNavigate: setActiveIndex,
    disabledIndices,
    virtual: searchable, // 검색 input이 포커스 보유, 옵션은 가상 활성화로만
    loop: true,
  });
  const returnFocus = useReturnFocus(context);
  const earlyArrow = useEarlyArrowFocus(context, { listRef, activeIndex, enabled: !searchable });
  // searchable이 아닐 때만 typeahead — 검색 input이 따로 있으면 typeahead와 충돌.
  const typeahead = useTypeahead(context, {
    listRef: { current: filteredOptions.map((o) => o.label) },
    activeIndex,
    onMatch: setActiveIndex,
    enabled: !searchable,
  });

  const { getReferenceProps, getFloatingProps, getItemProps } = useInteractions(
    [click, dismiss, role, earlyArrow, listNav, typeahead],
  );

  const presence = usePresence(isOpen);
  const setPanel = useMergeRefs([refs.setFloating, presence.ref]);
  const keepContent = useLastOpenContent(isOpen);
  const glideRef = useGlide("y", () => (activeIndex === null ? null : listRef.current[activeIndex]), { isPaused: !isOpen });
  const setOptionsList = useMergeRefs<HTMLDivElement>([setOptionsScrollNode, glideRef]);

  // 첫 마운트 시 useEffect(isOpen)이 isOpen=false 분기로 한 번 발화하면서 외부 검색 모드에 onSearchChange("")를
  // 부르면, 부모가 마운트 즉시 fetch를 시작해 트리거에 스피너가 떠있는 부작용이 생긴다. 첫 발화는 스킵.
  const hasOpenedOnceRef = useRef(false);
  const [selectAllRequest, setSelectAllRequest] = useState(0);

  // open/close 시 검색어/active 동기화.
  // - 열릴 때: searchable일 땐 selected.label로 초기화(전체 옵션 노출 + 사용자가 편집 시작하면 자유 검색).
  //   selected가 있으면 input 텍스트 전체 선택해 "한 글자 입력 = 덮어쓰기" 패턴(MUI Autocomplete) 보장.
  //   전체 선택은 라벨이 input에 들어간 직후(아래 useLayoutEffect)에 한다. 프레임을 기다리면 그 사이 친 글자까지 선택된다.
  // - 닫힐 때: 검색어 비우고 active 리셋. selected.label 복원은 inlineSearchValue 분기로 자연 처리.
  // 외부 검색이면 외부에 빈 query 알림(닫힐 때만, 한 번이라도 열린 적 있을 때만).
  // React 18에서는 useEffect 안의 갱신이 다음 키 입력보다 늦게 그려져, 이미 친 글자를 선택한다.
  useLayoutEffect(() => {
    if (isOpen) {
      hasOpenedOnceRef.current = true;
      if (searchable) {
        const label = selectedLabelRef.current;
        setSearchQuery(label);
        if (label !== "") setSelectAllRequest((count) => count + 1);
      }
    } else {
      setSearchQuery("");
      setActiveIndex(null);
      // 닫힐 때 빈 query 즉시 emit (디바운스 우회) — 부모 옵션 리셋 race 방지.
      if (hasOpenedOnceRef.current) emitSearchRef.current("", true);
    }
    // 값 변경 중에는 검색어를 덮지 않고, 패널이 열릴 때만 현재 라벨을 읽는다.
  }, [isOpen, searchable, isExternalSearch]);

  useLayoutEffect(() => {
    if (selectAllRequest > 0) searchInputRef.current?.select();
  }, [selectAllRequest]);

  // 무한스크롤: sentinel이 옵션 리스트 스크롤 컨테이너 안에서 가시 진입 시 onLoadMore 호출.
  // isSearchLoading 중에는 중복 호출 방지(부모가 다음 페이지 fetch 중).
  // root는 optionsScrollRef(패널 내부 overflow-y-auto)로 좁혀, 첫 페이지가 패널을 못 채워도
  // viewport에 sentinel이 보여 무한 fetch 되는 race 방지.
  useEffect(() => {
    if (!isOpen || !onLoadMore || !hasMore) return;
    if (!loadMoreNode || !optionsScrollNode) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !isSearchLoading) {
            onLoadMore();
          }
        }
      },
      { root: optionsScrollNode, rootMargin: "0px 0px 80px 0px" },
    );
    observer.observe(loadMoreNode);
    return () => observer.disconnect();
  }, [
    isOpen,
    onLoadMore,
    hasMore,
    isSearchLoading,
    loadMoreNode,
    optionsScrollNode,
  ]);

  // 검색어를 고치거나 값을 지우면 활성 옵션을 비우고 처음부터 탐색한다. 고른 옵션이 활성으로 남으면 지운 값이
  // Enter로 다시 선택된다.
  const resetActive = () => {
    // 닫힌 채 지웠으면 다음에 열 때 다시 정한다.
    startIndexRef.current = isOpen ? null : undefined;
    setActiveIndex(null);
  };

  const handleSelect = (optionValue: string) => {
    returnFocus.returnNow(searchInputRef.current);
    emitChange(optionValue);
    setIsOpen(false);
  };

  // 항목 액션 단축키. 선택·닫힘 없이 액션만 실행한다. 처리했으면 true.
  const runActionByKey = (
    e: KeyboardEvent<HTMLElement>,
    option: SelectOption | undefined,
  ) => {
    if (e.key !== "Enter" || !e.shiftKey || !option?.action) return false;
    e.preventDefault();
    // 키를 누르고 있으면 반복 keydown이 오므로 첫 입력만 실행한다.
    if (!e.repeat && !option.action.disabled) option.action.onAction();
    return true;
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    emitChange("");
    setSearchQuery("");
    resetActive();
  };

  // 트리거가 닫혀 있고 값이 있을 때 Backspace/Delete로 clearable 발화. 키보드 사용자가
  // X 버튼에 직접 포커스를 못 받는 (button-in-button 회피로 span role=button) 한계 보완.
  // searchable에선 input의 native Backspace 편집과 충돌하므로 비활성.
  const handleTriggerKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (searchable || !clearable || disabled || !filled || isOpen) return;
    if (e.key === "Backspace" || e.key === "Delete") {
      e.preventDefault();
      emitChange("");
      resetActive();
    }
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const next = e.target.value;
    if (validateSearchQuery && !validateSearchQuery(next)) return;
    if (next !== searchQuery) {
      if (optionsScrollNode) optionsScrollNode.scrollTop = 0;
      resetActive();
    }
    setSearchQuery(next);
    // 외부 검색은 디바운스 적용. 클라이언트 필터는 setSearchQuery로 즉시 반영.
    emitSearch(next, false);
    // 입력하면 자동으로 패널 펼침. 이미 열려 있으면 no-op.
    if (!isOpen) setIsOpen(true);
  };

  // searchable 트리거 input 키 처리. ArrowUp/Down은 floating-ui useListNavigation(virtual)이
  // 처리하므로 여기선 Enter / Backspace / Delete만. IME 조합 중은 무시.
  const handleSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.nativeEvent.isComposing) return;
    if (activeIndex !== null && runActionByKey(e, filteredOptions[activeIndex]))
      return;
    if (e.key === "Enter" && activeIndex !== null) {
      e.preventDefault();
      const opt = filteredOptions[activeIndex];
      if (opt && !opt.disabled) handleSelect(String(opt.value));
      return;
    }
    // selected가 있을 때 Backspace/Delete → selected 통째 클리어 (chip 삭제 의도).
    // 닫힌 상태에선 readOnly라 native 편집은 막혀있고, 열린 상태에서는 검색어가 비어있을 때만 발화.
    if (
      (e.key === "Backspace" || e.key === "Delete") &&
      selectedOption &&
      (!isOpen || searchQuery === "")
    ) {
      e.preventDefault();
      emitChange("");
      resetActive();
    }
  };

  const filled = Boolean(selectedOption);
  // 플로팅 라벨(노치)은 box variant 전용 — 다른 variant는 labelMode를 무시하고 labelOption대로 그린다.
  const isFloating =
    labelMode === "floating" && variant === "box" && Boolean(label);
  const isFloated = isFloating && (filled || isTriggerFocused || isOpen);
  // 쉬는 라벨 폭 상한 — 트리거 텍스트 영역(버튼 span·검색 input) 폭을 잰다.
  const triggerTextRef = useRef<HTMLSpanElement | null>(null);
  const restingLabelMaxWidth = useFloatingLabelRestWidth(
    isFloating,
    searchable ? searchInputRef : triggerTextRef,
    searchable,
  );
  const showLabel =
    !isFloating &&
    (labelOption === "sustain" || (labelOption === "appear" && filled));
  const { helpId, controlProps } = useFieldControl({
    id,
    label,
    isLabelVisible: isFloating || showLabel,
    hasHelp: Boolean(help),
    hasError,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
  });
  const triggerId = controlProps.id;
  const emitChange = (next: string) => {
    onValueChange?.(next);
  };
  // 비-searchable: button 트리거 라벨. searchable: input value(아래 inlineSearchValue)로 별도 처리.
  // 쉬는 플로팅 라벨이 placeholder 자리를 대신하므로 그동안 placeholder는 그리지 않는다.
  const triggerText = selectedOption
    ? selectedOption.label
    : isFloating && !isFloated
      ? ""
      : placeholder;

  // searchable 트리거 input의 표시값. 열린 상태에선 searchQuery(사용자 편집 + selected.label 초기값),
  // 닫힌 상태에선 selectedOption.label 직접 표시. useEffect(isOpen)이 open 시 searchQuery를
  // selected.label로 동기화 + close 시 빈 값으로 리셋하므로, 닫힌 상태의 표시는 이 분기로 자연 처리됨.
  const inlineSearchValue = isOpen
    ? searchQuery
    : (selectedOption?.label ?? "");

  // size 토큰
  const slotGap = SLOT_GAP_CLASS[selectSize];
  const slotIconSize = SLOT_CHILD_ICON_CLASS[selectSize];
  const slotBadgeText = SLOT_BADGE_TEXT_CLASS[selectSize];
  const builtinIconSize = SLOT_ICON_SIZE_CLASS[selectSize];
  const chevronSize = CHEVRON_SIZE_CLASS[selectSize];

  // Input variant utils 재사용 — Input과 같은 height/border/padding 토큰.
  const variantClasses = getInputVariantClasses(
    variant,
    hasError,
    disabled,
    selectSize,
  );
  const trailingIconColor = getInputTrailingIconColor(
    hasError,
    disabled,
    filled || isOpen,
  );

  const fieldSlot = slot("select", {
    variant,
    size: selectSize,
    multiple: false,
    open: isOpen,
    invalid: hasError,
    disabled,
    floating: isFloating,
  });
  const fontSize = CONTROL_TEXT_CLASS[selectSize];
  const triggerTextColor = disabled
    ? "text-fg-disabled"
    : hasError
      ? "text-fg-danger"
      : filled
        ? "text-fg-default"
        : "text-fg-subtle";

  const floatingLabelColor = getFloatingLabelColor({
    disabled,
    hasError,
    floated: isFloated,
    focused: isTriggerFocused || isOpen,
  });

  return (
    <div
      {...containerProps}
      ref={containerRef}
      className={cn(
        getInputContainerClasses(),
        "min-w-0",
        containerProps?.className,
      )}
    >
      {showLabel && label && (
        <label
          {...slot("select-label")}
          className={getInputLabelClasses(variant, hasError)}
          htmlFor={triggerId}
        >
          {label}
        </label>
      )}
      <SelectFloatingFrame
        enabled={isFloating}
        attributes={fieldSlot}
        label={label}
        triggerId={triggerId}
        floated={isFloated}
        filledLabel={floatingLabelFilled}
        disabled={disabled}
        hasError={hasError}
        variantClasses={variantClasses}
        fontSize={fontSize}
        labelLeftClass={FLOATING_LABEL_LEFT_CLASS[selectSize]}
        outlinePaddingClass={FLOATING_OUTLINE_PADDING_CLASS[selectSize]}
        labelColorClass={floatingLabelColor}
        restingLabelMaxWidth={restingLabelMaxWidth}
        className={className}
      >
        {searchable ? (
          // searchable 모드: 트리거 자체가 input. 포커스/입력 시 자동 open, 옵션 선택 시 close.
          // 닫힐 때 selected.label로 복원 — useEffect(isOpen)에서 setSearchQuery("") 처리.
          // wrapper의 빈 공간이나 아이콘을 눌러도 input을 포커스하고 패널을 연다.
          <div
            {...(isFloating ? {} : fieldSlot)}
            ref={(node) => {
              refs.setReference(node);
            }}
            {...getReferenceProps({
              onClick: () => {
                if (disabled) return;
                searchInputRef.current?.focus();
                if (!isOpen) setIsOpen(true);
              },
            })}
            role="presentation"
            aria-expanded={undefined}
            aria-controls={undefined}
            aria-haspopup={undefined}
            className={cn(
              isFloating ? FLOATING_TRIGGER_CLASS[selectSize] : variantClasses,
              "flex w-full min-w-0 items-center",
              slotGap,
              variant !== "box" && "focus-within:border-primary-indicator",
              variant !== "box" &&
                variant !== "line" &&
                "focus-within:ring-control focus-within:ring-primary-indicator",
              disabled ? "cursor-not-allowed" : "cursor-text",
              !isFloating && className,
            )}
          >
            <input
              ref={(node) => {
                searchInputRef.current = node;
                if (typeof ref === "function") ref(node);
                else if (ref)
                  (ref as React.RefObject<SelectTriggerRef | null>).current =
                    node;
              }}
              type="text"
              role="combobox"
              {...controlProps}
              // 닫힌 상태에선 input이 selected.label만 보여주는 "chip" 역할.
              // 사용자가 native로 글자 지우는 게 아니라, Backspace/Delete로 selected 통째 클리어해야 자연스러움.
              // 열린 상태에선 readonly 해제해 자유 검색.
              readOnly={!isOpen}
              disabled={disabled}
              aria-haspopup="listbox"
              aria-expanded={isOpen}
              aria-controls={isOpen ? listboxId : undefined}
              aria-activedescendant={activeOptionId}
              aria-autocomplete="list"
              data-testid={testId}
              value={inlineSearchValue}
              // selected가 있으면 input value에 selected.label이 차 있어 placeholder는 사실상 안 보이지만,
              // 사용자가 검색어를 다 지웠을 때(searchQuery="") 잠깐 노출되는 fallback. selected 없을 땐 외부 placeholder.
              placeholder={
                isFloating && !isFloated
                  ? undefined
                  : selectedOption
                    ? searchPlaceholder
                    : placeholder
              }
              onChange={handleSearchChange}
              onKeyDown={handleSearchKeyDown}
              onFocus={() => {
                setIsTriggerFocused(true);
                if (openOnFocus && !disabled && !isOpen) setIsOpen(true);
              }}
              onBlur={() => setIsTriggerFocused(false)}
              className={cn(
                "min-w-0 flex-1 truncate bg-transparent text-left outline-hidden placeholder:text-fg-subtle",
                fontSize,
                triggerTextColor,
                disabled && "cursor-not-allowed",
              )}
            />
            {suffix && (
              <span
                className={cn(
                  "shrink-0 whitespace-nowrap",
                  fontSize,
                  trailingIconColor,
                )}
              >
                {suffix}
              </span>
            )}
            {trailingIcon && (
              <span
                className={cn(
                  "flex shrink-0 items-center",
                  trailingIconColor,
                  slotIconSize,
                )}
              >
                {trailingIcon}
              </span>
            )}
            {isSearchLoading && (
              <LoadingDots
                className={cn("shrink-0 text-fg-subtle", builtinIconSize)}
              />
            )}
            {clearable && !disabled && filled && (
              <button
                type="button"
                tabIndex={-1}
                onClick={handleClear}
                aria-label={messages.clearSelection}
                className={cn(
                  "flex shrink-0 cursor-pointer items-center rounded",
                  trailingIconColor,
                  "hover:text-fg-default focus:outline-hidden focus-visible:ring-input-clear focus-visible:ring-input-clear-ring",
                )}
              >
                <CircleX
                  className={builtinIconSize}
                  strokeWidth={1.5}
                  aria-hidden
                />
              </button>
            )}
            {badge && (
              <span
                className={cn(
                  "flex shrink-0 items-center",
                  slotIconSize,
                  slotBadgeText,
                )}
              >
                {badge}
              </span>
            )}
            <ChevronDown
              className={cn(
                "shrink-0 transition-transform",
                chevronSize,
                trailingIconColor,
                isOpen && "rotate-180",
              )}
              strokeWidth={1.5}
              aria-hidden
            />
          </div>
        ) : (
          <button
            {...(isFloating ? {} : fieldSlot)}
            ref={(node) => {
              refs.setReference(node);
              if (typeof ref === "function") ref(node);
              else if (ref)
                (ref as React.RefObject<SelectTriggerRef | null>).current =
                  node;
            }}
            type="button"
            disabled={disabled}
            aria-haspopup="listbox"
            aria-expanded={isOpen}
            aria-controls={isOpen ? listboxId : undefined}
            aria-activedescendant={activeOptionId}
            data-testid={testId}
            {...getReferenceProps({
              onKeyDown: handleTriggerKeyDown,
              onFocus: () => setIsTriggerFocused(true),
              onBlur: () => setIsTriggerFocused(false),
            })}
            {...controlProps}
            className={cn(
              isFloating ? FLOATING_TRIGGER_CLASS[selectSize] : variantClasses,
              "flex w-full min-w-0 items-center",
              slotGap,
              disabled ? "cursor-not-allowed" : "cursor-pointer",
              !isFloating && className,
            )}
          >
            <span
              className={cn(
                "min-w-0 flex-1 truncate text-left",
                fontSize,
                triggerTextColor,
              )}
              ref={triggerTextRef}
            >
              {triggerText}
            </span>
            {suffix && (
              <span
                className={cn(
                  "shrink-0 whitespace-nowrap",
                  fontSize,
                  trailingIconColor,
                )}
              >
                {suffix}
              </span>
            )}
            {trailingIcon && (
              <span
                className={cn(
                  "flex shrink-0 items-center",
                  trailingIconColor,
                  slotIconSize,
                )}
              >
                {trailingIcon}
              </span>
            )}
            {clearable && !disabled && filled && (
              <span
                role="button"
                tabIndex={-1}
                onClick={handleClear}
                aria-label={messages.clearSelection}
                className={cn(
                  "flex shrink-0 cursor-pointer items-center",
                  trailingIconColor,
                  "hover:text-fg-default",
                )}
              >
                <CircleX
                  className={builtinIconSize}
                  strokeWidth={1.5}
                  aria-hidden
                />
              </span>
            )}
            {badge && (
              <span
                className={cn(
                  "flex shrink-0 items-center",
                  slotIconSize,
                  slotBadgeText,
                )}
              >
                {badge}
              </span>
            )}
            <ChevronDown
              className={cn(
                "shrink-0 transition-transform",
                chevronSize,
                trailingIconColor,
                isOpen && "rotate-180",
              )}
              strokeWidth={1.5}
              aria-hidden
            />
          </button>
        )}
      </SelectFloatingFrame>
      {/* form 제출용 hidden input — name 지정 시. */}
      {name && <input type="hidden" name={name} value={value} />}
      {presence.isMounted && (
        <FloatingPortal>
          <Splash of="select-panel" side={sideOf(context.placement)} panel={refs.floating} isShown={isOpen} className="z-floating" style={floatingStyles} />
          <FloatingFocusManager
            context={context}
            // 닫히는 애니메이션을 기다리지 않고 포커스를 바로 돌려준다.
            disabled={!isOpen}
            modal={false}
            // searchable 모드에서는 -1로 두어 트리거 input이 포커스를 유지(검색 입력 가능).
            // 비-searchable에선 0으로 패널 안에 포커스를 넣는다. 시작 옵션으로 옮기는 것은 useListNavigation이다.
            initialFocus={searchable ? -1 : 0}
            returnFocus={returnFocus.target}
          >
            <div
              {...slot("select-panel", { side: sideOf(context.placement) })}
              ref={setPanel}
              style={floatingStyles}
              // 닫히는 패널은 여는 칸과 이어진 목록이 아니다.
              {...(isOpen ? { id: listboxId, ...getFloatingProps() } : { "aria-hidden": true })}
              // flex flex-col — 화면이 낮아 패널이 줄면 안쪽 스크롤 영역도 함께 줄인다. 없으면 시작 옵션으로 스크롤할 때
              // overflow-hidden인 패널이 대신 밀려 위쪽 옵션에 마우스로 닿을 수 없다.
              className={cn(
                "z-floating flex w-max flex-col overflow-hidden rounded-surface border border-border-subtle bg-bg-surface shadow-overlay",
                panelClassName,
              )}
            >
              {/* searchable 모드는 트리거 input이 검색 역할을 하므로 패널 안 별도 검색창 없음. */}
              {keepContent(() => (
                <div
                  {...slot("select-list")}
                  ref={setOptionsList}
                  className="ui-scrollbar relative max-h-72 overflow-y-auto py-1"
                >
                  {filteredOptions.length === 0 ? (
                    <div className="px-3 py-4 text-center text-sm text-fg-subtle">
                      {isSearchLoading ? messages.searching : messages.noOptions}
                    </div>
                  ) : (
                    filteredOptions.map((option, index) => {
                      const isSelected = String(option.value) === value;
                      const isActive = activeIndex === index;
                      const action = option.action;
                      const runnable = hasRunnableAction(option);
                      const actionHintId = `${optionId(index)}-action`;
                      return (
                        <div
                          key={String(option.value)}
                          {...slot("select-option", { active: isActive, selected: isSelected, disabled: option.disabled })}
                          id={optionId(index)}
                          ref={(node) => {
                            listRef.current[index] = node;
                          }}
                          role="option"
                          aria-selected={isSelected}
                          aria-disabled={option.disabled || undefined}
                          aria-describedby={action ? actionHintId : undefined}
                          aria-keyshortcuts={runnable ? "Shift+Enter" : undefined}
                          tabIndex={isActive ? 0 : -1}
                          {...getItemProps({
                            onClick: () => {
                              if (option.disabled) return;
                              handleSelect(String(option.value));
                            },
                            onKeyDown: (e) => {
                              if (runActionByKey(e, option)) return;
                              if (option.disabled) return;
                              if (e.key === "Enter" || e.key === " ") {
                                e.preventDefault();
                                handleSelect(String(option.value));
                              }
                            },
                          })}
                          className={cn(
                            "flex cursor-pointer items-start gap-3 px-3 py-2 text-sm transition-colors",
                            option.disabled
                              ? cn(
                                  "cursor-not-allowed text-fg-disabled",
                                  // 액션이 있는 비활성 옵션은 키보드로 도달하므로 활성 표시가 필요하다.
                                  // 액션 실행 후 status로 바뀐 옵션도(권장 흐름) 활성이 남아 있는 동안 표시를 유지한다.
                                  isActive &&
                                    (runnable || hasStatus(option)) &&
                                    "bg-bg-subtle",
                                )
                              : isSelected
                                ? cn(
                                    "font-medium text-primary-fg",
                                    isActive
                                      ? "bg-primary-subtle"
                                      : "bg-primary-subtle/60 hover:bg-primary-subtle/80",
                                  )
                                : isActive
                                  ? "bg-bg-subtle text-fg-default"
                                  : "text-fg-default hover:bg-bg-subtle",
                          )}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="truncate">{option.label}</div>
                            {option.description && (
                              <div className="mt-0.5 truncate text-xs text-fg-subtle">
                                {option.description}
                              </div>
                            )}
                          </div>
                          {option.trailing && (
                            <span className="shrink-0 text-xs text-fg-subtle">
                              {option.trailing}
                            </span>
                          )}
                          {hasStatus(option) && (
                            <span className="shrink-0 text-xs text-fg-subtle">
                              {option.status}
                            </span>
                          )}
                          {action && (
                            <>
                              {/* 보조기술용 설명 — hidden이라 옵션 이름에는 섞이지 않고 aria-describedby로만 읽힌다. */}
                              <span id={actionHintId} hidden>
                                {action.disabled
                                  ? messages.actionUnavailable(action.label)
                                  : `${action.label}: Shift+Enter`}
                              </span>
                              {/* 시각 키보드 사용자용 단축키 힌트 — 활성 행에만. 보조기술은 위 설명으로 듣는다. */}
                              {isActive && runnable && (
                                <span
                                  aria-hidden
                                  data-select-option-action-hint=""
                                  className="shrink-0 text-xs text-fg-subtle"
                                >
                                  ⇧↵
                                </span>
                              )}
                              {/* 포인터 전용 버튼. 포커스를 받을 수 없는 span + aria-hidden — option 안에 포커스 가능한 요소를
                                  두면 nested-interactive가 되므로 button/tabIndex를 쓰지 않는다. 키보드·보조기술은 위 설명과 단축키로 접근한다.
                                  mousedown 기본 동작을 막아 포커스가 옵션/검색 입력에 남고, click 전파를 막아 선택·닫힘을 차단한다. */}
                              <span
                                aria-hidden
                                title={action.label}
                                data-select-option-action=""
                                data-disabled={action.disabled || undefined}
                                onMouseDown={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                }}
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (!action.disabled) action.onAction();
                                }}
                                className={cn(
                                  "-my-0.5 flex size-6 shrink-0 items-center justify-center rounded-control-mini transition-colors [&_svg]:size-4",
                                  action.disabled
                                    ? "cursor-not-allowed text-fg-disabled"
                                    : "cursor-pointer text-fg-muted hover:bg-bg-muted hover:text-fg-default",
                                )}
                              >
                                {action.icon}
                              </span>
                            </>
                          )}
                        </div>
                      );
                    })
                  )}
                  {/* 무한스크롤 sentinel — onLoadMore가 있고 hasMore=true일 때만 노출.
                      IntersectionObserver가 가시성 감지 시 onLoadMore 호출. */}
                  {onLoadMore && hasMore && (
                    <div
                      ref={setLoadMoreNode}
                      aria-hidden
                      className="flex items-center justify-center px-3 py-3 text-fg-subtle"
                    >
                      {isSearchLoading && <LoadingDots />}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
      {help && (
        <div {...slot("select-help")} id={helpId} className={getInputHelpClasses(hasError)}>
          {help}
        </div>
      )}
    </div>
  );
});
