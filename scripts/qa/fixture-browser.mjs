import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { createServer } from "vite";

import { alias } from "../../vite.alias.ts";
import { launchBrowser } from "./browser.mjs";

export { engine } from "./browser.mjs";

/** src를 그대로 불러오는 fixture 서버와 브라우저를 띄운다. close로 둘 다 닫는다. options는 브라우저를 띄울 때 넘긴다. */
export async function startFixtureBrowser(options) {
  const server = await createServer({
    configFile: false,
    plugins: [react(), tailwindcss()],
    resolve: { alias, dedupe: ["react", "react-dom"] },
    // 적지 않으면 저장소의 모든 HTML을 훑는다. 소개 사이트에서 실패해 의존성을 미리 묶지 못하면, 테스트 도중 페이지가 새로 고쳐진다.
    optimizeDeps: { entries: ["tests/fixtures/*.html"] },
    server: { host: "127.0.0.1", port: 0 },
    logLevel: "silent",
  });
  await server.listen();
  const browser = await launchBrowser(options);
  return {
    browser,
    base: server.resolvedUrls.local[0],
    async close() {
      await browser.close();
      await server.close();
    },
  };
}
