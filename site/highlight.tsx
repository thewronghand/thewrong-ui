import type { ReactNode } from "react";

const TOKEN =
  /(?<comment>\/\/[^\n]*|\/\*[\s\S]*?\*\/|(?<=^|\n)#[^\n]*)|(?<string>"[^"\n]*"|'[^'\n]*'|`[^`]*`)|(?<word>\b(?:import|from|export|default|function|const|let|return|if|throw|new|async|await|interface|type|true|false|null|undefined)\b)|(?<tag>(?<!\w)<\/?(?:[A-Za-z][\w.]*|>)|(?<!=)\/?>(?=[\s<{)]|$))/g;

const COLORS: Record<string, string> = {
  comment: "text-fg-subtle",
  string: "text-success-fg",
  word: "text-primary-fg",
  tag: "text-info-fg",
};

/** 코드를 줄로 나누고 낱말에 색을 입힌다. `CodeBlock`의 `renderLine`에 넘긴다. */
export function highlight(code: string): (line: string, lineNumber: number) => ReactNode {
  const lines: ReactNode[][] = [[]];
  const push = (text: string, className?: string) =>
    text.split("\n").forEach((part, index) => {
      if (index > 0) lines.push([]);
      const line = lines[lines.length - 1]!;
      if (part !== "") line.push(className === undefined ? part : <span key={line.length} className={className}>{part}</span>);
    });
  let last = 0;
  for (const match of code.matchAll(TOKEN)) {
    push(code.slice(last, match.index));
    const kind = Object.keys(COLORS).find((name) => match.groups?.[name] !== undefined);
    push(match[0], kind && COLORS[kind]);
    last = match.index + match[0].length;
  }
  push(code.slice(last));
  return (line, lineNumber) => lines[lineNumber - 1] ?? line;
}
