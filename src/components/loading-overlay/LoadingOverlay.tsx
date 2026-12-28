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
 *   안에서 연 모달이나 메뉴가 닫히면서 덮여도 연 버튼으로 돌아온다. 기다리는 동안 다른 조작부로 옮긴 포커스는 그대로 둔다.
 * - 안에서 연 모달이 닫히면서 덮일 때 연 버튼까지 사라지면 돌아갈 곳이 없다. 목록은 다시 불러오는 동안 비우지 않고 이전 값을 덮어 둔다.
 * - 덮은 내용 밖의 포커스는 건드리지 않는다. 밖에서 누른 버튼을 로딩 때문에 끄면 포커스를 잃으므로 `disabled` 대신 `Button`의 `loading`을 쓴다.
 * - 이미 펼쳐진 `Select`, `Menu`, `Popover`의 패널은 막지 않는다. 패널은 내용 밖에 떠 있어 덮개가 닿지 않는다.
 *   패널에서 고른 값으로 다시 불러올 때는 패널을 닫은 뒤 `loading`을 켠다.
 * - 내용이 화면보다 길어도 스피너는 보이는 곳에 머문다.
 * - 덮개의 모서리는 `className`에 준 둥글기를 따른다.
 *
 * `Modal`, `Drawer`, `BottomSheet`, `ResponsiveOverlay`의 본문은 이 컴포넌트로 감싸지 않고 `loading`을 준다.
 *
 * @example
 * ```tsx
 * <LoadingOverlay loading={query.isLoading} className="rounded-surface">
 *   <Card><ProfileForm value={query.data ?? EMPTY_PROFILE} /></Card>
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
