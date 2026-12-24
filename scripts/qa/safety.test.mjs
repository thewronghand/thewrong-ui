import { createServer } from "node:http";
import { existsSync, mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { afterEach, beforeEach, describe, expect, it } from "vitest";

let temp;
beforeEach(() => { temp = mkdtempSync(join(tmpdir(), "ui-snap-test-")); });
afterEach(() => { rmSync(temp, { recursive: true, force: true }); });

function run(args) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, args, { cwd: process.cwd() });
    let output = "";
    child.stdout.on("data", (chunk) => { output += chunk; });
    child.stderr.on("data", (chunk) => { output += chunk; });
    child.on("error", reject);
    child.on("close", (code) => resolve({ code, output }));
  });
}

async function serveIndex(entries, callback) {
  const server = createServer((_req, res) => {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ entries }));
  });
  await new Promise((resolve) => server.listen(0, resolve));
  try {
    return await callback(server.address().port);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
}

function snapshotArgs(port, out, extra = []) {
  return ["scripts/qa/snap-stories.mjs", "--port", String(port), "--out", out,
    "--mode", "light", "--viewport", "desktop", ...extra];
}

function sentinel() {
  const out = join(temp, "snaps");
  const dir = join(out, "light", "desktop");
  mkdirSync(dir, { recursive: true });
  const file = join(dir, "old.png");
  writeFileSync(file, "원본");
  return { out, file };
}

describe("스크린샷 보존", () => {
  it("스토리 0건과 필터 결과 0건은 삭제 전에 실패한다", async () => {
    const { out, file } = sentinel();
    for (const [entries, extra] of [
      [{}, []],
      [{ one: { type: "story", id: "one", title: "One" } }, ["--filter", "missing"]],
    ]) {
      const result = await serveIndex(entries, (port) => run(snapshotArgs(port, out, extra)));
      expect(result.code).toBe(1);
      expect(result.output).toContain("촬영할 스토리가 없다");
      expect(readFileSync(file, "utf8")).toBe("원본");
    }
  }, 30000);

  it("서버 연결 또는 브라우저 실행 실패 시 기존 PNG를 보존한다", async () => {
    const { out, file } = sentinel();
    const port = await serveIndex({}, (number) => number);
    const disconnected = await run(snapshotArgs(port, out));
    expect(disconnected.code).toBe(1);
    expect(readFileSync(file, "utf8")).toBe("원본");

    const patch = join(temp, "fail-browser.mjs");
    writeFileSync(patch, `import { chromium } from ${JSON.stringify(import.meta.resolve("playwright"))};\nchromium.launch = async () => { throw new Error("browser launch test"); };\n`);
    const entries = { one: { type: "story", id: "one", title: "One" } };
    const failed = await serveIndex(entries, (number) => run([
      "--import", patch, ...snapshotArgs(number, out),
    ]));
    expect(failed.code).toBe(1);
    expect(failed.output).toContain("browser launch test");
    expect(readFileSync(file, "utf8")).toBe("원본");
  }, 30000);
});

describe("테마별 스크린샷", () => {
  /** quiet와 terminal만 있는 Storybook 흉내. broken 스토리는 오류 화면을 낸다. 연 화면의 globals를 모은다. */
  async function snapThemes(theme, out, { ids = ["one"], extra = [] } = {}) {
    const opened = [];
    const server = createServer((req, res) => {
      const url = new URL(req.url, "http://localhost");
      if (url.pathname === "/index.json")
        return res.end(JSON.stringify({ entries: ids.map((id) => ({ type: "story", id, title: id })) }));
      if (url.pathname === "/iframe.html") opened.push(url.searchParams.get("globals"));
      res.writeHead(200, { "content-type": "text/html" });
      res.end(`<style>[data-theme="quiet"] { color: red } @media all { [data-theme=terminal] p { color: red } }</style>
        <body class="${url.searchParams.get("id") === "broken" ? "sb-show-errordisplay" : "sb-show-main"}"><div id="storybook-root"><p>one</p></div></body>`);
    });
    await new Promise((resolve) => server.listen(0, resolve));
    try {
      return { ...(await run(snapshotArgs(server.address().port, out, ["--theme", theme, ...extra]))), opened };
    } finally {
      await new Promise((resolve) => server.close(resolve));
    }
  }

  it("고른 테마로 열어 테마 폴더에 저장하고 기본 테마의 결과는 그대로 둔다", async () => {
    const { out, file } = sentinel();
    const result = await snapThemes("terminal", out);
    expect(result.output).toContain("스토리 1건 촬영, 실패 0건");
    expect(result.code).toBe(0);
    expect(result.opened.at(-1)).toBe("colorMode:light;theme:terminal");
    expect(existsSync(join(out, "terminal", "light", "desktop", "one.png"))).toBe(true);
    expect(existsSync(join(out, "failures-terminal-light-desktop.json"))).toBe(true);
    expect(existsSync(join(out, "light", "desktop", "one.png"))).toBe(false);
    expect(readFileSync(file, "utf8")).toBe("원본");
  }, 30000);

  it("all은 열린 Storybook에 있는 테마를 모두 찍는다", async () => {
    const out = join(temp, "snaps");
    const result = await snapThemes("all", out);
    expect(result.code).toBe(0);
    expect(result.opened.slice(1)).toEqual(["default", "quiet", "terminal"].map((name) => `colorMode:light;theme:${name}`));
    for (const dir of ["", "quiet", "terminal"]) expect(existsSync(join(out, dir, "light", "desktop", "one.png"))).toBe(true);
  }, 30000);

  it("첫 스토리가 깨져도 테마를 확인하고 나머지를 찍는다", async () => {
    const out = join(temp, "snaps");
    const result = await snapThemes("terminal", out, { ids: ["broken", "one"], extra: ["--allow-failures"] });
    expect(result.code).toBe(0);
    expect(existsSync(join(out, "terminal", "light", "desktop", "one.png"))).toBe(true);
    const failures = JSON.parse(readFileSync(join(out, "failures-terminal-light-desktop.json"), "utf8"));
    expect(failures.map(({ id }) => id)).toEqual(["broken"]);
  }, 30000);

  it("열린 Storybook에 없는 테마는 기존 PNG를 지우기 전에 거부한다", async () => {
    const out = join(temp, "snaps");
    const dir = join(out, "carrot", "light", "desktop");
    mkdirSync(dir, { recursive: true });
    writeFileSync(join(dir, "old.png"), "원본");
    for (const [theme, name] of [["terminal,carrot", "carrot"], ["terminal,", "(빈 이름)"]]) {
      const result = await snapThemes(theme, out);
      expect(result.code).toBe(1);
      expect(result.output).toContain(`이 Storybook에 없는 테마: ${name}. 쓸 수 있는 이름: all, default, quiet, terminal`);
      expect(readFileSync(join(dir, "old.png"), "utf8")).toBe("원본");
      expect(existsSync(join(out, "terminal"))).toBe(false);
    }
  }, 30000);
});

describe("스크린샷 비교 경로", () => {
  it("존재하지 않는 출력의 조상 심볼릭 링크가 입력을 가리키면 거부한다", async () => {
    const a = join(temp, "a");
    const b = join(temp, "b");
    const link = join(temp, "alias");
    mkdirSync(a);
    mkdirSync(b);
    symlinkSync(a, link);
    const file = join(a, "old.png");
    writeFileSync(file, "원본");
    const result = await run(["scripts/qa/diff-snaps.mjs", a, b, "--out", join(link, "new", "diff")]);
    expect(result.code).toBe(2);
    expect(result.output).toContain("겹칠 수 없다");
    expect(readFileSync(file, "utf8")).toBe("원본");
  });

  it("심볼릭 링크 뒤의 ..도 실제 경로를 기준으로 검사한다", async () => {
    const parent = join(temp, "parent");
    const a = join(parent, "a");
    const child = join(parent, "child");
    const b = join(temp, "b");
    const link = join(temp, "alias");
    mkdirSync(a, { recursive: true });
    mkdirSync(child);
    mkdirSync(b);
    symlinkSync(child, link);
    const result = await run(["scripts/qa/diff-snaps.mjs", a, b, "--out", `${link}/../a/new`]);
    expect(result.code).toBe(2);
    expect(result.output).toContain("겹칠 수 없다");
  });

  it("없는 입력 폴더는 인자 오류로 구분한다", async () => {
    const b = join(temp, "b");
    mkdirSync(b);
    const result = await run(["scripts/qa/diff-snaps.mjs", join(temp, "missing"), b]);
    expect(result.code).toBe(2);
    expect(result.output).toContain("비교 대상 폴더가 없다");
  });
});
