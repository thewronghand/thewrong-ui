import { Button } from "@thewrong/ui/button";
import { Heading, Text } from "@thewrong/ui/text";
import { Paintbrush } from "lucide-react";
import { useEffect, useState } from "react";

import { Board } from "./Board";
import { Code } from "./Code";
import { slots } from "./EditorPart";
import { components } from "./examples";
import { Logo } from "./Logo";
import { Wall } from "./Wall";

const titles = new Map(components.map(({ name, title }) => [name, title]));

/** 조합한 예시에서 가리킨 것이 어느 컴포넌트인지 보여 준다. */
function NameTag() {
  const [hit, setHit] = useState<{ title: string; rect: DOMRect } | null>(null);
  useEffect(() => {
    const componentOf = (element: Element) => slots[element.getAttribute("data-ui") ?? ""]?.of;
    const move = (event: PointerEvent) => {
      const target = event.target instanceof Element ? event.target.closest(".wall [data-ui]") : null;
      const component = target && componentOf(target);
      if (!target || !component || component === "card") return setHit(null);
      let outermost = target;
      for (let parent = target.parentElement; parent && !parent.classList.contains("wall"); parent = parent.parentElement)
        if (componentOf(parent) === component) outermost = parent;
      setHit({ title: titles.get(component) ?? component, rect: outermost.getBoundingClientRect() });
    };
    const clear = () => setHit(null);
    addEventListener("pointermove", move);
    addEventListener("scroll", clear, true);
    return () => {
      removeEventListener("pointermove", move);
      removeEventListener("scroll", clear, true);
    };
  }, []);
  if (!hit) return null;
  const { title, rect } = hit;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed z-10 rounded-control-small outline-2 outline-primary outline-dashed" style={{ left: rect.x - 4, top: rect.y - 4, width: rect.width + 8, height: rect.height + 8 }}>
      <span className="absolute bottom-full left-0 mb-1 rounded-control-mini bg-primary px-2 py-0.5 text-xs whitespace-nowrap text-fg-on-primary">{title}</span>
    </div>
  );
}

export function Home() {
  return (
    <div className="mx-auto flex max-w-[1900px] flex-col gap-5 p-4 md:p-6">
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-5 pt-4 pb-3">
        <div className="flex max-w-xl flex-col gap-3">
          <Logo className="-ml-1 size-20" />
          <Heading level={1} size="xlarge" lang="en">
            Two <span className="underline decoration-error decoration-wavy decoration-2 underline-offset-4">wrongs</span> don't make a right. {components.length} do.
          </Heading>
          <Text color="muted">꺼내 쓰는 React 컴포넌트 {components.length}개. 테마를 고르면 이 페이지 전체가 바뀝니다.</Text>
          <div className="flex flex-wrap gap-2">
            <Button as="a" href="#editor" size="small" leadingIcon={<Paintbrush size={16} />}>모양 바꿔 보기</Button>
            <Button as="a" href="#choosing" size="small" appearance="outlined">컴포넌트 고르기</Button>
          </div>
        </div>
        <div className="w-full max-w-md"><Code title="설치" code={'npm install @thewrong/ui\n\nimport "@thewrong/ui/styles.css";'} /></div>
      </div>
      <Heading level={2}>모든 컴포넌트</Heading>
      <Board />
      <Heading level={2} className="mt-8">조합하면</Heading>
      <Wall />
      <NameTag />
    </div>
  );
}
