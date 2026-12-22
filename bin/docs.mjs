import { readFileSync } from "node:fs";
import { join } from "node:path";

/** 대소문자와 구분 기호를 무시한다. `date-picker`, `DatePicker`, `datepicker`가 같은 이름이다. */
const normalize = (text) => text.toLowerCase().replace(/[\s_.-]/g, "");

function editDistance(a, b) {
  let previous = Array.from({ length: b.length + 1 }, (_, index) => index);
  for (let row = 1; row <= a.length; row += 1) {
    const current = [row];
    for (let column = 1; column <= b.length; column += 1)
      current[column] = Math.min(
        previous[column] + 1,
        current[column - 1] + 1,
        previous[column - 1] + (a[row - 1] === b[column - 1] ? 0 : 1),
      );
    previous = current;
  }
  return previous[b.length];
}

/** 이름, 제목, 내보내는 이름으로 문서를 찾는다. */
function findDocument(query, { topics, entries }) {
  const key = normalize(query);
  const topic = topics.find((item) => [item.name, item.title].some((name) => normalize(name) === key));
  if (topic) return { file: topic.file };
  const folder = entries.find((item) => [item.name, item.title].some((name) => normalize(name) === key));
  if (folder) return { file: folder.file };
  // Toolbar.Summary처럼 묶음 이름을 줘도 찾는다.
  const base = normalize(query.split(".")[0]);
  const owner = entries.find((item) => item.exports.some((name) => normalize(name) === key || normalize(name) === base));
  return owner && { file: owner.file, section: key };
}

function suggest(query, { topics, entries }) {
  const key = normalize(query);
  // 내보내는 이름을 먼저 넣어 button과 Button 중 Button만 남긴다.
  const names = new Map();
  for (const name of [...entries.flatMap((item) => item.exports), ...[...topics, ...entries].map((item) => item.name)])
    if (!names.has(normalize(name))) names.set(normalize(name), name);
  return [...names]
    .map(([target, name]) => {
      const isPartial = key.length >= 3 && (target.includes(key) || key.includes(target));
      return { name, distance: isPartial ? 1 : editDistance(key, target) };
    })
    .filter((item) => item.distance <= Math.max(2, Math.floor(key.length / 3)))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 5)
    .map((item) => item.name);
}

/**
 * 한 파일에 컴포넌트가 여럿이면(Table 등) 물어본 것만 남긴다.
 * 공통 안내와 함수·타입은 함께 보여 준다.
 */
function pickSection(text, section) {
  const [head, ...rest] = text.split(/\n(?=## )/);
  const heading = (part) => part.slice(3, part.indexOf("\n"));
  const isShared = (part) => ["언제 어떻게 쓰나", "테마로 바꿀 수 있는 자리", "함수와 값", "타입"].includes(heading(part));
  const components = rest.filter((part) => !isShared(part));
  const picked = components.filter((part) => normalize(heading(part)).startsWith(section));
  if (picked.length === 0 || picked.length === components.length) return text;
  const others = components.filter((part) => !picked.includes(part)).map(heading);
  const body = rest.filter((part) => isShared(part) || picked.includes(part));
  return `${[head, ...body].join("\n")}\n\n같은 문서의 다른 컴포넌트: ${others.join(", ")}\n`;
}

export function runDocs(queries, { packageRoot, manifest }) {
  if (queries.length === 0) {
    console.log(readFileSync(join(packageRoot, "llms.txt"), "utf8"));
    return 0;
  }
  let failed = false;
  for (const query of queries) {
    const found = findDocument(query, manifest);
    if (!found) {
      failed = true;
      const names = suggest(query, manifest);
      console.error(
        `"${query}" 문서가 없습니다.${names.length > 0 ? ` 혹시 이것인가요? ${names.join(", ")}` : ""}\n전체 목록은 npx @thewrong/ui docs로 봅니다.`,
      );
      continue;
    }
    const text = readFileSync(join(packageRoot, found.file), "utf8").replace(/^<!--.*-->\n+/, "");
    console.log(found.section ? pickSection(text, found.section) : text);
  }
  return failed ? 1 : 0;
}
