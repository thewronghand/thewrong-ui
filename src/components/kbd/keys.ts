import type { Messages } from "@/locale/en";

export interface KeyLabel {
  /** 화면에 보일 기호. */
  symbol: string;
  /** 보조기술이 읽을 이름. */
  name: string;
}

const COMMON: Record<string, KeyLabel> = {
  shift: { symbol: "⇧", name: "Shift" },
  enter: { symbol: "↵", name: "Enter" },
  escape: { symbol: "Esc", name: "Escape" },
  esc: { symbol: "Esc", name: "Escape" },
  tab: { symbol: "Tab", name: "Tab" },
  space: { symbol: "Space", name: "Space" },
  backspace: { symbol: "⌫", name: "Backspace" },
  delete: { symbol: "Del", name: "Delete" },
};

/** `"mod+shift+k"`를 키별 기호와 이름으로 나눈다. `mod`는 Mac에서 ⌘, 그 밖에서 Ctrl이다. */
export function parseKeys(keys: string, isMac: boolean, messages: Messages): KeyLabel[] {
  const arrows: Record<string, KeyLabel> = {
    up: { symbol: "↑", name: messages.arrowUp },
    down: { symbol: "↓", name: messages.arrowDown },
    left: { symbol: "←", name: messages.arrowLeft },
    right: { symbol: "→", name: messages.arrowRight },
  };
  const platform: Record<string, KeyLabel> = isMac
    ? {
        mod: { symbol: "⌘", name: "Command" },
        cmd: { symbol: "⌘", name: "Command" },
        ctrl: { symbol: "⌃", name: "Control" },
        alt: { symbol: "⌥", name: "Option" },
      }
    : {
        mod: { symbol: "Ctrl", name: "Control" },
        cmd: { symbol: "Win", name: "Windows" },
        ctrl: { symbol: "Ctrl", name: "Control" },
        alt: { symbol: "Alt", name: "Alt" },
      };
  // "mod++"처럼 + 자체를 가리키는 끝의 빈 조각은 +로 되돌린다.
  const parts = keys === "+" ? ["+"] : keys.endsWith("++") ? [...keys.slice(0, -2).split("+"), "+"] : keys.split("+");
  return parts
    .map((part) => part.trim())
    .filter(Boolean)
    .map((part) => {
      const key = part.toLowerCase();
      return platform[key] ?? arrows[key] ?? COMMON[key] ?? { symbol: part.length === 1 ? part.toUpperCase() : part, name: part };
    });
}

/** 실행 중인 기기가 Mac 계열인지. */
export function detectMac(): boolean {
  return typeof navigator !== "undefined" && /mac|iphone|ipad/i.test(navigator.platform || navigator.userAgent);
}
