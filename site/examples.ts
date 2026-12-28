import type { ComponentType } from "react";

import manifest from "../docs/manifest.json";

export type Entry = (typeof manifest)["entries"][number];

const modules = import.meta.glob<ComponentType>(["../src/components/*/examples/*.tsx", "!**/basic.tsx", "!**/chart/examples/{line,pie}.tsx"], { import: "default" });
const sources = import.meta.glob<string>("../src/components/*/examples/*.tsx", { query: "?raw", import: "default" });

export interface Example {
  id: string;
  title: string;
  /** 제목 아래의 설명. JSDoc의 둘째 문단부터다. */
  note: string;
  /** 화면에 보여 줄 코드. 제목과 설명으로 쓴 JSDoc은 뺀다. */
  code: string;
  Component: ComponentType;
}

/** 저장소의 문서는 한국어다. 메뉴에 나오는 묶음과 문서의 이름만 여기서 영어로 바꾼다. */
const CATEGORIES: Record<string, string> = {
  폼: "Forms", 오버레이: "Overlays", 날짜: "Dates", 데이터: "Data", 레이아웃: "Layout", 표시: "Display", 내비게이션: "Navigation", 유틸: "Utilities",
};
const TITLES: Record<string, string> = {
  text: "Text and Heading", hooks: "Hooks", lib: "Utilities", theme: "Making a theme",
  conventions: "Naming", choosing: "Choosing a component", patterns: "Composing a screen", theming: "Styling and themes",
};

export const entries: readonly Entry[] = manifest.entries.map((entry) => ({
  ...entry,
  title: TITLES[entry.name] ?? entry.title,
  category: CATEGORIES[entry.category] ?? entry.category,
}));
export const topics = manifest.topics.map((topic) => ({ ...topic, title: TITLES[topic.name] ?? topic.title }));
/** 화면이 있는 컴포넌트. hooks, lib, theme은 빠진다. */
export const components = entries.filter(({ name }) => `../src/components/${name}/examples/basic.tsx` in sources);

/** 전체 목록에 나오는 예제는 한꺼번에 쓰므로 한 묶음으로 받는다. */
const loadComponent = async (name: string, id: string) =>
  modules[`../src/components/${name}/examples/${id}.tsx`]?.() ?? (await import("./basics")).getExample(name, id)!;

export function readSource(source: string): Pick<Example, "title" | "note" | "code"> {
  const comment = source.match(/\/\*\*([\s\S]*?)\*\/\n(?=export default)/);
  const [title = "", ...note] = (comment?.[1] ?? "")
    .split("\n")
    .map((line) => line.replace(/^\s*\* ?/, "").trim())
    .join("\n")
    .trim()
    .split(/\n\s*\n/);
  return { title, note: note.join(" ").replace(/\n/g, " "), code: source.replace(comment?.[0] ?? "", "").trimEnd() };
}

/** 한 컴포넌트의 예제를 모두 불러온다. basic이 맨 앞이다. */
export async function loadExamples(name: string): Promise<Example[]> {
  const prefix = `../src/components/${name}/examples/`;
  const ids = Object.keys(sources)
    .filter((path) => path.startsWith(prefix))
    .map((path) => path.slice(prefix.length, -".tsx".length))
    .sort((a, b) => Number(b === "basic") - Number(a === "basic") || a.localeCompare(b));
  return Promise.all(
    ids.map(async (id) => {
      const [Component, source] = await Promise.all([loadComponent(name, id), sources[`${prefix}${id}.tsx`]!()]);
      return { id, Component, ...readSource(source) };
    }),
  );
}
