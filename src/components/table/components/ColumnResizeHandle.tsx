import type { MouseEvent, ReactNode } from "react";

import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

interface Props {
  /** 끌기 시작. 누른 것이 헤더의 정렬이나 순서 바꾸기로 이어지지 않게 막은 뒤 부른다. */
  onResizeStart: (event: MouseEvent) => void;
  className: string;
  children?: ReactNode;
}

const swallow = (event: MouseEvent) => {
  event.preventDefault();
  event.stopPropagation();
};

/** 헤더 오른쪽 끝에서 컬럼 너비를 끌어 바꾸는 손잡이. 모양은 표마다 다르다. */
export function ColumnResizeHandle({ onResizeStart, className, children }: Props) {
  const messages = useMessages();
  return (
    <div
      className={cn("absolute right-0 top-0 h-full cursor-col-resize z-50", className)}
      onPointerDown={(event) => event.stopPropagation()}
      onMouseDown={(event) => {
        swallow(event);
        onResizeStart(event);
      }}
      onDoubleClick={swallow}
      onClick={swallow}
      style={{ touchAction: "none" }}
      title={messages.resizeColumn}
    >
      {children}
    </div>
  );
}
