import { forwardRef, useEffect, useState, type ComponentPropsWithoutRef } from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import { detectMac, parseKeys } from "./keys";

export interface KbdProps extends Omit<ComponentPropsWithoutRef<"kbd">, "children"> {
  /** `+`로 이은 키. `mod`는 Mac에서 ⌘, 그 밖에서 Ctrl로 보인다. 예: `"mod+shift+k"`. */
  keys: string;
  /** @default "small" */
  size?: "mini" | "small";
}

/**
 * 단축키 표시. 보이기만 하며 키 입력을 처리하지 않는다.
 *
 * 서버 렌더링에서는 `mod`를 Ctrl로 그리고, 브라우저에서 Mac이면 ⌘로 바꾼다.
 *
 * @example
 * ```tsx
 * <Kbd keys="mod+k" />
 * ```
 */
export const Kbd = forwardRef<HTMLElement, KbdProps>(
  ({ keys, size = "small", className, ...props }, ref) => {
    const messages = useMessages();
    const [isMac, setIsMac] = useState(false);
    useEffect(() => setIsMac(detectMac()), []);
    return (
      <kbd {...slot("kbd", { size })} {...props} ref={ref} className={cn("inline-flex items-center gap-0.5 font-control", className)}>
        {parseKeys(keys, isMac, messages).map((key, index) => (
          <kbd
            key={index}
            {...slot("kbd-key")}
            className={cn(
              "inline-flex items-center justify-center rounded-badge border border-border-subtle bg-bg-subtle font-medium text-fg-muted",
              size === "mini" ? "h-4 min-w-4 px-1 text-[10px]" : "h-5 min-w-5 px-1 text-xs",
            )}
          >
            {/* 글꼴마다 글자 위아래에 두는 빈 공간이 달라, 대문자 높이만 남겨 가운데에 놓는다. */}
            <span aria-hidden="true" className="[text-box:trim-both_cap_alphabetic]">{key.symbol}</span>
            <span className="sr-only">{key.name}</span>
          </kbd>
        ))}
      </kbd>
    );
  },
);

Kbd.displayName = "Kbd";
