import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, extname, join, relative, resolve } from "node:path";

const SCRIPT_EXTENSIONS = new Set([".js", ".jsx", ".ts", ".tsx", ".mjs", ".mts", ".cjs", ".cts", ".vue", ".mdx"]);
const STYLE_EXTENSIONS = new Set([".css", ".scss", ".sass", ".less", ".pcss"]);
const IGNORED_FOLDERS = new Set(["node_modules", "dist", "build", "out", "coverage", "storybook-static"]);

function* walk(folder) {
  for (const item of readdirSync(folder, { withFileTypes: true })) {
    if (item.name.startsWith(".") && item.name !== ".storybook") continue;
    const path = join(folder, item.name);
    if (item.isDirectory()) {
      if (!IGNORED_FOLDERS.has(item.name)) yield* walk(path);
    } else if (item.isFile()) yield path;
  }
}

const stripComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'`])\/\/.*$/gm, "$1");

/** 파일이 불러오는 이 패키지의 경로와 이름. 타입만 가져오는 import는 실행에 영향이 없으므로 뺀다. */
function readImports(text, packageName) {
  const source = stripComments(text);
  const name = packageName.replace(/[/\\^$*+?.()|[\]{}]/g, "\\$&");
  const path = `["'](${name}(?:/[^"']+)?)["']`;
  const imports = [];
  for (const [, type, clause, specifier] of source.matchAll(
    new RegExp(`\\b(?:import|export)\\s+(type\\s+)?([\\w$*{}\\s,]*?)\\s*from\\s*${path}`, "g"),
  )) {
    if (type) continue;
    const braces = clause.match(/\{([\s\S]*)\}/)?.[1];
    const names = (braces ?? "").split(",").map((item) => item.trim()).filter(Boolean);
    const values = names.filter((item) => !item.startsWith("type ")).map((item) => item.split(/\s+as\s+/)[0]);
    if (names.length > 0 && values.length === 0) continue;
    imports.push({ specifier, names: values });
  }
  for (const [, specifier] of source.matchAll(new RegExp(`(?:\\bimport\\s*\\(?|\\brequire\\s*\\()\\s*${path}`, "g")))
    imports.push({ specifier, names: [] });
  return imports;
}

/** 프로젝트에서 보이는 설치 버전. pnpm·yarn PnP도 다루도록 파일 탐색과 require를 함께 쓴다. */
function findInstalledVersion(name, project) {
  for (let folder = project; ; folder = dirname(folder)) {
    const path = join(folder, "node_modules", name, "package.json");
    if (existsSync(path)) return JSON.parse(readFileSync(path, "utf8")).version;
    if (dirname(folder) === folder) break;
  }
  try {
    createRequire(join(project, "package.json")).resolve(name);
    return "unknown";
  } catch (error) {
    return error.code === "ERR_PACKAGE_PATH_NOT_EXPORTED" ? "unknown" : undefined;
  }
}

/** peer 범위는 전부 `>=주.부.수` 꼴이고 뒤는 생략할 수 있다. */
function satisfies(version, range) {
  if (version === "unknown") return true;
  const required = range.replace(">=", "").split(".").map(Number);
  const installed = version.split(".").map((part) => Number.parseInt(part, 10));
  const index = required.findIndex((part, position) => part !== installed[position]);
  return index === -1 || installed[index] > required[index];
}

export function runDoctor([folder = "."], { packageRoot, manifest, packageJson, cwd }) {
  const project = resolve(cwd, folder);
  if (!existsSync(project)) {
    console.error(`폴더가 없습니다: ${project}`);
    return 1;
  }
  const { name: packageName, peerDependencies, peerDependenciesMeta } = packageJson;
  const optionalPeers = Object.keys(peerDependenciesMeta);
  const entryOf = new Map(manifest.entries.map((entry) => [entry.specifier, entry]));
  /** 완성된 테마의 CSS와 `extends`에 쓰는 테마 값. 컴포넌트가 아니라 문서 목록에는 없다. */
  const isThemePath = (specifier) =>
    specifier === `${packageName}/themes` ||
    (specifier.startsWith(`${packageName}/themes/`) && specifier.endsWith(".css") && existsSync(join(packageRoot, "dist", specifier.slice(packageName.length))));
  const ownerOf = (name) => manifest.entries.find((entry) => entry.exports.includes(name));

  const problems = [];
  const neededBy = new Map();
  const need = (peer, reason) => neededBy.set(peer, (neededBy.get(peer) ?? new Set()).add(reason));
  const rootNames = new Set();
  let hasStyles = false;
  let importCount = 0;

  for (const path of walk(project)) {
    const extension = extname(path);
    if (STYLE_EXTENSIONS.has(extension)) {
      hasStyles ||= stripComments(readFileSync(path, "utf8")).includes(`${packageName}/styles.css`);
      continue;
    }
    if (!SCRIPT_EXTENSIONS.has(extension)) continue;
    const text = readFileSync(path, "utf8");
    if (!text.includes(packageName)) continue;
    for (const { specifier, names } of readImports(text, packageName)) {
      if (specifier === `${packageName}/styles.css`) hasStyles = true;
      else if (specifier === `${packageName}/tokens.css` || isThemePath(specifier)) continue;
      else if (specifier === packageName) {
        importCount += 1;
        names.forEach((name) => rootNames.add(name));
        optionalPeers.forEach((peer) => need(peer, packageName));
      } else if (entryOf.has(specifier)) {
        importCount += 1;
        entryOf.get(specifier).peers.forEach((peer) => need(peer, specifier));
      } else problems.push(`${relative(project, path)}: ${specifier} 경로가 없습니다. npx ${packageName} docs로 목록을 확인하세요.`);
    }
  }

  if (importCount === 0 && problems.length === 0) {
    console.log(`${packageName}를 가져오는 파일이 없습니다. 검사할 것이 없습니다.`);
    return 0;
  }
  if (!hasStyles) problems.push(`스타일을 불러오지 않습니다. 앱 진입점에 import "${packageName}/styles.css";를 추가하세요.`);

  const missing = [];
  for (const peer of ["react", "react-dom", ...neededBy.keys()]) {
    const range = peerDependencies[peer];
    const version = findInstalledVersion(peer, project);
    if (version === undefined) missing.push(peer);
    else if (!satisfies(version, range)) problems.push(`${peer} ${version}이 설치되어 있습니다. ${range}이 필요합니다.`);
  }
  if (missing.length > 0) {
    const reasons = missing.map((peer) => `  - ${peer}: ${neededBy.has(peer) ? [...neededBy.get(peer)].join(", ") : "항상 필요"}`);
    problems.push(`필요한 패키지가 없습니다.\n${reasons.join("\n")}\n  npm install ${missing.join(" ")}`);
    const owners = [...new Set([...rootNames].map(ownerOf).filter(Boolean))];
    const stillNeeded = new Set(owners.flatMap((entry) => entry.peers));
    if (owners.length > 0 && missing.some((peer) => neededBy.has(peer) && !stillNeeded.has(peer)))
      problems.push(
        `${packageName}에서 한꺼번에 가져오면 선택 패키지가 모두 필요합니다. 다음 경로로 바꾸면 줄일 수 있습니다: ${owners.map((entry) => entry.specifier).join(", ")}`,
      );
  }

  if (problems.length === 0) {
    console.log("문제가 없습니다.");
    return 0;
  }
  console.error(problems.map((text) => `✗ ${text}`).join("\n"));
  return 1;
}
