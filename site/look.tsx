import { buildThemeCss, defineTheme, type Theme, type ThemeInput } from "@thewrong/ui/theme";
import * as themes from "@thewrong/ui/themes";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { pixelIcons } from "./pixel-icons";

export const MY_THEME = "my-theme";
export const THEME_NAMES = ["default", ...Object.keys(themes)];
export type Mode = "light" | "dark";

/** 편집기에서 고른 것. `defineTheme`에 넘길 항목과 이어받을 테마다. */
export interface Draft {
  base: string;
  input: ThemeInput;
}
export const EMPTY_DRAFT: Draft = { base: "", input: {} };
export const isEmptyDraft = ({ base, input }: Draft) => base === "" && Object.keys(input).length === 0;

export const getBase = (name: string): Theme | undefined => (name === "" ? undefined : themes[name as keyof typeof themes]);
/** 앱의 아이콘은 테마와 따로 더한다. 라이브러리를 쓰는 앱도 이렇게 한다. */
const buildAppIcons = (name: string) => buildThemeCss(defineTheme({ name, appIcons: pixelIcons })).css;
export const buildDraft = ({ base, input }: Draft) => buildThemeCss(defineTheme({ name: MY_THEME, extends: getBase(base), ...input }));

const style = document.createElement("style");
style.textContent = Object.values(themes).map((theme) => buildThemeCss(theme).css).concat(buildAppIcons("terminal")).join("\n");
document.head.append(style);

const DRAFT_KEY = "thewrong-ui:draft";
/** 저장소를 막아 둔 브라우저나 이전 판에서 남은 값이면 처음부터 시작한다. */
function readDraft(): Draft {
  try {
    const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? "null") as Draft | null;
    if (saved === null) return EMPTY_DRAFT;
    buildDraft(saved);
    return saved;
  } catch {
    return EMPTY_DRAFT;
  }
}

function readLook(): { theme: string; mode: Mode } {
  const query = new URLSearchParams(location.search);
  const theme = query.get("theme") ?? "default";
  const mode = query.get("mode") ?? (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  return { theme: [...THEME_NAMES, MY_THEME].includes(theme) ? theme : "default", mode: mode === "dark" ? "dark" : "light" };
}

interface Look {
  theme: string;
  mode: Mode;
  draft: Draft;
  setTheme: (theme: string) => void;
  setMode: (mode: Mode) => void;
  setDraft: (draft: Draft) => void;
}
const LookContext = createContext<Look | null>(null);

export function useLook(): Look {
  const look = useContext(LookContext);
  if (!look) throw new Error("LookProvider 안에서 씁니다.");
  return look;
}

/** 고른 테마와 모드를 페이지 전체에 적용하고 주소에 남긴다. */
export function LookProvider({ children }: { children: ReactNode }) {
  const [{ theme, mode }, setLook] = useState(readLook);
  const [draft, setDraft] = useState(readDraft);
  const css = useMemo(() => buildDraft(draft).css + (draft.base === "terminal" ? buildAppIcons(MY_THEME) : ""), [draft]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "default") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", theme);
    root.classList.toggle("dark", mode === "dark");
    root.style.colorScheme = mode;
    const query = new URLSearchParams({ theme, mode });
    try {
      history.replaceState(history.state, "", `?${query}${location.hash}`);
    } catch {
      // 주소를 바꿀 수 없는 틀 안에서도 화면은 바뀐다.
    }
  }, [theme, mode]);
  useEffect(() => {
    try {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
    } catch {
      // 저장하지 못해도 이 화면에서는 이어서 쓸 수 있다.
    }
  }, [draft]);

  const look = useMemo<Look>(
    () => ({
      theme,
      mode,
      draft,
      setTheme: (next) => setLook((previous) => ({ ...previous, theme: next })),
      setMode: (next) => setLook((previous) => ({ ...previous, mode: next })),
      setDraft,
    }),
    [theme, mode, draft],
  );
  return (
    <LookContext.Provider value={look}>
      <style>{css}</style>
      {children}
    </LookContext.Provider>
  );
}
