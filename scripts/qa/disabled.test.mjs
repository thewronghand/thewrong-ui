import { afterAll, beforeAll, expect, it } from "vitest";

import { startFixtureBrowser } from "./fixture-browser.mjs";
import { countChanged, shootClip } from "./painted.mjs";

const THEMES = ["", "carrot", "harbor", "ink", "terminal", "rpg", "paper", "jelly", "dither", "riso", "gum", "synth", "akira", "resol"];

let fixture;
beforeAll(async () => { fixture = await startFixtureBrowser(); }, 60000);
afterAll(() => fixture?.close());

async function withPage(run, { only = "", ...options } = {}) {
  const page = await fixture.browser.newPage({ viewport: { width: 1140, height: 1400 }, reducedMotion: "reduce", ...options });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/disabled.html?only=${only}`);
    await page.waitForSelector("[data-ready]", { state: "attached" });
    await run(page);
  } finally { await page.close(); }
}

it("비활성인 컴포넌트는 여백까지 금지 커서다", () => withPage(async (page) => {
  const wrong = await page.evaluate(() => [...document.querySelectorAll("[data-kind=pressable], [data-kind=other]")].flatMap((place) => {
    const field = place.querySelector("[data-ui][data-disabled], button:disabled");
    const { left, top, width, height } = field.getBoundingClientRect();
    const cursors = new Set();
    for (let x = 2; x < width - 1; x += 3) {
      for (let y = 2; y < height - 1; y += 3) {
        const node = document.elementFromPoint(left + x, top + y);
        // 둥근 모서리의 바깥은 컴포넌트가 아니다.
        if (field.contains(node)) cursors.add(getComputedStyle(node).cursor);
      }
    }
    return cursors.size === 1 && cursors.has("not-allowed") ? [] : [`${place.dataset.place}: ${[...cursors].join(", ")}`];
  }));
  expect(wrong).toEqual([]);
}), 30000);

it.each(["search", "lightbox"])("좁은 화면의 %s에서 비활성인 버튼은 금지 커서다", (only) => withPage(async (page) => {
  const button = page.locator("button:disabled");
  expect(await button.count()).toBe(1);
  expect(await button.evaluate((node) => getComputedStyle(node).cursor)).toBe("not-allowed");
}, { only, viewport: { width: 390, height: 800 } }), 30000);

it.each([["마우스", false], ["터치", true]])("useClickOutside는 비활성인 버튼도 글도 %s로 누르면 한 번 알린다", (_, hasTouch) => withPage(async (page) => {
  const places = page.locator("button:disabled, [data-plain]");
  expect(await places.count()).toBe(4);
  for (let index = 0; index < 4; index += 1) {
    const { x, y, width, height } = await places.nth(index).boundingBox();
    await (hasTouch ? page.touchscreen.tap(x + width / 2, y + height / 2) : page.mouse.click(x + width / 2, y + height / 2));
    await expect.poll(() => page.locator("[data-outside]").textContent()).toBe(String(index + 1));
  }
  // 늦게 오는 두 번째 알림까지 센다.
  await page.waitForTimeout(400);
  expect(await page.locator("[data-outside]").textContent()).toBe("4");
  const { x, y } = await page.locator("[data-outside]").boundingBox();
  await (hasTouch ? page.touchscreen.tap(x + 3, y + 3) : page.mouse.click(x + 3, y + 3));
  await page.waitForTimeout(400);
  expect(await page.locator("[data-outside]").textContent()).toBe("4");
}, { only: "outside", hasTouch }), 30000);

const nextFrames = (page) => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
const centerOf = async (locator) => { const { x, y, width, height } = await locator.boundingBox(); return [x + width / 2, y + height / 2]; };

const PRESSES = {
  Enter: async (page, control) => { await control.focus(); await page.keyboard.press("Enter"); },
  마우스: async (page, control) => page.mouse.click(...await centerOf(control)),
  터치: async (page, control) => page.touchscreen.tap(...await centerOf(control)),
};

it.each(Object.keys(PRESSES).flatMap((how) => [
  [how, "버튼", 2, ""],
  [how, "링크", 2, "#moved"],
  [how, "아이콘 버튼", 2, ""],
  [how, "로딩 중인 버튼", 0, ""],
  [how, "로딩 중인 링크", 0, ""],
  [how, "로딩 중인 아이콘 버튼", 0, ""],
  [how, "비활성인 링크", 0, ""],
  // 연타 막기는 처음 누른 뒤에 걸린다.
  [how, "연타를 막는 버튼", 1, ""],
  [how, "연타를 막는 링크", 1, "#moved"],
]))("%s: 누를 수 있는 행 안의 %s, 두 번 누르면 행의 onClick이 %i번 불린다", (how, name, count, hash) => withPage(async (page) => {
  const row = page.locator(`[data-row="${name}"]`);
  for (let time = 0; time < 2; time += 1) {
    await PRESSES[how](page, row.locator("a, button"));
    await nextFrames(page);
  }
  expect(await row.getAttribute("data-count")).toBe(String(count));
  expect(await page.evaluate(() => location.hash)).toBe(hash);
}, { only: "rows", hasTouch: how === "터치" }), 30000);

it.each([
  ["leaky", "마우스", 15, "0", "버튼 밑에 다른 것이 깔려 있어도 막힌 버튼을 누른 것은 새지 않는다"],
  ["leaky", "터치", 15, "0", "버튼 밑에 다른 것이 깔려 있어도 막힌 버튼을 누른 것은 새지 않는다"],
  ["unseen", "마우스", 12, "1", "숨거나 잘려 보이지 않는 막힌 버튼의 자리는 바깥이 눌린다"],
  ["unseen", "터치", 12, "1", "숨거나 잘려 보이지 않는 막힌 버튼의 자리는 바깥이 눌린다"],
])("%s, %s: %i곳 모두 %s번. %s", (only, how, places, count) => withPage(async (page) => {
  const rows = await page.locator("[data-row]").all();
  expect(rows.length).toBe(places);
  const wrong = [];
  for (const row of rows) {
    const name = await row.getAttribute("data-row");
    // 카드의 제목도 버튼이라 글로 찾는다.
    await PRESSES[how](page, row.locator("a, button", { hasText: "값" }));
    await nextFrames(page);
    const got = await row.getAttribute("data-count");
    const hash = await page.evaluate(() => location.hash);
    if (got !== count || hash !== "") wrong.push(`${name}: ${got}번 ${hash}`);
    await page.evaluate(() => history.replaceState(null, "", location.pathname + location.search));
  }
  expect(wrong).toEqual([]);
}, { only, hasTouch: how === "터치" }), 30000);

it.each([["마우스", false], ["터치", true]])("%s: 버튼의 상자 밖으로 나온 내용을 눌러도 새지 않는다", (_, hasTouch) => withPage(async (page) => {
  const rows = await page.locator("[data-row]").all();
  expect(rows.length).toBe(9);
  const wrong = [];
  for (const row of rows) {
    const [x, y] = await row.evaluate((node) => {
      const mark = node.querySelector("[data-press]")?.getBoundingClientRect();
      const box = node.querySelector("a, button").getBoundingClientRect();
      return mark ? [mark.x + mark.width / 2, mark.y + 2] : [box.x - 6, box.y + box.height / 2];
    });
    await (hasTouch ? page.touchscreen.tap(x, y) : page.mouse.click(x, y));
    await nextFrames(page);
    const got = await row.getAttribute("data-count");
    if (got !== "0") wrong.push(`${await row.getAttribute("data-row")}: ${got}번`);
  }
  expect(wrong).toEqual([]);
}, { only: "overflowing", hasTouch }), 30000);

it.each([
  ["iframe에 그린", "frame"],
  ["나중에 문서에 붙은 포털의", "late"],
  ["나중에 다른 창의 문서로 옮겨 간 포털의", "late-frame"],
])("%s 막힌 버튼도 누른 것이 새지 않는다", (_, only) => withPage(async (page) => {
  const rows = (only === "late" ? page : page.frameLocator("iframe")).locator("[data-row]");
  await expect.poll(() => rows.count()).toBe(3);
  for (const row of await rows.all()) {
    await page.mouse.click(...await centerOf(row.locator("a, button")));
    await nextFrames(page);
    expect(await row.getAttribute("data-count")).toBe("0");
    const { x, y } = await row.boundingBox();
    await page.mouse.click(x + 3, y + 3);
    await expect.poll(() => row.getAttribute("data-count")).toBe("1");
  }
}, { only }), 30000);

it("막힌 버튼은 누른 뒤에도 속성이 그대로이고 막혀 있다", () => withPage(async (page) => {
  for (const name of ["로딩 중인 버튼", "로딩 중인 링크", "비활성인 링크"]) {
    const control = page.locator(`[data-row="${name}"]`).locator("a, button");
    const read = () => control.evaluate((node) => [node.cloneNode().outerHTML, getComputedStyle(node).pointerEvents]);
    const before = await read();
    expect(before[1]).toBe("none");
    for (let time = 0; time < 2; time += 1) await page.mouse.click(...await centerOf(control));
    expect(await read()).toEqual(before);
  }
}, { only: "rows" }), 30000);

it("막힌 버튼이 있어도 행의 나머지 자리는 눌리고, 버튼을 덮은 것도 눌린다", () => withPage(async (page) => {
  for (const name of ["로딩 중인 버튼", "비활성인 링크"]) {
    const row = page.locator(`[data-row="${name}"]`);
    const { x, y } = await row.boundingBox();
    await page.mouse.click(x + 3, y + 3);
    await expect.poll(() => row.getAttribute("data-count")).toBe("1");
    const center = await centerOf(row.locator("a, button"));
    await row.evaluate((node) => { const cover = document.createElement("i"); cover.style.cssText = "position: absolute; inset: 0"; node.style.position = "relative"; node.append(cover); });
    await page.mouse.click(...center);
    await expect.poll(() => row.getAttribute("data-count")).toBe("2");
  }
}, { only: "rows" }), 30000);

it("막힌 버튼은 메뉴의 트리거여도 누르면 열지 않고, 그 위에서 오른쪽 클릭하면 바깥의 ContextMenu가 열린다", async () => {
  const countMenus = async (page, button) => {
    const opened = {};
    for (const row of await page.locator("[data-row]").all()) {
      await page.mouse.click(...await centerOf(row.locator("a, button")), { button });
      await page.waitForTimeout(200);
      opened[await row.getAttribute("data-row")] = await page.getByRole("menu").count();
      await page.keyboard.press("Escape");
      await expect.poll(() => page.getByRole("menu").count()).toBe(0);
    }
    return opened;
  };
  await withPage(async (page) => {
    expect(await countMenus(page, "left")).toEqual({ 버튼: 1, "로딩 중인 버튼": 0, "로딩 중인 링크": 0, "비활성인 링크": 0 });
  }, { only: "menus" });
  await withPage(async (page) => {
    expect(await countMenus(page, "right")).toEqual({ "로딩 중인 버튼": 1, "로딩 중인 링크": 1, "비활성인 링크": 1 });
  }, { only: "context" });
}, 40000);

const isApart = (one, other) => one.some((value, channel) => Math.abs(value - other[channel]) >= 10);

/** 셋은 글이 같아 크기도 같다. 테두리까지 찍는다. */
async function shootToggle(page, name) {
  const { x, y, width, height } = await page.locator(`[data-place="${name}"] button`).boundingBox();
  return shootClip(page, { x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) });
}

it.each(THEMES)("테마 '%s'에서 비활성인 버튼은 커서를 올리거나 눌러도 그대로이고, 켠 토글은 비활성이면 달라진다", (theme) => withPage(async (page) => {
  // 보지 않는 것은 숨긴다. WebKit에서는 Playwright가 한 장 찍을 때마다 화면 전체의 스타일을 다시 계산하게 한다.
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important } [data-kind=other] { display: none !important }" });
  const found = [];
  for (const isDark of [false, true]) {
    await page.emulateMedia({ colorScheme: isDark ? "dark" : "light" });
    await page.evaluate(([name, dark]) => { document.documentElement.dataset.theme = name; document.documentElement.classList.toggle("dark", dark); }, [theme, isDark]);
    const mode = isDark ? "dark" : "light";
    const places = await page.locator("[data-kind=pressable]").evaluateAll((nodes) => nodes.map((node) => {
      const { x, y, width, height } = node.getBoundingClientRect();
      return { name: node.dataset.place, clip: { x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) }, button: node.querySelector("button").getBoundingClientRect().toJSON() };
    }));
    for (const { name, clip, button } of places) {
      await page.mouse.move(0, 0);
      const before = await shootClip(page, clip);
      await page.mouse.move(button.x + button.width / 2, button.y + button.height / 2);
      if (countChanged(before, await shootClip(page, clip), isApart) > 0) found.push(`${mode} ${name} 올림`);
      await page.mouse.down();
      if (countChanged(before, await shootClip(page, clip), isApart) > 0) found.push(`${mode} ${name} 누름`);
      await page.mouse.up();
    }
    await page.mouse.move(0, 0);
    const [on, offOn, offOff] = [await shootToggle(page, "켠 토글"), await shootToggle(page, "토글 켬"), await shootToggle(page, "토글 끔")];
    if (countChanged(offOn, on, isApart) < 60) found.push(`${mode} 켠 토글이 비활성이어도 그대로`);
    if (countChanged(offOn, offOff, isApart) < 100) found.push(`${mode} 비활성인 토글이 켜졌는지 안 보임`);
  }
  expect(found).toEqual([]);
}), 60000);
