import "./style.css";
import "@/themes/fonts/terminal.css";

import { Button } from "@thewrong/ui/button";
import { CommandPalette } from "@thewrong/ui/command-palette";
import { IconButton } from "@thewrong/ui/icon-button";
import { SegmentedControl } from "@thewrong/ui/segmented-control";
import { Select } from "@thewrong/ui/select";
import { ToastProvider } from "@thewrong/ui/toast";
import { Moon, Search, Sun } from "lucide-react";
import { lazy, StrictMode, Suspense, useDeferredValue, useEffect, useState } from "react";
import { createRoot } from "react-dom/client";

import { components, entries, topics } from "./examples";
import { Logo } from "./Logo";
import { isEmptyDraft, LookProvider, MY_THEME, THEME_NAMES, useLook } from "./look";
import { useRoute } from "./route";

const Home = lazy(() => import("./Home").then((module) => ({ default: module.Home })));
const Editor = lazy(() => import("./Editor").then((module) => ({ default: module.Editor })));
const ComponentPage = lazy(() => import("./Doc").then((module) => ({ default: module.ComponentPage })));
const TopicPage = lazy(() => import("./Doc").then((module) => ({ default: module.TopicPage })));

const go = (page: string) => () => {
  location.hash = page;
};
const COMMANDS = [
  { label: "페이지", items: [{ value: "home", label: "모든 컴포넌트", onSelect: go("") }, { value: "editor", label: "스타일 편집기", onSelect: go("editor") }] },
  { label: "문서", items: topics.map(({ name, title, summary }) => ({ value: name, label: title, description: summary, onSelect: go(name) })) },
  { label: "컴포넌트", items: entries.map(({ name, title, summary, exports }) => ({ value: name, label: title, description: summary, keywords: exports, onSelect: go(name) })) },
];

function Header() {
  const { theme, mode, draft, setTheme, setMode } = useLook();
  const [isFinding, setIsFinding] = useState(false);
  const options = [
    ...THEME_NAMES.map((name) => ({ value: name, label: name })),
    ...(theme === MY_THEME || !isEmptyDraft(draft) ? [{ value: MY_THEME, label: "내 테마" }] : []),
  ];
  return (
    <header className="sticky top-0 z-20 flex h-14 items-center gap-2 border-b border-border-subtle bg-bg-surface px-4 md:gap-4 md:px-6">
      <a href="#" className="flex items-center gap-2 font-semibold whitespace-nowrap"><Logo className="size-8" />thewrong-ui</a>
      <nav aria-label="사이트" className="hidden items-center gap-4 text-sm text-fg-muted md:flex">
        <a href="#editor" className="hover:text-fg-default">편집기</a>
        <a href="#theming" className="hover:text-fg-default">문서</a>
        <a href="./storybook/" className="hover:text-fg-default">스토리북</a>
        <a href="https://github.com/thewronghand/thewrong-ui" className="hover:text-fg-default">GitHub</a>
      </nav>
      <div className="ml-auto flex min-w-0 items-center gap-2">
        <IconButton aria-label="찾기" size="small" onClick={() => setIsFinding(true)}><Search /></IconButton>
        <SegmentedControl className="hidden lg:flex" aria-label="테마" value={theme} onValueChange={setTheme} options={options} />
        <div className="w-28 lg:hidden"><Select aria-label="테마" size="small" value={theme} onValueChange={setTheme} options={options} /></div>
        <IconButton aria-label={mode === "dark" ? "라이트로 바꾸기" : "다크로 바꾸기"} size="small" appearance="outlined" onClick={() => setMode(mode === "dark" ? "light" : "dark")}>
          {mode === "dark" ? <Sun /> : <Moon />}
        </IconButton>
      </div>
      <CommandPalette open={isFinding} onOpenChange={setIsFinding} groups={COMMANDS} hotkey="mod+k" placeholder="컴포넌트나 문서 찾기" />
    </header>
  );
}

function Page() {
  // 다음 화면을 받는 동안 빈 화면 대신 지금 화면을 그대로 둔다.
  const { page, section } = useDeferredValue(useRoute());
  const entry = entries.find(({ name }) => name === page);
  const topic = topics.find(({ name }) => name === page);
  const title = entry?.title ?? topic?.title ?? (page === "editor" ? "스타일 편집기" : undefined);
  useEffect(() => {
    document.title = title === undefined ? "thewrong-ui" : `${title} · thewrong-ui`;
    if (page === "" || page === "editor") scrollTo(0, 0);
  }, [page, title]);
  if (entry) return <ComponentPage entry={entry} section={section} />;
  if (topic) return <TopicPage name={topic.name} file={topic.file} section={section} />;
  if (page === "editor") return <Editor section={section} />;
  if (page === "") return <Home />;
  return (
    <div className="flex flex-col items-start gap-4 p-6">
      <p>"{page}"라는 페이지가 없습니다. 컴포넌트는 {components.length}개가 있습니다.</p>
      <Button as="a" href="#">모든 컴포넌트 보기</Button>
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
