import { Keyboard } from "@/components/_shared/icons";
import { useMessages } from "@/locale/context";
import type { KeyboardEvent } from "react";

interface KeyboardNavButtonProps {
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
}

/**
 * 페이지 키보드 네비게이션 가이드 버튼.
 *
 * 포커스되면 ←/→ 키로 페이지 이동이 가능하다는 라벨이 슬라이드 인.
 * 터치 전용 기기(`pointer: coarse`)에서는 의미가 없으므로 자동 숨김.
 */
export function KeyboardNavButton({ onKeyDown }: KeyboardNavButtonProps) {
  const messages = useMessages();
  return (
    <button
      type="button"
      onKeyDown={onKeyDown}
      title={messages.pageKeysHint}
      aria-label={messages.pageKeysLabel}
      className="group/kbd inline-flex items-center gap-0 rounded-control-mini border border-border-subtle bg-bg-surface px-1.5 py-1 text-fg-muted transition-[color,background-color,border-color,gap] duration-control hover:border-primary-border hover:text-primary-fg focus:gap-1.5 focus:border-primary-indicator focus:bg-primary-subtle focus:text-primary-fg focus:outline-hidden focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-focus-primary focus-visible:outline-offset-2 pointer-coarse:hidden"
    >
      <Keyboard className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      {/*
        라벨 슬라이드 인 트릭: width auto는 transition이 안 먹지만
        grid-template-columns의 fr 단위는 transition이 가능 → 0fr ↔ 1fr로 부드럽게 펼쳐짐.
        번호와 한 줄에 놓이면서 자리가 좁은 폭(640~799px)에서는 펼치지 않는다. 라벨이 줄 밖으로 밀려난다.
      */}
      <span className="@min-[640px]/pagebar:@max-[800px]/pagebar:hidden grid grid-cols-[0fr] overflow-hidden text-xs tabular-nums opacity-0 transition-[grid-template-columns,opacity] duration-control group-focus/kbd:grid-cols-[1fr] group-focus/kbd:opacity-100">
        <span className="min-w-0 whitespace-nowrap">{messages.pageKeysActive}</span>
      </span>
    </button>
  );
}
