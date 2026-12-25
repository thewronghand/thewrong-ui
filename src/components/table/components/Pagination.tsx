import {
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
} from "@/components/_shared/icons";
import {
  type ButtonHTMLAttributes,
  type ComponentPropsWithoutRef,
  type ReactNode,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

/**
 * 페이지네이션 Props
 */
export interface PaginationProps extends Omit<
  ComponentPropsWithoutRef<"div">,
  "children"
> {
  /** 현재 페이지 (1-base) */
  currentPage: number;
  /** 전체 페이지 수 */
  totalPages: number;
  /** 페이지 변경 핸들러 */
  onPageChange: (page: number) => void;
  /** 이전 페이지 존재 여부 (false면 이전/처음 비활성) */
  hasPreviousPage?: boolean;
  /** 다음 페이지 존재 여부 (false면 다음/끝 비활성) */
  hasNextPage?: boolean;
  /** 페이지 번호 버튼 최대 표시 개수 (넓은 화면 기준). 컨테이너 폭에 따라 자동 축소. */
  maxPageButtons?: number;
  /** 테스트 ID */
  "data-testid"?: string;
}

const STEP_OPTIONS = [9, 7, 5, 3, 1];
const ELLIPSIS_PADDING_PX = 8; // COMPACT_ELLIPSIS의 px-1
const COMPACT_ELLIPSIS =
  "px-0.5 text-xs text-fg-subtle font-mono @min-[640px]/pagebar:px-1 @min-[640px]/pagebar:text-sm";

const PAGE_BUTTON_BASE =
  "inline-flex h-7 min-w-6 items-center justify-center rounded-control-mini px-1.5 font-mono text-xs tabular-nums transition-colors @min-[640px]/pagebar:h-8 @min-[640px]/pagebar:min-w-7 @min-[640px]/pagebar:px-2 @min-[640px]/pagebar:text-sm";
const PAGE_BUTTON_INACTIVE =
  "text-fg-disabled hover:bg-bg-subtle hover:text-fg-default";
const PAGE_BUTTON_ACTIVE =
  "font-bold text-fg-default";
const PAGE_BUTTON_FOCUS =
  "outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-indicator";
const PAGE_BUTTON_DISABLED =
  "disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-fg-subtle";

interface PageButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  children: ReactNode;
}

/** 페이지네이션 전용 미니멀 버튼 — 텍스트만, 호버 시 회색 배경, 인셋 포커스 ring. */
function PageButton({
  active = false,
  className = "",
  children,
  ...props
}: PageButtonProps) {
  return (
    <button
      {...slot("pagination-button", { current: active })}
      type="button"
      aria-current={active ? "page" : undefined}
      className={cn(
        PAGE_BUTTON_BASE,
        active ? PAGE_BUTTON_ACTIVE : PAGE_BUTTON_INACTIVE,
        PAGE_BUTTON_FOCUS,
        PAGE_BUTTON_DISABLED,
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
}

/** currentPage 기준 sliding window. */
function getVisiblePages(
  currentPage: number,
  totalPages: number,
  maxPages: number,
): number[] {
  const half = Math.floor(maxPages / 2);
  let start = Math.max(1, currentPage - half);
  const end = Math.min(totalPages, start + maxPages - 1);
  if (end - start < maxPages - 1) {
    start = Math.max(1, end - maxPages + 1);
  }
  const pages: number[] = [];
  for (let i = start; i <= end; i++) pages.push(i);
  return pages;
}

/** 버튼 한 줄의 폭을 셈하는 데 쓰는 값. 테마가 글꼴과 여백을 바꾸므로 그려진 버튼에서 잰다. */
interface ButtonMetrics {
  /** 처음·이전·다음·끝 버튼 하나의 폭 */
  arrow: number;
  /** 숫자 한 자리의 폭 */
  digit: number;
  /** 번호 버튼에서 숫자를 뺀 좌우 여백과 테두리 */
  padding: number;
  minWidth: number;
  gap: number;
}

function readMetrics(row: HTMLElement): ButtonMetrics | undefined {
  const current = row.querySelector<HTMLElement>("[aria-current=page]");
  if (!current?.textContent || !row.firstElementChild) return undefined;
  const text = document.createRange();
  text.selectNodeContents(current);
  const style = getComputedStyle(current);
  const px = (value: string) => Number.parseFloat(value) || 0;
  return {
    arrow: row.firstElementChild.getBoundingClientRect().width,
    digit: text.getBoundingClientRect().width / current.textContent.length,
    padding: px(style.paddingLeft) + px(style.paddingRight) + px(style.borderLeftWidth) + px(style.borderRightWidth),
    minWidth: px(style.minWidth),
    gap: px(getComputedStyle(row).columnGap),
  };
}

/** 가운데 번호가 `pages`일 때 양 끝 번호와 줄임표, 화살표까지 더한 한 줄의 폭. */
function estimateRowWidth(pages: number[], totalPages: number, metrics: ButtonMetrics): number {
  const { arrow, digit, padding, minWidth, gap } = metrics;
  const first = pages[0];
  const last = pages[pages.length - 1];
  const numbers = [...(first > 1 ? [1] : []), ...pages, ...(last < totalPages ? [totalPages] : [])];
  const ellipses = (first > 2 ? 1 : 0) + (last < totalPages - 1 ? 1 : 0);
  const buttons = numbers.reduce((sum, page) => sum + Math.max(minWidth, padding + String(page).length * digit), 0);
  return arrow * 4 + buttons + ellipses * (digit + ELLIPSIS_PADDING_PX) + gap * (3 + numbers.length + ellipses);
}

/** 들어가는 것 중 가장 많은 번호 개수를 고른다. 단계: 9 → 7 → 5 → 3 → 1(현재 페이지만). */
function pickStep(available: number, currentPage: number, totalPages: number, maxStep: number, metrics: ButtonMetrics): number {
  const fits = (step: number) => estimateRowWidth(getVisiblePages(currentPage, totalPages, step), totalPages, metrics) <= available;
  return STEP_OPTIONS.find((step) => step <= maxStep && fits(step)) ?? 1;
}

/** 같은 줄에 나란히 놓인 형제(페이지 입력 등)가 차지하는 폭. 위아래로 놓인 형제는 세지 않는다. */
function measureSameRowSiblings(element: HTMLElement, parent: HTMLElement): number {
  const row = element.getBoundingClientRect();
  const gap = Number.parseFloat(getComputedStyle(parent).columnGap) || 0;
  let taken = 0;
  for (const sibling of parent.children) {
    if (sibling === element) continue;
    const box = sibling.getBoundingClientRect();
    if (box.width > 0 && box.top < row.bottom && box.bottom > row.top) taken += box.width + gap;
  }
  return taken;
}

interface PageButtonsProps {
  currentPage: number;
  totalPages: number;
  pages: number[];
  onPageChange: (page: number) => void;
  testId: string | undefined;
}

/**
 * 페이지 번호 + 양 끝(첫/마지막) + ellipsis 한 묶음.
 */
function PageButtonGroup({
  currentPage,
  totalPages,
  pages,
  onPageChange,
  testId,
}: PageButtonsProps) {
  if (pages.length === 0) return null;
  const showFirstPage = pages[0] > 1;
  const showLastPage = pages[pages.length - 1] < totalPages;

  return (
    <>
      {showFirstPage && (
        <>
          <PageButton
            active={currentPage === 1}
            onClick={() => onPageChange(1)}
            data-testid={testId ? `${testId}-page-1` : undefined}
          >
            1
          </PageButton>
          {pages[0] > 2 && <span className={COMPACT_ELLIPSIS}>…</span>}
        </>
      )}

      {pages.map((page) => (
        <PageButton
          key={page}
          active={currentPage === page}
          onClick={() => onPageChange(page)}
          data-testid={testId ? `${testId}-page-${page}` : undefined}
        >
          {page}
        </PageButton>
      ))}

      {showLastPage && (
        <>
          {pages[pages.length - 1] < totalPages - 1 && (
            <span className={COMPACT_ELLIPSIS}>…</span>
          )}
          <PageButton
            active={currentPage === totalPages}
            onClick={() => onPageChange(totalPages)}
            data-testid={testId ? `${testId}-page-${totalPages}` : undefined}
          >
            {totalPages}
          </PageButton>
        </>
      )}
    </>
  );
}

/**
 * Pagination 컴포넌트.
 *
 * 컨테이너 폭 + 페이지 자릿수에 반응해 표시할 페이지 버튼 개수를 동적으로 결정.
 * - 기본 후보: 9 → 7 → 5 → 3 → 1.
 * - 가용 폭에서 가장 큰 후보를 선택.
 * - 첫/이전/다음/끝 버튼은 항상 표시(가운데 페이지 윈도우만 축소).
 *
 * @example
 * ```tsx
 * <Pagination
 *   currentPage={1}
 *   totalPages={10}
 *   onPageChange={setPage}
 * />
 * ```
 */
export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  hasPreviousPage,
  hasNextPage,
  maxPageButtons = 9,
  className = "",
  "data-testid": testId,
  ...restProps
}: PaginationProps) {
  const messages = useMessages();
  const containerRef = useRef<HTMLDivElement>(null);
  const [step, setStep] = useState<number>(maxPageButtons);

  useLayoutEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    // 자기 자신은 콘텐츠 폭을 따라 늘어나(auto) 측정값이 항상 9개 들어간 폭이 되어 의미가 없다.
    // 부모(가용 폭의 진실 원천)를 측정 — flex/grid 자식이라 부모 폭이 자식의 max 가용 폭.
    const parent = el.parentElement;
    if (!parent) return;
    const recalc = () => {
      const metrics = readMetrics(el);
      if (!metrics) return;
      const { paddingLeft, paddingRight } = getComputedStyle(parent);
      const width = parent.clientWidth - Number.parseFloat(paddingLeft) - Number.parseFloat(paddingRight);
      const next = pickStep(width - measureSameRowSiblings(el, parent), currentPage, totalPages, maxPageButtons, metrics);
      setStep((prev) => (prev === next ? prev : next));
    };
    recalc();
    const ro = new ResizeObserver(recalc);
    ro.observe(parent);
    // 옆의 키보드 안내가 펼쳐지거나 글꼴이 늦게 와서 폭이 변해도 다시 잰다.
    for (const child of parent.children) ro.observe(child);
    return () => ro.disconnect();
  }, [currentPage, totalPages, maxPageButtons]);

  if (totalPages < 1) return null;

  if (totalPages === 1) {
    return (
      <div
        {...slot("pagination")}
        ref={containerRef}
        className={cn("flex items-center justify-center gap-1 sm:gap-2", className)}
        data-testid={testId}
        {...restProps}
      >
        <PageButton
          active
          disabled
          data-testid={testId ? `${testId}-page-1` : undefined}
        >
          1
        </PageButton>
      </div>
    );
  }

  const pages = getVisiblePages(currentPage, totalPages, step);

  return (
    <div
      {...slot("pagination")}
      ref={containerRef}
      className={cn("flex items-center justify-center gap-1 sm:gap-2", className)}
      data-testid={testId}
      {...restProps}
    >
      {/* 첫 페이지로 */}
      <PageButton
        disabled={currentPage === 1}
        onClick={() => onPageChange(1)}
        data-testid={testId ? `${testId}-first` : undefined}
        aria-label={messages.firstPage}
      >
        <ChevronsLeft className="h-3.5 w-3.5" aria-hidden="true" />
      </PageButton>

      {/* 이전 페이지 — hasPreviousPage가 미지정(undefined)이면 currentPage===1만으로 판정. */}
      <PageButton
        disabled={hasPreviousPage === false || currentPage === 1}
        onClick={() => onPageChange(currentPage - 1)}
        data-testid={testId ? `${testId}-prev` : undefined}
        aria-label={messages.previousPage}
      >
        <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
      </PageButton>

      <PageButtonGroup
        currentPage={currentPage}
        totalPages={totalPages}
        pages={pages}
        onPageChange={onPageChange}
        testId={testId}
      />

      {/* 다음 페이지 — hasNextPage가 미지정(undefined)이면 currentPage===totalPages만으로 판정. */}
      <PageButton
        disabled={hasNextPage === false || currentPage === totalPages}
        onClick={() => onPageChange(currentPage + 1)}
        data-testid={testId ? `${testId}-next` : undefined}
        aria-label={messages.nextPage}
      >
        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
      </PageButton>

      {/* 마지막 페이지로 */}
      <PageButton
        disabled={currentPage === totalPages}
        onClick={() => onPageChange(totalPages)}
        data-testid={testId ? `${testId}-last` : undefined}
        aria-label={messages.lastPage}
      >
        <ChevronsRight className="h-3.5 w-3.5" aria-hidden="true" />
      </PageButton>
    </div>
  );
}
