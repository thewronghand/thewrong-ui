import "./style.css";
import "@/themes/fonts/dither.css";
import "@/themes/fonts/akira.css";
import "@/themes/fonts/gum.css";
import "@/themes/fonts/jelly.css";
import "@/themes/fonts/paper.css";
import "@/themes/fonts/riso.css";
import "@/themes/fonts/rpg.css";
import "@/themes/fonts/synth.css";
import "@/themes/fonts/resol.css";
import "@/themes/fonts/terminal.css";
import "@fontsource/caprasimo/latin-400.css";

import { Button } from "@thewrong/ui/button";
import { CommandPalette } from "@thewrong/ui/command-palette";
import { Icon } from "@thewrong/ui/icon";
import { IconButton } from "@thewrong/ui/icon-button";
import { SegmentedControl } from "@thewrong/ui/segmented-control";
import { Select } from "@thewrong/ui/select";
import { ThemeScope } from "@thewrong/ui/theme-scope";
import { ToastProvider } from "@thewrong/ui/toast";
import { lazy, StrictMode, Suspense, useDeferredValue, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import { components, entries, topics } from "./examples";
import { Logo } from "./Logo";
import { isEmptyDraft, LookProvider, LOUD_THEMES, MY_THEME, THEME_NAMES, useLook } from "./look";
import { useRoute } from "./route";

const Home = lazy(() => import("./Home").then((module) => ({ default: module.Home })));
const States = lazy(() => import("./States").then((module) => ({ default: module.States })));
const Editor = lazy(() => import("./Editor").then((module) => ({ default: module.Editor })));
const ComponentPage = lazy(() => import("./Doc").then((module) => ({ default: module.ComponentPage })));
const TopicPage = lazy(() => import("./Doc").then((module) => ({ default: module.TopicPage })));

const go = (page: string) => () => {
  location.hash = page;
};
const COMMANDS = [
  { label: "Pages", items: [{ value: "home", label: "All components", onSelect: go("") }, { value: "states", label: "All states", keywords: ["variants", "disabled"], onSelect: go("states") }, { value: "editor", label: "Style editor", onSelect: go("editor") }] },
  { label: "Docs", items: topics.map(({ name, title, summary }) => ({ value: name, label: title, keywords: [summary], onSelect: go(name) })) },
  { label: "Components", items: entries.map(({ name, title, summary, exports }) => ({ value: name, label: title, keywords: [...exports, summary], onSelect: go(name) })) },
];

function Header() {
  const { theme, mode, draft, setTheme, setMode } = useLook();
  const [isFinding, setIsFinding] = useState(false);
  const options = [
    ...THEME_NAMES.map((name) => ({ value: name, label: name })),
    ...(theme === MY_THEME || !isEmptyDraft(draft) ? [{ value: MY_THEME, label: "My theme" }] : []),
  ];
  // 화려한 테마가 시작하는 칸. 앞의 세로선은 style.css가 그린다.
  const segments = options.map((option) => (option.value === LOUD_THEMES[0] ? { ...option, label: <span data-divided="">{option.label}</span> } : option));
  return (
    <header className="sticky top-0 z-20">
      {/* 테마를 바꿔도 고르는 자리가 그대로 있게 색이 없는 테마로 고정한다. 모드는 페이지를 따른다. */}
      <ThemeScope theme="ink" className="site-header flex h-14 items-center gap-2 border-b border-border-subtle bg-bg-surface md:gap-4">
        <a href="#" className="flex items-center gap-2 font-semibold whitespace-nowrap"><Logo className="size-8" />thewrong-ui</a>
        <nav aria-label="Site" className="hidden items-center gap-4 text-sm text-fg-muted md:flex">
          <a href="#states" className="hover:text-fg-default">States</a>
          <a href="#editor" className="hover:text-fg-default">Editor</a>
          <a href="#theming" className="hover:text-fg-default">Docs</a>
          <a href="./storybook/" className="hover:text-fg-default">Storybook</a>
          <a href="https://github.com/thewronghand/thewrong-ui" className="hover:text-fg-default">GitHub</a>
        </nav>
        <div className="ml-auto flex min-w-0 items-center gap-2">
          <IconButton aria-label="Search" size="small" onClick={() => setIsFinding(true)}><Icon name="search" /></IconButton>
          <SegmentedControl className="theme-picker hidden 2xl:flex" aria-label="Theme" value={theme} onValueChange={setTheme} options={segments} />
          <div className="w-28 2xl:hidden"><Select aria-label="Theme" size="small" value={theme} onValueChange={setTheme} options={options} /></div>
          <IconButton aria-label={mode === "dark" ? "Switch to light" : "Switch to dark"} size="small" appearance="outlined" onClick={() => setMode(mode === "dark" ? "light" : "dark")}>
            {mode === "dark" ? <Icon name="sun" /> : <Icon name="moon" />}
          </IconButton>
        </div>
      </ThemeScope>
      <CommandPalette open={isFinding} onOpenChange={setIsFinding} groups={COMMANDS} hotkey="mod+k" placeholder="Search components and docs" />
    </header>
  );
}

/** 문서가 아닌 페이지의 이름. */
const PAGES: Record<string, string> = { states: "All states", editor: "Style editor" };

function Page() {
  // 다음 화면을 받는 동안 빈 화면 대신 지금 화면을 그대로 둔다.
  const { page, section } = useDeferredValue(useRoute());
  const entry = entries.find(({ name }) => name === page);
  const topic = topics.find(({ name }) => name === page);
  const title = entry?.title ?? topic?.title ?? PAGES[page];
  useEffect(() => {
    document.title = title === undefined ? "thewrong-ui" : `${title} · thewrong-ui`;
    if (page === "" || page === "editor") scrollTo(0, 0);
  }, [page, title]);
  if (entry) return <ComponentPage entry={entry} section={section} />;
  if (topic) return <TopicPage name={topic.name} file={topic.file} section={section} />;
  if (page === "states") return <States section={section} />;
  if (page === "editor") return <Editor section={section} />;
  if (page === "") return <Home />;
  return (
    <div className="flex flex-col items-start gap-4 p-6">
      <p>There is no page called "{page}", but there are {components.length} components.</p>
      <Button as="a" href="#">See all components</Button>
    </div>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <LookProvider>
      <ToastProvider>
        <div className="min-h-dvh bg-bg-page font-body-default text-fg-default">
          <Header />
          <main>
            <Suspense fallback={<div className="min-h-dvh" />}>
              <Page />
            </Suspense>
          </main>
        </div>
      </ToastProvider>
    </LookProvider>
  </StrictMode>,
);
