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
  ellipsis: number;
  gap: number;
}

/**
 * `element`를 줄 안에 잠깐 넣었을 때의 폭. 번호가 많아 이미 눌린 줄에서도 눌리지 않은 폭을 잰다.
 * 여는 중인 `Modal`처럼 줄이거나 늘려 그린 자리에서도 같은 값이 나오게 레이아웃의 폭을 읽는다.
 */
function measureInRow(row: HTMLElement, element: HTMLElement): number {
  element.style.cssText = "flex-shrink:0;box-sizing:border-box";
  row.append(element);
  const width = Number.parseFloat(getComputedStyle(element).width) || 0;
  element.remove();
  return width;
}

function readMetrics(row: HTMLElement): ButtonMetrics | undefined {
  const current = row.querySelector<HTMLElement>("[aria-current=page]");
  if (!current || !row.firstElementChild) return undefined;
  const px = (value: string) => Number.parseFloat(value) || 0;
  const button = current.cloneNode() as HTMLElement;
  button.textContent = "00000000";
  const wide = measureInRow(row, button);
  button.textContent = "0000";
  const digit = (wide - measureInRow(row, button)) / 4;
  // 지금 줄임표가 없어도 번호를 줄이면 생기므로 늘 잰다.
  const ellipsis = document.createElement("span");
  ellipsis.className = COMPACT_ELLIPSIS;
  ellipsis.textContent = "…";
  return {
    arrow: measureInRow(row, row.firstElementChild.cloneNode(true) as HTMLElement),
    digit,
    padding: wide - digit * 8,
    minWidth: px(getComputedStyle(current).minWidth),
    ellipsis: measureInRow(row, ellipsis),
    gap: px(getComputedStyle(row).columnGap),
  };
}

/** 가운데 번호가 `pages`일 때 양 끝 번호와 줄임표, 화살표까지 더한 한 줄의 폭. */
function estimateRowWidth(pages: number[], totalPages: number, metrics: ButtonMetrics): number {
  const { arrow, digit, padding, minWidth, ellipsis, gap } = metrics;
  const first = pages[0];
  const last = pages[pages.length - 1];
  const numbers = [...(first > 1 ? [1] : []), ...pages, ...(last < totalPages ? [totalPages] : [])];
  const ellipses = (first > 2 ? 1 : 0) + (last < totalPages - 1 ? 1 : 0);
  const buttons = numbers.reduce((sum, page) => sum + Math.max(minWidth, padding + String(page).length * digit), 0);
  return arrow * 4 + buttons + ellipses * ellipsis + gap * (3 + numbers.length + ellipses);
}

/** 들어가는 것 중 가장 많은 번호 개수를 고른다. 단계: 9 → 7 → 5 → 3 → 1(현재 페이지만). */
function pickStep(available: number, currentPage: number, totalPages: number, maxStep: number, metrics: ButtonMetrics): number {
  const fits = (step: number) => estimateRowWidth(getVisiblePages(currentPage, totalPages, step), totalPages, metrics) <= available;
  return STEP_OPTIONS.find((step) => step <= maxStep && fits(step)) ?? 1;
}

/**
 * 이 줄이 `wanted`만큼 원할 때 실제로 받는 폭.
 *
 * 지금 줄의 폭을 재면, 내용에 맞춰지는 부모는 번호를 줄인 만큼 함께 줄어 번호가 하나만 남는다.
 * 그래서 번호 대신 "`wanted`까지 원하지만 얼마든지 줄어드는" 칸을 잠깐 넣고, 부모와 형제에 맞춰
 * 브라우저가 나눠 준 폭을 읽은 뒤 되돌린다. 그 사이에는 화면이 그려지지 않는다.
 */
function measureAvailableWidth(row: HTMLElement, wanted: number): number {
  const children = [...row.children] as HTMLElement[];
  const saved = children.map((child) => child.style.position);
  const probe = document.createElement("span");
  // 높이를 그대로 두어야 문서가 짧아져 스크롤이 움직이는 일이 없다.
  probe.style.cssText = `display:grid;flex:1 1 auto;min-width:0;height:${getComputedStyle(row).height};grid-template-columns:minmax(0,${Math.ceil(wanted)}px)`;
  for (const child of children) child.style.position = "absolute";
  row.append(probe);
  const width = Number.parseFloat(getComputedStyle(probe).width) || 0;
  probe.remove();
  children.forEach((child, index) => { child.style.position = saved[index]; });
  return width;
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
    const parent = el.parentElement;
    if (!parent) return;
    const recalc = () => {
      const metrics = readMetrics(el);
      if (!metrics) return;
      const widest = estimateRowWidth(getVisiblePages(currentPage, totalPages, maxPageButtons), totalPages, metrics);
      const next = pickStep(measureAvailableWidth(el, widest), currentPage, totalPages, maxPageButtons, metrics);
      setStep((prev) => (prev === next ? prev : next));
    };
    recalc();
    // 관찰하는 도중에 번호를 바꾸면 이미 알린 조상의 높이까지 변해 브라우저가 "ResizeObserver loop" 오류를 낸다.
    let frame = 0;
    const ro = new ResizeObserver(() => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(recalc);
    });
    // 내용에 맞춰지는 부모는 바깥이 넓어져도 폭이 그대로라 조상까지 지켜본다.
    for (let node: HTMLElement | null = parent; node; node = node.parentElement) ro.observe(node);
    // 옆의 키보드 안내가 펼쳐지거나 글꼴이 늦게 와서 폭이 변해도 다시 잰다.
    for (const child of parent.children) ro.observe(child);
    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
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
