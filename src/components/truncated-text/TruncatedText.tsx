import { forwardRef, useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { flushSync } from "react-dom";

import { slot } from "@/components/_shared/slot";
import { Tooltip, type TooltipProps } from "@/components/tooltip";
import { cn } from "@/lib/utils";

/** 여러 줄이면 줄바꿈을 막아 둔 표의 셀과 목록 안에서도, 띄어쓰기 없는 파일 이름과 경로도 줄을 바꾼다. */
const CLAMP_CLASS = { 1: "block truncate", 2: "line-clamp-2 whitespace-normal wrap-break-word", 3: "line-clamp-3 whitespace-normal wrap-break-word", 4: "line-clamp-4 whitespace-normal wrap-break-word" };

export interface TruncatedTextProps extends Omit<ComponentPropsWithoutRef<"span">, "children"> {
  /** 보일 글. 잘리면 툴팁에도 그대로 그리므로 글자와 아이콘만 넣는다. */
  children: ReactNode;
  /** 이 줄 수를 넘으면 말줄임한다. @default 1 */
  maxLines?: 1 | 2 | 3 | 4;
  /** 툴팁이 뜨는 방향. @default "top" */
  position?: TooltipProps["position"];
  /** 키보드로도 전체 글을 봐야 하면 0을 준다. 글마다 Tab이 멈추므로 표나 긴 목록에서는 주지 않는다. */
  tabIndex?: number;
}

/** 말줄임으로 가려진 글이 있는지. 글꼴에 따라 글자가 줄보다 조금 클 수 있어 세로는 반 줄 넘게 넘칠 때만 본다. */
function isClipped(element: HTMLElement, maxLines: number): boolean {
  if (element.scrollWidth > element.clientWidth) return true;
  return maxLines > 1 && element.scrollHeight - element.clientHeight > element.clientHeight / maxLines / 2;
}

/**
 * 자리가 모자라면 말줄임하고, 잘렸을 때만 마우스를 올리면 전체 글을 툴팁으로 보이는 글자. 파일 이름, 곡 제목, 경로에 쓴다.
 *
 * - 글자 크기와 색은 놓인 자리를 따른다. `flex` 줄에서는 남은 폭만 쓰도록 `className="flex-1"`을 준다.
 * - 스크린리더는 잘린 글도 끝까지 읽는다.
 * - **기본으로는 키보드로 툴팁을 열 수 없다.** 목록의 모든 글에 Tab이 멈추면 다음 버튼까지 가기 어렵다.
 *   꼭 봐야 하는 글이면 `tabIndex={0}`을 주거나, 상세 화면처럼 전체를 보일 곳을 따로 둔다.
 * - 툴팁 없이 줄 수만 제한하려면 `Text`의 `maxLines`를 쓴다.
 *
 * @example
 * ```tsx
 * <TruncatedText>{file.path}</TruncatedText>
 * <TruncatedText maxLines={2} position="right">{song.title}</TruncatedText>
 * ```
 */
export const TruncatedText = forwardRef<HTMLSpanElement, TruncatedTextProps>(
  ({ children, maxLines = 1, position = "top", tabIndex, className, ...props }, ref) => {
    const [clipped, setClipped] = useState(false);
    const textRef = useRef<HTMLSpanElement>(null);
    const canFocus = tabIndex !== undefined;

    // 포커스를 받는 글은 미리 잰다. 포커스한 뒤에 툴팁을 만들면 그 포커스로는 열리지 않는다.
    // 잘렸던 글은 짧아지면 열린 툴팁을 닫도록 지켜본다. 크기가 그대로인 채 글만 바뀌어도 재도록 그릴 때마다 잇는다.
    useLayoutEffect(() => {
      const text = textRef.current;
      if (!text || (!canFocus && !clipped)) return;
      const observer = new ResizeObserver(() => setClipped(isClipped(text, maxLines)));
      observer.observe(text);
      return () => observer.disconnect();
    });

    // 나머지는 마우스를 올릴 때만 잰다. 글마다 크기를 지켜보면 행이 많은 표가 느려진다.
    // 툴팁은 바로 뒤에 오는 mouseenter로 열리므로 그 전에 그려 둔다.
    const measure = () => {
      const next = textRef.current !== null && isClipped(textRef.current, maxLines);
      if (next !== clipped) flushSync(() => setClipped(next));
    };
    return (
      <span {...slot("truncated-text")} {...props} ref={ref} className={cn("block max-w-full min-w-0", className)}>
        <Tooltip content={clipped ? <span className="wrap-anywhere">{children}</span> : null} position={position} className="block">
          <span
            ref={textRef}
            tabIndex={tabIndex}
            onPointerEnter={measure}
            className={cn(
              CLAMP_CLASS[maxLines],
              canFocus && "rounded-control-mini outline-none focus-visible:ring-button focus-visible:ring-inset focus-visible:ring-focus-primary",
            )}
          >
            {children}
          </span>
        </Tooltip>
      </span>
    );
  },
);

TruncatedText.displayName = "TruncatedText";
