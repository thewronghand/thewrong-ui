import { PNG } from "pngjs";
import { afterAll, beforeAll } from "vitest";

import { startFixtureBrowser } from "./fixture-browser.mjs";
import { shoot } from "./painted.mjs";

export { contrast, contrastIn, countChanged, isSeen, pixel, readContrast, shoot } from "./painted.mjs";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());

/** `tests/fixtures/jelly-states.tsx`를 연다. */
export async function withPage(mode, run, query = "") {
  // 화면이 다 들어가야 한다. 스크롤되면 WebKit이 창 밖의 자리를 찍지 못한다.
  const page = await fixture.browser.newPage({ viewport: { width: 2000, height: 3700 }, reducedMotion: "reduce" });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/jelly-states.html${query}`);
    await page.waitForSelector("[data-ready]");
    await page.addStyleTag({ content: "*, *::before, *::after { transition: none !important; animation: none !important; caret-color: transparent !important }" });
    await page.evaluate((isDark) => document.documentElement.classList.toggle("dark", isDark), mode === "dark");
    await run(page);
  } finally { await page.close(); }
}

export const inCase = (page, name, selector) => page.locator(`[data-case="${name}"] ${selector}`).first();
/** 면을 한 번만 찍고 안의 요소마다 자리를 오린다. 하나씩 찍으면 WebKit에서 오래 걸린다. */
export async function shootParts(page, face) {
  const photo = await shoot(page, face, 0);
  const { left, top, parts } = await face.evaluate((node) => {
    const { left, top } = node.getBoundingClientRect();
    return { left, top, parts: [...node.querySelectorAll("[data-part]")].map((part) => { const { x, y, width, height } = part.getBoundingClientRect(); return { name: part.dataset.part, box: [x, y, width, height] }; }) };
  });
  return parts.map(({ name, box }) => {
    const [x, y, width, height] = [box[0] - Math.round(left), box[1] - Math.round(top), box[2], box[3]].map(Math.round);
    const shot = new PNG({ width, height });
    PNG.bitblt(photo, shot, x, y, width, height, 0, 0);
    return { name, shot };
  });
}
export const APPEARANCES = ["filled", "outlined", "transparent"];
export const VARIANTS = ["primary", "secondary", "tertiary", "danger"];
