import { Star } from "@/components/_shared/icons";
import { forwardRef, useId, useState, type ComponentPropsWithoutRef, type CSSProperties, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { useControllable } from "@/components/_shared/use-controllable";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

export interface RatingProps extends Omit<ComponentPropsWithoutRef<"div">, "defaultValue" | "children"> {
  /** 점수(제어). 0은 고르지 않음. 읽기 전용에서는 소수도 보인다. */
  value?: number;
  /** @default 0 */
  defaultValue?: number;
  onValueChange?: (value: number) => void;
  /** @default 5 */
  max?: number;
  /** 보이기만 한다. @default false */
  readOnly?: boolean;
  /** @default false */
  disabled?: boolean;
  /** @default "medium" */
  size?: "small" | "medium" | "large";
  /** 폼 제출용 이름. */
  name?: string;
  /** 별 대신 쓸 아이콘. 채운 모양은 fill로 만든다. */
  icon?: ReactNode;
}

const SIZE_CLASS = { small: "[&_svg]:size-4", medium: "[&_svg]:size-6", large: "[&_svg]:size-8" };

/**
 * 별점. 입력은 1점 단위이고, 읽기 전용은 평균 점수(4.3)를 비율대로 채워 보인다.
 *
 * - 입력일 때는 `aria-label`로 무엇의 점수인지 알린다. 키보드는 라디오처럼 화살표로 바꾼다.
 *
 * @example
 * ```tsx
 * <Rating aria-label="배송 만족도" value={score} onValueChange={setScore} />
 * <Rating readOnly value={4.3} />
 * ```
 */
export const Rating = forwardRef<HTMLDivElement, RatingProps>(
  (
    { value, defaultValue = 0, onValueChange, max = 5, readOnly = false, disabled = false, size = "medium", name, icon, className, style, ...props },
    ref,
  ) => {
    const messages = useMessages();
    const [score, setScore] = useControllable(value, defaultValue, onValueChange);
    const [hovered, setHovered] = useState<number | null>(null);
    const generatedName = useId();
    const glyph = icon ?? <Star />;
    const shown = hovered ?? score;

    const renderStar = (position: number) => {
      const ratio = Math.min(1, Math.max(0, shown - (position - 1)));
      return (
        <span {...slot("rating-star")} aria-hidden="true" className="relative flex" style={{ "--rating-index": position - 1 } as CSSProperties}>
          <span className="flex text-border-default">{glyph}</span>
          <span
            {...slot("rating-star-fill")}
            className={cn("absolute inset-0 overflow-hidden", disabled ? "text-icon-disabled" : "text-warning")}
            style={{ width: `${ratio * 100}%` }}
          >
            <span className="flex w-max [&_svg]:fill-current">{glyph}</span>
          </span>
        </span>
      );
    };
    const positions = Array.from({ length: max }, (_, index) => index + 1);
    const rootClass = cn("inline-flex items-center", SIZE_CLASS[size], className);
    const rootStyle = { ...style, "--rating-value": shown } as CSSProperties;

    if (readOnly) {
      return (
        <div {...slot("rating", { size, readonly: true, disabled })} role="img" aria-label={messages.rating(score, max)} {...props} ref={ref} className={cn(rootClass, "gap-0.5")} style={rootStyle}>
          {positions.map((position) => <span key={position}>{renderStar(position)}</span>)}
          {name && <input type="hidden" name={name} value={score} />}
        </div>
      );
    }

    return (
      <div {...slot("rating", { size, readonly: false, disabled })} role="radiogroup" {...props} ref={ref} onPointerLeave={() => setHovered(null)} className={rootClass} style={rootStyle}>
        {positions.map((position) => (
          <label
            key={position}
            onPointerEnter={(event) => {
              // 터치는 떠나는 이벤트가 늦어 미리보기가 남는다.
              if (event.pointerType === "mouse" && !disabled) setHovered(position);
            }}
            className={cn(
              "relative flex rounded-control-mini p-0.5 transition-[scale] motion-reduce:transition-none has-focus-visible:ring-button has-focus-visible:ring-focus-primary",
              disabled ? "cursor-not-allowed" : "cursor-pointer hover:scale-115 active:scale-95",
            )}
          >
            <input
              type="radio"
              name={name ?? generatedName}
              value={position}
              aria-label={messages.ratingOption(position)}
              checked={Math.round(score) === position}
              disabled={disabled}
              onChange={() => setScore(position)}
              className="absolute inset-0 m-0 size-full cursor-[inherit] opacity-0"
            />
            {renderStar(position)}
          </label>
        ))}
      </div>
    );
  },
);

Rating.displayName = "Rating";
