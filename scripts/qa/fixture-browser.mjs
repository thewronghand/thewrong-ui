import { existsSync, globSync } from "node:fs";
import { join, resolve } from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { createServer } from "vite";

import { alias } from "../../vite.alias.ts";
import { launchBrowser } from "./browser.mjs";

export { engine } from "./browser.mjs";

/**
 * 저장소에 설치된 것 말고 다른 버전의 React로 돌릴 때 그 패키지들이 든 폴더. `npm run test:react-18`이 정한다.
 * 의존성을 미리 묶은 캐시도 따로 둔다. 같은 곳을 쓰면 두 버전이 섞인다.
 */
const reactModules = process.env.QA_REACT_MODULES && resolve(process.env.QA_REACT_MODULES);
const reactAlias = reactModules ? ["react", "react-dom", "scheduler"].map((name) => ({ find: name, replacement: join(reactModules, name) })) : [];

/** src를 그대로 불러오는 fixture 서버를 띄운다. */
async function startServer() {
  const server = await createServer({
    configFile: false,
    plugins: [react(), tailwindcss()],
    resolve: { alias: [...alias, ...reactAlias], dedupe: ["react", "react-dom"] },
    cacheDir: reactModules ? join(reactModules, ".vite") : undefined,
    // 적지 않으면 저장소의 모든 HTML을 훑는다. 소개 사이트에서 실패해 의존성을 미리 묶지 못하면, 테스트 도중 페이지가 새로 고쳐진다.
    optimizeDeps: { entries: ["tests/fixtures/*.html"] },
    server: { host: "127.0.0.1", port: 0 },
    logLevel: "silent",
  });
  await server.listen();
  return server;
}

/**
 * 테스트 파일들이 함께 쓸 서버를 하나 띄우고, 의존성을 묶고 소스를 변환해 둔 뒤에 시작하게 한다. vitest의 `globalSetup`이 부른다.
 * 파일마다 띄우면 같은 소스를 저마다 다시 변환하느라 첫 화면이 늦는다. 캐시가 없을 때는 여러 서버가 같은 폴더에 캐시를 만들다 섞여 React가 둘이 되고, 그 파일의 화면은 끝까지 뜨지 않는다.
 */
export default async function shareServer() {
  const server = await startServer();
  const { depsOptimizer } = server.environments.client;
  await depsOptimizer.scanProcessing;
  await Promise.all(depsOptimizer.metadata.depInfoList.map(({ processing }) => processing));
  if (!existsSync(join(server.config.cacheDir, "deps/_metadata.json"))) throw new Error("테스트 화면이 쓰는 의존성 캐시를 만들지 못했습니다.");
  // 첫 화면은 불러오는 소스를 모두 변환해야 뜬다. 테스트의 제한 시간 안에서 하지 않게 한다.
  await Promise.all(globSync("tests/fixtures/*.tsx").map((file) => server.warmupRequest(`/${file}`)));
  await server.waitForRequestsIdle();
  process.env.QA_SERVER = server.resolvedUrls.local[0];
  return () => server.close();
}

/** 브라우저를 띄우고 fixture 서버의 주소를 함께 준다. close로 닫는다. options는 브라우저를 띄울 때 넘긴다. */
export async function startFixtureBrowser(options) {
  // vitest 밖에서 부르면 함께 쓰는 서버가 없으므로 띄운다.
  const server = process.env.QA_SERVER ? null : await startServer();
  const browser = await launchBrowser(options);
  return {
    browser,
    base: process.env.QA_SERVER ?? server.resolvedUrls.local[0],
    async close() {
      await browser.close();
      await server?.close();
    },
  };
}
