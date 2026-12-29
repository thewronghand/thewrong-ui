import { PNG } from "pngjs";
import { afterAll, beforeAll } from "vitest";

import { startFixtureBrowser } from "./fixture-browser.mjs";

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
/** 링은 요소 바깥에 그려지므로 둘레까지 찍는다. */
export async function shoot(page, target, margin = 6) {
  const { x, y, width, height } = await target.boundingBox();
  return PNG.sync.read(await page.screenshot({ clip: { x: Math.round(x) - margin, y: Math.round(y) - margin, width: Math.round(width) + margin * 2, height: Math.round(height) + margin * 2 } }));
}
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
export const pixel = ({ data }, index) => [...data.subarray(index * 4, index * 4 + 3)];
const luminance = (color) => color.map((value) => value / 255).map((value) => (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
export const contrast = (one, other) => { const [low, high] = [luminance(one), luminance(other)].sort((a, b) => a - b); return (high + 0.05) / (low + 0.05); };
/** 두 사진에서 `isChanged(전, 후)`인 픽셀의 수. */
export const countChanged = (before, after, isChanged) => Array.from({ length: before.width * before.height }, (_, index) => index).filter((index) => isChanged(pixel(before, index), pixel(after, index))).length;
export const isSeen = (before, after) => Math.max(...before.map((value, channel) => Math.abs(value - after[channel]))) >= 5;

export const APPEARANCES = ["filled", "outlined", "transparent"];
export const VARIANTS = ["primary", "secondary", "tertiary", "danger"];

/** 글자와 바탕의 대비. 가장 넓은 색을 바탕으로, 그것과 가장 뚜렷하게 갈리는 색을 글자로 본다. 둥근 모서리 밖은 재지 않도록 가운데만 읽는다. */
export const readContrast = async (page, text) => contrastIn(await shoot(page, text, 0));
export function contrastIn(shot) {
  const isInside = (index) => { const [x, y] = [index % shot.width, Math.floor(index / shot.width)]; return Math.min(x, shot.width - 1 - x) >= shot.width * 0.1 && Math.min(y, shot.height - 1 - y) >= shot.height * 0.1; };
  const colors = Array.from({ length: shot.width * shot.height }, (_, index) => index).filter(isInside).map((index) => pixel(shot, index));
  const counts = Map.groupBy(colors, String);
  const [face] = [...counts.values()].sort((one, other) => other.length - one.length)[0];
  return Math.max(...colors.map((color) => contrast(color, face)));
}
