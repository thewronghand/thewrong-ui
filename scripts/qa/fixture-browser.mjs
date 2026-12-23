import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { chromium, firefox, webkit } from "playwright";
import { createServer } from "vite";

import { alias } from "../../vite.alias.ts";

/** `QA_BROWSER=firefox`처럼 고르는 엔진. 적지 않으면 Chromium이다. */
export const engine = process.env.QA_BROWSER || "chromium";
const engines = { chromium, firefox, webkit };
if (!(engine in engines)) throw new Error(`QA_BROWSER는 ${Object.keys(engines).join(", ")} 중 하나입니다: ${engine}`);

function executablePath() {
  if (engine !== "chromium") return undefined;
  if (existsSync(chromium.executablePath())) return chromium.executablePath();
  // macOS에서는 Chromium 본체 없이 설치된 Playwright headless shell도 사용한다.
  // 둘 다 없으면 기본 경로로 실행해 README의 Chromium 설치 안내에 맞게 오류를 노출한다.
  const cache = join(homedir(), "Library/Caches/ms-playwright");
  const dirs = existsSync(cache) ? readdirSync(cache)
    .filter((name) => name.startsWith("chromium_headless_shell-"))
    .sort((a, b) => Number(b.split("-")[1]) - Number(a.split("-")[1])) : [];
  for (const dir of dirs) {
    for (const arch of ["mac-arm64", "mac-x64"]) {
      const candidate = join(cache, dir, `chrome-headless-shell-${arch}`, "chrome-headless-shell");
      if (existsSync(candidate)) return candidate;
    }
  }
  return undefined;
}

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
  const browser = await engines[engine].launch({ executablePath: executablePath(), ...options });
  return {
    browser,
    base: server.resolvedUrls.local[0],
    async close() {
      await browser.close();
      await server.close();
    },
  };
}
