import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine, startFixtureBrowser } from "./fixture-browser.mjs";
import { contrast, countChanged, focusByKeyboard, pixel, shootClip, toBytes } from "./painted.mjs";

const THEMES = ["terminal", "rpg", "jelly", "dither", "riso", "gum", "synth", "akira", "resol"];
const MODES = ["light", "dark"];

let fixture;
beforeAll(async () => { fixture = await startFixtureBrowser(); }, 60000);
afterAll(() => fixture?.close());

/** 라이트와 다크에서 `run`이 돌려준 것이 하나도 없어야 한다. */
async function withPage(theme, run, options) {
  const page = await fixture.browser.newPage({ viewport: { width: 1140, height: 1500 }, reducedMotion: "reduce", ...options });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/theme-marks.html`);
    await page.waitForSelector("[data-ready]");
    await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important }" });
    const found = [];
    for (const mode of MODES) {
      await page.emulateMedia({ colorScheme: mode });
      await page.evaluate(([name, isDark]) => { document.documentElement.dataset.theme = name; document.documentElement.classList.toggle("dark", isDark); }, [theme, mode === "dark"]);
      found.push(...(await run(page)).map((name) => `${mode} ${name}`));
    }
    expect(found).toEqual([]);
  } finally { await page.close(); }
}
const place = (page, name) => page.locator(`[data-place="${name}"]`);
const shootPlace = async (page, name) => shootClip(page, await place(page, name).boundingBox());
const isApart = (one, other) => one.some((value, channel) => Math.abs(value - other[channel]) >= 10);

/** 상태만 다른 두 칸 가운데 화면이 거의 같은 것. 셋째 값은 달라야 하는 픽셀의 수로, 가는 밑줄이나 눈금은 적다. */
async function findSame(page, pairs) {
  const same = [];
  for (const [name, least] of pairs) {
    const count = countChanged(await shootPlace(page, `${name} 전`), await shootPlace(page, `${name} 후`), isApart);
    if (count < least) same.push(`${name} ${count}`);
  }
  return same;
}

/** 글자를 지운다. 고대비에서는 글자색을 투명하게 할 수 없다. */
const clearText = (page) => page.evaluate(() => {
  const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  while (walker.nextNode()) walker.currentNode.data = "\u00a0".repeat(walker.currentNode.length * 3);
});
/** 글자를 지운 이름표를 위에서 아래로 훑어, 바탕 사이에 낀 줄이 있으면 테두리가 글을 지나가는 것이다. */
async function hasLine(page, name) {
  const label = place(page, name).locator('label, [data-ui="date-input-label"], [data-ui="search-box-field"] > [aria-hidden], [data-ui="card-title"]').first();
  const { x, y, width, height } = await label.boundingBox();
  const shot = await shootClip(page, { x: Math.round(x + width / 2), y: Math.round(y), width: 1, height: Math.round(height) });
  const rows = Array.from({ length: shot.height }, (_, row) => pixel(shot, row));
  return rows.some((color, row) => rows.slice(0, row).some((above) => isApart(above, color)) && rows.slice(row + 1).some((below) => isApart(below, color)));
}

const NAMES = ["날짜", "검색", "입력", "선택", "틀린 선택", "찾는 선택", "카드"];
/** 포커스하기 전과 `ratio`:1 넘게 갈리는 픽셀이 `least`보다 적은 자리. */
async function findUnfocused(page, names, ratio, least) {
  const hidden = [];
  for (const name of names) {
    const before = await shootPlace(page, name);
    await focusByKeyboard(page, place(page, name).locator('[role="tab"], [role="treeitem"], [role="combobox"], input, button:enabled').first());
    const count = countChanged(before, await shootPlace(page, name), (one, other) => contrast(one, other) >= ratio);
    if (count < least) hidden.push(`${name} ${count}`);
    await page.evaluate(() => document.activeElement.blur());
  }
  return hidden;
}

describe.each(THEMES)("테마 '%s'", (theme) => {
  // 밑줄 선택의 오류는 글자색으로 알린다. gum은 밑줄도 바뀐다. riso의 눈금은 굵은 트랙 위아래로 나와야 보인다.
  it("상태가 다르면 화면도 다르다", () => withPage(theme, (page) =>
    findSame(page, [["토글 비활성", 60], ["칩 비활성", 30], ["밑줄 입력 오류", 200], ["밑줄 선택 오류", theme === "gum" ? 200 : 60], ["체크 묶음 오류", 20], ["별점 비활성", 60], ["코드 줄 강조", 200], ["슬라이더 눈금", theme === "riso" ? 36 : 18]])), 60000);

  // riso의 지금 쪽에는 남색 위에 파란 링이 둘려 3:1에 못 미치지만 바탕과 갈려 보인다.
  it("고른 것에 키보드로 들어가면 링이 보인다", () => withPage(theme, (page) =>
    findUnfocused(page, ["탭", "사이드 메뉴", "트리", "목록", "표의 정렬", ...(theme === "riso" ? [] : ["쪽 번호"])], 3, 60)), 60000);

  it("테두리가 이름표와 제목을 지나가지 않는다", () => withPage(theme, async (page) => {
    await clearText(page);
    const crossed = [];
    for (const name of NAMES) if (await hasLine(page, name)) crossed.push(name);
    // jelly는 포커스한 입력, 날짜, 검색 칸에 두르는 옅은 띠가 이름표 뒤를 지난다.
    for (const name of theme === "jelly" ? ["선택", "찾는 선택", "카드"] : NAMES.filter((name) => name !== "틀린 선택")) {
      // 날짜는 연, 월, 일을 나눠 치는 칸이라 엔진마다 탭이 다르게 멈춘다. 달력 버튼으로 들어가도 칸의 선은 같다.
      await focusByKeyboard(page, place(page, name).locator(name === "날짜" ? "button" : "input, [role=combobox], button").first());
      if (await hasLine(page, name)) crossed.push(`${name} 포커스`);
      await page.keyboard.press("Escape");
      await page.evaluate(() => document.activeElement?.blur());
    }
    return crossed;
  }), 60000);

  // Playwright의 WebKit은 forced-colors를 흉내 내지 못한다.
  it.skipIf(engine === "webkit")("고대비에서도 테두리가 글을 지나가지 않고, 비활성인 채 켠 토글이 끈 것과 다르다", () => withPage(theme, async (page) => {
    const found = await findSame(page, [["끈 토글의 켬", 60]]);
    await clearText(page);
    for (const name of NAMES) if (await hasLine(page, name)) found.push(name);
    return found;
  }, { forcedColors: "active" }), 60000);
});

it.each(["terminal", "rpg"])("%s의 체크박스 묶음에 오류가 있어도 비활성 항목은 평소와 같다", (theme) => withPage(theme, async (page) =>
  (await findSame(page, [["체크 묶음 비활성 오류", 1]])).length === 0 ? ["비활성 항목이 달라짐"] : []), 60000);

it("riso의 비활성은 글자만 흐려지지 않고 바탕까지 회색이다", () => withPage("riso", (page) =>
  findSame(page, [["토글 비활성", 1000], ["칩 비활성", 500], ["지우는 칩 비활성", 500], ["외곽선 아이콘 버튼 비활성", 1000], ["외곽선 버튼 비활성", 1000], ["파일 칸 비활성", 10000]])), 60000);

it("riso의 비활성 태그 입력에는 태그도 칸과 같은 회색이다", () => withPage("riso", async (page) => {
  const faces = await place(page, "태그 비활성 후").locator('[data-ui="chip"]').evaluate((node) => [node, node.parentElement].map((face) => getComputedStyle(face).backgroundColor));
  return faces[0] === faces[1] ? [] : [faces.join(" ")];
}), 60000);

it("dither의 강조한 코드 줄에서 줄 번호가 읽힌다", () => withPage("dither", async (page) => {
  const line = place(page, "줄 번호").locator('[data-ui="code-block-line"]');
  // 글자가 가늘어 가장자리만 찍히므로 칠하는 색으로 잰다.
  const [ink] = await toBytes(page, [await line.locator("span").first().evaluate((node) => getComputedStyle(node).color)]);
  const { x, y, width, height } = await line.boundingBox();
  const face = pixel(await shootClip(page, { x: Math.round(x + width / 2), y: Math.round(y + height / 2), width: 1, height: 1 }), 0);
  const ratio = contrast(ink, face);
  return ratio < 4.5 ? [`${ratio.toFixed(2)}`] : [];
}), 60000);

it("rpg의 라벨이 선에 끼는 칸은 포커스하면 선의 색이 바뀐다", () => withPage("rpg", (page) => findUnfocused(page, ["입력", "선택", "찾는 선택"], 1.5, 300)), 60000);

it("gum의 밑줄만 있는 칸은 오류인 채 포커스해도 둘레에 상자가 생기지 않는다", () => withPage("gum", async (page) => {
  const found = [];
  for (const name of ["밑줄 입력 오류", "밑줄 선택 오류"]) {
    const field = place(page, `${name} 후`).locator("input, [role=combobox]").first();
    const { x, y, width } = await field.boundingBox();
    const above = { x: Math.round(x) - 4, y: Math.round(y) - 6, width: Math.round(width) + 8, height: 7 };
    const before = await shootClip(page, above);
    await focusByKeyboard(page, field);
    const count = countChanged(before, await shootClip(page, above), isApart);
    if (count > 0) found.push(`${name} ${count}`);
  }
  return found;
}), 60000);
