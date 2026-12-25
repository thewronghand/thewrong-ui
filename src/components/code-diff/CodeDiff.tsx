import { forwardRef, useMemo, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";

import { slot } from "@/components/_shared/slot";
import { cn } from "@/lib/utils";
import { useMessages } from "@/locale/context";

import { diffLines, diffWords, groupHunks, pairRows, type DiffHunk, type DiffLine, type DiffSegment } from "./diff";

export interface CodeDiffProps extends Omit<ComponentPropsWithoutRef<"div">, "title" | "children"> {
  /** 바뀌기 전 글. 새 파일이면 빈 글. */
  before: string;
  /** 바뀐 뒤 글. 지운 파일이면 빈 글. */
  after: string;
  /** 위쪽 막대의 글자. 보통 파일 경로. */
  title?: ReactNode;
  /** 위쪽 막대 오른쪽 동작. */
  headerAction?: ReactNode;
  /** unified는 한 줄로, split은 좌우로 나란히 보인다. 좁은 화면에서는 unified가 읽기 쉽다. @default "unified" */
  view?: "unified" | "split";
  /** 바뀐 줄 앞뒤로 남길 줄 수. 나머지는 접는다. `Infinity`면 전부 보인다. @default 3 */
  contextLines?: number;
  /** 같은 자리의 줄에서 바뀐 낱말을 진하게 보인다. @default true */
  hasWordHighlight?: boolean;
  /** 이 높이(px)를 넘으면 안에서 스크롤한다. */
  maxHeight?: number;
}

const ROW_CLASS = { added: "bg-success/10", removed: "bg-error/10", context: "" };
const SIGN = { added: "+", removed: "-", context: " " };
const SIGN_CLASS = { added: "text-success-fg", removed: "text-error-fg", context: "text-fg-subtle" };

/** 줄마다 바뀐 낱말의 조각. 비교할 짝이 없으면 없다. */
function getWordSegments(hunk: DiffHunk): Map<DiffLine, DiffSegment[]> {
  const segments = new Map<DiffLine, DiffSegment[]>();
  for (const { left, right } of pairRows(hunk.lines)) {
    if (!left || !right || left === right) continue;
    const words = diffWords(left.text, right.text);
    if (!words) continue;
    segments.set(left, words.before);
    segments.set(right, words.after);
  }
  return segments;
}

function LineText({ line, segments }: { line: DiffLine; segments?: DiffSegment[] }) {
  const messages = useMessages();
  return (
    <>
      <span className={cn("inline-block w-4 shrink-0 select-none", SIGN_CLASS[line.kind])} aria-hidden="true">{SIGN[line.kind]}</span>
      <span className="sr-only">{line.kind === "added" ? messages.addedLine : line.kind === "removed" ? messages.removedLine : ""}</span>
      {segments
        ? segments.map((segment, index) =>
            segment.isChanged ? (
              <mark
                key={index}
                className={cn(
                  "rounded-badge bg-transparent font-semibold text-inherit underline decoration-2 underline-offset-2",
                  line.kind === "added" ? "decoration-success" : "decoration-error",
                )}
              >
                {segment.text}
              </mark>
            ) : (
              segment.text
            ),
          )
        : line.text || " "}
    </>
  );
}

const NUMBER_CLASS = "w-px px-2 text-right align-top text-fg-muted select-none tabular-nums";
const CODE_CLASS = "px-2 align-top break-all whitespace-pre-wrap";

/**
 * 두 글의 차이를 줄 단위로 보인다. 설정 변경 확인이나 코드 검토에 쓴다.
 *
 * - 추가·삭제는 색과 함께 +·- 기호와 스크린리더용 글자로도 알린다.
 * - 문법 강조와 가상화는 없다. 수천 줄이 바뀐 파일은 접어 두고 필요할 때 그린다.
 * - 파일 하나에 하나씩 쓴다. git diff 글은 받지 않으며 두 버전의 원문을 넘긴다.
 *
 * @example
 * ```tsx
 * <CodeDiff title="src/app.ts" before={previous} after={next} view="split" />
 * ```
 */
export const CodeDiff = forwardRef<HTMLDivElement, CodeDiffProps>(
  (
    { before, after, title, headerAction, view = "unified", contextLines = 3, hasWordHighlight = true, maxHeight, className, ...props },
    ref,
  ) => {
    const messages = useMessages();
    // 펼침은 비교하는 글에 딸린 상태라, 글이 바뀌면 다시 접힌다.
    const [expandedFor, setExpandedFor] = useState<DiffLine[] | null>(null);
    const lines = useMemo(() => diffLines(before, after), [before, after]);
    const isExpanded = expandedFor === lines;
    const { hunks, skippedAfter } = useMemo(
      () => groupHunks(lines, isExpanded ? Infinity : contextLines),
      [lines, contextLines, isExpanded],
    );
    const segments = useMemo(() => (hasWordHighlight ? hunks.map(getWordSegments) : []), [hunks, hasWordHighlight]);
    const addedCount = lines.filter((line) => line.kind === "added").length;
    const removedCount = lines.filter((line) => line.kind === "removed").length;
    const columnCount = view === "split" ? 4 : 3;

    const renderSkipped = (count: number) =>
      count > 0 && (
        <tr className="bg-bg-subtle">
          <td colSpan={columnCount} className="p-0">
            <button
              type="button"
              onClick={() => setExpandedFor(lines)}
              className="w-full cursor-pointer px-4 py-1 text-left font-control text-xs text-fg-muted outline-none hover:text-fg-default focus-visible:ring-button focus-visible:ring-inset focus-visible:ring-focus-primary"
            >
              {messages.showUnchangedLines(count)}
            </button>
          </td>
        </tr>
      );

    const renderSide = (line: DiffLine | undefined, number: number | undefined, lineSegments?: DiffSegment[]) =>
      line ? (
        <>
          <td className={cn(NUMBER_CLASS, ROW_CLASS[line.kind])}>{number}</td>
          <td className={cn(CODE_CLASS, ROW_CLASS[line.kind])}>
            <LineText line={line} segments={lineSegments} />
          </td>
        </>
      ) : (
        <td colSpan={2} className="bg-bg-subtle" />
      );

    return (
      <div
        {...slot("code-diff")}
        {...props}
        ref={ref}
        className={cn("min-w-0 overflow-hidden rounded-surface border border-border-subtle bg-bg-surface text-fg-default", className)}
      >
        <div {...slot("code-diff-header")} className="flex min-h-10 items-center gap-3 border-b border-border-subtle px-4 py-1.5 text-xs">
          <span className="min-w-0 flex-1 truncate font-medium">{title}</span>
          <span className="flex shrink-0 gap-2 font-medium tabular-nums">
            <span className="text-success-fg"><span aria-hidden="true">+{addedCount}</span><span className="sr-only">{messages.linesAdded(addedCount)}</span></span>
            <span className="text-error-fg"><span aria-hidden="true">-{removedCount}</span><span className="sr-only">{messages.linesRemoved(removedCount)}</span></span>
          </span>
          {headerAction}
        </div>
        {hunks.length === 0 ? (
          <p className="px-4 py-6 text-center text-sm text-fg-muted">{messages.noChanges}</p>
        ) : (
          <div
            tabIndex={maxHeight === undefined ? undefined : 0}
            style={{ maxHeight }}
            className="ui-scrollbar overflow-auto outline-none focus-visible:ring-button focus-visible:ring-inset focus-visible:ring-focus-primary"
          >
            <table {...slot("code-diff-lines")} className={cn("w-full border-collapse font-mono text-xs leading-5", view === "split" && "table-fixed")}>
              {view === "split" && (
                <colgroup>
                  <col className="w-12" />
                  <col />
                  <col className="w-12" />
                  <col />
                </colgroup>
              )}
              {hunks.map((hunk, hunkIndex) => (
                <tbody key={hunkIndex}>
                  {renderSkipped(hunk.skippedBefore)}
                  {view === "split"
                    ? pairRows(hunk.lines).map(({ left, right }, index) => (
                        <tr key={index}>
                          {renderSide(left, left?.oldNumber, left && segments[hunkIndex]?.get(left))}
                          {renderSide(right, right?.newNumber, right && segments[hunkIndex]?.get(right))}
                        </tr>
                      ))
                    : hunk.lines.map((line, index) => (
                        <tr key={index} className={ROW_CLASS[line.kind]}>
                          <td className={NUMBER_CLASS}>{line.oldNumber}</td>
                          <td className={NUMBER_CLASS}>{line.newNumber}</td>
                          <td className={CODE_CLASS}>
                            <LineText line={line} segments={segments[hunkIndex]?.get(line)} />
                          </td>
                        </tr>
                      ))}
                </tbody>
              ))}
              {skippedAfter > 0 && <tbody>{renderSkipped(skippedAfter)}</tbody>}
            </table>
          </div>
        )}
      </div>
    );
  },
);

CodeDiff.displayName = "CodeDiff";
