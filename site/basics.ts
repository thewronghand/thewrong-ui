import type { ComponentType } from "react";

const basics = import.meta.glob<ComponentType>("../src/components/*/examples/basic.tsx", { eager: true, import: "default" });

/** 컴포넌트마다 하나씩 있는 `examples/basic.tsx`. 전체 목록에 나온다. */
export const getBasic = (name: string) => basics[`../src/components/${name}/examples/basic.tsx`]!;
