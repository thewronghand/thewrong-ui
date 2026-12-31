import { afterAll, beforeAll, expect, it } from "vitest";

import { startFixtureBrowser } from "./fixture-browser.mjs";
import { countChanged, isSeen, shootClip } from "./painted.mjs";

const THEMES = ["", "carrot", "harbor", "ink", "terminal", "rpg", "paper", "jelly", "dither", "riso", "gum"];

let fixture;
beforeAll(async () => { fixture = await startFixtureBrowser(); }, 60000);
afterAll(() => fixture?.close());

async function withPage(run) {
  const page = await fixture.browser.newPage({ viewport: { width: 1000, height: 1400 }, reducedMotion: "reduce" });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/state-looks.html`);
    await page.waitForSelector("[data-ready]", { state: "attached" });
    await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important }" });
    await run(page);
  } finally { await page.close(); }
}

it.each(THEMES)("테마 '%s'에서 상태가 다른 둘은 눈으로 갈린다", (theme) => withPage(async (page) => {
  const same = [];
  for (const isDark of [false, true]) {
    await page.evaluate(([name, dark]) => { document.documentElement.dataset.theme = name; document.documentElement.classList.toggle("dark", dark); }, [theme, isDark]);
    const pairs = await page.locator("[data-pair]").evaluateAll((nodes) => nodes.map((node) => ({
      name: node.dataset.pair,
      clips: [...node.children].map((child) => { const { x, y, width, height } = child.getBoundingClientRect(); return { x: Math.round(x), y: Math.round(y), width: Math.round(width), height: Math.round(height) }; }),
    })));
    expect(pairs.length).toBe(24);
    for (const { name, clips } of pairs) {
      expect([name, clips[1].height]).toEqual([name, clips[0].height]);
      const [one, other] = [await shootClip(page, clips[0]), await shootClip(page, clips[1])];
      // 글자 하나가 달라진 정도로는 넘지 못하고, 테두리 한 줄이나 라디오의 점은 넘는 수.
      if (countChanged(one, other, isSeen) < 60) same.push(`${isDark ? "dark" : "light"} ${name}`);
    }
  }
  expect(same).toEqual([]);
}), 60000);

it.each(["box", "line", "big", "hero"])("비밀번호 입력 %s의 눈 버튼은 상자 안에 있고, big과 hero와 line은 글자 위의 여백을 눌러도 글을 쓸 수 있다", (variant) => withPage(async (page) => {
  const field = page.locator(`[data-password="${variant}"] [data-ui="input"]`);
  const box = await field.boundingBox();
  const eye = await field.locator("button").boundingBox();
  expect(eye.x + eye.width).toBeLessThanOrEqual(box.x + box.width);
  expect(eye.y).toBeGreaterThanOrEqual(box.y);
  expect(eye.y + eye.height).toBeLessThanOrEqual(box.y + box.height);
  if (variant === "box") return;
  await page.mouse.click(box.x + box.width / 2, box.y + 5);
  expect(await field.locator("input").evaluate((node) => node === document.activeElement)).toBe(true);
}), 30000);
