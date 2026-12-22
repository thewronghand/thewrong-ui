import { CodeBlock } from "@thewrong/ui/code-block";
import { useMemo } from "react";

import { highlight } from "./highlight";

export function Code({ code, title, maxHeight }: { code: string; title?: string; maxHeight?: number }) {
  const renderLine = useMemo(() => highlight(code), [code]);
  return <CodeBlock code={code} title={title} maxHeight={maxHeight} renderLine={renderLine} />;
}
