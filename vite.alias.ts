import { resolve } from "node:path";

const src = resolve(import.meta.dirname, "src");

/** 소스의 `@/`와, 예제와 사이트가 쓰는 공개 경로(`@thewrong/ui/button`)를 소스로 잇는다. tsconfig.json의 paths와 같다. */
export const alias = [
  { find: /^@\//, replacement: `${src}/` },
  { find: /^@thewrong\/ui$/, replacement: `${src}/index.ts` },
  { find: /^@thewrong\/ui\/(hooks|lib|theme|themes)$/, replacement: `${src}/$1/index.ts` },
  { find: /^@thewrong\/ui\/([\w-]+)$/, replacement: `${src}/components/$1/index.ts` },
];
