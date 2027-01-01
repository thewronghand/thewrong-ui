import { afterAll, beforeAll, expect } from "vitest";

import { startFixtureBrowser } from "./fixture-browser.mjs";

/** 날짜 고르기 테스트들이 함께 쓰는 페이지와 조작. */

export const DESKTOP = { width: 1000, height: 800 };
export const MOBILE = { width: 390, height: 800 };
/** 페이지의 오늘. fixture의 기간 가운데에 두어, 언제 돌려도 기간 안의 오늘을 검사한다. */
export const TODAY = "2026-12-25T12:00:00";
export const THEMES = ["default", "quiet", "high-contrast", "carrot", "harbor", "ink", "terminal", "rpg", "paper", "jelly", "dither", "riso", "gum", "synth", "akira", "resol"];

let fixture;
beforeAll(async () => {
  fixture = await startFixtureBrowser();
}, 60000);
afterAll(() => fixture?.close());

/** 새 페이지에서 run을 실행한다. 페이지 오류가 있으면 실패한다. */
export async function onPage(run, { viewport = DESKTOP, ...options } = {}) {
  const page = await fixture.browser.newPage({ viewport, reducedMotion: "reduce", ...options });
  const errors = [];
  page.on("pageerror", (error) => errors.push(String(error)));
  try {
    await page.clock.setFixedTime(TODAY);
    await page.goto(`${fixture.base}tests/fixtures/dates.html`);
    await page.waitForSelector("[data-ready]");
    await run(page);
    expect(errors).toEqual([]);
  } finally {
    await page.close();
  }
}

export const button = (page, name) => page.getByRole("button", { name, exact: true });
export const focused = (page) => page.evaluate(() => document.activeElement.getAttribute("aria-label") ?? document.activeElement.textContent);
export const valueOf = async (page, name) => JSON.parse(await page.getByTestId(name).textContent());
export const dialog = (page) => page.getByRole("dialog").last();
export const closed = (page) => page.getByRole("dialog").waitFor({ state: "detached" });
export async function open(page, name) {
  await button(page, name).focus();
  await page.keyboard.press("Enter");
  await dialog(page).waitFor();
}
/** 누를 때마다 포커스가 놓인 칸을 읽는다. */
export async function press(page, ...keys) {
  for (const key of keys) await page.keyboard.press(key);
  return focused(page);
}
