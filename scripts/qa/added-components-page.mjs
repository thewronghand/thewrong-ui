import { afterAll, beforeAll, expect } from "vitest";

import { startFixtureBrowser } from "./fixture-browser.mjs";

/** `tests/fixtures/added-components.html`을 쓰는 테스트들의 준비. 테스트 파일마다 한 번 부른다. */
export function openAddedComponents() {
  let fixture;

  beforeAll(async () => {
    fixture = await startFixtureBrowser();
  }, 30000);

  afterAll(() => fixture?.close());

  /** 화면 하나를 열어 검사하고 닫는다. 콘솔 오류가 있으면 실패한다. */
  return async function withPage(name, run, options = {}) {
    const page = await fixture.browser.newPage(options);
    page.setDefaultTimeout(5000);
    // 첫 화면은 vite가 소스를 변환하는 동안 기다린다. 전체 검사를 함께 돌리면 5초를 넘기기도 한다.
    page.setDefaultNavigationTimeout(15000);
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => {
      if (message.type() === "error") errors.push(message.text());
    });
    try {
      await page.goto(`${fixture.base}tests/fixtures/added-components.html?case=${name}`);
      // 화면은 그려졌어도 단축키를 듣기 전일 수 있다. 그때 누른 키는 사라진다.
      await page.locator("html[data-ready]").waitFor({ state: "attached" });
      await run(page, async (expected) => expect.poll(() => page.getByLabel("기록").textContent()).toBe(expected));
      expect(errors).toEqual([]);
    } finally {
      await page.close();
    }
  };
}

export const focusedText = (page) => page.evaluate(() => document.activeElement?.textContent ?? "");
export const press = async (page, ...keys) => {
  for (const key of keys) await page.keyboard.press(key);
};

/** 메뉴가 열린 채 ESC를 누르면 메뉴만 닫히고 대화상자는 남는지 본다. 한 번 더 누르면 대화상자가 닫힌다. */
export async function expectEscapeClosesMenuFirst(page, returnTo) {
  await press(page, "Escape");
  await expect.poll(() => page.getByRole("menu").count()).toBe(0);
  // 같은 ESC가 대화상자까지 갔다면 닫히는 움직임이 끝난 뒤 사라진다.
  await page.waitForTimeout(500);
  expect(await page.getByRole("dialog").count()).toBe(1);
  expect(await focusedText(page)).toBe(returnTo);
  // 툴팁이 남아 있으면 다음 ESC를 툴팁이 가져간다.
  expect(await page.getByRole("tooltip").count()).toBe(0);
  await press(page, "Escape");
  await expect.poll(() => page.getByRole("dialog").count()).toBe(0);
}
