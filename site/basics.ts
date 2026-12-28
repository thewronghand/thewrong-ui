import type { ComponentType } from "react";

const examples = import.meta.glob<ComponentType>(["../src/components/*/examples/basic.tsx", "../src/components/chart/examples/{line,pie}.tsx"], { eager: true, import: "default" });

/** 전체 목록에 나오는 예제. 컴포넌트마다 `basic`이 있고, 차트는 선과 원도 있다. */
export const getExample = (name: string, id = "basic") => examples[`../src/components/${name}/examples/${id}.tsx`];
