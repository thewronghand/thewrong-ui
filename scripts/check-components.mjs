#!/usr/bin/env node
/**
 * 컴포넌트가 지켜야 할 필수 사항을 검사한다.
 *
 *   npm run check:components              검사
 *   npm run check:components -- --write   새 이름표를 tests/fixtures/style-slots.json에 기록
 *
 * 규칙을 피해야 하면 아래 예외 목록에 이유와 함께 적는다. 더는 필요 없는 예외도 실패한다.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

import { createApiReader } from "./docs/read-api.mjs";
import { readModule, readSlots } from "./docs/read-slots.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
export const FIXTURE = "tests/fixtures/style-slots.json";

/** 자기 요소에 이름표를 붙이지 않는 컴포넌트와 이유. */
const NO_SLOT = {
  "responsive-overlay/ResponsiveOverlay": "화면 폭에 따라 `Modal`, `Drawer`, `BottomSheet`의 이름표를 쓴다",
  "animated-height/AnimatedHeight": "높이만 움직이고 보이는 모양이 없다",
  "context-menu/ContextMenu": "감싼 내용은 소비자 것이고 열리는 메뉴는 menu 이름표를 쓴다",
  "locale-provider/LocaleProvider": "글만 정하고 요소를 그리지 않는다",
  "month-range-picker/MonthRangePicker": "`DatePicker`와 같은 화면을 쓰고 그 이름표가 붙는다",
  "icon/Icon": "그림은 `data-icon`으로 바꾸고 색과 크기는 놓인 자리를 따른다",
  "typewriter-text/TypewriterText": "글자만 그려 부모의 모양을 따른다",
  "unstyled-button/UnstyledButton": "모양을 소비자가 정하는 버튼이다",
  "visually-hidden/VisuallyHidden": "화면에 보이지 않는다",
};

/** 고르는 기준이 필요 없는 컴포넌트와 이유. */
const NO_GUIDANCE = {};

/** `variant`나 `size`에 기본값이 없어도 되는 prop과 이유. */
const NO_DEFAULT = {
  "modal/Modal.size": "지정하지 않으면 내용의 폭에 맞춘다",
  "modal/StandardModal.size": "Modal과 같다",
  "responsive-overlay/ResponsiveOverlay.size": "Modal과 같다",
};

/** 테마가 바꿀 수 없게 만드는 가져오기와 대신 쓸 것. 감싼 파일 자신은 빼고 본다. */
const THEMELESS_IMPORTS = [
  { name: /from "lucide-react"/, wrapper: "_shared/icons.tsx", message: "아이콘은 @/components/_shared/icons에서 불러오세요. 새 아이콘은 src/theme/icons.ts와 icons.tsx에 더합니다" },
  { name: /import \{[^}]*\bFloatingPortal\b[^}]*\} from "@floating-ui\/react"/, wrapper: "_shared/floating-portal.tsx", message: "FloatingPortal은 @/components/_shared/floating-portal에서 불러오세요. 감싼 테마가 이어집니다" },
  { name: /\bcreatePortal\((?!\s*<ThemedPortalContent>)/, message: "createPortal 대신 @/lib/Portal의 Portal을 쓰세요. 감싼 테마가 이어집니다" },
  { name: /\buseReducedMotion\b/, wrapper: "_shared/themed-motion.ts", message: "useReducedMotion 대신 @/components/_shared/themed-motion의 useThemedMotion을 쓰세요. 시간은 seconds(), 스프링은 spring(), 자리를 옮기는 움직임은 move()로 감쌉니다" },
];

/** 테마가 닿지 않게 만드는 코드가 있으면 고치는 방법을 돌려준다. `id`는 src/components 아래의 경로다. */
export function findThemelessCode(id, text) {
  return THEMELESS_IMPORTS.filter(({ name, wrapper }) => id !== wrapper && name.test(text)).map(({ message }) => message);
}

/** 스크롤이 생기는 자리에 테마의 스크롤바가 붙었는지 본다. 스크롤바를 일부러 숨긴 자리는 넘어간다. */
export function isBareScroll(classes) {
  const names = classes.split(/\s+/);
  return names.some((name) => /(^|:)overflow-([xy]-)?(auto|scroll)$/.test(name)) && !names.some((name) => ["ui-scrollbar", "scroll-body-chrome-hidden"].includes(name));
}

/** 한글을 코드에 바로 적어도 되는 파일과 이유. */
const KOREAN_TEXT = {
  "icon/create-icon.tsx": "앱 개발자에게 던지는 오류다",
  "table/column-group-utils.ts": "앱 개발자에게 보이는 콘솔 경고다",
};

/** 시간을 숫자로 고정해도 되는 곳과 이유. */
const FIXED_DURATION = {};

/** 쓰지 않기로 한 이름과 대신 쓸 이름. docs/conventions.md 참고. */
const OLD_NAMES = {
  isOpen: "open",
  isDisabled: "disabled",
  isLoading: "loading",
  isRequired: "required",
  isChecked: "checked",
  onApply: "onValueChange",
  inputSize: "size",
  selectSize: "size",
  textareaSize: "size",
  onChange: "onValueChange나 onCheckedChange",
};
const OLD_SIZES = { sm: "small", md: "medium", lg: "large" };
const OLD_NAME_EXCEPTIONS = {
  "date-picker/DatePickerBody.onApply": "적용 버튼을 누른 때를 알리는 내부 화면이다. 값은 DatePicker가 onValueChange로 알린다",
};

/** 쓰지 않기로 한 이름을 고칠 이름과 함께 돌려준다. 네이티브 이벤트를 받는 onChange는 넘어간다. */
export function findOldNames({ name, type }) {
  const problems = [];
  if (Object.hasOwn(OLD_NAMES, name) && !(name === "onChange" && /Event/.test(type))) problems.push({ old: name, use: OLD_NAMES[name] });
  if (name === "size")
    for (const [old, use] of Object.entries(OLD_SIZES)) if (type.includes(`"${old}"`)) problems.push({ old, use });
  return problems;
}

function sourceFiles(folder) {
  return readdirSync(folder, { recursive: true })
    .filter((name) => /\.tsx?$/.test(name) && !/\.(test|stories)\.tsx?$/.test(name) && !/(^|[\\/])examples[\\/]/.test(name))
    .map((name) => join(folder, name));
}

/** 문자열과 JSX, `slot()` 호출, 한글로 적은 글을 구문 트리에서 찾는다. 주석과 문서 예시는 걸리지 않는다. */
export function readSource(path, text = readFileSync(path, "utf8")) {
  const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, path.endsWith("x") ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const slots = [];
  const strings = [];
  const handwritten = [];
  const korean = [];
  const visit = (node) => {
    if (ts.isCallExpression(node) && node.expression.getText() === "slot" && node.arguments[0])
      slots.push(ts.isStringLiteral(node.arguments[0]) ? node.arguments[0].text : undefined);
    if (ts.isStringLiteralLike(node)) strings.push(node.text);
    if ((ts.isStringLiteralLike(node) || ts.isJsxText(node) || ts.isTemplateHead(node) || ts.isTemplateMiddleOrTemplateTail(node)) && /[가-힣]/.test(node.text))
      korean.push(node.text.trim());
    if ((ts.isJsxAttribute(node) || ts.isPropertyAssignment(node)) && /^["']?data-ui["']?$/.test(node.name.getText()))
      handwritten.push(node.getText());
    ts.forEachChild(node, visit);
  };
  visit(file);
  return { slots, strings, handwritten, korean };
}

/** 이름표 하나를 `button`, `button variant:primary`, `button pending`처럼 펼친다. */
export function flattenSlots(slots) {
  return Object.entries(slots)
    .flatMap(([name, { values = {}, states = [] }]) => [
      name,
      ...Object.entries(values).flatMap(([key, items]) => items.map((item) => `${name} ${key}:${item}`)),
      ...states.map((state) => `${name} ${state}`),
    ])
    .sort();
}

/** 공개한 이름표가 사라졌는지, 새 이름표를 기록했는지 비교한다. */
export function compareSlots(recorded, current) {
  const removed = recorded.filter((name) => !current.includes(name));
  const added = current.filter((name) => !recorded.includes(name));
  return [
    ...removed.map(
      (name) => `이름표 "${name}"가 사라졌습니다. 이 이름을 쓰는 테마가 조용히 풀리므로 되돌리세요. 다음 주 버전에서 일부러 지우는 것이면 ${FIXTURE}에서 직접 지웁니다.`,
    ),
    ...added.map((name) => `새 이름표 "${name}"가 기록되지 않았습니다. 이름을 확인한 뒤 npm run check:components -- --write를 실행하세요.`),
  ];
}

/** 예제가 가져올 수 있는 것. 앱에 그대로 복사해 쓸 수 있어야 한다. */
const EXAMPLE_IMPORTS = /^(@thewrong\/ui\/[\w-]+|react|react-hot-toast)$/;

/** 예제 파일 하나가 복사해서 쓸 수 있고 제목이 있는지 본다. */
export function findExampleProblems(text) {
  const problems = [];
  if (!/\/\*\*(?:(?!\*\/)[\s\S])*[\p{L}\p{N}](?:(?!\*\/)[\s\S])*\*\/\nexport default function /u.test(text))
    problems.push("export default function 바로 위에 JSDoc으로 제목을 적으세요. 소개 사이트에 나옵니다");
  for (const [, from] of text.matchAll(/\b(?:from|import)\s+["']([^"']+)["']/g))
    if (!EXAMPLE_IMPORTS.test(from)) problems.push(`"${from}" 대신 @thewrong/ui/<이름>에서 가져오세요. 앱에 복사해도 그대로 돌아야 합니다`);
  if (/\bclassName=/.test(text)) problems.push("className 대신 Stack, Grid나 style을 쓰세요. Tailwind가 없는 앱에서도 같은 모양이어야 합니다");
  return problems;
}

/** 필수 사항을 어긴 곳을 고치는 방법과 함께 돌려준다. */
export async function findComponentProblems(root = ROOT) {
  const problems = [];
  const src = join(root, "src");
  const slots = readSlots(root);
  const { peerDependenciesMeta } = JSON.parse(readFileSync(join(root, "package.json"), "utf8"));
  const reader = createApiReader(root, Object.keys(peerDependenciesMeta));
  const barrel = readFileSync(join(src, "index.ts"), "utf8");
  const choosing = readFileSync(join(root, "docs/choosing.md"), "utf8");
  const usedExceptions = new Set();
  /** 예외 목록에 있으면 넘어가되, 쓰인 예외를 기억한다. */
  const isExcepted = (list, name) => {
    if (!Object.hasOwn(list, name)) return false;
    usedExceptions.add(`${name}: ${list[name]}`);
    return true;
  };

  const componentFolders = readdirSync(join(src, "components"), { withFileTypes: true })
    .filter((item) => item.isDirectory() && item.name !== "_shared")
    .map((item) => item.name);
  const sources = new Map(
    [...componentFolders, "_shared"].map((folder) => [
      folder,
      new Map(sourceFiles(join(src, "components", folder)).map((path) => [path, readSource(path)])),
    ]),
  );

  for (const folder of componentFolders) {
    const at = `src/components/${folder}`;
    const files = readdirSync(join(root, at));
    if (!files.includes("index.ts")) problems.push(`${at}: index.ts가 없습니다. 공개할 컴포넌트를 내보내세요.`);
    if (!files.includes("guide.md")) problems.push(`${at}: guide.md가 없습니다. title, category, summary와 사용 기준을 적으세요.`);
    if (!files.some((name) => name.endsWith(".stories.tsx"))) problems.push(`${at}: *.stories.tsx가 없습니다. 상태를 보여 주는 스토리를 추가하세요.`);
    const examples = files.includes("examples") ? readdirSync(join(root, at, "examples")).filter((name) => name.endsWith(".tsx")) : [];
    if (!examples.includes("basic.tsx")) problems.push(`${at}: examples/basic.tsx가 없습니다. 소개 사이트와 스토리북이 함께 쓰는 대표 예제를 만드세요.`);
    const stories = files.filter((name) => name.endsWith(".stories.tsx")).map((name) => readFileSync(join(root, at, name), "utf8")).join("\n");
    for (const name of examples) {
      for (const message of findExampleProblems(readFileSync(join(root, at, "examples", name), "utf8"))) problems.push(`${at}/examples/${name}: ${message}.`);
      if (!stories.includes(`"./examples/${name.replace(/\.tsx$/, "")}"`)) problems.push(`${at}/examples/${name}: 이 예제를 불러오는 스토리가 없습니다. 스토리북에서도 테스트되게 추가하세요.`);
    }
    if (!barrel.includes(`"./components/${folder}"`)) problems.push(`src/index.ts: "./components/${folder}"를 내보내지 않습니다.`);

    for (const [path, { slots: used, strings, handwritten }] of sources.get(folder)) {
      const file = path.slice(root.length + 1);
      for (const text of handwritten) problems.push(`${file}: ${text}를 직접 쓰지 말고 slot()을 쓰세요.`);
      if (used.includes(undefined)) problems.push(`${file}: slot()의 이름은 문자열로 바로 적어야 검사할 수 있습니다.`);
      for (const text of strings) {
        const classes = text.split(/\s+/);
        if (classes.some((name) => /(^|:)bg-primary$/.test(name)) && classes.some((name) => /(^|:)text-fg-inverse$/.test(name)))
          problems.push(`${file}: bg-primary 위의 글자색은 text-fg-on-primary입니다. 밝은 강조색에서 text-fg-inverse는 읽을 수 없습니다.`);
        if (classes.some((name) => /(^|:)text-primary$/.test(name)))
          problems.push(`${file}: 강조색 글자는 text-primary-fg입니다. 밝은 강조색에서 text-primary는 읽을 수 없습니다.`);
      }
    }
  }

  for (const [folder, files] of sources)
    for (const [path, { strings, korean }] of files) {
      const file = path.slice(root.length + 1);
      const id = path.slice(join(src, "components").length + 1);
      const text = readFileSync(path, "utf8");
      for (const message of findThemelessCode(id, text)) problems.push(`${file}: ${message}.`);
      if (korean.length > 0 && !isExcepted(KOREAN_TEXT, id))
        problems.push(`${file}: 컴포넌트가 쓰는 글 "${korean[0]}"을 코드에 바로 적지 말고 src/locale/en.ts와 ko.ts에 더한 뒤 useMessages()로 읽으세요.`);
      if (folder !== "_shared" && strings.some((item) => /(^|[\s:])duration-\d/.test(item)) && !isExcepted(FIXED_DURATION, id))
        problems.push(`${file}: duration-숫자 대신 duration-control이나 duration-(--duration-fast)를 쓰세요. 테마의 motion이 바꿀 수 있어야 합니다.`);
      if (strings.some(isBareScroll)) problems.push(`${file}: overflow-auto를 쓰는 className에 ui-scrollbar를 함께 적으세요. 테마의 스크롤바가 붙습니다.`);
    }
  const iconSource = readFileSync(join(src, "components/_shared/icons.tsx"), "utf8");
  const drawn = [...iconSource.matchAll(/themed\("([\w-]+)"/g)].map(([, name]) => name);
  const { ICONS } = readModule(root, "src/theme/icons.ts");
  for (const name of ICONS) if (!drawn.includes(name)) problems.push(`src/theme/icons.ts: "${name}" 아이콘이 src/components/_shared/icons.tsx에 없습니다.`);

  const usedSlots = new Map();
  for (const [folder, files] of sources)
    for (const { slots: names } of files.values())
      for (const name of names) if (name) usedSlots.set(name, new Set([...(usedSlots.get(name) ?? []), folder]));
  for (const [name, { of }] of Object.entries(slots)) {
    if (!componentFolders.includes(of)) problems.push(`src/theme/slots.ts: "${name}"의 of가 없는 폴더입니다: ${of}`);
    const folders = usedSlots.get(name);
    if (!folders) problems.push(`src/theme/slots.ts: "${name}" 이름표를 붙인 곳이 없습니다. slot("${name}")을 붙이거나 목록에서 빼세요.`);
    else if (!folders.has(of) && !folders.has("_shared")) problems.push(`src/theme/slots.ts: "${name}" 이름표의 of는 ${of}인데 실제로는 ${[...folders].join(", ")}에 붙어 있습니다.`);
  }

  for (const folder of reader.folders) {
    const components = reader.read(folder).entries.filter((item) => item.kind === "component");
    if (components.length > 0 && !components.some((item) => new RegExp(`\`${item.name.split(".")[0]}[\`.]`).test(choosing)) && !isExcepted(NO_GUIDANCE, folder))
      problems.push(`docs/choosing.md: 언제 고르는지 적혀 있지 않습니다: ${components.map((item) => item.name).join(", ")}. 비슷한 것과 비교한 한 줄을 추가하세요.`);
    for (const { name, members, source } of components) {
      const id = `${folder}/${name}`;
      // 다른 컴포넌트를 조합해 그리면 그 컴포넌트의 이름표가 붙는다.
      const file = sources.get(folder)?.get(join(root, source));
      const isOwn = file && (file.slots.length > 0 || rendersSlotted(join(root, source), sources, slots));
      if (!isOwn && !isExcepted(NO_SLOT, id))
        problems.push(
          `${source}: ${name}에 테마 이름표가 없습니다. src/theme/slots.ts에 등록하고 {...slot("${folder}")}을 {...props} 앞에 펼치세요. 모양이 없는 컴포넌트면 scripts/check-components.mjs의 NO_SLOT에 이유를 적습니다.`,
        );
      for (const member of members) {
        for (const { old, use } of findOldNames(member))
          if (!isExcepted(OLD_NAME_EXCEPTIONS, `${id}.${member.name}`))
            problems.push(`${source}: ${name}의 ${old} 대신 ${use} 이름을 쓰세요. docs/conventions.md 참고.`);
        if (["variant", "size"].includes(member.name) && member.default === undefined && !isExcepted(NO_DEFAULT, `${id}.${member.name}`))
          problems.push(`${source}: ${name}의 ${member.name}에 기본값이 없습니다. 구조 분해 기본값이나 @default를 적으세요.`);
      }
    }
  }

  const exceptions = [NO_SLOT, NO_GUIDANCE, NO_DEFAULT, KOREAN_TEXT, FIXED_DURATION, OLD_NAME_EXCEPTIONS].flatMap((list) => Object.entries(list));
  for (const [name, reason] of exceptions)
    if (!usedExceptions.has(`${name}: ${reason}`)) problems.push(`scripts/check-components.mjs: 이제 필요 없는 예외입니다. 지우세요: "${name}"`);

  const recorded = existsSync(join(root, FIXTURE)) ? JSON.parse(readFileSync(join(root, FIXTURE), "utf8")) : [];
  problems.push(...compareSlots(recorded, flattenSlots(slots)));
  return problems;
}

/** 이름표가 붙은 다른 컴포넌트를 그리는 파일인지 본다. */
function rendersSlotted(path, sources, slots) {
  const source = readFileSync(path, "utf8");
  const folders = new Set(Object.values(slots).map((item) => item.of));
  const files = [...sources.values()].flatMap((group) => [...group]);
  return [...source.matchAll(/import\s+(?!type)\{([^}]*)\}\s+from\s+"([^"]+)"/g)].some(([, names, from]) => {
    const isUsed = names.split(",").some((name) => new RegExp(`<${name.trim().replace(/^.* as /, "")}\\b`).test(source));
    if (!isUsed || from.endsWith("/_shared/slot")) return false;
    const folder = from.match(/^@\/components\/([\w-]+)$/)?.[1];
    if (folder) return folders.has(folder);
    const local = from.startsWith("./") && files.find(([file]) => file.replace(/\.tsx?$/, "") === join(dirname(path), from));
    return Boolean(local) && local[1].slots.length > 0;
  });
}

async function run() {
  if (process.argv.includes("--write")) {
    const current = flattenSlots(readSlots(ROOT));
    const path = join(ROOT, FIXTURE);
    const recorded = existsSync(path) ? JSON.parse(readFileSync(path, "utf8")) : [];
    // 사라진 이름은 남겨 둔다. 기록을 다시 만드는 것으로 검사를 지나칠 수 없게 한다.
    writeFileSync(path, `${JSON.stringify([...new Set([...recorded, ...current])].sort(), null, 2)}\n`);
  }
  const problems = await findComponentProblems();
  if (problems.length > 0) {
    console.error(`컴포넌트 필수 사항 ${problems.length}개가 빠졌습니다.\n\n${problems.map((text) => `- ${text}`).join("\n")}`);
    process.exitCode = 1;
  } else console.log("컴포넌트 필수 사항을 모두 지킵니다.");
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await run();
