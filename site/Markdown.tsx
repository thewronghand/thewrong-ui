import { Heading, Text } from "@thewrong/ui/text";
import { lexer, type Token, type Tokens } from "marked";
import { useMemo, type ReactNode } from "react";

import { Code } from "./Code";

export const toSlug = (text: string) => text.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");

/** 문서끼리의 링크를 사이트 주소로 바꾼다. `components/button.md`는 `#button`이 된다. */
function toHref(href: string): string {
  const local = href.match(/^(?!https?:)(?:.*\/)?([\w-]+)\.md(?:#(.*))?$/);
  if (!local) return href;
  return `#${local[1]}${local[2] ? `--${local[2]}` : ""}`;
}

const unescape = (text: string) => text.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

function inline(tokens: Token[] | undefined): ReactNode {
  return tokens?.map((token, index) => {
    switch (token.type) {
      case "strong":
        return <strong key={index}>{inline(token.tokens)}</strong>;
      case "em":
        return <em key={index}>{inline(token.tokens)}</em>;
      case "codespan":
        return <code key={index} className="rounded-control-mini bg-bg-subtle px-1 py-0.5 font-mono text-[0.9em] wrap-anywhere">{unescape((token as Tokens.Codespan).text)}</code>;
      case "link":
        return <a key={index} href={toHref((token as Tokens.Link).href)} className="text-primary-fg underline underline-offset-4">{inline(token.tokens)}</a>;
      case "br":
        return <br key={index} />;
      default:
        return "tokens" in token && token.tokens ? inline(token.tokens) : unescape((token as Tokens.Text).text ?? "");
    }
  });
}

function Table({ header, rows }: Tokens.Table) {
  return (
    <div className="ui-scrollbar overflow-x-auto rounded-surface border border-border-subtle" tabIndex={0} role="region" aria-label="Table">
      <table className="w-full border-collapse text-left text-sm">
        <thead className="bg-bg-faint">
          <tr>{header.map((cell, index) => <th key={index} className="px-3 py-2 font-medium whitespace-nowrap text-fg-muted">{inline(cell.tokens)}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, rowIndex) => (
            <tr key={rowIndex} className="border-t border-border-subtle align-top">
              {row.map((cell, index) => <td key={index} className="min-w-28 px-3 py-2 last:min-w-64">{inline(cell.tokens)}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function block(token: Token, index: number, page: string): ReactNode {
  switch (token.type) {
    case "heading": {
      const { depth, text, tokens } = token as Tokens.Heading;
      const level = Math.min(depth, 4) as 1 | 2 | 3 | 4;
      return <Heading key={index} level={level} id={`${page}--${toSlug(text)}`} className="scroll-mt-20 not-first:mt-6">{inline(tokens)}</Heading>;
    }
    case "paragraph":
      return <Text key={index}>{inline(token.tokens)}</Text>;
    case "code":
      return <Code key={index} code={(token as Tokens.Code).text} />;
    case "table":
      return <Table key={index} {...(token as Tokens.Table)} />;
    case "blockquote":
      return <div key={index} className="flex flex-col gap-3 border-l-2 border-border-default pl-4 text-fg-muted">{token.tokens?.map((item, child) => block(item, child, page))}</div>;
    case "list": {
      const { ordered, items } = token as Tokens.List;
      const List = ordered ? "ol" : "ul";
      return (
        <List key={index} className={`flex flex-col gap-1.5 pl-5 ${ordered ? "list-decimal" : "list-disc"}`}>
          {items.map((item, child) => <li key={child}>{item.tokens.map((part, id) => (part.type === "text" ? <span key={id}>{inline((part as Tokens.Text).tokens)}</span> : block(part, id, page)))}</li>)}
        </List>
      );
    }
    default:
      return null;
  }
}

/** 저장소의 마크다운 문서를 라이브러리의 컴포넌트로 그린다. */
export function Markdown({ text, page }: { text: string; page: string }) {
  const tokens = useMemo(() => lexer(text), [text]);
  return <div className="flex min-w-0 flex-col gap-4 leading-7">{tokens.map((token, index) => block(token, index, page))}</div>;
}
