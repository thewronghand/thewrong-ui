import { afterAll, beforeAll, expect, it } from "vitest";

import { startFixtureBrowser } from "./fixture-browser.mjs";
import { countChanged, shootClip } from "./painted.mjs";

const THEMES = ["", "carrot", "harbor", "ink", "terminal", "rpg", "paper", "jelly", "dither", "riso", "gum", "synth", "resol"];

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

it.each([
  ["버튼", 2, ""],
  ["링크", 2, "#moved"],
  ["아이콘 버튼", 2, ""],
  ["로딩 중인 버튼", 0, ""],
  ["로딩 중인 링크", 0, ""],
  ["로딩 중인 아이콘 버튼", 0, ""],
  ["비활성인 링크", 0, ""],
  ["연타를 막는 링크", 1, "#moved"],
])("누를 수 있는 행 안의 %s에서 Enter를 두 번 누르면 행의 onClick이 %i번 불린다", (name, count, hash) => withPage(async (page) => {
  const row = page.locator(`[data-row="${name}"]`);
  const control = row.locator("a, button");
  await control.focus();
  expect(await control.evaluate((node) => node === document.activeElement)).toBe(true);
  await page.keyboard.press("Enter");
  // 연타 막기는 다시 그린 뒤에 걸린다.
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  await page.keyboard.press("Enter");
  await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done))));
  expect(await row.getAttribute("data-count")).toBe(String(count));
  expect(await page.evaluate(() => location.hash)).toBe(hash);
}, { only: "rows" }), 30000);

const isApart = (one, other) => one.some((value, channel) => Math.abs(value - other[channel]) >= 10);

/** 셋은 글이 같아 크기도 같다. 테두리까지 찍는다. */
async function shootToggle(page, name) {
  const { x, y, width, height } = await page.locator(`[data-place="${name}"] button`).boundingBox();
  return shootClip(page, { x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) });
}

it.each(THEMES)("테마 '%s'에서 비활성인 버튼은 커서를 올리거나 눌러도 그대로이고, 켠 토글은 비활성이면 달라진다", (theme) => withPage(async (page) => {
  await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important }" });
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
