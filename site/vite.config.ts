import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { resolve } from "node:path";
import { defineConfig } from "vite";

import { alias } from "../vite.alias";

const root = import.meta.dirname;

/** 소개 사이트. 컴포넌트 소스와 예제를 그대로 불러오므로 라이브러리를 먼저 빌드하지 않아도 된다. */
export default defineConfig({
  root,
  // 어느 하위 주소에 올려도 동작한다. 페이지는 주소의 # 뒤로 나눈다.
  base: "./",
  publicDir: resolve(root, "../.storybook/assets"),
  plugins: [react(), tailwindcss()],
  resolve: { alias, dedupe: ["react", "react-dom", "react-hot-toast", "motion", "@floating-ui/react", "date-fns"] },
  server: { port: 5180, fs: { allow: [resolve(root, "..")] } },
  build: { outDir: resolve(root, "../site-dist"), emptyOutDir: true },
});
