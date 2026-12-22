import { createElement, forwardRef, type ComponentPropsWithoutRef } from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";

export type TextColor =
  | "default"
  | "muted"
  | "subtle"
  | "accent"
  | "success"
  | "warning"
  | "error"
  | "inherit";

const COLOR_CLASS: Record<TextColor, string> = {
  default: "text-fg-default",
  muted: "text-fg-muted",
  subtle: "text-fg-subtle",
  accent: "text-fg-accent",
  success: "text-success-fg",
  warning: "text-warning-fg",
  error: "text-error-fg",
  inherit: "text-inherit",
};
const ALIGN_CLASS = { start: "text-start", center: "text-center", end: "text-end" };
const CLAMP_CLASS = { 1: "truncate", 2: "line-clamp-2", 3: "line-clamp-3", 4: "line-clamp-4" };

interface TypographyProps {
  /** @default "default" */
  color?: TextColor;
  /** @default 상속 */
  align?: "start" | "center" | "end";
  /** 이 줄 수를 넘으면 말줄임한다. */
  maxLines?: 1 | 2 | 3 | 4;
}

export interface TextProps extends Omit<ComponentPropsWithoutRef<"p">, "color">, TypographyProps {
  /** 문단은 p, 문장 안은 span, 라벨은 label. @default "p" */
  as?: "p" | "span" | "div" | "label" | "strong" | "em" | "small" | "time" | "figcaption";
  /** mini 12px, small 14px, medium 16px, large 18px. @default "medium" */
  size?: "mini" | "small" | "medium" | "large";
  /** @default "regular" */
  weight?: "regular" | "medium" | "semibold" | "bold";
  /** 숫자의 폭을 맞춘다. 세로로 늘어놓은 금액·시각에 쓴다. @default false */
  hasTabularNumbers?: boolean;
  /** `as="label"`일 때 연결할 입력의 id. */
  htmlFor?: string;
  /** `as="time"`일 때 기계가 읽는 시각. */
  dateTime?: string;
}

const SIZE_CLASS = { mini: "text-xs", small: "text-sm", medium: "text-base", large: "text-lg" };
const WEIGHT_CLASS = { regular: "font-normal", medium: "font-medium", semibold: "font-semibold", bold: "font-bold" };

/**
 * 본문 글자. 크기와 색을 토큰 안에서만 고른다. 제목은 `Heading`을 쓴다.
 *
 * @example
 * ```tsx
 * <Text size="small" color="muted" maxLines={2}>{product.summary}</Text>
 * ```
 */
export const Text = forwardRef<HTMLParagraphElement, TextProps>(
  (
    { as = "p", size = "medium", weight = "regular", color = "default", align, maxLines, hasTabularNumbers = false, className, ...props },
    ref,
  ) =>
    createElement(as, {
      ...slot("text", { size, color, weight }),
      ...props,
      ref,
      className: cn(
        SIZE_CLASS[size],
        WEIGHT_CLASS[weight],
        COLOR_CLASS[color],
        align && ALIGN_CLASS[align],
        maxLines && CLAMP_CLASS[maxLines],
        // 인라인 요소는 폭이 없어 말줄임이 걸리지 않는다.
        maxLines && "max-w-full",
        maxLines === 1 && "block",
        hasTabularNumbers && "tabular-nums",
        className,
      ),
    }),
);

Text.displayName = "Text";

export type HeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;
export type HeadingSize = "mini" | "small" | "medium" | "large" | "xlarge";

export interface HeadingProps extends Omit<ComponentPropsWithoutRef<"h2">, "color">, TypographyProps {
  /** 문서 구조상의 단계(h1~h6). 보이는 크기와 별개다. */
  level: HeadingLevel;
  /** mini 16px, small 18px, medium 20px, large 24px, xlarge 30px. @default level이 정한다(1은 xlarge, 5 이상은 mini) */
  size?: HeadingSize;
}

const HEADING_SIZE_CLASS: Record<HeadingSize, string> = {
  mini: "text-base",
  small: "text-lg",
  medium: "text-xl",
  large: "text-2xl",
  xlarge: "text-3xl",
};
const DEFAULT_HEADING_SIZE: Record<HeadingLevel, HeadingSize> = {
  1: "xlarge",
  2: "large",
  3: "medium",
  4: "small",
  5: "mini",
  6: "mini",
};

/**
 * 제목. 크기가 마음에 들지 않는다고 level을 건너뛰지 말고 `size`를 바꾼다.
 *
 * @example
 * ```tsx
 * <Heading level={1} size="medium">주문 관리</Heading>
 * ```
 */
export const Heading = forwardRef<HTMLHeadingElement, HeadingProps>(
  ({ level, size, color = "default", align, maxLines, className, ...props }, ref) =>
    createElement(`h${level}`, {
      ...slot("heading", { size: size ?? DEFAULT_HEADING_SIZE[level], color, level: `${level}` }),
      ...props,
      ref,
      className: cn(
        "font-display font-semibold wrap-break-word",
        HEADING_SIZE_CLASS[size ?? DEFAULT_HEADING_SIZE[level]],
        COLOR_CLASS[color],
        align && ALIGN_CLASS[align],
        maxLines && CLAMP_CLASS[maxLines],
        className,
      ),
    }),
);

Heading.displayName = "Heading";
