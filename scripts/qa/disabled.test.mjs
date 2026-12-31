import { afterAll, beforeAll, expect, it } from "vitest";

import { startFixtureBrowser } from "./fixture-browser.mjs";
import { countChanged, shootClip } from "./painted.mjs";

const THEMES = ["", "carrot", "harbor", "ink", "terminal", "rpg", "paper", "jelly", "dither", "riso", "gum"];

let fixture;
beforeAll(async () => { fixture = await startFixtureBrowser(); }, 60000);
afterAll(() => fixture?.close());

async function withPage(run) {
  const page = await fixture.browser.newPage({ viewport: { width: 1140, height: 1400 }, reducedMotion: "reduce" });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/disabled.html`);
    await page.waitForSelector("[data-ready]");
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

const isApart = (one, other) => one.some((value, channel) => Math.abs(value - other[channel]) >= 10);

/** 테마마다 크기가 달라 글자가 든 가운데의 같은 넓이만 찍는다. */
async function shootToggle(page, name) {
  const { x, y, width, height } = await page.locator(`[data-place="${name}"] button`).boundingBox();
  return shootClip(page, { x: Math.round(x + width / 2) - 14, y: Math.round(y + height / 2) - 14, width: 28, height: 28 });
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
    if (countChanged(offOn, on, isApart) < 20) found.push(`${mode} 켠 토글이 비활성이어도 그대로`);
    if (countChanged(offOn, offOff, isApart) < 400) found.push(`${mode} 비활성인 토글이 켜졌는지 안 보임`);
  }
  expect(found).toEqual([]);
}), 60000);
