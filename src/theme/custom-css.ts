/** 테마의 `css` 칸. 선택자의 `:theme`을 그 테마의 범위로 바꾸고, 범위가 없어 앱 전체로 새는 규칙을 막는다. */

const MARK = /:theme(?![\w-])/g;
/** 이름만 등록하고 요소를 고르지 않는 규칙. */
const NAMED = /^@(property|(-webkit-)?keyframes)\s/;
/** 안쪽 규칙의 조건만 정하는 규칙. */
const GROUP = /^@(media|supports|container|layer)\b/;

interface Block {
  /** `{` 앞의 글. */
  head: string;
  body: string;
}

/** 따옴표 안의 글자를 건너뛰며 `from`부터 `isEnd`가 참인 자리를 찾는다. 없으면 -1이다. */
function find(css: string, from: number, isEnd: (character: string) => boolean): number {
  let quote = "";
  for (let index = from; index < css.length; index += 1) {
    const character = css[index]!;
    if (character === "\\") index += 1;
    else if (quote !== "") quote = character === quote ? "" : quote;
    else if (character === '"' || character === "'") quote = character;
    else if (isEnd(character)) return index;
  }
  return -1;
}

function readBlocks(css: string): Block[] {
  const blocks: Block[] = [];
  let start = 0;
  while (css.slice(start).trim() !== "") {
    const open = find(css, start, (character) => /[{};]/.test(character));
    const head = css.slice(start, open === -1 ? undefined : open).trim();
    if (css[open] !== "{" || head === "") throw new Error(`css: 규칙을 읽을 수 없습니다: ${(head || css.slice(start)).trim().slice(0, 80)}`);
    let depth = 0;
    const close = find(css, open, (character) => {
      if (character === "{") depth += 1;
      else if (character === "}") depth -= 1;
      return depth === 0;
    });
    if (close === -1) throw new Error(`css: 닫는 }가 없습니다: ${head.slice(0, 80)}`);
    blocks.push({ head, body: css.slice(open + 1, close) });
    start = close + 1;
  }
  return blocks;
}

/** 괄호 밖의 쉼표로 나눈다. `:is(a, b)`는 선택자 하나다. */
function splitSelectors(list: string): string[] {
  const selectors: string[] = [];
  let start = 0;
  let depth = 0;
  for (;;) {
    const comma = find(list, start, (character) => {
      if (/[([]/.test(character)) depth += 1;
      else if (/[)\]]/.test(character)) depth -= 1;
      return character === "," && depth === 0;
    });
    selectors.push(list.slice(start, comma === -1 ? undefined : comma).trim());
    if (comma === -1) return selectors;
    start = comma + 1;
  }
}

const withoutComments = (css: string) => css.replace(/\/\*[\s\S]*?\*\//g, "");

/** `:theme`이 없어 앱 전체에 걸리는 선택자가 있으면 오류를 낸다. */
export function checkCss(css: unknown): asserts css is string {
  if (typeof css !== "string") throw new Error("css: CSS 문자열로 적습니다.");
  const check = (source: string) => {
    for (const { head, body } of readBlocks(source)) {
      if (NAMED.test(`${head} `)) continue;
      if (GROUP.test(head)) {
        check(body);
        continue;
      }
      if (head.startsWith("@")) throw new Error(`css: ${head.split(/\s/)[0]}은 앱 전체에 걸리므로 테마에 적을 수 없습니다.`);
      const leaked = splitSelectors(head).find((selector) => selector.search(MARK) === -1);
      if (leaked !== undefined) throw new Error(`css: 선택자에 :theme이 없어 테마 밖에도 걸립니다: "${leaked}"`);
    }
  };
  check(withoutComments(css));
}

/** 주석과 줄 앞의 빈칸을 빼고 `:theme`을 테마의 범위로 바꾼다. 이름 없는 테마는 범위가 비어 있다. */
export function scopeCss(css: string, scope: string): string {
  return withoutComments(css)
    .replace(MARK, scope || ":where(*)")
    .replace(/\n\s*/g, "\n")
    .trim();
}
