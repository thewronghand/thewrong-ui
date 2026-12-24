import { forwardRef, useRef } from "react";

import { cn } from "@/lib/utils";

import { LoadingCover } from "./LoadingCover";
import type { LoadingOverlayProps } from "./types";

/**
 * 내용을 그대로 둔 채 그 위를 덮는 로딩 표시. 빈 폼을 먼저 그려 두면 값이 와도 자리가 움직이지 않는다.
 *
 * - `loading`이 되는 즉시 내용을 누르거나 포커스할 수 없다. 덮개는 200ms 뒤에 그리므로 금방 끝나면 보이지 않고,
 *   한 번 그리면 적어도 400ms 동안 남는다.
 * - 안에 있던 포커스는 끝난 뒤 제자리로 돌아온다. 그 요소가 사라졌으면 내용의 첫 조작부로 간다.
 * - 내용이 화면보다 길어도 스피너는 보이는 곳에 머문다.
 * - 덮개의 모서리는 `className`에 준 둥글기를 따른다.
 *
 * `Modal`, `Drawer`, `BottomSheet`, `ResponsiveOverlay`의 본문은 이 컴포넌트로 감싸지 않고 `loading`을 준다.
 *
 * @example
 * ```tsx
 * <LoadingOverlay loading={query.isLoading} className="rounded-surface">
 *   <ProfileForm value={query.data ?? EMPTY_PROFILE} />
 * </LoadingOverlay>
 * ```
 */
export const LoadingOverlay = forwardRef<HTMLDivElement, LoadingOverlayProps>(function LoadingOverlay(
  { loading, message, className, children, ...props },
  ref,
) {
  const content = useRef<HTMLDivElement>(null);
  return (
    <div ref={ref} {...props} className={cn("relative isolate", className)}>
      {/* 상자를 만들지 않아 className의 flex나 grid가 내용에 바로 닿는다. */}
      <div ref={content} className="contents">
        {children}
      </div>
      <LoadingCover loading={loading} message={message} content={content} />
    </div>
  );
});
