import {
  createElement,
  forwardRef,
  type ComponentPropsWithoutRef,
  type MouseEventHandler,
  type ReactNode,
} from "react";

import { slot } from "@/components/_shared/slot";
import { renderDefaultLink } from "@/components/_shared/default-link";
import type { RenderLink } from "@/components/_shared/render-link";
import { cn } from "@/lib/utils";
import type { CustomVariant } from "@/theme";

interface CardBaseProps extends Omit<ComponentPropsWithoutRef<"div">, "title" | "onClick"> {
  /** @default "outlined" */
  variant?: "outlined" | "elevated" | "filled" | CustomVariant<"card">;
  /** 안쪽 여백. 표나 목록을 꽉 채우려면 none. @default "medium" */
  padding?: "none" | "small" | "medium" | "large";
  /** 제목 아래 보조 설명. */
  description?: ReactNode;
  /** 제목 오른쪽 동작. `IconButton`이나 `Menu`. */
  headerAction?: ReactNode;
  /** 여백 없이 맨 위에 붙는 이미지 등. */
  media?: ReactNode;
  /** 아래쪽 영역. */
  footer?: ReactNode;
  /** 제목 요소. 문서 구조에 맞춘다. @default "h3" */
  titleAs?: "h2" | "h3" | "h4" | "div";
  /** 고른 카드임을 테두리로 보인다. @default false */
  isSelected?: boolean;
  /** `href` 카드를 라우터 링크로 그린다. */
  renderLink?: RenderLink;
}

export type CardProps = CardBaseProps &
  (
    | { title?: ReactNode; href?: undefined; onClick?: undefined }
    | {
        /** 누를 수 있는 카드는 제목이 링크나 버튼의 이름이 되므로 필수다. */
        title: ReactNode;
        /** 카드 전체를 링크로 만든다. */
        href: string;
        onClick?: MouseEventHandler<HTMLAnchorElement>;
      }
    | { title: ReactNode; href?: undefined; onClick: MouseEventHandler<HTMLButtonElement> }
  );

const VARIANT_CLASS = {
  outlined: "border border-border-subtle bg-bg-surface",
  elevated: "bg-bg-surface shadow-surface",
  filled: "bg-bg-faint",
};
const PADDING_CLASS = { none: "", small: "p-3", medium: "p-4", large: "p-6" };
const SECTION_GAP_CLASS = { none: "", small: "mt-2", medium: "mt-3", large: "mt-4" };

// 카드 전체를 눌러도 제목의 링크·버튼이 눌리게 덮는 면. 카드 안의 다른 조작 요소는 그 위로 올린다.
const STRETCHED_CLASS =
  "cursor-pointer text-left text-inherit outline-none after:absolute after:inset-0 after:rounded-surface focus-visible:after:ring-button focus-visible:after:ring-focus-primary";

/**
 * 한 가지 대상의 내용을 묶는 상자.
 *
 * - `href`나 `onClick`을 주면 카드 전체를 누를 수 있다. 실제 링크·버튼은 제목이라 스크린리더에는 제목만 읽히고,
 *   `headerAction`·`footer`의 버튼은 따로 눌린다. 본문에 둔 버튼은 `className="relative z-1"`로 올린다.
 * - 표는 `TableCard`를 쓴다.
 *
 * @example
 * ```tsx
 * <Card title="이번 달 매출" headerAction={<IconButton aria-label="새로고침"><RefreshCw /></IconButton>}>…</Card>
 * <Card title="프로젝트 A" href="/projects/a" description="3일 전 수정" />
 * ```
 */
export const Card = forwardRef<HTMLDivElement, CardProps>(
  (
    {
      variant = "outlined",
      padding = "medium",
      title,
      description,
      headerAction,
      media,
      footer,
      titleAs = "h3",
      isSelected = false,
      renderLink = renderDefaultLink,
      href,
      onClick,
      className,
      children,
      ...props
    },
    ref,
  ) => {
    const isInteractive = href !== undefined || onClick !== undefined;
    const hasHeader = Boolean(title || description || headerAction);
    // 여백이 없는 카드도 머리글과 바닥글은 읽을 수 있게 여백을 둔다.
    const sectionPadding = padding === "none" ? "p-4" : "";

    let titleContent = title;
    if (href !== undefined) {
      titleContent = renderLink({
        href,
        className: STRETCHED_CLASS,
        children: title,
        onClick: onClick as MouseEventHandler<HTMLAnchorElement> | undefined,
      });
    } else if (onClick) {
      titleContent = (
        <button type="button" onClick={onClick as MouseEventHandler<HTMLButtonElement>} className={STRETCHED_CLASS}>
          {title}
        </button>
      );
    }

    return (
      <div
        {...slot("card", { variant, padding, interactive: isInteractive, selected: isSelected })}
        {...props}
        ref={ref}
        className={cn(
          "relative flex min-w-0 flex-col rounded-surface text-fg-default",
          VARIANT_CLASS[variant] ?? VARIANT_CLASS.outlined,
          isInteractive && "transition-colors hover:bg-bg-subtle",
          isSelected && "ring-2 ring-primary-indicator",
          className,
        )}
      >
        {media && <div {...slot("card-media")} className="overflow-hidden rounded-t-[inherit] [&>img]:block [&>img]:w-full">{media}</div>}
        <div className={cn("flex min-w-0 flex-1 flex-col", PADDING_CLASS[padding])}>
          {hasHeader && (
            <div {...slot("card-header")} className={cn("flex items-start justify-between gap-3", sectionPadding)}>
              <div className="min-w-0">
                {title && createElement(titleAs, { ...slot("card-title", { padding, top: !media }), className: "text-base font-semibold wrap-break-word" }, titleContent)}
                {description && <div {...slot("card-description")} className="mt-0.5 text-sm text-fg-muted">{description}</div>}
              </div>
              {headerAction && <div className="relative z-1 flex shrink-0 items-center gap-1">{headerAction}</div>}
            </div>
          )}
          {children != null && (
            <div {...slot("card-body")} className={cn("min-w-0 flex-1", hasHeader && SECTION_GAP_CLASS[padding])}>{children}</div>
          )}
          {footer && (
            <div
              {...slot("card-footer")}
              className={cn(
                "relative z-1 flex flex-wrap items-center gap-2 self-start",
                sectionPadding,
                (hasHeader || children != null) && SECTION_GAP_CLASS[padding],
              )}
            >
              {footer}
            </div>
          )}
        </div>
      </div>
    );
  },
);

Card.displayName = "Card";
