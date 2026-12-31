/// <reference types="vitest/config" />
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { join, resolve } from "path";
import dts from "vite-plugin-dts";
import tailwindcss from "@tailwindcss/vite";
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import { alias } from './vite.alias';
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
const dirname = typeof __dirname !== 'undefined' ? __dirname : path.dirname(fileURLToPath(import.meta.url));
// 컴포넌트별 진입점(@thewrong/ui/button) — index.ts가 있는 폴더를 모두 공개한다.
// 루트 배럴은 모든 optional peer를 요구하므로, 일부만 설치한 앱은 이 진입점을 쓴다.
const componentEntries = Object.fromEntries(
  readdirSync(resolve(__dirname, "src/components"))
    .filter((name) => existsSync(resolve(__dirname, "src/components", name, "index.ts")))
    .map((name) => [`components/${name}/index`, resolve(__dirname, "src/components", name, "index.ts")]),
);

// 서버 컴포넌트에서 import해도 동작하도록, 렌더링·훅 코드가 있는 모듈에만 "use client"를 붙인다.
// 배럴(index)과 cn·inputFormats 같은 순수 함수 모듈에는 붙이지 않는다 — 붙이면 서버에서 호출할 수 없다.
const CLIENT_ONLY_IMPORT = /from\s*["'](?:react|react-dom|motion\/react|@floating-ui\/react|react-hot-toast|@dnd-kit\/[^"']+|@tanstack\/react-virtual)["']/;
function clientDirective(chunk: { facadeModuleId?: string | null }) {
  const id = chunk.facadeModuleId;
  if (!id || !id.startsWith(resolve(__dirname, "src")) || /\/index\.ts$/.test(id)) return "";
  if (id.endsWith(".tsx")) return '"use client";';
  // 글에는 함수가 섞여 있어, 서버 컴포넌트가 LocaleProvider에 넘기려면 클라이언트 모듈이어야 한다.
  if (/\/src\/locale\/(en|ko)\.ts$/.test(id)) return '"use client";';
  // 타입만 가져오는 import는 런타임 의존이 아니다.
  const source = readFileSync(id, "utf8").replace(/import\s+type\s[^;]+;/g, "");
  return CLIENT_ONLY_IMPORT.test(source) ? '"use client";' : "";
}

const moduleOutput = {
  preserveModules: true,
  preserveModulesRoot: "src",
  banner: clientDirective,
  globals: { react: "React", "react-dom": "ReactDOM" },
};

// NodeNext의 ESM 선언 해석에는 상대 모듈의 확장자와 디렉터리 index가 필요하다.
function declarationExtensions(filePath: string, content: string) {
  const sourceDir = resolve(
    __dirname,
    "src",
    path.relative(resolve(__dirname, "dist"), path.dirname(filePath)),
  );
  const updated = content.replace(
    /((?:\bfrom\s+|\bimport\s*\(\s*)["'])(\.{1,2}\/[^"']+)(["'])/g,
    (match, prefix: string, specifier: string, quote: string) => {
      const source = resolve(sourceDir, specifier);
      if (["index.ts", "index.tsx"].some((name) => existsSync(resolve(source, name))))
        return `${prefix}${specifier}/index.js${quote}`;
      if ([".ts", ".tsx"].some((extension) => existsSync(`${source}${extension}`)))
        return `${prefix}${specifier}.js${quote}`;
      return match;
    },
  );
  return { content: updated };
}

// 소비자용 토큰 소스 — dist/tokens.css.
// 소비자가 자기 Tailwind 빌드에서 `@import "@thewrong/ui/tokens.css"` 하면 @theme·@utility가 살아 있어
// bg-bg-surface·rounded-control-medium·z-floating 같은 유틸이 생성된다(컴파일된 styles.css와 별개).
// 층 순서대로 원본 CSS를 이어 붙이기만 한다.
const TOKEN_SOURCES = [
  "primitives.css",
  "semantic.css",
  "scopes.css",
  "component-utils.css",
  "themes/quiet.css",
  "themes/high-contrast.css",
  "forced-colors.css",
];
function emitTokensCss() {
  return {
    name: "thewrong-ui:emit-tokens-css",
    apply: "build" as const,
    closeBundle() {
      const body = TOKEN_SOURCES.map((file) => `/* ── ${file} ── */\n${readFileSync(resolve(__dirname, "src/styles", file), "utf8")}`).join("\n");
      mkdirSync(resolve(__dirname, "dist"), { recursive: true });
      writeFileSync(resolve(__dirname, "dist/tokens.css"), `/* @thewrong/ui 토큰 소스 — Tailwind v4 빌드에서 @import한다. 생성물: 수정 금지 */\n${body}`);
    }
  };
}

// 완성된 테마의 CSS — dist/themes/<이름>.css. 방금 만든 모듈을 그대로 불러 만든다.
function emitThemeCss() {
  let outDir = "";
  return {
    name: "thewrong-ui:emit-theme-css",
    apply: "build" as const,
    configResolved(config: { root: string; build: { outDir: string } }) {
      outDir = resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      if (!existsSync(join(outDir, "themes.cjs"))) return; // Storybook 빌드에는 없다.
      const load = createRequire(join(outDir, "theme.cjs"));
      const { buildThemeCss } = load("./theme.cjs");
      mkdirSync(join(outDir, "themes"), { recursive: true });
      for (const [name, theme] of Object.entries(load("./themes.cjs"))) writeFileSync(join(outDir, `themes/${name}.css`), buildThemeCss(theme).css);
      // 글꼴 파일은 무거워 담지 않는다. 쓰는 앱이 글꼴 패키지를 설치하고 이 CSS를 불러온다. 직접 만들어 패키지가 없는 글꼴만 폴더째 담는다.
      const fonts = resolve(__dirname, "src/themes/fonts");
      for (const file of readdirSync(fonts)) cpSync(join(fonts, file), join(outDir, "themes", file.replace(".css", "-fonts.css")), { recursive: true });
    }
  };
}

// More info at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon
export default defineConfig({
  plugins: [react(), tailwindcss(), emitTokensCss(), emitThemeCss(), dts({
    include: ["src"],
    // .d.ts는 산출물로 재방출하지 않되, 앰비언트 선언 파일(vite-env·css)은 dts 컴파일
    // 컨텍스트에 포함해야 import.meta.env / CSS side-effect import 타입이 해석된다.
    // (전체 *.d.ts를 빼면 그 참조가 끊겨 dts 빌드에서 경고가 난다.)
    exclude: ["src/**/*.stories.tsx", "src/**/*.test.ts", "src/**/examples/**"],
    compilerOptions: { rootDir: resolve(__dirname, "src") },
    // src 기준으로 선언 파일을 배치하고 package.json types 경로와 맞춘다.
    entryRoot: "src",
    beforeWriteFile: declarationExtensions
  })],
  resolve: {
    alias,
    // 단일 인스턴스 보장 — 중복 번들 시 toast 큐 싱글톤/모션 컨텍스트가 갈라진다.
    dedupe: ["react", "react-dom", "react-hot-toast", "motion", "@floating-ui/react", "@dnd-kit/core", "@tanstack/react-virtual", "date-fns"]
  },
  build: {
    lib: {
      // 다중 진입점 — 루트 배럴(.) + 훅 전용 서브패스(./hooks) + 컴포넌트별 서브패스(./button 등).
      // 훅 배럴은 useBottomSheetDrag(motion)와 useVirtualRows(@tanstack/react-virtual)를
      // 포함하므로 두 optional peer의 설치를 권장한다.
      entry: {
        index: resolve(__dirname, "src/index.ts"),
        hooks: resolve(__dirname, "src/hooks/index.ts"),
        lib: resolve(__dirname, "src/lib/index.ts"),
        theme: resolve(__dirname, "src/theme/index.ts"),
        themes: resolve(__dirname, "src/themes/index.ts"),
        ...componentEntries
      },
      formats: ["es", "cjs"]
    },
    rollupOptions: {
      // react·motion·floating-ui는 peerDependency로 빼서 번들 비대화 방지.
      // lucide-react는 tree-shaking이 잘 돼 사용한 아이콘만 들어가므로 번들 포함(소비 편의).
      external: [
        "react",
        "react-dom",
        "react/jsx-runtime",
        /^motion($|\/)/,
        /^@floating-ui($|\/)/,
        "react-hot-toast",
        // table 전용 — 무겁고 소비자가 직접 버전 관리하는 게 나아 peer로 분리.
        /^@dnd-kit($|\/)/,
        /^@tanstack\/react-virtual($|\/)/,
        // date-picker/search-box 전용 — 무겁고 로케일 데이터 포함. peer로 분리.
        /^date-fns($|\/)/
      ],
      // 모듈 구조를 보존하며 CJS 하위 파일도 Node가 인식하는 .cjs 확장자로 만든다.
      output: [
        { ...moduleOutput, format: "es", entryFileNames: "[name].esm.js", chunkFileNames: "[name].esm.js" },
        { ...moduleOutput, format: "cjs", entryFileNames: "[name].cjs", chunkFileNames: "[name].cjs" }
      ]
    },
    // CSS는 단일 파일 유지(소비자가 styles.css 한 줄만 import). 코드분할은 JS 모듈에만 적용.
    cssCodeSplit: false
  },
  test: {
    projects: [{
      // node 환경 단위 테스트 — src 및 스크립트 검사 (npm run test:unit)
      resolve: { alias },
      test: {
        name: 'unit',
        environment: 'node',
        globalSetup: ['./scripts/qa/fixture-browser.mjs'],
        // 브라우저를 여는 테스트는 CPU가 적은 CI에서 기본 5초를 넘길 수 있다.
        testTimeout: 20000,
        // WebKit은 여러 파일이 함께 돌 때 브라우저를 닫는 데도 기본 10초를 넘긴다.
        hookTimeout: 30000,
        expect: { poll: { timeout: 5000 } },
        include: ['src/**/*.test.ts', 'site/**/*.test.ts', 'scripts/**/*.test.mjs', 'bin/**/*.test.mjs']
      }
    }, {
      extends: true,
      plugins: [
      // The plugin will run tests for the stories defined in your Storybook config
      // See options at: https://storybook.js.org/docs/next/writing-tests/integrations/vitest-addon#storybooktest
      storybookTest({
        configDir: path.join(dirname, '.storybook')
      })],
      test: {
        name: 'storybook',
        browser: {
          enabled: true,
          headless: true,
          provider: playwright({}),
          instances: [{
            browser: 'chromium'
          }]
        }
      }
    }]
  }
});
