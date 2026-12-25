import { existsSync, readdirSync } from "node:fs";
import { homedir } from "node:os";
import { join } from "node:path";
import { chromium, firefox, webkit } from "playwright";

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

/** 고른 엔진의 브라우저를 띄운다. */
export const launchBrowser = (options) => engines[engine].launch({ executablePath: executablePath(), ...options });
