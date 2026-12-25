import { Check, Copy } from "@/components/_shared/icons";
import { useEffect, useRef, useState } from "react";

import { IconButton } from "@/components/icon-button";
import { useMessages } from "@/locale/context";

const FEEDBACK_MS = 1500;

/** 글자를 복사하고 결과를 버튼 이름과 아이콘으로 알린다. 토스트가 필요하면 `CopyableText`를 쓴다. */
export function CopyButton({ text, label, className }: { text: string; label?: string; className?: string }) {
  const messages = useMessages();
  const [result, setResult] = useState<"copied" | "failed" | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  const copy = async () => {
    let next: "copied" | "failed" = "copied";
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      next = "failed";
    }
    setResult(next);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setResult(null), FEEDBACK_MS);
  };

  return (
    <>
      <IconButton aria-label={label ?? messages.copy} size="mini" className={className} onClick={() => void copy()}>
        {result === "copied" ? <Check className="ui-motion-pop text-success-fg" /> : <Copy />}
      </IconButton>
      <span role="status" className="sr-only">
        {result === "copied" ? messages.copied : result === "failed" ? messages.copyFailed : ""}
      </span>
    </>
  );
}
