import { forwardRef, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { CopyButton } from "@/components/_shared/copy-button";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

export interface CodeBlockProps extends Omit<ComponentPropsWithoutRef<"div">, "title" | "children"> {
  code: string;
  /** 위쪽 막대의 글자. 파일 이름이나 언어. */
  title?: ReactNode;
  /** @default false */
  hasLineNumbers?: boolean;
  /** @default true */
  hasCopyButton?: boolean;
  /** 강조할 줄 번호(1부터). */
  highlightedLines?: readonly number[];
  /** 긴 줄을 스크롤하지 않고 줄바꿈한다. @default false */
  isWrapped?: boolean;
  /** 이 높이(px)를 넘으면 안에서 스크롤한다. */
  maxHeight?: number;
  /** 한 줄을 직접 그린다. 문법 강조 라이브러리를 연결할 때 쓴다. */
  renderLine?: (line: string, lineNumber: number) => ReactNode;
}

/**
 * 여러 줄 코드. 문법 강조는 넣지 않았으며 `renderLine`으로 연결한다.
 * 두 버전의 차이는 `CodeDiff`를 쓴다.
 *
 * @example
 * ```tsx
 * <CodeBlock title="설치" code="npm install @thewrong/ui" />
 * ```
 */
export const CodeBlock = forwardRef<HTMLDivElement, CodeBlockProps>(
  (
    { code, title, hasLineNumbers = false, hasCopyButton = true, highlightedLines = [], isWrapped = false, maxHeight, renderLine, className, ...props },
    ref,
  ) => {
    const messages = useMessages();
    const lines = code.replace(/\n$/, "").split("\n");
    return (
      <div
        {...slot("code-block")}
        {...props}
        ref={ref}
        className={cn("relative min-w-0 overflow-hidden rounded-surface border border-border-subtle bg-bg-faint text-fg-default", className)}
      >
        {title && (
          <div {...slot("code-block-title")} className="flex h-9 items-center border-b border-border-subtle pr-12 pl-4 text-xs font-medium text-fg-muted">
            <span className="truncate">{title}</span>
          </div>
        )}
        {hasCopyButton && (
          <div className="absolute top-1 right-1 z-1 rounded-control-mini bg-bg-faint">
            <CopyButton text={code} label={messages.copyCode} />
          </div>
        )}
        {/* 키보드로도 스크롤할 수 있게 포커스를 받는다. */}
        <pre
          tabIndex={0}
          style={{ maxHeight }}
          className="ui-scrollbar m-0 overflow-auto py-3 font-mono text-xs leading-5 outline-none focus-visible:ring-button focus-visible:ring-inset focus-visible:ring-focus-primary"
        >
          <code className={cn("block", !isWrapped && "w-max min-w-full")}>
            {lines.map((line, index) => (
              <span
                key={index}
                {...slot("code-block-line", { highlighted: highlightedLines.includes(index + 1) })}
                className={cn("flex px-4", !title && hasCopyButton && index === 0 && "pr-12", highlightedLines.includes(index + 1) && "bg-primary-subtle")}
              >
                {hasLineNumbers && (
                  <span
                    aria-hidden="true"
                    style={{ width: `${String(lines.length).length}ch` }}
                    className="mr-4 shrink-0 text-right text-fg-subtle select-none"
                  >
                    {index + 1}
                  </span>
                )}
                <span className={cn("min-w-0 flex-1", isWrapped ? "break-all whitespace-pre-wrap" : "whitespace-pre")}>
                  {renderLine ? renderLine(line, index + 1) : line}
                  {"\n"}
                </span>
              </span>
            ))}
          </code>
        </pre>
      </div>
    );
  },
);

CodeBlock.displayName = "CodeBlock";
