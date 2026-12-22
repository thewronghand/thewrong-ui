import { FloatingPortal as BaseFloatingPortal } from "@floating-ui/react";
import type { ComponentProps } from "react";

import { ThemedPortalContent } from "@/lib/theme-scope";

/** 감싼 테마를 그대로 가져가는 FloatingPortal. @floating-ui/react의 것을 직접 쓰지 않는다. */
export function FloatingPortal({ children, ...props }: ComponentProps<typeof BaseFloatingPortal>) {
  return (
    <BaseFloatingPortal {...props}>
      <ThemedPortalContent>{children}</ThemedPortalContent>
    </BaseFloatingPortal>
  );
}
