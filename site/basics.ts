import type { ComponentType } from "react";

const examples = import.meta.glob<ComponentType>(["../src/components/*/examples/basic.tsx", "../src/components/chart/examples/{line,pie}.tsx"], { eager: true, import: "default" });

/** 전체 목록에 나오는 예제. 컴포넌트마다 `basic`이 있고, 차트는 선과 원도 있다. */
export function getExample(name: string, id = "basic"): ComponentType {
  const example = examples[`../src/components/${name}/examples/${id}.tsx`];
  if (!example) throw new Error(`${name}의 ${id} 예제를 site/basics.ts에서 불러오지 않습니다.`);
  return example;
}
