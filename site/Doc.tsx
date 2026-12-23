import { Badge } from "@thewrong/ui/badge";
import { Button } from "@thewrong/ui/button";
import { Icon } from "@thewrong/ui/icon";
import { SideNav } from "@thewrong/ui/side-nav";
import { Skeleton } from "@thewrong/ui/skeleton";
import { Heading, Text } from "@thewrong/ui/text";
import { useEffect, useRef, useState, type ReactNode } from "react";

import { FRAMED, Frame } from "./Frame";
import { Code } from "./Code";
import { styleable } from "./EditorPart";
import { entries, topics, type Entry } from "./examples";
import { Markdown } from "./Markdown";
import { useExamples } from "./use-examples";

const documents = import.meta.glob<string>("../docs/**/*.md", { query: "?raw", import: "default" });

/** 저장소의 문서를 불러온다. 생성 안내 주석과, 화면에 따로 그리는 머리 부분은 뺀다. */
function useDocument(file: string): string | undefined {
  const [loaded, setLoaded] = useState<{ file: string; text: string }>();
  useEffect(() => {
    let isCurrent = true;
    void documents[`../${file}`]?.().then((text) => isCurrent && setLoaded({ file, text }));
    return () => {
      isCurrent = false;
    };
  }, [file]);
  return loaded?.file === file ? loaded.text.replace(/<!--[\s\S]*?-->\n*/g, "") : undefined;
}

/** 문서가 그려진 뒤 주소가 가리키는 제목으로 옮긴다. */
function useScrollToSection(page: string, section: string, isReady: boolean) {
  useEffect(() => {
    if (!isReady) return;
    if (section === "") scrollTo(0, 0);
    else document.getElementById(`${page}--${section}`)?.scrollIntoView();
  }, [page, section, isReady]);
}

const categories = [...new Set(entries.map(({ category }) => category))];
const sections = [
  { label: "Docs", items: topics.map(({ name, title }) => ({ value: name, label: title, href: `#${name}` })) },
  ...categories.map((category) => ({
    label: category,
    items: entries.filter((entry) => entry.category === category).map(({ name, title }) => ({ value: name, label: title, href: `#${name}` })),
  })),
];

/** 왼쪽 목록과 본문. 좁은 화면에서는 목록을 숨기고 머리글의 찾기를 쓴다. */
function Layout({ page, children }: { page: string; children: ReactNode }) {
  const list = useRef<HTMLDivElement>(null);
  // 지금 페이지가 목록에서 보이게 한다. scrollIntoView는 페이지까지 움직이므로 쓰지 않는다.
  useEffect(() => {
    const current = list.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (current) list.current!.scrollTop += current.getBoundingClientRect().top - list.current!.getBoundingClientRect().top - 120;
  }, [page]);
  return (
    <div className="mx-auto flex w-full max-w-[1200px] gap-10 px-4 md:px-6">
      <div ref={list} className="ui-scrollbar sticky top-14 hidden h-[calc(100dvh-3.5rem)] w-52 shrink-0 overflow-y-auto py-6 lg:block">
        <SideNav aria-label="Docs and components" sections={sections} value={page} />
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-10 py-8">{children}</div>
    </div>
  );
}

function Examples({ name }: { name: string }) {
  const examples = useExamples(name);
  if (!examples) return <Skeleton className="h-48 w-full" />;
  return examples.map(({ id, title, note, code, Component }) => (
    <section key={id} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <Heading level={2} size="small">{title}</Heading>
        {note && <Markdown text={note} page={`${name}-${id}`} />}
      </div>
      <div data-example={id} className="ui-scrollbar overflow-x-auto rounded-surface border border-border-subtle bg-bg-surface p-6">
        {FRAMED.includes(name) ? <Frame height={420}><Component /></Frame> : <div className="max-w-2xl"><Component /></div>}
      </div>
      <Code code={code} />
    </section>
  ));
}

/** 컴포넌트 하나. 예제와 코드, 사용 기준, props가 있다. */
export function ComponentPage({ entry, section }: { entry: Entry; section: string }) {
  const { name, title, summary, category, file } = entry;
  const text = useDocument(file);
  useScrollToSection(name, section, text !== undefined);
  // 제목과 한 줄 설명은 위에 따로 그린다.
  const body = text?.replace(/^# .*\n+[^\n]*\n+/, "");
  return (
    <Layout page={name}>
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Heading level={1} size="xlarge">{title}</Heading>
            <Badge variant="weak">{category}</Badge>
          </div>
          {styleable.some((item) => item.name === name) && (
            <Button as="a" href={`#editor--${name}`} size="small" appearance="outlined" leadingIcon={<Icon name="paintbrush" size={16} />}>Edit style</Button>
          )}
        </div>
        <Text color="muted" lang="ko">{summary}</Text>
      </header>
      {name in { hooks: 1, lib: 1, theme: 1 } ? null : <Examples key={name} name={name} />}
      {body === undefined ? <Skeleton className="h-96 w-full" /> : <div lang="ko" className="contents"><Markdown text={body} page={name} /></div>}
    </Layout>
  );
}

/** 이름 규칙, 고르는 기준, 테마처럼 여러 컴포넌트에 걸친 문서. */
export function TopicPage({ name, file, section }: { name: string; file: string; section: string }) {
  const text = useDocument(file);
  useScrollToSection(name, section, text !== undefined);
  return <Layout page={name}>{text === undefined ? <Skeleton className="h-96 w-full" /> : <div lang="ko" className="contents"><Markdown text={text} page={name} /></div>}</Layout>;
}
