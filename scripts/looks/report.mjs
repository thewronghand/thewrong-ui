import { SCALE, STATES_SCALE } from "./capture.mjs";

const PLACES = ["전체 목록", "카드", "열린 모양", "모든 상태", "상태별 열린 모양"];
const MAX_ROWS = 40;
/** 보고서에서 그림 한 장의 최대 폭(px). 모든 상태는 작은 글자까지 읽히게 제 크기로 보인다. */
const MAX_WIDTH = 440;
const WIDE_PLACE = "모든 상태";
/** All states에서 찍은 자리. 배율이 다르다. */
export const STATE_PLACES = [WIDE_PLACE, "상태별 열린 모양"];
const escape = (text) => String(text).replace(/[&<>"']/g, (char) => `&#${char.charCodeAt(0)};`);
const nameLook = ({ theme, mode }) => `${theme} ${mode === "dark" ? "다크" : "라이트"}`;

/** 같은 곳의 변화를 모은다. 많은 테마에서 바뀐 것부터가 아니라 화면에 놓인 차례대로 둔다. */
export function groupChanges(changes) {
  const groups = new Map();
  for (const change of changes) {
    const key = `${change.place}/${change.name}`;
    if (!groups.has(key)) groups.set(key, { place: change.place, name: change.name, items: [] });
    groups.get(key).items.push(change);
  }
  return [...groups.values()].sort((a, b) => PLACES.indexOf(a.place) - PLACES.indexOf(b.place));
}

/** 어느 테마에서 바뀌었는지 짧게 적는다. 고른 테마만 봤으면 모두 바뀌었어도 이름을 적는다. */
export function describeLooks(items, { looks, isEveryTheme }) {
  if (isEveryTheme && items.length === looks.length) return "모든 테마";
  const themes = [...new Set(looks.map(({ theme }) => theme))];
  const modesOf = (theme, list) => list.filter((look) => look.theme === theme).map(({ mode }) => mode);
  const changed = items.map(({ look }) => look);
  return themes
    .filter((theme) => modesOf(theme, changed).length > 0)
    .map((theme) => (modesOf(theme, changed).length === modesOf(theme, looks).length ? theme : nameLook({ theme, mode: modesOf(theme, changed)[0] })))
    .join(", ");
}

const getKind = ({ before, after }) => (!before ? "새로 생김" : !after ? "없어짐" : "바뀜");

function writeNotes({ addedThemes, removedThemes, unopened, missing = [] }) {
  return [
    ...missing.map(({ name, side }) => `${name}: ${side}에 없어 비교하지 않음`),
    addedThemes.length > 0 && `main에 없는 테마라 비교하지 않음: ${addedThemes.join(", ")}`,
    removedThemes.length > 0 && `없어진 테마: ${removedThemes.join(", ")}`,
    ...unopened.map(({ name, sides }) => `${name}: ${sides.join("과 ")}에서 눌러도 열리지 않아 연 모양을 비교하지 못함`),
  ].filter(Boolean);
}

/** 알릴 것이 있는지. 바뀐 곳이 없어도 비교하지 못한 것이 있으면 알린다. */
export const hasNews = (result) => result.changes.length > 0 || writeNotes(result).length > 0;

/** PR 댓글과 실행 결과에 적을 글(Markdown). */
export function writeSummary(result) {
  const groups = groupChanges(result.changes);
  const notes = writeNotes(result).map((note) => `- ${note}`);
  if (groups.length === 0)
    return (notes.length > 0 ? [`### 비교한 곳에서는 바뀐 모양이 없지만 확인할 것 ${notes.length}개`, "", ...notes, ""] : ["### 모양이 바뀐 곳 없음", ""]).join("\n");
  const cell = (text) => text.replace(/[|\\`*_<>[\]]/g, (char) => `&#${char.charCodeAt(0)};`);
  const rows = groups.slice(0, MAX_ROWS).map(({ place, name, items }) => `| ${place} | ${cell(name)} | ${getKind(items[0])} | ${describeLooks(items, result)} |`);
  return [
    `### 모양이 바뀐 곳 ${groups.length}개`,
    "",
    "main과 이 PR의 소개 화면을 같은 기계에서 찍어 비교했습니다. 일부러 바꾼 것인지 확인해 주세요.",
    "",
    "| 자리 | 이름 | 변화 | 테마 |",
    "| --- | --- | --- | --- |",
    ...rows,
    ...(groups.length > MAX_ROWS ? ["", `그 밖에 ${groups.length - MAX_ROWS}개는 전후 사진에 있습니다.`] : []),
    ...(notes.length > 0 ? ["", ...notes] : []),
    "",
  ].join("\n");
}

const readSize = (png, scale) => ({ width: png.readUInt32BE(16) / scale, height: png.readUInt32BE(20) / scale });

/** 전, 후, 달라진 자리를 나란히 놓는다. 달라진 자리는 두 그림을 겹쳐 뺀 것이라 같은 곳은 검다. */
function writeLook({ place, look, before, after }) {
  const isWide = place === WIDE_PLACE;
  const shots = [["--before", before], ["--after", after]].filter(([, png]) => png).map(([variable, png]) => ({ variable, png, ...readSize(png, STATE_PLACES.includes(place) ? STATES_SCALE : SCALE) }));
  const width = Math.max(...shots.map((shot) => shot.width));
  const height = Math.max(...shots.map((shot) => shot.height));
  const scale = isWide ? 1 : Math.min(1, MAX_WIDTH / width);
  const draw = (label, layers, className = "") =>
    `<figure><figcaption>${label}</figcaption><div class="${className}" style="width:${width * scale}px;height:${height * scale}px;background-image:${layers.map(({ variable }) => `var(${variable})`).join()};background-size:${layers.map((layer) => `${layer.width * scale}px ${layer.height * scale}px`).join()}"></div></figure>`;
  const images = shots.map(({ variable, png }) => `${variable}:url(data:image/png;base64,${png.toString("base64")})`).join(";");
  return `<div class="look" style="${images}"><h3>${escape(nameLook(look))}</h3><div class="shots">${shots.map((shot) => draw(shot.variable === "--before" ? "전" : "후", [shot])).join("")}${shots.length === 2 ? draw("달라진 자리", shots, "difference") : ""}</div></div>`;
}

/** 전후 사진을 모두 담은 HTML 한 장. 다른 파일이 없어도 열린다. */
export function writeReport(result) {
  const sections = groupChanges(result.changes).map(({ place, name, items }) => {
    const [first, ...others] = items;
    return `<section><h2><small>${escape(place)}</small> ${escape(name)}</h2><p>${getKind(first)} · ${escape(describeLooks(items, result))}</p>${writeLook(first)}${
      others.length > 0 ? `<details><summary>다른 테마 ${others.length}장</summary>${others.map(writeLook).join("")}</details>` : ""
    }</section>`;
  });
  return `<!doctype html>
<html lang="ko">
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>모양이 바뀐 곳</title>
<style>
  :root { color-scheme: light dark; }
  body { max-width: 1400px; margin: 0 auto; padding: 24px 16px; font: 15px/1.5 system-ui, sans-serif; }
  h1 { font-size: 22px; }
  h2 { margin: 0; font-size: 17px; }
  h2 small, p, figcaption { color: GrayText; font-weight: 400; }
  h3 { margin: 16px 0 6px; font-size: 13px; }
  p { margin: 2px 0 0; }
  section { padding: 20px 0; border-top: 1px solid color-mix(in srgb, currentColor 20%, transparent); }
  details { margin-top: 12px; }
  .shots { display: flex; flex-wrap: wrap; gap: 16px; align-items: flex-start; }
  figure { max-width: 100%; margin: 0; overflow-x: auto; }
  figcaption { font-size: 12px; }
  figure > div { background-repeat: no-repeat; outline: 1px solid color-mix(in srgb, currentColor 20%, transparent); }
  .difference { background-color: black; background-blend-mode: difference; filter: brightness(4); }
</style>
<h1>모양이 바뀐 곳 ${sections.length}개</h1>
${writeNotes(result).map((note) => `<p>${escape(note)}</p>`).join("")}
${sections.join("\n")}
</html>
`;
}
