import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { runDoctor } from "./doctor.mjs";

const CLI = resolve(process.cwd(), "bin/cli.mjs");
let project;

beforeEach(() => {
  project = mkdtempSync(join(tmpdir(), "thewrong-ui-cli-"));
});
afterEach(() => rmSync(project, { recursive: true, force: true }));

const run = (...args) => {
  const { status, stdout, stderr } = spawnSync(process.execPath, [CLI, ...args], { cwd: project, encoding: "utf8" });
  return { status, stdout, stderr };
};
const write = (path, text) => {
  mkdirSync(dirname(join(project, path)), { recursive: true });
  writeFileSync(join(project, path), text);
};
const install = (name, version) => write(`node_modules/${name}/package.json`, JSON.stringify({ name, version }));

describe("docs", () => {
  it("이름을 생략하면 목록을, 이름을 주면 대소문자와 구분 기호를 무시하고 찾는다", () => {
    expect(run("docs").stdout).toContain("# @thewrong/ui");
    for (const name of ["DatePicker", "date-picker", "datepicker"])
      expect(run("docs", name).stdout).toMatch(/^# DatePicker\n/);
    expect(run("docs", "conventions").stdout).toMatch(/^# 이름 규칙\n/);
  });

  it("컴포넌트가 여럿인 문서에서는 물어본 것만 보인다", () => {
    const { stdout } = run("docs", "PaginatedTable");
    expect(stdout).toContain("## PaginatedTable");
    expect(stdout).toContain("### TableColumn");
    expect(stdout).not.toContain("## AccordionTable");
    expect(stdout).toMatch(/같은 문서의 다른 컴포넌트: .*AccordionTable/);
  });

  it("없는 이름은 비슷한 이름을 제안하고 실패로 끝난다", () => {
    const { status, stderr } = run("docs", "Buton");
    expect(status).toBe(1);
    expect(stderr).toContain("Button");
  });
});

describe("init", () => {
  it("기존 내용을 보존하고 다시 실행해도 한 번만 넣는다", () => {
    write("AGENTS.md", "# 내 규칙\n");
    write("CLAUDE.md", "규칙\n");
    expect(run("init").stdout).toContain("@AGENTS.md");
    const first = readFileSync(join(project, "AGENTS.md"), "utf8");
    expect(first).toMatch(/^# 내 규칙\n\n<!-- thewrong-ui:start -->/);
    write("AGENTS.md", `${first.replace("npx @thewrong/ui doctor", "옛 명령")}\n# 뒤 규칙\n`);
    expect(run("init").status).toBe(0);
    expect(readFileSync(join(project, "AGENTS.md"), "utf8")).toBe(`${first}\n# 뒤 규칙\n`);
    expect(run("init").stdout).toContain("이미 최신");
  });

  it("표시가 짝이 맞지 않으면 파일을 바꾸지 않는다", () => {
    const text = "<!-- thewrong-ui:start -->\n내용\n";
    write("AGENTS.md", text);
    expect(run("init").status).toBe(1);
    expect(readFileSync(join(project, "AGENTS.md"), "utf8")).toBe(text);
  });
});

describe("doctor", () => {
  beforeEach(() => {
    install("react", "19.2.0");
    install("react-dom", "19.2.0");
  });

  it("폴더별 경로는 그 컴포넌트가 쓰는 패키지만 요구한다", () => {
    write("src/main.tsx", 'import "@thewrong/ui/styles.css";\nimport { Button } from "@thewrong/ui/button";\n');
    expect(run("doctor")).toMatchObject({ status: 0, stdout: "문제가 없습니다.\n" });
    write("src/page.tsx", 'import { Modal } from "@thewrong/ui/modal";\n');
    const { status, stderr } = run("doctor");
    expect(status).toBe(1);
    expect(stderr).toContain("npm install motion\n".trim());
    expect(stderr).not.toContain("@floating-ui/react");
    install("motion", "10.0.0");
    expect(run("doctor").stderr).toContain("motion 10.0.0이 설치되어 있습니다. >=11이 필요합니다.");
    install("motion", "12.0.0");
    expect(run("doctor").status).toBe(0);
  });

  it("완성된 테마를 불러오는 것은 받아들이고 없는 테마는 알린다", () => {
    // 저장소에는 빌드한 dist가 없으므로 패키지 폴더를 흉내 낸다.
    write("package/dist/themes/terminal.css", "");
    const readJson = (path) => JSON.parse(readFileSync(resolve(process.cwd(), path), "utf8"));
    const context = { packageRoot: join(project, "package"), manifest: readJson("docs/manifest.json"), packageJson: readJson("package.json"), cwd: project };
    const log = vi.spyOn(console, "log").mockImplementation(() => {});
    const error = vi.spyOn(console, "error").mockImplementation(() => {});
    write(
      "src/main.tsx",
      'import "@thewrong/ui/styles.css";\nimport "@thewrong/ui/themes/terminal.css";\nimport { carrot } from "@thewrong/ui/themes";\nimport { Button } from "@thewrong/ui/button";\n',
    );
    expect(runDoctor([], context)).toBe(0);
    expect(log).toHaveBeenCalledWith("문제가 없습니다.");
    write("src/theme.ts", 'import "@thewrong/ui/themes/terminl.css";\nimport "@thewrong/ui/themes/terminal";\n');
    expect(runDoctor([], context)).toBe(1);
    expect(error.mock.calls[0][0]).toContain("@thewrong/ui/themes/terminl.css 경로가 없습니다.");
    expect(error.mock.calls[0][0]).toContain("@thewrong/ui/themes/terminal 경로가 없습니다.");
    vi.restoreAllMocks();
  });

  it("수 버전까지 비교한다", () => {
    write("src/main.tsx", 'import "@thewrong/ui/styles.css";\nimport { Tooltip } from "@thewrong/ui/tooltip";\n');
    install("@floating-ui/react", "0.26.10");
    expect(run("doctor").stderr).toContain("@floating-ui/react 0.26.10이 설치되어 있습니다. >=0.26.28이 필요합니다.");
    for (const version of ["0.26.28", "0.27.0", "1.0.0"]) {
      install("@floating-ui/react", version);
      expect(run("doctor").status, version).toBe(0);
    }
  });

  it("루트에서 가져오면 모든 선택 패키지를 요구하고 폴더별 경로를 알려 준다", () => {
    write("src/main.tsx", 'import "@thewrong/ui/styles.css";\nimport {\n  Button,\n  Input as TextInput,\n} from "@thewrong/ui";\n');
    const { status, stderr } = run("doctor");
    expect(status).toBe(1);
    expect(stderr).toContain("@tanstack/react-virtual");
    expect(stderr).toContain("@thewrong/ui/button, @thewrong/ui/input");
  });

  it("빠진 스타일과 없는 경로를 찾고 주석과 타입 import는 무시한다", () => {
    write(
      "src/main.tsx",
      '// import "@thewrong/ui/styles.css";\n/* import { Table } from "@thewrong/ui/table"; */\nimport type { TableColumn } from "@thewrong/ui/table";\nimport { type SelectOption } from "@thewrong/ui/select";\nimport { Foo } from "@thewrong/ui/foo";\nimport { Badge } from "@thewrong/ui/badge";\n',
    );
    const { status, stderr } = run("doctor");
    expect(status).toBe(1);
    expect(stderr).toContain("src/main.tsx: @thewrong/ui/foo 경로가 없습니다.");
    expect(stderr).toContain('import "@thewrong/ui/styles.css"');
    expect(stderr).not.toContain("필요한 패키지가 없습니다");
    write("src/app.css", '@import "@thewrong/ui/styles.css";\n');
    expect(run("doctor").stderr).not.toContain("스타일을 불러오지 않습니다");
  });
});
