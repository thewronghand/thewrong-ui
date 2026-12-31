import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { engine } from "./browser.mjs";
import { startFixtureBrowser } from "./fixture-browser.mjs";
import { countChanged, focusByKeyboard, pixel, shootClip } from "./painted.mjs";

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());

async function withPage(run, { query = "", ...options } = {}) {
  const page = await fixture.browser.newPage({ viewport: { width: 1200, height: 1000 }, ...options });
  try {
    page.setDefaultTimeout(8000);
    await page.goto(`${fixture.base}tests/fixtures/akira.html${query}`);
    await page.waitForSelector("[data-ready]");
    await run(page);
  } finally { await page.close(); }
}
const STILL = { reducedMotion: "reduce" };
const inCase = (page, name, selector) => page.locator(`[data-case="${name}"] ${selector}`).first();
const isApart = (one, other) => one.some((value, channel) => Math.abs(value - other[channel]) >= 24);
/** 라이트의 잉크(#b01e5c)에 가까운가. */
const isInk = ([red, green, blue]) => red > 140 && green < 90 && blue < 140;

it("색이 하나뿐이어도 갈래마다 다르게 보인다", () => withPage(async (page) => {
  // 고른 칩의 neutral과 배지의 neutral, primary, secondary는 상태가 아니라 견주지 않는다.
  const CASES = { 칩: ["neutral", "primary", "success", "warning", "error", "info"], "고른 칩": ["neutral", "success", "warning", "error", "info"], 배지: ["weak neutral", "weak success", "weak warning", "weak error", "weak info", "fill success", "fill warning", "fill error", "fill info"], 카드: ["outlined", "elevated", "filled"] };
  for (const appearance of ["filled", "outlined", "transparent"]) CASES[`버튼 ${appearance}`] = ["primary", "secondary", "tertiary", "danger"];
  const same = [];
  for (const [kind, names] of Object.entries(CASES)) {
    const looks = [];
    for (const name of names) {
      const { x, y } = await page.locator(`[data-kind="${kind}"][data-of="${name}"]`).boundingBox();
      looks.push([name, await shootClip(page, { x, y, width: 90, height: 60 })]);
    }
    looks.forEach(([name, look], index) => looks.slice(0, index).forEach(([other, before]) => { if (countChanged(look, before, isApart) < 12) same.push(`${kind} ${other}/${name}`); }));
  }
  expect(same).toEqual([]);
}, { query: "?kinds", ...STILL }));

describe.each(["ltr", "rtl"])("%s에서 채움이 손잡이까지만 찬다", (dir) => {
  /** 트랙의 가운데 줄에서 `from`부터 `to`까지의 비율 자리의 색. */
  const readAt = async (page, name, ratio) => {
    const { x, y, width, height } = await inCase(page, name, "input").boundingBox();
    const at = dir === "rtl" ? 1 - ratio : ratio;
    return isInk(pixel(await shootClip(page, { x: Math.round(x + width * at), y: Math.round(y + height / 2), width: 1, height: 1 }), 0));
  };
  it.each([["slider", [[0.2, true], [0.42, true], [0.58, false], [0.8, false]]], ["range", [[0.1, false], [0.3, true], [0.6, true], [0.8, false]]]])("%s", (name, points) => withPage(async (page) => {
    const seen = [];
    for (const [ratio] of points) seen.push([ratio, await readAt(page, name, ratio)]);
    expect(seen).toEqual(points);
  }, { query: `?dir=${dir}`, ...STILL }));
});

it("버튼은 누를 때만 움직이고, 끝나면 처음과 같다", () => withPage(async (page) => {
  const button = inCase(page, "outlined", "button");
  const box = await button.boundingBox();
  const before = await shootClip(page, box);
  const listNames = () => button.evaluate((node) => node.getAnimations().map(({ animationName }) => animationName).filter(Boolean));
  expect(await listNames()).toEqual([]);
  await button.click();
  expect(await listNames()).toEqual([expect.stringMatching(/^akira-press-/)]);
  await page.mouse.move(2, 2);
  await page.waitForTimeout(1100);
  expect(await listNames()).toEqual([]);
  expect(countChanged(before, await shootClip(page, box), isApart)).toBe(0);
}));

it("다 열린 창에는 가림막이 없어 포커스 링이 잘리지 않는다", () => withPage(async (page) => {
  await inCase(page, "modal", "button").click();
  const modal = page.locator('[data-ui="modal"]');
  await modal.waitFor();
  const readMask = () => modal.evaluate((node) => getComputedStyle(node).maskImage);
  await expect.poll(readMask).toBe("none");
  await modal.evaluate((node) => Promise.all(node.getAnimations({ subtree: true }).filter(({ effect }) => Number.isFinite(effect.getComputedTiming().endTime)).map(({ finished }) => finished.catch(() => {}))));
  // 먼저 덮은 잉크가 걷혀 내용이 드러나 있다.
  const { x, y, width, height } = await modal.boundingBox();
  const shot = await shootClip(page, { x, y: y + height * 0.75, width, height: height / 4 });
  const inked = Array.from({ length: shot.width * shot.height }, (_, index) => pixel(shot, index)).filter(isInk).length;
  expect(inked / (shot.width * shot.height)).toBeLessThan(0.2);
}));

it("움직임을 줄이면 도는 것이 없다", () => withPage(async (page) => {
  await inCase(page, "outlined", "button").click();
  await inCase(page, "modal", "button").click();
  await page.locator('[data-ui="modal"]').waitFor();
  const names = await page.evaluate(() => document.getAnimations().map(({ animationName }) => animationName).filter((name) => name?.startsWith("akira-")));
  expect(names).toEqual([]);
}, STILL));

it("강조색을 바꿔 이어받으면 잉크가 모두 따라 바뀐다", () => withPage(async (page) => {
  const shot = await shootClip(page, { x: 0, y: 0, width: 1200, height: 1000 });
  const pink = Array.from({ length: shot.width * shot.height }, (_, index) => pixel(shot, index)).filter(isInk);
  expect(pink.length).toBe(0);
}, { query: "?accent=%230050c8", ...STILL }));

it("고른 것에 키보드로 들어가면 바깥이나 안쪽에 선이 한 겹 더 보인다", () => withPage(async (page) => {
  const hidden = [];
  for (const selector of ['[data-ui="toggle-button"]', '[data-ui="chip"] button', '[data-ui="side-nav-item"]']) {
    const target = page.locator(`[data-chosen] ${selector}`).first();
    await target.scrollIntoViewIfNeeded();
    const { x, y, width, height } = await target.boundingBox();
    const clip = { x: Math.max(x - 20, 0), y: y - 10, width: width + 40, height: height + 20 };
    const before = await shootClip(page, clip);
    await focusByKeyboard(page, target);
    if (countChanged(before, await shootClip(page, clip), isApart) < 100) hidden.push(selector);
  }
  expect(hidden).toEqual([]);
}, STILL));

// Playwright의 WebKit은 forced-colors를 흉내 내지 못한다.
it.skipIf(engine === "webkit")("고대비에서는 글자를 투명하게 두지 않는다", () => withPage(async (page) => {
  const fills = await page.evaluate(() => [...document.querySelectorAll('button, [data-ui="chip"], [data-ui="side-nav-item"]')].map((node) => getComputedStyle(node).webkitTextFillColor).filter((color) => color === "rgba(0, 0, 0, 0)" || color === "transparent"));
  expect(fills).toEqual([]);
}, { forcedColors: "active", ...STILL }));
