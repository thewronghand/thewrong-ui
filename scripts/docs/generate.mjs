import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import { createApiReader, SHARED_ENTRIES } from "./read-api.mjs";
import { readSlots } from "./read-slots.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "../..");
const CATEGORIES = ["폼", "오버레이", "날짜", "데이터", "레이아웃", "표시", "내비게이션", "유틸"];
const NOTICE = "<!-- npm run docs가 만드는 파일이다. 직접 고치지 말고 guide.md와 JSDoc을 고친다. -->";

/** 손으로 쓰는 공통 문서. llms.txt와 CLI에서 이름으로 찾는다. */
const TOPICS = [
  { name: "conventions", title: "이름 규칙", summary: "상태·값·크기 prop의 공통 이름과 이전 이름" },
  { name: "choosing", title: "컴포넌트 고르기", summary: "비슷한 컴포넌트 중 무엇을 쓸지와 지켜야 할 제약" },
  { name: "patterns", title: "화면 구성", summary: "설명 글, 버튼, 재확인, 안내 메시지, 배지, 로딩을 화면에 놓는 기준" },
  { name: "theming", title: "스타일과 테마", summary: "테마 만들기, 토큰 덮어쓰기, 다크 모드, 내장 테마, 내 Tailwind에서 쓰기" },
];

function readGuide(path) {
  if (!existsSync(path)) throw new Error(`${relative(ROOT, path)}가 없습니다. title, category, summary를 적은 안내를 추가하세요.`);
  const match = readFileSync(path, "utf8").match(/^---\n([\s\S]*?)\n---\n\n?([\s\S]*)$/);
  if (!match) throw new Error(`${relative(ROOT, path)}의 첫머리(---)를 읽을 수 없습니다.`);
  const meta = Object.fromEntries(
    match[1].split("\n").map((line) => {
      const index = line.indexOf(":");
      return [line.slice(0, index).trim(), line.slice(index + 1).trim()];
    }),
  );
  for (const key of ["title", "category", "summary"])
    if (!meta[key]) throw new Error(`${relative(ROOT, path)}에 ${key}가 없습니다.`);
  if (!CATEGORIES.includes(meta.category))
    throw new Error(`${relative(ROOT, path)}의 category는 ${CATEGORIES.join(", ")} 중 하나여야 합니다.`);
  return { ...meta, body: match[2].trim() };
}

const cell = (text) => text.replace(/\s*\n\s*/g, " ").replace(/\|/g, "\\|");
const code = (text) => `\`${text.replace(/\s*\n\s*/g, " ")}\``;
/** 표 안의 코드에서는 |를 이스케이프해야 열이 갈리지 않는다. */
const codeCell = (text) => cell(code(text));

function memberTable(members) {
  const rows = members
    .filter((item) => item.deprecated === undefined)
    .sort((a, b) => Number(b.required) - Number(a.required));
  if (rows.length === 0) return "";
  return [
    "| 이름 | 타입 | 기본값 | 설명 |",
    "|---|---|---|---|",
    ...rows.map(
      (item) =>
        `| ${codeCell(item.name)}${item.required ? " (필수)" : ""} | ${codeCell(item.type)} | ${item.default === undefined ? "" : codeCell(item.default.replace(/^`|`$/g, ""))} | ${cell(item.description)} |`,
    ),
  ].join("\n");
}

function renderComponent(item) {
  const deprecated = item.members.filter((member) => member.deprecated !== undefined);
  return [
    `## ${item.name}`,
    item.alias && `\`${item.alias}\`라는 이름으로도 내보낸다.`,
    item.description,
    item.example,
    memberTable(item.members),
    item.extendsNative && "표에 없는 네이티브 HTML 속성도 그대로 전달한다.",
    deprecated.length > 0 &&
      `이전 이름(동작하지만 새 코드에는 쓰지 않는다): ${deprecated.map((member) => `${code(member.name)} — ${cell(member.deprecated)}`).join(" / ")}`,
  ];
}

function renderFunction(item) {
  return [
    `### ${item.name}`,
    item.description,
    `\`\`\`ts\n${item.signatures.join("\n")}\n\`\`\``,
    item.example?.startsWith("```") ? item.example : item.example && `\`\`\`tsx\n${item.example}\n\`\`\``,
  ];
}

function renderType(item) {
  if (item.kind === "alias") return [`### ${item.name}`, item.description, `\`\`\`ts\ntype ${item.name} = ${item.type}\n\`\`\``];
  return [`### ${item.name}`, item.description, memberTable(item.members)];
}

/** 테마의 components에 쓸 수 있는 이름과 조건. */
function slotTable(slots) {
  if (slots.length === 0) return "";
  const rows = slots.map(([name, { values = {}, states = [] }]) => {
    const conditions = [...Object.entries(values).map(([key, items]) => `${key}:${items.join(" | ")}`), ...states];
    return `| ${code(name)} | ${conditions.map(codeCell).join(", ")} |`;
  });
  return `## 테마로 바꿀 수 있는 자리\n\n${["| 이름 | 조건 |", "|---|---|", ...rows].join("\n")}`;
}

function renderPage({ guide, specifier, api, slots }) {
  const components = api.entries.filter((item) => item.kind === "component");
  const functions = api.entries.filter((item) => item.kind === "function" || item.kind === "constant");
  // 컴포넌트 표와 겹치는 Props 타입과, 표에서 값을 이미 풀어 쓴 짧은 문자열 유니언은 적지 않는다.
  const types = api.entries.filter(
    (item) =>
      (item.kind === "type" && !item.name.endsWith("Props") && item.members.length > 0) ||
      (item.kind === "alias" && !item.name.endsWith("Props") && !/^("[^"]*"( \| )?)+$/.test(item.type)),
  );
  return `${[
    NOTICE,
    `# ${guide.title}`,
    `${guide.summary}.`,
    [
      "```tsx",
      `import { ${api.exportNames.slice(0, 4).join(", ")} } from "${specifier}";`,
      "```",
    ].join("\n"),
    api.peers.length > 0
      ? `함께 설치할 패키지: ${api.peers.map(code).join(", ")}`
      : "추가로 설치할 패키지가 없다.",
    guide.body && `## 언제 어떻게 쓰나\n\n${guide.body}`,
    ...components.flatMap(renderComponent),
    slotTable(slots),
    ...(functions.length > 0 ? ["## 함수와 값", ...functions.flatMap(renderFunction)] : []),
    ...(types.length > 0 ? ["## 타입", ...types.flatMap(renderType)] : []),
  ]
    .filter(Boolean)
    .join("\n\n")}\n`;
}

function renderIndex(intro, entries) {
  const link = (item) => `- [${item.title}](${item.file}): ${item.summary}. \`${item.specifier}\``;
  return `${[
    intro.trim(),
    "## 공통 문서",
    TOPICS.map((topic) => `- [${topic.title}](docs/${topic.name}.md): ${topic.summary}`).join("\n"),
    ...CATEGORIES.flatMap((category) => {
      const items = entries.filter((item) => item.category === category);
      return items.length > 0 ? [`## ${category}`, items.map(link).join("\n")] : [];
    }),
  ].join("\n\n")}\n`;
}

/** 생성할 파일의 경로와 내용. 디스크에는 쓰지 않는다. */
export function buildDocs(root = ROOT) {
  const { name: packageName, peerDependenciesMeta } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const reader = createApiReader(root, Object.keys(peerDependenciesMeta));
  const slots = Object.entries(readSlots(root));
  const files = new Map();
  const problems = [];
  const entries = [...reader.folders, ...SHARED_ENTRIES].map((folder) => {
    const isShared = SHARED_ENTRIES.includes(folder);
    const guide = readGuide(join(root, "src", isShared ? folder : join("components", folder), "guide.md"));
    const api = reader.read(folder);
    const specifier = `${packageName}/${folder}`;
    const file = `docs/components/${folder}.md`;
    for (const item of api.entries) {
      problems.push(...(item.mismatches ?? []).map((text) => `기본값이 다릅니다. ${text}`));
      if (item.kind === "component" && !item.description) problems.push(`${folder}: ${item.name}에 JSDoc 설명이 없습니다.`);
    }
    files.set(file, renderPage({ guide, specifier, api, slots: isShared ? [] : slots.filter(([, { of }]) => of === folder) }));
    return {
      name: folder,
      title: guide.title,
      category: guide.category,
      summary: guide.summary,
      specifier,
      file,
      peers: api.peers,
      exports: api.exportNames,
    };
  });
  if (problems.length > 0) throw new Error(problems.join("\n"));
  files.set("docs/manifest.json", `${JSON.stringify({ topics: TOPICS.map((topic) => ({ ...topic, file: `docs/${topic.name}.md` })), entries }, null, 2)}\n`);
  files.set("llms.txt", renderIndex(readFileSync(join(root, "scripts/docs/intro.md"), "utf8"), entries));
  return files;
}

/** 저장소에 있는 생성물이 소스와 다른 파일 목록. */
export function findStaleDocs(root = ROOT) {
  const files = buildDocs(root);
  const stale = [...files].filter(([file, text]) => !existsSync(join(root, file)) || readFileSync(join(root, file), "utf8") !== text).map(([file]) => file);
  const folder = join(root, "docs/components");
  const orphans = existsSync(folder)
    ? readdirSync(folder).map((name) => `docs/components/${name}`).filter((file) => !files.has(file))
    : [];
  return [...stale, ...orphans];
}

if (process.argv[1] === fileURLToPath(import.meta.url) && process.argv.includes("--check")) {
  const stale = findStaleDocs();
  if (stale.length > 0) {
    console.error(`소스와 다른 문서가 있습니다. npm run docs를 실행하세요.\n${stale.join("\n")}`);
    process.exitCode = 1;
  }
} else if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const files = buildDocs();
  rmSync(join(ROOT, "docs/components"), { recursive: true, force: true });
  mkdirSync(join(ROOT, "docs/components"), { recursive: true });
  for (const [file, text] of files) writeFileSync(join(ROOT, file), text);
  console.log(`문서 ${files.size}개를 만들었습니다.`);
}
